import { cn } from '@/lib/utils';

function clampRatio(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

function growthStage(value: number): 'sprout' | 'growing' | 'flourish' {
  const ratio = clampRatio(value);
  if (ratio >= 0.75) return 'flourish';
  if (ratio >= 0.35) return 'growing';
  return 'sprout';
}

function PixelPine({
  x,
  y,
  scale = 1,
  tone = 'mid',
  opacity = 1,
}: {
  x: number;
  y: number;
  scale?: number;
  tone?: 'deep' | 'mid' | 'light';
  opacity?: number;
}) {
  const mainFill =
    tone === 'deep'
      ? 'var(--pine-deep)'
      : tone === 'light'
        ? 'var(--pine-light)'
        : 'var(--pine-mid)';
  const capFill = tone === 'deep' ? 'var(--pine-mid)' : 'var(--pine-light)';

  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      <rect rx="0.8" x="-2" y="-6" width="4" height="6" fill="var(--chestnut)" opacity="0.82" />
      <rect rx="0.8" x="-12" y="-12" width="24" height="6" fill={mainFill} />
      <rect rx="0.8" x="-10" y="-18" width="20" height="6" fill={mainFill} />
      <rect rx="0.8" x="-8" y="-24" width="16" height="6" fill={capFill} />
      <rect rx="0.8" x="-6" y="-30" width="12" height="6" fill={capFill} />
      <rect rx="0.8" x="-3" y="-36" width="6" height="6" fill="var(--pine-light)" />
    </g>
  );
}

export function SidebarPineHorizon({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'pointer-events-none relative h-14 w-full overflow-hidden select-none',
        className,
      )}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 248 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMax slice"
        shapeRendering="crispEdges"
        className="block h-full w-full"
      >
        <rect rx="0.8" x="0" y="48" width="248" height="16" fill="var(--pine-mid)" opacity="0.1" />
        <rect rx="0.8" x="16" y="44" width="84" height="4" fill="var(--pine-mid)" opacity="0.1" />
        <rect rx="0.8" x="148" y="42" width="100" height="6" fill="var(--pine-mid)" opacity="0.1" />

        <PixelPine x={32} y={54} scale={0.78} tone="mid" opacity={0.34} />
        <PixelPine x={58} y={56} scale={1.02} tone="deep" opacity={0.4} />
        <PixelPine x={202} y={54} scale={0.9} tone="mid" opacity={0.36} />

        <rect rx="0.8" x="0" y="54" width="248" height="10" fill="var(--grass-mid)" opacity="0.22" />
        <rect rx="0.8" x="28" y="50" width="64" height="4" fill="var(--grass-mid)" opacity="0.18" />
        <rect rx="0.8" x="164" y="50" width="84" height="4" fill="var(--grass-mid)" opacity="0.18" />
        <rect rx="0.8" x="0" y="58" width="248" height="6" fill="var(--pine-deep)" opacity="0.16" />

        <rect rx="0.8" x="84" y="46" width="3" height="8" fill="var(--grass-deep)" opacity="0.58" />
        <rect rx="0.8" x="89" y="42" width="3" height="12" fill="var(--grass-tip)" opacity="0.64" />
        <rect rx="0.8" x="172" y="46" width="3" height="8" fill="var(--grass-mid)" opacity="0.52" />
        <rect rx="0.8" x="177" y="43" width="3" height="11" fill="var(--grass-tip)" opacity="0.6" />
      </svg>
    </div>
  );
}

export function HeaderPineSprig({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'pointer-events-none inline-flex shrink-0 items-center select-none opacity-80',
        className,
      )}
      aria-hidden="true"
    >
      <svg
        width="44"
        height="24"
        viewBox="0 0 44 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        shapeRendering="crispEdges"
      >
        <rect rx="0.8" x="6" y="16" width="12" height="2" fill="var(--pine-mid)" />
        <rect rx="0.8" x="16" y="14" width="10" height="2" fill="var(--pine-mid)" />
        <rect rx="0.8" x="24" y="11" width="10" height="2" fill="var(--pine-mid)" />
        <rect rx="0.8" x="12" y="10" width="4" height="6" fill="var(--grass-mid)" opacity="0.72" />
        <rect rx="0.8" x="20" y="8" width="4" height="6" fill="var(--pine-light)" opacity="0.78" />
        <rect rx="0.8" x="28" y="6" width="4" height="5" fill="var(--grass-tip)" opacity="0.82" />
        <rect rx="0.8" x="35" y="7" width="4" height="4" fill="var(--pine-light)" opacity="0.85" />
      </svg>
    </span>
  );
}

export function BotanicalGreetingStrip({
  progress,
  className,
}: {
  progress: number;
  className?: string;
}) {
  const ratio = clampRatio(progress);
  const stage = growthStage(ratio);
  const canopyScale = 0.88 + ratio * 0.16;
  const topCrownOpacity = 0.4 + ratio * 0.6;

  return (
    <div
      className={cn(
        'pointer-events-none relative h-[64px] w-[160px] shrink-0 overflow-hidden select-none',
        className,
      )}
      data-stage={stage}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 180 68"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        shapeRendering="crispEdges"
        className="block h-full w-full"
      >
        <rect rx="0.8" x="8" y="56" width="164" height="12" fill="var(--grass-mid)" opacity="0.22" />
        <rect rx="0.8" x="36" y="52" width="108" height="4" fill="var(--grass-mid)" opacity="0.2" />
        <rect rx="0.8" x="16" y="62" width="148" height="6" fill="var(--pine-deep)" opacity="0.16" />

        <g className="botanical-canopy-sway">
          <g transform={`translate(90 56) scale(${canopyScale.toFixed(2)})`}>
            <rect rx="0.8" x="-3" y="-8" width="6" height="8" fill="var(--chestnut)" opacity="0.85" />
            <rect rx="0.8" x="-20" y="-16" width="40" height="8" fill="var(--pine-deep)" />
            <rect rx="0.8" x="-15" y="-24" width="30" height="8" fill="var(--pine-mid)" />
            <rect
              x="-10"
              y="-32"
              width="20"
              height="8"
              fill="var(--pine-light)"
              style={{ opacity: topCrownOpacity.toFixed(2) }}
            />
            <rect
              x="-5"
              y="-40"
              width="10"
              height="8"
              fill="var(--grass-tip)"
              style={{ opacity: topCrownOpacity.toFixed(2) }}
            />
          </g>
        </g>

        <g opacity="0.55">
          <PixelPine x={36} y={54} scale={0.72} tone="mid" />
          <PixelPine x={146} y={54} scale={0.82} tone="deep" />
        </g>

        <g className="botanical-breeze-a">
          <rect rx="0.8" x="52" y="44" width="4" height="12" fill="var(--grass-deep)" opacity="0.7" />
          <rect rx="0.8" x="58" y="40" width="4" height="16" fill="var(--grass-tip)" opacity="0.82" />
        </g>
        <g className="botanical-breeze-b">
          <rect rx="0.8" x="122" y="44" width="4" height="12" fill="var(--grass-mid)" opacity="0.7" />
          <rect rx="0.8" x="128" y="41" width="4" height="15" fill="var(--grass-tip)" opacity="0.82" />
        </g>
      </svg>
    </div>
  );
}

export function PixelPineLogo({ className = 'h-5 w-5 text-primary' }: { className?: string }) {
  return (
    <svg
      className={cn(className, 'shrink-0')}
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      shapeRendering="crispEdges"
    >
      <rect rx="0.8" x="11" y="18" width="2" height="4" fill="currentColor" />
      <rect rx="0.8" x="4" y="14" width="16" height="4" fill="currentColor" />
      <rect rx="0.8" x="6" y="10" width="12" height="4" fill="currentColor" />
      <rect rx="0.8" x="8" y="6" width="8" height="4" fill="currentColor" />
      <rect rx="0.8" x="10" y="3" width="4" height="3" fill="currentColor" />
    </svg>
  );
}

export function PixelCornerTicks({ className }: { className?: string }) {
  return (
    <span className={cn('pointer-events-none absolute inset-0 select-none', className)} aria-hidden="true">
      <span className="absolute top-1 left-1 h-[3.5px] w-[3.5px] rounded-full bg-primary/55" />
      <span className="absolute top-1 right-1 h-[3.5px] w-[3.5px] rounded-full bg-primary/55" />
      <span className="absolute bottom-1 left-1 h-[3.5px] w-[3.5px] rounded-full bg-primary/55" />
      <span className="absolute right-1 bottom-1 h-[3.5px] w-[3.5px] rounded-full bg-primary/55" />
    </span>
  );
}

export function PixelGrassCtaAccent() {
  return (
    <span aria-hidden="true" className="pointer-events-none select-none">
      <svg
        viewBox="0 0 14 6"
        fill="none"
        shapeRendering="crispEdges"
        className="pointer-events-none absolute -top-[5px] left-2.5 h-[6px] w-[14px]"
      >
        <rect rx="0.8" x="2" y="4" width="10" height="2" fill="var(--grass-deep)" />
        <rect rx="0.8" x="3" y="2" width="2" height="2" fill="var(--grass-mid)" />
        <rect rx="0.8" x="4" y="0" width="2" height="2" fill="var(--grass-tip)" />
        <rect rx="0.8" x="8" y="2" width="2" height="2" fill="var(--grass-mid)" />
        <rect rx="0.8" x="9" y="1" width="2" height="1" fill="var(--grass-tip)" />
      </svg>

      {/* Right fuller pixel-grass tuft */}
      <svg
        viewBox="0 0 22 8"
        fill="none"
        shapeRendering="crispEdges"
        className="pointer-events-none absolute -top-[7px] right-2.5 h-[8px] w-[22px]"
      >
        <rect rx="0.8" x="2" y="6" width="18" height="2" fill="var(--grass-deep)" />
        <rect rx="0.8" x="4" y="4" width="2" height="2" fill="var(--pine-mid)" />
        <rect rx="0.8" x="5" y="2" width="2" height="2" fill="var(--grass-tip)" />
        <rect rx="0.8" x="9" y="3" width="2" height="3" fill="var(--grass-mid)" />
        <rect rx="0.8" x="10" y="1" width="2" height="2" fill="var(--grass-tip)" />
        <rect rx="0.8" x="14" y="4" width="2" height="2" fill="var(--grass-mid)" />
        <rect rx="0.8" x="15" y="2" width="2" height="2" fill="var(--grass-tip)" />
      </svg>
    </span>
  );
}

/**
 * Pixel meadow ground pad positioned neatly underneath MartenMascot.
 */
export function MartenMeadowCluster({ className }: { className?: string }) {
  return (
    <span
      className={cn('pointer-events-none inline-flex items-center justify-center select-none', className)}
      aria-hidden="true"
    >
      <svg
        width="88"
        height="18"
        viewBox="0 0 88 18"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        shapeRendering="crispEdges"
      >
        <rect rx="0.8" x="10" y="13" width="68" height="4" fill="var(--grass-mid)" opacity="0.28" />
        <rect rx="0.8" x="18" y="11" width="52" height="2" fill="var(--grass-deep)" opacity="0.22" />
        <rect rx="0.8" x="12" y="6" width="3" height="7" fill="var(--grass-deep)" opacity="0.68" />
        <rect rx="0.8" x="17" y="3" width="3" height="10" fill="var(--grass-tip)" opacity="0.78" />
        <rect rx="0.8" x="68" y="6" width="3" height="7" fill="var(--grass-mid)" opacity="0.7" />
        <rect rx="0.8" x="73" y="4" width="3" height="9" fill="var(--grass-tip)" opacity="0.78" />
      </svg>
    </span>
  );
}
