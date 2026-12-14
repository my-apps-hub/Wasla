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
import { FAST_EASE } from './ui/SharedUI';
import { LoginFormPanel } from './LoginScreen';
import { SignupFormPanel } from './SignupView';

interface AuthPortalScreenProps {
  mode: 'login' | 'signup';
  onSwitchMode: (nextMode: 'login' | 'signup') => void;
  onBackToLanding: () => void;
  onAuthSuccess: (user: AuthUser) => void;
}

const SLIDE_SPRING = {
  type: 'spring' as const,
  stiffness: 200,
  damping: 26,
  mass: 0.95,
};

export function AuthPortalScreen({
  mode,
  onSwitchMode,
  onBackToLanding,
  onAuthSuccess,
}: AuthPortalScreenProps) {
  const prefersReduced = useReducedMotion();
  const isSignup = mode === 'signup';

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={prefersReduced ? undefined : { opacity: 0 }}
      transition={{ duration: 0.24, ease: FAST_EASE }}
      className="min-h-screen w-full bg-[#F1F5F9] lg:p-4 flex items-center justify-center"
    >
      {/* Unified Auth Stage (Physical LTR coordinates for predictable Left <-> Right panel glide) */}
      <div
        dir="ltr"
        className="relative w-full max-w-[1440px] min-h-screen lg:min-h-[calc(100vh-2rem)] bg-white lg:rounded-[28px] lg:border lg:border-[#E2E8F0] lg:shadow-[0_28px_80px_-32px_rgba(15,23,42,0.18)] overflow-hidden"
      >
        {/* Top-Right Close Button (matches reference clean exit affordance) */}
        <button
          type="button"
          onClick={onBackToLanding}
          aria-label="Close and return to landing page"
          className="hidden lg:flex fixed lg:absolute top-5 right-5 z-30 w-9 h-9 rounded-full bg-white/90 hover:bg-white border border-[#E2E8F0] text-slate-600 hover:text-slate-900 items-center justify-center shadow-sm transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Mobile / Tablet Single-Form Flow (< lg) */}
        <div className="lg:hidden min-h-screen">
          <AnimatePresence mode="wait">
            {isSignup ? (
              <motion.div
                key="mobile-signup"
                initial={prefersReduced ? false : { opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, x: -24 }}
                transition={{ duration: 0.25, ease: FAST_EASE }}
                className="min-h-screen"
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
                initial={prefersReduced ? false : { opacity: 0, x: -24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, x: 24 }}
                transition={{ duration: 0.25, ease: FAST_EASE }}
                className="min-h-screen"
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

        {/* Desktop Split Stage with Gliding Showcase Overlay (lg+) */}
        <div className="hidden lg:grid grid-cols-2 min-h-[calc(100vh-2rem)] relative">
          {/* Left Side Slot: Create Account Form (visible when sliding showcase glides to Right) */}
          <motion.div
            animate={
              prefersReduced
                ? { opacity: isSignup ? 1 : 0 }
                : {
                    opacity: isSignup ? 1 : 0.15,
                    x: isSignup ? 0 : -24,
                    scale: isSignup ? 1 : 0.985,
                  }
            }
            transition={{ duration: 0.36, ease: FAST_EASE }}
            aria-hidden={!isSignup}
            className={`min-h-full flex flex-col justify-center ${
              isSignup ? 'pointer-events-auto z-10' : 'pointer-events-none z-0'
            }`}
          >
            <SignupFormPanel
              onBackToLanding={onBackToLanding}
              onOpenLogin={() => onSwitchMode('login')}
              onAuthSuccess={onAuthSuccess}
            />
          </motion.div>

          {/* Right Side Slot: Sign In Form (visible when sliding showcase sits on Left) */}
          <motion.div
            animate={
              prefersReduced
                ? { opacity: !isSignup ? 1 : 0 }
                : {
                    opacity: !isSignup ? 1 : 0.15,
                    x: !isSignup ? 0 : 24,
                    scale: !isSignup ? 1 : 0.985,
                  }
            }
            transition={{ duration: 0.36, ease: FAST_EASE }}
            aria-hidden={isSignup}
            className={`min-h-full flex flex-col justify-center ${
              !isSignup ? 'pointer-events-auto z-10' : 'pointer-events-none z-0'
            }`}
          >
            <LoginFormPanel
              onBackToLanding={onBackToLanding}
              onOpenSignup={() => onSwitchMode('signup')}
              onLoginSuccess={onAuthSuccess}
            />
          </motion.div>

          {/* Sliding Visual Showcase Panel with Fanned Depth Cards (glides Left <-> Right) */}
          <motion.div
            initial={false}
            animate={{
              x: isSignup ? 'calc(100% + 16px)' : '0%',
            }}
            transition={prefersReduced ? { duration: 0.01 } : SLIDE_SPRING}
            style={{ left: '16px', width: 'calc(50% - 24px)' }}
            className="absolute top-4 bottom-4 z-20 rounded-[24px] overflow-hidden bg-gradient-to-br from-[#1D63ED] via-[#1346B5] to-[#0F172A] p-8 xl:p-12 flex flex-col justify-between shadow-[0_24px_65px_-20px_rgba(15,23,42,0.45)] will-change-transform"
          >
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

            {/* Ambient Breathing Depth Halos */}
            <motion.div
              animate={
                prefersReduced
                  ? undefined
                  : { scale: [1, 1.12, 1], opacity: [0.32, 0.48, 0.32] }
              }
              transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-sky-400/30 blur-3xl pointer-events-none"
            />
            <motion.div
              animate={
                prefersReduced
                  ? undefined
                  : { scale: [1, 1.14, 1], opacity: [0.22, 0.38, 0.22] }
              }
              transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
              className="absolute -bottom-28 -left-20 w-[24rem] h-[24rem] rounded-full bg-indigo-500/30 blur-3xl pointer-events-none"
            />

            {/* Header Copy */}
            <div className="relative z-10 max-w-lg">
              <AnimatePresence mode="wait">
                <motion.div
                  key={isSignup ? 'copy-signup' : 'copy-login'}
                  initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: -10 }}
                  transition={{ duration: 0.24, ease: FAST_EASE }}
                >
                  <p className="text-xs font-medium tracking-wide text-blue-100/90 mb-2.5">
                    {isSignup
                      ? 'Merchant Onboarding · EGP Workspace'
                      : 'Order & Fulfillment Command Center'}
                  </p>
                  <h2 className="font-display text-2xl xl:text-4xl font-bold text-white tracking-tight leading-[1.15] text-balance">
                    {isSignup
                      ? 'Launch your store command center in under a minute.'
                      : 'Every order, live shop drop, and EGP settlement in one view.'}
                  </h2>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Fanned 3-Card Spatial Stack (fans & rotates dynamically as panel glides!) */}
            <div className="relative z-10 my-6 flex items-center justify-center">
              <div className="relative w-full max-w-[430px] h-[310px]">
                {/* Back Card Left: AI Extract Card */}
                <motion.div
                  animate={
                    prefersReduced
                      ? { rotate: -7, x: -24, y: 8 }
                      : {
                          rotate: isSignup ? -11 : -6,
                          x: isSignup ? -34 : -18,
                          y: isSignup ? 14 : 8,
                          scale: isSignup ? 0.94 : 0.9,
                        }
                  }
                  whileHover={prefersReduced ? undefined : { y: -4 }}
                  transition={SLIDE_SPRING}
                  className="absolute inset-x-6 top-6 bg-slate-900/95 text-white rounded-2xl p-5 border border-white/15 shadow-2xl will-change-transform"
                >
                  <div className="flex items-center justify-between text-xs text-blue-300">
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      <Sparkles className="w-3.5 h-3.5" />
                      AI DM Extract
                    </span>
                    <span className="font-mono text-slate-400">Cairo</span>
                  </div>
                  <p className="text-xs text-slate-300 mt-3 leading-relaxed">
                    &ldquo;2x Specialty Coffee · Sara Mahmoud · 01094821130&rdquo;
                  </p>
                  <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-emerald-400">
                    <span>Editable draft ready</span>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </div>
                </motion.div>

                {/* Back Card Right: Order Tracking #WSL-4082 */}
                <motion.div
                  animate={
                    prefersReduced
                      ? { rotate: 7, x: 26, y: 12 }
                      : {
                          rotate: isSignup ? 10 : 7,
                          x: isSignup ? 36 : 22,
                          y: isSignup ? 10 : 14,
                          scale: isSignup ? 0.96 : 0.92,
                        }
                  }
                  whileHover={prefersReduced ? undefined : { y: -4 }}
                  transition={SLIDE_SPRING}
                  className="absolute inset-x-6 top-8 bg-blue-50 rounded-2xl p-5 border border-white shadow-2xl will-change-transform"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-[#1D63ED]">
                      #WSL-4082
                    </span>
                    <span className="text-xs font-semibold text-indigo-700">
                      Shipped
                    </span>
                  </div>
                  <p className="font-display text-lg font-bold text-slate-900 mt-3">
                    Nourhan Adel
                  </p>
                  <p className="text-xs text-slate-500 mt-1 tabular-nums">
                    Maadi, Cairo · EGP 440
                  </p>
                  <div className="mt-4 pt-3 border-t border-blue-200/70 flex items-center gap-2 text-xs text-slate-600">
                    <Truck className="w-4 h-4 text-[#1D63ED]" />
                    <span>WhatsApp tracking ready</span>
                  </div>
                </motion.div>

                {/* Front Focal Card: Swaps cleanly between Store Overview (Login) & New Store Preview (Signup) */}
                <motion.div
                  animate={
                    prefersReduced
                      ? { rotate: 0, x: 0, y: 0 }
                      : {
                          rotate: isSignup ? 1.5 : -1.5,
                          x: 0,
                          y: [0, -6, 0],
                        }
                  }
                  transition={{
                    rotate: SLIDE_SPRING,
                    y: { duration: 5.8, repeat: Infinity, ease: 'easeInOut' },
                  }}
                  className="relative z-10 mx-auto w-[88%] mt-10 bg-white/98 backdrop-blur-md rounded-2xl p-5 shadow-[0_28px_60px_-20px_rgba(15,23,42,0.55)] border border-white will-change-transform"
                >
                  <AnimatePresence mode="wait">
                    {isSignup ? (
                      <motion.div
                        key="front-signup"
                        initial={prefersReduced ? false : { opacity: 0, scale: 0.97 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={prefersReduced ? undefined : { opacity: 0, scale: 0.97 }}
                        transition={{ duration: 0.22, ease: FAST_EASE }}
                        className="space-y-4"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs font-medium text-slate-500">
                              New Store Workspace
                            </p>
                            <p className="font-display text-xl font-bold text-slate-900 mt-0.5">
                              Clean Start · Zero Seed
                            </p>
                          </div>
                          <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#1D63ED] flex items-center justify-center shrink-0">
                            <Truck className="w-5 h-5" />
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 text-xs">
                          <div>
                            <p className="text-slate-400">Currency</p>
                            <p className="font-mono font-semibold text-slate-900 mt-0.5">
                              EGP
                            </p>
                          </div>
                          <div>
                            <p className="text-slate-400">Security</p>
                            <p className="font-semibold text-emerald-700 mt-0.5">
                              2FA + OTP
                            </p>
                          </div>
                          <div>
                            <p className="text-slate-400">Channels</p>
                            <p className="font-semibold text-[#1D63ED] mt-0.5">
                              IG · FB · WA
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="front-login"
                        initial={prefersReduced ? false : { opacity: 0, scale: 0.97 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={prefersReduced ? undefined : { opacity: 0, scale: 0.97 }}
                        transition={{ duration: 0.22, ease: FAST_EASE }}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs font-medium text-slate-500">
                              Store Order Overview
                            </p>
                            <p className="font-display text-xl font-bold text-slate-900 mt-0.5">
                              Wasla Flagship
                            </p>
                          </div>
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200/70">
                            <TrendingUp className="w-3.5 h-3.5" />
                            Active
                          </span>
                        </div>

                        <div className="mt-4 h-20 w-full">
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
                            <motion.path
                              d="M 0 64 C 42 56, 64 40, 102 46 C 138 52, 162 24, 206 28 C 248 32, 276 12, 320 8"
                              stroke="#1D63ED"
                              strokeWidth="2.75"
                              strokeLinecap="round"
                              initial={{ pathLength: 0 }}
                              animate={{ pathLength: 1 }}
                              transition={{ duration: 1, delay: 0.25, ease: FAST_EASE }}
                            />
                          </svg>
                        </div>

                        <div className="mt-2 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                          <span>Cloud Firestore &amp; Demo Ready</span>
                          <span className="font-mono font-semibold text-slate-700">
                            EGP
                          </span>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              </div>
            </div>

            {/* Footer Metadata + Quick Mode Switch Pill */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 text-xs text-blue-100/85 border-t border-white/15 pt-4">
              <span>Cairo · Alexandria · Giza · Mansoura</span>
              <button
                type="button"
                onClick={() => onSwitchMode(isSignup ? 'login' : 'signup')}
                className="font-semibold text-white hover:text-blue-100 underline underline-offset-4 cursor-pointer"
              >
                {isSignup ? 'Switch to Sign In →' : 'Create a Store Account →'}
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
