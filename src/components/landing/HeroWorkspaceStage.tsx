import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  CheckCircle2,
  MessageCircle,
  PackageCheck,
  Sparkles,
  TrendingUp,
  ArrowUpRight,
  ArrowUpLeft,
  AlertCircle,
} from 'lucide-react';
import { OrderStatus, ScreenRoute } from '../../types';
import { DEMO_ORDERS, computeStoreMetrics } from '../../data/demoData';
import { formatItemCount, localizeCity, useLanguage } from '../../i18n/LanguageContext';
import {
  BidiText,
  FAST_EASE,
  OrderStatusBadge,
  WaslaLogo,
  formatEGP,
} from '../ui/SharedUI';
import { Button } from '../ui/Button';

type PreviewTab = 'dashboard' | 'tracking' | 'ai-extract';

const HERO_METRICS = computeStoreMetrics(DEMO_ORDERS);
const PREVIEW_ORDERS = DEMO_ORDERS.slice(0, 3);
const FEATURED_TRACKING_ORDER = DEMO_ORDERS[2] || DEMO_ORDERS[0];

const TIMELINE_STEPS: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
];

const MINI_CHART_POINTS = [
  { x: 0, y: 44 },
  { x: 52, y: 38 },
  { x: 104, y: 41 },
  { x: 156, y: 27 },
  { x: 208, y: 31 },
  { x: 260, y: 16 },
  { x: 312, y: 10 },
];

export function HeroWorkspaceStage({
  isRTL,
  onEnterWorkspace,
}: {
  isRTL: boolean;
  onEnterWorkspace: (targetScreen: ScreenRoute, orderId?: string) => void;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const { lang, statusLabel } = useLanguage();
  const prefersReduced = useReducedMotion();
  const [previewTab, setPreviewTab] = useState<PreviewTab>('dashboard');
  const [previewStatus, setPreviewStatus] = useState<OrderStatus>('Processing');
  const [aiSampleLang, setAiSampleLang] = useState<'ar' | 'en'>(isRTL ? 'ar' : 'en');
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(min-width: 768px)');
    setIsDesktop(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  // Container Scroll 3D tilt: tilts gently as user scrolls down and flattens to 0deg
  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start 92%', 'center 42%'],
  });

  const scrollRotateX = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReduced ? [0, 0] : isDesktop ? [12, 0] : [4, 0]
  );
  const scrollScale = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReduced ? [1, 1] : isDesktop ? [0.95, 1] : [0.98, 1]
  );
  const scrollTranslateY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReduced ? [0, 0] : isDesktop ? [18, 0] : [8, 0]
  );

  // Subtle living 3D pointer tilt for desktop mouse hover
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const tiltRotateY = useSpring(useTransform(pointerX, [-0.5, 0.5], [-2.5, 2.5]), {
    stiffness: 160,
    damping: 22,
  });

  const handlePointerMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced || !isDesktop || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    pointerX.set(nx);
  };

  const handlePointerLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  const previewStepIndex = TIMELINE_STEPS.indexOf(previewStatus);
  const CornerArrow = isRTL ? ArrowUpLeft : ArrowUpRight;

  const whatsappPreviewByStatus: Record<OrderStatus, { en: string; ar: string }> = {
    Pending: {
      en: `Hi Nourhan, we received order ${FEATURED_TRACKING_ORDER.id} (${formatEGP(FEATURED_TRACKING_ORDER.total, 'en')}) and queued it for confirmation.`,
      ar: `أهلاً نورهان، استلمنا طلبك ${FEATURED_TRACKING_ORDER.id} بقيمة ${formatEGP(FEATURED_TRACKING_ORDER.total, 'ar')} وفي انتظار التأكيد.`,
    },
    Confirmed: {
      en: `Hi Nourhan, order ${FEATURED_TRACKING_ORDER.id} is confirmed and stock has been reserved.`,
      ar: `أهلاً نورهان، تم تأكيد طلبك ${FEATURED_TRACKING_ORDER.id} وحجز القطع في المخزون.`,
    },
    Processing: {
      en: `Hi Nourhan, your order ${FEATURED_TRACKING_ORDER.id} is being packed for courier handoff to Maadi.`,
      ar: `أهلاً نورهان، طلبك ${FEATURED_TRACKING_ORDER.id} تم تجهيزه للتغليف والتوصيل إلى المعادي.`,
    },
    Shipped: {
      en: `Hi Nourhan, order ${FEATURED_TRACKING_ORDER.id} is on its way to Maadi, Cairo with Bosta Express.`,
      ar: `أهلاً نورهان، تم شحن طلبك ${FEATURED_TRACKING_ORDER.id} مع شركة الشحن وفي طريقه إلى المعادي.`,
    },
    Delivered: {
      en: `Hi Nourhan, order ${FEATURED_TRACKING_ORDER.id} has been delivered! Thank you for shopping with us.`,
      ar: `أهلاً نورهان، تم تسليم طلبك ${FEATURED_TRACKING_ORDER.id} بنجاح. شكراً لتسوقك معنا!`,
    },
    Cancelled: {
      en: `Hi Nourhan, order ${FEATURED_TRACKING_ORDER.id} has been cancelled.`,
      ar: `أهلاً نورهان، تم إلغاء الطلب ${FEATURED_TRACKING_ORDER.id}.`,
    },
  };

  return (
    <div
      ref={stageRef}
      onMouseMove={handlePointerMove}
      onMouseLeave={handlePointerLeave}
      style={prefersReduced ? undefined : { perspective: 1300 }}
      className="relative md:pt-8 md:pb-6"
    >
      {/* Wasla-Blue Under-Stage Glow Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-4 sm:-inset-x-10 -top-4 -bottom-6 rounded-[36px] bg-[radial-gradient(ellipse_70%_55%_at_50%_40%,rgba(29,99,237,0.18),transparent_72%)]"
      />

      {/* Spatial Floating Foreground Layer 1 (Top Start — Desktop Only) */}
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, x: isRTL ? 20 : -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, delay: 0.2, ease: FAST_EASE }}
        className={`hidden lg:block absolute -top-2 ${
          isRTL ? 'lg:-right-8' : 'lg:-left-8'
        } z-20 w-60`}
      >
        <motion.div
          animate={prefersReduced ? undefined : { y: [0, -8, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          className="bg-white/95 backdrop-blur-md border border-[#E2E8F0] rounded-2xl p-3.5 shadow-[0_18px_40px_-15px_rgba(15,23,42,0.16)]"
        >
          <div className="flex items-center justify-between text-[11px] text-slate-600">
            <span className="font-semibold text-slate-800">
              WhatsApp · Instagram · TikTok
            </span>
            <MessageCircle className="w-3.5 h-3.5 text-[#1D63ED]" />
          </div>
          <p className="text-xs text-slate-700 mt-1.5 leading-relaxed">
            {isRTL
              ? <>«عايز 2 قهوة مختصة، سارة محمود <BidiText className="font-mono">010 0000 0099</BidiText>»</>
              : <>“2x Specialty Coffee, Sara Mahmoud <BidiText className="font-mono">010 0000 0099</BidiText>”</>}
          </p>
          <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
            <span className="text-[#1D63ED] font-semibold">
              {isRTL ? 'استخراج تلقائي للمراجعة' : 'Parsed into editable draft'}
            </span>
            <Sparkles className="w-3.5 h-3.5 text-[#1D63ED]" />
          </div>
        </motion.div>
      </motion.div>

      {/* Spatial Floating Foreground Layer 2 (Bottom End — Desktop Only) */}
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, x: isRTL ? -20 : 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, delay: 0.3, ease: FAST_EASE }}
        className={`hidden lg:block absolute -bottom-2 ${
          isRTL ? 'lg:-left-8' : 'lg:-right-8'
        } z-20 w-60`}
      >
        <motion.div
          animate={prefersReduced ? undefined : { y: [0, 8, 0] }}
          transition={{ duration: 5.4, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
          className="bg-slate-900 text-white border border-slate-800 rounded-2xl p-3.5 shadow-[0_22px_45px_-16px_rgba(15,23,42,0.42)]"
        >
          <div className="flex items-center justify-between text-[11px] text-slate-300">
            <span>{isRTL ? 'تحديث المخزون التلقائي' : 'Auto Stock Deduction'}</span>
            <PackageCheck className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <p className="text-xs font-semibold text-white truncate">
              {isRTL ? 'قهوة مختصة · ' : 'Ceramic Carafe · '}
              <BidiText className="font-mono">{FEATURED_TRACKING_ORDER.id}</BidiText>
            </p>
            <BidiText className="font-mono text-xs font-semibold text-emerald-400 tabular-nums shrink-0">
              {isRTL ? '-2 قطعة' : '-2 units'}
            </BidiText>
          </div>
          <p className="text-[11px] text-slate-300 mt-1">
            {isRTL
              ? 'يُخصم تلقائياً عند تأكيد الطلب'
              : 'Reserved automatically on confirmation'}
          </p>
        </motion.div>
      </motion.div>

      {/* Container Scroll 3D Browser-Framed Dashboard Preview */}
      <motion.div
        style={
          prefersReduced
            ? undefined
            : {
                rotateX: scrollRotateX,
                rotateY: isDesktop ? tiltRotateY : 0,
                scale: scrollScale,
                y: scrollTranslateY,
                transformStyle: 'preserve-3d',
              }
        }
        initial={prefersReduced ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.52, delay: 0.1, ease: FAST_EASE }}
        className="relative z-10 max-w-4xl mx-auto bg-white border border-[#CBD5E1]/90 rounded-2xl shadow-[0_32px_80px_-28px_rgba(15,23,42,0.24)] overflow-hidden will-change-transform"
      >
        {/* Browser Chrome & Interactive View Tabs */}
        <div className="px-4 sm:px-5 py-3 border-b border-[#E2E8F0] bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
              <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#1D63ED]/75" />
            </div>
            <WaslaLogo size="sm" />
            <span className="text-xs font-medium text-slate-600 hidden sm:inline-flex items-center gap-1.5">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              {isRTL ? 'معاينة مساحة العمل' : 'Workspace Preview'}
            </span>
          </div>

          <div
            role="tablist"
            aria-label={isRTL ? 'معاينة مساحة العمل' : 'Workspace preview views'}
            className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl max-w-full overflow-x-auto"
          >
            {(
              [
                {
                  id: 'dashboard',
                  label: isRTL ? 'لوحة التحكم' : 'Dashboard',
                },
                {
                  id: 'tracking',
                  label: isRTL ? 'تتبع الطلب' : 'Order Tracking',
                },
                {
                  id: 'ai-extract',
                  label: isRTL ? 'الاستخراج الذكي' : 'AI Extract',
                },
              ] as const
            ).map((tab) => {
              const isSelected = previewTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={isSelected}
                  type="button"
                  onClick={() => setPreviewTab(tab.id)}
                  className={`relative px-2.5 sm:px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'text-slate-900'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="hero-preview-active-tab"
                      transition={{ duration: 0.2, ease: FAST_EASE }}
                      className="absolute inset-0 bg-white rounded-lg shadow-xs border border-slate-200/70"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Workspace Preview Body */}
        <div className="p-4 sm:p-6 min-h-[360px] flex flex-col justify-between bg-white">
          <AnimatePresence mode="wait">
            {previewTab === 'dashboard' && (
              <motion.div
                key="preview-dashboard"
                initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: FAST_EASE }}
                className="space-y-4"
              >
                {/* 4 Real Demo KPI Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    {
                      label: isRTL ? 'إجمالي المبيعات' : 'Total Sales',
                      val: formatEGP(HERO_METRICS.totalRevenue, lang),
                      highlight: true,
                    },
                    {
                      label: isRTL ? 'إجمالي الطلبات' : 'Total Orders',
                      val: String(HERO_METRICS.totalOrders),
                      highlight: false,
                    },
                    {
                      label: statusLabel('Pending'),
                      val: String(HERO_METRICS.pendingCount),
                      highlight: false,
                    },
                    {
                      label: statusLabel('Delivered'),
                      val: String(HERO_METRICS.deliveredCount),
                      highlight: false,
                    },
                  ].map((kpi) => (
                    <div
                      key={kpi.label}
                      className={`p-3 rounded-xl border ${
                        kpi.highlight
                          ? 'bg-[#1D63ED] border-[#1D63ED] text-white'
                          : 'bg-[#F8FAFC] border-[#E2E8F0] text-slate-900'
                      }`}
                    >
                      <p
                        className={`text-[11px] font-medium ${
                          kpi.highlight ? 'text-white/90' : 'text-slate-600'
                        }`}
                      >
                        {kpi.label}
                      </p>
                      <p className="font-display text-base sm:text-lg font-bold mt-1 tabular-nums">
                        <BidiText>{kpi.val}</BidiText>
                      </p>
                    </div>
                  ))}
                </div>

                {/* Mini Revenue Trajectory */}
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]/65 px-4 py-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-medium text-slate-600">
                      {isRTL ? 'اتجاه المبيعات (ج.م)' : 'Revenue Trajectory (EGP)'}
                    </p>
                    <p className="text-xs font-semibold text-slate-900 mt-0.5 inline-flex items-center gap-1.5">
                      <TrendingUp className="w-3.5 h-3.5 text-[#1D63ED]" />
                      <span>
                        {isRTL
                          ? 'محسوب تلقائياً من الطلبات الفعلية'
                          : 'Calculated directly from saved orders'}
                      </span>
                    </p>
                  </div>
                  <svg
                    viewBox="0 0 320 52"
                    className="w-32 sm:w-52 h-11 shrink-0 overflow-visible"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient id="heroMiniArea" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#1D63ED" stopOpacity="0.22" />
                        <stop offset="100%" stopColor="#1D63ED" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path
                      d={`M ${MINI_CHART_POINTS.map((p) => `${p.x} ${p.y}`).join(' L ')} L 312 52 L 0 52 Z`}
                      fill="url(#heroMiniArea)"
                    />
                    <motion.path
                      d={`M ${MINI_CHART_POINTS.map((p) => `${p.x} ${p.y}`).join(' L ')}`}
                      fill="none"
                      stroke="#1D63ED"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={prefersReduced ? false : { pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.9, delay: 0.2, ease: FAST_EASE }}
                    />
                    <motion.circle
                      cx="312"
                      cy="10"
                      r="3.5"
                      fill="#1D63ED"
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                      animate={prefersReduced ? undefined : { scale: [1, 1.35, 1] }}
                      transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                    />
                  </svg>
                </div>

                {/* Recent Orders Table */}
                <div className="border border-[#E2E8F0] rounded-xl overflow-hidden">
                  <div className="px-4 py-2.5 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-700">
                      {isRTL ? 'أحدث الطلبات' : 'Recent Orders'}
                    </span>
                    <span className="text-[11px] font-mono text-slate-600">
                      {isRTL ? 'القاهرة · الإسكندرية · الجيزة' : 'Cairo · Alexandria · Giza'}
                    </span>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {PREVIEW_ORDERS.map((row) => {
                      const itemsCount = row.items.reduce((s, item) => s + item.quantity, 0);
                      return (
                        <div
                          key={row.id}
                          className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs hover:bg-slate-50/70 transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <BidiText className="font-mono font-semibold text-[#1D63ED] shrink-0">
                              {row.id}
                            </BidiText>
                            <div className="min-w-0">
                              <p className="font-medium text-slate-900 truncate">
                                {row.customerName}
                              </p>
                              <p className="text-[11px] text-slate-600">
                                {localizeCity(row.city, lang)} · {formatItemCount(itemsCount, lang)}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            <BidiText className="font-mono font-semibold text-slate-900 tabular-nums hidden sm:inline">
                              {formatEGP(row.total, lang)}
                            </BidiText>
                            <OrderStatusBadge status={row.status} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}

            {previewTab === 'tracking' && (
              <motion.div
                key="preview-tracking"
                initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: FAST_EASE }}
                className="space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      <BidiText className="font-mono">{FEATURED_TRACKING_ORDER.id}</BidiText> ·{' '}
                      {FEATURED_TRACKING_ORDER.customerName}
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5 tabular-nums">
                      <BidiText className="font-mono">{FEATURED_TRACKING_ORDER.customerPhone}</BidiText> ·{' '}
                      {localizeCity(FEATURED_TRACKING_ORDER.city, lang)}
                    </p>
                  </div>
                  <OrderStatusBadge status={previewStatus} />
                </div>

                <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">
                      {isRTL
                        ? 'اضغط لتجربة تحديث حالة الطلب:'
                        : 'Click any stage to preview status sync:'}
                    </span>
                    <BidiText className="font-mono text-slate-600 tabular-nums">
                      {previewStepIndex + 1} / {TIMELINE_STEPS.length}
                    </BidiText>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {TIMELINE_STEPS.map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setPreviewStatus(st)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          previewStatus === st
                            ? 'bg-[#1D63ED] text-white'
                            : 'bg-white border border-[#E2E8F0] text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        {statusLabel(st)}
                      </button>
                    ))}
                  </div>

                  <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                    <motion.div
                      animate={{
                        scaleX: (previewStepIndex + 1) / TIMELINE_STEPS.length,
                      }}
                      transition={{ duration: 0.25, ease: FAST_EASE }}
                      style={{ transformOrigin: isRTL ? 'right' : 'left' }}
                      className="h-full w-full bg-[#1D63ED] will-change-transform"
                    />
                  </div>
                </div>

                <div className="p-3.5 rounded-xl border border-[#E2E8F0] space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-800">
                      {isRTL ? 'قالب رسالة واتساب الجاهز' : 'Ready WhatsApp Message Template'}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </span>
                  </div>
                  <p className="text-slate-700 leading-relaxed bg-[#F8FAFC] p-2.5 rounded-lg border border-slate-100">
                    {isRTL
                      ? whatsappPreviewByStatus[previewStatus].ar
                      : whatsappPreviewByStatus[previewStatus].en}
                  </p>
                </div>
              </motion.div>
            )}

            {previewTab === 'ai-extract' && (
              <motion.div
                key="preview-ai"
                initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: FAST_EASE }}
                className="space-y-4"
              >
                <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-slate-600">
                      {isRTL ? 'رسالة العميل المنسوخة' : 'Pasted Customer DM'}
                    </span>
                    <div className="inline-flex items-center gap-1 p-0.5 bg-white border border-[#E2E8F0] rounded-lg">
                      <button
                        type="button"
                        onClick={() => setAiSampleLang('ar')}
                        className={`px-2 py-0.5 text-[11px] font-semibold rounded-md cursor-pointer ${
                          aiSampleLang === 'ar'
                            ? 'bg-[#1D63ED] text-white'
                            : 'text-slate-600'
                        }`}
                      >
                        عربي
                      </button>
                      <button
                        type="button"
                        onClick={() => setAiSampleLang('en')}
                        className={`px-2 py-0.5 text-[11px] font-semibold rounded-md cursor-pointer ${
                          aiSampleLang === 'en'
                            ? 'bg-[#1D63ED] text-white'
                            : 'text-slate-600'
                        }`}
                      >
                        EN
                      </button>
                    </div>
                  </div>

                  <p
                    dir={aiSampleLang === 'ar' ? 'rtl' : 'ltr'}
                    className="text-xs text-slate-700 leading-relaxed"
                  >
                    {aiSampleLang === 'ar'
                      ? <>«السلام عليكم، عايز أطلب 2 قطعة قهوة مختصة، الاسم سارة محمود، موبايل <BidiText className="font-mono">010 0000 0099</BidiText>، التوصيل القاهرة مدينة نصر»</>
                      : <>“Hi! Can I order 2x Specialty Coffee? Karim El-Masry, <BidiText className="font-mono">+20 10 0000 0088</BidiText>, Alexandria - Smouha.”</>}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="p-2.5 rounded-lg border border-[#E2E8F0]">
                    <p className="text-[11px] text-slate-600">
                      {isRTL ? 'اسم العميل' : 'Customer Name'}
                    </p>
                    <p className="font-semibold text-slate-900 mt-0.5">
                      {aiSampleLang === 'ar' ? 'سارة محمود' : 'Karim El-Masry'}
                    </p>
                  </div>
                  <div className="p-2.5 rounded-lg border border-[#E2E8F0]">
                    <p className="text-[11px] text-slate-600">
                      {isRTL ? 'رقم الموبايل' : 'Phone Number'}
                    </p>
                    <p className="font-mono font-semibold text-slate-900 mt-0.5 tabular-nums">
                      <BidiText>
                        {aiSampleLang === 'ar' ? '010 0000 0099' : '+20 10 0000 0088'}
                      </BidiText>
                    </p>
                  </div>
                  <div className="p-2.5 rounded-lg border border-[#E2E8F0]">
                    <p className="text-[11px] text-slate-600">
                      {isRTL ? 'المنتج والكمية' : 'Product & Qty'}
                    </p>
                    <p className="font-semibold text-slate-900 mt-0.5">
                      {aiSampleLang === 'ar'
                        ? isRTL
                          ? 'قهوة مختصة · الكمية: 2'
                          : 'قهوة مختصة · Qty 2'
                        : isRTL
                          ? 'Specialty Coffee · الكمية: 2'
                          : 'Specialty Coffee · Qty 2'}
                    </p>
                  </div>
                  <div className="p-2.5 rounded-lg border border-[#E2E8F0]">
                    <p className="text-[11px] text-slate-600">
                      {isRTL ? 'العنوان' : 'Delivery Address'}
                    </p>
                    <p className="font-semibold text-slate-900 mt-0.5">
                      {aiSampleLang === 'ar'
                        ? 'القاهرة، مدينة نصر'
                        : 'Alexandria, Smouha'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1">
                  <span className="inline-flex items-center gap-1.5 text-[#1D63ED] font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>
                      {isRTL
                        ? 'نموذج قابل للتعديل — يُحفظ بعد تأكيدك'
                        : 'Editable form — saved only after confirmation'}
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-amber-800 font-medium">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>
                      {isRTL ? 'فحص الحقول الناقصة' : 'Missing-field check'}
                    </span>
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Preview Footer Strip */}
          <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span>
              {isRTL
                ? 'معاينة فعلية من داخل مساحة عمل وصلة (ج.م)'
                : 'Actual Wasla workspace interface · EN & AR · EGP'}
            </span>
            <Button
              variant="ghost"
              size="xs"
              onClick={() => onEnterWorkspace('dashboard')}
              trailingIcon={<CornerArrow className="w-3.5 h-3.5 text-[#1D63ED]" />}
              className="!text-[#1D63ED] hover:!bg-blue-50"
            >
              {isRTL ? 'افتح العرض التفاعلي' : 'Open live demo'}
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
