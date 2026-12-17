import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  BarChart3,
  CheckCircle2,
  Instagram,
  Sparkles,
  Store,
  TrendingUp,
  X,
} from 'lucide-react';
import { AuthUser } from '../types';
import { DEMO_ORDERS, computeStoreMetrics } from '../data/demoData';
import {
  currencyUnit,
  localizeCity,
  useLanguage,
} from '../i18n/LanguageContext';
import {
  BidiText,
  CurrencyText,
  FAST_EASE,
  WaslaLogo,
} from './ui/SharedUI';
import { Button } from './ui/Button';
import { LoginFormPanel } from './LoginScreen';
import { SignupFormPanel } from './SignupView';

interface AuthPortalScreenProps {
  mode: 'login' | 'signup';
  onSwitchMode: (nextMode: 'login' | 'signup') => void;
  onBackToLanding: () => void;
  onAuthSuccess: (user: AuthUser) => void;
}

// 800ms smooth symmetrical ease-in-out — calm, weighted glide with zero bounce
const PANEL_SLIDE_EASE: [number, number, number, number] = [0.65, 0, 0.35, 1];
const PANEL_SLIDE_DURATION = 0.8;

export function AuthPortalScreen({
  mode,
  onSwitchMode,
  onBackToLanding,
  onAuthSuccess,
}: AuthPortalScreenProps) {
  const { lang, dir, isRTL, statusLabel } = useLanguage();
  const prefersReduced = useReducedMotion();
  const isSignup = mode === 'signup';

  // Preserve typed email seamlessly when toggling between Login and Create Account
  const [sharedEmail, setSharedEmail] = useState('');

  // Accessibility & keyboard focus management across form switches
  const loginSlotRef = useRef<HTMLDivElement>(null);
  const signupSlotRef = useRef<HTMLDivElement>(null);
  const loginFirstFieldRef = useRef<HTMLInputElement>(null);
  const signupFirstFieldRef = useRef<HTMLInputElement>(null);
  const loginHeadingRef = useRef<HTMLHeadingElement>(null);
  const signupHeadingRef = useRef<HTMLHeadingElement>(null);
  const mobileLoginFirstFieldRef = useRef<HTMLInputElement>(null);
  const mobileSignupFirstFieldRef = useRef<HTMLInputElement>(null);
  const prevModeRef = useRef<'login' | 'signup'>(mode);

  const metrics = useMemo(() => computeStoreMetrics(DEMO_ORDERS), []);
  const latestOrder = DEMO_ORDERS[0]; // #WSL-4084 real demo order

  // Keep inactive desktop half genuinely non-tabbable (`inert`) for keyboard & screen readers
  useEffect(() => {
    const loginEl = loginSlotRef.current as (HTMLDivElement & { inert?: boolean }) | null;
    const signupEl = signupSlotRef.current as (HTMLDivElement & { inert?: boolean }) | null;
    if (loginEl) loginEl.inert = isSignup;
    if (signupEl) signupEl.inert = !isSignup;
  }, [isSignup]);

  // Move focus cleanly to the active form's first field or heading when mode switches
  useEffect(() => {
    if (prevModeRef.current === mode) return;
    prevModeRef.current = mode;

    const delayMs = prefersReduced ? 30 : 260;
    const timer = window.setTimeout(() => {
      const isDesktop =
        typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches;
      if (isDesktop) {
        const target = isSignup
          ? signupFirstFieldRef.current || signupHeadingRef.current
          : loginFirstFieldRef.current || loginHeadingRef.current;
        target?.focus({ preventScroll: true });
      } else {
        const target = isSignup
          ? mobileSignupFirstFieldRef.current
          : mobileLoginFirstFieldRef.current;
        target?.focus({ preventScroll: true });
      }
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [mode, isSignup, prefersReduced]);

  // RTL-aware physical direction multiplier so card fan & slide mirror cleanly in Arabic
  const dirSign = isRTL ? -1 : 1;
  const panelSlideX = isSignup ? (isRTL ? '-100%' : '100%') : '0%';
  const formEnterDelay = prefersReduced ? 0 : 0.22;

  return (
    <motion.div
      dir={dir}
      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.985, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.99, y: -10 }}
      transition={{ duration: prefersReduced ? 0.08 : 0.28, ease: FAST_EASE }}
      className="min-h-screen w-full bg-[#EEF2F7] md:p-4 lg:p-6 flex items-center justify-center overflow-x-hidden"
    >
      {/* Unified Auth Stage (overflow-hidden prevents any horizontal scrollbar during slide) */}
      <div
        dir={dir}
        className="relative w-full max-w-[1220px] min-h-screen md:min-h-[620px] md:h-[min(88vh,760px)] bg-white md:rounded-[38px] md:border md:border-[#E2E8F0] md:shadow-[0_28px_80px_-28px_rgba(15,23,42,0.2)] overflow-hidden"
      >
        {/* Top-End Circular Close Button (shared Button system, logical end-positioning for LTR & RTL) */}
        <div className="absolute top-3 end-3 md:top-5 md:end-5 z-40">
          <Button
            type="button"
            variant="icon"
            size="icon"
            onClick={onBackToLanding}
            tooltip={isRTL ? 'العودة للرئيسية' : 'Back to home'}
            aria-label={isRTL ? 'إغلاق والعودة إلى الصفحة الرئيسية' : 'Close and return to landing page'}
            icon={<X className="w-4 h-4" />}
            className="bg-white/95 shadow-sm"
          />
        </div>

        {/* =====================================================================
            MOBILE VIEW (< md, 360px - 390px):
            No split screen or covering panel. Compact gradient header + 1 mini card
            above the fold so form, CTA, and Demo Store button stay immediately reachable.
            ===================================================================== */}
        <div className="md:hidden min-h-screen flex flex-col bg-white">
          <div className="relative overflow-hidden bg-gradient-to-br from-[#1D63ED] via-[#1447B8] to-[#0F172A] px-4 pt-3.5 pb-4 text-white shrink-0">
            <div className="absolute -top-12 -end-12 w-36 h-36 rounded-full bg-white/10 pointer-events-none" />
            <div className="flex items-center justify-between pe-12">
              <WaslaLogo size="sm" variant="light" />
            </div>

            {/* Single compact real-data preview card on mobile header */}
            <div className="mt-3 rounded-2xl bg-white/12 backdrop-blur-md border border-white/20 px-3.5 py-2.5 flex items-center justify-between gap-3">
              {isSignup ? (
                <>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-[11px] text-blue-100">
                      <BidiText className="font-mono font-bold text-white">
                        {latestOrder.id}
                      </BidiText>
                      <span>·</span>
                      <span className="truncate">{latestOrder.customerName}</span>
                    </div>
                    <p className="text-xs font-semibold text-white mt-0.5 truncate">
                      {localizeCity(latestOrder.city, lang)} ·{' '}
                      <CurrencyText amount={latestOrder.total} />
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-amber-400/20 border border-amber-200/30 text-[11px] font-semibold text-amber-100 shrink-0">
                    {statusLabel(latestOrder.status)}
                  </span>
                </>
              ) : (
                <>
                  <div className="min-w-0">
                    <p className="text-[11px] text-blue-100 truncate">
                      {isRTL ? 'المتجر التجريبي · ملخص المبيعات' : 'Demo Store · Live Summary'}
                    </p>
                    <p className="text-sm font-bold text-white mt-0.5 tabular-nums">
                      <CurrencyText amount={metrics.totalRevenue} />
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-400/20 border border-emerald-200/30 text-[11px] font-semibold text-emerald-100 shrink-0">
                    <TrendingUp className="w-3 h-3" />
                    <BidiText>{metrics.totalOrders}</BidiText>
                    <span>{isRTL ? 'طلب' : 'orders'}</span>
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex-1 flex flex-col justify-start pt-1 pb-6">
            <AnimatePresence mode="wait">
              {isSignup ? (
                <motion.div
                  key="mobile-signup"
                  initial={prefersReduced ? { opacity: 0 } : { opacity: 0, x: 16 * dirSign }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: -16 * dirSign }}
                  transition={{ duration: prefersReduced ? 0.08 : 0.2, ease: FAST_EASE }}
                  className="flex-1 flex"
                >
                  <SignupFormPanel
                    onBackToLanding={onBackToLanding}
                    onOpenLogin={() => onSwitchMode('login')}
                    onAuthSuccess={onAuthSuccess}
                    sharedEmail={sharedEmail}
                    onSharedEmailChange={setSharedEmail}
                    firstFieldRef={mobileSignupFirstFieldRef}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="mobile-login"
                  initial={prefersReduced ? { opacity: 0 } : { opacity: 0, x: -16 * dirSign }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: 16 * dirSign }}
                  transition={{ duration: prefersReduced ? 0.08 : 0.2, ease: FAST_EASE }}
                  className="flex-1 flex"
                >
                  <LoginFormPanel
                    onBackToLanding={onBackToLanding}
                    onOpenSignup={() => onSwitchMode('signup')}
                    onLoginSuccess={onAuthSuccess}
                    sharedEmail={sharedEmail}
                    onSharedEmailChange={setSharedEmail}
                    firstFieldRef={mobileLoginFirstFieldRef}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* =====================================================================
            DESKTOP SPLIT STAGE (md+):
            LTR: Visual Panel starts on LEFT (start-0), Login on RIGHT; sliding
                 panel -> RIGHT reveals Signup on LEFT.
            RTL: Logical start-0 places Visual Panel on RIGHT, Login on LEFT;
                 sliding panel -> LEFT (-100%) reveals Signup on RIGHT.
            ===================================================================== */}
        <div className="hidden md:grid grid-cols-2 h-full min-h-[620px] relative">
          {/* Column 1 (start side): Create Account Form Slot */}
          <motion.div
            ref={signupSlotRef}
            initial={false}
            animate={
              prefersReduced
                ? { opacity: isSignup ? 1 : 0 }
                : {
                    opacity: isSignup ? 1 : 0,
                    x: isSignup ? 0 : -18 * dirSign,
                  }
            }
            transition={
              prefersReduced
                ? { duration: 0.01 }
                : {
                    duration: isSignup ? 0.48 : 0.24,
                    delay: isSignup ? formEnterDelay : 0,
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
              sharedEmail={sharedEmail}
              onSharedEmailChange={setSharedEmail}
              firstFieldRef={signupFirstFieldRef}
              headingRef={signupHeadingRef}
            />
          </motion.div>

          {/* Column 2 (end side): Sign In Form Slot */}
          <motion.div
            ref={loginSlotRef}
            initial={false}
            animate={
              prefersReduced
                ? { opacity: !isSignup ? 1 : 0 }
                : {
                    opacity: !isSignup ? 1 : 0,
                    x: !isSignup ? 0 : 18 * dirSign,
                  }
            }
            transition={
              prefersReduced
                ? { duration: 0.01 }
                : {
                    duration: !isSignup ? 0.48 : 0.24,
                    delay: !isSignup ? formEnterDelay : 0,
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
              sharedEmail={sharedEmail}
              onSharedEmailChange={setSharedEmail}
              firstFieldRef={loginFirstFieldRef}
              headingRef={loginHeadingRef}
            />
          </motion.div>

          {/* Sliding Visual Panel (800ms pure transform glide across start <-> end) */}
          <motion.div
            initial={false}
            animate={{ x: panelSlideX }}
            transition={
              prefersReduced
                ? { duration: 0.01 }
                : { duration: PANEL_SLIDE_DURATION, ease: PANEL_SLIDE_EASE }
            }
            aria-hidden="true"
            className="absolute inset-y-0 start-0 w-1/2 p-3 z-20 transform-gpu will-change-transform"
          >
            <div className="relative h-full w-full rounded-[34px] overflow-hidden bg-gradient-to-br from-[#1D63ED] via-[#1346B5] to-[#0B1736] p-7 lg:p-9 flex flex-col justify-between shadow-[0_24px_65px_-20px_rgba(15,23,42,0.45)]">
              {/* Crisp subtle geometric grid + depth radials (no blur filter during GPU slide) */}
              <div className="absolute inset-0 pointer-events-none opacity-20">
                <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <pattern
                      id="wasla-auth-panel-grid"
                      width="44"
                      height="44"
                      patternUnits="userSpaceOnUse"
                    >
                      <path
                        d="M 44 0 L 0 0 0 44"
                        fill="none"
                        stroke="rgba(255,255,255,0.22)"
                        strokeWidth="1"
                      />
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#wasla-auth-panel-grid)" />
                </svg>
              </div>
              <div className="absolute -top-24 -end-24 w-96 h-96 rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(56,189,248,0.34)_0%,transparent_70%)]" />
              <div className="absolute -bottom-28 -start-20 w-96 h-96 rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(99,102,241,0.36)_0%,transparent_70%)]" />

              {/* Top Brand & Contextual Headline */}
              <div className="relative z-10 space-y-4">
                <WaslaLogo size="sm" variant="light" />

                <div className="relative min-h-[96px]">
                  <motion.div
                    initial={false}
                    animate={
                      prefersReduced
                        ? { opacity: !isSignup ? 1 : 0 }
                        : { opacity: !isSignup ? 1 : 0, y: !isSignup ? 0 : -10 }
                    }
                    transition={{
                      duration: prefersReduced ? 0.08 : 0.36,
                      delay: !isSignup && !prefersReduced ? 0.14 : 0,
                      ease: FAST_EASE,
                    }}
                    className={!isSignup ? 'relative' : 'absolute inset-0 pointer-events-none'}
                  >
                    <p className="text-xs font-medium tracking-wide text-blue-100/90 mb-1.5">
                      {isRTL ? 'لوحة متابعة المبيعات والطلبات' : 'Merchant Command Center'}
                    </p>
                    <h2 className="font-display text-2xl lg:text-[28px] font-bold text-white tracking-tight leading-[1.2] text-balance">
                      {isRTL
                        ? 'كل طلباتك، البث المباشر، ومبيعاتك في شاشة واحدة.'
                        : 'Every order, live drop, and EGP metric in one calm view.'}
                    </h2>
                  </motion.div>

                  <motion.div
                    initial={false}
                    animate={
                      prefersReduced
                        ? { opacity: isSignup ? 1 : 0 }
                        : { opacity: isSignup ? 1 : 0, y: isSignup ? 0 : 10 }
                    }
                    transition={{
                      duration: prefersReduced ? 0.08 : 0.36,
                      delay: isSignup && !prefersReduced ? 0.14 : 0,
                      ease: FAST_EASE,
                    }}
                    className={isSignup ? 'relative' : 'absolute inset-0 pointer-events-none'}
                  >
                    <p className="text-xs font-medium tracking-wide text-blue-100/90 mb-1.5">
                      {isRTL ? 'إعداد المتجر بالجنيه المصري' : 'New Storefront Setup'}
                    </p>
                    <h2 className="font-display text-2xl lg:text-[28px] font-bold text-white tracking-tight leading-[1.2] text-balance">
                      {isRTL
                        ? 'استقبل أول أوردر من إنستجرام أو واتساب في ثوانٍ.'
                        : 'Capture your first Instagram or WhatsApp order in seconds.'}
                    </h2>
                  </motion.div>
                </div>
              </div>

              {/* 3 Stacked Floating Cards (travel with panel + 60ms progressive stagger + 8px settle) */}
              <div className="relative z-10 my-2 flex items-center justify-center">
                <div className="relative w-full max-w-[390px] h-[278px] lg:h-[296px] scale-[0.9] lg:scale-100 origin-center">
                  {/* Card 1: Analytics Card (Back Layer — 180ms behind panel, +8px settle) */}
                  <motion.div
                    initial={false}
                    animate={
                      prefersReduced
                        ? {
                            x: -36 * dirSign,
                            y: -14,
                            scale: 0.9,
                            rotate: -7 * dirSign,
                          }
                        : {
                            x: (isSignup ? -44 : -36) * dirSign,
                            y: isSignup ? -18 : -10,
                            scale: isSignup ? 0.91 : 0.89,
                            rotate: (isSignup ? -9 : -6) * dirSign,
                          }
                    }
                    transition={
                      prefersReduced
                        ? { duration: 0.01 }
                        : { duration: 0.82, delay: 0.18, ease: PANEL_SLIDE_EASE }
                    }
                    style={{ zIndex: 10 }}
                    className="absolute inset-x-8 top-0 bg-slate-900 text-white rounded-2xl p-4 border border-white/15 shadow-[0_20px_45px_-16px_rgba(15,23,42,0.65)] transform-gpu will-change-transform"
                  >
                    <div className="flex items-center justify-between text-[11px] text-blue-200">
                      <span className="inline-flex items-center gap-1.5 font-semibold">
                        <BarChart3 className="w-3.5 h-3.5 text-sky-300" />
                        {isRTL ? 'تحليلات المتجر' : 'Store Analytics'}
                      </span>
                      <span className="font-mono font-semibold text-emerald-300 tabular-nums">
                        <BidiText>{metrics.collectionRate}%</BidiText>{' '}
                        {isRTL ? 'تحصيل' : 'paid'}
                      </span>
                    </div>
                    <div className="mt-2.5 flex items-end justify-between gap-3">
                      <div>
                        <p className="text-[11px] text-slate-400">
                          {isRTL ? 'إجمالي المبيعات' : 'Active Revenue'}
                        </p>
                        <p className="font-display text-base font-bold text-white tabular-nums">
                          <CurrencyText amount={metrics.totalRevenue} />
                        </p>
                      </div>
                      <div className="flex items-end gap-1 h-8" aria-hidden="true">
                        <span className="w-2 h-3 rounded-sm bg-blue-400/50" />
                        <span className="w-2 h-5 rounded-sm bg-blue-400/70" />
                        <span className="w-2 h-4 rounded-sm bg-blue-400/60" />
                        <span className="w-2 h-7 rounded-sm bg-sky-300" />
                        <span className="w-2 h-8 rounded-sm bg-emerald-400" />
                      </div>
                    </div>
                  </motion.div>

                  {/* Card 2: New Order Card #WSL-4084 (Comes to front on Signup — 120ms behind panel, 8px settle) */}
                  <motion.div
                    initial={false}
                    animate={
                      prefersReduced
                        ? {
                            x: isSignup ? 0 : 42 * dirSign,
                            y: isSignup ? 58 : 8,
                            scale: isSignup ? 1 : 0.93,
                            rotate: isSignup ? 0 : 7 * dirSign,
                          }
                        : {
                            x: isSignup ? 0 : 42 * dirSign,
                            y: isSignup ? 58 : 16,
                            scale: isSignup ? 1 : 0.93,
                            rotate: isSignup ? -1 * dirSign : 7 * dirSign,
                          }
                    }
                    transition={
                      prefersReduced
                        ? { duration: 0.01 }
                        : { duration: 0.82, delay: 0.12, ease: PANEL_SLIDE_EASE }
                    }
                    style={{ zIndex: isSignup ? 30 : 20 }}
                    className="absolute inset-x-6 top-2 bg-[#F8FAFF] rounded-2xl p-4 lg:p-5 border-2 border-white shadow-[0_24px_55px_-18px_rgba(15,23,42,0.5)] transform-gpu will-change-transform"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 text-[#1552CC] border border-blue-200/80 text-[11px] font-bold">
                          <Sparkles className="w-3 h-3" />
                          {isRTL ? 'طلب جديد' : 'New Order'}
                        </span>
                        <BidiText className="font-mono text-xs font-bold text-slate-900">
                          {latestOrder.id}
                        </BidiText>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-semibold">
                        {statusLabel(latestOrder.status)}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-display text-base font-bold text-slate-900 truncate">
                          {latestOrder.customerName}
                        </p>
                        <p className="text-xs text-slate-600 mt-0.5 truncate">
                          {localizeCity(latestOrder.city, lang)} ·{' '}
                          {isRTL ? '٢ منتج · إنستا باي' : '2 items · InstaPay'}
                        </p>
                      </div>
                      <p className="font-mono text-sm font-bold text-[#1D63ED] shrink-0 tabular-nums">
                        <CurrencyText amount={latestOrder.total} />
                      </p>
                    </div>

                    <div className="mt-3.5 pt-2.5 border-t border-blue-100 flex items-center justify-between text-[11px] text-slate-600">
                      <span className="inline-flex items-center gap-1.5 text-slate-700 font-medium">
                        <Instagram className="w-3.5 h-3.5 text-pink-600" />
                        <span>Instagram</span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {isRTL ? 'مدفوع' : 'Paid'}
                      </span>
                    </div>
                  </motion.div>

                  {/* Card 3: Mini Dashboard Card (Comes to front on Login — 60ms behind panel, 8px settle) */}
                  <motion.div
                    initial={false}
                    animate={
                      prefersReduced
                        ? {
                            x: isSignup ? -28 * dirSign : 0,
                            y: isSignup ? 14 : 66,
                            scale: isSignup ? 0.93 : 1,
                            rotate: isSignup ? -5 * dirSign : 0,
                          }
                        : {
                            x: isSignup ? -28 * dirSign : 0,
                            y: isSignup ? 6 : 66,
                            scale: isSignup ? 0.93 : 1,
                            rotate: isSignup ? -5 * dirSign : 1 * dirSign,
                          }
                    }
                    transition={
                      prefersReduced
                        ? { duration: 0.01 }
                        : { duration: 0.82, delay: 0.06, ease: PANEL_SLIDE_EASE }
                    }
                    style={{ zIndex: isSignup ? 20 : 30 }}
                    className="absolute inset-x-6 top-2 bg-white rounded-2xl p-4 lg:p-5 border-2 border-white shadow-[0_26px_60px_-18px_rgba(15,23,42,0.55)] transform-gpu will-change-transform"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-7 h-7 rounded-lg bg-blue-50 text-[#1D63ED] flex items-center justify-center shrink-0">
                          <Store className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[11px] font-medium text-slate-500 truncate">
                            {isRTL ? 'المتجر التجريبي' : 'Demo Store'}
                          </p>
                          <p className="font-display text-base lg:text-lg font-bold text-slate-900 leading-tight tabular-nums">
                            <CurrencyText amount={metrics.totalRevenue} />
                          </p>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 text-[11px] font-semibold border border-emerald-200/80 shrink-0 tabular-nums">
                        <TrendingUp className="w-3 h-3" />
                        <BidiText>{metrics.totalOrders}</BidiText>
                        <span>{isRTL ? 'طلب' : 'orders'}</span>
                      </span>
                    </div>

                    <div className="h-14 w-full mt-2.5">
                      <svg
                        viewBox="0 0 320 64"
                        className="w-full h-full overflow-visible"
                        fill="none"
                      >
                        <defs>
                          <linearGradient id="authMiniDashFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#1D63ED" stopOpacity="0.2" />
                            <stop offset="100%" stopColor="#1D63ED" stopOpacity="0" />
                          </linearGradient>
                        </defs>
                        <path
                          d="M 0 52 C 42 46, 70 32, 112 36 C 154 40, 182 18, 224 22 C 264 26, 290 10, 320 6 L 320 64 L 0 64 Z"
                          fill="url(#authMiniDashFill)"
                        />
                        <path
                          d="M 0 52 C 42 46, 70 32, 112 36 C 154 40, 182 18, 224 22 C 264 26, 290 10, 320 6"
                          stroke="#1D63ED"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                        />
                      </svg>
                    </div>

                    <div className="mt-2 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-600 tabular-nums">
                      <span>
                        {isRTL ? 'تم التسليم:' : 'Delivered:'}{' '}
                        <strong className="text-slate-900">
                          <BidiText>{metrics.deliveredCount}</BidiText>
                        </strong>
                      </span>
                      <span className="font-mono font-semibold text-slate-700">
                        {currencyUnit(lang)}
                      </span>
                    </div>
                  </motion.div>
                </div>
              </div>

              {/* Footer Cities & Quick State Label */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 text-xs text-blue-100/90 border-t border-white/15 pt-3.5">
                <span>
                  {isRTL
                    ? 'القاهرة · الإسكندرية · الجيزة · المنصورة'
                    : 'Cairo · Alexandria · Giza · Mansoura'}
                </span>
                <span className="font-mono font-semibold text-white/95">
                  {currencyUnit(lang)}
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
