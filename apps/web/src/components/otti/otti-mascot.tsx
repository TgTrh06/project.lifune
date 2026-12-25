'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { BOUNCY_SPRING } from '@/components/ui/motion-tokens';
import { cn } from '@/lib/utils';

export type OttiSize = 'xs' | 'sm' | 'md' | 'lg';
export type OttiPose = 'idle' | 'happy' | 'thinking';

const SIZE_MAP: Record<OttiSize, string> = {
  xs: 'h-6 w-6',
  sm: 'h-9 w-9',
  md: 'h-14 w-14',
  lg: 'h-24 w-24',
};

interface BubbleParticle {
  id: number;
  x: number;
  size: number;
  delay: number;
}

/**
 * Otti — Lifune's soft organic vector Otter assistant.
 * Features blinking glossy eyes, wiggling ears, swaying tail, a translucent lagoon
 * water-pebble held in its paws, and a playful jelly-squish + water-bubble pop on tap.
 */
export function OttiMascot({
  size = 'md',
  pose = 'idle',
  interactive = true,
  className,
  label = 'Otti',
}: {
  size?: OttiSize;
  pose?: OttiPose;
  interactive?: boolean;
  className?: string;
  label?: string;
}) {
  const reduced = useReducedMotion();
  const [booped, setBooped] = useState(false);
  const [bubbles, setBubbles] = useState<BubbleParticle[]>([]);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const seqRef = useRef(0);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const effectivePose: OttiPose = booped ? 'happy' : pose;

  const triggerBoop = () => {
    if (!interactive) return;
    setBooped(true);
    if (!reduced) {
      const base = ++seqRef.current * 10;
      setBubbles([
        { id: base + 1, x: -14, size: 7, delay: 0 },
        { id: base + 2, x: 4, size: 9, delay: 0.06 },
        { id: base + 3, x: 16, size: 6, delay: 0.12 },
      ]);
    }
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setBooped(false);
      setBubbles([]);
    }, 1500);
  };

  const svgContent = (
    <motion.div
      animate={
        booped && !reduced
          ? {
              scaleX: [1, 1.15, 0.91, 1.04, 1],
              scaleY: [1, 0.85, 1.1, 0.97, 1],
              y: [0, 2, -7, 0.5, 0],
            }
          : { scaleX: 1, scaleY: 1, y: 0 }
      }
      transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center select-none',
        SIZE_MAP[size],
        effectivePose === 'happy' && !booped && 'otti-float',
        className,
      )}
    >
      {/* Rising mini water bubbles on boop */}
      <AnimatePresence>
        {bubbles.map((b) => (
          <motion.span
            key={b.id}
            initial={{ opacity: 0, y: 0, x: b.x, scale: 0.4 }}
            animate={{ opacity: [0, 0.9, 0], y: -26, x: b.x + (b.x > 0 ? 4 : -4), scale: 1.15 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.95, delay: b.delay, ease: 'easeOut' }}
            aria-hidden="true"
            style={{ width: b.size, height: b.size }}
            className="pointer-events-none absolute -top-1 rounded-full border border-primary/45 bg-primary/20 backdrop-blur-[1px]"
          />
        ))}
      </AnimatePresence>

      <svg
        viewBox="0 0 88 88"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full overflow-visible"
        role="img"
        aria-label={label}
      >
        {/* Soft water halo beneath Otti */}
        <ellipse cx="44" cy="78" rx="24" ry="5.5" fill="var(--water-glow)" />

        {/* Cozy swaying otter tail */}
        <g className="otti-tail">
          <path
            d="M58 62 C70 60, 79 52, 76 44 C73 38, 65 44, 60 52 Z"
            fill="#8D5E41"
          />
          <path
            d="M62 59 C70 57, 74 52, 73 47"
            stroke="#A87454"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </g>

        {/* Rounded otter body */}
        <ellipse cx="44" cy="61" rx="21" ry="18" fill="#9E6B4B" />
        {/* Warm cream belly */}
        <ellipse cx="44" cy="63" rx="13.5" ry="13" fill="#F6E8D7" />

        {/* Soft little feet */}
        <ellipse cx="32" cy="75.5" rx="6.5" ry="3.8" fill="#7D4F35" />
        <ellipse cx="56" cy="75.5" rx="6.5" ry="3.8" fill="#7D4F35" />

        {/* Soft round ears */}
        <g className="otti-ear-left">
          <circle cx="24" cy="24" r="7.5" fill="#8D5E41" />
          <circle cx="24.5" cy="24.5" r="4" fill="#F0D8C0" />
        </g>
        <g className="otti-ear-right">
          <circle cx="64" cy="24" r="7.5" fill="#8D5E41" />
          <circle cx="63.5" cy="24.5" r="4" fill="#F0D8C0" />
        </g>

        {/* Soft chubby otter head */}
        <ellipse cx="44" cy="36" rx="23.5" ry="19.5" fill="#A67252" />

        {/* Cream face muzzle patch */}
        <ellipse cx="44" cy="42.5" rx="14.5" ry="10.5" fill="#F7EADC" />

        {/* Rosy soft cheeks */}
        <ellipse cx="27.5" cy="40.5" rx="4.2" ry="2.4" fill="#F19B8B" fillOpacity="0.62" />
        <ellipse cx="60.5" cy="40.5" rx="4.2" ry="2.4" fill="#F19B8B" fillOpacity="0.62" />

        {/* Eyes (blinking or joyful curved arcs) */}
        {effectivePose === 'happy' ? (
          <g stroke="#261912" strokeWidth="2.8" strokeLinecap="round" fill="none">
            <path d="M30.5 34.5 Q34.5 29.5 38.5 34.5" />
            <path d="M49.5 34.5 Q53.5 29.5 57.5 34.5" />
          </g>
        ) : (
          <g className="otti-eyes">
            <circle cx="34.5" cy="34" r="3.6" fill="#231610" />
            <circle cx="35.8" cy="32.6" r="1.3" fill="#FFFFFF" />
            <circle cx="53.5" cy="34" r="3.6" fill="#231610" />
            <circle cx="54.8" cy="32.6" r="1.3" fill="#FFFFFF" />
          </g>
        )}

        {/* Rounded little nose + gentle smile */}
        <ellipse cx="44" cy="39.2" rx="4" ry="2.8" fill="#3B251B" />
        <ellipse cx="43.2" cy="38.5" rx="1.3" ry="0.7" fill="#765341" />
        <path
          d={
            effectivePose === 'happy'
              ? 'M38.5 43.2 Q44 48.2 49.5 43.2'
              : 'M40 43.8 Q44 46.5 48 43.8'
          }
          stroke="#4A2F22"
          strokeWidth="2.1"
          strokeLinecap="round"
          fill="none"
        />

        {/* Subtle whiskery dots */}
        <circle cx="34.5" cy="43.5" r="0.9" fill="#B58E76" />
        <circle cx="32" cy="45" r="0.9" fill="#B58E76" />
        <circle cx="53.5" cy="43.5" r="0.9" fill="#B58E76" />
        <circle cx="56" cy="45" r="0.9" fill="#B58E76" />

        {/* Translucent Lagoon Water Bubble / Pebble held by Otti */}
        <circle cx="44" cy="62" r="8.2" fill="var(--primary)" fillOpacity="0.22" />
        <circle
          cx="44"
          cy="62"
          r="7.4"
          fill="var(--water-light)"
          fillOpacity="0.45"
          stroke="var(--primary)"
          strokeOpacity="0.4"
          strokeWidth="1.2"
        />
        <ellipse cx="41.4" cy="59.2" rx="2.3" ry="1.3" transform="rotate(-25 41.4 59.2)" fill="#FFFFFF" fillOpacity="0.75" />

        {/* Cute rounded paws cradling the water bubble */}
        <ellipse cx="35.5" cy="61.5" rx="5" ry="3.8" transform="rotate(18 35.5 61.5)" fill="#8D5E41" />
        <ellipse cx="52.5" cy="61.5" rx="5" ry="3.8" transform="rotate(-18 52.5 61.5)" fill="#8D5E41" />

        {/* Thinking floating water bubbles */}
        {effectivePose === 'thinking' && (
          <g>
            <circle cx="69" cy="18" r="2.2" fill="var(--water-light)" fillOpacity="0.75" />
            <circle cx="75" cy="11.5" r="3.4" fill="var(--primary)" fillOpacity="0.45" />
            <circle cx="81" cy="5.5" r="4.4" fill="var(--water-light)" fillOpacity="0.65" />
          </g>
        )}
      </svg>
    </motion.div>
  );

  if (!interactive) return svgContent;

  return (
    <motion.button
      type="button"
      onClick={triggerBoop}
      whileHover={reduced ? undefined : { scale: 1.07 }}
      transition={BOUNCY_SPRING}
      aria-label={`${label} — tap to say hi`}
      title={label}
      className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-ring"
    >
      {svgContent}
    </motion.button>
  );
}

export function OttiNote({
  children,
  pose = 'idle',
  className,
}: {
  children: React.ReactNode;
  pose?: OttiPose;
  className?: string;
}) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-primary/20 bg-primary/8">
        <OttiMascot size="sm" pose={pose} />
      </div>
      <div className="min-w-0">
        <div className="text-[0.6875rem] font-bold uppercase tracking-wider text-primary">Otti</div>
        <p className="m-0 text-xs leading-relaxed text-muted-foreground">{children}</p>
      </div>
    </div>
  );
}
