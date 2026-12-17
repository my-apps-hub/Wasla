import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Plus,
  ShoppingBag,
  Clock,
  CheckCircle2,
  Banknote,
  ArrowRight,
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  Sparkles,
} from 'lucide-react';
import { Order, OrderStatus } from '../types';
import { computeStoreMetrics } from '../data/demoData';
import {
  formatDisplayDate,
  formatItemCount,
  getTimeOfDayGreeting,
  localizeCity,
  useLanguage,
} from '../i18n/LanguageContext';
import {
  AnimatedCounter,
  BidiText,
  CurrencyText,
  FAST_EASE,
  OrderStatusBadge,
} from './ui/SharedUI';
import { Button } from './ui/Button';

interface DashboardScreenProps {
  userName: string;
  storeName?: string;
  orders: Order[];
  isLoading?: boolean;
  isFirstEntrance?: boolean;
  highlightedOrderId?: string | null;
  onViewAllOrders: () => void;
  onOpenOrder: (orderId: string) => void;
  onCreateOrder: () => void;
  onOpenAIExtractor: () => void;
}

type TimeframeKey = '7D' | '30D' | 'All';

interface KpiSparklineProps {
  values: number[];
  stroke: string;
  gradientId: string;
}

function KpiSparkline({ values, stroke, gradientId }: KpiSparklineProps) {
  const safeValues = values.length >= 2 ? values : [0, values[0] ?? 0];
  const minVal = Math.min(...safeValues);
  const maxVal = Math.max(...safeValues);
  const span = maxVal - minVal || 1;
  const w = 96;
  const h = 28;
  const pad = 3;

  const pts = safeValues.map((v, i) => {
    const x = (i / (safeValues.length - 1)) * w;
    const y = h - pad - ((v - minVal) / span) * (h - pad * 2);
    return { x, y };
  });

  const lineD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaD = `${lineD} L ${w} ${h} L 0 ${h} Z`;
  const last = pts[pts.length - 1];

  return (
    <div dir="ltr" className="w-24 h-7 shrink-0" aria-hidden="true">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={stroke} stopOpacity="0.22" />
            <stop offset="100%" stopColor={stroke} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={areaD} fill={`url(#${gradientId})`} />
        <path
          d={lineD}
          fill="none"
          stroke={stroke}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx={last.x} cy={last.y} r="2.6" fill={stroke} />
      </svg>
    </div>
  );
}

interface KpiDeltaPillProps {
  deltaPct: number | null;
  positiveIsGood: boolean;
  onBlueCard?: boolean;
  fallbackLabel?: string;
}

function KpiDeltaPill({
  deltaPct,
  positiveIsGood,
  onBlueCard = false,
  fallbackLabel,
}: KpiDeltaPillProps) {
  if (deltaPct === null) {
    if (!fallbackLabel) return null;
    return (
      <span
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
          onBlueCard
            ? 'bg-white/15 border-white/25 text-white'
            : 'bg-slate-50 border-slate-200 text-slate-600'
        }`}
      >
        {fallbackLabel}
      </span>
    );
  }

  const isUp = deltaPct > 0;
  const isFlat = deltaPct === 0;
  const isGood = isFlat ? true : positiveIsGood ? isUp : !isUp;
  const formatted = `${deltaPct > 0 ? '+' : ''}${deltaPct}%`;

  const toneClass = onBlueCard
    ? isFlat
      ? 'bg-white/15 border-white/25 text-white'
      : isGood
      ? 'bg-emerald-400/25 border-emerald-200/40 text-white'
      : 'bg-rose-400/25 border-rose-200/40 text-white'
    : isFlat
    ? 'bg-slate-50 border-slate-200 text-slate-600'
    : isGood
    ? 'bg-emerald-50 border-emerald-200/80 text-emerald-700'
    : 'bg-rose-50 border-rose-200/80 text-rose-700';

  return (
    <span
      dir="ltr"
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold border tabular-nums ${toneClass}`}
    >
      {!isFlat &&
        (isUp ? (
          <TrendingUp className="w-3 h-3 shrink-0" />
        ) : (
          <TrendingDown className="w-3 h-3 shrink-0" />
        ))}
      <BidiText>{formatted}</BidiText>
    </span>
  );
}

function computePeriodDelta(recent: number, prior: number): number | null {
  if (prior === 0 && recent === 0) return 0;
  if (prior === 0) return null;
  return Math.round(((recent - prior) / prior) * 100);
}

export function DashboardScreen({
  userName,
  storeName,
  orders,
  isLoading = false,
  isFirstEntrance = false,
  highlightedOrderId = null,
  onViewAllOrders,
  onOpenOrder,
  onCreateOrder,
  onOpenAIExtractor,
}: DashboardScreenProps) {
  const { lang, t, statusLabel, isRTL } = useLanguage();
  const prefersReduced = useReducedMotion();
  const shouldAnimateEntrance = React.useRef(Boolean(isFirstEntrance)).current && !prefersReduced;
  const [timeframe, setTimeframe] = useState<TimeframeKey>('All');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const DirectionalArrow = isRTL ? ArrowLeft : ArrowRight;

  // Single source of truth KPI calculations + honest daily sparklines & deltas via computeStoreMetrics
  const kpi = useMemo(() => {
    const m = computeStoreMetrics(orders);
    const completionPct =
      m.totalOrders > 0 ? Math.round((m.deliveredCount / m.totalOrders) * 100) : 0;

    // Group orders by isoDate ascending to build honest daily sparklines and recent vs prior deltas
    const dailyMap = new Map<
      string,
      { orders: number; sales: number; cancelled: number; delivered: number }
    >();
    const sortedAsc = [...orders].sort((a, b) => a.isoDate.localeCompare(b.isoDate));
    for (const o of sortedAsc) {
      const bucket = dailyMap.get(o.isoDate) || {
        orders: 0,
        sales: 0,
        cancelled: 0,
        delivered: 0,
      };
      bucket.orders += 1;
      if (o.status !== 'Cancelled') {
        bucket.sales += Number(o.total || 0);
      } else {
        bucket.cancelled += 1;
      }
      if (o.status === 'Delivered') {
        bucket.delivered += 1;
      }
      dailyMap.set(o.isoDate, bucket);
    }

    const dailyBuckets = Array.from(dailyMap.values());
    const ordersSeries = dailyBuckets.map((d) => d.orders);
    const salesSeries = dailyBuckets.map((d) => d.sales);
    const cancelledSeries = dailyBuckets.map((d) => d.cancelled);
    const deliveredSeries = dailyBuckets.map((d) => d.delivered);

    const mid = Math.floor(dailyBuckets.length / 2);
    const priorSlice = dailyBuckets.slice(0, mid);
    const recentSlice = dailyBuckets.slice(mid);

    const sumKey = (
      arr: typeof dailyBuckets,
      key: 'orders' | 'sales' | 'cancelled' | 'delivered'
    ) => arr.reduce((s, x) => s + x[key], 0);

    const hasWindowComparison = priorSlice.length > 0 && recentSlice.length > 0;
    const ordersDelta = hasWindowComparison
      ? computePeriodDelta(sumKey(recentSlice, 'orders'), sumKey(priorSlice, 'orders'))
      : null;
    const salesDelta = hasWindowComparison
      ? computePeriodDelta(sumKey(recentSlice, 'sales'), sumKey(priorSlice, 'sales'))
      : null;
    const cancelledDelta = hasWindowComparison
      ? computePeriodDelta(sumKey(recentSlice, 'cancelled'), sumKey(priorSlice, 'cancelled'))
      : null;
    const deliveredDelta = hasWindowComparison
      ? computePeriodDelta(sumKey(recentSlice, 'delivered'), sumKey(priorSlice, 'delivered'))
      : null;

    return {
      totalOrders: m.totalOrders,
      totalSalesEGP: m.totalRevenue,
      pendingCount: m.pendingCount,
      confirmedCount: m.confirmedCount,
      deliveredCount: m.deliveredCount,
      cancelledCount: m.cancelledCount,
      completionPct,
      ordersSeries,
      salesSeries,
      cancelledSeries,
      deliveredSeries,
      ordersDelta,
      salesDelta,
      cancelledDelta,
      deliveredDelta,
      breakdown: [
        { label: 'Delivered' as OrderStatus, count: m.deliveredCount, barColor: 'bg-emerald-500' },
        { label: 'Shipped' as OrderStatus, count: m.shippedCount, barColor: 'bg-indigo-500' },
        { label: 'Processing' as OrderStatus, count: m.processingCount, barColor: 'bg-[#1D63ED]' },
        { label: 'Confirmed' as OrderStatus, count: m.confirmedCount, barColor: 'bg-sky-500' },
        { label: 'Pending' as OrderStatus, count: m.pendingCount, barColor: 'bg-amber-500' },
        { label: 'Cancelled' as OrderStatus, count: m.cancelledCount, barColor: 'bg-rose-500' },
      ],
    };
  }, [orders]);

  // Dynamic Sales Analytics Series computed directly from actual orders
  const analyticsData = useMemo(() => {
    const now = new Date();
    const maxIso = orders.reduce(
      (max, o) => (o.isoDate > max ? o.isoDate : max),
      now.toISOString().slice(0, 10)
    );
    const refMs = new Date(`${maxIso}T00:00:00Z`).getTime();

    const filtered = orders.filter((o) => {
      if (o.status === 'Cancelled') return false;
      if (timeframe === 'All') return true;
      const oMs = new Date(`${o.isoDate}T00:00:00Z`).getTime();
      const diffDays = Math.round((refMs - oMs) / (1000 * 60 * 60 * 24));
      return timeframe === '7D' ? diffDays <= 7 : diffDays <= 30;
    });

    const periodSales = filtered.reduce((sum, o) => sum + Number(o.total || 0), 0);

    // Group revenue by date ascending
    const dateMap = new Map<string, { label: string; value: number }>();
    const sortedAsc = [...filtered].sort((a, b) => a.isoDate.localeCompare(b.isoDate));

    for (const o of sortedAsc) {
      const shortLabel = formatDisplayDate(o.isoDate, lang, 'short');
      const existing = dateMap.get(o.isoDate);
      if (existing) {
        existing.value += Number(o.total || 0);
      } else {
        dateMap.set(o.isoDate, { label: shortLabel, value: Number(o.total || 0) });
      }
    }

    let points = Array.from(dateMap.values());
    if (points.length === 0) {
      points = [
        { label: isRTL ? 'البداية' : 'Start', value: 0 },
        { label: isRTL ? 'اليوم' : 'Today', value: 0 },
      ];
    } else if (points.length === 1) {
      points = [{ label: isRTL ? 'السابق' : 'Prior', value: 0 }, points[0]];
    }

    return { periodSales, orderCount: filtered.length, points };
  }, [orders, timeframe, lang, isRTL]);

  const chartWidth = 640;
  const chartHeight = 214;
  const padX = 28;
  const padTop = 20;
  const padBottom = 36;

  const { coords, linePath, areaPath } = useMemo(() => {
    const pts = analyticsData.points;
    const values = pts.map((p) => p.value);
    const minVal = Math.min(0, ...values);
    const maxVal = Math.max(100, ...values) * 1.15;
    const usableW = chartWidth - padX * 2;
    const usableH = chartHeight - padTop - padBottom;

    const mapped = pts.map((p, idx) => {
      const x = padX + (idx / Math.max(1, pts.length - 1)) * usableW;
      const y =
        padTop + usableH - ((p.value - minVal) / (maxVal - minVal || 1)) * usableH;
      return { x, y, label: p.label, value: p.value };
    });

    let d = `M ${mapped[0].x} ${mapped[0].y}`;
    for (let i = 0; i < mapped.length - 1; i++) {
      const p0 = mapped[i];
      const p1 = mapped[i + 1];
      const cx1 = p0.x + (p1.x - p0.x) * 0.45;
      const cx2 = p1.x - (p1.x - p0.x) * 0.45;
      d += ` C ${cx1} ${p0.y}, ${cx2} ${p1.y}, ${p1.x} ${p1.y}`;
    }

    const bottomY = chartHeight - padBottom;
    const area = `${d} L ${mapped[mapped.length - 1].x} ${bottomY} L ${mapped[0].x} ${bottomY} Z`;
    return { coords: mapped, linePath: d, areaPath: area };
  }, [analyticsData]);

  const activePoint = hoveredIdx !== null ? coords[hoveredIdx] : null;
  const recentOrders = orders.slice(0, 5);

  const ringRadius = 46;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset =
    ringCircumference - (kpi.completionPct / 100) * ringCircumference;

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
      transition={{ duration: 0.2, ease: FAST_EASE }}
      className="space-y-6"
    >
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            {getTimeOfDayGreeting(lang)},{' '}
            {userName === 'Demo Store'
              ? isRTL
                ? 'المتجر التجريبي'
                : 'Demo Store'
              : userName.split(' ')[0]}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {storeName
              ? `${storeName === 'Demo Store' && isRTL ? 'المتجر التجريبي' : storeName} · `
              : ''}
            {t('dash.subtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Button
            variant="secondary"
            size="md"
            onClick={onOpenAIExtractor}
            icon={<Sparkles className="w-4 h-4 text-[#1D63ED]" />}
          >
            {t('orders.aiExtract')}
          </Button>

          <Button
            variant="primary"
            size="md"
            onClick={onCreateOrder}
            icon={<Plus className="w-4 h-4" />}
            rotateIconOnHover
          >
            {t('dash.createOrder')}
          </Button>
        </div>
      </div>

      {/* KPI Summary Row (4 Database-Computed Cards with Honest Sparklines & Polarity Deltas) */}
      {isLoading ? (
        <div className="grid grid-cols-1 min-[520px]:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-36 rounded-2xl bg-white border border-[#E2E8F0] p-5 animate-pulse space-y-4"
            >
              <div className="h-4 w-28 bg-slate-200 rounded" />
              <div className="h-8 w-20 bg-slate-200 rounded" />
              <div className="h-3 w-36 bg-slate-100 rounded" />
            </div>
          ))}
        </div>
      ) : (
        <motion.div
          initial={shouldAnimateEntrance ? 'hidden' : false}
          animate="visible"
          variants={{
            hidden: {},
            visible: {
              transition: {
                staggerChildren: shouldAnimateEntrance ? 0.1 : 0,
                delayChildren: shouldAnimateEntrance ? 0.12 : 0,
              },
            },
          }}
          className="grid grid-cols-1 min-[520px]:grid-cols-2 xl:grid-cols-4 gap-4"
        >
          {/* 1. Primary Blue Card: Total Orders */}
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 16, scale: 0.97 },
              visible: {
                opacity: 1,
                y: 0,
                scale: 1,
                transition: { duration: 0.28, ease: FAST_EASE },
              },
            }}
            className="hover-lift rounded-2xl bg-[#1D63ED] text-white p-5 shadow-md shadow-[#1D63ED]/20 hover:shadow-xl hover:shadow-[#1D63ED]/30 transition-shadow cursor-default flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-white/95">
                {t('dash.totalOrders')}
              </span>
              <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
                <ShoppingBag className="w-[18px] h-[18px] text-white" />
              </div>
            </div>
            <div className="mt-3.5 flex items-end justify-between gap-2">
              <p className="font-display text-2xl xl:text-3xl font-bold tracking-tight">
                <AnimatedCounter value={kpi.totalOrders} animateOnceKey="dashboard-kpi" />
              </p>
              <KpiSparkline
                values={kpi.ordersSeries}
                stroke="#FFFFFF"
                gradientId="sparkOrders"
              />
            </div>
            <div className="mt-3 flex items-center justify-between gap-2">
              <p className="text-xs text-white/90 inline-flex items-center gap-1 min-w-0 truncate">
                <BidiText>{kpi.confirmedCount}</BidiText>
                <span>{statusLabel('Confirmed')}</span>
              </p>
              <KpiDeltaPill
                deltaPct={kpi.ordersDelta}
                positiveIsGood={true}
                onBlueCard={true}
              />
            </div>
          </motion.div>

          {/* 2. Total Sales (EGP) */}
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 16, scale: 0.97 },
              visible: {
                opacity: 1,
                y: 0,
                scale: 1,
                transition: { duration: 0.28, ease: FAST_EASE },
              },
            }}
            className="hover-lift rounded-2xl bg-white border border-[#E2E8F0] p-5 hover:shadow-[0_14px_28px_-10px_rgba(29,99,237,0.18)] transition-shadow cursor-default flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-700">
                {t('dash.totalSales')}
              </span>
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#1D63ED] flex items-center justify-center">
                <Banknote className="w-[18px] h-[18px]" />
              </div>
            </div>
            <div className="mt-3.5 flex items-end justify-between gap-2">
              <p className="font-display text-xl min-[520px]:text-2xl xl:text-[1.75rem] font-bold text-slate-900 tracking-tight">
                <AnimatedCounter
                  value={kpi.totalSalesEGP}
                  isCurrency
                  animateOnceKey="dashboard-kpi"
                />
              </p>
              <KpiSparkline
                values={kpi.salesSeries}
                stroke={
                  kpi.salesDelta !== null && kpi.salesDelta < 0 ? '#E11D48' : '#1D63ED'
                }
                gradientId="sparkSales"
              />
            </div>
            <div className="mt-3 flex items-center justify-between gap-2">
              <p className="text-xs text-slate-600 truncate">
                {isRTL ? 'صافي المبيعات الفعلي' : 'Net active revenue'}
              </p>
              <KpiDeltaPill deltaPct={kpi.salesDelta} positiveIsGood={true} />
            </div>
          </motion.div>

          {/* 3. Pending Orders + Cancellations Polarity */}
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 16, scale: 0.97 },
              visible: {
                opacity: 1,
                y: 0,
                scale: 1,
                transition: { duration: 0.28, ease: FAST_EASE },
              },
            }}
            className="hover-lift rounded-2xl bg-white border border-[#E2E8F0] p-5 hover:shadow-[0_14px_28px_-10px_rgba(29,99,237,0.18)] transition-shadow cursor-default flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-700">
                {t('dash.pendingOrders')}
              </span>
              <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
                <Clock className="w-[18px] h-[18px]" />
              </div>
            </div>
            <div className="mt-3.5 flex items-end justify-between gap-2">
              <p className="font-display text-2xl xl:text-3xl font-bold text-slate-900 tracking-tight">
                <AnimatedCounter value={kpi.pendingCount} animateOnceKey="dashboard-kpi" />
              </p>
              <KpiSparkline
                values={kpi.cancelledSeries}
                stroke={
                  kpi.cancelledDelta !== null && kpi.cancelledDelta > 0
                    ? '#E11D48'
                    : '#059669'
                }
                gradientId="sparkCancel"
              />
            </div>
            <div className="mt-3 flex items-center justify-between gap-2">
              <p className="text-xs text-slate-600 inline-flex items-center gap-1 truncate">
                <BidiText>{kpi.cancelledCount}</BidiText>
                <span>{isRTL ? 'ملغي' : 'cancelled'}</span>
              </p>
              <KpiDeltaPill
                deltaPct={kpi.cancelledDelta}
                positiveIsGood={false}
                fallbackLabel={
                  isRTL
                    ? `${kpi.cancelledCount} ملغي`
                    : `${kpi.cancelledCount} cancelled`
                }
              />
            </div>
          </motion.div>

          {/* 4. Delivered Orders */}
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 16, scale: 0.97 },
              visible: {
                opacity: 1,
                y: 0,
                scale: 1,
                transition: { duration: 0.28, ease: FAST_EASE },
              },
            }}
            className="hover-lift rounded-2xl bg-white border border-[#E2E8F0] p-5 hover:shadow-[0_14px_28px_-10px_rgba(29,99,237,0.18)] transition-shadow cursor-default flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-700">
                {t('dash.deliveredOrders')}
              </span>
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <CheckCircle2 className="w-[18px] h-[18px]" />
              </div>
            </div>
            <div className="mt-3.5 flex items-end justify-between gap-2">
              <p className="font-display text-2xl xl:text-3xl font-bold text-slate-900 tracking-tight">
                <AnimatedCounter value={kpi.deliveredCount} animateOnceKey="dashboard-kpi" />
              </p>
              <KpiSparkline
                values={kpi.deliveredSeries}
                stroke="#059669"
                gradientId="sparkDelivered"
              />
            </div>
            <div className="mt-3 flex items-center justify-between gap-2">
              <span className="text-xs text-slate-600 tabular-nums inline-flex items-center gap-1">
                <BidiText>{kpi.completionPct}%</BidiText>
                <span>{isRTL ? 'مكتمل' : 'delivered'}</span>
              </span>
              <KpiDeltaPill deltaPct={kpi.deliveredDelta} positiveIsGood={true} />
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Analytics Row */}
      <motion.div
        initial={shouldAnimateEntrance ? { opacity: 0, y: 14 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: 0.32,
          delay: shouldAnimateEntrance ? 0.55 : 0,
          ease: FAST_EASE,
        }}
        className="grid grid-cols-1 lg:grid-cols-12 gap-5"
      >
        {/* Left: Dynamic Sales Analytics Line Chart */}
        <div className="lg:col-span-8 bg-white border border-[#E2E8F0] rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-slate-600">
                {t('dash.salesOverview')}
              </p>
              <div className="flex items-baseline gap-3 mt-1">
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
                  <AnimatedCounter
                    value={analyticsData.periodSales}
                    isCurrency
                    duration={550}
                    animateOnceKey="dashboard-overview"
                  />
                </h2>
                <span className="text-xs font-semibold text-[#1552CC] bg-blue-50 border border-blue-200/80 px-2 py-0.5 rounded-md tabular-nums inline-flex items-center gap-1">
                  <BidiText>{analyticsData.orderCount}</BidiText>
                  <span>
                    {isRTL
                      ? analyticsData.orderCount === 1
                        ? 'طلب'
                        : 'طلبات'
                      : analyticsData.orderCount === 1
                        ? 'order'
                        : 'orders'}
                  </span>
                </span>
              </div>
            </div>

            <div className="inline-flex items-center p-1 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl self-start sm:self-auto">
              {(['7D', '30D', 'All'] as TimeframeKey[]).map((key) => {
                const isSelected = timeframe === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setTimeframe(key);
                      setHoveredIdx(null);
                    }}
                    className={`relative px-3 py-1.5 min-h-[40px] sm:min-h-0 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                      isSelected ? 'text-white' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="revenue-timeframe-pill"
                        transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                        className="absolute inset-0 bg-[#1D63ED] rounded-lg shadow-xs"
                      />
                    )}
                    <span className="relative z-10">{key}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div dir="ltr" className="mt-6 relative w-full select-none">
            <svg
              viewBox={`0 0 ${chartWidth} ${chartHeight}`}
              className="w-full h-52 sm:h-56 overflow-visible"
              onMouseLeave={() => setHoveredIdx(null)}
            >
              <defs>
                <linearGradient id="waslaChartGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1D63ED" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#1D63ED" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {[0.2, 0.5, 0.8].map((ratio) => {
                const y = padTop + (chartHeight - padTop - padBottom) * ratio;
                return (
                  <line
                    key={ratio}
                    x1={padX}
                    x2={chartWidth - padX}
                    y1={y}
                    y2={y}
                    stroke="#E2E8F0"
                    strokeDasharray="4 4"
                    strokeWidth="1"
                  />
                );
              })}

              <motion.path
                key={`area-${timeframe}-${analyticsData.periodSales}`}
                d={areaPath}
                fill="url(#waslaChartGrad)"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.45, ease: FAST_EASE }}
              />

              <motion.path
                key={`line-${timeframe}-${analyticsData.periodSales}`}
                d={linePath}
                fill="none"
                stroke="#1D63ED"
                strokeWidth="3"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.85, ease: FAST_EASE }}
              />

              {activePoint && (
                <line
                  x1={activePoint.x}
                  x2={activePoint.x}
                  y1={padTop}
                  y2={chartHeight - padBottom}
                  stroke="#1D63ED"
                  strokeOpacity="0.35"
                  strokeDasharray="3 3"
                  strokeWidth="1.5"
                />
              )}

              {coords.map((pt, idx) => {
                const isHovered = hoveredIdx === idx;
                const showLabel =
                  coords.length <= 8 || idx % 2 === 0 || idx === coords.length - 1;
                return (
                  <g key={`${timeframe}-${pt.label}-${idx}`}>
                    {showLabel && (
                      <text
                        x={pt.x}
                        y={chartHeight - 8}
                        textAnchor="middle"
                        className={`text-[12px] font-medium fill-slate-600 ${
                          isHovered ? 'fill-[#1D63ED] font-semibold' : ''
                        }`}
                      >
                        {pt.label}
                      </text>
                    )}

                    <motion.circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isHovered ? 6 : 3.5}
                      fill={isHovered ? '#1D63ED' : '#FFFFFF'}
                      stroke="#1D63ED"
                      strokeWidth={isHovered ? 3 : 2.2}
                      initial={prefersReduced ? false : { scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.18 + idx * 0.03, duration: 0.2 }}
                    />

                    <rect
                      x={pt.x - 24}
                      y={0}
                      width={48}
                      height={chartHeight}
                      fill="transparent"
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredIdx(idx)}
                      onClick={() => setHoveredIdx(idx)}
                    />
                  </g>
                );
              })}
            </svg>

            {activePoint && (
              <motion.div
                initial={{ opacity: 0, y: 4, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.14 }}
                style={{
                  left: `${(activePoint.x / chartWidth) * 100}%`,
                  top: `${Math.max(4, (activePoint.y / chartHeight) * 100 - 22)}%`,
                }}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-full bg-slate-900 text-white px-3 py-1.5 rounded-lg shadow-lg text-xs whitespace-nowrap inline-flex items-center gap-1.5"
              >
                <span className="text-slate-300">{activePoint.label}:</span>
                <CurrencyText amount={activePoint.value} className="font-semibold text-white" />
              </motion.div>
            )}
          </div>
        </div>

        {/* Right: Order Completion & Status Distribution */}
        <div className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">
                  {t('dash.orderCompletion')}
                </h2>
                <p className="text-xs text-slate-600 mt-0.5 inline-flex items-center gap-1.5">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#1D63ED]" />
                  </span>
                  <span>{isRTL ? 'توزيع الحالات المباشر' : 'Live status breakdown'}</span>
                </p>
              </div>
              <span className="text-xs font-medium text-slate-600 tabular-nums inline-flex items-center gap-1">
                <BidiText>{orders.length}</BidiText>
                <span>{isRTL ? 'إجمالي' : 'total'}</span>
              </span>
            </div>

            <div className="my-5 flex items-center gap-5">
              <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
                <svg className="w-28 h-28 -rotate-90" viewBox="0 0 112 112">
                  <circle
                    cx="56"
                    cy="56"
                    r={ringRadius}
                    fill="none"
                    stroke="#E2E8F0"
                    strokeWidth="10"
                  />
                  <motion.circle
                    cx="56"
                    cy="56"
                    r={ringRadius}
                    fill="none"
                    stroke="#1D63ED"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    initial={{ strokeDashoffset: ringCircumference }}
                    animate={{ strokeDashoffset: ringOffset }}
                    transition={{ duration: 0.9, ease: FAST_EASE }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-display text-2xl font-bold text-slate-900 tabular-nums">
                    <AnimatedCounter
                      value={kpi.completionPct}
                      suffix="%"
                      duration={700}
                      animateOnceKey="dashboard-ring"
                    />
                  </span>
                  <span className="text-[11px] text-slate-600">
                    {statusLabel('Delivered')}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-sm font-semibold text-slate-900">
                  {isRTL ? 'معدل إنجاز الطلبات' : 'Fulfillment Progress'}
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {isRTL
                    ? `تم تسليم ${kpi.deliveredCount} من أصل ${orders.length} طلبات للعملاء.`
                    : `${kpi.deliveredCount} of ${orders.length} orders delivered to customers.`}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2.5 pt-3 border-t border-slate-100">
            {kpi.breakdown.map((item, index) => {
              const pct =
                orders.length > 0 ? Math.round((item.count / orders.length) * 100) : 0;
              return (
                <div key={item.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">
                      {statusLabel(item.label)}
                    </span>
                    <BidiText className="font-mono text-slate-600 tabular-nums">
                      {item.count} ({pct}%)
                    </BidiText>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <motion.div
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: pct / 100 }}
                      transition={{
                        duration: 0.65,
                        delay: 0.15 + index * 0.05,
                        ease: FAST_EASE,
                      }}
                      style={{ transformOrigin: isRTL ? 'right' : 'left' }}
                      className={`h-full w-full rounded-full ${item.barColor}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </motion.div>

      {/* Recent Orders */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              {t('dash.recentOrders')}
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              {isRTL
                ? 'اضغط على أي طلب لمراجعة المنتجات وتحديث حالة التوصيل'
                : 'Click any order row to inspect items and update fulfillment status'}
            </p>
          </div>
          <motion.button
            type="button"
            whileTap={prefersReduced ? undefined : { scale: 0.97 }}
            onClick={onViewAllOrders}
            className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-0 px-2 sm:px-0 text-sm font-semibold text-[#1D63ED] hover:text-[#1552CC] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>{t('dash.viewAll')}</span>
            <DirectionalArrow className="w-4 h-4" />
          </motion.button>
        </div>

        {recentOrders.length === 0 ? (
          <div className="py-12 px-6 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center mb-4">
              <svg
                width="36"
                height="36"
                viewBox="0 0 36 36"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <rect x="6" y="7" width="24" height="22" rx="4" fill="#FFFFFF" stroke="#1D63ED" strokeWidth="2" />
                <path d="M11 14H25" stroke="#1D63ED" strokeWidth="2" strokeLinecap="round" />
                <path d="M11 20H19" stroke="#93C5FD" strokeWidth="2" strokeLinecap="round" />
                <circle cx="26" cy="25" r="5" fill="#1D63ED" />
                <path d="M24 25H28M26 23V27" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </div>
            <h3 className="font-display text-base font-bold text-slate-900">
              {isRTL ? 'لا توجد طلبات مسجلة حتى الآن' : 'No orders recorded yet'}
            </h3>
            <p className="text-xs text-slate-600 mt-1.5 max-w-sm leading-relaxed">
              {isRTL
                ? 'ابدأ بإضافة أول طلب لمتابعة حالة الشحن والمخزون والمبيعات من مكان واحد.'
                : 'Add your first order to start tracking fulfillment, customer details, and EGP revenue.'}
            </p>
            <Button
              variant="primary"
              size="md"
              onClick={onCreateOrder}
              icon={<Plus className="w-4 h-4" />}
              rotateIconOnHover
              className="mt-5"
            >
              {t('dash.createOrder')}
            </Button>
          </div>
        ) : (
          <>
            {/* Mobile Stacked Cards (< md) */}
            <div className="md:hidden divide-y divide-slate-100">
              {recentOrders.map((order) => {
                const totalQty = order.items.reduce((sum, i) => sum + i.quantity, 0);
                const isHighlighted = highlightedOrderId === order.id;
                return (
                  <motion.button
                    key={order.id}
                    type="button"
                    initial={
                      isHighlighted && !prefersReduced
                        ? { opacity: 0.4, y: -6, backgroundColor: 'rgba(29, 99, 237, 0.16)' }
                        : false
                    }
                    animate={
                      isHighlighted && !prefersReduced
                        ? {
                            opacity: [0.55, 1],
                            y: [-6, 0],
                            backgroundColor: [
                              'rgba(29, 99, 237, 0.18)',
                              'rgba(29, 99, 237, 0.02)',
                              'rgba(29, 99, 237, 0.14)',
                              'rgba(29, 99, 237, 0)',
                            ],
                          }
                        : { opacity: 1, y: 0, backgroundColor: 'rgba(29, 99, 237, 0)' }
                    }
                    transition={
                      isHighlighted && !prefersReduced
                        ? {
                            opacity: { duration: 0.25, ease: FAST_EASE },
                            y: { duration: 0.28, ease: FAST_EASE },
                            backgroundColor: {
                              duration: 2.2,
                              times: [0, 0.35, 0.65, 1],
                              ease: 'easeInOut',
                            },
                          }
                        : { duration: 0.2 }
                    }
                    onClick={() => onOpenOrder(order.id)}
                    className={`w-full p-4 min-h-[44px] flex flex-col gap-2 text-start hover:bg-blue-50/40 transition-colors cursor-pointer ${
                      isHighlighted ? 'ring-1 ring-inset ring-[#1D63ED]/30' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-[#1D63ED]">
                        <BidiText>{order.id}</BidiText>
                      </span>
                      <OrderStatusBadge status={order.status} pulse={isHighlighted} />
                    </div>
                    <div className="flex items-baseline justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 break-words">
                          {order.customerName}
                        </p>
                        <p className="text-xs text-slate-600 mt-0.5">
                          {localizeCity(order.city, lang)} · {formatItemCount(totalQty, lang)}
                        </p>
                      </div>
                      <div className="text-end shrink-0">
                        <p className="text-sm font-semibold text-slate-900">
                          <CurrencyText amount={order.total} />
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {formatDisplayDate(order.isoDate, lang)}
                        </p>
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {/* Desktop Table (>= md) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-start border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC]/80 text-xs font-medium text-slate-600">
                    <th className="py-3 px-5 sm:px-6">{isRTL ? 'رقم الطلب' : 'Order ID'}</th>
                    <th className="py-3 px-4">{isRTL ? 'العميل' : 'Customer'}</th>
                    <th className="py-3 px-4 hidden md:table-cell">{isRTL ? 'المنتجات' : 'Items'}</th>
                    <th className="py-3 px-4 hidden sm:table-cell">{isRTL ? 'التاريخ' : 'Date'}</th>
                    <th className="py-3 px-4 text-end">{isRTL ? 'الإجمالي' : 'Total'}</th>
                    <th className="py-3 px-5 sm:px-6 text-end">{isRTL ? 'الحالة' : 'Status'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {recentOrders.map((order, idx) => {
                    const totalQty = order.items.reduce((sum, i) => sum + i.quantity, 0);
                    const isHighlighted = highlightedOrderId === order.id;
                    return (
                      <motion.tr
                        key={order.id}
                        initial={
                          prefersReduced
                            ? false
                            : isHighlighted
                            ? {
                                opacity: 0.45,
                                y: -6,
                                backgroundColor: 'rgba(29, 99, 237, 0.16)',
                              }
                            : { opacity: 0, x: isRTL ? 10 : -10 }
                        }
                        animate={
                          isHighlighted && !prefersReduced
                            ? {
                                opacity: [0.55, 1],
                                x: 0,
                                y: [-6, 0],
                                backgroundColor: [
                                  'rgba(29, 99, 237, 0.18)',
                                  'rgba(29, 99, 237, 0.02)',
                                  'rgba(29, 99, 237, 0.14)',
                                  'rgba(29, 99, 237, 0)',
                                ],
                              }
                            : {
                                opacity: 1,
                                x: 0,
                                y: 0,
                                backgroundColor: 'rgba(29, 99, 237, 0)',
                              }
                        }
                        transition={
                          isHighlighted && !prefersReduced
                            ? {
                                opacity: { duration: 0.25, ease: FAST_EASE },
                                y: { duration: 0.28, ease: FAST_EASE },
                                backgroundColor: {
                                  duration: 2.2,
                                  times: [0, 0.35, 0.65, 1],
                                  ease: 'easeInOut',
                                },
                              }
                            : {
                                duration: 0.22,
                                delay: idx * 0.03,
                                ease: FAST_EASE,
                              }
                        }
                        onClick={() => onOpenOrder(order.id)}
                        className={`group hover:bg-blue-50/50 transition-colors cursor-pointer ${
                          isHighlighted ? 'ring-1 ring-inset ring-[#1D63ED]/25' : ''
                        }`}
                      >
                        <td className="py-3.5 px-5 sm:px-6 font-mono text-xs font-semibold text-[#1D63ED] group-hover:underline whitespace-nowrap">
                          <BidiText>{order.id}</BidiText>
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-medium text-slate-900 whitespace-nowrap">
                            {order.customerName}
                          </p>
                          <p className="text-xs text-slate-600">{localizeCity(order.city, lang)}</p>
                        </td>
                        <td className="py-3.5 px-4 hidden md:table-cell text-slate-600 tabular-nums whitespace-nowrap">
                          {formatItemCount(totalQty, lang)}
                        </td>
                        <td className="py-3.5 px-4 hidden sm:table-cell text-slate-600 text-xs whitespace-nowrap">
                          {formatDisplayDate(order.isoDate, lang)}
                        </td>
                        <td className="py-3.5 px-4 text-end text-xs font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                          <CurrencyText amount={order.total} />
                        </td>
                        <td className="py-3.5 px-5 sm:px-6 text-end">
                          <OrderStatusBadge status={order.status} pulse={isHighlighted} />
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </motion.div>
  );
}
