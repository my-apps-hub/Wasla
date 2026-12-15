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

// Symmetrical S-curve ease-in-out for a silky, weighted card glide
const SILK_GLIDE_EASE: [number, number, number, number] = [0.65, 0, 0.35, 1];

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
      initial={prefersReduced ? false : { opacity: 0, scale: 0.98, y: 16 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={prefersReduced ? undefined : { opacity: 0, scale: 0.985, y: -12 }}
      transition={{ duration: 0.32, ease: FAST_EASE }}
      className="min-h-screen w-full bg-[#EEF2F7] md:p-4 lg:p-6 flex items-center justify-center"
    >
      {/* Unified Auth Stage (Physical LTR coordinates for predictable Left <-> Right panel glide) */}
      <div
        dir="ltr"
        className="relative w-full max-w-[1380px] min-h-screen md:min-h-[680px] md:h-[calc(100vh-3rem)] md:max-h-[860px] bg-white md:rounded-[28px] md:border md:border-[#E2E8F0] md:shadow-[0_28px_80px_-32px_rgba(15,23,42,0.22)] overflow-hidden"
      >
        {/* Top-Right Circular Close Button */}
        <motion.button
          type="button"
          whileHover={prefersReduced ? undefined : { scale: 1.08, rotate: 90 }}
          whileTap={prefersReduced ? undefined : { scale: 0.92 }}
          transition={{ duration: 0.18, ease: FAST_EASE }}
          onClick={onBackToLanding}
          aria-label="Close and return to landing page"
          className="absolute top-4 right-4 md:top-5 md:right-5 z-40 w-9 h-9 rounded-full bg-white/95 hover:bg-white border border-[#E2E8F0] text-slate-600 hover:text-slate-900 flex items-center justify-center shadow-sm cursor-pointer"
        >
          <X className="w-4 h-4" />
        </motion.button>

        {/* Mobile Compact View (< md) */}
        <div className="md:hidden min-h-screen flex flex-col">
          {/* Compact Animated Showcase Header on Mobile */}
          <div className="relative overflow-hidden bg-gradient-to-br from-[#1D63ED] via-[#1346B5] to-[#0F172A] px-5 pt-14 pb-6 text-white">
            <AnimatePresence mode="wait">
              <motion.div
                key={isSignup ? 'm-head-signup' : 'm-head-login'}
                initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: FAST_EASE }}
              >
                <p className="text-[11px] font-medium text-blue-100/90">
                  {isSignup ? 'Merchant Onboarding' : 'Order & Fulfillment Command Center'}
                </p>
                <h2 className="font-display text-xl font-bold mt-1 leading-snug">
                  {isSignup
                    ? 'Launch your Wasla workspace'
                    : 'Every order & EGP total in one view'}
                </h2>
              </motion.div>
            </AnimatePresence>
            <div className="mt-4 flex items-center gap-2 overflow-hidden">
              <motion.div
                animate={
                  prefersReduced
                    ? undefined
                    : { x: isSignup ? 6 : 0, rotate: isSignup ? 1 : -1 }
                }
                transition={{ duration: 0.45, ease: SILK_GLIDE_EASE }}
                className="flex-1 bg-white text-slate-900 rounded-xl px-3.5 py-2.5 shadow-lg flex items-center justify-between"
              >
                <div>
                  <p className="text-[10px] text-slate-500">
                    {isSignup ? 'New Store' : 'Wasla Flagship'}
                  </p>
                  <p className="text-xs font-bold">
                    {isSignup ? '2FA + Email OTP Ready' : '#WSL-4082 · Shipped'}
                  </p>
                </div>
                <span className="font-mono text-xs font-semibold text-[#1D63ED]">
                  EGP
                </span>
              </motion.div>
            </div>
          </div>

          <div className="flex-1">
            <AnimatePresence mode="wait">
              {isSignup ? (
                <motion.div
                  key="mobile-signup"
                  initial={prefersReduced ? false : { opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={prefersReduced ? undefined : { opacity: 0, x: -24 }}
                  transition={{ duration: 0.32, ease: FAST_EASE }}
                  className="h-full"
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
                  transition={{ duration: 0.32, ease: FAST_EASE }}
                  className="h-full"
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

        {/* Desktop & Tablet Split Stage with Gliding Showcase Overlay (md+) */}
        <div className="hidden md:grid grid-cols-2 h-full min-h-[680px] relative">
          {/* Left Side Slot: Create Account Form (revealed smoothly as showcase glides Right) */}
          <motion.div
            initial={false}
            animate={
              prefersReduced
                ? { opacity: isSignup ? 1 : 0 }
                : {
                    opacity: isSignup ? 1 : 0,
                    x: isSignup ? 0 : -18,
                    scale: isSignup ? 1 : 0.985,
                  }
            }
            transition={
              prefersReduced
                ? { duration: 0.01 }
                : {
                    duration: isSignup ? 0.5 : 0.28,
                    delay: isSignup ? 0.2 : 0,
                    ease: isSignup ? FAST_EASE : [0.4, 0, 1, 1],
                  }
            }
            aria-hidden={!isSignup}
            className={`h-full overflow-y-auto flex flex-col justify-center transform-gpu will-change-transform ${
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
                    x: !isSignup ? 0 : 18,
                    scale: !isSignup ? 1 : 0.985,
                  }
            }
            transition={
              prefersReduced
                ? { duration: 0.01 }
                : {
                    duration: !isSignup ? 0.5 : 0.28,
                    delay: !isSignup ? 0.2 : 0,
                    ease: !isSignup ? FAST_EASE : [0.4, 0, 1, 1],
                  }
            }
            aria-hidden={isSignup}
            className={`h-full overflow-y-auto flex flex-col justify-center transform-gpu will-change-transform ${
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
                : { duration: 0.74, ease: SILK_GLIDE_EASE }
            }
            className="absolute inset-y-0 left-0 w-1/2 p-3 lg:p-4 z-20 transform-gpu will-change-transform"
          >
            <div className="relative h-full w-full rounded-[24px] overflow-hidden bg-gradient-to-br from-[#1D63ED] via-[#1346B5] to-[#0F172A] p-6 lg:p-10 xl:p-12 flex flex-col justify-between shadow-[0_24px_65px_-20px_rgba(15,23,42,0.45)]">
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

              {/* Header Copy — Simultaneous Smooth Cross-Fade (no mode="wait" unmount hitch) */}
              <div className="relative z-10 max-w-lg pr-8 min-h-[108px] lg:min-h-[124px]">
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
                  <p className="text-xs font-medium tracking-wide text-blue-100/90 mb-2">
                    Merchant Onboarding · EGP Workspace
                  </p>
                  <h2 className="font-display text-xl lg:text-3xl xl:text-4xl font-bold text-white tracking-tight leading-[1.16] text-balance">
                    Launch your store command center in under a minute.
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
                  <p className="text-xs font-medium tracking-wide text-blue-100/90 mb-2">
                    Order &amp; Fulfillment Command Center
                  </p>
                  <h2 className="font-display text-xl lg:text-3xl xl:text-4xl font-bold text-white tracking-tight leading-[1.16] text-balance">
                    Every order, live shop drop, and EGP settlement in one view.
                  </h2>
                </motion.div>
              </div>

              {/* Fanned 3-Card Spatial Stack (smooth trailing inertia + zero height pop) */}
              <div className="relative z-10 my-4 flex items-center justify-center">
                <div className="relative w-full max-w-[390px] h-[250px] lg:h-[280px]">
                  {/* Back Card Left: AI Extract Card */}
                  <motion.div
                    initial={false}
                    animate={
                      prefersReduced
                        ? { rotate: -7, x: -24, y: 8 }
                        : {
                            rotate: isSignup ? -14 : -7,
                            x: isSignup ? -42 : -22,
                            y: isSignup ? 16 : 8,
                            scale: isSignup ? 0.94 : 0.89,
                          }
                    }
                    whileHover={prefersReduced ? undefined : { y: -6, rotate: -10 }}
                    transition={
                      prefersReduced
                        ? { duration: 0.01 }
                        : { duration: 0.84, delay: 0.04, ease: SILK_GLIDE_EASE }
                    }
                    className="absolute inset-x-6 top-6 bg-slate-900 text-white rounded-2xl p-4 lg:p-5 border border-white/15 shadow-2xl transform-gpu will-change-transform"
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
                    initial={false}
                    animate={
                      prefersReduced
                        ? { rotate: 7, x: 26, y: 12 }
                        : {
                            rotate: isSignup ? 13 : 8,
                            x: isSignup ? 44 : 24,
                            y: isSignup ? 10 : 16,
                            scale: isSignup ? 0.96 : 0.91,
                          }
                    }
                    whileHover={prefersReduced ? undefined : { y: -6, rotate: 11 }}
                    transition={
                      prefersReduced
                        ? { duration: 0.01 }
                        : { duration: 0.88, delay: 0.07, ease: SILK_GLIDE_EASE }
                    }
                    className="absolute inset-x-6 top-8 bg-blue-50 rounded-2xl p-4 lg:p-5 border border-white shadow-2xl transform-gpu will-change-transform"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-[#1D63ED]">
                        #WSL-4082
                      </span>
                      <span className="text-xs font-semibold text-indigo-700">
                        Shipped
                      </span>
                    </div>
                    <p className="font-display text-base lg:text-lg font-bold text-slate-900 mt-3">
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

                  {/* Front Focal Card (trailing tilt & scale + fixed height simultaneous cross-fade) */}
                  <motion.div
                    initial={false}
                    animate={
                      prefersReduced
                        ? { rotate: 0, scale: 1 }
                        : {
                            rotate: isSignup ? 2 : -2,
                            scale: isSignup ? 1.015 : 1,
                          }
                    }
                    transition={
                      prefersReduced
                        ? { duration: 0.01 }
                        : { duration: 0.78, delay: 0.02, ease: SILK_GLIDE_EASE }
                    }
                    className="relative z-10 mx-auto w-[86%] mt-8 transform-gpu will-change-transform"
                  >
                    <motion.div
                      animate={prefersReduced ? undefined : { y: [0, -5, 0] }}
                      transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
                      className="relative bg-white rounded-2xl p-4 lg:p-5 shadow-[0_28px_60px_-20px_rgba(15,23,42,0.55)] border border-white transform-gpu will-change-transform"
                    >
                      <div className="relative h-[176px] lg:h-[188px]">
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
                              <p className="text-xs font-medium text-slate-500">
                                New Store Workspace
                              </p>
                              <p className="font-display text-lg lg:text-xl font-bold text-slate-900 mt-0.5">
                                Clean Start · Zero Seed
                              </p>
                            </div>
                            <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#1D63ED] flex items-center justify-center shrink-0">
                              <Truck className="w-5 h-5" />
                            </div>
                          </div>

                          <div className="rounded-xl bg-blue-50/70 border border-blue-100 px-3.5 py-2.5 flex items-center justify-between text-xs">
                            <span className="text-slate-600">
                              Orders, customers &amp; AI capture ready
                            </span>
                            <CheckCircle2 className="w-4 h-4 text-[#1D63ED] shrink-0" />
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

                        {/* Login Card View */}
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
                              <p className="text-xs font-medium text-slate-500">
                                Store Order Overview
                              </p>
                              <p className="font-display text-lg lg:text-xl font-bold text-slate-900 mt-0.5">
                                Wasla Flagship
                              </p>
                            </div>
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200/70">
                              <span className="w-2 h-2 rounded-full bg-emerald-500" />
                              <TrendingUp className="w-3.5 h-3.5" />
                              Live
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

                          <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                            <span>Cloud Firestore &amp; Demo Ready</span>
                            <span className="font-mono font-semibold text-slate-700">
                              EGP
                            </span>
                          </div>
                        </motion.div>
                      </div>
                    </motion.div>
                  </motion.div>
                </div>
              </div>

              {/* Footer Metadata + Quick Mode Switch Action */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 text-xs text-blue-100/85 border-t border-white/15 pt-4">
                <span>Cairo · Alexandria · Giza · Mansoura</span>
                <button
                  type="button"
                  onClick={() => onSwitchMode(isSignup ? 'login' : 'signup')}
                  className="font-semibold text-white hover:text-blue-100 underline underline-offset-4 cursor-pointer"
                >
                  {isSignup ? 'Login →' : 'Sign up →'}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
