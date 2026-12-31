'use client';

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';
import { FOLDER_TAB_SPRING } from '@/components/ui/motion-tokens';

export interface SlidingTabOption<T extends string> {
  value: T;
  label: string;
  count?: number;
  icon?: ReactNode;
  description?: string;
  group?: string;
}

interface TabGeometry {
  left: number;
  width: number;
}

interface VerticalTabGeometry {
  top: number;
  height: number;
}

/**
 * Exact 12x13 inverted concave fillet SVG ported from project.verune:
 * bridges the active tab's vertical border seamlessly into the card's top border.
 */
function ConcaveFillet({ side }: { side: 'left' | 'right' }) {
  return (
    <svg
      width="12"
      height="13"
      viewBox="0 0 12 13"
      fill="none"
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute bottom-0 select-none',
        side === 'left' ? '-left-[12px]' : '-right-[12px] -scale-x-100',
      )}
    >
      <path
        d="M11.5 0 L12 0 L12 13 L0 13 L0 11.5 L0.5 11.5 A11 11 0 0 0 11.5 0.5 Z"
        fill="var(--card)"
      />
      <path
        d="M11.5 0 L11.5 0.5 A11 11 0 0 1 0.5 11.5 L0 11.5"
        stroke="var(--border)"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/** Exact 13x12 inverted concave fillet SVG for Vertical Connected Folder-Tabs. */
function VerticalConcaveFillet({ side }: { side: 'top' | 'bottom' }) {
  return (
    <svg
      width="13"
      height="12"
      viewBox="0 0 13 12"
      fill="none"
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute right-0 select-none',
        side === 'top' ? '-top-[12px]' : '-bottom-[12px] -scale-y-100',
      )}
    >
      <path
        d="M0 11.5 L0 12 L13 12 L13 0 L11.5 0 L11.5 0.5 A11 11 0 0 1 0.5 11.5 Z"
        fill="var(--card)"
      />
      <path
        d="M11.5 0 L11.5 0.5 A11 11 0 0 1 0.5 11.5 L0 11.5"
        stroke="var(--border)"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export function FolderTabs<T extends string>({
  items,
  value,
  onChange,
  ariaLabel = 'Tabs',
  className,
}: {
  items: ReadonlyArray<SlidingTabOption<T>>;
  value: T;
  onChange: (next: T) => void;
  ariaLabel?: string;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [activeRect, setActiveRect] = useState<TabGeometry | null>(null);
  const [hoverRect, setHoverRect] = useState<TabGeometry | null>(null);
  const [hoveredValue, setHoveredValue] = useState<T | null>(null);
  const [scrollCue, setScrollCue] = useState<{ left: boolean; right: boolean }>({
    left: false,
    right: false,
  });

  const activeIndex = Math.max(
    0,
    items.findIndex((item) => item.value === value),
  );
  const isFirstActive = activeIndex === 0;

  const updateScrollCue = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const left = el.scrollLeft > 4;
    const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
    setScrollCue((prev) => (prev.left === left && prev.right === right ? prev : { left, right }));
  }, []);

  const measureTab = useCallback((index: number): TabGeometry | null => {
    const el = buttonRefs.current[index];
    if (!el) return null;
    return { left: el.offsetLeft, width: el.offsetWidth };
  }, []);

  const syncMeasurements = useCallback(() => {
    const nextActive = measureTab(activeIndex);
    if (nextActive) setActiveRect(nextActive);
    if (hoveredValue !== null) {
      const hIdx = items.findIndex((item) => item.value === hoveredValue);
      setHoverRect(hIdx >= 0 && hIdx !== activeIndex ? measureTab(hIdx) : null);
    }
  }, [activeIndex, hoveredValue, items, measureTab]);

  useLayoutEffect(() => {
    syncMeasurements();
  }, [syncMeasurements]);

  useEffect(() => {
    const track = trackRef.current;
    const scroller = scrollRef.current;
    updateScrollCue();
    if (!track || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      syncMeasurements();
      updateScrollCue();
    });
    ro.observe(track);
    if (scroller) ro.observe(scroller);
    buttonRefs.current.forEach((btn) => {
      if (btn) ro.observe(btn);
    });
    return () => ro.disconnect();
  }, [items.length, syncMeasurements, updateScrollCue]);

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (items.length <= 1) return;
    let nextIdx = idx;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % items.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + items.length) % items.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = items.length - 1;
    else return;
    e.preventDefault();
    const target = items[nextIdx];
    if (target) {
      onChange(target.value);
      buttonRefs.current[nextIdx]?.focus();
    }
  };

  const showHoverPill = Boolean(hoverRect && hoveredValue !== null && hoveredValue !== value);

  return (
    <div className={cn('relative z-20 -mb-[1px] min-w-0 max-w-full', className)}>
      {scrollCue.left && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-40 w-8 bg-gradient-to-r from-background via-background/80 to-transparent"
        />
      )}
      {scrollCue.right && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-40 flex w-9 items-center justify-end bg-gradient-to-l from-background via-background/90 to-transparent pr-1"
        >
          <span className="inline-block size-1.5 rounded-full bg-primary/70" />
        </span>
      )}
      <div
        ref={scrollRef}
        onScroll={updateScrollCue}
        className="no-scrollbar flex min-w-0 max-w-full items-end overflow-x-auto overscroll-x-contain"
      >
        <div
          ref={trackRef}
          role="tablist"
          aria-label={ariaLabel}
          onMouseLeave={() => {
            setHoveredValue(null);
            setHoverRect(null);
          }}
          className="relative inline-flex shrink-0 items-end pr-6"
        >
          {hoverRect && (
            <motion.span
              aria-hidden="true"
              initial={false}
              animate={{
                x: hoverRect.left + 3,
                width: Math.max(0, hoverRect.width - 6),
                opacity: showHoverPill ? 1 : 0,
              }}
              transition={prefersReducedMotion ? { duration: 0.01 } : FOLDER_TAB_SPRING}
              className="pointer-events-none absolute top-[5px] bottom-[7px] left-0 z-10 rounded-[10px] bg-foreground/[0.06] dark:bg-white/[0.08]"
            />
          )}

          {activeRect && (
            <motion.span
              aria-hidden="true"
              data-folder-ear="true"
              initial={false}
              animate={{ x: activeRect.left, width: activeRect.width }}
              transition={prefersReducedMotion ? { duration: 0.01 } : FOLDER_TAB_SPRING}
              className="pointer-events-none absolute top-0 bottom-0 left-0 z-20 rounded-t-[13px] border-t border-r border-l border-border bg-card"
            >
              <span className="absolute inset-x-3 top-0 h-[2.5px] rounded-b-full bg-primary" />
              <motion.span
                initial={false}
                animate={{ opacity: isFirstActive ? 0 : 1 }}
                transition={{ duration: prefersReducedMotion ? 0.01 : 0.16 }}
                className="pointer-events-none absolute inset-y-0 left-0"
              >
                <ConcaveFillet side="left" />
              </motion.span>
              <ConcaveFillet side="right" />
            </motion.span>
          )}

          {items.map((item, idx) => {
            const active = item.value === value;
            const isStaticFallback = active && !activeRect;

            return (
              <button
                key={item.value}
                ref={(el) => {
                  buttonRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                tabIndex={active ? 0 : -1}
                aria-selected={active}
                onClick={() => onChange(item.value)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
                onMouseEnter={() => {
                  setHoveredValue(item.value);
                  setHoverRect(!active ? measureTab(idx) : null);
                }}
                onFocus={() => {
                  if (!active) {
                    setHoveredValue(item.value);
                    setHoverRect(measureTab(idx));
                  }
                }}
                onBlur={() => {
                  setHoveredValue(null);
                  setHoverRect(null);
                }}
                className={cn(
                  'relative z-30 inline-flex h-[42px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap px-3.5 pb-[1px] text-xs transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset sm:px-4',
                  active
                    ? 'font-semibold text-primary'
                    : 'font-medium text-muted-foreground hover:text-foreground',
                  isStaticFallback &&
                    'rounded-t-[13px] border-t border-r border-l border-border bg-card',
                )}
              >
                {isStaticFallback && (
                  <>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-3 top-0 h-[2.5px] rounded-b-full bg-primary"
                    />
                    {idx > 0 && <ConcaveFillet side="left" />}
                    <ConcaveFillet side="right" />
                  </>
                )}
                {item.icon && (
                  <span
                    className={cn(
                      'inline-flex shrink-0 items-center transition-colors duration-150',
                      active ? 'text-primary' : 'text-muted-foreground',
                    )}
                  >
                    {item.icon}
                  </span>
                )}
                <span>{item.label}</span>
                {typeof item.count === 'number' && (
                  <span
                    className={cn(
                      'inline-flex min-w-[18px] items-center justify-center rounded-full px-1.5 py-0.5 font-mono text-[10px] leading-none font-semibold tabular-nums transition-colors duration-150',
                      active
                        ? 'bg-primary/14 text-primary'
                        : 'bg-foreground/[0.06] text-muted-foreground dark:bg-white/[0.08]',
                    )}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function FolderTabsCard<T extends string>({
  items,
  value,
  onChange,
  ariaLabel = 'Tabs',
  headerRight,
  toolbar,
  className,
  cardClassName,
  style,
  children,
}: {
  items: ReadonlyArray<SlidingTabOption<T>>;
  value: T;
  onChange: (next: T) => void;
  ariaLabel?: string;
  headerRight?: ReactNode;
  toolbar?: ReactNode;
  className?: string;
  cardClassName?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const isFirstActive = items.findIndex((item) => item.value === value) <= 0;

  return (
    <div style={style} className={cn('min-w-0', className)}>
      <div className="flex items-end justify-between gap-3">
        <FolderTabs items={items} value={value} onChange={onChange} ariaLabel={ariaLabel} />
        {headerRight && (
          <div className="hidden shrink-0 items-center gap-2 pb-2 sm:flex">{headerRight}</div>
        )}
      </div>

      <div
        className={cn(
          'relative z-10 overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-[border-top-left-radius] duration-200',
          isFirstActive && 'rounded-tl-none',
          cardClassName,
        )}
      >
        {toolbar && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-4 py-3 sm:px-5">
            {toolbar}
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

export function VerticalFolderTabs<T extends string>({
  items,
  value,
  onChange,
  ariaLabel = 'Categories',
  className,
}: {
  items: ReadonlyArray<SlidingTabOption<T>>;
  value: T;
  onChange: (next: T) => void;
  ariaLabel?: string;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [activeRect, setActiveRect] = useState<VerticalTabGeometry | null>(null);
  const [hoverRect, setHoverRect] = useState<VerticalTabGeometry | null>(null);
  const [hoveredValue, setHoveredValue] = useState<T | null>(null);

  const activeIndex = Math.max(
    0,
    items.findIndex((item) => item.value === value),
  );
  const hasTopGroupHeader = Boolean(items[0]?.group);
  const isFlushTop = activeIndex === 0 && !hasTopGroupHeader;

  const measureTab = useCallback((index: number): VerticalTabGeometry | null => {
    const el = buttonRefs.current[index];
    if (!el) return null;
    return { top: el.offsetTop, height: el.offsetHeight };
  }, []);

  const syncMeasurements = useCallback(() => {
    const nextActive = measureTab(activeIndex);
    if (nextActive) setActiveRect(nextActive);
    if (hoveredValue !== null) {
      const hIdx = items.findIndex((item) => item.value === hoveredValue);
      setHoverRect(hIdx >= 0 && hIdx !== activeIndex ? measureTab(hIdx) : null);
    }
  }, [activeIndex, hoveredValue, items, measureTab]);

  useLayoutEffect(() => {
    syncMeasurements();
  }, [syncMeasurements]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => syncMeasurements());
    ro.observe(track);
    buttonRefs.current.forEach((btn) => {
      if (btn) ro.observe(btn);
    });
    return () => ro.disconnect();
  }, [items.length, syncMeasurements]);

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (items.length <= 1) return;
    let nextIdx = idx;
    if (e.key === 'ArrowDown') nextIdx = (idx + 1) % items.length;
    else if (e.key === 'ArrowUp') nextIdx = (idx - 1 + items.length) % items.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = items.length - 1;
    else return;
    e.preventDefault();
    const target = items[nextIdx];
    if (target) {
      onChange(target.value);
      buttonRefs.current[nextIdx]?.focus();
    }
  };

  const showHoverPill = Boolean(hoverRect && hoveredValue !== null && hoveredValue !== value);

  return (
    <div
      ref={trackRef}
      role="tablist"
      aria-orientation="vertical"
      aria-label={ariaLabel}
      onMouseLeave={() => {
        setHoveredValue(null);
        setHoverRect(null);
      }}
      className={cn(
        'relative z-20 -mr-[1px] flex w-[236px] shrink-0 flex-col pb-4',
        hasTopGroupHeader && 'pt-3',
        className,
      )}
    >
      {hoverRect && (
        <motion.span
          aria-hidden="true"
          initial={false}
          animate={{
            y: hoverRect.top + 3,
            height: Math.max(0, hoverRect.height - 6),
            opacity: showHoverPill ? 1 : 0,
          }}
          transition={prefersReducedMotion ? { duration: 0.01 } : FOLDER_TAB_SPRING}
          className="pointer-events-none absolute top-0 right-2 left-1 z-10 rounded-[10px] bg-foreground/[0.06] dark:bg-white/[0.08]"
        />
      )}

      {activeRect && (
        <motion.span
          aria-hidden="true"
          initial={false}
          animate={{ y: activeRect.top, height: activeRect.height }}
          transition={prefersReducedMotion ? { duration: 0.01 } : FOLDER_TAB_SPRING}
          className="pointer-events-none absolute top-0 right-0 left-0 z-20 rounded-l-[13px] border-t border-b border-l border-border bg-card"
        >
          <span className="absolute inset-y-2.5 left-0 w-[3px] rounded-r-full bg-primary" />
          <motion.span
            initial={false}
            animate={{ opacity: isFlushTop ? 0 : 1 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.16 }}
            className="pointer-events-none absolute inset-x-0 top-0"
          >
            <VerticalConcaveFillet side="top" />
          </motion.span>
          <VerticalConcaveFillet side="bottom" />
        </motion.span>
      )}

      {items.map((item, idx) => {
        const active = item.value === value;
        const isStaticFallback = active && !activeRect;
        const prevGroup = idx > 0 ? items[idx - 1]?.group : undefined;
        const showGroupHeader = Boolean(item.group && item.group !== prevGroup);

        return (
          <div key={item.value} className="flex flex-col">
            {showGroupHeader && (
              <div
                className={cn(
                  'px-3.5 pb-1.5 text-[10.5px] font-semibold tracking-wider text-muted-foreground uppercase select-none',
                  idx > 0 ? 'mt-4 mr-3 border-t border-border/60 pt-3.5' : 'pt-0.5',
                )}
              >
                {item.group}
              </div>
            )}
            <button
              ref={(el) => {
                buttonRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              tabIndex={active ? 0 : -1}
              aria-selected={active}
              onClick={() => onChange(item.value)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              onMouseEnter={() => {
                setHoveredValue(item.value);
                setHoverRect(!active ? measureTab(idx) : null);
              }}
              onFocus={() => {
                if (!active) {
                  setHoveredValue(item.value);
                  setHoverRect(measureTab(idx));
                }
              }}
              onBlur={() => {
                setHoveredValue(null);
                setHoverRect(null);
              }}
              className={cn(
                'relative z-30 flex h-[44px] w-full cursor-pointer items-center gap-2.5 px-4 text-left text-xs transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
                active
                  ? 'font-semibold text-primary'
                  : 'font-medium text-muted-foreground hover:text-foreground',
                isStaticFallback &&
                  'rounded-l-[13px] border-t border-b border-l border-border bg-card',
              )}
            >
              {isStaticFallback && (
                <>
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-2.5 left-0 w-[3px] rounded-r-full bg-primary"
                  />
                  {!isFlushTop && <VerticalConcaveFillet side="top" />}
                  <VerticalConcaveFillet side="bottom" />
                </>
              )}
              {item.icon && (
                <span
                  className={cn(
                    'inline-flex shrink-0 items-center transition-colors duration-150',
                    active ? 'text-primary' : 'text-muted-foreground',
                  )}
                >
                  {item.icon}
                </span>
              )}
              <span className="min-w-0 flex-1 truncate">{item.label}</span>
              {typeof item.count === 'number' && (
                <span
                  className={cn(
                    'inline-flex min-w-[20px] shrink-0 items-center justify-center rounded-full px-1.5 py-0.5 font-mono text-[10px] leading-none font-semibold tabular-nums transition-colors duration-150',
                    active
                      ? 'bg-primary/14 text-primary'
                      : 'bg-foreground/[0.06] text-muted-foreground dark:bg-white/[0.08]',
                  )}
                >
                  {item.count}
                </span>
              )}
            </button>
          </div>
        );
      })}
    </div>
  );
}

export function VerticalFolderTabsCard<T extends string>({
  items,
  value,
  onChange,
  ariaLabel = 'Categories',
  className,
  cardClassName,
  style,
  children,
}: {
  items: ReadonlyArray<SlidingTabOption<T>>;
  value: T;
  onChange: (next: T) => void;
  ariaLabel?: string;
  className?: string;
  cardClassName?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const activeIdx = items.findIndex((item) => item.value === value);
  const hasTopGroupHeader = Boolean(items[0]?.group);
  const isFirstDesktopFlush = activeIdx <= 0 && !hasTopGroupHeader;
  const isFirstMobileFlush = activeIdx <= 0;

  return (
    <div
      style={style}
      className={cn('flex min-w-0 flex-col lg:flex-row lg:items-start', className)}
    >
      <div className="lg:hidden">
        <FolderTabs items={items} value={value} onChange={onChange} ariaLabel={ariaLabel} />
      </div>
      <div className="hidden lg:block">
        <VerticalFolderTabs
          items={items}
          value={value}
          onChange={onChange}
          ariaLabel={ariaLabel}
        />
      </div>
      <div
        className={cn(
          'relative z-10 min-w-0 flex-1 overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-[border-top-left-radius] duration-200',
          isFirstMobileFlush && 'rounded-tl-none',
          isFirstDesktopFlush ? 'lg:rounded-tl-none' : 'lg:rounded-tl-2xl',
          cardClassName,
        )}
      >
        {children}
      </div>
    </div>
  );
}

export function SlidingTabs<T extends string>({
  items,
  value,
  onChange,
  size = 'md',
  ariaLabel = 'Tabs',
  className,
}: {
  items: ReadonlyArray<SlidingTabOption<T>>;
  value: T;
  onChange: (next: T) => void;
  size?: 'sm' | 'md';
  ariaLabel?: string;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();
  const groupId = useId();

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        'inline-flex flex-wrap items-center gap-1 rounded-xl border border-border bg-muted/65 p-1',
        className,
      )}
    >
      {items.map((item) => {
        const active = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.value)}
            className={cn(
              'relative inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg font-medium transition-colors duration-150 active:scale-[0.985]',
              size === 'sm' ? 'min-h-[28px] px-2.5 text-[11px]' : 'min-h-[34px] px-3 text-xs',
              active
                ? 'font-semibold text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {active && (
              <motion.span
                layoutId={prefersReducedMotion ? undefined : groupId}
                transition={FOLDER_TAB_SPRING}
                aria-hidden="true"
                className="absolute inset-0 rounded-lg bg-primary shadow-xs"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5 whitespace-nowrap">
              {item.icon}
              <span>{item.label}</span>
              {typeof item.count === 'number' && (
                <span
                  className={cn(
                    'rounded-full px-1.5 py-0.5 font-mono text-[10px] leading-none tabular-nums',
                    active
                      ? 'bg-primary-foreground/20 text-primary-foreground'
                      : 'bg-background/80 text-muted-foreground',
                  )}
                >
                  {item.count}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
