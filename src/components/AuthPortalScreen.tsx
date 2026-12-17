import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';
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

  // Detect fine desktop pointer (parallax & hover disabled on touch/mobile viewports)
  const [isDesktopPointer, setIsDesktopPointer] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 768px)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 768px)');
    const sync = () => setIsDesktopPointer(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Pause idle float & hover during the login/signup panel slide so cards travel cleanly with 60ms stagger
  const [isSliding, setIsSliding] = useState(false);
  const isFirstModeRender = useRef(true);

  useEffect(() => {
    if (isFirstModeRender.current) {
      isFirstModeRender.current = false;
      return;
    }
    if (prefersReduced) {
      setIsSliding(false);
      return;
    }
    setIsSliding(true);
    const timer = window.setTimeout(() => {
      setIsSliding(false);
    }, 980);
    return () => window.clearTimeout(timer);
  }, [mode, prefersReduced]);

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
      className="min-h-screen w-full bg-[#EEF2F7] md:p-4 lg:p-5 flex items-center justify-center overflow-x-hidden"
    >
      {/* Unified Auth Stage (overflow-hidden prevents any horizontal scrollbar during slide) */}
      <div
        dir={dir}
        className="relative w-full max-w-[1200px] min-h-screen md:min-h-[600px] md:h-[min(92vh,740px)] bg-white md:rounded-[36px] md:border md:border-[#E2E8F0] md:shadow-[0_28px_80px_-28px_rgba(15,23,42,0.2)] overflow-hidden"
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

            {/* Single compact real-data preview card on mobile header (smaller 4px idle float only, no hover/parallax) */}
            <motion.div
              animate={
                prefersReduced || isSliding
                  ? { y: 0 }
                  : { y: [0, -2, 0, 2, 0] }
              }
              transition={
                prefersReduced || isSliding
                  ? { duration: 0.2, ease: 'easeOut' }
                  : { duration: 5.8, ease: 'easeInOut', repeat: Infinity }
              }
              className="mt-3 rounded-2xl bg-white/12 backdrop-blur-md border border-white/20 px-3.5 py-2.5 flex items-center justify-between gap-3 transform-gpu will-change-transform"
            >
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
            </motion.div>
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
        <div className="hidden md:grid grid-cols-2 h-full min-h-[600px] relative">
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
            className={`h-full overflow-y-auto block transform-gpu will-change-transform ${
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
            className={`h-full overflow-y-auto block transform-gpu will-change-transform ${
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

          {/* Sliding Visual Panel (fixed on active visual half while form column scrolls independently) */}
          <AuthVisualPanel
            isSignup={isSignup}
            isSliding={isSliding}
            isDesktopPointer={isDesktopPointer}
            prefersReduced={Boolean(prefersReduced)}
            dirSign={dirSign}
            panelSlideX={panelSlideX}
            isRTL={isRTL}
            lang={lang}
            metrics={metrics}
            latestOrder={latestOrder}
            statusLabel={statusLabel}
          />
        </div>
      </div>
    </motion.div>
  );
}

type CardId = 'analytics' | 'order' | 'dashboard';

interface AuthVisualPanelProps {
  isSignup: boolean;
  isSliding: boolean;
  isDesktopPointer: boolean;
  prefersReduced: boolean;
  dirSign: 1 | -1;
  panelSlideX: string;
  isRTL: boolean;
  lang: 'ar' | 'en';
  metrics: ReturnType<typeof computeStoreMetrics>;
  latestOrder: (typeof DEMO_ORDERS)[number];
  statusLabel: (status: (typeof DEMO_ORDERS)[number]['status']) => string;
}

function AuthVisualPanel({
  isSignup,
  isSliding,
  isDesktopPointer,
  prefersReduced,
  dirSign,
  panelSlideX,
  isRTL,
  lang,
  metrics,
  latestOrder,
  statusLabel,
}: AuthVisualPanelProps) {
  const panelSurfaceRef = useRef<HTMLDivElement>(null);
  const [hoveredCard, setHoveredCard] = useState<CardId | null>(null);

  const allowInteractiveMotion = isDesktopPointer && !prefersReduced && !isSliding;

  // Cursor normalized coordinates (-1..1) & subtle cursor-following glow (compositor only)
  const rawPointerX = useMotionValue(0);
  const rawPointerY = useMotionValue(0);
  const rawGlowX = useMotionValue(0);
  const rawGlowY = useMotionValue(0);
  const rawGlowOpacity = useMotionValue(0);

  const springConfig = { stiffness: 125, damping: 22, mass: 0.65 };
  const smoothPointerX = useSpring(rawPointerX, springConfig);
  const smoothPointerY = useSpring(rawPointerY, springConfig);
  const smoothGlowX = useSpring(rawGlowX, { stiffness: 160, damping: 24, mass: 0.5 });
  const smoothGlowY = useSpring(rawGlowY, { stiffness: 160, damping: 24, mass: 0.5 });
  const smoothGlowOpacity = useSpring(rawGlowOpacity, { stiffness: 180, damping: 26 });

  // Depth weights smoothly adapt when front/middle roles swap between Login & Signup
  const orderDepthTarget = isSignup ? 12 : 7;
  const dashboardDepthTarget = isSignup ? 7 : 12;
  const orderDepth = useSpring(orderDepthTarget, { stiffness: 120, damping: 22 });
  const dashboardDepth = useSpring(dashboardDepthTarget, { stiffness: 120, damping: 22 });
  const analyticsDepth = -4; // Back card moves slightly away for crisp 3D depth separation

  useEffect(() => {
    orderDepth.set(orderDepthTarget);
    dashboardDepth.set(dashboardDepthTarget);
  }, [orderDepth, orderDepthTarget, dashboardDepth, dashboardDepthTarget]);

  // Clear hover & return parallax to rest whenever panel slides or interactive motion turns off
  useEffect(() => {
    if (!allowInteractiveMotion) {
      setHoveredCard(null);
      rawPointerX.set(0);
      rawPointerY.set(0);
      rawGlowOpacity.set(0);
    }
  }, [allowInteractiveMotion, rawPointerX, rawPointerY, rawGlowOpacity]);

  const analyticsParallaxX = useTransform(smoothPointerX, (vx) => vx * analyticsDepth);
  const analyticsParallaxY = useTransform(smoothPointerY, (vy) => vy * analyticsDepth);

  const orderParallaxX = useTransform(
    [smoothPointerX, orderDepth],
    ([vx, d]) => (vx as number) * (d as number)
  );
  const orderParallaxY = useTransform(
    [smoothPointerY, orderDepth],
    ([vy, d]) => (vy as number) * (d as number)
  );

  const dashboardParallaxX = useTransform(
    [smoothPointerX, dashboardDepth],
    ([vx, d]) => (vx as number) * (d as number)
  );
  const dashboardParallaxY = useTransform(
    [smoothPointerY, dashboardDepth],
    ([vy, d]) => (vy as number) * (d as number)
  );

  const handlePanelPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!allowInteractiveMotion || e.pointerType === 'touch') return;
    const rect = panelSurfaceRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;

    const relX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const relY = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    const normX = (relX - 0.5) * 2;
    const normY = (relY - 0.5) * 2;

    rawPointerX.set(normX);
    rawPointerY.set(normY);
    rawGlowX.set(e.clientX - rect.left - 160);
    rawGlowY.set(e.clientY - rect.top - 160);
    rawGlowOpacity.set(1);
  };

  const handlePanelPointerLeave = () => {
    setHoveredCard(null);
    rawPointerX.set(0);
    rawPointerY.set(0);
    rawGlowOpacity.set(0);
  };

  const cardHoverEnter = (id: CardId) => {
    if (!allowInteractiveMotion) return;
    setHoveredCard(id);
  };

  const cardHoverLeave = (id: CardId) => {
    setHoveredCard((curr) => (curr === id ? null : curr));
  };

  const getHoverState = (id: CardId) => {
    const isHovered = hoveredCard === id;
    const isOtherHovered = hoveredCard !== null && hoveredCard !== id;
    return {
      isHovered,
      scale: isHovered ? 1.03 : isOtherHovered ? 0.97 : 1,
      opacity: isOtherHovered ? 0.92 : 1,
      y: isHovered ? -4 : isOtherHovered ? 4 : 0,
    };
  };

  const analyticsHover = getHoverState('analytics');
  const orderHover = getHoverState('order');
  const dashboardHover = getHoverState('dashboard');

  // Idle float amplitudes: front card moves slightly more (10px), middle (8px), back (6px)
  // Mobile/coarse pointer (non-desktop): compact 4px idle float only
  const analyticsIdleAmp = isDesktopPointer ? 3 : 2;
  const orderIdleAmp = isDesktopPointer ? (isSignup ? 5 : 4) : 2;
  const dashboardIdleAmp = isDesktopPointer ? (isSignup ? 4 : 5) : 2;

  return (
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
      <div
        ref={panelSurfaceRef}
        onPointerMove={handlePanelPointerMove}
        onPointerLeave={handlePanelPointerLeave}
        className="relative h-full w-full rounded-[32px] overflow-hidden bg-gradient-to-br from-[#1D63ED] via-[#1346B5] to-[#0B1736] p-6 lg:p-7 flex flex-col justify-between gap-2 shadow-[0_24px_65px_-20px_rgba(15,23,42,0.45)]"
      >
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

        {/* Subtle desktop cursor-following soft panel glow (transform & opacity only) */}
        {isDesktopPointer && !prefersReduced && (
          <motion.div
            style={{
              x: smoothGlowX,
              y: smoothGlowY,
              opacity: smoothGlowOpacity,
            }}
            className="pointer-events-none absolute top-0 left-0 w-[320px] h-[320px] rounded-full bg-[radial-gradient(circle,rgba(147,197,253,0.22)_0%,rgba(56,189,248,0.09)_42%,transparent_72%)] transform-gpu will-change-transform"
          />
        )}

        {/* Top Brand & Contextual Headline */}
        <div className="relative z-10 space-y-2.5 shrink-0 pointer-events-none">
          <WaslaLogo size="sm" variant="light" />

          <div className="relative min-h-[76px]">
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
              <p className="text-xs font-medium tracking-wide text-blue-100/90 mb-1">
                {isRTL ? 'لوحة متابعة المبيعات والطلبات' : 'Merchant Command Center'}
              </p>
              <h2
                className={`font-display text-xl lg:text-2xl font-bold text-white leading-[1.28] ${
                  isRTL ? '' : 'tracking-tight'
                } text-balance`}
              >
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
              <p className="text-xs font-medium tracking-wide text-blue-100/90 mb-1">
                {isRTL ? 'إعداد المتجر بالجنيه المصري' : 'New Storefront Setup'}
              </p>
              <h2
                className={`font-display text-xl lg:text-2xl font-bold text-white leading-[1.28] ${
                  isRTL ? '' : 'tracking-tight'
                } text-balance`}
              >
                {isRTL
                  ? 'استقبل أول أوردر من إنستجرام أو واتساب في ثوانٍ.'
                  : 'Record your first Instagram or WhatsApp order in seconds.'}
              </h2>
            </motion.div>
          </div>
        </div>

        {/* 3 Stacked Floating Cards (pointer events strictly on the card faces themselves) */}
        <div className="relative z-10 my-auto shrink-0 flex items-center justify-center pointer-events-none">
          <div className="relative w-full max-w-[380px] h-[228px] lg:h-[244px] scale-[0.84] lg:scale-[0.93] origin-center pointer-events-none">
            {/* =================================================================
                CARD 1: Analytics Card (Back Layer — 180ms behind panel)
                ================================================================= */}
            <motion.div
              initial={false}
              animate={
                prefersReduced
                  ? {
                      x: -32 * dirSign,
                      y: -12,
                      scale: 0.9,
                      rotate: -7 * dirSign,
                      zIndex: 10,
                    }
                  : {
                      x: (isSignup ? -36 : -30) * dirSign,
                      y: isSignup ? -14 : -8,
                      scale: isSignup ? 0.91 : 0.89,
                      rotate: (isSignup ? -8 : -6) * dirSign,
                      zIndex: analyticsHover.isHovered ? 45 : 10,
                    }
              }
              transition={
                prefersReduced
                  ? { duration: 0.01 }
                  : {
                      duration: 0.82,
                      delay: 0.18,
                      ease: PANEL_SLIDE_EASE,
                      zIndex: { delay: analyticsHover.isHovered ? 0 : 0.14 },
                    }
              }
              className="absolute inset-x-8 top-0 pointer-events-none transform-gpu will-change-transform"
            >
              <motion.div
                style={{
                  x: allowInteractiveMotion ? analyticsParallaxX : 0,
                  y: allowInteractiveMotion ? analyticsParallaxY : 0,
                }}
                className="pointer-events-none transform-gpu will-change-transform"
              >
                <motion.div
                  animate={
                    prefersReduced || isSliding
                      ? { y: 0, rotate: 0 }
                      : {
                          y: [0, -analyticsIdleAmp * 0.6, analyticsIdleAmp, -analyticsIdleAmp, 0],
                          rotate: isDesktopPointer
                            ? [0, 0.25 * dirSign, -0.3 * dirSign, 0.2 * dirSign, 0]
                            : 0,
                        }
                  }
                  transition={
                    prefersReduced || isSliding
                      ? { duration: 0.22, ease: 'easeOut' }
                      : { duration: 6.8, delay: 0.35, ease: 'easeInOut', repeat: Infinity }
                  }
                  className="pointer-events-none transform-gpu will-change-transform"
                >
                  <motion.div
                    onPointerEnter={() => cardHoverEnter('analytics')}
                    onPointerLeave={() => cardHoverLeave('analytics')}
                    animate={
                      prefersReduced
                        ? { scale: 1, opacity: 1, y: 0 }
                        : {
                            scale: analyticsHover.scale,
                            opacity: analyticsHover.opacity,
                            y: analyticsHover.y,
                          }
                    }
                    transition={{ duration: 0.24, ease: FAST_EASE }}
                    className="relative pointer-events-auto cursor-default bg-slate-900 text-white rounded-2xl p-3.5 border border-white/15 shadow-[0_20px_45px_-16px_rgba(15,23,42,0.65)] transform-gpu will-change-transform"
                  >
                    {/* Compositor-only deeper shadow layer on hover */}
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute -inset-px rounded-2xl shadow-[0_34px_75px_-12px_rgba(8,14,34,0.82)] transition-opacity duration-200 ${
                        analyticsHover.isHovered ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                    <div className="relative z-10 flex items-center justify-between text-[11px] text-blue-200">
                      <span className="inline-flex items-center gap-1.5 font-semibold">
                        <BarChart3 className="w-3.5 h-3.5 text-sky-300" />
                        {isRTL ? 'تحليلات المتجر' : 'Store Analytics'}
                      </span>
                      <span className="font-mono font-semibold text-emerald-300 tabular-nums">
                        <BidiText>{metrics.collectionRate}%</BidiText>{' '}
                        {isRTL ? 'تحصيل' : 'paid'}
                      </span>
                    </div>
                    <div className="relative z-10 mt-2 flex items-end justify-between gap-3">
                      <div>
                        <p className="text-[11px] text-slate-400">
                          {isRTL ? 'إجمالي المبيعات' : 'Active Revenue'}
                        </p>
                        <p className="font-display text-base font-bold text-white tabular-nums">
                          <CurrencyText amount={metrics.totalRevenue} />
                        </p>
                      </div>
                      <div className="flex items-end gap-1 h-7" aria-hidden="true">
                        <span className="w-2 h-2.5 rounded-sm bg-blue-400/50" />
                        <span className="w-2 h-4 rounded-sm bg-blue-400/70" />
                        <span className="w-2 h-3.5 rounded-sm bg-blue-400/60" />
                        <span className="w-2 h-6 rounded-sm bg-sky-300" />
                        <span className="w-2 h-7 rounded-sm bg-emerald-400" />
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              </motion.div>
            </motion.div>

            {/* =================================================================
                CARD 2: New Order Card #WSL-4084 (Front on Signup — 120ms behind panel)
                ================================================================= */}
            <motion.div
              initial={false}
              animate={
                prefersReduced
                  ? {
                      x: isSignup ? 0 : 36 * dirSign,
                      y: isSignup ? 36 : 4,
                      scale: isSignup ? 1 : 0.93,
                      rotate: isSignup ? 0 : 7 * dirSign,
                      zIndex: isSignup ? 30 : 20,
                    }
                  : {
                      x: isSignup ? 0 : 36 * dirSign,
                      y: isSignup ? 36 : 12,
                      scale: isSignup ? 1 : 0.93,
                      rotate: isSignup ? -1 * dirSign : 7 * dirSign,
                      zIndex: orderHover.isHovered ? 45 : isSignup ? 30 : 20,
                    }
              }
              transition={
                prefersReduced
                  ? { duration: 0.01 }
                  : {
                      duration: 0.82,
                      delay: 0.12,
                      ease: PANEL_SLIDE_EASE,
                      zIndex: { delay: orderHover.isHovered ? 0 : 0.14 },
                    }
              }
              className="absolute inset-x-6 top-2 pointer-events-none transform-gpu will-change-transform"
            >
              <motion.div
                style={{
                  x: allowInteractiveMotion ? orderParallaxX : 0,
                  y: allowInteractiveMotion ? orderParallaxY : 0,
                }}
                className="pointer-events-none transform-gpu will-change-transform"
              >
                <motion.div
                  animate={
                    prefersReduced || isSliding
                      ? { y: 0, rotate: 0 }
                      : {
                          y: [0, orderIdleAmp, 0, -orderIdleAmp, 0],
                          rotate: isDesktopPointer
                            ? [0, -0.42 * dirSign, 0, 0.42 * dirSign, 0]
                            : 0,
                        }
                  }
                  transition={
                    prefersReduced || isSliding
                      ? { duration: 0.22, ease: 'easeOut' }
                      : { duration: 6.1, ease: 'easeInOut', repeat: Infinity }
                  }
                  className="pointer-events-none transform-gpu will-change-transform"
                >
                  <motion.div
                    onPointerEnter={() => cardHoverEnter('order')}
                    onPointerLeave={() => cardHoverLeave('order')}
                    animate={
                      prefersReduced
                        ? { scale: 1, opacity: 1, y: 0 }
                        : {
                            scale: orderHover.scale,
                            opacity: orderHover.opacity,
                            y: orderHover.y,
                          }
                    }
                    transition={{ duration: 0.24, ease: FAST_EASE }}
                    className="relative pointer-events-auto cursor-default bg-[#F8FAFF] rounded-2xl p-3.5 lg:p-4 border-2 border-white shadow-[0_24px_55px_-18px_rgba(15,23,42,0.5)] transform-gpu will-change-transform"
                  >
                    {/* Compositor-only deeper shadow layer on hover */}
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute -inset-px rounded-2xl shadow-[0_36px_80px_-14px_rgba(15,23,42,0.68)] transition-opacity duration-200 ${
                        orderHover.isHovered ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                    <div className="relative z-10 flex items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-1.5 min-w-0">
                        <span className="relative inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 text-[#1552CC] border border-blue-200/80 text-[11px] font-bold shrink-0">
                          {!prefersReduced && (
                            <motion.span
                              aria-hidden="true"
                              initial={{ scale: 1, opacity: 0 }}
                              animate={{ scale: [1, 1.3], opacity: [0.65, 0] }}
                              transition={{
                                duration: 1.2,
                                delay: 1.4,
                                repeat: Infinity,
                                repeatDelay: 4.9,
                                ease: 'easeOut',
                              }}
                              className="pointer-events-none absolute -inset-0.5 rounded-full border border-[#1D63ED]/55 bg-[#1D63ED]/15 transform-gpu will-change-transform"
                            />
                          )}
                          <Sparkles className="relative z-10 w-3 h-3" />
                          <span className="relative z-10">{isRTL ? 'طلب جديد' : 'New Order'}</span>
                        </span>
                        <BidiText className="font-mono text-xs font-bold text-slate-900 shrink-0">
                          {latestOrder.id}
                        </BidiText>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-semibold shrink-0">
                        {statusLabel(latestOrder.status)}
                      </span>
                    </div>

                    <div className="relative z-10 mt-2.5 flex items-center justify-between gap-3">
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

                    <div className="relative z-10 mt-2.5 pt-2 border-t border-blue-100 flex items-center justify-between text-[11px] text-slate-600">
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
                </motion.div>
              </motion.div>
            </motion.div>

            {/* =================================================================
                CARD 3: Mini Dashboard Card (Front on Login — 60ms behind panel)
                ================================================================= */}
            <motion.div
              initial={false}
              animate={
                prefersReduced
                  ? {
                      x: isSignup ? -24 * dirSign : 0,
                      y: isSignup ? 10 : 44,
                      scale: isSignup ? 0.93 : 1,
                      rotate: isSignup ? -5 * dirSign : 0,
                      zIndex: isSignup ? 20 : 30,
                    }
                  : {
                      x: isSignup ? -24 * dirSign : 0,
                      y: isSignup ? 2 : 44,
                      scale: isSignup ? 0.93 : 1,
                      rotate: isSignup ? -5 * dirSign : 1 * dirSign,
                      zIndex: dashboardHover.isHovered ? 45 : isSignup ? 20 : 30,
                    }
              }
              transition={
                prefersReduced
                  ? { duration: 0.01 }
                  : {
                      duration: 0.82,
                      delay: 0.06,
                      ease: PANEL_SLIDE_EASE,
                      zIndex: { delay: dashboardHover.isHovered ? 0 : 0.14 },
                    }
              }
              className="absolute inset-x-6 top-2 pointer-events-none transform-gpu will-change-transform"
            >
              <motion.div
                style={{
                  x: allowInteractiveMotion ? dashboardParallaxX : 0,
                  y: allowInteractiveMotion ? dashboardParallaxY : 0,
                }}
                className="pointer-events-none transform-gpu will-change-transform"
              >
                <motion.div
                  animate={
                    prefersReduced || isSliding
                      ? { y: 0, rotate: 0 }
                      : {
                          y: [0, -dashboardIdleAmp, 0, dashboardIdleAmp, 0],
                          rotate: isDesktopPointer
                            ? [0, 0.52 * dirSign, 0, -0.52 * dirSign, 0]
                            : 0,
                        }
                  }
                  transition={
                    prefersReduced || isSliding
                      ? { duration: 0.22, ease: 'easeOut' }
                      : { duration: 5.2, ease: 'easeInOut', repeat: Infinity }
                  }
                  className="pointer-events-none transform-gpu will-change-transform"
                >
                  <motion.div
                    onPointerEnter={() => cardHoverEnter('dashboard')}
                    onPointerLeave={() => cardHoverLeave('dashboard')}
                    animate={
                      prefersReduced
                        ? { scale: 1, opacity: 1, y: 0 }
                        : {
                            scale: dashboardHover.scale,
                            opacity: dashboardHover.opacity,
                            y: dashboardHover.y,
                          }
                    }
                    transition={{ duration: 0.24, ease: FAST_EASE }}
                    className="relative pointer-events-auto cursor-default bg-white rounded-2xl p-3.5 lg:p-4 border-2 border-white shadow-[0_26px_60px_-18px_rgba(15,23,42,0.55)] transform-gpu will-change-transform"
                  >
                    {/* Compositor-only deeper shadow layer on hover */}
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute -inset-px rounded-2xl shadow-[0_38px_82px_-14px_rgba(15,23,42,0.72)] transition-opacity duration-200 ${
                        dashboardHover.isHovered ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                    <div className="relative z-10 flex items-center justify-between gap-2">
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

                    <div className="relative z-10 h-12 w-full mt-2">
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
                        <motion.path
                          d="M 0 52 C 42 46, 70 32, 112 36 C 154 40, 182 18, 224 22 C 264 26, 290 10, 320 6 L 320 64 L 0 64 Z"
                          fill="url(#authMiniDashFill)"
                          initial={prefersReduced ? false : { opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{
                            duration: prefersReduced ? 0.01 : 0.55,
                            delay: prefersReduced ? 0 : 0.65,
                            ease: 'easeOut',
                          }}
                        />
                        <motion.path
                          d="M 0 52 C 42 46, 70 32, 112 36 C 154 40, 182 18, 224 22 C 264 26, 290 10, 320 6"
                          stroke="#1D63ED"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          initial={prefersReduced ? false : { pathLength: 0, opacity: 0.3 }}
                          animate={{ pathLength: 1, opacity: 1 }}
                          transition={{
                            pathLength: {
                              duration: prefersReduced ? 0.01 : 1.15,
                              delay: prefersReduced ? 0 : 0.25,
                              ease: [0.22, 1, 0.36, 1],
                            },
                            opacity: {
                              duration: prefersReduced ? 0.01 : 0.25,
                              delay: prefersReduced ? 0 : 0.25,
                            },
                          }}
                        />
                      </svg>
                    </div>

                    <div className="relative z-10 mt-1.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-600 tabular-nums">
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
                </motion.div>
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* Footer Cities & Quick State Label (pinned cleanly inside panel) */}
        <div className="relative z-10 shrink-0 flex flex-wrap items-center justify-between gap-3 text-xs text-blue-100/90 border-t border-white/15 pt-2.5 pointer-events-none">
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
  );
}
