import { useState, useCallback, useEffect } from 'react';
import { AnimatePresence, MotionConfig } from 'motion/react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { GEORGE_AVATAR } from './data/orders';
import {
  loadLiveShopState,
  saveLiveShopState,
  PLATFORM_CHANNELS,
} from './data/liveShop';
import { auth, isFirebaseConfigured } from './lib/firebase';
import {
  ActivityLogEntry,
  AuthUser,
  LiveComment,
  LiveProduct,
  LiveShopState,
  Order,
  OrderFormPayload,
  OrderPrefillDraft,
  OrderStatus,
  ScreenRoute,
  SocialPlatform,
  ToastMessage,
} from './types';
import {
  loadLocalOrders,
  saveLocalOrders,
  formatDisplayTimestamp,
  formatOrderDate,
  toFirestoreDocId,
  ensureUserProfile,
  subscribeToOrders,
  createOrderInFirestore,
  updateOrderInFirestore,
  updateOrderStatusInFirestore,
} from './lib/orderService';
import { LandingScreen } from './components/LandingScreen';
import { LoginScreen, DEMO_GEORGE } from './components/LoginScreen';
import { SignupView } from './components/SignupView';
import { AppShell } from './components/AppShell';
import { DashboardScreen } from './components/DashboardScreen';
import { LiveShopScreen } from './components/LiveShopScreen';
import { OrdersScreen } from './components/OrdersScreen';
import { OrderDetailsScreen } from './components/OrderDetailsScreen';
import { CreateEditOrderModal } from './components/CreateEditOrderModal';
import { ConfirmCancelDialog } from './components/ConfirmCancelDialog';
import { ToastContainer } from './components/ui/SharedUI';

type AppViewMode = 'landing' | 'login' | 'signup' | 'workspace';

const SINGLE_DEMO_USER: AuthUser = {
  ...DEMO_GEORGE,
  avatar: GEORGE_AVATAR,
  isDemo: true,
};

const STATUS_DESCRIPTIONS: Record<OrderStatus, string> = {
  Pending: 'Order status moved back to Pending queue.',
  Processing: 'Warehouse team assigned for picking and packaging.',
  Shipped: 'Package handed over to express courier with tracking active.',
  Delivered: 'Delivery confirmed and signed by recipient.',
  Cancelled: 'Order cancelled and fulfillment halted by operations lead.',
};

function computeNextOrderNumber(orders: Order[]): string {
  let maxNum = 4084;
  for (const o of orders) {
    const match = o.id.match(/(\d+)/);
    if (match) {
      const val = Number(match[1]);
      if (Number.isFinite(val) && val > maxNum) {
        maxNum = val;
      }
    }
  }
  return `#WSL-${maxNum + 1}`;
}

export default function App() {
  const [viewMode, setViewMode] = useState<AppViewMode>('landing');
  const [currentUser, setCurrentUser] = useState<AuthUser>(SINGLE_DEMO_USER);
  const [activeScreen, setActiveScreen] = useState<ScreenRoute>('dashboard');
  const [orders, setOrders] = useState<Order[]>(() => loadLocalOrders());
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [liveState, setLiveState] = useState<LiveShopState>(() => loadLiveShopState());
  const [selectedOrderId, setSelectedOrderId] = useState<string>('#WSL-4082');
  const [searchQuery, setSearchQuery] = useState('');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // CRUD Modal & Dialog state
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [prefillDraft, setPrefillDraft] = useState<OrderPrefillDraft | null>(null);
  const [cancelTargetOrder, setCancelTargetOrder] = useState<Order | null>(null);

  const isFirebaseMode = Boolean(
    isFirebaseConfigured && !currentUser.isDemo && currentUser.uid
  );

  // Sync Firebase Auth state if a real merchant session is active
  useEffect(() => {
    if (!isFirebaseConfigured) return;
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        try {
          const profile = await ensureUserProfile({
            uid: fbUser.uid,
            name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Merchant',
            email: fbUser.email || '',
            storeName: 'Wasla Storefront',
          });
          setCurrentUser({
            uid: fbUser.uid,
            name: profile.name,
            email: fbUser.email || '',
            role: 'Merchant Owner',
            storeName: profile.storeName,
            avatar: fbUser.photoURL || undefined,
            isDemo: false,
            emailVerified: fbUser.emailVerified,
          });
        } catch {
          // Keep current user metadata cleanly if profile check fails offline
        }
      }
    });
    return () => unsub();
  }, []);

  // Subscribe to Firestore orders when authenticated as a real merchant
  useEffect(() => {
    if (!isFirebaseMode || !currentUser.uid) {
      return;
    }

    setOrdersLoading(true);
    const unsubscribe = subscribeToOrders(
      currentUser.uid,
      (cloudOrders) => {
        setOrdersLoading(false);
        if (cloudOrders.length > 0) {
          setOrders(cloudOrders);
        }
      },
      () => {
        setOrdersLoading(false);
      }
    );

    return () => unsubscribe();
  }, [isFirebaseMode, currentUser.uid]);

  const updateLiveState = useCallback(
    (updater: (prev: LiveShopState) => LiveShopState) => {
      setLiveState((prev) => {
        const next = updater(prev);
        saveLiveShopState(next);
        return next;
      });
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-2), { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const handleDemoAction = useCallback(
    (label: string) => {
      pushToast({
        title: `${label} — Preview Module`,
        description: `${label} metrics are consolidated inside Dashboard, Live Shop, and Orders.`,
        variant: 'info',
      });
    },
    [pushToast]
  );

  const handleOpenOrder = useCallback((orderId: string) => {
    setSelectedOrderId(orderId);
    setActiveScreen('order-details');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenCreateModal = useCallback(() => {
    setEditingOrder(null);
    setPrefillDraft(null);
    setOrderModalOpen(true);
  }, []);

  const handleCreateOrderFromDraft = useCallback((draft: OrderPrefillDraft) => {
    setEditingOrder(null);
    setPrefillDraft(draft);
    setOrderModalOpen(true);
  }, []);

  const handleOpenEditModal = useCallback(
    (order: Order) => {
      if (order.status === 'Delivered' || order.status === 'Cancelled') {
        pushToast({
          title: `Order ${order.id} is finalized`,
          description: `Orders marked ${order.status} cannot be modified.`,
          variant: 'warning',
        });
        return;
      }
      setPrefillDraft(null);
      setEditingOrder(order);
      setOrderModalOpen(true);
    },
    [pushToast]
  );

  const syncLiveCatalogAfterOrder = useCallback(
    (payload: OrderFormPayload, createdOrderNum: string, sourceCommentId?: string) => {
      updateLiveState((prev) => {
        const nextProducts = prev.products.map((prod) => {
          const matchedQty = payload.items
            .filter((i) => i.sku.toLowerCase() === prod.sku.toLowerCase())
            .reduce((sum, i) => sum + i.quantity, 0);
          if (matchedQty <= 0) return prod;
          return {
            ...prod,
            stock: Math.max(0, prod.stock - matchedQty),
            lastOrderLabel: 'Just now',
            lastPaidLabel:
              payload.paymentStatus === 'Paid' ? 'Just now' : prod.lastPaidLabel,
          };
        });

        const nextComments = sourceCommentId
          ? prev.comments.map((c) =>
              c.id === sourceCommentId
                ? { ...c, convertedOrderId: createdOrderNum }
                : c
            )
          : prev.comments;

        return {
          ...prev,
          products: nextProducts,
          comments: nextComments,
        };
      });
    },
    [updateLiveState]
  );

  const handleSubmitOrderModal = useCallback(
    async (payload: OrderFormPayload) => {
      const actorName = currentUser.name;
      const displayTs = formatDisplayTimestamp();

      if (editingOrder) {
        if (isFirebaseMode && editingOrder.docId) {
          await updateOrderInFirestore(
            editingOrder.docId,
            payload,
            editingOrder.customerId
          );
        }

        const editLog: ActivityLogEntry = {
          id: `act-${Date.now()}`,
          title: 'Order details updated',
          description: `Customer info or line items updated (${payload.items.length} item(s), SAR ${payload.total.toLocaleString('en-US')}).`,
          timestamp: displayTs,
          actor: actorName,
        };

        setOrders((prev) => {
          const next = prev.map((o) =>
            o.id === editingOrder.id
              ? {
                  ...o,
                  customerName: payload.customerName,
                  customerEmail: payload.customerEmail,
                  customerPhone: payload.customerPhone,
                  shippingAddress: payload.shippingAddress,
                  city: payload.city,
                  items: payload.items,
                  subtotal: payload.subtotal,
                  shipping: payload.shipping,
                  total: payload.total,
                  paymentMethod: payload.paymentMethod,
                  paymentStatus: payload.paymentStatus,
                  activityLog: [editLog, ...o.activityLog],
                }
              : o
          );
          if (!isFirebaseMode) saveLocalOrders(next);
          return next;
        });

        pushToast({
          title: `Order ${editingOrder.id} updated`,
          description: 'Changes saved and totals recalculated.',
          variant: 'success',
        });
      } else {
        const nextOrderNum = computeNextOrderNumber(orders);
        let newOrder: Order;

        if (isFirebaseMode && currentUser.uid) {
          newOrder = await createOrderInFirestore(
            currentUser.uid,
            payload,
            actorName,
            nextOrderNum
          );
        } else {
          const { date, isoDate } = formatOrderDate();
          const initialStatus: OrderStatus = payload.status || 'Pending';
          newOrder = {
            id: nextOrderNum,
            docId: toFirestoreDocId(nextOrderNum),
            customerName: payload.customerName,
            customerEmail: payload.customerEmail,
            customerPhone: payload.customerPhone,
            shippingAddress: payload.shippingAddress,
            city: payload.city,
            date,
            isoDate,
            items: payload.items,
            subtotal: payload.subtotal,
            shipping: payload.shipping,
            total: payload.total,
            paymentMethod: payload.paymentMethod,
            paymentStatus: payload.paymentStatus,
            status: initialStatus,
            activityLog: [
              {
                id: `act-${Date.now()}`,
                title: `Order created (${initialStatus})`,
                description: `${payload.items.length} item(s) totaling SAR ${payload.total.toLocaleString('en-US')}.`,
                timestamp: displayTs,
                actor: actorName,
                status: initialStatus,
              },
            ],
          };
        }

        setOrders((prev) => {
          const next = [newOrder, ...prev.filter((o) => o.id !== newOrder.id)];
          if (!isFirebaseMode) saveLocalOrders(next);
          return next;
        });
        setSelectedOrderId(newOrder.id);

        syncLiveCatalogAfterOrder(
          payload,
          nextOrderNum,
          prefillDraft?.sourceCommentId
        );

        pushToast({
          title: `Order ${nextOrderNum} created`,
          description: `${payload.customerName} · SAR ${payload.total.toLocaleString('en-US')}`,
          variant: 'success',
        });
      }
    },
    [
      currentUser.name,
      currentUser.uid,
      editingOrder,
      isFirebaseMode,
      orders,
      prefillDraft?.sourceCommentId,
      pushToast,
      syncLiveCatalogAfterOrder,
    ]
  );

  const handleUpdateOrderStatus = useCallback(
    async (orderId: string, newStatus: OrderStatus) => {
      const target = orders.find((o) => o.id === orderId);
      if (!target) return;

      if (target.status === 'Delivered' || target.status === 'Cancelled') {
        pushToast({
          title: `Order ${orderId} is locked`,
          description: `Finalized (${target.status}) orders cannot change status.`,
          variant: 'warning',
        });
        return;
      }

      if (target.status === newStatus) return;

      const timestamp = formatDisplayTimestamp();
      const actorName = currentUser.name;

      if (isFirebaseMode && currentUser.uid && target.docId) {
        await updateOrderStatusInFirestore({
          uid: currentUser.uid,
          orderDocId: target.docId,
          previousStatus: target.status,
          newStatus,
          currentPaymentStatus: target.paymentStatus,
          actorName,
          description: STATUS_DESCRIPTIONS[newStatus],
        });
      }

      setOrders((prev) => {
        const next = prev.map((order) => {
          if (order.id !== orderId) return order;

          const newLog: ActivityLogEntry = {
            id: `act-${Date.now()}`,
            title: `Status updated to ${newStatus}`,
            description: STATUS_DESCRIPTIONS[newStatus],
            timestamp,
            actor: actorName,
            status: newStatus,
          };

          let nextPaymentStatus = order.paymentStatus;
          if (newStatus === 'Cancelled' && order.paymentStatus === 'Paid') {
            nextPaymentStatus = 'Refunded';
          }

          return {
            ...order,
            status: newStatus,
            paymentStatus: nextPaymentStatus,
            activityLog: [newLog, ...order.activityLog],
          };
        });
        if (!isFirebaseMode) saveLocalOrders(next);
        return next;
      });

      pushToast({
        title: `Order ${orderId} updated to ${newStatus}`,
        description: `Timeline & dashboard metrics synced at ${timestamp}.`,
        variant: 'success',
      });
    },
    [currentUser.name, currentUser.uid, isFirebaseMode, orders, pushToast]
  );

  const handleConfirmCancelOrder = useCallback(
    async (order: Order) => {
      await handleUpdateOrderStatus(order.id, 'Cancelled');
    },
    [handleUpdateOrderStatus]
  );

  const handleOpenLogin = () => {
    setViewMode('login');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenSignup = () => {
    setViewMode('signup');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEnterWorkspace = (targetScreen: ScreenRoute, orderId?: string) => {
    setCurrentUser(SINGLE_DEMO_USER);
    setOrders(loadLocalOrders());
    if (orderId) {
      setSelectedOrderId(orderId);
    }
    setActiveScreen(targetScreen);
    setViewMode('workspace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAuthSuccess = (user: AuthUser) => {
    setCurrentUser(user);
    if (user.isDemo) {
      setOrders(loadLocalOrders());
    }
    setActiveScreen('dashboard');
    setViewMode('workspace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    pushToast({
      title: `Welcome, ${user.name}`,
      description: user.isDemo
        ? 'Signed in with the George demo workspace.'
        : `Signed in to ${user.storeName}.`,
      variant: 'success',
    });
  };

  const handleLogout = async () => {
    setSearchQuery('');
    if (!currentUser.isDemo && isFirebaseConfigured) {
      try {
        await signOut(auth);
      } catch {
        // Ignore signOut failures cleanly
      }
    }
    setCurrentUser(SINGLE_DEMO_USER);
    setOrders(loadLocalOrders());
    setViewMode('login');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToLanding = () => {
    setViewMode('landing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectPlatform = useCallback(
    (platform: SocialPlatform) => {
      const channel =
        PLATFORM_CHANNELS.find((c) => c.id === platform) || PLATFORM_CHANNELS[0];
      updateLiveState((prev) => ({
        ...prev,
        activePlatform: platform,
        viewerCount: channel.baseViewers,
      }));
      setActiveScreen('live-shop');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [updateLiveState]
  );

  const handleToggleLive = useCallback(() => {
    updateLiveState((prev) => {
      const nextLive = !prev.isLive;
      pushToast({
        title: nextLive
          ? `${prev.activePlatform} Live session started`
          : 'Live broadcast paused',
        description: nextLive
          ? 'Real-time viewer tracking and comment capture enabled.'
          : 'Live catalog remains accessible in standby mode.',
        variant: nextLive ? 'success' : 'info',
      });
      return {
        ...prev,
        isLive: nextLive,
      };
    });
  }, [pushToast, updateLiveState]);

  const handlePinProduct = useCallback(
    (productId: string) => {
      updateLiveState((prev) => ({
        ...prev,
        pinnedProductId: productId,
      }));
    },
    [updateLiveState]
  );

  const handleAddProduct = useCallback(
    (product: LiveProduct) => {
      updateLiveState((prev) => ({
        ...prev,
        products: [product, ...prev.products],
        pinnedProductId: product.id,
      }));
      pushToast({
        title: `${product.title} added`,
        description: `SKU ${product.sku} · SAR ${product.unitPrice} pinned to Live Shop.`,
        variant: 'success',
      });
    },
    [pushToast, updateLiveState]
  );

  const handleAddComment = useCallback(
    (comment: LiveComment) => {
      updateLiveState((prev) => ({
        ...prev,
        comments: [comment, ...prev.comments],
      }));
    },
    [updateLiveState]
  );

  const handleLikeStream = useCallback(() => {
    updateLiveState((prev) => ({
      ...prev,
      likesCount: prev.likesCount + 120,
    }));
  }, [updateLiveState]);

  const selectedOrder =
    orders.find((o) => o.id === selectedOrderId) ||
    orders.find((o) => o.id === '#WSL-4082') ||
    orders[0];

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence mode="wait">
        {viewMode === 'landing' && (
          <LandingScreen
            key="landing-screen"
            orders={orders}
            onOpenLogin={handleOpenLogin}
            onOpenSignup={handleOpenSignup}
            onEnterWorkspace={handleEnterWorkspace}
            onDemoAction={handleDemoAction}
          />
        )}

        {viewMode === 'login' && (
          <LoginScreen
            key="login-screen"
            onBackToLanding={handleBackToLanding}
            onOpenSignup={handleOpenSignup}
            onLoginSuccess={handleAuthSuccess}
          />
        )}

        {viewMode === 'signup' && (
          <SignupView
            key="signup-screen"
            onBackToLanding={handleBackToLanding}
            onOpenLogin={handleOpenLogin}
            onAuthSuccess={handleAuthSuccess}
          />
        )}

        {viewMode === 'workspace' && (
          <AppShell
            key="app-shell"
            currentUser={currentUser}
            activeScreen={activeScreen}
            activePlatform={liveState.activePlatform}
            isLiveActive={liveState.isLive}
            onSelectPlatform={handleSelectPlatform}
            onNavigate={(screen) => {
              setActiveScreen(screen);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            orders={orders}
            globalSearch={searchQuery}
            onGlobalSearchChange={setSearchQuery}
            onOpenOrder={handleOpenOrder}
            onDemoAction={handleDemoAction}
            onBackToLanding={handleBackToLanding}
            onLogout={handleLogout}
          >
            <AnimatePresence mode="wait">
              {activeScreen === 'dashboard' && (
                <DashboardScreen
                  key="screen-dashboard"
                  userName={currentUser.name}
                  storeName={currentUser.storeName}
                  orders={orders}
                  isLoading={ordersLoading}
                  onViewAllOrders={() => setActiveScreen('orders')}
                  onOpenOrder={handleOpenOrder}
                  onCreateOrder={handleOpenCreateModal}
                />
              )}

              {activeScreen === 'live-shop' && (
                <LiveShopScreen
                  key="screen-live-shop"
                  liveState={liveState}
                  orders={orders}
                  onToggleLive={handleToggleLive}
                  onSelectPlatform={handleSelectPlatform}
                  onPinProduct={handlePinProduct}
                  onAddProduct={handleAddProduct}
                  onAddComment={handleAddComment}
                  onLikeStream={handleLikeStream}
                  onCreateOrderFromDraft={handleCreateOrderFromDraft}
                  onOpenOrder={handleOpenOrder}
                  onGoToOrders={() => setActiveScreen('orders')}
                  onNotify={(title, description) =>
                    pushToast({ title, description, variant: 'info' })
                  }
                />
              )}

              {activeScreen === 'orders' && (
                <OrdersScreen
                  key="screen-orders"
                  orders={orders}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  onOpenOrder={handleOpenOrder}
                  onCreateOrder={handleOpenCreateModal}
                  onEditOrder={handleOpenEditModal}
                  onUpdateStatus={handleUpdateOrderStatus}
                  onRequestCancelOrder={(order) => setCancelTargetOrder(order)}
                />
              )}

              {activeScreen === 'order-details' && selectedOrder && (
                <OrderDetailsScreen
                  key={`screen-details-${selectedOrder.id}`}
                  order={selectedOrder}
                  isFirebaseMode={isFirebaseMode}
                  onBackToOrders={() => setActiveScreen('orders')}
                  onUpdateStatus={handleUpdateOrderStatus}
                  onEditOrder={handleOpenEditModal}
                  onRequestCancelOrder={(order) => setCancelTargetOrder(order)}
                />
              )}
            </AnimatePresence>
          </AppShell>
        )}
      </AnimatePresence>

      <CreateEditOrderModal
        isOpen={orderModalOpen}
        editingOrder={editingOrder}
        prefillDraft={prefillDraft}
        catalogProducts={liveState.products}
        existingOrders={orders}
        onClose={() => {
          setOrderModalOpen(false);
          setEditingOrder(null);
          setPrefillDraft(null);
        }}
        onSubmit={handleSubmitOrderModal}
      />

      <ConfirmCancelDialog
        order={cancelTargetOrder}
        onClose={() => setCancelTargetOrder(null)}
        onConfirmCancel={handleConfirmCancelOrder}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </MotionConfig>
  );
}
