import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { WaslaLogo } from '../ui/SharedUI';
import { KineticTextReveal, SpatialReveal } from './MotionPrimitives';

const CHANNELS = [
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    nameAr: 'واتساب',
    color: '#16A34A',
    bg: 'bg-emerald-50 border-emerald-200/80',
    y: 34,
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
        <path
          d="M12 3a9 9 0 0 0-7.79 13.5L3 21l4.64-1.18A9 9 0 1 0 12 3Z"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path
          d="M9.3 8.9c.2-.4.5-.4.7-.4h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .5-.1.6l-.5.6c.6 1 1.4 1.8 2.4 2.4l.6-.5c.2-.2.4-.2.6-.1l1.6.7c.3.1.4.3.4.5v.5c0 .3-.2.6-.6.8-.6.3-1.6.4-2.9-.2-1.7-.7-3.4-2.3-4.2-4.1-.5-1.2-.5-2.2-.2-2.8Z"
          fill="currentColor"
        />
      </svg>
    ),
  },
  {
    id: 'instagram',
    name: 'Instagram',
    nameAr: 'إنستغرام',
    color: '#E1306C',
    bg: 'bg-rose-50 border-rose-200/80',
    y: 98,
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
        <rect
          x="3.5"
          y="3.5"
          width="17"
          height="17"
          rx="5"
          stroke="currentColor"
          strokeWidth="1.9"
        />
        <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.9" />
        <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" />
      </svg>
    ),
  },
  {
    id: 'facebook',
    name: 'Facebook',
    nameAr: 'فيسبوك',
    color: '#1877F2',
    bg: 'bg-blue-50 border-blue-200/80',
    y: 162,
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
        <path
          d="M14.5 21v-8h2.6l.4-3h-3V8.1c0-.9.3-1.5 1.6-1.5h1.5V3.9c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4V10H8.7v3h2.7v8h3.1Z"
          fill="currentColor"
        />
      </svg>
    ),
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    nameAr: 'تيك توك',
    color: '#0F172A',
    bg: 'bg-slate-100 border-slate-300/80',
    y: 226,
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
        <path
          d="M14.5 3v10.2a3.7 3.7 0 1 1-3.1-3.65v2.6a1.3 1.3 0 1 0 .9 1.24V3h2.2c.4 1.9 1.9 3.4 3.8 3.8V9a6.1 6.1 0 0 1-3.8-1.4"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
];

export function PlatformsBeamSection({ isRTL }: { isRTL: boolean }) {
  const prefersReduced = useReducedMotion();

  return (
    <section
      id="about"
      className="py-18 sm:py-24 bg-white border-y border-[#E2E8F0] scroll-mt-16"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Narrative Copy */}
          <div className="lg:col-span-5 space-y-5">
            <SpatialReveal>
              <p className="text-xs font-semibold tracking-wide text-[#1D63ED]">
                {isRTL ? 'طلباتك من كل المنصات' : 'Orders From Every Channel'}
              </p>
              <KineticTextReveal
                as="h2"
                onScroll
                text={
                  isRTL
                    ? 'طلباتك من كل القنوات، منظمة في مكان واحد.'
                    : 'Orders from all your channels, organized in one place.'
                }
                className="font-display text-2xl sm:text-4xl font-bold text-slate-900 tracking-tight leading-[1.2] mt-2 text-balance"
              />
              <p className="text-sm sm:text-base text-slate-600 mt-4 leading-relaxed">
                {isRTL
                  ? 'سواء جاءت الطلبات عبر واتساب أو إنستغرام أو فيسبوك أو تيك توك، انسخ رسالة العميل أو سجّل الطلب في وصلة لتنظيم بيانات العملاء والتجهيز والمبيعات في مكان واحد—بدون أي تعقيد أو ربط خارجي.'
                  : 'Whether orders arrive through WhatsApp, Instagram, Facebook, or TikTok, paste customer messages or log orders manually in Wasla so buyer details, fulfillment, and revenue stay organized in one place—no complex integrations needed.'}
              </p>
            </SpatialReveal>

            <SpatialReveal delay={0.08}>
              <div className="grid grid-cols-2 gap-3 pt-1 text-xs">
                <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                  <p className="font-semibold text-slate-900">
                    {isRTL ? 'لصق الرسالة لاستخراج مسودة' : 'Paste & Extract Draft'}
                  </p>
                  <p className="text-slate-600 mt-1 leading-relaxed">
                    {isRTL
                      ? 'الصق نص الرسالة بالعربية أو الإنجليزية للمراجعة الفورية قبل الحفظ'
                      : 'Paste Arabic or English DMs into an editable draft before saving'}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                  <p className="font-semibold text-slate-900">
                    {isRTL ? 'تحديد مصدر كل طلب' : 'Channel Tagging'}
                  </p>
                  <p className="text-slate-600 mt-1 leading-relaxed">
                    {isRTL
                      ? 'صنّف كل طلب حسب المنصة لتتابع مصدر مبيعاتك وسجل العميل'
                      : 'Tag each order by channel so you know where sales come from'}
                  </p>
                </div>
              </div>
            </SpatialReveal>
          </div>

          {/* Magic UI Animated Beam Visual (strictly dir="ltr" SVG symmetry for RTL & LTR) */}
          <SpatialReveal delay={0.1} className="lg:col-span-7">
            <div
              dir="ltr"
              className="relative rounded-3xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 sm:p-7 overflow-hidden"
            >
              {/* Soft background grid */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-45"
                style={{
                  backgroundImage:
                    'radial-gradient(circle at 80% 50%, rgba(29,99,237,0.12), transparent 60%)',
                }}
              />

              <div className="relative flex items-center justify-between gap-3 sm:gap-6 min-h-[260px]">
                {/* Animated SVG Beams Connecting Left Channel Nodes to Right Wasla Hub */}
                <svg
                  viewBox="0 0 480 260"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 w-full h-full"
                >
                  <defs>
                    <linearGradient id="waslaBeamGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.2" />
                      <stop offset="50%" stopColor="#1D63ED" stopOpacity="0.95" />
                      <stop offset="100%" stopColor="#93C5FD" stopOpacity="0.3" />
                    </linearGradient>
                  </defs>
                  {CHANNELS.map((ch, idx) => {
                    const d = `M 122 ${ch.y} C 245 ${ch.y}, 265 130, 368 130`;
                    return (
                      <g key={ch.id}>
                        <path
                          d={d}
                          fill="none"
                          stroke="#CBD5E1"
                          strokeWidth="1.75"
                          strokeLinecap="round"
                        />
                        {prefersReduced ? (
                          <path
                            d={d}
                            fill="none"
                            stroke="#1D63ED"
                            strokeOpacity="0.35"
                            strokeWidth="2"
                            strokeLinecap="round"
                          />
                        ) : (
                          <motion.path
                            d={d}
                            fill="none"
                            stroke="url(#waslaBeamGrad)"
                            strokeWidth="2.6"
                            strokeLinecap="round"
                            strokeDasharray="44 196"
                            animate={{ strokeDashoffset: [240, 0] }}
                            transition={{
                              duration: 2.8,
                              delay: idx * 0.45,
                              repeat: Infinity,
                              ease: 'linear',
                            }}
                          />
                        )}
                      </g>
                    );
                  })}
                </svg>

                {/* Left Source Channel Nodes */}
                <div className="relative z-10 flex flex-col justify-between gap-3 w-[138px] sm:w-[164px] shrink-0">
                  {CHANNELS.map((ch) => (
                    <div
                      key={ch.id}
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs"
                    >
                      <span
                        className={`w-8 h-8 rounded-xl border inline-flex items-center justify-center shrink-0 ${ch.bg}`}
                        style={{ color: ch.color }}
                      >
                        {ch.icon}
                      </span>
                      <span className="text-xs font-semibold text-slate-900 truncate">
                        {isRTL ? ch.nameAr : ch.name}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Right Centered Wasla Hub Node */}
                <div className="relative z-10 flex flex-col items-center justify-center shrink-0">
                  <div className="relative p-4 sm:p-5 rounded-3xl bg-white border-2 border-[#1D63ED]/30 shadow-[0_20px_50px_-15px_rgba(29,99,237,0.3)] flex flex-col items-center gap-2">
                    <WaslaLogo size="md" />
                    <span className="text-[11px] font-semibold text-[#1D63ED] whitespace-nowrap">
                      {isRTL ? 'قائمة طلبات منظمة' : 'Organized Queue'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </SpatialReveal>
        </div>
      </div>
    </section>
  );
}
