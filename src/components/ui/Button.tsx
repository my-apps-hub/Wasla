import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import { ChevronDown, Loader2, Play } from 'lucide-react';
import { OrderStatus } from '../../types';
import { useLanguage } from '../../i18n/LanguageContext';
import { FAST_EASE, OrderStatusBadge } from './SharedUI';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'ghost'
  | 'icon'
  | 'danger-icon'
  | 'danger'
  | 'shimmer'
  | 'demo-glass'
  | 'magnetic';

export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'icon';

export interface ButtonProps
  extends Omit<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    'onAnimationStart' | 'onDragStart' | 'onDragEnd' | 'onDrag'
  > {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  success?: boolean;
  icon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
  /** Rotates leading Plus icon 90deg on hover (desktop fine-pointer, disabled on reduced-motion) */
  rotateIconOnHover?: boolean;
  /** Slides trailing arrow along reading direction on hover (RTL-aware) */
  slideArrowOnHover?: boolean;
  /** Optional smooth hover/focus tooltip for compact icon buttons */
  tooltip?: string;
  /** Light or primary tone for magnetic final CTA */
  magneticTone?: 'white-on-blue' | 'blue';
  children?: React.ReactNode;
}

const SIZE_CLASSES: Record<ButtonSize, string> = {
  xs: 'min-h-[44px] sm:min-h-[32px] px-2.5 py-1.5 text-xs rounded-lg gap-1.5',
  sm: 'min-h-[44px] sm:min-h-[38px] px-3.5 py-2 text-xs rounded-xl gap-2',
  md: 'min-h-[44px] sm:min-h-[40px] px-4 py-2 text-sm rounded-xl gap-2',
  lg: 'min-h-[48px] px-6 sm:px-7 py-3 text-sm rounded-xl gap-2',
  icon: 'w-11 h-11 sm:w-9 sm:h-9 rounded-full p-0',
};

function AnimatedCheckIcon({ className = 'w-4 h-4' }: { className?: string }) {
  const prefersReduced = useReducedMotion();
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <motion.path
        d="M5 12.5L9.5 17L19 7.5"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={prefersReduced ? false : { pathLength: 0, opacity: 0.4 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.24, ease: FAST_EASE }}
      />
    </svg>
  );
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = 'primary',
      size = variant === 'icon' || variant === 'danger-icon' ? 'icon' : 'md',
      loading = false,
      success = false,
      icon,
      trailingIcon,
      rotateIconOnHover = false,
      slideArrowOnHover = false,
      tooltip,
      magneticTone = 'blue',
      disabled = false,
      className = '',
      type = 'button',
      children,
      onMouseMove,
      onMouseLeave,
      ...rest
    },
    ref
  ) {
    const { isRTL } = useLanguage();
    const prefersReduced = useReducedMotion();
    const [hovered, setHovered] = useState(false);
    const [finePointer, setFinePointer] = useState(false);

    useEffect(() => {
      if (typeof window === 'undefined' || !window.matchMedia) return;
      const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
      setFinePointer(mq.matches);
      const onChange = (e: MediaQueryListEvent) => setFinePointer(e.matches);
      mq.addEventListener?.('change', onChange);
      return () => mq.removeEventListener?.('change', onChange);
    }, []);

    // Subtle magnetic tracking strictly for variant="magnetic" on desktop fine-pointer without reduced-motion
    const magX = useMotionValue(0);
    const magY = useMotionValue(0);
    const springMagX = useSpring(magX, { stiffness: 260, damping: 20 });
    const springMagY = useSpring(magY, { stiffness: 260, damping: 20 });
    const isMagneticActive = variant === 'magnetic' && finePointer && !prefersReduced && !disabled && !loading;

    const isDisabled = disabled || loading;

    const baseFocus =
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D63ED] focus-visible:ring-offset-2 focus-visible:ring-offset-white';

    let variantClasses = '';
    if (variant === 'primary') {
      variantClasses =
        'bg-[#1D63ED] text-white border border-transparent shadow-sm shadow-[#1D63ED]/25 hover:bg-[#1552CC] hover:shadow-md hover:shadow-[#1D63ED]/30';
    } else if (variant === 'secondary') {
      variantClasses =
        'bg-white text-slate-700 border border-[#E2E8F0] hover:bg-slate-50 hover:border-slate-300 hover:text-slate-900';
    } else if (variant === 'ghost') {
      variantClasses =
        'bg-transparent text-slate-600 border border-transparent hover:bg-slate-100/80 hover:text-slate-900';
    } else if (variant === 'icon') {
      variantClasses =
        'bg-white text-slate-600 border border-[#E2E8F0] hover:bg-slate-100 hover:text-slate-900';
    } else if (variant === 'danger-icon') {
      variantClasses =
        'bg-white text-slate-600 border border-[#E2E8F0] hover:bg-rose-50 hover:border-rose-200 hover:text-rose-600';
    } else if (variant === 'danger') {
      variantClasses =
        'bg-rose-600 text-white border border-transparent shadow-sm hover:bg-rose-700';
    } else if (variant === 'shimmer') {
      variantClasses =
        'relative overflow-hidden bg-[#1D63ED] text-white border border-blue-400/50 shadow-md shadow-[#1D63ED]/30 hover:bg-[#1552CC] hover:shadow-[0_12px_30px_-6px_rgba(29,99,237,0.5)]';
    } else if (variant === 'demo-glass') {
      variantClasses =
        'bg-white/88 backdrop-blur-md text-slate-800 border border-[#E2E8F0] hover:border-[#1D63ED]/50 hover:bg-white shadow-xs';
    } else if (variant === 'magnetic') {
      variantClasses =
        magneticTone === 'white-on-blue'
          ? 'bg-white text-[#1D63ED] border border-white/80 shadow-md hover:bg-blue-50'
          : 'bg-[#1D63ED] text-white border border-transparent shadow-md shadow-[#1D63ED]/30 hover:bg-[#1552CC]';
    }

    const disabledClasses = isDisabled
      ? 'opacity-55 cursor-not-allowed pointer-events-none'
      : 'cursor-pointer';

    const motionInteraction =
      prefersReduced || isDisabled
        ? {}
        : variant === 'primary' || variant === 'magnetic'
        ? {
            whileHover: { y: -1 },
            whileTap: { scale: 0.98 },
          }
        : variant === 'shimmer' || variant === 'demo-glass'
        ? {
            whileHover: { y: -1 },
            whileTap: { scale: 0.98 },
          }
        : variant === 'icon' || variant === 'danger-icon'
        ? {
            whileTap: { scale: 0.94 },
          }
        : {
            whileTap: { scale: 0.98 },
          };

    const handleMove = (e: React.MouseEvent<HTMLButtonElement>) => {
      if (isMagneticActive) {
        const rect = e.currentTarget.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = Math.max(-5, Math.min(5, (e.clientX - cx) * 0.14));
        const dy = Math.max(-4, Math.min(4, (e.clientY - cy) * 0.18));
        magX.set(dx);
        magY.set(dy);
      }
      onMouseMove?.(e);
    };

    const handleLeave = (e: React.MouseEvent<HTMLButtonElement>) => {
      setHovered(false);
      if (isMagneticActive) {
        magX.set(0);
        magY.set(0);
      }
      onMouseLeave?.(e);
    };

    const arrowSlideX =
      slideArrowOnHover && hovered && !prefersReduced ? (isRTL ? -3 : 3) : 0;

    const leadingNode = loading ? (
      <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
    ) : success ? (
      <AnimatedCheckIcon className="w-4 h-4 shrink-0" />
    ) : variant === 'demo-glass' && !icon ? (
      <span
        className={`w-6 h-6 rounded-full bg-blue-50 text-[#1D63ED] border border-blue-200/80 inline-flex items-center justify-center shrink-0 ${
          !prefersReduced ? 'wasla-play-once' : ''
        }`}
        aria-hidden="true"
      >
        <Play className="w-3 h-3 fill-current ms-0.5" />
      </span>
    ) : icon ? (
      <motion.span
        animate={
          !prefersReduced && rotateIconOnHover && hovered && !isDisabled
            ? { rotate: 90 }
            : !prefersReduced &&
              (variant === 'icon' || variant === 'danger-icon') &&
              hovered &&
              !isDisabled
            ? { scale: 1.1 }
            : { rotate: 0, scale: 1 }
        }
        transition={{ duration: 0.2, ease: FAST_EASE }}
        className="inline-flex items-center justify-center shrink-0"
      >
        {icon}
      </motion.span>
    ) : null;

    const buttonEl = (
      <motion.button
        ref={ref}
        type={type}
        disabled={isDisabled}
        style={
          isMagneticActive
            ? { x: springMagX, y: springMagY }
            : undefined
        }
        {...motionInteraction}
        transition={{ duration: 0.18, ease: FAST_EASE }}
        onMouseEnter={() => setHovered(true)}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        className={`group/btn relative inline-flex items-center justify-center font-semibold whitespace-nowrap shrink-0 select-none transition-[background-color,border-color,color,box-shadow,opacity] duration-200 ease-out ${baseFocus} ${SIZE_CLASSES[size]} ${variantClasses} ${disabledClasses} ${className}`}
        {...rest}
      >
        {/* Soft border shimmer sweep strictly on hero primary CTA */}
        {variant === 'shimmer' && !prefersReduced && !isDisabled && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
          >
            <span className="wasla-shimmer-bar absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent" />
          </span>
        )}

        <span className="relative z-10 inline-flex items-center justify-center gap-[inherit]">
          {leadingNode}
          {children && <span>{children}</span>}
          {trailingIcon && (
            <motion.span
              animate={{ x: arrowSlideX }}
              transition={{ duration: 0.18, ease: FAST_EASE }}
              className="inline-flex items-center justify-center shrink-0"
            >
              {trailingIcon}
            </motion.span>
          )}
        </span>
      </motion.button>
    );

    if (!tooltip) return buttonEl;

    return (
      <span className="relative inline-flex group/tip">
        {buttonEl}
        <span
          role="tooltip"
          className="pointer-events-none opacity-0 scale-95 group-hover/tip:opacity-100 group-hover/tip:scale-100 group-focus-within/tip:opacity-100 group-focus-within/tip:scale-100 transition-all duration-150 ease-out absolute top-full mt-1.5 start-1/2 -translate-x-1/2 rtl:translate-x-1/2 z-50 px-2 py-1 rounded-md bg-slate-900 text-white text-[11px] font-medium whitespace-nowrap shadow-md"
        >
          {tooltip}
        </span>
      </span>
    );
  }
);

/**
 * Springy ToggleSwitch — accessible role="switch" with smooth track color fade
 * and tactile spring knob (respects prefers-reduced-motion and 44px touch target).
 */
export function ToggleSwitch({
  checked,
  onChange,
  disabled = false,
  label,
  className = '',
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
  label: string;
  className?: string;
}) {
  const { isRTL } = useLanguage();
  const prefersReduced = useReducedMotion();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`inline-flex items-center justify-center min-h-[44px] min-w-[44px] px-1 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D63ED] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${className}`}
    >
      <span
        className={`relative w-11 h-6 rounded-full p-0.5 transition-colors duration-200 ease-out flex items-center ${
          checked ? 'bg-[#1D63ED]' : 'bg-slate-300'
        }`}
      >
        <motion.span
          layout={!prefersReduced}
          animate={{
            x: checked ? (isRTL ? -20 : 20) : 0,
          }}
          transition={
            prefersReduced
              ? { duration: 0.01 }
              : { type: 'spring', stiffness: 520, damping: 30 }
          }
          className="w-5 h-5 rounded-full bg-white shadow-sm block"
        />
      </span>
    </button>
  );
}

const ORDER_STATUS_OPTIONS: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

/**
 * StatusDropdown — smooth status badge + rotating chevron trigger that pops cleanly on change.
 */
export function StatusDropdown({
  status,
  onSelect,
  disabled = false,
  includeCancelled = true,
  ariaLabel,
}: {
  status: OrderStatus;
  onSelect: (nextStatus: OrderStatus) => void;
  disabled?: boolean;
  includeCancelled?: boolean;
  ariaLabel?: string;
}) {
  const { statusLabel, isRTL } = useLanguage();
  const prefersReduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (disabled) {
    return <OrderStatusBadge status={status} />;
  }

  const options = includeCancelled
    ? ORDER_STATUS_OPTIONS
    : ORDER_STATUS_OPTIONS.filter((s) => s !== 'Cancelled');

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel || (isRTL ? 'تغيير حالة الطلب' : 'Change order status')}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        className="inline-flex items-center gap-1 min-h-[44px] sm:min-h-[32px] rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D63ED] cursor-pointer"
      >
        <OrderStatusBadge status={status} />
        <motion.span
          animate={prefersReduced ? undefined : { rotate: open ? 180 : 0 }}
          transition={{ duration: 0.18, ease: FAST_EASE }}
          className="w-5 h-5 rounded-md inline-flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
        >
          <ChevronDown className="w-3.5 h-3.5" />
        </motion.span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 2, scale: 0.97 }}
            transition={{ duration: 0.16, ease: FAST_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="absolute start-0 mt-1.5 w-44 bg-white border border-[#E2E8F0] rounded-xl shadow-xl shadow-slate-900/10 py-1 z-40"
          >
            {options.map((opt) => {
              const selected = opt === status;
              return (
                <li key={opt}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => {
                      setOpen(false);
                      if (opt !== status) {
                        onSelect(opt);
                      }
                    }}
                    className={`w-full px-3 py-2 min-h-[40px] sm:min-h-[34px] text-start text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
                      selected
                        ? 'bg-blue-50 text-[#1D63ED] font-semibold'
                        : opt === 'Cancelled'
                        ? 'text-slate-700 hover:bg-rose-50 hover:text-rose-700'
                        : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <span>{statusLabel(opt)}</span>
                    {selected && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#1D63ED]" />
                    )}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
