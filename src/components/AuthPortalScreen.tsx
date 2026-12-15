import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  CheckCircle2,
  Sparkles,
  TrendingUp,
  Truck,
  X,
} from 'lucide-react';
import { AuthUser } from '../types';
import { DEMO_ORDERS, DEMO_SAMPLE_PHONE_PRIMARY, computeStoreMetrics } from '../data/demoData';
import { currencyUnit, localizeCity, useLanguage } from '../i18n/LanguageContext';
import { FAST_EASE, BidiText, formatEGP } from './ui/SharedUI';
import { LoginFormPanel } from './LoginScreen';
import { SignupFormPanel } from './SignupView';

interface AuthPortalScreenProps {
  mode: 'login' | 'signup';
  onSwitchMode: (nextMode: 'login' | 'signup') => void;
  onBackToLanding: () => void;
  onAuthSuccess: (user: AuthUser) => void;
}

// Symmetrical S-curve ease-in-out for a silky, weighted card glide
const SILK_GLIDE_EASE: [number, number, number, number] = [0.65, 0, 0.35, 1];

export function AuthPortalScreen({
  mode,
  onSwitchMode,
  onBackToLanding,
  onAuthSuccess,
}: AuthPortalScreenProps) {
  const { lang, dir, isRTL, statusLabel } = useLanguage();
  const prefersReduced = useReducedMotion();
  const isSignup = mode === 'signup';
  const metrics = React.useMemo(() => computeStoreMetrics(DEMO_ORDERS), []);
  const featuredOrder = DEMO_ORDERS[2] || DEMO_ORDERS[0];

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, scale: 0.98, y: 16 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={prefersReduced ? undefined : { opacity: 0, scale: 0.985, y: -12 }}
      transition={{ duration: 0.32, ease: FAST_EASE }}
      className="min-h-screen w-full bg-[#EEF2F7] sm:p-4 lg:p-6 flex items-center justify-center overflow-x-hidden"
    >
      {/* Unified Auth Stage (Physical LTR coordinates for predictable Left <-> Right panel glide) */}
      <div
        dir="ltr"
        className="relative w-full max-w-[1260px] min-h-screen sm:min-h-[600px] sm:h-[calc(100vh-2.5rem)] sm:max-h-[780px] bg-white sm:rounded-[28px] sm:border sm:border-[#E2E8F0] sm:shadow-[0_28px_80px_-32px_rgba(15,23,42,0.22)] overflow-hidden"
      >
        {/* Top-Right Circular Close Button */}
        <motion.button
          type="button"
          whileHover={prefersReduced ? undefined : { scale: 1.08, rotate: 90 }}
          whileTap={prefersReduced ? undefined : { scale: 0.92 }}
          transition={{ duration: 0.18, ease: FAST_EASE }}
          onClick={onBackToLanding}
          aria-label={isRTL ? 'إغلاق والعودة للرئيسية' : 'Close and return to landing page'}
          className="absolute top-4 right-4 sm:top-5 sm:right-5 z-40 w-9 h-9 rounded-full bg-white/95 hover:bg-white border border-[#E2E8F0] text-slate-600 hover:text-slate-900 flex items-center justify-center shadow-sm cursor-pointer"
        >
          <X className="w-4 h-4" />
        </motion.button>

        {/* Mobile Compact View (< sm, i.e. 360px / 390px) */}
        <div dir={dir} className="sm:hidden min-h-screen flex flex-col bg-white">
          <div className="p-3 pb-0">
            <div className="relative overflow-hidden rounded-[22px] bg-gradient-to-br from-[#1D63ED] via-[#1346B5] to-[#0F172A] px-5 pt-12 pb-5 text-white shadow-lg">
              <AnimatePresence mode="wait">
                <motion.div
                  key={isSignup ? 'm-head-signup' : 'm-head-login'}
                  initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: FAST_EASE }}
                >
                  <p className="text-[11px] font-medium text-blue-100/95">
                    {isSignup
                      ? isRTL
                        ? 'إعداد متجر جديد'
                        : 'Merchant Onboarding'
                      : isRTL
                      ? 'مركز إدارة الطلبات والشحن'
                      : 'Order & Fulfillment Command Center'}
                  </p>
                  <h2 className="font-display text-lg font-bold mt-1 leading-snug">
                    {isSignup
                      ? isRTL
                        ? 'أطلق مساحة عمل متجرك على وصلة'
                        : 'Launch your Wasla workspace'
                      : isRTL
                      ? 'كل طلباتك ومبيعاتك في مكان واحد'
                      : 'Every order & EGP total in one view'}
                  </h2>
                </motion.div>
              </AnimatePresence>
              <div className="mt-3.5 flex items-center gap-2 overflow-hidden">
                <motion.div
                  animate={
                    prefersReduced
                      ? undefined
                      : { x: isSignup ? 4 : 0, rotate: isSignup ? 1 : -1 }
                  }
                  transition={{ duration: 0.45, ease: SILK_GLIDE_EASE }}
                  className="flex-1 bg-white text-slate-900 rounded-2xl px-3.5 py-2.5 shadow-lg border-2 border-white flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-[10px] text-slate-600">
                      {isSignup
                        ? isRTL
                          ? 'متجر جديد'
                          : 'New Store'
                        : isRTL
                        ? 'المتجر التجريبي'
                        : 'Demo Store'}
                    </p>
                    <p className="text-xs font-bold truncate">
                      {isSignup ? (
                        isRTL ? 'مساحة عمل نظيفة من الصفر' : 'Clean Store Workspace'
                      ) : (
                        <>
                          <BidiText>{featuredOrder.id}</BidiText> · {statusLabel(featuredOrder.status)}
                        </>
                      )}
                    </p>
                  </div>
                  <span className="font-mono text-xs font-semibold text-[#1552CC] shrink-0">
                    {currencyUnit(lang)}
                  </span>
                </motion.div>
              </div>
            </div>
          </div>

          <div className="flex-1 flex flex-col justify-center">
            <AnimatePresence mode="wait">
              {isSignup ? (
                <motion.div
                  key="mobile-signup"
                  initial={prefersReduced ? false : { opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={prefersReduced ? undefined : { opacity: 0, x: -20 }}
                  transition={{ duration: 0.3, ease: FAST_EASE }}
                  className="flex-1 flex"
                >
                  <SignupFormPanel
                    onBackToLanding={onBackToLanding}
                    onOpenLogin={() => onSwitchMode('login')}
                    onAuthSuccess={onAuthSuccess}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="mobile-login"
                  initial={prefersReduced ? false : { opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={prefersReduced ? undefined : { opacity: 0, x: 20 }}
                  transition={{ duration: 0.3, ease: FAST_EASE }}
                  className="flex-1 flex"
                >
                  <LoginFormPanel
                    onBackToLanding={onBackToLanding}
                    onOpenSignup={() => onSwitchMode('signup')}
                    onLoginSuccess={onAuthSuccess}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Desktop & Tablet Split Stage with Gliding Showcase Overlay (sm+) */}
        <div className="hidden sm:grid grid-cols-2 h-full min-h-[600px] relative">
          {/* Left Side Slot: Create Account Form (revealed smoothly as showcase glides Right) */}
          <motion.div
            initial={false}
            animate={
              prefersReduced
                ? { opacity: isSignup ? 1 : 0 }
                : {
                    opacity: isSignup ? 1 : 0,
                    x: isSignup ? 0 : -16,
                    scale: isSignup ? 1 : 0.985,
                  }
            }
            transition={
              prefersReduced
                ? { duration: 0.01 }
                : {
                    duration: isSignup ? 0.5 : 0.28,
                    delay: isSignup ? 0.18 : 0,
                    ease: isSignup ? FAST_EASE : [0.4, 0, 1, 1],
                  }
            }
            aria-hidden={!isSignup}
            className={`h-full overflow-y-auto flex transform-gpu will-change-transform ${
              isSignup ? 'pointer-events-auto z-10' : 'pointer-events-none z-0'
            }`}
          >
            <SignupFormPanel
              onBackToLanding={onBackToLanding}
              onOpenLogin={() => onSwitchMode('login')}
              onAuthSuccess={onAuthSuccess}
            />
          </motion.div>

          {/* Right Side Slot: Sign In Form (revealed smoothly as showcase glides Left) */}
          <motion.div
            initial={false}
            animate={
              prefersReduced
                ? { opacity: !isSignup ? 1 : 0 }
                : {
                    opacity: !isSignup ? 1 : 0,
                    x: !isSignup ? 0 : 16,
                    scale: !isSignup ? 1 : 0.985,
                  }
            }
            transition={
              prefersReduced
                ? { duration: 0.01 }
                : {
                    duration: !isSignup ? 0.5 : 0.28,
                    delay: !isSignup ? 0.18 : 0,
                    ease: !isSignup ? FAST_EASE : [0.4, 0, 1, 1],
                  }
            }
            aria-hidden={isSignup}
            className={`h-full overflow-y-auto flex transform-gpu will-change-transform ${
              !isSignup ? 'pointer-events-auto z-10' : 'pointer-events-none z-0'
            }`}
          >
            <LoginFormPanel
              onBackToLanding={onBackToLanding}
              onOpenSignup={() => onSwitchMode('signup')}
              onLoginSuccess={onAuthSuccess}
            />
          </motion.div>

          {/* Sliding Visual Showcase Container (Pure GPU translateX glide with symmetrical S-curve ease) */}
          <motion.div
            initial={false}
            animate={{
              x: isSignup ? '100%' : '0%',
            }}
            transition={
              prefersReduced
                ? { duration: 0.01 }
                : { duration: 0.72, ease: SILK_GLIDE_EASE }
            }
            className="absolute inset-y-0 left-0 w-1/2 p-2.5 md:p-3.5 lg:p-4 z-20 transform-gpu will-change-transform"
          >
            <div className="relative h-full w-full rounded-[24px] overflow-hidden bg-gradient-to-br from-[#1D63ED] via-[#1346B5] to-[#0F172A] p-5 md:p-8 lg:p-10 flex flex-col justify-between shadow-[0_24px_65px_-20px_rgba(15,23,42,0.45)]">
              {/* Subtle Architectural Grid Backdrop */}
              <div className="absolute inset-0 pointer-events-none opacity-25">
                <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <pattern
                      id="auth-portal-grid"
                      width="48"
                      height="48"
                      patternUnits="userSpaceOnUse"
                    >
                      <path
                        d="M 48 0 L 0 0 0 48"
                        fill="none"
                        stroke="rgba(255,255,255,0.22)"
                        strokeWidth="1"
                      />
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#auth-portal-grid)" />
                </svg>
              </div>

              {/* Lightweight Pre-Baked Radial Glows (zero filter:blur GPU lag during slide) */}
              <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(56,189,248,0.34)_0%,transparent_70%)]" />
              <div className="absolute -bottom-28 -left-20 w-[24rem] h-[24rem] rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(99,102,241,0.36)_0%,transparent_70%)]" />

              {/* Header Copy — Simultaneous Smooth Cross-Fade */}
              <div dir={dir} className="relative z-10 max-w-lg pe-6 min-h-[86px] md:min-h-[108px]">
                <motion.div
                  initial={false}
                  animate={
                    prefersReduced
                      ? { opacity: isSignup ? 1 : 0 }
                      : {
                          opacity: isSignup ? 1 : 0,
                          y: isSignup ? 0 : -10,
                        }
                  }
                  transition={{
                    duration: 0.42,
                    delay: isSignup ? 0.14 : 0,
                    ease: FAST_EASE,
                  }}
                  aria-hidden={!isSignup}
                  className={isSignup ? 'relative' : 'absolute inset-0 pointer-events-none'}
                >
                  <p className="text-[11px] md:text-xs font-medium tracking-wide text-blue-100/95 mb-1.5">
                    {isRTL ? 'تجهيز المتجر · الجنيه المصري' : 'Merchant Onboarding · EGP Workspace'}
                  </p>
                  <h2 className="font-display text-lg md:text-2xl lg:text-3xl font-bold text-white tracking-tight leading-[1.18] text-balance">
                    {isRTL
                      ? 'أطلق مركز إدارة متجرك في أقل من دقيقة.'
                      : 'Launch your store command center in under a minute.'}
                  </h2>
                </motion.div>

                <motion.div
                  initial={false}
                  animate={
                    prefersReduced
                      ? { opacity: !isSignup ? 1 : 0 }
                      : {
                          opacity: !isSignup ? 1 : 0,
                          y: !isSignup ? 0 : 10,
                        }
                  }
                  transition={{
                    duration: 0.42,
                    delay: !isSignup ? 0.14 : 0,
                    ease: FAST_EASE,
                  }}
                  aria-hidden={isSignup}
                  className={!isSignup ? 'relative' : 'absolute inset-0 pointer-events-none'}
                >
                  <p className="text-[11px] md:text-xs font-medium tracking-wide text-blue-100/95 mb-1.5">
                    {isRTL ? 'مركز إدارة الطلبات والشحن' : 'Order & Fulfillment Command Center'}
                  </p>
                  <h2 className="font-display text-lg md:text-2xl lg:text-3xl font-bold text-white tracking-tight leading-[1.18] text-balance">
                    {isRTL
                      ? 'كل طلباتك، البث المباشر، ومبيعاتك في شاشة واحدة.'
                      : 'Every order, live shop drop, and EGP settlement in one view.'}
                  </h2>
                </motion.div>
              </div>

              {/* Fanned 3-Card Spatial Stack (crisp white-framed cards + trailing inertia) */}
              <div className="relative z-10 my-2 flex items-center justify-center">
                <div className="relative w-full max-w-[390px] h-[272px] md:h-[296px] scale-[0.82] md:scale-95 lg:scale-100 origin-center">
                  {/* Back Card Left: AI Extract Card */}
                  <motion.div
                    initial={false}
                    animate={
                      prefersReduced
                        ? { rotate: -11, x: -42, y: 4, scale: 0.92 }
                        : {
                            rotate: isSignup ? -14 : -11,
                            x: isSignup ? -50 : -42,
                            y: isSignup ? 8 : 4,
                            scale: isSignup ? 0.93 : 0.91,
                          }
                    }
                    whileHover={prefersReduced ? undefined : { y: -4, rotate: -13 }}
                    transition={
                      prefersReduced
                        ? { duration: 0.01 }
                        : { duration: 0.82, delay: 0.04, ease: SILK_GLIDE_EASE }
                    }
                    className="absolute inset-x-9 top-0 bg-slate-900 text-white rounded-2xl p-4 lg:p-5 border-[3px] border-white/90 shadow-2xl transform-gpu will-change-transform"
                  >
                    <div className="flex items-center justify-between text-xs text-blue-300">
                      <span className="inline-flex items-center gap-1.5 font-semibold">
                        <Sparkles className="w-3.5 h-3.5" />
                        {isRTL ? 'استخراج ذكي للطلب' : 'AI DM Extract'}
                      </span>
                      <span className="font-mono text-slate-300">{isRTL ? 'القاهرة' : 'Cairo'}</span>
                    </div>
                    <p className="text-xs text-slate-200 mt-3 leading-relaxed">
                      &ldquo;2x Specialty Coffee · Sara Mahmoud ·{' '}
                      <BidiText>{DEMO_SAMPLE_PHONE_PRIMARY}</BidiText>&rdquo;
                    </p>
                    <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-emerald-300">
                      <span>{isRTL ? 'مسودة قابلة للتعديل جاهزة' : 'Editable draft ready'}</span>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </div>
                  </motion.div>

                  {/* Back Card Right: Order Tracking #WSL-4082 */}
                  <motion.div
                    initial={false}
                    animate={
                      prefersReduced
                        ? { rotate: 11, x: 42, y: 6, scale: 0.92 }
                        : {
                            rotate: isSignup ? 14 : 11,
                            x: isSignup ? 50 : 42,
                            y: isSignup ? 10 : 6,
                            scale: isSignup ? 0.94 : 0.92,
                          }
                    }
                    whileHover={prefersReduced ? undefined : { y: -4, rotate: 13 }}
                    transition={
                      prefersReduced
                        ? { duration: 0.01 }
                        : { duration: 0.86, delay: 0.07, ease: SILK_GLIDE_EASE }
                    }
                    className="absolute inset-x-9 top-1 bg-blue-50 rounded-2xl p-4 lg:p-5 border-[3px] border-white shadow-2xl transform-gpu will-change-transform"
                  >
                    <div className="flex items-center justify-between">
                      <BidiText className="font-mono text-xs font-bold text-[#1552CC]">
                        {featuredOrder.id}
                      </BidiText>
                      <span className="text-xs font-semibold text-indigo-800">
                        {statusLabel(featuredOrder.status)}
                      </span>
                    </div>
                    <p className="font-display text-base lg:text-lg font-bold text-slate-900 mt-3">
                      {featuredOrder.customerName}
                    </p>
                    <p className="text-xs text-slate-600 mt-1 tabular-nums">
                      {isRTL ? 'المعادي،' : 'Maadi,'} {localizeCity(featuredOrder.city, lang)} ·{' '}
                      <BidiText>{formatEGP(featuredOrder.total, lang)}</BidiText>
                    </p>
                    <div className="mt-4 pt-3 border-t border-blue-200/70 flex items-center gap-2 text-xs text-slate-700">
                      <Truck className="w-4 h-4 text-[#1552CC]" />
                      <span>{isRTL ? 'متابعة واتساب جاهزة' : 'WhatsApp tracking ready'}</span>
                    </div>
                  </motion.div>

                  {/* Front Focal Card (trailing tilt & scale + fixed height simultaneous cross-fade) */}
                  <motion.div
                    initial={false}
                    animate={
                      prefersReduced
                        ? { rotate: 0, scale: 1 }
                        : {
                            rotate: isSignup ? 2 : -1.5,
                            scale: isSignup ? 1.015 : 1,
                          }
                    }
                    transition={
                      prefersReduced
                        ? { duration: 0.01 }
                        : { duration: 0.76, delay: 0.02, ease: SILK_GLIDE_EASE }
                    }
                    className="relative z-10 mx-auto w-[84%] mt-16 md:mt-20 transform-gpu will-change-transform"
                  >
                    <motion.div
                      animate={prefersReduced ? undefined : { y: [0, -5, 0] }}
                      transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
                      className="relative bg-white rounded-2xl p-4 lg:p-5 shadow-[0_28px_60px_-18px_rgba(15,23,42,0.55)] border-[3px] border-white transform-gpu will-change-transform"
                    >
                      <div dir={dir} className="relative h-[172px] md:h-[184px]">
                        {/* Signup Card View */}
                        <motion.div
                          initial={false}
                          animate={
                            prefersReduced
                              ? { opacity: isSignup ? 1 : 0 }
                              : {
                                  opacity: isSignup ? 1 : 0,
                                  y: isSignup ? 0 : 8,
                                  scale: isSignup ? 1 : 0.97,
                                }
                          }
                          transition={{
                            duration: 0.36,
                            delay: isSignup ? 0.14 : 0,
                            ease: FAST_EASE,
                          }}
                          aria-hidden={!isSignup}
                          className={`absolute inset-0 flex flex-col justify-between ${
                            isSignup ? 'pointer-events-auto' : 'pointer-events-none'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-xs font-medium text-slate-600">
                                {isRTL ? 'مساحة عمل المتجر الجديد' : 'New Store Workspace'}
                              </p>
                              <p className="font-display text-lg lg:text-xl font-bold text-slate-900 mt-0.5">
                                {isRTL ? 'بداية نظيفة بدون بيانات وهمية' : 'Clean Start · Zero Seed'}
                              </p>
                            </div>
                            <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#1D63ED] flex items-center justify-center shrink-0">
                              <Truck className="w-5 h-5" />
                            </div>
                          </div>

                          <div className="rounded-xl bg-blue-50/70 border border-blue-100 px-3.5 py-2.5 flex items-center justify-between text-xs">
                            <span className="text-slate-700">
                              {isRTL
                                ? 'الطلبات والعملاء والاستخراج الذكي جاهزون'
                                : 'Orders, customers & AI capture ready'}
                            </span>
                            <CheckCircle2 className="w-4 h-4 text-[#1D63ED] shrink-0" />
                          </div>

                          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 text-xs">
                            <div>
                              <p className="text-slate-600">{isRTL ? 'العملة' : 'Currency'}</p>
                              <p className="font-mono font-semibold text-slate-900 mt-0.5">
                                {currencyUnit(lang)}
                              </p>
                            </div>
                            <div>
                              <p className="text-slate-600">{isRTL ? 'البيانات' : 'Workspace'}</p>
                              <p className="font-semibold text-emerald-800 mt-0.5">
                                {isRTL ? 'متجر فارغ' : 'Clean Start'}
                              </p>
                            </div>
                            <div>
                              <p className="text-slate-600">{isRTL ? 'القنوات' : 'Channels'}</p>
                              <p className="font-semibold text-[#1552CC] mt-0.5" dir="ltr">
                                IG · FB · WA
                              </p>
                            </div>
                          </div>
                        </motion.div>

                        {/* Login Card View (Derived from canonical demoData) */}
                        <motion.div
                          initial={false}
                          animate={
                            prefersReduced
                              ? { opacity: !isSignup ? 1 : 0 }
                              : {
                                  opacity: !isSignup ? 1 : 0,
                                  y: !isSignup ? 0 : -8,
                                  scale: !isSignup ? 1 : 0.97,
                                }
                          }
                          transition={{
                            duration: 0.36,
                            delay: !isSignup ? 0.14 : 0,
                            ease: FAST_EASE,
                          }}
                          aria-hidden={isSignup}
                          className={`absolute inset-0 flex flex-col justify-between ${
                            !isSignup ? 'pointer-events-auto' : 'pointer-events-none'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-xs font-medium text-slate-600">
                                {isRTL ? 'ملخص طلبات المتجر التجريبي' : 'Demo Store Overview'}
                              </p>
                              <p className="font-display text-lg lg:text-xl font-bold text-slate-900 mt-0.5">
                                <BidiText>{formatEGP(metrics.totalRevenue, lang)}</BidiText>
                              </p>
                            </div>
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-200/70">
                              <span className="w-2 h-2 rounded-full bg-emerald-600" />
                              <TrendingUp className="w-3.5 h-3.5" />
                              <BidiText>{metrics.totalOrders}</BidiText>
                              <span>{isRTL ? 'طلب' : 'orders'}</span>
                            </span>
                          </div>

                          <div className="h-16 lg:h-20 w-full">
                            <svg
                              viewBox="0 0 320 80"
                              className="w-full h-full overflow-visible"
                              fill="none"
                            >
                              <defs>
                                <linearGradient
                                  id="authSparkFill"
                                  x1="0"
                                  y1="0"
                                  x2="0"
                                  y2="1"
                                >
                                  <stop offset="0%" stopColor="#1D63ED" stopOpacity="0.22" />
                                  <stop offset="100%" stopColor="#1D63ED" stopOpacity="0.0" />
                                </linearGradient>
                              </defs>
                              <path
                                d="M 0 64 C 42 56, 64 40, 102 46 C 138 52, 162 24, 206 28 C 248 32, 276 12, 320 8 L 320 80 L 0 80 Z"
                                fill="url(#authSparkFill)"
                              />
                              <path
                                d="M 0 64 C 42 56, 64 40, 102 46 C 138 52, 162 24, 206 28 C 248 32, 276 12, 320 8"
                                stroke="#1D63ED"
                                strokeWidth="2.75"
                                strokeLinecap="round"
                              />
                            </svg>
                          </div>

                          <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                            <span>{isRTL ? 'بيانات نموذجية · جاهز للتجربة' : 'Sample Data · Demo Ready'}</span>
                            <span className="font-mono font-semibold text-slate-700">
                              {currencyUnit(lang)}
                            </span>
                          </div>
                        </motion.div>
                      </div>
                    </motion.div>
                  </motion.div>
                </div>
              </div>

              {/* Footer Metadata + Quick Mode Switch Action (only show Login switch in Signup mode to avoid duplicate Sign up link on Login screen) */}
              <div
                dir={dir}
                className="relative z-10 flex flex-wrap items-center justify-between gap-3 text-xs text-blue-100/95 border-t border-white/15 pt-3.5"
              >
                <span>
                  {isRTL
                    ? 'القاهرة · الإسكندرية · الجيزة · المنصورة'
                    : 'Cairo · Alexandria · Giza · Mansoura'}
                </span>
                {isSignup && (
                  <button
                    type="button"
                    onClick={() => onSwitchMode('login')}
                    className="font-semibold text-white hover:text-blue-100 underline underline-offset-4 cursor-pointer"
                  >
                    {isRTL ? 'تسجيل الدخول ←' : 'Login →'}
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
