import React, { useEffect, useRef, useState } from 'react';

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  /** Subtle stagger delay in ms (kept short, typically 0–120ms) */
  delayMs?: number;
  /** HTML landmark tag to render */
  as?: 'div' | 'section' | 'article';
}

/**
 * Progressive-enhancement scroll reveal powered by IntersectionObserver.
 * - Triggers ONCE per mount (never re-hides when scrolling back up).
 * - Respects `prefers-reduced-motion: reduce` and print layouts immediately.
 * - Never hides content permanently if JS or IntersectionObserver is unavailable.
 */
export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  className = '',
  delayMs = 0,
  as: Tag = 'div',
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [phase, setPhase] = useState<'visible' | 'hidden' | 'revealed'>('visible');

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === 'undefined') return;

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      setPhase('visible');
      return;
    }

    const rect = el.getBoundingClientRect();
    const alreadyInViewport = rect.top < window.innerHeight * 0.96;

    if (alreadyInViewport) {
      setPhase('visible');
      return;
    }

    setPhase('hidden');

    let revealed = false;
    const revealOnce = () => {
      if (revealed) return;
      revealed = true;
      setPhase('revealed');
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
            revealOnce();
            observer.unobserve(entry.target);
            break;
          }
        }
      },
      {
        threshold: 0.06,
        rootMargin: '0px 0px -24px 0px',
      }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
    };
  }, []);

  const stateClass =
    phase === 'hidden'
      ? 'ms-reveal-pending'
      : phase === 'revealed'
        ? 'ms-reveal-visible'
        : '';

  const style: React.CSSProperties | undefined =
    phase === 'revealed' && delayMs > 0
      ? { transitionDelay: `${Math.min(delayMs, 180)}ms` }
      : undefined;

  return (
    <Tag
      ref={ref as React.RefObject<HTMLDivElement>}
      className={`ms-reveal ${stateClass} ${className}`.trim()}
      style={style}
    >
      {children}
    </Tag>
  );
};
