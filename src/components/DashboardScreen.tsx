import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Plus,
  ShoppingBag,
  Clock,
  CheckCircle2,
  Banknote,
  ArrowRight,
  ArrowLeft,
  TrendingUp,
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
  FAST_EASE,
  OrderStatusBadge,
  formatEGP,
} from './ui/SharedUI';

interface DashboardScreenProps {
  userName: string;
  storeName?: string;
  orders: Order[];
  isLoading?: boolean;
  onViewAllOrders: () => void;
  onOpenOrder: (orderId: string) => void;
  onCreateOrder: () => void;
  onOpenAIExtractor: () => void;
}

type TimeframeKey = '7D' | '30D' | 'All';

export function DashboardScreen({
  userName,
  storeName,
  orders,
  isLoading = false,
  onViewAllOrders,
  onOpenOrder,
  onCreateOrder,
  onOpenAIExtractor,
}: DashboardScreenProps) {
  const { lang, t, statusLabel, isRTL } = useLanguage();
  const [timeframe, setTimeframe] = useState<TimeframeKey>('All');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const DirectionalArrow = isRTL ? ArrowLeft : ArrowRight;

  // Single source of truth KPI calculations via computeStoreMetrics
  const kpi = useMemo(() => {
    const m = computeStoreMetrics(orders);
    const completionPct =
      m.totalOrders > 0 ? Math.round((m.deliveredCount / m.totalOrders) * 100) : 0;

    return {
      totalOrders: m.totalOrders,
      totalSalesEGP: m.totalRevenue,
      pendingCount: m.pendingCount,
      confirmedCount: m.confirmedCount,
      deliveredCount: m.deliveredCount,
      cancelledCount: m.cancelledCount,
      completionPct,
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
  const chartHeight = 210;
  const padX = 28;
  const padTop = 20;
  const padBottom = 32;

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
      initial={{ opacity: 0, y: 14, scale: 0.992 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.992 }}
      transition={{ duration: 0.3, ease: FAST_EASE }}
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
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={onOpenAIExtractor}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#E2E8F0] hover:border-[#1D63ED]/40 hover:text-[#1D63ED] text-slate-700 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4 text-[#1D63ED]" />
            <span>{t('orders.aiExtract')}</span>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 450, damping: 28 }}
            onClick={onCreateOrder}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1D63ED] hover:bg-[#1552CC] text-white text-sm font-semibold shadow-sm shadow-[#1D63ED]/25 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>{t('dash.createOrder')}</span>
          </motion.button>
        </div>
      </div>

      {/* KPI Summary Row (4 Database-Computed Cards) */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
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
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.06 } },
          }}
          className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
        >
          {/* 1. Primary Blue Card: Total Orders */}
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 16 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.32, ease: FAST_EASE } },
            }}
            whileHover={{ y: -5, scale: 1.012 }}
            transition={{ type: 'spring', stiffness: 360, damping: 24 }}
            className="rounded-2xl bg-[#1D63ED] text-white p-5 shadow-md shadow-[#1D63ED]/20 hover:shadow-xl hover:shadow-[#1D63ED]/30 transition-shadow cursor-default"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-white/95">
                {t('dash.totalOrders')}
              </span>
              <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
                <ShoppingBag className="w-[18px] h-[18px] text-white" />
              </div>
            </div>
            <div className="mt-4 flex items-baseline justify-between gap-2">
              <p className="font-display text-3xl font-bold tracking-tight">
                <AnimatedCounter value={kpi.totalOrders} />
              </p>
              <span className="text-xs font-medium text-white/95 inline-flex items-center gap-1.5 tabular-nums">
                <TrendingUp className="w-3.5 h-3.5" />
                <BidiText>{kpi.confirmedCount}</BidiText>
                <span>{statusLabel('Confirmed')}</span>
              </span>
            </div>
            <p className="mt-2 text-xs text-white/90 inline-flex items-center gap-1">
              {isRTL ? (
                <>
                  <BidiText>{kpi.cancelledCount}</BidiText>
                  <span>طلب ملغي</span>
                </>
              ) : (
                `All recorded orders · ${kpi.cancelledCount} cancelled`
              )}
            </p>
          </motion.div>

          {/* 2. Total Sales (EGP) */}
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 16 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.32, ease: FAST_EASE } },
            }}
            whileHover={{ y: -4 }}
            transition={{ duration: 0.2, ease: FAST_EASE }}
            className="rounded-2xl bg-white border border-[#E2E8F0] p-5 hover:shadow-[0_14px_28px_-10px_rgba(29,99,237,0.18)] transition-shadow cursor-default"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-700">
                {t('dash.totalSales')}
              </span>
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#1D63ED] flex items-center justify-center">
                <Banknote className="w-[18px] h-[18px]" />
              </div>
            </div>
            <div className="mt-4 flex items-baseline justify-between gap-2">
              <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                <AnimatedCounter value={kpi.totalSalesEGP} isCurrency />
              </p>
            </div>
            <p className="mt-2 text-xs text-slate-600">
              {isRTL
                ? 'صافي المبيعات باستثناء الملغاة'
                : 'Net revenue excluding cancelled orders'}
            </p>
          </motion.div>

          {/* 3. Pending Orders */}
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 16 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.32, ease: FAST_EASE } },
            }}
            whileHover={{ y: -4 }}
            transition={{ duration: 0.2, ease: FAST_EASE }}
            className="rounded-2xl bg-white border border-[#E2E8F0] p-5 hover:shadow-[0_14px_28px_-10px_rgba(29,99,237,0.18)] transition-shadow cursor-default"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-700">
                {t('dash.pendingOrders')}
              </span>
              <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
                <Clock className="w-[18px] h-[18px]" />
              </div>
            </div>
            <div className="mt-4 flex items-baseline justify-between gap-2">
              <p className="font-display text-3xl font-bold text-slate-900 tracking-tight">
                <AnimatedCounter value={kpi.pendingCount} />
              </p>
              <span className="text-xs font-medium text-amber-800">
                {isRTL ? 'بانتظار التأكيد' : 'Awaiting confirmation'}
              </span>
            </div>
            <p className="mt-2 text-xs text-slate-600">
              {isRTL
                ? `${kpi.confirmedCount} طلب مؤكد جاهز للتجهيز`
                : `${kpi.confirmedCount} confirmed ready for packing`}
            </p>
          </motion.div>

          {/* 4. Delivered Orders */}
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 16 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.32, ease: FAST_EASE } },
            }}
            whileHover={{ y: -4 }}
            transition={{ duration: 0.2, ease: FAST_EASE }}
            className="rounded-2xl bg-white border border-[#E2E8F0] p-5 hover:shadow-[0_14px_28px_-10px_rgba(29,99,237,0.18)] transition-shadow cursor-default"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-700">
                {t('dash.deliveredOrders')}
              </span>
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <CheckCircle2 className="w-[18px] h-[18px]" />
              </div>
            </div>
            <div className="mt-4 flex items-baseline justify-between gap-2">
              <p className="font-display text-3xl font-bold text-slate-900 tracking-tight">
                <AnimatedCounter value={kpi.deliveredCount} />
              </p>
              <span className="text-xs font-medium text-emerald-800 tabular-nums inline-flex items-center gap-1">
                <BidiText>{kpi.completionPct}%</BidiText>
                <span>{isRTL ? 'تم التسليم' : 'delivered'}</span>
              </span>
            </div>
            <p className="mt-2 text-xs text-slate-600">
              {isRTL ? 'طلبات تم تسليمها بنجاح للعملاء' : 'Successfully received by buyers'}
            </p>
          </motion.div>
        </motion.div>
      )}

      {/* Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Dynamic Sales Analytics Line Chart */}
        <div className="lg:col-span-8 bg-white border border-[#E2E8F0] rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-slate-600">
                {t('dash.salesOverview')}
              </p>
              <div className="flex items-baseline gap-3 mt-1">
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
                  <AnimatedCounter value={analyticsData.periodSales} isCurrency duration={550} />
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
                    className={`relative px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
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
                        y={chartHeight - 6}
                        textAnchor="middle"
                        className={`text-[10px] font-medium fill-slate-600 ${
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
                      initial={{ scale: 0 }}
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
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-full bg-slate-900 text-white px-3 py-1.5 rounded-lg shadow-lg text-xs whitespace-nowrap"
              >
                <span className="text-slate-300 me-1.5">{activePoint.label}:</span>
                <BidiText className="font-mono font-semibold tabular-nums">
                  {formatEGP(activePoint.value, lang)}
                </BidiText>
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
                    <AnimatedCounter value={kpi.completionPct} suffix="%" duration={700} />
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
      </div>

      {/* Recent Orders Table */}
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
            whileHover={{ x: isRTL ? -2 : 2 }}
            whileTap={{ scale: 0.97 }}
            onClick={onViewAllOrders}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D63ED] hover:text-[#1552CC] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>{t('dash.viewAll')}</span>
            <DirectionalArrow className="w-4 h-4" />
          </motion.button>
        </div>

        <div className="overflow-x-auto">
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
              {recentOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-sm text-slate-600">
                    {isRTL
                      ? 'لا توجد طلبات حتى الآن. اضغط على "إنشاء طلب جديد" لإضافة أول طلب.'
                      : 'No orders found yet. Click “Create New Order” to add your first order.'}
                  </td>
                </tr>
              ) : (
                recentOrders.map((order, idx) => {
                  const totalQty = order.items.reduce((sum, i) => sum + i.quantity, 0);
                  return (
                    <motion.tr
                      key={order.id}
                      initial={{ opacity: 0, x: isRTL ? 10 : -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: 0.24,
                        delay: idx * 0.04,
                        ease: FAST_EASE,
                      }}
                      onClick={() => onOpenOrder(order.id)}
                      className="group hover:bg-blue-50/50 transition-colors cursor-pointer"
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
                      <td className="py-3.5 px-4 text-end font-mono text-xs font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                        <BidiText>{formatEGP(order.total, lang)}</BidiText>
                      </td>
                      <td className="py-3.5 px-5 sm:px-6 text-end">
                        <OrderStatusBadge status={order.status} />
                      </td>
                    </motion.tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}
