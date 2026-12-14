import React, { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { FAST_EASE } from '../ui/SharedUI';

/**
 * KineticTextReveal — Inspired by Componentry's Kinetic Text Reveal.
 * Splits by words (never characters, preserving Arabic cursive ligatures in RTL)
 * and uses compositor-only transform + opacity. Falls back cleanly under reduced motion.
 */
export function KineticTextReveal({
  text,
  className = '',
  as = 'h1',
  delay = 0,
}: {
  text: string;
  className?: string;
  as?: 'h1' | 'h2' | 'h3';
  delay?: number;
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
            animate={{ y: '0%', opacity: 1 }}
            transition={{
              duration: 0.52,
              delay: delay + idx * 0.045,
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
      transition={{ duration: 0.5, delay, ease: FAST_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * ParallaxLayer — Lightweight scroll-linked vertical parallax wrapper.
 * Automatically returns static wrapper under prefers-reduced-motion.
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
