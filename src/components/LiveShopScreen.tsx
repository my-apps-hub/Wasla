import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Video,
  VideoOff,
  Search,
  Plus,
  TrendingUp,
  ArrowUpDown,
  Eye,
  Heart,
  ShoppingBag,
  Share2,
  Send,
  CheckCircle2,
  Monitor,
  Users,
  X,
  Package,
  Sparkles,
} from 'lucide-react';
import {
  LiveComment,
  LiveProduct,
  LiveShopState,
  Order,
  OrderPrefillDraft,
  SocialPlatform,
} from '../types';
import { LIVESTREAM_HOST_IMAGE, PLATFORM_CHANNELS } from '../data/liveShop';
import { PRODUCT_IMAGES } from '../data/orders';
import { computeStoreMetrics } from '../data/demoData';
import { currencyUnit, useLanguage } from '../i18n/LanguageContext';
import { AnimatedCounter, BidiText, FAST_EASE, formatEGP } from './ui/SharedUI';

interface LiveShopScreenProps {
  liveState: LiveShopState;
  orders: Order[];
  isDemo?: boolean;
  onToggleLive: () => void;
  onSelectPlatform: (platform: SocialPlatform) => void;
  onPinProduct: (productId: string) => void;
  onAddProduct: (product: LiveProduct) => void;
  onAddComment: (comment: LiveComment) => void;
  onLikeStream: () => void;
  onCreateOrderFromDraft: (draft: OrderPrefillDraft) => void;
  onOpenOrder: (orderId: string) => void;
  onGoToOrders: () => void;
  onNotify: (title: string, description?: string) => void;
}

const THUMB_CHOICES = [
  { label: 'Ceramic Carafe', src: PRODUCT_IMAGES.carafe },
  { label: 'ANC Earbuds', src: PRODUCT_IMAGES.earbuds },
  { label: 'Leather Sleeve', src: PRODUCT_IMAGES.sleeve },
  { label: 'Reed Diffuser', src: PRODUCT_IMAGES.diffuser },
  { label: 'Specialty Coffee', src: PRODUCT_IMAGES.coffee },
];

export function LiveShopScreen({
  liveState,
  orders,
  isDemo = false,
  onToggleLive,
  onSelectPlatform,
  onPinProduct,
  onAddProduct,
  onAddComment,
  onLikeStream,
  onCreateOrderFromDraft,
  onOpenOrder,
  onGoToOrders,
  onNotify,
}: LiveShopScreenProps) {
  const { lang, isRTL } = useLanguage();
  const [revenueMode, setRevenueMode] = useState<'session' | 'fulfillment'>('session');
  const [gaugeMode, setGaugeMode] = useState<'audience' | 'channels'>('audience');
  const [trendMode, setTrendMode] = useState<'hourly' | 'conversion'>('hourly');
  const [hoveredTrendIdx, setHoveredTrendIdx] = useState<number | null>(1);

  const [productQuery, setProductQuery] = useState('');
  const [addProductOpen, setAddProductOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSku, setNewSku] = useState('');
  const [newPrice, setNewPrice] = useState('220');
  const [newStock, setNewStock] = useState('15');
  const [newThumb, setNewThumb] = useState(THUMB_CHOICES[0].src);
  const [productFormError, setProductFormError] = useState('');

  const [commentInput, setCommentInput] = useState('');

  // Enrich catalog items with live order counts from actual Wasla orders
  const productRows = useMemo(() => {
    return liveState.products.map((prod) => {
      let liveOrderCount = 0;
      let livePaidCount = 0;
      let liveOrderRevenue = 0;

      for (const order of orders) {
        if (order.status === 'Cancelled') continue;
        for (const item of order.items) {
          if (item.sku.toLowerCase() === prod.sku.toLowerCase()) {
            liveOrderCount += item.quantity;
            liveOrderRevenue += item.quantity * item.unitPrice;
            if (order.paymentStatus === 'Paid') {
              livePaidCount += item.quantity;
            }
          }
        }
      }

      const totalOrders = prod.baseOrders + liveOrderCount;
      const totalPaid = prod.basePaid + livePaidCount;
      const totalRevenue =
        prod.basePaid * prod.unitPrice + liveOrderRevenue;

      return {
        ...prod,
        totalOrders,
        totalPaid,
        totalRevenue,
      };
    });
  }, [liveState.products, orders]);

  const filteredProducts = useMemo(() => {
    const q = productQuery.trim().toLowerCase();
    if (!q) return productRows;
    return productRows.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q)
    );
  }, [productRows, productQuery]);

  const storeMetrics = useMemo(() => computeStoreMetrics(orders), [orders]);

  const liveMetrics = useMemo(() => {
    const activeOrders = orders.filter((o) => o.status !== 'Cancelled');
    const totalUnitSales = activeOrders.reduce(
      (sum, o) => sum + o.items.reduce((q, item) => q + item.quantity, 0),
      0
    );
    const totalRevenue = storeMetrics.totalRevenue;
    const grossMarginPercent = totalRevenue > 0 ? 34 : 0;
    const avgCtr =
      productRows.length > 0
        ? (
            productRows.reduce((s, p) => s + p.ctr, 0) / productRows.length
          ).toFixed(1)
        : '0.0';
    const paidOrdersCount = storeMetrics.paidCount;
    const pendingOrdersCount = orders.filter(
      (o) =>
        o.status === 'Pending' ||
        o.status === 'Confirmed' ||
        o.status === 'Processing'
    ).length;
    const avgOrderValue = storeMetrics.aov;

    return {
      totalRevenue,
      totalUnitSales,
      grossMarginPercent,
      avgCtr,
      paidOrdersCount,
      pendingOrdersCount,
      avgOrderValue,
      totalViewers: liveState.isLive
        ? liveState.viewerCount > 0
          ? liveState.viewerCount * 9 + 2000
          : 0
        : liveState.viewerCount * 4,
    };
  }, [productRows, orders, storeMetrics, liveState.isLive, liveState.viewerCount]);

  const hasLiveOrSalesActivity =
    isDemo ||
    liveState.isLive ||
    liveMetrics.totalUnitSales > 0 ||
    orders.length > 0;

  const activeChannel =
    PLATFORM_CHANNELS.find((c) => c.id === liveState.activePlatform) ||
    PLATFORM_CHANNELS[0];

  const pinnedProduct =
    productRows.find((p) => p.id === liveState.pinnedProductId) ||
    productRows[0];

  // Semicircular gauge math
  const gaugeSplit = useMemo(() => {
    const totalNow = liveState.isLive ? liveState.viewerCount : 0;
    if (gaugeMode === 'audience') {
      const primary = Math.round(totalNow * 0.68);
      const secondary = Math.max(0, totalNow - primary);
      return {
        title: isRTL ? 'توزيع الجمهور (محاكاة)' : 'Audience Breakdown',
        primaryLabel: isRTL ? 'متسوقو الموبايل' : 'Mobile Shoppers',
        primaryDelta:
          totalNow > 0
            ? isRTL
              ? '+14% آخر 15 دقيقة'
              : '+14% last 15 min'
            : isRTL
            ? 'لا يوجد مشاهدون'
            : 'No active viewers',
        primaryDeltaPositive: totalNow > 0,
        primaryVal: primary,
        secondaryLabel: isRTL ? 'الكمبيوتر والويب' : 'Desktop & Web',
        secondaryDelta:
          totalNow > 0
            ? isRTL
              ? '-4% آخر 15 دقيقة'
              : '-4% last 15 min'
            : isRTL
            ? 'البث متوقف'
            : 'Stream offline',
        secondaryDeltaPositive: totalNow === 0,
        secondaryVal: secondary,
        ratio: totalNow > 0 ? 0.68 : 0,
      };
    }
    const primary = Math.round(totalNow * 0.74);
    const secondary = Math.max(0, totalNow - primary);
    return {
      title: isRTL ? 'زيارات القنوات (محاكاة)' : 'Channel Traffic',
      primaryLabel: isRTL ? `بث ${liveState.activePlatform}` : `${liveState.activePlatform} Live Feed`,
      primaryDelta:
        totalNow > 0
          ? isRTL
            ? '+22% وصول نشط'
            : '+22% active reach'
          : isRTL
          ? 'لا يوجد مشاهدون'
          : 'No active viewers',
      primaryDeltaPositive: true,
      primaryVal: primary,
      secondaryLabel: isRTL ? 'رابط المتجر المباشر' : 'Direct Store Link',
      secondaryDelta:
        totalNow > 0
          ? isRTL
            ? '+8% تحويلات'
            : '+8% conversions'
          : isRTL
          ? 'البث متوقف'
          : 'Stream offline',
      secondaryDeltaPositive: true,
      secondaryVal: secondary,
      ratio: totalNow > 0 ? 0.74 : 0,
    };
  }, [gaugeMode, liveState.isLive, liveState.viewerCount, liveState.activePlatform, isRTL]);

  // Engagement multi-series chart data
  const trendSeries = useMemo(() => {
    if (!hasLiveOrSalesActivity) {
      return [
        { time: '10:30', views: 0, comments: 0, shares: 0 },
        { time: '11:00', views: 0, comments: 0, shares: 0 },
        { time: '11:30', views: 0, comments: 0, shares: 0 },
        { time: '12:00', views: 0, comments: 0, shares: 0 },
        { time: '12:30', views: 0, comments: 0, shares: 0 },
      ];
    }
    if (trendMode === 'hourly') {
      return [
        { time: '10:30', views: 18, comments: 11, shares: 7 },
        { time: '11:00', views: 48, comments: 36, shares: 24 },
        { time: '11:30', views: 62, comments: 28, shares: 16 },
        { time: '12:00', views: 74, comments: 51, shares: 34 },
        { time: '12:30', views: 56, comments: 42, shares: 31 },
      ];
    }
    return [
      { time: '10:30', views: 24, comments: 15, shares: 10 },
      { time: '11:00', views: 54, comments: 40, shares: 28 },
      { time: '11:30', views: 68, comments: 47, shares: 29 },
      { time: '12:00', views: 82, comments: 59, shares: 44 },
      { time: '12:30', views: 72, comments: 53, shares: 39 },
    ];
  }, [hasLiveOrSalesActivity, trendMode]);

  const handleSubmitNewProduct = (e: React.FormEvent) => {
    e.preventDefault();
    setProductFormError('');

    const priceNum = Number(newPrice);
    const stockNum = Number(newStock);
    if (newTitle.trim().length < 2) {
      setProductFormError('Product title must be at least 2 characters.');
      return;
    }
    if (!Number.isFinite(priceNum) || priceNum <= 0) {
      setProductFormError('Enter a valid unit price in EGP.');
      return;
    }
    if (!Number.isFinite(stockNum) || stockNum < 0) {
      setProductFormError('Enter a valid stock quantity.');
      return;
    }

    const skuClean =
      newSku.trim().toUpperCase() ||
      `WSL-LV-${Math.floor(100 + Math.random() * 899)}`;

    const created: LiveProduct = {
      id: `prod-${Date.now()}`,
      title: newTitle.trim(),
      sku: skuClean,
      image: newThumb,
      stock: Math.round(stockNum),
      maxStock: Math.max(20, Math.round(stockNum)),
      unitPrice: Math.round(priceNum),
      ctr: 24.5,
      clicks: 120,
      baseOrders: 0,
      basePaid: 0,
      lastOrderLabel: 'New SKU',
      lastPaidLabel: '—',
    };

    onAddProduct(created);
    setNewTitle('');
    setNewSku('');
    setNewPrice('220');
    setNewStock('15');
    setAddProductOpen(false);
  };

  const handlePostSimulatedComment = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = commentInput.trim();
    if (!trimmed) return;

    const newComment: LiveComment = {
      id: `cmt-${Date.now()}`,
      author: isRTL ? 'مريم طارق (محاكاة)' : 'Mariam Tarek (Sample)',
      city: 'Cairo',
      phone: '+20 10 0000 0099',
      address: 'Zamalek, Cairo',
      platform: liveState.activePlatform,
      message: trimmed,
      productId: pinnedProduct?.id || liveState.products[0]?.id || '',
      timestamp: isRTL ? 'الآن' : 'Just now',
    };
    onAddComment(newComment);
    setCommentInput('');
  };

  const handleCreateFromProduct = (prod: LiveProduct) => {
    onCreateOrderFromDraft({
      platform: liveState.activePlatform,
      item: {
        id: `item-${Date.now()}`,
        title: prod.title,
        sku: prod.sku,
        quantity: 1,
        unitPrice: prod.unitPrice,
        image: prod.image,
      },
    });
  };

  const handleCreateFromComment = (comment: LiveComment) => {
    const targetProd =
      productRows.find((p) => p.id === comment.productId) || pinnedProduct;
    onCreateOrderFromDraft({
      customerName: comment.author.replace(/\s*\((Sample|محاكاة)\)\s*/g, '').trim(),
      customerPhone: comment.phone,
      city: comment.city,
      shippingAddress: comment.address,
      platform: comment.platform,
      sourceCommentId: comment.id,
      item: targetProd
        ? {
            id: `item-${Date.now()}`,
            title: targetProd.title,
            sku: targetProd.sku,
            quantity: 1,
            unitPrice: targetProd.unitPrice,
            image: targetProd.image,
          }
        : undefined,
    });
  };

  // Multi-series SVG layout helpers
  const chartW = 320;
  const chartH = 148;
  const chartPadX = 22;
  const chartPadTop = 16;
  const chartPadBottom = 24;

  const buildSmoothPath = (pts: { x: number; y: number }[]) => {
    if (pts.length === 0) return '';
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      const cx1 = p0.x + (p1.x - p0.x) * 0.45;
      const cx2 = p1.x - (p1.x - p0.x) * 0.45;
      d += ` C ${cx1} ${p0.y}, ${cx2} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    return d;
  };

  const mappedTrend = useMemo(() => {
    const usableW = chartW - chartPadX * 2;
    const usableH = chartH - chartPadTop - chartPadBottom;
    const mapY = (val: number) =>
      chartPadTop + usableH - (Math.min(100, Math.max(0, val)) / 90) * usableH;

    const viewsPts = trendSeries.map((pt, i) => ({
      x: chartPadX + (i / (trendSeries.length - 1)) * usableW,
      y: mapY(pt.views),
      val: pt.views,
      time: pt.time,
    }));
    const commentsPts = trendSeries.map((pt, i) => ({
      x: chartPadX + (i / (trendSeries.length - 1)) * usableW,
      y: mapY(pt.comments),
      val: pt.comments,
    }));
    const sharesPts = trendSeries.map((pt, i) => ({
      x: chartPadX + (i / (trendSeries.length - 1)) * usableW,
      y: mapY(pt.shares),
      val: pt.shares,
    }));

    return {
      viewsPts,
      commentsPts,
      sharesPts,
      viewsPath: buildSmoothPath(viewsPts),
      commentsPath: buildSmoothPath(commentsPts),
      sharesPath: buildSmoothPath(sharesPts),
    };
  }, [trendSeries]);

  const activeTrendIdx = hoveredTrendIdx ?? 1;
  const activeTrendPoint = mappedTrend.viewsPts[activeTrendIdx];

  return (
    <motion.div
      initial={{ opacity: 0, y: 14, scale: 0.992 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.992 }}
      transition={{ duration: 0.3, ease: FAST_EASE }}
      className="space-y-6"
    >
      {/* Top Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              {isRTL ? 'المتجر المباشر' : 'Live Shop'}
            </h1>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-slate-100 border border-[#E2E8F0] text-[11px] font-semibold text-slate-700">
              {isRTL ? 'محاكاة تجريبية للجمهور' : 'Sample simulation'}
            </span>
          </div>
          <p className="text-sm text-slate-600 mt-1">
            {isRTL
              ? 'متابعة مبيعات المتجر المباشر ومحاكاة تعليقات البث وتحويلها إلى طلبات.'
              : 'Track store revenue alongside a simulated live-comment and audience showcase.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onGoToOrders}
            title={isRTL ? 'فتح قائمة الطلبات' : 'Open Orders Management'}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-[#E2E8F0] text-slate-700 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Monitor className="w-4 h-4 text-slate-600" />
            <span>{isRTL ? 'قائمة الطلبات' : 'Orders Queue'}</span>
          </button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 450, damping: 28 }}
            onClick={onToggleLive}
            className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold shadow-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              liveState.isLive
                ? 'bg-slate-900 hover:bg-slate-800 text-white'
                : 'bg-[#1D63ED] hover:bg-[#1552CC] text-white shadow-[#1D63ED]/25'
            }`}
          >
            {liveState.isLive ? (
              <>
                <VideoOff className="w-4 h-4" />
                <span>{isRTL ? 'إنهاء المحاكاة' : 'End Live Session'}</span>
              </>
            ) : (
              <>
                <Video className="w-4 h-4" />
                <span>{isRTL ? 'بدء بث تجريبي' : 'Start New Live'}</span>
              </>
            )}
          </motion.button>
        </div>
      </div>

      {/* Top 3-Card Bento Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Card 1: Live Revenue */}
        <div className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-2xl p-5 flex flex-col justify-between min-w-0">
          <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-slate-100">
            <h2 className="font-display text-base font-semibold text-slate-900">
              {isRTL ? 'إيرادات المتجر' : 'Live Revenue'}
            </h2>
            <button
              type="button"
              onClick={() =>
                setRevenueMode((prev) =>
                  prev === 'session' ? 'fulfillment' : 'session'
                )
              }
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-slate-100 text-xs font-medium text-slate-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              <TrendingUp className="w-3.5 h-3.5 text-[#1D63ED]" />
              <span>
                {revenueMode === 'session'
                  ? isRTL
                    ? 'المؤشرات'
                    : 'Metrics'
                  : isRTL
                  ? 'الملخص'
                  : 'Summary'}
              </span>
            </button>
          </div>

          <div className="py-5 text-center border-b border-slate-100">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-600">
              {isRTL ? 'إجمالي الإيرادات النشطة (المتجر)' : 'Store & Catalog Revenue'}
            </p>
            <p className="font-display text-3xl font-bold text-slate-900 mt-1 tabular-nums">
              <AnimatedCounter value={liveMetrics.totalRevenue} isCurrency />
            </p>
            {storeMetrics.totalShippingFees > 0 && (
              <p className="text-[11px] text-slate-600 mt-1.5 flex flex-wrap items-center justify-center gap-1">
                <span>{isRTL ? 'المنتجات' : 'Products'}</span>
                <BidiText className="font-mono font-medium text-slate-800 tabular-nums">
                  {formatEGP(storeMetrics.totalItemRevenue, lang)}
                </BidiText>
                <span>+</span>
                <span>{isRTL ? 'رسوم التوصيل' : 'Delivery fees'}</span>
                <BidiText className="font-mono font-medium text-slate-800 tabular-nums">
                  {formatEGP(storeMetrics.totalShippingFees, lang)}
                </BidiText>
              </p>
            )}

            <div className="mt-5 grid grid-cols-2 divide-x rtl:divide-x-reverse divide-slate-200/80">
              <div className="px-2 flex flex-col items-center">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#1D63ED] flex items-center justify-center mb-1.5">
                  <ShoppingBag className="w-4 h-4" />
                </div>
                <span className="text-xs text-slate-600">
                  {isRTL ? 'الوحدات المباعة' : 'Unit Sales'}
                </span>
                <BidiText className="font-display text-base font-bold text-slate-900 tabular-nums mt-0.5">
                  {liveMetrics.totalUnitSales.toLocaleString('en-US')}
                </BidiText>
              </div>
              <div className="px-2 flex flex-col items-center">
                <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center mb-1.5">
                  <Users className="w-4 h-4" />
                </div>
                <span className="text-xs text-slate-600">
                  {isRTL ? 'مشاهدو المحاكاة' : 'Sim. Viewers'}
                </span>
                <BidiText className="font-display text-base font-bold text-slate-900 tabular-nums mt-0.5">
                  {liveMetrics.totalViewers.toLocaleString('en-US')}
                </BidiText>
              </div>
            </div>
          </div>

          <div className="pt-4 space-y-2.5 text-xs">
            {revenueMode === 'session' ? (
              <>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-600">
                    {isRTL ? 'تحويل المشاهدين (محاكاة)' : 'Viewers Checkout (Sim.)'}
                  </span>
                  <BidiText className="font-mono font-semibold text-slate-900 tabular-nums">
                    {hasLiveOrSalesActivity ? '5.4%' : '0%'}
                  </BidiText>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-600">
                    {isRTL ? 'هامش الربح الإجمالي' : 'Gross Profit Margin'}
                  </span>
                  <BidiText className="font-mono font-semibold text-slate-900 tabular-nums">
                    {`${liveMetrics.grossMarginPercent}%`}
                  </BidiText>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-600">
                    {isRTL ? 'معدل النقر (CTR)' : 'Click-Through Rate'}
                  </span>
                  <BidiText className="font-mono font-semibold text-slate-900 tabular-nums">
                    {`${liveMetrics.avgCtr}%`}
                  </BidiText>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-600">
                    {isRTL ? 'متوسط مدة المشاهدة (محاكاة)' : 'Avg. Viewing Duration'}
                  </span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {hasLiveOrSalesActivity
                      ? isRTL
                        ? '25 دقيقة'
                        : '25 minutes'
                      : isRTL
                      ? '0 دقيقة'
                      : '0 min'}
                  </span>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-600">
                    {isRTL ? 'الطلبات المدفوعة' : 'Paid Workspace Orders'}
                  </span>
                  <BidiText className="font-mono font-semibold text-emerald-800 tabular-nums">
                    {liveMetrics.paidOrdersCount}
                  </BidiText>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-600">
                    {isRTL ? 'طلبات قيد التنفيذ' : 'Active Queue (Pending/Pack)'}
                  </span>
                  <BidiText className="font-mono font-semibold text-amber-800 tabular-nums">
                    {liveMetrics.pendingOrdersCount}
                  </BidiText>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-600">
                    {isRTL ? 'متوسط قيمة الطلب' : 'Average Order Value'}
                  </span>
                  <BidiText className="font-mono font-semibold text-slate-900 tabular-nums">
                    {formatEGP(liveMetrics.avgOrderValue, lang)}
                  </BidiText>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-600">
                    {isRTL ? 'القناة النشطة' : 'Active Channel'}
                  </span>
                  <span className="font-semibold text-[#1552CC]">
                    {liveState.activePlatform}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Card 2: Semicircular Audience / Channel Gauge */}
        <div className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-2xl p-5 flex flex-col justify-between min-w-0">
          <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-slate-100">
            <h2 className="font-display text-base font-semibold text-slate-900">
              {gaugeSplit.title}
            </h2>
            <button
              type="button"
              onClick={() =>
                setGaugeMode((prev) =>
                  prev === 'audience' ? 'channels' : 'audience'
                )
              }
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-slate-100 text-xs font-medium text-slate-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-600" />
              <span>{isRTL ? 'تبديل' : 'Switch'}</span>
            </button>
          </div>

          {/* Semicircular Arch Gauge */}
          <div className="py-4 flex flex-col items-center justify-center relative">
            <svg viewBox="0 0 240 132" className="w-full max-w-[240px] overflow-visible">
              {/* Background Track Arc */}
              <path
                d="M 24 116 A 96 96 0 0 1 216 116"
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="14"
                strokeLinecap="round"
              />
              {/* Inner Decorative Ticks */}
              <path
                d="M 40 116 A 80 80 0 0 1 200 116"
                fill="none"
                stroke="#CBD5E1"
                strokeWidth="8"
                strokeDasharray="2 5"
              />
              {/* Active Royal Blue Arc */}
              <motion.path
                key={`${gaugeMode}-${liveState.isLive}`}
                d="M 24 116 A 96 96 0 0 1 216 116"
                fill="none"
                stroke="#1D63ED"
                strokeWidth="14"
                strokeLinecap="round"
                pathLength={1}
                initial={{ strokeDasharray: '0 1' }}
                animate={{ strokeDasharray: `${gaugeSplit.ratio} 1` }}
                transition={{ duration: 0.75, ease: FAST_EASE }}
              />
            </svg>

            <div className="-mt-14 flex flex-col items-center text-center">
              <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center mb-1.5 shadow-xs">
                <Eye className="w-4 h-4" />
              </div>
              <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
                <BidiText>
                  {liveState.isLive
                    ? liveState.viewerCount.toLocaleString('en-US')
                    : '0'}
                </BidiText>
              </p>
              <p className="text-xs text-slate-600">
                {liveState.isLive
                  ? isRTL
                    ? 'مشاهدة الآن (محاكاة)'
                    : 'Viewing Now (Sim.)'
                  : isRTL
                  ? 'البث متوقف'
                  : 'Stream Paused'}
              </p>
            </div>
          </div>

          <div className="space-y-2.5 pt-2">
            <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]/80 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-900 truncate">
                  {gaugeSplit.primaryLabel}
                </p>
                <p
                  className={`text-[11px] mt-0.5 ${
                    gaugeSplit.primaryDeltaPositive
                      ? 'text-emerald-800'
                      : 'text-rose-700'
                  }`}
                >
                  {gaugeSplit.primaryDelta}
                </p>
              </div>
              <BidiText className="font-mono text-sm font-bold text-slate-900 tabular-nums shrink-0">
                {gaugeSplit.primaryVal.toLocaleString('en-US')}
              </BidiText>
            </div>

            <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]/80 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-900 truncate">
                  {gaugeSplit.secondaryLabel}
                </p>
                <p
                  className={`text-[11px] mt-0.5 ${
                    gaugeSplit.secondaryDeltaPositive
                      ? 'text-emerald-800'
                      : 'text-rose-700'
                  }`}
                >
                  {gaugeSplit.secondaryDelta}
                </p>
              </div>
              <BidiText className="font-mono text-sm font-bold text-slate-900 tabular-nums shrink-0">
                {gaugeSplit.secondaryVal.toLocaleString('en-US')}
              </BidiText>
            </div>
          </div>
        </div>

        {/* Card 3: Engagement Trends Multi-Line Chart */}
        <div className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-2xl p-5 flex flex-col justify-between min-w-0">
          <div>
            <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-slate-100">
              <h2 className="font-display text-base font-semibold text-slate-900">
                {isRTL ? 'تفاعل البث (محاكاة)' : 'Engagement Trends'}
              </h2>
              <button
                type="button"
                onClick={() =>
                  setTrendMode((prev) =>
                    prev === 'hourly' ? 'conversion' : 'hourly'
                  )
                }
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-slate-100 text-xs font-medium text-slate-700 transition-colors cursor-pointer whitespace-nowrap"
              >
                <ArrowUpDown className="w-3.5 h-3.5 text-slate-600" />
                <span>{isRTL ? 'تبديل' : 'Switch'}</span>
              </button>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-slate-900" />
                <span>{isRTL ? 'المشاهدات' : 'Views'}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#1D63ED]" />
                <span>{isRTL ? 'التعليقات' : 'Comments'}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                <span>{isRTL ? 'الطلبات' : 'Orders'}</span>
              </span>
            </div>
          </div>

          <div className="mt-4 relative select-none">
            <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-44 overflow-visible">
              {[0.2, 0.5, 0.8].map((r) => {
                const y =
                  chartPadTop + (chartH - chartPadTop - chartPadBottom) * r;
                return (
                  <line
                    key={r}
                    x1={chartPadX}
                    x2={chartW - chartPadX}
                    y1={y}
                    y2={y}
                    stroke="#E2E8F0"
                    strokeDasharray="3 3"
                    strokeWidth="1"
                  />
                );
              })}

              {/* Vertical guide on active point */}
              {activeTrendPoint && (
                <line
                  x1={activeTrendPoint.x}
                  x2={activeTrendPoint.x}
                  y1={chartPadTop}
                  y2={chartH - chartPadBottom}
                  stroke="#CBD5E1"
                  strokeDasharray="3 3"
                  strokeWidth="1"
                />
              )}

              <motion.path
                key={`views-${trendMode}`}
                d={mappedTrend.viewsPath}
                fill="none"
                stroke="#0F172A"
                strokeWidth="2.2"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.7, ease: FAST_EASE }}
              />
              <motion.path
                key={`comments-${trendMode}`}
                d={mappedTrend.commentsPath}
                fill="none"
                stroke="#1D63ED"
                strokeWidth="2.2"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.75, ease: FAST_EASE }}
              />
              <motion.path
                key={`shares-${trendMode}`}
                d={mappedTrend.sharesPath}
                fill="none"
                stroke="#F59E0B"
                strokeWidth="2"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.8, ease: FAST_EASE }}
              />

              {mappedTrend.viewsPts.map((pt, idx) => {
                const isSelected = activeTrendIdx === idx;
                return (
                  <g key={pt.time}>
                    <text
                      x={pt.x}
                      y={chartH - 4}
                      textAnchor="middle"
                      className={`text-[10px] font-mono ${
                        isSelected
                          ? 'fill-[#1552CC] font-semibold'
                          : 'fill-slate-600'
                      }`}
                    >
                      {pt.time}
                    </text>

                    {isSelected && (
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r="4"
                        fill="#1D63ED"
                        stroke="#FFFFFF"
                        strokeWidth="2"
                      />
                    )}

                    <rect
                      x={pt.x - 24}
                      y={0}
                      width={48}
                      height={chartH}
                      fill="transparent"
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredTrendIdx(idx)}
                      onClick={() => setHoveredTrendIdx(idx)}
                    />
                  </g>
                );
              })}
            </svg>

            {activeTrendPoint && (
              <div
                style={{
                  left: `${(activeTrendPoint.x / chartW) * 100}%`,
                  top: `${Math.max(4, (activeTrendPoint.y / chartH) * 100 - 18)}%`,
                }}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-full px-2.5 py-1 rounded-lg bg-slate-900 text-white text-[11px] font-mono font-semibold shadow-md whitespace-nowrap tabular-nums"
              >
                <BidiText>{activeTrendPoint.val > 0 ? `${activeTrendPoint.val}k` : '0'}</BidiText>
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
            <span>
              {trendMode === 'hourly'
                ? isRTL
                  ? 'فترات 30 دقيقة (محاكاة)'
                  : '30-min intervals (Sim.)'
                : isRTL
                ? 'ذروة البث التجريبي'
                : 'Peak live lift (Sim.)'}
            </span>
            <BidiText
              className={`font-mono font-semibold ${
                hasLiveOrSalesActivity ? 'text-emerald-800' : 'text-slate-600'
              }`}
            >
              {hasLiveOrSalesActivity
                ? isRTL
                  ? '+18.4% تفاعل'
                  : '+18.4% engagement'
                : '0.0%'}
            </BidiText>
          </div>
        </div>
      </div>

      {/* Bottom 2-Column Split: Product List (Left 8) + Livestream Showcase (Right 4) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Product List Table Card */}
        <div className="lg:col-span-8 bg-white border border-[#E2E8F0] rounded-2xl flex flex-col overflow-hidden min-w-0">
          <div className="px-5 py-4 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-base font-semibold text-slate-900">
              {isRTL ? 'قائمة المنتجات' : 'Product List'}
            </h2>

            <div className="flex items-center gap-2.5 flex-wrap max-w-full">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={productQuery}
                  onChange={(e) => setProductQuery(e.target.value)}
                  placeholder={isRTL ? 'ابحث عن منتج...' : 'Search product...'}
                  className="ps-8 pe-3 py-1.5 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-slate-900 placeholder:text-slate-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D63ED]/20 focus:border-[#1D63ED] w-40 sm:w-56"
                />
              </div>

              <button
                type="button"
                onClick={() => setAddProductOpen((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E2E8F0] bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5 text-[#1D63ED]" />
                <span>{isRTL ? 'إضافة' : 'Add'}</span>
              </button>
            </div>
          </div>

          {/* Inline Add Product Drawer */}
          <AnimatePresence>
            {addProductOpen && (
              <motion.form
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                onSubmit={handleSubmitNewProduct}
                className="border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-4 space-y-3 overflow-hidden"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-800">
                    Add Product to Live Shop Catalog
                  </span>
                  <button
                    type="button"
                    onClick={() => setAddProductOpen(false)}
                    className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                    aria-label="Close add product form"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Product title (e.g. Arabic Coffee Dripper)"
                    className="sm:col-span-5 px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#1D63ED]"
                  />
                  <input
                    type="text"
                    value={newSku}
                    onChange={(e) => setNewSku(e.target.value)}
                    placeholder="SKU (optional)"
                    className="sm:col-span-2 px-3 py-2 text-xs font-mono bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#1D63ED]"
                  />
                  <input
                    type="number"
                    min={1}
                    required
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    placeholder={currencyUnit(lang)}
                    aria-label={isRTL ? 'السعر' : 'Price in EGP'}
                    className="sm:col-span-2 px-3 py-2 text-xs font-mono bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#1D63ED]"
                  />
                  <input
                    type="number"
                    min={0}
                    required
                    value={newStock}
                    onChange={(e) => setNewStock(e.target.value)}
                    placeholder={isRTL ? 'المخزون' : 'Stock'}
                    aria-label={isRTL ? 'المخزون' : 'Stock quantity'}
                    className="sm:col-span-1 px-2.5 py-2 text-xs font-mono bg-white border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#1D63ED]"
                  />
                  <button
                    type="submit"
                    className="sm:col-span-2 px-3 py-2 rounded-lg bg-[#1D63ED] hover:bg-[#1552CC] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    {isRTL ? 'حفظ' : 'Save SKU'}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-slate-600">{isRTL ? 'الصورة:' : 'Thumbnail:'}</span>
                  {THUMB_CHOICES.map((t) => (
                    <button
                      key={t.label}
                      type="button"
                      onClick={() => setNewThumb(t.src)}
                      className={`px-2 py-1 rounded-lg border text-[11px] cursor-pointer transition-colors ${
                        newThumb === t.src
                          ? 'border-[#1D63ED] bg-blue-50 text-[#1552CC] font-semibold'
                          : 'border-[#E2E8F0] bg-white text-slate-700'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                {productFormError && (
                  <p className="text-xs text-rose-700">{productFormError}</p>
                )}
              </motion.form>
            )}
          </AnimatePresence>

          {/* Product Table */}
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-start border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC]/80 text-xs font-medium text-slate-600">
                  <th className="py-3 px-5 text-start">{isRTL ? 'المنتج' : 'Product'}</th>
                  <th className="py-3 px-3 text-end">{isRTL ? 'المخزون' : 'Stock'}</th>
                  <th className="py-3 px-3 text-end hidden sm:table-cell">{isRTL ? 'معدل النقر' : 'CTR'}</th>
                  <th className="py-3 px-3 text-end">{isRTL ? 'الطلبات' : 'Order'}</th>
                  <th className="py-3 px-3 text-end hidden md:table-cell">{isRTL ? 'المدفوعة' : 'Paid'}</th>
                  <th className="py-3 px-4 text-end">{isRTL ? 'الإيراد' : 'Revenue'}</th>
                  <th className="py-3 px-4 text-end">{isRTL ? 'إجراء' : 'Action'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-600">
                      <Package className="w-7 h-7 text-slate-400 mx-auto mb-2" />
                      {productRows.length === 0 ? (
                        <>
                          <p>No products in your store yet.</p>
                          <button
                            type="button"
                            onClick={() => setAddProductOpen(true)}
                            className="mt-2 text-xs font-semibold text-[#1D63ED] hover:underline cursor-pointer"
                          >
                            + Add your first product
                          </button>
                        </>
                      ) : (
                        <>
                          <p>No live products match &quot;{productQuery}&quot;.</p>
                          <button
                            type="button"
                            onClick={() => setProductQuery('')}
                            className="mt-2 text-xs font-semibold text-[#1D63ED] hover:underline cursor-pointer"
                          >
                            Reset search
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((prod) => {
                    const stockPct = Math.min(
                      100,
                      Math.round((prod.stock / Math.max(1, prod.maxStock)) * 100)
                    );
                    const stockColor =
                      prod.stock === 0
                        ? 'bg-rose-500'
                        : prod.stock <= 6
                        ? 'bg-amber-500'
                        : 'bg-emerald-500';
                    const isPinned = pinnedProduct?.id === prod.id;

                    return (
                      <tr
                        key={prod.id}
                        className={`transition-colors hover:bg-blue-50/35 ${
                          isPinned ? 'bg-blue-50/25' : ''
                        }`}
                      >
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-3 min-w-[180px]">
                            <img
                              src={prod.image}
                              alt={prod.title}
                              referrerPolicy="no-referrer"
                              className="w-10 h-10 rounded-lg object-cover border border-[#E2E8F0] shrink-0 bg-slate-100"
                            />
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <p className="font-semibold text-slate-900 truncate max-w-[190px]">
                                  {prod.title}
                                </p>
                                {isPinned && (
                                  <span className="text-[10px] font-semibold text-[#1D63ED] shrink-0">
                                    Pinned
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] font-mono text-slate-600 flex items-center gap-1.5">
                                <BidiText>{prod.sku}</BidiText>
                                <span>·</span>
                                <BidiText>{formatEGP(prod.unitPrice, lang)}</BidiText>
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-3 text-end">
                          <div className="inline-flex flex-col items-end gap-1.5 min-w-[54px]">
                            <BidiText className="font-mono font-semibold text-slate-900 tabular-nums">
                              {prod.stock}
                            </BidiText>
                            <div className="w-14 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                              <div
                                className={`h-full rounded-full ${stockColor}`}
                                style={{ width: `${stockPct}%` }}
                              />
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-3 text-end hidden sm:table-cell">
                          <p className="font-mono font-semibold text-slate-900 tabular-nums">
                            <BidiText>{`${prod.ctr.toFixed(1)}%`}</BidiText>
                          </p>
                          <p className="text-[11px] text-slate-600 tabular-nums">
                            <BidiText>{prod.clicks}</BidiText> {isRTL ? 'نقرة' : 'clicks'}
                          </p>
                        </td>

                        <td className="py-3.5 px-3 text-end">
                          <p className="font-mono font-semibold text-slate-900 tabular-nums">
                            <BidiText>{prod.totalOrders}</BidiText>
                          </p>
                          <p className="text-[11px] text-slate-600">
                            {prod.lastOrderLabel}
                          </p>
                        </td>

                        <td className="py-3.5 px-3 text-end hidden md:table-cell">
                          <p className="font-mono font-semibold text-slate-900 tabular-nums">
                            <BidiText>{prod.totalPaid}</BidiText>
                          </p>
                          <p className="text-[11px] text-slate-600">
                            {prod.lastPaidLabel}
                          </p>
                        </td>

                        <td className="py-3.5 px-4 text-end font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                          <BidiText>{formatEGP(prod.totalRevenue, lang)}</BidiText>
                        </td>

                        <td className="py-3.5 px-4 text-end">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onPinProduct(prod.id)}
                              className={`px-2 py-1 rounded-lg border text-[11px] font-medium cursor-pointer transition-colors ${
                                isPinned
                                  ? 'border-[#1D63ED] bg-blue-50 text-[#1552CC]'
                                  : 'border-[#E2E8F0] bg-white hover:bg-slate-50 text-slate-700'
                              }`}
                            >
                              {isPinned
                                ? isRTL
                                  ? 'مثبّت'
                                  : 'Pinned'
                                : isRTL
                                ? 'تثبيت'
                                : 'Pin'}
                            </button>
                            <button
                              type="button"
                              disabled={prod.stock <= 0}
                              onClick={() => handleCreateFromProduct(prod)}
                              className="px-2.5 py-1 rounded-lg bg-[#1D63ED] hover:bg-[#1552CC] text-white text-[11px] font-semibold cursor-pointer disabled:opacity-40 whitespace-nowrap"
                            >
                              {isRTL ? '+ طلب' : '+ Order'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
          {filteredProducts.length > 0 && storeMetrics.totalShippingFees > 0 && (
            <div className="px-5 py-3 bg-[#F8FAFC] border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span>{isRTL ? 'مبيعات المنتجات:' : 'Product sales:'}</span>
                <BidiText className="font-mono font-semibold text-slate-900 tabular-nums">
                  {formatEGP(storeMetrics.totalItemRevenue, lang)}
                </BidiText>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span>{isRTL ? 'رسوم التوصيل:' : 'Delivery fees:'}</span>
                <BidiText className="font-mono font-semibold text-slate-900 tabular-nums">
                  {formatEGP(storeMetrics.totalShippingFees, lang)}
                </BidiText>
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
                <span>{isRTL ? 'الإجمالي:' : 'Total revenue:'}</span>
                <BidiText className="font-mono text-[#1D63ED] tabular-nums">
                  {formatEGP(storeMetrics.totalRevenue, lang)}
                </BidiText>
              </span>
            </div>
          )}
        </div>

        {/* Right: Livestream Showcase Card */}
        <div className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-2xl p-5 flex flex-col justify-between gap-4 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-semibold text-slate-900">
              {isRTL ? 'محاكاة البث المباشر' : 'Livestream (Sim.)'}
            </h2>

            <select
              aria-label="Select livestream platform"
              value={liveState.activePlatform}
              onChange={(e) =>
                onSelectPlatform(e.target.value as SocialPlatform)
              }
              className="px-3 py-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#1D63ED] cursor-pointer"
            >
              {PLATFORM_CHANNELS.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  {ch.label} ({ch.handle})
                </option>
              ))}
            </select>
          </div>

          {/* Vertical Livestream Frame */}
          <div className="relative rounded-2xl overflow-hidden bg-slate-900 min-h-[380px] flex-1 flex flex-col justify-between border border-[#E2E8F0]">
            <img
              src={LIVESTREAM_HOST_IMAGE}
              alt={`Wasla Live host showcasing ${pinnedProduct?.title || 'catalog product'}`}
              referrerPolicy="no-referrer"
              className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ${
                liveState.isLive ? 'opacity-100 scale-100' : 'opacity-60 grayscale'
              }`}
            />

            {/* Measured Dark Gradient Scrim for >=4.5:1 Text Contrast */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-black/25 pointer-events-none" />

            {/* Top Overlay Row */}
            <div className="relative z-10 p-3.5 flex items-center justify-between">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold ${
                  liveState.isLive
                    ? 'bg-rose-500 text-white shadow-sm'
                    : 'bg-slate-800/80 text-slate-200'
                }`}
              >
                {liveState.isLive
                  ? isRTL
                    ? 'بث تجريبي'
                    : 'Live (Sim.)'
                  : isRTL
                  ? 'غير متصل'
                  : 'Offline'}
              </span>

              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900/75 backdrop-blur-xs text-white text-xs font-mono tabular-nums">
                <Eye className="w-3.5 h-3.5" />
                <BidiText>
                  {liveState.isLive
                    ? liveState.viewerCount.toLocaleString('en-US')
                    : '0'}
                </BidiText>
              </span>
            </div>

            {/* Middle-Right Action Buttons + Live Buyer Comments Overlay */}
            <div className="relative z-10 p-3.5 space-y-3 mt-auto">
              <div className="flex items-end justify-between gap-2">
                {/* Live Comments Feed with 1-Click Order Creation */}
                <div className="flex-1 space-y-2 min-w-0">
                  {liveState.comments.slice(0, 3).map((cmt) => {
                    const prod = productRows.find((p) => p.id === cmt.productId);
                    return (
                      <div
                        key={cmt.id}
                        className="rounded-xl bg-slate-950/70 backdrop-blur-xs border border-white/10 p-2.5 text-white space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold truncate">
                            {cmt.author} · {cmt.city}
                          </span>
                          {cmt.convertedOrderId ? (
                            <button
                              type="button"
                              onClick={() => onOpenOrder(cmt.convertedOrderId!)}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-200 text-[10px] font-mono font-semibold hover:bg-emerald-500/30 cursor-pointer shrink-0"
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              <BidiText>{cmt.convertedOrderId}</BidiText>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleCreateFromComment(cmt)}
                              className="px-2 py-0.5 rounded-md bg-[#1D63ED] hover:bg-[#1552CC] text-white text-[10px] font-semibold cursor-pointer shrink-0 whitespace-nowrap"
                            >
                              {isRTL ? '+ طلب' : '+ Order'}
                              {prod ? (
                                <>
                                  {' '}
                                  (<BidiText>{formatEGP(prod.unitPrice, lang)}</BidiText>)
                                </>
                              ) : null}
                            </button>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-200 leading-snug line-clamp-2">
                          {cmt.message}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* Vertical Stream Reaction Rail */}
                <div className="flex flex-col items-center gap-2 shrink-0 pb-1">
                  <button
                    type="button"
                    onClick={onLikeStream}
                    aria-label="Send stream like"
                    className="flex flex-col items-center gap-0.5 cursor-pointer group"
                  >
                    <span className="w-9 h-9 rounded-full bg-rose-500/90 group-hover:bg-rose-500 text-white flex items-center justify-center shadow-md transition-transform group-active:scale-90">
                      <Heart className="w-4 h-4 fill-current" />
                    </span>
                    <span className="text-[10px] font-mono text-white font-semibold tabular-nums">
                      {(liveState.likesCount / 1000).toFixed(1)}k
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const idx = productRows.findIndex(
                        (p) => p.id === pinnedProduct?.id
                      );
                      const next =
                        productRows[(idx + 1) % Math.max(1, productRows.length)];
                      if (next) onPinProduct(next.id);
                    }}
                    aria-label="Cycle pinned product"
                    className="flex flex-col items-center gap-0.5 cursor-pointer group"
                  >
                    <span className="w-9 h-9 rounded-full bg-amber-500/90 group-hover:bg-amber-500 text-white flex items-center justify-center shadow-md">
                      <ShoppingBag className="w-4 h-4" />
                    </span>
                    <span className="text-[10px] font-mono text-white font-semibold tabular-nums">
                      {productRows.length}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (navigator.clipboard) {
                        navigator.clipboard
                          .writeText(window.location.href)
                          .catch(() => {});
                      }
                      onNotify(
                        `${activeChannel.label} stream link copied`,
                        `Share ${activeChannel.handle} with social buyers.`
                      );
                    }}
                    aria-label="Copy live shop link"
                    className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-xs text-white flex items-center justify-center cursor-pointer"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Bottom Pinned Product Bar */}
              {pinnedProduct && (
                <div className="bg-white rounded-xl p-2.5 flex items-center justify-between gap-2.5 shadow-lg">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={pinnedProduct.image}
                      alt={pinnedProduct.title}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-lg object-cover border border-[#E2E8F0] shrink-0 bg-slate-100"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 truncate">
                        {pinnedProduct.title}
                      </p>
                      <p className="text-xs font-mono font-bold text-[#1552CC] tabular-nums">
                        <BidiText>{formatEGP(pinnedProduct.unitPrice, lang)}</BidiText>
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={pinnedProduct.stock <= 0}
                    onClick={() => handleCreateFromProduct(pinnedProduct)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold cursor-pointer shrink-0 disabled:opacity-40 whitespace-nowrap"
                  >
                    {isRTL ? 'طلب سريع' : 'Quick Order'}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Quick Simulate / Post Live Comment Input */}
          <form onSubmit={handlePostSimulatedComment} className="flex items-center gap-2">
            <div className="relative flex-1">
              <Sparkles className="w-3.5 h-3.5 text-[#1D63ED] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                placeholder={
                  isRTL
                    ? `محاكاة تعليق عميل على ${liveState.activePlatform}...`
                    : `Simulate ${liveState.activePlatform} buyer comment...`
                }
                className="w-full ps-8 pe-3 py-2 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-slate-900 placeholder:text-slate-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D63ED]/20 focus:border-[#1D63ED]"
              />
            </div>
            <button
              type="submit"
              aria-label={isRTL ? 'إرسال تعليق تجريبي' : 'Post simulated comment'}
              className="p-2 rounded-xl bg-[#1D63ED] hover:bg-[#1552CC] text-white cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </motion.div>
  );
}
