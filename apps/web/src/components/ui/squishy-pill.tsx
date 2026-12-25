'use client';

import React, { useRef } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { BOUNCY_SPRING, SQUISH_TAP } from '@/components/ui/motion-tokens';
import { cn } from '@/lib/utils';

const MAGNET_SPRING = { stiffness: 360, damping: 18, mass: 0.65 };

/**
 * Sticky, pointer-reactive rubber bubble wrapper ("bong bóng dính tay").
 * On desktop pointer hover: pulls softly toward the pointer (3-4px) with subtle
 * elastic stretch/tilt. On touch/tap: squishes softly and bounces back.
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
  const reduced = useReducedMotion();

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const rawScaleX = useMotionValue(1);
  const rawScaleY = useMotionValue(1);
  const rawSkewX = useMotionValue(0);

  const x = useSpring(rawX, MAGNET_SPRING);
  const y = useSpring(rawY, MAGNET_SPRING);
  const scaleX = useSpring(rawScaleX, MAGNET_SPRING);
  const scaleY = useSpring(rawScaleY, MAGNET_SPRING);
  const skewX = useSpring(rawSkewX, MAGNET_SPRING);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2; // -1..1
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2; // -1..1
    rawX.set(nx * strength);
    rawY.set(ny * (strength * 0.72));
    if (squish) {
      rawScaleX.set(1 + Math.abs(nx) * 0.032 - Math.abs(ny) * 0.015);
      rawScaleY.set(1 + Math.abs(ny) * 0.038 - Math.abs(nx) * 0.015);
      rawSkewX.set(nx * ny * -2.2);
    }
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
    rawScaleX.set(1);
    rawScaleY.set(1);
    rawSkewX.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={reduced ? undefined : { x, y, scaleX, scaleY, skewX }}
      whileTap={reduced ? undefined : SQUISH_TAP}
      transition={BOUNCY_SPRING}
      className={cn('inline-flex', className)}
    >
      {children}
    </motion.div>
  );
}
