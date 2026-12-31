'use client';

import React, { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

/**
 * Lightweight 60fps pointer-reactive rubber bubble wrapper ("bong bóng dính tay").
 * Zero JS spring hooks: caches bounding rect on pointerenter, updates transform
 * via a single rAF on desktop mouse hover, and uses pure CSS spring snap-back & :active squish.
 */
export function SquishyPill({
  children,
  className,
  strength = 3.5,
  squish = true,
}: {
  children: React.ReactNode;
  className?: string;
  strength?: number;
  squish?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const rafRef = useRef<number | null>(null);
  const reducedRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedRef.current = mq.matches;
    const onChange = (e: MediaQueryListEvent) => {
      reducedRef.current = e.matches;
    };
    mq.addEventListener('change', onChange);
    return () => {
      mq.removeEventListener('change', onChange);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || reducedRef.current || !ref.current) return;
    rectRef.current = ref.current.getBoundingClientRect();
    ref.current.style.transition = 'transform 90ms ease-out';
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || reducedRef.current || !ref.current) return;
    const rect = rectRef.current ?? ref.current.getBoundingClientRect();
    rectRef.current = rect;
    if (rect.width === 0 || rect.height === 0) return;

    const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2));
    const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2));
    const tx = (nx * strength).toFixed(2);
    const ty = (ny * (strength * 0.72)).toFixed(2);
    const sx = squish ? (1 + Math.abs(nx) * 0.03 - Math.abs(ny) * 0.014).toFixed(4) : '1';
    const sy = squish ? (1 + Math.abs(ny) * 0.035 - Math.abs(nx) * 0.014).toFixed(4) : '1';
    const skew = squish ? (nx * ny * -2).toFixed(2) : '0';

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      if (!ref.current) return;
      ref.current.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${sx}, ${sy}) skewX(${skew}deg)`;
    });
  };

  const handlePointerLeave = () => {
    rectRef.current = null;
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (!ref.current) return;
    ref.current.style.transition = '';
    ref.current.style.transform = '';
  };

  return (
    <div
      ref={ref}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerCancel={handlePointerLeave}
      className={cn('squishy-pill inline-flex', className)}
    >
      {children}
    </div>
  );
}
