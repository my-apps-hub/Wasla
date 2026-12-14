import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  where,
  limit,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  Timestamp,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import {
  ActivityLogEntry,
  Order,
  OrderFormPayload,
  OrderStatus,
  PaymentStatus,
} from '../types';
import { INITIAL_ORDERS } from '../data/orders';

const LOCAL_ORDERS_KEY = 'wasla_orders_v1';

const inflightUserProfiles = new Map<
  string,
  Promise<{ name: string; storeName: string }>
>();
const inflightSeeds = new Map<string, Promise<void>>();

function toUidPrefix(uid: string): string {
  const cleaned = uid.replace(/[^a-zA-Z0-9_\-]/g, '').slice(0, 10);
  return cleaned || 'merchant';
}

export function toFirestoreDocId(orderId: string): string {
  return orderId.replace(/^#/, '').replace(/[^a-zA-Z0-9_\-]/g, '-');
}

export function formatDisplayTimestamp(dateObj: Date = new Date()): string {
  const datePart = dateObj.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
  const timePart = dateObj.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
  return `${datePart} · ${timePart}`;
}

export function formatOrderDate(dateObj: Date = new Date()): {
  date: string;
  isoDate: string;
} {
  const date = dateObj.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
  const isoDate = dateObj.toISOString().slice(0, 10);
  return { date, isoDate };
}

// ==========================================
// LocalStorage Persistence (Demo / Fallback)
// ==========================================

export function loadLocalOrders(): Order[] {
  try {
    const raw = localStorage.getItem(LOCAL_ORDERS_KEY);
    if (!raw) {
      localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(INITIAL_ORDERS));
      return INITIAL_ORDERS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as Order[];
    }
    return INITIAL_ORDERS;
  } catch {
    return INITIAL_ORDERS;
  }
}

export function saveLocalOrders(orders: Order[]): void {
  try {
    localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(orders));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

// ==========================================
// Cloud Firestore Operations
// ==========================================

export async function ensureUserProfile(params: {
  uid: string;
  name: string;
  email: string;
  storeName: string;
  preferCustomStore?: boolean;
}): Promise<{ name: string; storeName: string }> {
  const safeName = params.name.trim().slice(0, 100) || 'Merchant';
  const safeEmail = params.email.trim().slice(0, 160) || 'merchant@wasla.sa';
  const safeStore = params.storeName.trim().slice(0, 120) || 'Wasla Storefront';

  const existingPromise = inflightUserProfiles.get(params.uid);
  if (existingPromise) {
    const result = await existingPromise;
    if (params.preferCustomStore && result.storeName !== safeStore) {
      const path = `users/${params.uid}`;
      try {
        await updateDoc(doc(db, 'users', params.uid), {
          name: safeName,
          storeName: safeStore,
          updatedAt: serverTimestamp(),
        });
        return { name: safeName, storeName: safeStore };
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    }
    return result;
  }

  const run = (async (): Promise<{ name: string; storeName: string }> => {
    const path = `users/${params.uid}`;
    const userRef = doc(db, 'users', params.uid);

    try {
      if (auth.currentUser && auth.currentUser.uid === params.uid) {
        await auth.currentUser.getIdToken();
      }
      const snap = await getDoc(userRef);
      if (!snap.exists()) {
        await setDoc(userRef, {
          uid: params.uid,
          name: safeName,
          email: safeEmail,
          role: 'merchant',
          storeName: safeStore,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        return { name: safeName, storeName: safeStore };
      }
      const data = snap.data();
      const existingName =
        (typeof data?.name === 'string' && data.name) || safeName;
      const existingStore =
        (typeof data?.storeName === 'string' && data.storeName) || safeStore;

      if (params.preferCustomStore && existingStore !== safeStore) {
        await updateDoc(userRef, {
          name: safeName,
          storeName: safeStore,
          updatedAt: serverTimestamp(),
        });
        return { name: safeName, storeName: safeStore };
      }

      return {
        name: existingName,
        storeName: existingStore,
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    } finally {
      inflightUserProfiles.delete(params.uid);
    }
  })();

  inflightUserProfiles.set(params.uid, run);
  return run;
}

export async function seedInitialOrdersToFirestore(
  uid: string,
  actorName: string
): Promise<void> {
  const seedKey = `wasla_firestore_seeded_${uid}`;
  if (localStorage.getItem(seedKey) === 'true') {
    return;
  }

  const existingSeed = inflightSeeds.get(uid);
  if (existingSeed) {
    return existingSeed;
  }

  const run = (async () => {
    try {
      if (auth.currentUser && auth.currentUser.uid === uid) {
        await auth.currentUser.getIdToken();
        if (!auth.currentUser.emailVerified) {
          return;
        }
      }

      // Check Firestore first so signing in on a new browser/device never re-seeds existing orders
      const existingSnap = await getDocs(
        query(collection(db, 'orders'), where('ownerId', '==', uid), limit(1))
      );
      if (!existingSnap.empty) {
        localStorage.setItem(seedKey, 'true');
        return;
      }

      const uidPrefix = toUidPrefix(uid);
      const batch = writeBatch(db);
      // Seed realistic initial orders (including #WSL-4082) in a single atomic batch
      for (const order of INITIAL_ORDERS) {
        const orderDocId = `${uidPrefix}-${toFirestoreDocId(order.id)}`;
        const customerDocId = `cust-${orderDocId}`;

        const customerRef = doc(db, 'customers', customerDocId);
        batch.set(customerRef, {
          id: customerDocId,
          ownerId: uid,
          name: order.customerName.slice(0, 120),
          email: (order.customerEmail || '').slice(0, 160),
          phone: order.customerPhone.slice(0, 40),
          address: order.shippingAddress.slice(0, 300),
          city: order.city.slice(0, 80),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        const orderRef = doc(db, 'orders', orderDocId);
        batch.set(orderRef, {
          id: orderDocId,
          orderNumber: order.id,
          ownerId: uid,
          customerId: customerDocId,
          customerName: order.customerName.slice(0, 120),
          customerEmail: (order.customerEmail || '').slice(0, 160),
          customerPhone: order.customerPhone.slice(0, 40),
          shippingAddress: order.shippingAddress.slice(0, 300),
          city: order.city.slice(0, 80),
          date: order.date,
          isoDate: order.isoDate,
          items: order.items.slice(0, 20),
          subtotal: Number(order.subtotal),
          shipping: Number(order.shipping),
          total: Number(order.total),
          paymentMethod: order.paymentMethod.slice(0, 80),
          paymentStatus: order.paymentStatus,
          status: order.status,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        const chronologicalLogs = [...order.activityLog].reverse();
        if (chronologicalLogs.length === 0) {
          const fallbackId = `hist-${orderDocId}-1`;
          const histRef = doc(db, 'orders', orderDocId, 'history', fallbackId);
          batch.set(histRef, {
            id: fallbackId,
            orderId: orderDocId,
            ownerId: uid,
            previousStatus: 'None',
            newStatus: order.status,
            title: `Order initialized as ${order.status}`,
            description: `Order ${order.id} synced to Wasla workspace.`,
            timestamp: `${order.date} · 09:00 AM`,
            actor: actorName || 'System',
            createdAt: serverTimestamp(),
          });
        } else {
          chronologicalLogs.forEach((entry, idx) => {
            const prevStatus =
              idx === 0
                ? 'None'
                : chronologicalLogs[idx - 1].status || 'Pending';
            const nextStatus = entry.status || order.status;
            const histId = `${uidPrefix}-${toFirestoreDocId(entry.id)}`;
            const histRef = doc(db, 'orders', orderDocId, 'history', histId);
            batch.set(histRef, {
              id: histId,
              orderId: orderDocId,
              ownerId: uid,
              previousStatus: prevStatus,
              newStatus: nextStatus,
              title: entry.title.slice(0, 140),
              description: entry.description.slice(0, 300),
              timestamp: entry.timestamp.slice(0, 64),
              actor: (entry.actor || actorName || 'System').slice(0, 100),
              createdAt: serverTimestamp(),
            });
          });
        }
      }

      await batch.commit();
      localStorage.setItem(seedKey, 'true');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'orders');
    } finally {
      inflightSeeds.delete(uid);
    }
  })();

  inflightSeeds.set(uid, run);
  return run;
}

export function subscribeToOrders(
  uid: string,
  onOrders: (orders: Order[]) => void,
  onEmpty: () => void
): () => void {
  const path = 'orders';
  const q = query(
    collection(db, path),
    where('ownerId', '==', uid),
    limit(50)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      if (snapshot.empty) {
        onEmpty();
        onOrders([]);
        return;
      }

      const list: Order[] = snapshot.docs.map((snap) => {
        const d = snap.data();
        return {
          id: String(d.orderNumber || `#${snap.id}`),
          docId: snap.id,
          customerId: String(d.customerId || ''),
          ownerId: String(d.ownerId || uid),
          customerName: String(d.customerName || ''),
          customerEmail: String(d.customerEmail || ''),
          customerPhone: String(d.customerPhone || ''),
          shippingAddress: String(d.shippingAddress || ''),
          city: String(d.city || ''),
          date: String(d.date || ''),
          isoDate: String(d.isoDate || ''),
          items: Array.isArray(d.items) ? d.items : [],
          subtotal: Number(d.subtotal || 0),
          shipping: Number(d.shipping || 0),
          total: Number(d.total || 0),
          paymentMethod: String(d.paymentMethod || ''),
          paymentStatus: (d.paymentStatus as PaymentStatus) || 'Paid',
          status: (d.status as OrderStatus) || 'Pending',
          activityLog: [],
        };
      });

      // Sort newest first by isoDate then orderNumber descending
      list.sort((a, b) => {
        if (b.isoDate !== a.isoDate) return b.isoDate.localeCompare(a.isoDate);
        return b.id.localeCompare(a.id);
      });

      onOrders(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeToOrderHistory(
  orderDocId: string,
  onHistory: (entries: ActivityLogEntry[]) => void
): () => void {
  const path = `orders/${orderDocId}/history`;
  const q = query(collection(db, 'orders', orderDocId, 'history'), limit(50));

  return onSnapshot(
    q,
    (snapshot) => {
      const rows: { createdMs: number; entry: ActivityLogEntry }[] =
        snapshot.docs.map((snap) => {
          const d = snap.data();
          const created = d.createdAt;
          const createdMs =
            created instanceof Timestamp ? created.toMillis() : Date.now();
          return {
            createdMs,
            entry: {
              id: snap.id,
              title: String(d.title || 'Status updated'),
              description: String(d.description || ''),
              timestamp: String(d.timestamp || ''),
              actor: String(d.actor || 'Merchant'),
              status: d.newStatus as OrderStatus | undefined,
              previousStatus: d.previousStatus as OrderStatus | 'None' | undefined,
              newStatus: d.newStatus as OrderStatus | undefined,
            },
          };
        });

      rows.sort((a, b) => {
        if (b.createdMs !== a.createdMs) return b.createdMs - a.createdMs;
        return b.entry.id.localeCompare(a.entry.id);
      });
      onHistory(rows.map((r) => r.entry));
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function createOrderInFirestore(
  uid: string,
  payload: OrderFormPayload,
  actorName: string,
  nextOrderNum: string
): Promise<Order> {
  const uidPrefix = toUidPrefix(uid);
  const uniqueSuffix = Date.now().toString(36);
  const orderDocId = `${uidPrefix}-${toFirestoreDocId(nextOrderNum)}-${uniqueSuffix}`;
  const customerDocId = `cust-${orderDocId}`;
  const historyDocId = `hist-${orderDocId}`;
  const { date, isoDate } = formatOrderDate();
  const displayTs = formatDisplayTimestamp();
  const initialStatus: OrderStatus = payload.status || 'Pending';

  const cleanItems = payload.items.slice(0, 20);
  const batch = writeBatch(db);

  try {
    const customerRef = doc(db, 'customers', customerDocId);
    batch.set(customerRef, {
      id: customerDocId,
      ownerId: uid,
      name: payload.customerName.trim().slice(0, 120),
      email: payload.customerEmail.trim().slice(0, 160),
      phone: payload.customerPhone.trim().slice(0, 40),
      address: payload.shippingAddress.trim().slice(0, 300),
      city: payload.city.trim().slice(0, 80),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const orderRef = doc(db, 'orders', orderDocId);
    batch.set(orderRef, {
      id: orderDocId,
      orderNumber: nextOrderNum,
      ownerId: uid,
      customerId: customerDocId,
      customerName: payload.customerName.trim().slice(0, 120),
      customerEmail: payload.customerEmail.trim().slice(0, 160),
      customerPhone: payload.customerPhone.trim().slice(0, 40),
      shippingAddress: payload.shippingAddress.trim().slice(0, 300),
      city: payload.city.trim().slice(0, 80),
      date,
      isoDate,
      items: cleanItems,
      subtotal: Number(payload.subtotal),
      shipping: Number(payload.shipping),
      total: Number(payload.total),
      paymentMethod: payload.paymentMethod.trim().slice(0, 80),
      paymentStatus: payload.paymentStatus,
      status: initialStatus,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const historyRef = doc(db, 'orders', orderDocId, 'history', historyDocId);
    batch.set(historyRef, {
      id: historyDocId,
      orderId: orderDocId,
      ownerId: uid,
      previousStatus: 'None',
      newStatus: initialStatus,
      title: `Order created (${initialStatus})`,
      description: `${cleanItems.length} item(s) totaling SAR ${payload.total.toLocaleString('en-US')}.`,
      timestamp: displayTs,
      actor: actorName.slice(0, 100),
      createdAt: serverTimestamp(),
    });

    await batch.commit();

    return {
      id: nextOrderNum,
      docId: orderDocId,
      customerId: customerDocId,
      ownerId: uid,
      customerName: payload.customerName.trim(),
      customerEmail: payload.customerEmail.trim(),
      customerPhone: payload.customerPhone.trim(),
      shippingAddress: payload.shippingAddress.trim(),
      city: payload.city.trim(),
      date,
      isoDate,
      items: cleanItems,
      subtotal: Number(payload.subtotal),
      shipping: Number(payload.shipping),
      total: Number(payload.total),
      paymentMethod: payload.paymentMethod.trim(),
      paymentStatus: payload.paymentStatus,
      status: initialStatus,
      activityLog: [
        {
          id: historyDocId,
          title: `Order created (${initialStatus})`,
          description: `${cleanItems.length} item(s) totaling SAR ${payload.total.toLocaleString('en-US')}.`,
          timestamp: displayTs,
          actor: actorName,
          status: initialStatus,
        },
      ],
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `orders/${orderDocId}`);
  }
}

export async function updateOrderInFirestore(
  orderDocId: string,
  payload: OrderFormPayload,
  customerDocId?: string
): Promise<void> {
  const path = `orders/${orderDocId}`;
  try {
    await updateDoc(doc(db, 'orders', orderDocId), {
      customerName: payload.customerName.trim().slice(0, 120),
      customerEmail: payload.customerEmail.trim().slice(0, 160),
      customerPhone: payload.customerPhone.trim().slice(0, 40),
      shippingAddress: payload.shippingAddress.trim().slice(0, 300),
      city: payload.city.trim().slice(0, 80),
      items: payload.items.slice(0, 20),
      subtotal: Number(payload.subtotal),
      shipping: Number(payload.shipping),
      total: Number(payload.total),
      paymentMethod: payload.paymentMethod.trim().slice(0, 80),
      paymentStatus: payload.paymentStatus,
      updatedAt: serverTimestamp(),
    });

    if (customerDocId) {
      await updateDoc(doc(db, 'customers', customerDocId), {
        name: payload.customerName.trim().slice(0, 120),
        email: payload.customerEmail.trim().slice(0, 160),
        phone: payload.customerPhone.trim().slice(0, 40),
        address: payload.shippingAddress.trim().slice(0, 300),
        city: payload.city.trim().slice(0, 80),
        updatedAt: serverTimestamp(),
      }).catch(() => {
        // Ignore if legacy order lacks linked customer doc
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateOrderStatusInFirestore(params: {
  uid: string;
  orderDocId: string;
  previousStatus: OrderStatus;
  newStatus: OrderStatus;
  currentPaymentStatus: PaymentStatus;
  actorName: string;
  description: string;
}): Promise<void> {
  const path = `orders/${params.orderDocId}`;
  const historyDocId = `hist-${Date.now()}`;
  const displayTs = formatDisplayTimestamp();

  let nextPaymentStatus = params.currentPaymentStatus;
  if (params.newStatus === 'Cancelled' && params.currentPaymentStatus === 'Paid') {
    nextPaymentStatus = 'Refunded';
  }

  try {
    const batch = writeBatch(db);
    const orderRef = doc(db, 'orders', params.orderDocId);
    batch.update(orderRef, {
      status: params.newStatus,
      paymentStatus: nextPaymentStatus,
      updatedAt: serverTimestamp(),
    });

    const historyRef = doc(db, 'orders', params.orderDocId, 'history', historyDocId);
    batch.set(historyRef, {
      id: historyDocId,
      orderId: params.orderDocId,
      ownerId: params.uid,
      previousStatus: params.previousStatus,
      newStatus: params.newStatus,
      title: `Status updated to ${params.newStatus}`,
      description: params.description.slice(0, 300),
      timestamp: displayTs,
      actor: params.actorName.slice(0, 100),
      createdAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
