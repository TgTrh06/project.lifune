'use client';

import React, { useEffect, useLayoutEffect, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { POPOVER_SPRING } from '@/components/ui/motion-tokens';
import { cn } from '@/lib/utils';

export function AnchoredPopover({
  open,
  anchorRef,
  onClose,
  preferredSide = 'bottom',
  align = 'end',
  className,
  children,
}: {
  open: boolean;
  anchorRef: RefObject<HTMLElement | null>;
  onClose: () => void;
  preferredSide?: 'top' | 'bottom' | 'left' | 'right';
  align?: 'start' | 'end';
  className?: string;
  children: React.ReactNode;
}) {
  const [mounted, setMounted] = useState(false);
  const [coords, setCoords] = useState<{
    top: number;
    left: number;
    side: 'top' | 'bottom' | 'left' | 'right';
  }>({
    top: 0,
    left: 0,
    side: preferredSide,
  });
  const popRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useLayoutEffect(() => {
    if (!open || !anchorRef.current) return;

    const updatePosition = () => {
      const anchor = anchorRef.current;
      const pop = popRef.current;
      if (!anchor) return;

      const rect = anchor.getBoundingClientRect();
      const popW = pop?.offsetWidth ?? 300;
      const popH = pop?.offsetHeight ?? 360;
      const gap = 10;
      const margin = 12;

      let side: 'top' | 'bottom' | 'left' | 'right' = preferredSide;
      let top = 0;
      let left = 0;

      if (preferredSide === 'right' || preferredSide === 'left') {
        const spaceRight = window.innerWidth - rect.right - margin;
        const spaceLeft = rect.left - margin;

        if (preferredSide === 'right' && spaceRight < popW && spaceLeft > spaceRight) {
          side = 'left';
        } else if (preferredSide === 'left' && spaceLeft < popW && spaceRight > spaceLeft) {
          side = 'right';
        }

        left = side === 'right' ? rect.right + gap : rect.left - popW - gap;
        left = Math.max(margin, Math.min(left, Math.max(margin, window.innerWidth - popW - margin)));

        top = align === 'end' ? rect.bottom - popH : rect.top;
        top = Math.max(margin, Math.min(top, Math.max(margin, window.innerHeight - popH - margin)));
      } else {
        const spaceBelow = window.innerHeight - rect.bottom - margin;
        const spaceAbove = rect.top - margin;

        if (preferredSide === 'bottom' && spaceBelow < popH && spaceAbove > spaceBelow) {
          side = 'top';
        } else if (preferredSide === 'top' && spaceAbove < popH && spaceBelow > spaceAbove) {
          side = 'bottom';
        }

        top = side === 'bottom' ? rect.bottom + gap : rect.top - popH - gap;
        top = Math.max(margin, Math.min(top, Math.max(margin, window.innerHeight - popH - margin)));

        left = align === 'end' ? rect.right - popW : rect.left;
        left = Math.max(margin, Math.min(left, Math.max(margin, window.innerWidth - popW - margin)));
      }

      setCoords({ top, left, side });
    };

    updatePosition();
    const raf = requestAnimationFrame(updatePosition);
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);

    let ro: ResizeObserver | undefined;
    if (typeof ResizeObserver !== 'undefined' && popRef.current) {
      ro = new ResizeObserver(updatePosition);
      ro.observe(popRef.current);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
      ro?.disconnect();
    };
  }, [open, anchorRef, preferredSide, align]);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (popRef.current?.contains(target)) return;
      if (anchorRef.current?.contains(target)) return;
      onClose();
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, [open, anchorRef, onClose]);

  if (!mounted) return null;

  const transformOrigin =
    coords.side === 'right'
      ? align === 'end'
        ? 'left bottom'
        : 'left top'
      : coords.side === 'left'
        ? align === 'end'
          ? 'right bottom'
          : 'right top'
        : coords.side === 'bottom'
          ? align === 'end'
            ? 'top right'
            : 'top left'
          : align === 'end'
            ? 'bottom right'
            : 'bottom left';

  const initialOffset =
    coords.side === 'right'
      ? { x: -10, y: 0 }
      : coords.side === 'left'
        ? { x: 10, y: 0 }
        : { x: 0, y: coords.side === 'bottom' ? -10 : 10 };

  const exitOffset =
    coords.side === 'right'
      ? { x: -6, y: 0 }
      : coords.side === 'left'
        ? { x: 6, y: 0 }
        : { x: 0, y: coords.side === 'bottom' ? -6 : 6 };

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          ref={popRef}
          initial={{ opacity: 0, scale: 0.88, ...initialOffset }}
          animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, ...exitOffset }}
          transition={POPOVER_SPRING}
          style={{
            position: 'fixed',
            top: coords.top,
            left: coords.left,
            zIndex: 90,
            transformOrigin,
          }}
          className={cn(
            'max-h-[calc(100dvh-24px)] overflow-y-auto rounded-2xl border border-border bg-popover/98 p-3.5 text-popover-foreground shadow-2xl backdrop-blur-md',
            className,
          )}
          role="dialog"
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
