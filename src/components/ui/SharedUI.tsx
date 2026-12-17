import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  Clock,
  BadgeCheck,
  PackageCheck,
  Truck,
  CheckCircle2,
  XCircle,
  Info,
  X,
  ShoppingBag,
} from 'lucide-react';
import { AppLanguage, OrderStatus, PaymentStatus, ToastMessage } from '../../types';
import { formatCurrency, useLanguage } from '../../i18n/LanguageContext';

export const FAST_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function formatEGP(amount: number, lang?: AppLanguage): string {
  const resolvedLang: AppLanguage =
    lang ||
    (typeof document !== 'undefined' && document.documentElement.lang === 'ar'
      ? 'ar'
      : 'en');
  return formatCurrency(amount, resolvedLang);
}

export function BidiText({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span dir="ltr" style={{ unicodeBidi: 'isolate' }} className={className}>
      {children}
    </span>
  );
}

/**
 * Renders EGP currency values cleanly in both EN (LTR) and AR (RTL) without
 * reversing Arabic "ج.م" letters into "م.ج" or breaking digits across lines.
 */
export function CurrencyText({
  amount,
  lang: forcedLang,
  className = '',
  unitClassName = '',
}: {
  amount: number;
  lang?: AppLanguage;
  className?: string;
  unitClassName?: string;
}) {
  const { lang: ctxLang } = useLanguage();
  const lang = forcedLang ?? ctxLang;
  const formattedNum = Number(amount || 0).toLocaleString('en-US');

  if (lang === 'ar') {
    return (
      <span
        dir="rtl"
        style={{ unicodeBidi: 'isolate' }}
        className={`inline-flex items-baseline gap-1 whitespace-nowrap tabular-nums font-sans ${className}`}
      >
        <span dir="ltr" style={{ unicodeBidi: 'isolate' }} className="font-mono">
          {formattedNum}
        </span>
        <span dir="rtl" className={`font-sans ${unitClassName}`}>
          ج.م
        </span>
      </span>
    );
  }

  return (
    <span
      dir="ltr"
      style={{ unicodeBidi: 'isolate' }}
      className={`inline-flex items-baseline gap-1 whitespace-nowrap tabular-nums font-mono ${className}`}
    >
      <span>EGP</span>
      <span>{formattedNum}</span>
    </span>
  );
}

export function WaslaLogo({
  variant = 'dark',
  size = 'md',
  showText = true,
}: {
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
}) {
  const iconSize = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-10 h-10' : 'w-9 h-9';
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <div className="inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0">
      <div
        className={`${iconSize} rounded-xl flex items-center justify-center shadow-sm ${
          variant === 'light'
            ? 'bg-white text-[#1D63ED]'
            : 'bg-[#1D63ED] text-white'
        }`}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M4.5 6.5L8.75 17.5L12 9.5L15.25 17.5L19.5 6.5"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="19.5" cy="6.5" r="1.5" fill="currentColor" />
        </svg>
      </div>
      {showText && (
        <span
          className={`font-display font-bold tracking-tight ${textSize} ${
            variant === 'light' ? 'text-white' : 'text-slate-900'
          }`}
        >
          Wasla
        </span>
      )}
    </div>
  );
}

const STATUS_STYLES: Record<
  OrderStatus,
  { bg: string; text: string; border: string; icon: React.ComponentType<{ className?: string }> }
> = {
  Pending: {
    bg: 'bg-amber-100/80',
    text: 'text-amber-900',
    border: 'border-amber-300/90',
    icon: Clock,
  },
  Confirmed: {
    bg: 'bg-sky-100/80',
    text: 'text-sky-900',
    border: 'border-sky-300/90',
    icon: BadgeCheck,
  },
  Processing: {
    bg: 'bg-blue-50',
    text: 'text-[#1552CC]',
    border: 'border-blue-200/80',
    icon: PackageCheck,
  },
  Shipped: {
    bg: 'bg-indigo-50',
    text: 'text-indigo-800',
    border: 'border-indigo-200/80',
    icon: Truck,
  },
  Delivered: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-800',
    border: 'border-emerald-200/80',
    icon: CheckCircle2,
  },
  Cancelled: {
    bg: 'bg-rose-50',
    text: 'text-rose-800',
    border: 'border-rose-200/80',
    icon: XCircle,
  },
};

export function OrderStatusBadge({
  status,
  pulse = false,
  className = '',
}: {
  status: OrderStatus;
  pulse?: boolean;
  className?: string;
}) {
  const { statusLabel } = useLanguage();
  const prefersReduced = useReducedMotion();
  const cfg = STATUS_STYLES[status];
  const Icon = cfg.icon;
  const prevStatusRef = React.useRef<OrderStatus>(status);
  const [statusChangedPulse, setStatusChangedPulse] = useState(false);

  useEffect(() => {
    if (prevStatusRef.current !== status) {
      prevStatusRef.current = status;
      setStatusChangedPulse(true);
      const timer = setTimeout(() => setStatusChangedPulse(false), 420);
      return () => clearTimeout(timer);
    }
  }, [status]);

  const shouldPop = !prefersReduced && (pulse || statusChangedPulse);

  return (
    <motion.span
      key={`${status}-${pulse ? 'pulse' : 'static'}`}
      initial={shouldPop ? { scale: 1 } : false}
      animate={
        shouldPop
          ? { scale: [1, 1.1, 1], opacity: 1 }
          : { scale: 1, opacity: 1 }
      }
      transition={{ duration: 0.34, ease: FAST_EASE }}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border whitespace-nowrap shrink-0 transition-colors duration-200 ${cfg.bg} ${cfg.text} ${cfg.border} ${className}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{statusLabel(status)}</span>
    </motion.span>
  );
}

export function PaymentStatusText({ status }: { status: PaymentStatus }) {
  const { paymentLabel } = useLanguage();
  const colorMap: Record<PaymentStatus, string> = {
    Paid: 'text-emerald-800',
    Pending: 'text-amber-900',
    Refunded: 'text-slate-600',
  };

  return (
    <span className={`text-xs font-medium whitespace-nowrap ${colorMap[status]}`}>
      {paymentLabel(status)}
    </span>
  );
}

const COUNTER_SESSION_PREFIX = 'wasla_counter_done_';
const playedCounterKeys = new Set<string>();

function hasCounterPlayedInSession(key?: string): boolean {
  if (!key) return false;
  if (playedCounterKeys.has(key)) return true;
  if (typeof window === 'undefined') return false;
  try {
    const done = window.sessionStorage.getItem(`${COUNTER_SESSION_PREFIX}${key}`) === '1';
    if (done) playedCounterKeys.add(key);
    return done;
  } catch {
    return false;
  }
}

function markCounterPlayedInSession(key?: string): void {
  if (!key) return;
  playedCounterKeys.add(key);
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(`${COUNTER_SESSION_PREFIX}${key}`, '1');
  } catch {
    // Ignore storage restrictions
  }
}

export function AnimatedCounter({
  value,
  prefix = '',
  suffix = '',
  isCurrency = false,
  duration = 700,
  animateOnceKey,
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  isCurrency?: boolean;
  duration?: number;
  animateOnceKey?: string;
}) {
  const { lang } = useLanguage();
  const prefersReduced = useReducedMotion();
  const skipInitialAnimation = React.useRef(
    Boolean(prefersReduced) || hasCounterPlayedInSession(animateOnceKey)
  );
  const [displayValue, setDisplayValue] = useState(
    skipInitialAnimation.current ? value : 0
  );
  const currentRef = React.useRef(skipInitialAnimation.current ? value : 0);

  useEffect(() => {
    if (prefersReduced) {
      currentRef.current = value;
      setDisplayValue(value);
      return;
    }

    if (skipInitialAnimation.current && currentRef.current === value) {
      setDisplayValue(value);
      return;
    }

    let startTimestamp: number | null = null;
    const startVal = currentRef.current;
    let frameId: number;

    const step = (timestamp: number) => {
      if (startTimestamp === null) startTimestamp = timestamp;
      const elapsed = timestamp - startTimestamp;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const nextVal = Math.round(startVal + (value - startVal) * eased);
      currentRef.current = nextVal;
      setDisplayValue(nextVal);
      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      } else {
        skipInitialAnimation.current = true;
        markCounterPlayedInSession(animateOnceKey);
      }
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [value, duration, prefersReduced, animateOnceKey]);

  const formattedNum = displayValue.toLocaleString('en-US');

  if (isCurrency) {
    if (lang === 'ar') {
      return (
        <span
          dir="rtl"
          style={{ unicodeBidi: 'isolate' }}
          className="inline-flex items-baseline gap-1.5 whitespace-nowrap tabular-nums font-sans"
        >
          <span dir="ltr" style={{ unicodeBidi: 'isolate' }}>
            {formattedNum}
          </span>
          <span dir="rtl" className="text-[0.82em] font-semibold">
            ج.م
          </span>
        </span>
      );
    }
    return (
      <span
        dir="ltr"
        style={{ unicodeBidi: 'isolate' }}
        className="inline-flex items-baseline gap-1.5 whitespace-nowrap tabular-nums"
      >
        <span>EGP</span>
        <span>{formattedNum}</span>
      </span>
    );
  }

  return (
    <span
      dir="ltr"
      style={{ unicodeBidi: 'isolate' }}
      className="tabular-nums inline-block whitespace-nowrap"
    >
      {prefix}
      {formattedNum}
      {suffix}
    </span>
  );
}

export function GoogleLogoIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export function ToastContainer({
  toasts,
  onDismiss,
  onOpenOrder,
}: {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
  onOpenOrder?: (orderId: string) => void;
}) {
  const prefersReduced = useReducedMotion();
  const topToasts = toasts.filter((t) => t.position === 'top');
  const bottomToasts = toasts.filter((t) => t.position !== 'top');

  return (
    <>
      {/* Top-Center New Order Moment Toasts */}
      <div
        aria-live="polite"
        className="fixed top-4 inset-x-0 z-[60] flex flex-col items-center gap-2 pointer-events-none px-4"
      >
        <AnimatePresence>
          {topToasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={
                prefersReduced
                  ? { opacity: 0 }
                  : { opacity: 0, y: -20, scale: 0.94 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                prefersReduced
                  ? { opacity: 0 }
                  : { opacity: 0, y: -14, scale: 0.95 }
              }
              transition={{ duration: 0.24, ease: FAST_EASE }}
              className="pointer-events-auto w-full max-w-sm bg-white border border-blue-200/90 rounded-2xl shadow-xl shadow-[#1D63ED]/15 p-3 sm:p-3.5 flex items-center gap-3"
            >
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#1D63ED] flex items-center justify-center shrink-0">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-900 leading-snug">
                  {toast.title}
                </p>
                <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                  {toast.orderId && onOpenOrder ? (
                    <button
                      type="button"
                      onClick={() => {
                        onDismiss(toast.id);
                        onOpenOrder(toast.orderId!);
                      }}
                      className="font-mono text-xs font-bold text-[#1D63ED] hover:underline cursor-pointer"
                    >
                      <BidiText>{toast.orderId}</BidiText>
                    </button>
                  ) : toast.orderId ? (
                    <BidiText className="font-mono text-xs font-bold text-[#1D63ED]">
                      {toast.orderId}
                    </BidiText>
                  ) : null}
                  {toast.description && (
                    <p className="text-xs text-slate-600 truncate">
                      {toast.description}
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onDismiss(toast.id)}
                className="text-slate-500 hover:text-slate-900 p-2 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg transition-colors shrink-0 cursor-pointer"
                aria-label="Dismiss notification"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Bottom Standard Toasts */}
      <div
        aria-live="polite"
        className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      >
        <AnimatePresence mode="popLayout">
          {bottomToasts.map((toast) => {
            const isSuccess = toast.variant === 'success';
            const isWarning = toast.variant === 'warning';
            return (
              <motion.div
                key={toast.id}
                layout
                initial={
                  prefersReduced ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.96 }
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={
                  prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.95 }
                }
                transition={{ duration: 0.22, ease: FAST_EASE }}
                className="pointer-events-auto bg-white border border-[#E2E8F0] rounded-xl shadow-lg shadow-slate-900/8 p-3.5 flex items-start gap-3"
              >
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    isSuccess
                      ? 'bg-emerald-50 text-emerald-600'
                      : isWarning
                      ? 'bg-amber-50 text-amber-600'
                      : 'bg-blue-50 text-[#1D63ED]'
                  }`}
                >
                  {isSuccess ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : (
                    <Info className="w-4 h-4" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-900 leading-snug">
                    {toast.title}
                  </p>
                  {toast.description && (
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                      {toast.description}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onDismiss(toast.id)}
                  className="text-slate-600 hover:text-slate-900 p-1.5 rounded-md transition-colors shrink-0 cursor-pointer"
                  aria-label="Dismiss notification"
                >
                  <X className="w-4 h-4" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </>
  );
}
