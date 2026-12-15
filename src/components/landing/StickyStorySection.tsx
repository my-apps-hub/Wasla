import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { AlertTriangle, Clock, MessageCircle, ArrowRight, ArrowLeft } from 'lucide-react';
import { BidiText, FAST_EASE } from '../ui/SharedUI';
import { SpatialReveal } from './MotionPrimitives';

export function StickyStorySection({ isRTL }: { isRTL: boolean }) {
  const prefersReduced = useReducedMotion();
  const solutionRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: solutionRef,
    offset: ['start end', 'end start'],
  });
  const centerElevationY = useTransform(scrollYProgress, [0, 1], [16, -16]);
  const DirectionalArrow = isRTL ? ArrowLeft : ArrowRight;

  const problemItems = isRTL
    ? [
        {
          num: '01',
          title: 'الطلبات مبعثرة بين واتساب وإنستغرام وفيسبوك',
          desc: 'التنقل بين عشرات المحادثات يومياً يجعل متابعة الطلبات الجديدة أمراً مرهقاً.',
        },
        {
          num: '02',
          title: 'صعوبة تنظيم بيانات العملاء وعناوين التوصيل',
          desc: 'أرقام الموبايل والعناوين تضيع وسط الرسائل وتضطر للبحث عنها عند كل طلب جديد.',
        },
        {
          num: '03',
          title: 'تتبع حالة كل طلب يدوياً يستهلك وقتك',
          desc: 'معرفة أي طلب بانتظار التأكيد أو التجهيز أو الشحن يحتاج وقتاً طويلاً في الدفاتر أو الجداول.',
        },
        {
          num: '04',
          title: 'إدارة المنتجات والمخزون تصبح مربكة مع زيادة الطلب',
          desc: 'البيع بدون متابعة الكمية المتوفرة قد يؤدي لبيع منتجات نفدت بالفعل.',
        },
        {
          num: '05',
          title: 'صعوبة فهم أداء المبيعات الحقيقي',
          desc: 'بدون سجل منظم للطلبات والمبالغ، يصعب معرفة إجمالي المبيعات أو المنتجات الأكثر طلباً.',
        },
      ]
    : [
        {
          num: '01',
          title: 'Orders are scattered across WhatsApp, Instagram, and Facebook',
          desc: 'Switching between dozens of chat threads every day makes it easy to miss incoming orders.',
        },
        {
          num: '02',
          title: 'Customer details are difficult to keep organized',
          desc: 'Names, phone numbers, and delivery addresses stay buried inside DMs instead of a searchable directory.',
        },
        {
          num: '03',
          title: 'Tracking order status manually takes too much time',
          desc: 'Checking which orders are pending, confirmed, packed, or delivered becomes slow and error-prone.',
        },
        {
          num: '04',
          title: 'Managing products and inventory becomes confusing',
          desc: 'Without live stock counts tied to confirmed orders, it is easy to oversell unavailable items.',
        },
        {
          num: '05',
          title: 'Understanding sales performance is hard without organized data',
          desc: 'When records live in chat screenshots and spreadsheets, real revenue and top products remain unclear.',
        },
      ];

  const chaosSnippets = [
    {
      channel: 'WhatsApp',
      quote: isRTL
        ? '«أرسلت رقم الموبايل أمس، هل تم شحن الطلب؟»'
        : '“I sent my address yesterday—did my order ship?”',
      icon: Clock,
      iconColor: 'text-amber-600',
    },
    {
      channel: 'Instagram DM',
      quote: isRTL
        ? '«باقي قطعة من المقاس الوسط؟» — المخزون غير محدث'
        : '“Is size Medium still available?” — stock not updated',
      icon: AlertTriangle,
      iconColor: 'text-amber-600',
    },
    {
      channel: 'Facebook',
      quote: isRTL
        ? 'طلبات متفرقة بدون تسجيل في جدول المبيعات اليومي'
        : 'New order message waiting while sales totals live elsewhere',
      icon: MessageCircle,
      iconColor: 'text-slate-500',
    },
  ];

  return (
    <>
      {/* Section 2: The Problem (#about) — Sticky Scroll Story */}
      <section
        id="about"
        className="py-20 sm:py-24 bg-white border-y border-[#E2E8F0] scroll-mt-16"
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Sticky Narrative Column */}
            <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
              <SpatialReveal>
                <p className="text-xs font-semibold tracking-wide text-[#1D63ED]">
                  {isRTL ? 'المشكلة التي نحلها' : 'The Problem'}
                </p>
                <h2 className="font-display text-2xl sm:text-4xl font-bold text-slate-900 tracking-tight leading-[1.15] mt-2 text-balance">
                  {isRTL
                    ? 'إدارة متجرك الإلكتروني لا يجب أن تكون بهذا التعقيد.'
                    : "Running an Online Business Shouldn't Be This Complicated."}
                </h2>
                <p className="text-sm sm:text-base text-slate-600 mt-4 leading-relaxed">
                  {isRTL
                    ? 'وصلة ليست سوقاً متعدد التجار، بل مساحة عمل يومية مخصصة لأصحاب المتاجر الصغيرة الذين يبيعون عبر إنستغرام وفيسبوك وواتساب.'
                    : 'Wasla is not a public marketplace. It is a dedicated operations workspace built specifically for small online sellers managing orders across Instagram, Facebook, and WhatsApp.'}
                </p>
              </SpatialReveal>

              {/* Spatial Stacked Chat Chaos Visual */}
              <SpatialReveal delay={0.1}>
                <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-5 space-y-3">
                  <p className="text-xs font-semibold text-slate-600">
                    {isRTL ? 'قبل تنظيم العمل في وصلة' : 'What daily chat chaos looks like'}
                  </p>
                  <div className="space-y-2.5 text-xs">
                    {chaosSnippets.map((item, idx) => {
                      const Icon = item.icon;
                      return (
                        <motion.div
                          key={item.channel}
                          initial={prefersReduced ? false : { opacity: 0, x: isRTL ? 12 : -12 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true, amount: 0.4 }}
                          transition={{
                            duration: 0.36,
                            delay: idx * 0.08,
                            ease: FAST_EASE,
                          }}
                          className="p-3.5 rounded-xl bg-white border border-[#E2E8F0] flex items-start justify-between gap-3"
                        >
                          <div>
                            <p className="font-semibold text-slate-900">{item.channel}</p>
                            <p className="text-slate-600 mt-0.5 leading-relaxed">
                              {item.quote}
                            </p>
                          </div>
                          <Icon className={`w-4 h-4 ${item.iconColor} shrink-0 mt-0.5`} />
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              </SpatialReveal>
            </div>

            {/* Scrolling Numbered Problem Ledger */}
            <div className="lg:col-span-7 divide-y divide-slate-200 border-y border-slate-200">
              {problemItems.map((item, idx) => (
                <motion.div
                  key={item.num}
                  initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.35 }}
                  transition={{
                    duration: 0.42,
                    delay: idx * 0.05,
                    ease: FAST_EASE,
                  }}
                  className="py-6 sm:py-7 flex items-start gap-4 sm:gap-6 group"
                >
                  <BidiText className="font-mono text-sm font-bold text-[#1D63ED] pt-0.5 shrink-0 tabular-nums">
                    {item.num}
                  </BidiText>
                  <div className="space-y-1.5">
                    <h3 className="font-display text-base sm:text-lg font-semibold text-slate-900 group-hover:text-[#1D63ED] transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Our Solution — Spatial Layered Architecture Bridge */}
      <section
        ref={solutionRef}
        className="relative py-20 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-[1200px] mx-auto"
      >
        <SpatialReveal className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wide text-[#1D63ED]">
            {isRTL ? 'الحل من وصلة' : 'Our Solution'}
          </p>
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-slate-900 tracking-tight mt-2 text-balance">
            {isRTL ? 'منصة واحدة. كل شيء متصل.' : 'One Platform. Everything Connected.'}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">
            {isRTL
              ? 'تجمع وصلة عمليات متجرك اليومية في نظام واحد منظم: من استلام رسالة الطلب وتحويلها لطلب مؤكد، إلى خصم المخزون وتحديث العميل وحساب المبيعات.'
              : 'Wasla brings your daily operations into a single organized workspace—from turning incoming customer chats into structured orders, to updating inventory, tracking deliveries, and calculating real revenue.'}
          </p>
        </SpatialReveal>

        {/* Spatial 3-Layer Flow */}
        <div className="mt-12 relative">
          {/* Desktop Connector Line Behind Cards */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute top-1/2 left-8 right-8 h-px bg-slate-200 -translate-y-1/2 z-0"
          />

          <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            <SpatialReveal delay={0.04} className="flex">
              <motion.div
                whileHover={prefersReduced ? undefined : { y: -3 }}
                transition={{ duration: 0.2, ease: FAST_EASE }}
                className="w-full bg-white border border-[#E2E8F0] hover:border-slate-300 rounded-2xl p-6 sm:p-7 flex flex-col justify-between transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-600">
                    <span className="font-semibold">
                      {isRTL ? (
                        <>
                          <BidiText className="font-mono">01</BidiText> · قنوات البيع
                        </>
                      ) : (
                        <>
                          <BidiText className="font-mono">01</BidiText> · Where Orders Come From
                        </>
                      )}
                    </span>
                    <DirectionalArrow className="w-4 h-4 text-slate-500" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-slate-900 mt-4">
                    Instagram · Facebook · WhatsApp
                  </h3>
                  <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
                    {isRTL
                      ? 'استقبل رسائل العملاء من أي منصة بيع وانسخها أو أدخلها مباشرة في وصلة خلال ثوانٍ.'
                      : 'Receive orders from any social channel and enter or paste them into Wasla in seconds.'}
                  </p>
                </div>
                <p className="mt-6 pt-4 border-t border-slate-100 text-xs font-medium text-slate-600">
                  {isRTL ? 'دعم العربية والإنجليزية' : 'Arabic & English DM capture'}
                </p>
              </motion.div>
            </SpatialReveal>

            <motion.div
              style={prefersReduced ? undefined : { y: centerElevationY }}
              className="flex will-change-transform"
            >
              <div className="w-full bg-[#1D63ED] text-white rounded-2xl p-6 sm:p-7 shadow-[0_24px_54px_-22px_rgba(29,99,237,0.45)] flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-xs text-white/95">
                    <span className="font-semibold">
                      {isRTL ? (
                        <>
                          <BidiText className="font-mono">02</BidiText> · مركز العمليات
                        </>
                      ) : (
                        <>
                          <BidiText className="font-mono">02</BidiText> · Wasla Workspace
                        </>
                      )}
                    </span>
                    <DirectionalArrow className="w-4 h-4 text-white/95" />
                  </div>
                  <h3 className="font-display text-lg font-bold mt-4">
                    {isRTL
                      ? 'الطلبات · العملاء · المخزون · الذكاء الاصطناعي'
                      : 'Orders · Customers · Inventory · AI'}
                  </h3>
                  <p className="text-sm text-white/90 mt-2.5 leading-relaxed">
                    {isRTL
                      ? 'كل طلب يرتبط بملف العميل، ويحدّث كمية المنتج تلقائياً عند التأكيد مع سجل كامل للحالات.'
                      : 'Every order links to your customer list, adjusts product stock on confirmation, and logs every status change.'}
                  </p>
                </div>
                <p className="mt-6 pt-4 border-t border-white/15 text-xs font-medium text-white/95">
                  {isRTL ? 'سجل زمني موثق لكل طلب' : 'Real-time synced audit trail'}
                </p>
              </div>
            </motion.div>

            <SpatialReveal delay={0.12} className="flex">
              <motion.div
                whileHover={prefersReduced ? undefined : { y: -3 }}
                transition={{ duration: 0.2, ease: FAST_EASE }}
                className="w-full bg-white border border-[#E2E8F0] hover:border-slate-300 rounded-2xl p-6 sm:p-7 flex flex-col justify-between transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-600">
                    <span className="font-semibold">
                      {isRTL ? (
                        <>
                          <BidiText className="font-mono">03</BidiText> · النتيجة اليومية
                        </>
                      ) : (
                        <>
                          <BidiText className="font-mono">03</BidiText> · Clear Daily Operations
                        </>
                      )}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-slate-900 mt-4">
                    {isRTL
                      ? 'متابعة دقيقة وأرقام مبيعات واضحة'
                      : 'Organized Fulfillment & Clear Revenue'}
                  </h3>
                  <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
                    {isRTL
                      ? 'تابع حالة الشحن، أرسل تحديثات واتساب الجاهزة لعملائك، وراقب صافي المبيعات من الطلبات الفعلية.'
                      : 'Track fulfillment progress, send ready-made WhatsApp updates, and monitor sales calculated directly from stored orders.'}
                  </p>
                </div>
                <p className="mt-6 pt-4 border-t border-slate-100 text-xs font-medium text-slate-600">
                  {isRTL ? 'حسابات دقيقة بالجنيه المصري' : 'Live EGP totals & CSV export'}
                </p>
              </motion.div>
            </SpatialReveal>
          </div>
        </div>
      </section>
    </>
  );
}
