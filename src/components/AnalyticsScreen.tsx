import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Banknote, ShoppingBag, XCircle, TrendingUp } from 'lucide-react';
import { Order } from '../types';
import { computeStoreMetrics } from '../data/demoData';
import { currencyUnit, formatDisplayDate, localizeCity, useLanguage } from '../i18n/LanguageContext';
import { AnimatedCounter, BidiText, CurrencyText, FAST_EASE } from './ui/SharedUI';

interface AnalyticsScreenProps {
  orders: Order[];
}

type DateRangeKey = '7D' | '30D' | '90D' | 'All';

export function AnalyticsScreen({ orders }: AnalyticsScreenProps) {
  const { lang, t, isRTL } = useLanguage();
  const prefersReduced = useReducedMotion();
  const [range, setRange] = useState<DateRangeKey>('All');

  const filteredOrders = useMemo(() => {
    if (range === 'All') return orders;
    const maxIso = orders.reduce(
      (max, o) => (o.isoDate > max ? o.isoDate : max),
      new Date().toISOString().slice(0, 10)
    );
    const refMs = new Date(`${maxIso}T00:00:00Z`).getTime();
    const maxDays = range === '7D' ? 7 : range === '30D' ? 30 : 90;
    return orders.filter((o) => {
      const oMs = new Date(`${o.isoDate}T00:00:00Z`).getTime();
      const diff = Math.round((refMs - oMs) / (1000 * 60 * 60 * 24));
      return diff <= maxDays;
    });
  }, [orders, range]);

  const metrics = useMemo(() => {
    const store = computeStoreMetrics(filteredOrders);
    const activeOrders = filteredOrders.filter((o) => o.status !== 'Cancelled');

    const bestSellers = store.byProduct.map((p) => ({
      title: p.title,
      sku: p.sku,
      units: p.unitsSold,
      revenue: p.revenue,
      image: p.image,
    }));

    // Daily trend ascending
    const dateMap = new Map<string, { label: string; value: number }>();
    const asc = [...activeOrders].sort((a, b) => a.isoDate.localeCompare(b.isoDate));
    for (const o of asc) {
      const short = formatDisplayDate(o.isoDate, lang, 'short');
      const existing = dateMap.get(o.isoDate);
      if (existing) existing.value += o.total;
      else dateMap.set(o.isoDate, { label: short, value: o.total });
    }
    let trend = Array.from(dateMap.values());
    if (trend.length === 0) {
      trend = [
        { label: isRTL ? 'البداية' : 'Start', value: 0 },
        { label: isRTL ? 'النهاية' : 'End', value: 0 },
      ];
    } else if (trend.length === 1) {
      trend = [{ label: isRTL ? 'السابق' : 'Prior', value: 0 }, trend[0]];
    }

    return {
      totalRevenue: store.totalRevenue,
      totalItemRevenue: store.totalItemRevenue,
      totalShippingFees: store.totalShippingFees,
      totalOrdersCount: store.totalOrders,
      cancelledCount: store.cancelledCount,
      avgOrderValue: store.aov,
      bestSellers,
      cities: store.cityBreakdown,
      platforms: store.byPlatform,
      trend,
    };
  }, [filteredOrders, lang, isRTL]);

  const chartW = 660;
  const chartH = 224;
  const padLeft = 56;
  const padRight = 24;
  const padTop = 26;
  const padBottom = 34;

  const { coords, linePath, areaPath, yTicks } = useMemo(() => {
    const pts = metrics.trend;
    const rawMax = Math.max(100, ...pts.map((p) => p.value));
    const step = Math.max(100, Math.ceil((rawMax * 1.1) / 4 / 50) * 50);
    const niceMax = step * 4;
    const usableW = chartW - padLeft - padRight;
    const usableH = chartH - padTop - padBottom;
    const mapped = pts.map((p, i) => ({
      x: padLeft + (i / Math.max(1, pts.length - 1)) * usableW,
      y: padTop + usableH - (p.value / niceMax) * usableH,
      label: p.label,
      value: p.value,
    }));
    let d = `M ${mapped[0].x} ${mapped[0].y}`;
    for (let i = 0; i < mapped.length - 1; i++) {
      const p0 = mapped[i];
      const p1 = mapped[i + 1];
      const cx1 = p0.x + (p1.x - p0.x) * 0.45;
      const cx2 = p1.x - (p1.x - p0.x) * 0.45;
      d += ` C ${cx1} ${p0.y}, ${cx2} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    const bottomY = chartH - padBottom;
    const ticks = [0, 1, 2, 3, 4].map((idx) => {
      const val = step * idx;
      const y = padTop + usableH - (val / niceMax) * usableH;
      return {
        val,
        y,
        label: val.toLocaleString('en-US'),
      };
    });
    return {
      coords: mapped,
      linePath: d,
      areaPath: `${d} L ${mapped[mapped.length - 1].x} ${bottomY} L ${mapped[0].x} ${bottomY} Z`,
      yTicks: ticks,
    };
  }, [metrics.trend]);

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
      transition={{ duration: prefersReduced ? 0.01 : 0.2, ease: FAST_EASE }}
      className="space-y-6"
    >
      {/* Header + Date Range Switch */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            {t('analytics.title')}
          </h1>
          <p className="text-sm text-slate-600 mt-1">{t('analytics.subtitle')}</p>
        </div>

        <div className="inline-flex items-center p-1 bg-white border border-[#E2E8F0] rounded-xl self-start sm:self-auto">
          {(['7D', '30D', '90D', 'All'] as DateRangeKey[]).map((key) => {
            const isSelected = range === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setRange(key)}
                className={`relative px-3.5 py-2 sm:py-1.5 min-h-[44px] sm:min-h-0 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  isSelected
                    ? 'text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="analytics-range-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 bg-[#1D63ED] rounded-lg"
                  />
                )}
                <span className="relative z-10">{key}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4 Financial KPIs */}
      <div className="grid grid-cols-1 min-[520px]:grid-cols-2 xl:grid-cols-4 gap-4">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: prefersReduced ? 0.01 : 0.24, ease: FAST_EASE }}
          className="bg-[#1D63ED] text-white rounded-2xl p-5 shadow-md shadow-[#1D63ED]/20 hover-lift"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-white/95">
              {isRTL ? 'إجمالي الإيرادات' : 'Total Revenue'}
            </span>
            <Banknote className="w-4 h-4 text-white/95" />
          </div>
          <p className="font-display text-xl min-[520px]:text-2xl xl:text-3xl font-bold mt-3 tabular-nums">
            <AnimatedCounter value={metrics.totalRevenue} isCurrency animateOnceKey="analytics-kpi" />
          </p>
        </motion.div>

        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: prefersReduced ? 0.01 : 0.24, delay: prefersReduced ? 0 : 0.04, ease: FAST_EASE }}
          className="bg-white border border-[#E2E8F0] rounded-2xl p-5 hover-lift"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-600">
              {isRTL ? 'عدد الطلبات' : 'Orders in Range'}
            </span>
            <ShoppingBag className="w-4 h-4 text-[#1D63ED]" />
          </div>
          <p className="font-display text-xl min-[520px]:text-2xl xl:text-3xl font-bold text-slate-900 mt-3 tabular-nums">
            <AnimatedCounter value={metrics.totalOrdersCount} animateOnceKey="analytics-kpi" />
          </p>
        </motion.div>

        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: prefersReduced ? 0.01 : 0.24, delay: prefersReduced ? 0 : 0.08, ease: FAST_EASE }}
          className="bg-white border border-[#E2E8F0] rounded-2xl p-5 hover-lift"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-600">
              {isRTL ? 'متوسط قيمة الطلب' : 'Avg. Order Value'}
            </span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="font-display text-xl min-[520px]:text-2xl xl:text-3xl font-bold text-slate-900 mt-3 tabular-nums">
            <AnimatedCounter value={metrics.avgOrderValue} isCurrency animateOnceKey="analytics-kpi" />
          </p>
        </motion.div>

        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: prefersReduced ? 0.01 : 0.24, delay: prefersReduced ? 0 : 0.12, ease: FAST_EASE }}
          className="bg-white border border-[#E2E8F0] rounded-2xl p-5 hover-lift"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-600">
              {isRTL ? 'الطلبات الملغاة' : 'Cancelled Orders'}
            </span>
            <XCircle className="w-4 h-4 text-rose-600" />
          </div>
          <p className="font-display text-xl min-[520px]:text-2xl xl:text-3xl font-bold text-slate-900 mt-3 tabular-nums">
            <AnimatedCounter value={metrics.cancelledCount} animateOnceKey="analytics-kpi" />
          </p>
        </motion.div>
      </div>

      {/* Sales Trend Chart */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 sm:p-6">
        <h2 className="font-display text-base font-semibold text-slate-900">
          {isRTL ? 'اتجاه المبيعات عبر الزمن' : 'Sales Trends Over Time'}
        </h2>
        <div dir="ltr" className="mt-5">
          <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-56 overflow-visible">
            <defs>
              <linearGradient id="analyticsAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1D63ED" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#1D63ED" stopOpacity="0.0" />
              </linearGradient>
            </defs>
            <text
              x={padLeft - 8}
              y={14}
              textAnchor="end"
              className="text-[12px] fill-slate-500 font-semibold"
            >
              {currencyUnit(lang)}
            </text>
            {/* Horizontal gridlines + Y-axis numeric labels */}
            {yTicks.map((tick) => (
              <g key={tick.val}>
                <line
                  x1={padLeft}
                  y1={tick.y}
                  x2={chartW - padRight}
                  y2={tick.y}
                  stroke="#E2E8F0"
                  strokeWidth="1"
                  strokeDasharray={tick.val === 0 ? undefined : '4 4'}
                />
                <text
                  x={padLeft - 8}
                  y={tick.y + 4}
                  textAnchor="end"
                  className="text-[12px] fill-slate-600 font-mono tabular-nums"
                >
                  {tick.label}
                </text>
              </g>
            ))}
            <path d={areaPath} fill="url(#analyticsAreaGrad)" />
            <motion.path
              key={`trend-${range}`}
              d={linePath}
              fill="none"
              stroke="#1D63ED"
              strokeWidth="3"
              strokeLinecap="round"
              initial={prefersReduced ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.75, ease: FAST_EASE }}
            />
            {coords.map((pt, i) => (
              <g key={`${pt.label}-${i}`}>
                <motion.circle
                  cx={pt.x}
                  cy={pt.y}
                  r="4"
                  fill="#FFFFFF"
                  stroke="#1D63ED"
                  strokeWidth="2.2"
                  initial={prefersReduced ? false : { scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.15 + i * 0.04, duration: 0.2 }}
                />
                {(coords.length <= 8 || i % 2 === 0) && (
                  <text
                    x={pt.x}
                    y={chartH - 8}
                    textAnchor="middle"
                    className="text-[12px] fill-slate-600 font-mono"
                  >
                    {pt.label}
                  </text>
                )}
              </g>
            ))}
          </svg>
        </div>
      </div>

      {/* Best-Selling Products, Cities & Platforms */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-6 bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E8F0]">
            <h2 className="font-display text-base font-semibold text-slate-900">
              {isRTL ? 'المنتجات الأكثر مبيعاً' : 'Best-Selling Products'}
            </h2>
          </div>
          <div className="divide-y divide-slate-100">
            {metrics.bestSellers.length === 0 ? (
              <div className="px-5 py-10 text-center text-xs text-slate-600">
                {isRTL ? 'لا توجد مبيعات منتجات مسجلة بعد.' : 'No product sales recorded yet.'}
              </div>
            ) : (
              metrics.bestSellers.map((prod) => (
                <div
                  key={prod.sku}
                  className="px-5 py-3.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={prod.image}
                      alt={prod.title}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-lg object-cover border border-[#E2E8F0] shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 break-words sm:truncate">
                        {prod.title}
                      </p>
                      <p className="text-xs font-mono text-slate-600">
                        <BidiText>{prod.sku}</BidiText>
                      </p>
                    </div>
                  </div>
                  <div className="text-end shrink-0">
                    <p className="font-mono text-xs font-bold text-slate-900 tabular-nums">
                      <CurrencyText amount={prod.revenue} />
                    </p>
                    <p className="text-[11px] text-slate-600 tabular-nums inline-flex items-center gap-1">
                      <BidiText>{prod.units}</BidiText>
                      <span>{isRTL ? 'قطعة' : prod.units === 1 ? 'unit' : 'units'}</span>
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
          {metrics.bestSellers.length > 0 && (
            <div className="px-5 py-3.5 bg-[#F8FAFC] border-t border-[#E2E8F0] space-y-1.5 text-xs">
              <div className="flex items-center justify-between text-slate-600">
                <span>{isRTL ? 'مجموع مبيعات المنتجات' : 'Product subtotal'}</span>
                <CurrencyText
                  amount={metrics.totalItemRevenue}
                  className="font-mono font-semibold text-slate-800 tabular-nums"
                />
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>{isRTL ? 'رسوم التوصيل' : 'Delivery fees'}</span>
                <CurrencyText
                  amount={metrics.totalShippingFees}
                  className="font-mono font-semibold text-slate-800 tabular-nums"
                />
              </div>
              <div className="pt-1.5 border-t border-slate-200 flex items-center justify-between font-semibold text-slate-900">
                <span>{isRTL ? 'إجمالي الإيرادات' : 'Total revenue'}</span>
                <CurrencyText
                  amount={metrics.totalRevenue}
                  className="font-mono tabular-nums"
                />
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-6 space-y-5">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-4">
            <h2 className="font-display text-base font-semibold text-slate-900">
              {isRTL ? 'المبيعات حسب المدينة' : 'Sales by City'}
            </h2>
            <div className="space-y-3">
              {metrics.cities.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-600">
                  {isRTL ? 'لا توجد بيانات مبيعات حسب المدن بعد.' : 'No city sales data recorded yet.'}
                </div>
              ) : (
                metrics.cities.map((c) => {
                  const pct =
                    metrics.totalRevenue > 0
                      ? Math.round((c.revenue / metrics.totalRevenue) * 100)
                      : 0;
                  return (
                    <div key={c.city} className="space-y-1">
                      <div className="flex items-center justify-between text-xs gap-2">
                        <span className="font-semibold text-slate-800 inline-flex items-center gap-1.5">
                          <span>{localizeCity(c.city, lang)}</span>
                          <BidiText className="text-slate-600 font-normal">({c.count})</BidiText>
                        </span>
                        <span className="font-mono text-slate-700 tabular-nums inline-flex items-center gap-1.5">
                          <CurrencyText amount={c.revenue} />
                          <span aria-hidden="true">·</span>
                          <BidiText>{pct}%</BidiText>
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                        <motion.div
                          key={`${c.city}-${range}`}
                          initial={prefersReduced ? false : { scaleX: 0 }}
                          animate={{ scaleX: pct / 100 }}
                          transition={{ duration: 0.55, ease: FAST_EASE }}
                          style={{
                            transformOrigin: isRTL ? 'right' : 'left',
                          }}
                          className="h-full w-full rounded-full bg-[#1D63ED] will-change-transform"
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-4">
            <h2 className="font-display text-base font-semibold text-slate-900">
              {isRTL ? 'الإيرادات حسب المنصة' : 'Revenue by Platform'}
            </h2>
            <div className="space-y-3">
              {metrics.platforms.map((pl) => {
                const pct =
                  metrics.totalRevenue > 0
                    ? Math.round((pl.revenue / metrics.totalRevenue) * 100)
                    : 0;
                return (
                  <div key={pl.platform} className="space-y-1">
                    <div className="flex items-center justify-between text-xs gap-2">
                      <span className="font-semibold text-slate-800 inline-flex items-center gap-1.5">
                        <span>{pl.platform}</span>
                        <BidiText className="text-slate-600 font-normal">({pl.count})</BidiText>
                      </span>
                      <span className="font-mono text-slate-700 tabular-nums inline-flex items-center gap-1.5">
                        <CurrencyText amount={pl.revenue} />
                        <span aria-hidden="true">·</span>
                        <BidiText>{pct}%</BidiText>
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                      <motion.div
                        key={`${pl.platform}-${range}`}
                        initial={prefersReduced ? false : { scaleX: 0 }}
                        animate={{ scaleX: pct / 100 }}
                        transition={{ duration: 0.55, ease: FAST_EASE }}
                        style={{
                          transformOrigin: isRTL ? 'right' : 'left',
                        }}
                        className="h-full w-full rounded-full bg-indigo-500 will-change-transform"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
