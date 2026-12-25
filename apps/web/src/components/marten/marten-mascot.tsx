import type { ReactNode } from 'react';
import { MartenMeadowCluster } from '@/components/botanical/pine-grass-accents';
import { cn } from '@/lib/utils';

export type MartenMascotPose = 'idle' | 'focus' | 'thinking' | 'happy' | 'rest';
export type MartenMascotSize = 'xs' | 'sm' | 'md' | 'lg';

const sizeClasses: Record<MartenMascotSize, string> = {
  xs: 'h-6 w-7',
  sm: 'h-[42px] w-[48px]',
  md: 'h-16 w-[72px]',
  lg: 'h-[92px] w-[104px]',
};

/** 16-bit Pixel Art SVG pine marten mascot with smooth 60fps CSS animations. */
export function MartenMascot({
  pose = 'idle',
  size = 'md',
  className = '',
  label,
}: {
  pose?: MartenMascotPose;
  size?: MartenMascotSize;
  className?: string;
  label?: string;
}) {
  return (
    <span
      className={cn(
        'marten-mascot inline-flex shrink-0 items-center justify-center leading-none',
        `marten-mascot--${pose}`,
        sizeClasses[size],
        className,
      )}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <svg
        viewBox="0 0 96 80"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        shapeRendering="crispEdges"
        className="marten-mascot__svg block h-full w-full"
      >
        {/* Fluffy Pixel Tail */}
        <g className="marten-mascot__tail">
          <rect rx="0.8" x="64" y="48" width="12" height="12" fill="#2A1D12" />
          <rect rx="0.8" x="70" y="38" width="12" height="14" fill="#2A1D12" />
          <rect rx="0.8" x="62" y="50" width="10" height="8" fill="#5C3B20" />
          <rect rx="0.8" x="68" y="42" width="10" height="10" fill="#79512F" />
          <rect rx="0.8" x="74" y="34" width="8" height="8" fill="#2A1D12" />
          <rect rx="0.8" x="74" y="36" width="6" height="8" fill="#A47247" />
        </g>

        {/* Body Silhouette Outline & Chestnut Coat */}
        <rect rx="0.8" x="26" y="44" width="36" height="24" fill="#2A1D12" />
        <rect rx="0.8" x="22" y="48" width="44" height="16" fill="#2A1D12" />
        <rect rx="0.8" x="28" y="46" width="32" height="18" fill="#79512F" />
        <rect rx="0.8" x="26" y="50" width="36" height="12" fill="#79512F" />

        {/* Warm Cream Throat Bib */}
        <rect rx="0.8" x="34" y="46" width="20" height="12" fill="#F4D7A5" />
        <rect rx="0.8" x="38" y="56" width="12" height="6" fill="#F4D7A5" />

        {/* Pixel Paws */}
        <rect rx="0.8" x="28" y="64" width="12" height="8" fill="#2A1D12" />
        <rect rx="0.8" x="30" y="66" width="8" height="4" fill="#3D2918" />
        <rect rx="0.8" x="48" y="64" width="12" height="8" fill="#2A1D12" />
        <rect rx="0.8" x="50" y="66" width="8" height="4" fill="#3D2918" />

        {/* Head Group */}
        <g className="marten-mascot__head">
          {/* Ears */}
          <rect rx="0.8" x="24" y="12" width="12" height="12" fill="#2A1D12" />
          <rect rx="0.8" x="26" y="14" width="8" height="8" fill="#79512F" />
          <rect rx="0.8" x="28" y="16" width="4" height="4" fill="#E1B77B" />

          <rect rx="0.8" x="52" y="12" width="12" height="12" fill="#2A1D12" />
          <rect rx="0.8" x="54" y="14" width="8" height="8" fill="#79512F" />
          <rect rx="0.8" x="56" y="16" width="4" height="4" fill="#E1B77B" />

          {/* Head Block Outline & Warm Coat */}
          <rect rx="0.8" x="24" y="18" width="40" height="26" fill="#2A1D12" />
          <rect rx="0.8" x="20" y="22" width="48" height="18" fill="#2A1D12" />
          <rect rx="0.8" x="26" y="20" width="36" height="22" fill="#8C5F38" />
          <rect rx="0.8" x="24" y="24" width="40" height="14" fill="#8C5F38" />
          <rect rx="0.8" x="34" y="20" width="20" height="4" fill="#A47247" />

          {/* Cream Muzzle & Tiny Nose */}
          <rect rx="0.8" x="34" y="34" width="20" height="8" fill="#F7F4E9" />
          <rect rx="0.8" x="38" y="32" width="12" height="4" fill="#F7F4E9" />
          <rect rx="0.8" x="42" y="34" width="4" height="3" fill="#2A1D12" />
          <rect rx="0.8" x="40" y="39" width="8" height="2" fill="#2A1D12" />

          {/* Rosy happy blush pixels */}
          {pose === 'happy' && (
            <>
              <rect rx="0.8" x="28" y="34" width="4" height="3" fill="#E58B73" />
              <rect rx="0.8" x="56" y="34" width="4" height="3" fill="#E58B73" />
            </>
          )}

          {/* Pixel Eyes */}
          {pose === 'rest' ? (
            <>
              <rect rx="0.8" x="30" y="29" width="8" height="2" fill="#2A1D12" />
              <rect rx="0.8" x="50" y="29" width="8" height="2" fill="#2A1D12" />
            </>
          ) : (
            <g className="marten-mascot__eyes">
              <rect rx="0.8" x="32" y="26" width="5" height="6" fill="#1E1710" />
              <rect rx="0.8" x="32" y="26" width="2" height="2" fill="#FFFDF7" />
              <rect rx="0.8" x="51" y="26" width="5" height="6" fill="#1E1710" />
              <rect rx="0.8" x="51" y="26" width="2" height="2" fill="#FFFDF7" />
            </g>
          )}
        </g>

        {/* Square Pixel Thought Cubes */}
        {pose === 'thinking' && (
          <g className="marten-mascot__thought" fill="#E1B77B">
            <rect rx="0.8" x="72" y="18" width="4" height="4" />
            <rect rx="0.8" x="78" y="12" width="6" height="6" />
            <rect rx="0.8" x="86" y="5" width="7" height="7" />
          </g>
        )}
      </svg>
    </span>
  );
}

/** Inline editorial whisper note spoken by Marten. */
export function MartenNote({
  children,
  pose = 'idle',
  className,
}: {
  children: ReactNode;
  pose?: MartenMascotPose;
  className?: string;
}) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <div className="flex shrink-0 flex-col items-center">
        <MartenMascot pose={pose} size="sm" label="Marten" />
        <MartenMeadowCluster className="-mt-2.5 w-14 scale-75" />
      </div>
      <div className="min-w-0 text-xs sm:text-sm leading-relaxed text-muted-foreground">
        <span className="mb-0.5 block text-[0.75rem] font-bold tracking-wide text-chestnut">
          Marten
        </span>
        {children}
      </div>
    </div>
  );
}
