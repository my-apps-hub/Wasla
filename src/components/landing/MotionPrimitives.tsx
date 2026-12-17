import React, { useEffect, useRef, useState } from 'react';
import {
  animate,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { BidiText, FAST_EASE } from '../ui/SharedUI';

/**
 * KineticTextReveal — Word-level kinetic entrance.
 * Splits strictly by spaces (never characters, preserving Arabic cursive ligatures in RTL)
 * and uses compositor-only transform + opacity.
 */
export function KineticTextReveal({
  text,
  className = '',
  as = 'h1',
  delay = 0,
  onScroll = false,
}: {
  text: string;
  className?: string;
  as?: 'h1' | 'h2' | 'h3';
  delay?: number;
  onScroll?: boolean;
}) {
  const prefersReduced = useReducedMotion();
  const words = text.split(' ');
  const Tag = as;

  if (prefersReduced) {
    return <Tag className={className}>{text}</Tag>;
  }

  return (
    <Tag className={className} aria-label={text}>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="inline-block overflow-hidden align-bottom me-[0.26em] last:me-0"
        >
          <motion.span
            className="inline-block will-change-transform"
            initial={{ y: '105%', opacity: 0 }}
            {...(onScroll
              ? {
                  whileInView: { y: '0%', opacity: 1 },
                  viewport: { once: true, amount: 0.3 },
                }
              : {
                  animate: { y: '0%', opacity: 1 },
                })}
            transition={{
              duration: 0.5,
              delay: delay + idx * 0.04,
              ease: FAST_EASE,
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

/**
 * SpatialReveal — Scroll-triggered section entrance using GPU-only transform + opacity.
 * Ensures immediate static rendering when prefers-reduced-motion is enabled.
 */
export function SpatialReveal({
  children,
  className = '',
  delay = 0,
  yOffset = 20,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.48, delay, ease: FAST_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * NumberTicker — Magic UI style counter that animates smoothly once on viewport entry.
 */
export function NumberTicker({
  value,
  prefix = '',
  suffix = '',
  className = '',
  duration = 1.0,
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  className?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState<number>(prefersReduced ? value : 0);

  useEffect(() => {
    if (prefersReduced) {
      setDisplay(value);
      return;
    }
    if (!inView) return;
    const controls = animate(0, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => setDisplay(Math.round(latest)),
      onComplete: () => setDisplay(value),
    });
    return () => controls.stop();
  }, [inView, value, duration, prefersReduced]);

  return (
    <span ref={ref} className={`inline-block tabular-nums ${className}`}>
      <BidiText>
        {`${prefix}${display.toLocaleString('en-US')}${suffix}`}
      </BidiText>
    </span>
  );
}

/**
 * BorderBeam — Subtle traveling Wasla-blue light border rim around featured Bento cards.
 * Disabled cleanly under prefers-reduced-motion.
 */
export function BorderBeam({
  children,
  className = '',
  innerClassName = '',
}: {
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
}) {
  const prefersReduced = useReducedMotion();

  return (
    <div className={`relative rounded-2xl p-[1.5px] overflow-hidden ${className}`}>
      {!prefersReduced ? (
        <div
          aria-hidden="true"
          className="wasla-border-beam pointer-events-none absolute -inset-[50%]"
          style={{
            background:
              'conic-gradient(from 0deg, transparent 0deg, rgba(29,99,237,0.85) 36deg, rgba(96,165,250,0.45) 72deg, transparent 120deg)',
          }}
        />
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl border border-[#1D63ED]/40"
        />
      )}
      <div className={`relative h-full w-full rounded-[15px] ${innerClassName}`}>
        {children}
      </div>
    </div>
  );
}

/**
 * ParallaxLayer — Lightweight scroll-linked vertical parallax wrapper.
 */
export function ParallaxLayer({
  children,
  className = '',
  offset = 24,
}: {
  children: React.ReactNode;
  className?: string;
  offset?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [offset, -offset]);

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={ref} className={`relative ${className}`}>
      <motion.div style={{ y }} className="will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}

/**
 * ScrollProgressRail — Crisp 2px scroll-progress bar anchored under the sticky navbar.
 */
export function ScrollProgressRail({ isRTL }: { isRTL: boolean }) {
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  if (prefersReduced) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{
        scaleX,
        transformOrigin: isRTL ? '100% 50%' : '0% 50%',
      }}
      className="h-[2px] w-full bg-[#1D63ED] will-change-transform"
    />
  );
}
