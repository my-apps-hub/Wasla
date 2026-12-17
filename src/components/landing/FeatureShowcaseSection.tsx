import React, { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Layers,
  MessageCircle,
  Package,
  Sparkles,
  Truck,
  Users,
  Video,
  AlertTriangle,
} from 'lucide-react';
import { AuthUser, ScreenRoute } from '../../types';
import { DEMO_ORDERS, PRODUCT_IMAGES, computeStoreMetrics } from '../../data/demoData';
import { localizeCity, useLanguage } from '../../i18n/LanguageContext';
import { BidiText, CurrencyText, FAST_EASE, OrderStatusBadge } from '../ui/SharedUI';
import { Button } from '../ui/Button';
import {
  BorderBeam,
  KineticTextReveal,
  NumberTicker,
  SpatialReveal,
} from './MotionPrimitives';

const LANDING_DEMO_METRICS = computeStoreMetrics(DEMO_ORDERS);
const GALLERY_FRAGMENTS = DEMO_ORDERS.slice(0, 4);

export function FeatureShowcaseSection({
  isRTL,
  authenticatedUser,
  onOpenSignup,
  onOpenLogin,
  onResumeDashboard,
  onEnterWorkspace,
}: {
  isRTL: boolean;
  authenticatedUser?: AuthUser | null;
  onOpenSignup: () => void;
  onOpenLogin: () => void;
  onResumeDashboard?: () => void;
  onEnterWorkspace: (targetScreen: ScreenRoute) => void;
}) {
  const { lang, statusLabel } = useLanguage();
  const prefersReduced = useReducedMotion();
  const timelineRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: timelineProgress } = useScroll({
    target: timelineRef,
    offset: ['start 75%', 'end 60%'],
  });
  const timelineScaleY = useTransform(timelineProgress, [0, 1], [0.08, 1]);
  const [activeCardIdx, setActiveCardIdx] = useState(0);

  const DirectionalArrow = isRTL ? ArrowLeft : ArrowRight;
  const PrevIcon = isRTL ? ChevronRight : ChevronLeft;
  const NextIcon = isRTL ? ChevronLeft : ChevronRight;

  const timelineSteps = isRTL
    ? [
        {
          num: '01',
          title: 'وصول الطلب من أي منصة',
          desc: 'تصل رسالة العميل عبر واتساب أو إنستغرام أو فيسبوك أو تيك توك. الصقها في أداة الاستخراج الذكي أو أنشئ الطلب يدوياً خلال ثوانٍ.',
          caption: 'استخراج الحقول بالذكاء الاصطناعي مع مراجعتك الكاملة',
          icon: MessageCircle,
        },
        {
          num: '02',
          title: 'التأكيد وتنظيم المخزون',
          desc: 'راجع بيانات العميل والعنوان، احجز الكمية من المخزون تلقائياً عند التأكيد، وأرسل رسالة تأكيد جاهزة عبر واتساب بضغطة زر.',
          caption: 'خصم المخزون تلقائياً عند تأكيد الطلب',
          icon: ClipboardList,
        },
        {
          num: '03',
          title: 'الشحن ومتابعة المبيعات',
          desc: 'حدّث حالة الطلب من التجهيز إلى الشحن والتسليم، وتابع صافي المبيعات بالجنيه المصري والمنتجات الأكثر مبيعاً لحظة بلحظة.',
          caption: 'سجل زمني موثق وحسابات مبيعات دقيقة',
          icon: Truck,
        },
      ]
    : [
        {
          num: '01',
          title: 'Order arrives from social chats',
          desc: 'Receive a buyer message on WhatsApp, Instagram, Facebook, or TikTok. Paste it into AI Order Extraction or log it manually in seconds.',
          caption: 'AI parses Arabic & English chats into an editable draft',
          icon: MessageCircle,
        },
        {
          num: '02',
          title: 'Confirm and organize stock',
          desc: 'Verify phone number and shipping address, automatically reserve catalog stock on confirmation, and send a ready WhatsApp confirmation.',
          caption: 'Automatic inventory deduction & low-stock safeguards',
          icon: ClipboardList,
        },
        {
          num: '03',
          title: 'Ship and track live revenue',
          desc: 'Move every order from Processing to Shipped and Delivered while your dashboard tracks true EGP totals and best-selling SKUs.',
          caption: 'Chronological audit trail & zero-guesswork analytics',
          icon: Truck,
        },
      ];

  // Strictly existing Wasla copy (tightened cleanly — zero invented quotes, people, or claims)
  const whyWaslaCards = isRTL
    ? [
        {
          code: 'W',
          badge: 'تنظيم مركزي',
          title: 'كل شيء منظم في مكان واحد',
          quote:
            'الطلبات والعملاء والمنتجات والتقارير داخل مساحة عمل مركزية واحدة مخصصة لمتجرك بدون تشتت بين المحادثات والملفات.',
          foot: 'إدارة المتجر بالكامل',
        },
        {
          code: 'AI',
          badge: 'الاستخراج الذكي',
          title: 'إدخال يدوي أقل يومياً',
          quote:
            'الصق رسالة العميل في وصلة ليستخرج الذكاء الاصطناعي الاسم والهاتف والمنتج والعنوان في نموذج قابل للتعديل، ولا يُحفظ إلا بعد تأكيدك.',
          foot: 'ذكاء اصطناعي تحت إشرافك',
        },
        {
          code: 'WA',
          badge: 'تواصل واتساب',
          title: 'إدارة أسهل للعملاء والمتابعة',
          quote:
            'احفظ سجل طلبات كل عميل وعنوانه، وأرسل رسائل تأكيد وتحديث شحن جاهزة عبر واتساب مباشرة بدون إعادة كتابة.',
          foot: 'قاعدة عملاء وتواصل سريع',
        },
        {
          code: 'LOG',
          badge: 'متابعة دقيقة',
          title: 'تتبع أوضح لحالة كل طلب',
          quote:
            'سجل زمني واضح لكل طلب من الانتظار والتأكيد والتجهيز وحتى الشحن والتسليم أو الإلغاء مع تصدير CSV.',
          foot: 'دورة طلب كاملة',
        },
        {
          code: 'INV',
          badge: 'حماية المخزون',
          title: 'مخزون متزامن مع الطلبات',
          quote:
            'خصم تلقائي من كمية المنتج عند التأكيد مع تنبيهات انخفاض المخزون ومنع تسجيل طلبات على المنتجات النافدة.',
          foot: 'تنبيهات فورية',
        },
        {
          code: 'EG',
          badge: 'وضوح مالي',
          title: 'رؤية مالية حقيقية بدون تخمين',
          quote:
            'جميع الأرقام والإيرادات تُحسب تلقائياً من الطلبات الفعلية المسجلة في متجرك بالجنيه المصري مع استبعاد الطلبات الملغاة.',
          foot: 'تحليلات بالجنيه المصري',
        },
      ]
    : [
        {
          code: 'W',
          badge: 'Central Workspace',
          title: 'Everything organized in one place',
          quote:
            'Orders, customer profiles, product stock, and sales reports live inside a single focused workspace instead of scattered chat screenshots.',
          foot: 'Unified store operations',
        },
        {
          code: 'AI',
          badge: 'AI Assisted',
          title: 'Less repetitive manual data entry',
          quote:
            'Paste any Arabic or English DM into AI Order Extraction to populate an editable review form—and nothing is saved until you explicitly confirm.',
          foot: 'Human-verified extraction',
        },
        {
          code: 'WA',
          badge: 'WhatsApp Follow-Up',
          title: 'Easier customer management',
          quote:
            'Keep returning buyer histories, phone numbers, and shipping addresses handy alongside ready-to-send WhatsApp confirmation and shipping templates.',
          foot: 'Customer directory & templates',
        },
        {
          code: 'LOG',
          badge: 'Order Lifecycle',
          title: 'Clearer order tracking end to end',
          quote:
            'Follow every order across Pending, Confirmed, Processing, Shipped, Delivered, or Cancelled with a chronological timeline and CSV export.',
          foot: 'Full audit trail',
        },
        {
          code: 'INV',
          badge: 'Stock Guardrails',
          title: 'Inventory synced with confirmed orders',
          quote:
            'Product quantities reserve automatically on confirmation with low-stock alerts and out-of-stock safeguards so unavailable SKUs never oversell.',
          foot: 'Real-time SKU tracking',
        },
        {
          code: 'EG',
          badge: 'True EGP Totals',
          title: 'Reliable insights from real store data',
          quote:
            'Revenue, delivery fees, cancelled order counts, and best-selling items are calculated directly from stored EGP orders—never guesswork.',
          foot: 'Calculated EGP analytics',
        },
      ];

  const activeCard = whyWaslaCards[activeCardIdx];

  return (
    <>
      {/* Section 4: Core Features (#features) — Magic UI 6-Cell Bento Grid */}
      <section
        id="features"
        className="py-20 sm:py-24 bg-[#F8FAFC] border-b border-[#E2E8F0] scroll-mt-16"
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <SpatialReveal className="max-w-2xl mb-12">
            <p className="text-xs font-semibold tracking-wide text-[#1D63ED]">
              {isRTL ? 'المميزات الأساسية' : 'Core Features'}
            </p>
            <KineticTextReveal
              as="h2"
              onScroll
              text={
                isRTL
                  ? 'أدوات عملية لإدارة متجرك بالكامل.'
                  : 'Built around the workflows online sellers use every day.'
              }
              className="font-display text-2xl sm:text-4xl font-bold text-slate-900 tracking-tight mt-2 text-balance"
            />
          </SpatialReveal>

          <div className="grid grid-cols-1 md:grid-cols-6 gap-5">
            {/* Bento Cell 1 (Featured + BorderBeam): AI Message Extraction */}
            <SpatialReveal delay={0.03} className="md:col-span-4 flex">
              <BorderBeam className="w-full" innerClassName="bg-slate-900 text-white p-6 sm:p-7 flex flex-col justify-between">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-2.5 max-w-lg">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-300">
                      <Sparkles className="w-4 h-4" />
                      <span>
                        {isRTL ? 'الاستخراج الذكي من الرسائل' : 'AI Message Extraction'}
                      </span>
                    </span>
                    <h3 className="font-display text-xl sm:text-2xl font-bold leading-snug">
                      {isRTL
                        ? 'حوّل رسائل العملاء إلى طلبات جاهزة للمراجعة'
                        : 'Turn pasted DMs into verified order drafts'}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {isRTL
                        ? 'يستخرج الاسم والموبايل والمنتج والعنوان تلقائياً وينبهك لأي حقل ناقص قبل الحفظ.'
                        : 'Parses customer name, phone, SKU, and address from Arabic or English chats and highlights missing fields before saving.'}
                    </p>
                  </div>
                </div>

                {/* UI Fragment */}
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700/80 space-y-1.5">
                    <p className="text-[11px] font-semibold text-slate-400">
                      {isRTL ? 'النص الملصوق' : 'Pasted Message'}
                    </p>
                    <p className="text-slate-200 leading-relaxed">
                      {isRTL
                        ? '«عايز 2 قهوة مختصة، سارة محمود، مدينة نصر»'
                        : '“2x Specialty Coffee, Sara Mahmoud, Nasr City”'}
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-800/80 border border-blue-500/35 space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-blue-300 font-semibold">
                        {isRTL ? 'الحقول المستخرجة' : 'Parsed Draft'}
                      </span>
                      <span className="inline-flex items-center gap-1 text-amber-300">
                        <AlertTriangle className="w-3 h-3" />
                        <span>{isRTL ? 'جاهز للتأكيد' : 'Review check'}</span>
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-slate-100 font-medium">
                      <span>{isRTL ? 'سارة محمود' : 'Sara Mahmoud'}</span>
                      <BidiText className="font-mono text-emerald-300">Qty 2</BidiText>
                    </div>
                  </div>
                </div>
              </BorderBeam>
            </SpatialReveal>

            {/* Bento Cell 2: Order Tracking */}
            <SpatialReveal delay={0.06} className="md:col-span-2 flex">
              <div className="w-full bg-white border border-[#E2E8F0] rounded-2xl p-6 flex flex-col justify-between hover:border-slate-300 transition-colors">
                <div>
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#1D63ED] flex items-center justify-center">
                      <Layers className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-medium text-slate-600">
                      {isRTL ? 'تصدير CSV' : 'CSV Export'}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-slate-900 mt-4">
                    {isRTL ? 'تتبع حالة الطلبات' : 'Order Tracking'}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                    {isRTL
                      ? 'تابع كل طلب من الانتظار وحتى التسليم أو الإلغاء بسجل زمني موثق.'
                      : 'Track every order across full lifecycle stages with chronological history.'}
                  </p>
                </div>

                {/* UI Fragment */}
                <div className="mt-5 pt-4 border-t border-slate-100 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <BidiText className="font-mono font-semibold text-[#1D63ED]">
                      {DEMO_ORDERS[0].id}
                    </BidiText>
                    <OrderStatusBadge status={DEMO_ORDERS[0].status} />
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <BidiText className="font-mono font-semibold text-slate-700">
                      {DEMO_ORDERS[3].id}
                    </BidiText>
                    <OrderStatusBadge status={DEMO_ORDERS[3].status} />
                  </div>
                </div>
              </div>
            </SpatialReveal>

            {/* Bento Cell 3: Customers & WhatsApp */}
            <SpatialReveal delay={0.09} className="md:col-span-2 flex">
              <div className="w-full bg-white border border-[#E2E8F0] rounded-2xl p-6 flex flex-col justify-between hover:border-slate-300 transition-colors">
                <div>
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#1D63ED] flex items-center justify-center">
                      <Users className="w-5 h-5" />
                    </div>
                    <MessageCircle className="w-4 h-4 text-emerald-600" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-slate-900 mt-4">
                    {isRTL ? 'العملاء والواتساب' : 'Customers & WhatsApp'}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                    {isRTL
                      ? 'تمييز العملاء المتكررين وحفظ عناوينهم مع قوالب واتساب جاهزة.'
                      : 'Spot returning buyers, store addresses, and launch WhatsApp templates fast.'}
                  </p>
                </div>

                {/* UI Fragment */}
                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 truncate">
                      {DEMO_ORDERS[2].customerName}
                    </p>
                    <p className="text-[11px] text-slate-600">
                      {localizeCity(DEMO_ORDERS[2].city, lang)}
                    </p>
                  </div>
                  <span className="px-2 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-semibold shrink-0">
                    {isRTL ? 'عميل متكرر' : 'Returning'}
                  </span>
                </div>
              </div>
            </SpatialReveal>

            {/* Bento Cell 4: Inventory Safeguards */}
            <SpatialReveal delay={0.12} className="md:col-span-2 flex">
              <div className="w-full bg-white border border-[#E2E8F0] rounded-2xl p-6 flex flex-col justify-between hover:border-slate-300 transition-colors">
                <div>
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#1D63ED] flex items-center justify-center">
                      <Package className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md">
                      {isRTL ? 'تنبيه مخزون' : 'Low-stock guard'}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-slate-900 mt-4">
                    {isRTL ? 'المنتجات والمخزون' : 'Inventory Control'}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                    {isRTL
                      ? 'خصم تلقائي للمخزون عند التأكيد ومنع بيع المنتجات النافدة.'
                      : 'Stock deducts on confirmation and blocks out-of-stock orders.'}
                  </p>
                </div>

                {/* UI Fragment */}
                <div className="mt-5 pt-4 border-t border-slate-100 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-slate-800 truncate">
                      {DEMO_ORDERS[0].items[0].title}
                    </span>
                    <BidiText className="font-mono font-semibold text-emerald-700 shrink-0">
                      14 left
                    </BidiText>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full w-3/4 rounded-full bg-[#1D63ED]" />
                  </div>
                </div>
              </div>
            </SpatialReveal>

            {/* Bento Cell 5: Analytics with Magic UI NumberTicker */}
            <SpatialReveal delay={0.15} className="md:col-span-2 flex">
              <div className="w-full bg-white border border-[#E2E8F0] rounded-2xl p-6 flex flex-col justify-between hover:border-slate-300 transition-colors">
                <div>
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#1D63ED] flex items-center justify-center">
                      <BarChart3 className="w-5 h-5" />
                    </div>
                    <span className="font-mono text-[11px] font-semibold text-slate-600">
                      EGP · 7D · 30D
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-slate-900 mt-4">
                    {isRTL ? 'تحليلات المبيعات' : 'Sales Analytics'}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                    {isRTL
                      ? 'إجمالي المبيعات والطلبات وتفاصيل المدن محسوبة من طلباتك.'
                      : 'Revenue, order counts, and city demand computed from stored orders.'}
                  </p>
                </div>

                {/* UI Fragment with Real Demo NumberTicker */}
                <div className="mt-5 pt-4 border-t border-slate-100 flex items-baseline justify-between gap-2">
                  <div>
                    <p className="text-[11px] text-slate-500">
                      {isRTL ? 'مبيعات نموذجية' : 'Sample Revenue'}
                    </p>
                    <p className="font-display text-xl font-bold text-[#1D63ED]">
                      <NumberTicker
                        value={LANDING_DEMO_METRICS.totalRevenue}
                        prefix={isRTL ? 'ج.م ' : 'EGP '}
                      />
                    </p>
                  </div>
                  <div className="text-end">
                    <p className="text-[11px] text-slate-500">
                      {isRTL ? 'الطلبات' : 'Orders'}
                    </p>
                    <p className="font-display text-xl font-bold text-slate-900">
                      <NumberTicker value={LANDING_DEMO_METRICS.totalOrders} />
                    </p>
                  </div>
                </div>
              </div>
            </SpatialReveal>

            {/* Bento Cell 6 (Full Width): Live Shop */}
            <SpatialReveal delay={0.18} className="md:col-span-6 flex">
              <div className="w-full bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6 hover:border-slate-300 transition-colors">
                <div className="space-y-2 max-w-xl">
                  <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#1D63ED]">
                    <Video className="w-4 h-4" />
                    <span>{isRTL ? 'المتجر المباشر (محاكاة)' : 'Live Shop Workspace'}</span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-slate-900">
                    {isRTL
                      ? 'تابع مبيعات المنتجات وحوّل تعليقات البث إلى طلبات'
                      : 'Track catalog performance and convert stream comments into orders'}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {isRTL
                      ? 'اعرض المنتجات المثبتة، راقب الوحدات المباعة الحقيقية، وحوّل تعليقات المشترين مباشرة إلى مسودة طلب.'
                      : 'Pin featured SKUs, monitor active units sold excluding cancellations, and convert buyer comments into order drafts in one click.'}
                  </p>
                </div>

                {/* Live Shop Mini UI Fragment */}
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] shrink-0">
                  <img
                    src={PRODUCT_IMAGES.carafe}
                    alt="Matte Ceramic Pour-Over Set"
                    className="w-12 h-12 rounded-xl object-cover border border-[#E2E8F0] shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900">
                      Matte Ceramic Pour-Over Set
                    </p>
                    <p className="text-[11px] text-slate-600 mt-0.5 flex items-center gap-2">
                      <CurrencyText amount={240} className="font-mono font-semibold text-[#1D63ED]" />
                      <span>·</span>
                      <BidiText className="font-mono">
                        {isRTL
                          ? `${LANDING_DEMO_METRICS.totalUnitsSold} وحدة مباعة`
                          : `${LANDING_DEMO_METRICS.totalUnitsSold} units sold`}
                      </BidiText>
                    </p>
                  </div>
                </div>
              </div>
            </SpatialReveal>
          </div>
        </div>
      </section>

      {/* Section 5: How It Works (#how-it-works) — Vertical Timeline Pattern */}
      <section
        id="how-it-works"
        ref={timelineRef}
        className="py-20 sm:py-24 bg-white border-b border-[#E2E8F0] scroll-mt-16"
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Sticky Header Column (Mirrors cleanly left in EN, right in AR RTL) */}
            <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
              <SpatialReveal>
                <p className="text-xs font-semibold tracking-wide text-[#1D63ED]">
                  {isRTL ? 'كيف يعمل' : 'How It Works'}
                </p>
                <KineticTextReveal
                  as="h2"
                  onScroll
                  text={
                    isRTL
                      ? 'من رسالة عميل إلى طلب مسلّم في 3 خطوات.'
                      : 'From incoming message to delivered order in three clear steps.'
                  }
                  className="font-display text-2xl sm:text-4xl font-bold text-slate-900 tracking-tight mt-2 text-balance"
                />
                <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">
                  {isRTL
                    ? 'سير عمل واضح وسريع صُمم خصيصاً للتجار الذين يبيعون عبر رسائل السوشيال ميديا.'
                    : 'A calm daily flow built around how social sellers actually confirm, pack, and track orders.'}
                </p>
              </SpatialReveal>
            </div>

            {/* Vertical Progress Beam & 3 Timeline Steps */}
            <div className="lg:col-span-7 relative ps-12 sm:ps-14 space-y-6">
              {/* Background Rail */}
              <div
                aria-hidden="true"
                className="absolute start-[19px] top-4 bottom-4 w-[2px] bg-slate-200 rounded-full overflow-hidden"
              >
                {prefersReduced ? (
                  <div className="w-full h-full bg-[#1D63ED]" />
                ) : (
                  <motion.div
                    style={{ scaleY: timelineScaleY, transformOrigin: 'top' }}
                    className="w-full h-full bg-[#1D63ED] will-change-transform"
                  />
                )}
              </div>

              {timelineSteps.map((step, idx) => {
                const Icon = step.icon;
                return (
                  <SpatialReveal key={step.num} delay={idx * 0.06}>
                    <div className="relative bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-6 sm:p-7 hover:border-slate-300 transition-colors">
                      {/* Timeline Node Marker */}
                      <div className="absolute -start-[47px] sm:-start-[55px] top-6 w-10 h-10 rounded-full bg-white border-2 border-[#1D63ED] text-[#1D63ED] flex items-center justify-center shadow-xs font-mono text-xs font-bold">
                        <BidiText>{step.num}</BidiText>
                      </div>

                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-2">
                          <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900">
                            {step.title}
                          </h3>
                          <p className="text-sm text-slate-600 leading-relaxed">
                            {step.desc}
                          </p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-white border border-[#E2E8F0] text-[#1D63ED] flex items-center justify-center shrink-0">
                          <Icon className="w-5 h-5" />
                        </div>
                      </div>

                      <p className="mt-4 pt-3 border-t border-slate-200/80 text-xs font-semibold text-[#1D63ED] inline-flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>{step.caption}</span>
                      </p>
                    </div>
                  </SpatialReveal>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Section 6: Circular Interactive Showcase (#why-wasla) — Existing Wasla Copy Only */}
      <section
        id="why-wasla"
        className="py-20 sm:py-24 bg-[#F8FAFC] border-b border-[#E2E8F0] scroll-mt-16"
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-5 space-y-5">
              <SpatialReveal>
                <p className="text-xs font-semibold tracking-wide text-[#1D63ED]">
                  {isRTL ? 'لماذا وصلة؟' : 'Why Wasla?'}
                </p>
                <h2 className="font-display text-2xl sm:text-4xl font-bold text-slate-900 tracking-tight mt-2 text-balance">
                  {isRTL
                    ? 'مصممة لراحة التاجر اليومي، بدون تعقيد.'
                    : 'Practical benefits built for small online sellers.'}
                </h2>
                <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">
                  {isRTL
                    ? 'تصفح أهم المزايا العملية التي توفر وقتك وتقلل الأخطاء اليدوية في متابعة الطلبات والمخزون.'
                    : 'Explore how every part of Wasla removes manual copy-pasting and keeps store totals accurate.'}
                </p>
              </SpatialReveal>

              {/* Controls (Arrows flip properly in RTL) */}
              <div className="flex items-center gap-3 pt-1">
                <Button
                  variant="icon"
                  onClick={() =>
                    setActiveCardIdx(
                      (prev) => (prev - 1 + whyWaslaCards.length) % whyWaslaCards.length
                    )
                  }
                  aria-label={isRTL ? 'البطاقة السابقة' : 'Previous card'}
                  icon={<PrevIcon className="w-4 h-4" />}
                />
                <Button
                  variant="icon"
                  onClick={() =>
                    setActiveCardIdx((prev) => (prev + 1) % whyWaslaCards.length)
                  }
                  aria-label={isRTL ? 'البطاقة التالية' : 'Next card'}
                  icon={<NextIcon className="w-4 h-4" />}
                />
                <BidiText className="font-mono text-xs font-semibold text-slate-600 tabular-nums ms-1">
                  {`${activeCardIdx + 1} / ${whyWaslaCards.length}`}
                </BidiText>
              </div>
            </div>

            {/* Stacked Interactive Circular-Style Card */}
            <div className="lg:col-span-7 relative">
              {/* Background stacked depth cards */}
              <div
                aria-hidden="true"
                className="hidden sm:block absolute inset-0 translate-y-3 translate-x-2 rtl:-translate-x-2 rounded-3xl bg-blue-100/55 border border-blue-200/70"
              />
              <div className="relative bg-white border border-[#E2E8F0] rounded-3xl p-6 sm:p-8 shadow-sm min-h-[250px] flex flex-col justify-between">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${lang}-${activeCard.code}`}
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.24, ease: FAST_EASE }}
                    className="space-y-5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-2xl bg-[#1D63ED] text-white font-display font-bold text-sm flex items-center justify-center shrink-0">
                          {activeCard.code}
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-[#1D63ED]">
                            {activeCard.badge}
                          </p>
                          <h3 className="font-display text-lg font-bold text-slate-900">
                            {activeCard.title}
                          </h3>
                        </div>
                      </div>
                    </div>

                    <p className="text-base sm:text-lg text-slate-700 leading-relaxed">
                      {activeCard.quote}
                    </p>

                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                      <span className="font-semibold text-slate-800">{activeCard.foot}</span>
                      <div className="flex items-center gap-1.5">
                        {whyWaslaCards.map((c, idx) => (
                          <button
                            key={c.code}
                            type="button"
                            onClick={() => setActiveCardIdx(idx)}
                            aria-label={`View ${c.title}`}
                            className={`h-1.5 rounded-full transition-all cursor-pointer ${
                              idx === activeCardIdx
                                ? 'w-5 bg-[#1D63ED]'
                                : 'w-1.5 bg-slate-300 hover:bg-slate-400'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 7: Final Call To Action + Offset Gallery of Real Demo Order/Product Fragments */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-[1200px] mx-auto">
        <SpatialReveal>
          <div className="relative overflow-hidden bg-[#1D63ED] rounded-3xl px-6 py-12 sm:px-12 sm:py-16 text-white shadow-[0_28px_70px_-25px_rgba(29,99,237,0.45)]">
            {/* Calm Architectural Grid */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-15"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)',
                backgroundSize: '44px 44px',
              }}
            />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              <div className="lg:col-span-7 space-y-5 text-center lg:text-start">
                <KineticTextReveal
                  as="h2"
                  onScroll
                  text={
                    isRTL
                      ? 'هل أنت مستعد لجمع أعمالك في مكان واحد؟'
                      : 'Ready to Bring Your Business Together?'
                  }
                  className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-bold tracking-tight leading-tight text-balance"
                />
                <p className="text-base sm:text-lg text-blue-100 leading-relaxed max-w-xl mx-auto lg:mx-0">
                  {isRTL
                    ? 'ابدأ تنظيم طلباتك ومنتجاتك وعملائك مع وصلة اليوم.'
                    : 'Start organizing your orders, customers, and EGP inventory with Wasla today.'}
                </p>

                <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-3">
                  <Button
                    variant="magnetic"
                    size="lg"
                    magneticTone="white-on-blue"
                    slideArrowOnHover
                    onClick={onOpenSignup}
                    trailingIcon={<DirectionalArrow className="w-4 h-4" />}
                  >
                    {isRTL ? 'ابدأ الآن' : 'Get Started'}
                  </Button>

                  <Button
                    variant="secondary"
                    size="lg"
                    onClick={() =>
                      authenticatedUser && !authenticatedUser.isDemo && onResumeDashboard
                        ? onResumeDashboard()
                        : onEnterWorkspace('dashboard')
                    }
                    className="!bg-white/10 !border-white/30 !text-white hover:!bg-white/20"
                  >
                    {authenticatedUser && !authenticatedUser.isDemo && onResumeDashboard
                      ? isRTL
                        ? 'الذهاب إلى لوحة التحكم'
                        : 'Go to Dashboard'
                      : isRTL
                        ? 'جرّب العرض التفاعلي'
                        : 'Watch Demo'}
                  </Button>

                  {!authenticatedUser && (
                    <Button
                      variant="ghost"
                      size="lg"
                      onClick={onOpenLogin}
                      className="!text-white/90 hover:!bg-white/10"
                    >
                      {isRTL ? 'تسجيل الدخول' : 'Login'}
                    </Button>
                  )}
                </div>
              </div>

              {/* Offset Gallery of Real Demo Order & Product Fragments */}
              <div className="lg:col-span-5 grid grid-cols-2 gap-3 overflow-hidden">
                {GALLERY_FRAGMENTS.map((ord, idx) => {
                  const item = ord.items[0];
                  return (
                    <motion.div
                      key={ord.id}
                      initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.25 }}
                      transition={{ duration: 0.4, delay: idx * 0.06, ease: FAST_EASE }}
                      className={`rounded-2xl bg-white/95 text-slate-900 p-3 shadow-md space-y-2 ${
                        idx % 2 === 1 ? 'sm:translate-y-3' : ''
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {item?.image && (
                          <img
                            src={item.image}
                            alt={item.title}
                            className="w-9 h-9 rounded-lg object-cover border border-slate-200 shrink-0"
                          />
                        )}
                        <div className="min-w-0">
                          <BidiText className="font-mono text-[11px] font-bold text-[#1D63ED] block">
                            {ord.id}
                          </BidiText>
                          <p className="text-xs font-semibold text-slate-900 truncate">
                            {ord.customerName}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-1 text-[11px] pt-1 border-t border-slate-100">
                        <span className="text-slate-600 truncate">
                          {localizeCity(ord.city, lang)}
                        </span>
                        <CurrencyText
                          amount={ord.total}
                          className="font-mono font-bold text-slate-900 shrink-0"
                        />
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>
        </SpatialReveal>
      </section>
    </>
  );
}
