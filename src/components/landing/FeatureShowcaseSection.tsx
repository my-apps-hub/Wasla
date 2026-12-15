import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Layers,
  MessageCircle,
  Package,
  Search,
  Sparkles,
  Store,
  Users,
  AlertTriangle,
} from 'lucide-react';
import { AuthUser } from '../../types';
import { useLanguage } from '../../i18n/LanguageContext';
import { BidiText, FAST_EASE } from '../ui/SharedUI';
import { SpatialReveal } from './MotionPrimitives';

export function FeatureShowcaseSection({
  isRTL,
  authenticatedUser,
  onOpenSignup,
  onOpenLogin,
  onResumeDashboard,
}: {
  isRTL: boolean;
  authenticatedUser?: AuthUser | null;
  onOpenSignup: () => void;
  onOpenLogin: () => void;
  onResumeDashboard?: () => void;
}) {
  const { statusLabel } = useLanguage();
  const prefersReduced = useReducedMotion();
  const stepsRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: stepsProgress } = useScroll({
    target: stepsRef,
    offset: ['start 80%', 'end 55%'],
  });
  const stepsTrackScale = useTransform(stepsProgress, [0, 1], [0.15, 1]);

  const DirectionalArrow = isRTL ? ArrowLeft : ArrowRight;

  const howItWorksSteps = isRTL
    ? [
        {
          num: '01',
          title: 'رتّب بيانات متجرك ومنتجاتك',
          desc: 'أنشئ حساب متجرك في دقائق وأضف اسم المتجر ورقم التواصل وقائمة منتجاتك بالأسعار والكميات المتاحة.',
          icon: Store,
        },
        {
          num: '02',
          title: 'أدر الطلبات والعملاء والمخزون',
          desc: 'سجّل الطلبات يدوياً أو الصق رسالة العميل للاستخراج الذكي، راجع البيانات، حدّث حالة الطلب وتواصل عبر واتساب.',
          icon: ClipboardList,
        },
        {
          num: '03',
          title: 'راقب الأداء وطوّر مبيعاتك',
          desc: 'تابع إجمالي المبيعات، الطلبات المكتملة والملغاة، تنبيهات انخفاض المخزون، والمنتجات الأكثر مبيعاً من مكان واحد.',
          icon: BarChart3,
        },
      ]
    : [
        {
          num: '01',
          title: 'Organize your business information',
          desc: 'Set up your store profile with your shop name, contact number, and product catalog with unit prices and stock counts.',
          icon: Store,
        },
        {
          num: '02',
          title: 'Manage orders, customers, and products',
          desc: 'Create orders manually or paste a customer chat for AI extraction, verify the form, track fulfillment statuses, and message buyers on WhatsApp.',
          icon: ClipboardList,
        },
        {
          num: '03',
          title: 'Monitor your performance and grow',
          desc: 'Review stored order revenue, completion progress, low-stock alerts, and best-selling items from your dashboard and analytics.',
          icon: BarChart3,
        },
      ];

  const whyWaslaPoints = isRTL
    ? [
        {
          title: 'كل شيء منظم في مكان واحد',
          desc: 'الطلبات والعملاء والمنتجات والتقارير داخل مساحة عمل مركزية واحدة مخصصة لمتجرك.',
        },
        {
          title: 'إدخال يدوي أقل يومياً',
          desc: 'استخراج بيانات الطلب من رسائل العملاء وتعبئة بيانات العملاء المتكررين يوفر دقائق في كل طلب.',
        },
        {
          title: 'تتبع أوضح لحالة الطلبات',
          desc: 'سجل زمني واضح لكل طلب من الانتظار والتأكيد والتجهيز وحتى الشحن والتسليم.',
        },
        {
          title: 'إدارة أسهل للعملاء والمتابعة',
          desc: 'قاعدة عملاء تحفظ سجل طلباتهم مع رسائل جاهزة وفتح محادثة واتساب مباشرة.',
        },
        {
          title: 'رؤية مالية حقيقية بدون تخمين',
          desc: 'جميع الأرقام والإيرادات تُحسب تلقائياً من الطلبات الفعلية المسجلة في متجرك.',
        },
        {
          title: 'ذكاء اصطناعي تحت إشرافك الكامل',
          desc: 'الذكاء الاصطناعي يستخرج الحقول فقط ويعرضها في نموذج قابل للتعديل، ولا يُنشئ أي طلب إلا بعد تأكيدك.',
        },
      ]
    : [
        {
          title: 'Everything organized in one place',
          desc: 'Orders, customer profiles, product stock, and sales reports live inside a single focused workspace for your store.',
        },
        {
          title: 'Less repetitive manual data entry',
          desc: 'Paste customer DMs into the AI extractor or pick returning customers instead of retyping addresses every time.',
        },
        {
          title: 'Clearer order tracking from start to finish',
          desc: 'Follow every order across Pending, Confirmed, Processing, Shipped, Delivered, or Cancelled with a full timeline.',
        },
        {
          title: 'Easier customer management and follow-up',
          desc: 'Keep customer phone numbers, addresses, and order history handy alongside ready-made WhatsApp confirmation templates.',
        },
        {
          title: 'Reliable insights from real store data',
          desc: 'Revenue, cancelled totals, and best-selling items are calculated directly from your saved orders—never guesswork.',
        },
        {
          title: 'AI-assisted workflows you stay in control of',
          desc: 'AI parses customer messages into an editable review form and highlights missing details so nothing is assumed silently.',
        },
      ];

  return (
    <>
      {/* Section 4: Core Features (#features) — Spatial Asymmetric Bento */}
      <section
        id="features"
        className="py-20 sm:py-24 bg-white border-y border-[#E2E8F0] scroll-mt-16"
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <SpatialReveal className="max-w-2xl mb-12">
            <p className="text-xs font-semibold tracking-wide text-[#1D63ED]">
              {isRTL ? 'المميزات الأساسية' : 'Core Features'}
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-slate-900 tracking-tight mt-2 text-balance">
              {isRTL
                ? 'أدوات عملية لإدارة متجرك بالكامل.'
                : 'Built around the workflows online sellers use every day.'}
            </h2>
          </SpatialReveal>

          <div className="grid grid-cols-1 md:grid-cols-6 gap-5">
            {/* Feature 1: Dashboard & Analytics */}
            <SpatialReveal delay={0.03} className="md:col-span-3 flex">
              <motion.div
                whileHover={prefersReduced ? undefined : { y: -3 }}
                transition={{ duration: 0.2, ease: FAST_EASE }}
                className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-6 sm:p-7 flex flex-col justify-between hover:border-slate-300 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-white border border-[#E2E8F0] text-[#1D63ED] flex items-center justify-center">
                      <BarChart3 className="w-5 h-5" />
                    </div>
                    <span className="font-mono text-xs text-slate-600 tabular-nums">
                      7D · 30D · All
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-slate-900 mt-5">
                    {isRTL ? 'لوحة التحكم وتحليلات المبيعات' : 'Dashboard & Analytics'}
                  </h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    {isRTL
                      ? 'راقب إجمالي المبيعات، عدد الطلبات الجديدة والمعلقة والمكتملة، اتجاهات البيع حسب الفترة، والمنتجات الأكثر مبيعاً من بياناتك الحقيقية.'
                      : 'Monitor total sales, order counts, pending and completed statuses, sales trends over time, cancelled orders, and top-selling products calculated directly from stored orders.'}
                  </p>
                </div>

                {/* Mini Bar Sparkline Preview */}
                <div className="mt-6 pt-4 border-t border-slate-200/80 space-y-3">
                  <div className="flex items-end gap-1.5 h-10" aria-hidden="true">
                    {[38, 56, 48, 72, 65, 88, 100].map((heightPct, i) => (
                      <div
                        key={i}
                        className="flex-1 rounded-t bg-[#1D63ED]/15 overflow-hidden flex items-end"
                        style={{ height: '100%' }}
                      >
                        <motion.div
                          initial={prefersReduced ? false : { scaleY: 0.25 }}
                          whileInView={{ scaleY: 1 }}
                          viewport={{ once: true, amount: 0.5 }}
                          transition={{
                            duration: 0.45,
                            delay: i * 0.05,
                            ease: FAST_EASE,
                          }}
                          style={{ height: `${heightPct}%`, transformOrigin: 'bottom' }}
                          className={`w-full rounded-t ${
                            i === 6 ? 'bg-[#1D63ED]' : 'bg-[#1D63ED]/45'
                          }`}
                        />
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-slate-600">
                    {isRTL
                      ? 'ملخص فوري لحالة المتجر اليومية وتحليلات المبيعات بالجنيه المصري'
                      : 'Live store overview & date-range revenue in EGP'}
                  </p>
                </div>
              </motion.div>
            </SpatialReveal>

            {/* Feature 2: Order Management */}
            <SpatialReveal delay={0.07} className="md:col-span-3 flex">
              <motion.div
                whileHover={prefersReduced ? undefined : { y: -3 }}
                transition={{ duration: 0.2, ease: FAST_EASE }}
                className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-6 sm:p-7 flex flex-col justify-between hover:border-slate-300 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-white border border-[#E2E8F0] text-[#1D63ED] flex items-center justify-center">
                      <Layers className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-medium text-slate-600">
                      {isRTL ? 'تصدير CSV' : 'CSV Export'}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-slate-900 mt-5">
                    {isRTL ? 'إدارة الطلبات وتتبعها' : 'Order Management'}
                  </h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    {isRTL
                      ? 'أنشئ طلبات جديدة، عدّل التفاصيل، ابحث وفلتر حسب الحالة، وتابع كل طلب عبر دورة كاملة من الانتظار حتى التوصيل أو الإلغاء.'
                      : 'Create, edit, search, filter, and cancel orders with dedicated detail pages, full customer and item breakdowns, status timelines, and CSV export.'}
                  </p>
                </div>

                {/* Clean Status Lifecycle Text Line (Zero-Pill Discipline) */}
                <div className="mt-6 pt-4 border-t border-slate-200/80 space-y-2">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-700">
                    <span>{statusLabel('Pending')}</span>
                    <span aria-hidden="true" className="text-slate-400">{isRTL ? '←' : '→'}</span>
                    <span>{statusLabel('Confirmed')}</span>
                    <span aria-hidden="true" className="text-slate-400">{isRTL ? '←' : '→'}</span>
                    <span>{statusLabel('Processing')}</span>
                    <span aria-hidden="true" className="text-slate-400">{isRTL ? '←' : '→'}</span>
                    <span>{statusLabel('Shipped')}</span>
                    <span aria-hidden="true" className="text-slate-400">{isRTL ? '←' : '→'}</span>
                    <span className="text-[#1D63ED] font-semibold">{statusLabel('Delivered')}</span>
                  </div>
                  <p className="text-xs text-slate-600">
                    {isRTL
                      ? 'دورة حالة كاملة مع سجل زمني موثق لكل تعديل'
                      : 'Complete order lifecycle with chronological audit log'}
                  </p>
                </div>
              </motion.div>
            </SpatialReveal>

            {/* Feature 5 (Marquee Full-Width Dark Spatial Spotlight): AI-Powered Order Extraction */}
            <SpatialReveal delay={0.1} className="md:col-span-6">
              <div className="bg-slate-900 text-white border border-slate-800 rounded-2xl p-6 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-[0_26px_60px_-28px_rgba(15,23,42,0.45)]">
                <div className="lg:col-span-7 space-y-3.5">
                  <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-300">
                    <Sparkles className="w-4 h-4" />
                    <span>
                      {isRTL
                        ? 'مساعد الذكاء الاصطناعي'
                        : 'AI-Powered Order Extraction'}
                    </span>
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl lg:text-[1.75rem] font-bold leading-snug text-balance">
                    {isRTL
                      ? 'حوّل رسائل العملاء إلى طلبات منظمة مع مراجعتك'
                      : 'Convert customer messages into structured, editable order forms'}
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
                    {isRTL
                      ? 'انسخ رسالة العميل من واتساب أو إنستغرام والصقها في وصلة. يستخرج الذكاء الاصطناعي الاسم ورقم الموبايل والمنتج والكمية والمقاس وعنوان التوصيل وينبهك لأي حقل ناقص—ولا يتم حفظ الطلب إلا بعد مراجعتك وتأكيدك.'
                      : 'Copy a customer’s Arabic or English message and paste it into Wasla. AI extracts customer name, phone number, product, quantity, variant, and delivery address into an editable form, flags missing fields, and creates the order only after you confirm.'}
                  </p>
                </div>

                <div className="lg:col-span-5 bg-slate-800/75 border border-slate-700/80 rounded-xl p-5 space-y-3 text-xs">
                  <div className="flex items-center justify-between text-slate-200 pb-2.5 border-b border-slate-700/80">
                    <span>
                      {isRTL ? (
                        <>
                          <BidiText className="font-mono">01</BidiText> · لصق رسالة العميل
                        </>
                      ) : (
                        <>
                          <BidiText className="font-mono">01</BidiText> · Paste customer chat
                        </>
                      )}
                    </span>
                    <Search className="w-4 h-4 text-slate-300" />
                  </div>
                  <div className="flex items-center justify-between text-slate-200 pb-2.5 border-b border-slate-700/80">
                    <span>
                      {isRTL ? (
                        <>
                          <BidiText className="font-mono">02</BidiText> · استخراج البيانات القابلة للتعديل
                        </>
                      ) : (
                        <>
                          <BidiText className="font-mono">02</BidiText> · Review editable extracted fields
                        </>
                      )}
                    </span>
                    <CheckCircle2 className="w-4 h-4 text-blue-300" />
                  </div>
                  <div className="flex items-center justify-between text-slate-200">
                    <span>
                      {isRTL ? (
                        <>
                          <BidiText className="font-mono">03</BidiText> · تنبيه الحقول الناقصة قبل الحفظ
                        </>
                      ) : (
                        <>
                          <BidiText className="font-mono">03</BidiText> · Missing-field check before saving
                        </>
                      )}
                    </span>
                    <AlertTriangle className="w-4 h-4 text-amber-300" />
                  </div>
                </div>
              </div>
            </SpatialReveal>

            {/* Feature 3: Customer Management */}
            <SpatialReveal delay={0.12} className="md:col-span-3 flex">
              <div className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-6 sm:p-7 flex flex-col justify-between hover:border-slate-300 transition-colors">
                <div>
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-white border border-[#E2E8F0] text-[#1D63ED] flex items-center justify-center">
                      <Users className="w-5 h-5" />
                    </div>
                    <MessageCircle className="w-4 h-4 text-emerald-600" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-slate-900 mt-5">
                    {isRTL ? 'إدارة العملاء والتواصل' : 'Customer Management'}
                  </h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    {isRTL
                      ? 'احفظ أرقام الهواتف والعناوين، تعرّف على العملاء المتكررين، استعرض سجل طلباتهم، وأرسل رسائل تأكيد وتحديث شحن جاهزة عبر واتساب.'
                      : 'Save customer phone numbers and addresses, identify returning buyers, inspect order history, copy order summaries, and open WhatsApp chats with ready-made message templates.'}
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-200/80 flex items-center justify-between text-xs text-slate-600">
                  <span>
                    {isRTL
                      ? 'تمييز العملاء المتكررين · رسائل واتساب جاهزة'
                      : 'Returning buyer history · One-click WhatsApp'}
                  </span>
                </div>
              </div>
            </SpatialReveal>

            {/* Feature 4: Product & Inventory Management */}
            <SpatialReveal delay={0.16} className="md:col-span-3 flex">
              <div className="w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-6 sm:p-7 flex flex-col justify-between hover:border-slate-300 transition-colors">
                <div>
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-white border border-[#E2E8F0] text-[#1D63ED] flex items-center justify-center">
                      <Package className="w-5 h-5" />
                    </div>
                    <span className="font-mono text-xs text-amber-800 font-semibold">
                      {isRTL ? 'تنبيه انخفاض المخزون' : 'Low-stock alerts'}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-slate-900 mt-5">
                    {isRTL ? 'المنتجات وإدارة المخزون' : 'Product & Inventory Management'}
                  </h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    {isRTL
                      ? 'أضف منتجاتك وحدد الأسعار والكميات، مع خصم تلقائي للمخزون عند تأكيد الطلب، وتنبيهات انخفاض المخزون ومنع بيع المنتجات غير المتوفرة.'
                      : 'Manage products, unit prices, and live quantities with automatic stock deduction on order confirmation, low-stock alerts, and out-of-stock safeguards.'}
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-200/80 flex items-center justify-between text-xs text-slate-600">
                  <span>
                    {isRTL
                      ? 'خصم تلقائي عند التأكيد · منع بيع النافد'
                      : 'Auto deduction on confirmation · Out-of-stock guard'}
                  </span>
                </div>
              </div>
            </SpatialReveal>
          </div>
        </div>
      </section>

      {/* Section 5: How It Works (#how-it-works) — Scroll-Choreographed 3-Step Track */}
      <section
        id="how-it-works"
        ref={stepsRef}
        className="relative py-20 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-[1200px] mx-auto scroll-mt-16"
      >
        <SpatialReveal className="max-w-2xl mb-12">
          <p className="text-xs font-semibold tracking-wide text-[#1D63ED]">
            {isRTL ? 'كيف يعمل' : 'How It Works'}
          </p>
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-slate-900 tracking-tight mt-2 text-balance">
            {isRTL
              ? 'ثلاث خطوات واضحة لتنظيم عملك اليومي.'
              : 'Three simple steps from setup to steady growth.'}
          </h2>
        </SpatialReveal>

        {/* Scroll-driven Progress Track (Desktop) */}
        <div className="hidden md:block mb-6 px-2" aria-hidden="true">
          <div className="h-[2px] w-full bg-slate-200 rounded-full overflow-hidden">
            {prefersReduced ? (
              <div className="h-full w-full bg-[#1D63ED]" />
            ) : (
              <motion.div
                style={{
                  scaleX: stepsTrackScale,
                  transformOrigin: isRTL ? '100% 50%' : '0% 50%',
                }}
                className="h-full w-full bg-[#1D63ED] will-change-transform"
              />
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {howItWorksSteps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <SpatialReveal key={step.num} delay={idx * 0.08} className="flex">
                <motion.div
                  whileHover={prefersReduced ? undefined : { y: -3 }}
                  transition={{ duration: 0.2, ease: FAST_EASE }}
                  className="w-full bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-7 flex flex-col justify-between hover:border-slate-300 transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <BidiText className="font-mono text-sm font-bold text-[#1D63ED] tabular-nums">
                        {step.num}
                      </BidiText>
                      <div className="w-9 h-9 rounded-lg bg-blue-50 text-[#1D63ED] flex items-center justify-center">
                        <Icon className="w-4 h-4" />
                      </div>
                    </div>
                    <h3 className="font-display text-lg font-bold text-slate-900 mt-5">
                      {step.title}
                    </h3>
                    <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </motion.div>
              </SpatialReveal>
            );
          })}
        </div>
      </section>

      {/* Section 6: Why Wasla? */}
      <section className="py-20 sm:py-24 bg-white border-y border-[#E2E8F0]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <SpatialReveal className="lg:col-span-4 lg:sticky lg:top-24 space-y-3">
              <p className="text-xs font-semibold tracking-wide text-[#1D63ED]">
                {isRTL ? 'لماذا وصلة؟' : 'Why Wasla?'}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
                {isRTL
                  ? 'مصممة لراحة التاجر اليومي، بدون تعقيد.'
                  : 'Practical benefits built for small online sellers.'}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {isRTL
                  ? 'تركز وصلة على توفير وقتك وتقليل الأخطاء اليدوية في متابعة الطلبات والمخزون والعملاء.'
                  : 'Every screen in Wasla removes manual copy-pasting and keeps your store records accurate.'}
              </p>
            </SpatialReveal>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
              {whyWaslaPoints.map((benefit, idx) => (
                <SpatialReveal key={benefit.title} delay={idx * 0.04}>
                  <div className="pb-5 border-b border-slate-200/80 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#1D63ED] shrink-0" />
                      <h3 className="font-display text-base font-semibold text-slate-900">
                        {benefit.title}
                      </h3>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {benefit.desc}
                    </p>
                  </div>
                </SpatialReveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 7: Final Call To Action */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-[1200px] mx-auto">
        <SpatialReveal>
          <div className="relative overflow-hidden bg-[#1D63ED] rounded-3xl px-6 py-14 sm:px-14 sm:py-20 text-center text-white shadow-[0_28px_70px_-25px_rgba(29,99,237,0.45)]">
            {/* Subtle Spatial Architectural Grid Backdrop */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-15"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)',
                backgroundSize: '44px 44px',
              }}
            />

            <div className="relative z-10 max-w-2xl mx-auto space-y-5">
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-tight leading-tight text-balance">
                {isRTL
                  ? 'هل أنت مستعد لجمع أعمالك في مكان واحد؟'
                  : 'Ready to Bring Your Business Together?'}
              </h2>
              <p className="text-base sm:text-lg text-blue-100 leading-relaxed">
                {isRTL
                  ? 'ابدأ تنظيم متجرك الإلكتروني مع وصلة.'
                  : 'Start organizing your online business with Wasla.'}
              </p>
              <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
                <motion.button
                  type="button"
                  whileHover={prefersReduced ? undefined : { scale: 1.02 }}
                  whileTap={prefersReduced ? undefined : { scale: 0.98 }}
                  transition={{ duration: 0.15, ease: FAST_EASE }}
                  onClick={onOpenSignup}
                  className="px-7 py-3.5 rounded-xl bg-white hover:bg-blue-50 text-[#1D63ED] text-sm font-semibold shadow-sm inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>{isRTL ? 'ابدأ الآن' : 'Get Started'}</span>
                  <DirectionalArrow className="w-4 h-4" />
                </motion.button>

                <button
                  type="button"
                  onClick={
                    authenticatedUser && !authenticatedUser.isDemo && onResumeDashboard
                      ? onResumeDashboard
                      : onOpenLogin
                  }
                  className="px-6 py-3.5 rounded-xl border border-white/30 hover:bg-white/10 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  {authenticatedUser && !authenticatedUser.isDemo && onResumeDashboard
                    ? isRTL
                      ? 'الذهاب إلى لوحة التحكم'
                      : 'Go to Dashboard'
                    : isRTL
                      ? 'تسجيل الدخول'
                      : 'Login'}
                </button>
              </div>
            </div>
          </div>
        </SpatialReveal>
      </section>
    </>
  );
}
