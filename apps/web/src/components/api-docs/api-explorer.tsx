'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Braces,
  Download,
  RefreshCw,
  Search,
  Copy,
  Check,
  Play,
  Lock,
  Globe,
  Database,
  Layers,
  ChevronDown,
  X,
  Clock,
  Loader2,
} from 'lucide-react';
import type {
  EndpointStatus,
  HealthReadyResponse,
  OpenApiDocument,
  OpenApiOperation,
} from '@lifune/shared';
import { WorkspaceHeader } from '@/components/layout/workspace-header';
import { MotionIcon } from '@/components/ui/motion-icon';
import { GooeySegmented } from '@/components/ui/gooey-segmented';
import { GooeyFilterBar } from '@/components/ui/gooey-filter-bar';
import { SquishyPill } from '@/components/ui/squishy-pill';
import { ApiResponseSkeleton, PixelSkeleton } from '@/components/ui/pixel-skeleton';
import { BOUNCY_SPRING, SQUISH_TAP } from '@/components/ui/motion-tokens';
import { useI18n } from '@/providers/i18n-provider';
import { cn } from '@/lib/utils';

interface FlattenedEndpoint {
  id: string;
  path: string;
  method: string;
  tag: string;
  status: EndpointStatus;
  phase: string;
  auth: string;
  operation: OpenApiOperation;
}

interface FieldRow {
  name: string;
  type: string;
  required: boolean;
  detail: string;
}

const METHOD_COLORS: Record<string, string> = {
  GET: 'border-emerald-500/35 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300',
  POST: 'border-blue-500/35 bg-blue-500/12 text-blue-700 dark:text-blue-300',
  PUT: 'border-amber-500/35 bg-amber-500/12 text-amber-700 dark:text-amber-300',
  PATCH: 'border-violet-500/35 bg-violet-500/12 text-violet-700 dark:text-violet-300',
  DELETE: 'border-rose-500/35 bg-rose-500/12 text-rose-700 dark:text-rose-300',
};

const HTTP_METHODS = ['GET', 'POST', 'PATCH', 'DELETE'] as const;

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000').replace(
  /\/$/,
  '',
);

const API_REQUEST_TIMEOUT_MS = 6000;

async function fetchWithTimeout(
  url: string,
  init: RequestInit = {},
  timeoutMs = API_REQUEST_TIMEOUT_MS,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new Error(`Request timed out (${Math.round(timeoutMs / 1000)}s)`);
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

function parseSchemaToRows(schema?: Record<string, unknown>, prefix = ''): FieldRow[] {
  if (!schema || typeof schema !== 'object') return [];
  const props = schema.properties as Record<string, Record<string, unknown>> | undefined;
  const requiredList = Array.isArray(schema.required) ? (schema.required as string[]) : [];
  if (!props) return [];

  const rows: FieldRow[] = [];
  for (const [key, def] of Object.entries(props)) {
    const fieldName = prefix ? `${prefix}.${key}` : key;
    const rawType = typeof def.type === 'string' ? def.type : 'object';
    const format = typeof def.format === 'string' ? ` (${def.format})` : '';
    const enumVals = Array.isArray(def.enum) ? `enum: ${(def.enum as string[]).join(' | ')}` : '';
    const example =
      def.example !== undefined
        ? `eg: ${typeof def.example === 'string' ? def.example : JSON.stringify(def.example)}`
        : '';
    const desc = typeof def.description === 'string' ? def.description : '';

    rows.push({
      name: fieldName,
      type: `${rawType}${format}`,
      required: requiredList.includes(key),
      detail: [example, enumVals, desc].filter(Boolean).join(' · ') || '—',
    });

    if (rawType === 'object' && def.properties) {
      rows.push(...parseSchemaToRows(def, fieldName));
    }
  }
  return rows;
}

function buildSampleFromSchema(schema?: Record<string, unknown>): unknown {
  if (!schema || typeof schema !== 'object') return null;
  if (schema.example !== undefined) return schema.example;
  const props = schema.properties as Record<string, Record<string, unknown>> | undefined;
  if (!props) return null;

  const out: Record<string, unknown> = {};
  for (const [key, def] of Object.entries(props)) {
    if (def.example !== undefined) {
      out[key] = def.example;
    } else if (def.type === 'object' && def.properties) {
      out[key] = buildSampleFromSchema(def);
    } else if (def.type === 'number' || def.type === 'integer') {
      out[key] = 0;
    } else if (def.type === 'boolean') {
      out[key] = true;
    } else if (def.format === 'date-time') {
      out[key] = '2026-12-24T08:00:00.000Z';
    } else if (Array.isArray(def.enum) && def.enum.length > 0) {
      out[key] = def.enum[0];
    } else {
      out[key] = 'string';
    }
  }
  return out;
}

function JsonHighlighter({ text }: { text: string }) {
  const lines = text.split('\n');
  return (
    <pre className="font-mono text-[0.75rem] leading-relaxed overflow-x-auto text-zinc-100 m-0">
      {lines.map((line, i) => {
        const keyMatch = line.match(/^(\s*)("[^"]+"):\s*(.*)$/);
        if (!keyMatch) {
          return (
            <div key={i} className="text-zinc-300">
              {line}
            </div>
          );
        }
        const [, indent, key, rest] = keyMatch;
        let valClass = 'text-zinc-200';
        if (rest.startsWith('"')) valClass = 'text-emerald-300';
        else if (/^\d/.test(rest)) valClass = 'text-amber-300';
        else if (rest.startsWith('true') || rest.startsWith('false') || rest.startsWith('null'))
          valClass = 'text-sky-300';
        return (
          <div key={i}>
            <span>{indent}</span>
            <span className="text-indigo-300">{key}</span>
            <span className="text-zinc-400">: </span>
            <span className={valClass}>{rest}</span>
          </div>
        );
      })}
    </pre>
  );
}

export function ApiExplorer({ spec }: { spec: OpenApiDocument }) {
  const { t } = useI18n();

  const endpoints = useMemo<FlattenedEndpoint[]>(() => {
    const list: FlattenedEndpoint[] = [];
    for (const [path, methods] of Object.entries(spec.paths)) {
      for (const [method, operation] of Object.entries(methods)) {
        const upper = method.toUpperCase();
        list.push({
          id: `${upper}:${path}`,
          path,
          method: upper,
          tag: operation.tags?.[0] ?? 'General',
          status: operation['x-status'] ?? 'coming_soon',
          phase: operation['x-phase'] ?? 'TBD',
          auth: operation['x-auth'] ?? 'jwt+workspace',
          operation,
        });
      }
    }
    return list;
  }, [spec]);

  const liveEndpoints = useMemo(() => endpoints.filter((e) => e.status === 'live'), [endpoints]);
  const plannedEndpoints = useMemo(() => endpoints.filter((e) => e.status !== 'live'), [endpoints]);

  const [listTab, setListTab] = useState<'live' | 'planned'>('live');
  const [selectedMethods, setSelectedMethods] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string>(
    liveEndpoints[0]?.id ?? endpoints[0]?.id ?? '',
  );
  const [schemaView, setSchemaView] = useState<'table' | 'json'>('table');
  const [codeLang, setCodeLang] = useState<'curl' | 'fetch'>('curl');
  const [mobilePane, setMobilePane] = useState<'doc' | 'try'>('doc');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const [tryState, setTryState] = useState<{
    loading: boolean;
    httpStatus?: number;
    latencyMs?: number;
    body?: string;
    error?: string;
  }>({ loading: false });

  const [health, setHealth] = useState<{
    loading: boolean;
    online: boolean;
    latencyMs?: number;
    data?: HealthReadyResponse;
  }>({ loading: true, online: false });

  const checkHealth = useCallback(async () => {
    setHealth((prev) => ({ ...prev, loading: true }));
    const start = performance.now();
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/health/ready`, { cache: 'no-store' });
      const latencyMs = Math.round(performance.now() - start);
      const data = (await res.json()) as HealthReadyResponse;
      setHealth({ loading: false, online: res.ok, latencyMs, data });
    } catch {
      setHealth({ loading: false, online: false });
    }
  }, []);

  useEffect(() => {
    void checkHealth();
  }, [checkHealth]);

  const toggleMethod = (method: string) => {
    setSelectedMethods((prev) =>
      prev.includes(method) ? prev.filter((m) => m !== method) : [...prev, method],
    );
  };

  const activeList = useMemo(() => {
    const base = listTab === 'live' ? liveEndpoints : plannedEndpoints;
    const q = search.trim().toLowerCase();
    return base.filter((ep) => {
      if (selectedMethods.length > 0 && !selectedMethods.includes(ep.method)) return false;
      if (!q) return true;
      return (
        ep.path.toLowerCase().includes(q) ||
        ep.method.toLowerCase().includes(q) ||
        ep.tag.toLowerCase().includes(q) ||
        (ep.operation.summary ?? '').toLowerCase().includes(q)
      );
    });
  }, [listTab, liveEndpoints, plannedEndpoints, search, selectedMethods]);

  const groupedEndpoints = useMemo(() => {
    return activeList.reduce<Record<string, FlattenedEndpoint[]>>((acc, ep) => {
      (acc[ep.tag] ??= []).push(ep);
      return acc;
    }, {});
  }, [activeList]);

  const selectedEndpoint = useMemo(
    () => endpoints.find((e) => e.id === selectedId) ?? activeList[0] ?? endpoints[0],
    [endpoints, selectedId, activeList],
  );

  useEffect(() => {
    setTryState({ loading: false });
  }, [selectedEndpoint?.id]);

  const copyText = (key: string, value: string) => {
    void navigator.clipboard?.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(spec, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lifune-openapi-3.1.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSendRequest = async () => {
    if (!selectedEndpoint || selectedEndpoint.status !== 'live') return;
    setTryState({ loading: true });
    const start = performance.now();
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}${selectedEndpoint.path}`, {
        method: selectedEndpoint.method,
        cache: 'no-store',
      });
      const latencyMs = Math.round(performance.now() - start);
      const raw = await res.text();
      let formatted = raw;
      try {
        formatted = JSON.stringify(JSON.parse(raw), null, 2);
      } catch {
        // leave plain text
      }
      setTryState({ loading: false, httpStatus: res.status, latencyMs, body: formatted });
    } catch (err) {
      setTryState({
        loading: false,
        error: err instanceof Error ? err.message : 'Network error',
      });
    }
  };

  const reqSchema = selectedEndpoint?.operation.requestBody?.content?.['application/json']?.schema;
  const res200Schema =
    selectedEndpoint?.operation.responses?.['200']?.content?.['application/json']?.schema;

  const reqRows = useMemo(() => parseSchemaToRows(reqSchema), [reqSchema]);
  const resRows = useMemo(() => parseSchemaToRows(res200Schema), [res200Schema]);
  const reqSample = useMemo(() => buildSampleFromSchema(reqSchema), [reqSchema]);
  const resSample = useMemo(() => buildSampleFromSchema(res200Schema), [res200Schema]);

  const fullUrl = selectedEndpoint ? `${API_BASE_URL}${selectedEndpoint.path}` : API_BASE_URL;
  const curlSnippet = selectedEndpoint
    ? `curl -X ${selectedEndpoint.method} "${fullUrl}" \\\n  -H "Accept: application/json"`
    : '';
  const fetchSnippet = selectedEndpoint
    ? `const res = await fetch("${fullUrl}", {\n  method: "${selectedEndpoint.method}",\n  headers: { Accept: "application/json" },\n});\nconst data = await res.json();`
    : '';

  const methodOptions = useMemo(
    () => HTTP_METHODS.map((m) => ({ id: m, label: m })),
    [],
  );

  const renderNavigatorList = (scope: 'desktop' | 'mobile', onPick?: () => void) => (
    <div className="flex flex-col h-full">
      {/* 2-Tab Split: Active (Live) vs Planned */}
      <GooeySegmented
        options={[
          {
            id: 'live' as const,
            label: (
              <>
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                <span>{t.apiDocs.tabLive}</span>
                <span className="font-mono opacity-80">({liveEndpoints.length})</span>
              </>
            ),
          },
          {
            id: 'planned' as const,
            label: (
              <>
                <span>{t.apiDocs.tabPlanned}</span>
                <span className="font-mono opacity-80">({plannedEndpoints.length})</span>
              </>
            ),
          },
        ]}
        value={listTab}
        onChange={(next) => {
          setListTab(next);
          setSelectedMethods([]);
          if (next === 'live' && liveEndpoints[0]) setSelectedId(liveEndpoints[0].id);
          if (next === 'planned' && plannedEndpoints[0]) setSelectedId(plannedEndpoints[0].id);
        }}
        layoutId={`api-list-tab-${scope}`}
        ariaLabel="Endpoint status"
        size="sm"
        className="w-full mb-2.5"
      />

      {/* Search */}
      <div className="relative mb-2.5">
        <MotionIcon
          icon={Search}
          effect="pulse"
          className="text-sm absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
        />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t.apiDocs.searchPlaceholder}
          className="h-9 w-full rounded-full border border-input bg-background pl-9 pr-3 text-base sm:text-xs outline-none focus:border-ring"
        />
      </div>

      {/* Gooey HTTP Method Filter Bar */}
      <div className="mb-3">
        <GooeyFilterBar
          count={activeList.length}
          countLabel={t.apiDocs.endpointsUnit}
          options={methodOptions}
          selectedIds={selectedMethods}
          onToggle={toggleMethod}
          onClearAll={() => setSelectedMethods([])}
        />
      </div>

      {/* Grouped Endpoint List */}
      <div className="flex-1 overflow-y-auto space-y-3 pr-0.5">
        {Object.keys(groupedEndpoints).length === 0 ? (
          <div className="py-6 text-center text-xs text-muted-foreground">
            {t.apiDocs.noEndpoints}
          </div>
        ) : (
          Object.entries(groupedEndpoints).map(([tag, items]) => (
            <div key={tag}>
              <div className="px-2.5 pb-1 text-[0.6875rem] font-semibold uppercase tracking-wider text-muted-foreground">
                {tag}
              </div>
              <div className="space-y-1">
                {items.map((ep) => {
                  const active = selectedEndpoint?.id === ep.id;
                  return (
                    <motion.button
                      key={ep.id}
                      type="button"
                      whileHover={{ x: 2 }}
                      whileTap={SQUISH_TAP}
                      transition={BOUNCY_SPRING}
                      onClick={() => {
                        setSelectedId(ep.id);
                        onPick?.();
                      }}
                      className={cn(
                        'w-full flex items-center gap-2 rounded-xl px-2.5 py-2 text-left transition-colors cursor-pointer border',
                        active
                          ? 'border-primary/35 bg-primary/12 text-foreground'
                          : 'border-transparent hover:bg-muted/60 text-foreground/85',
                      )}
                    >
                      <span
                        className={cn(
                          'shrink-0 rounded-full border px-1.5 py-0.5 font-mono text-[0.625rem] font-bold w-12 text-center',
                          METHOD_COLORS[ep.method],
                        )}
                      >
                        {ep.method}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-mono text-[0.75rem] font-medium">
                          {ep.path}
                        </span>
                        <span className="block truncate text-[0.6875rem] text-muted-foreground">
                          {ep.operation.summary}
                        </span>
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );

  const renderFieldTable = (title: string, rows: FieldRow[], sample: unknown) => {
    if (rows.length === 0 && !sample) return null;
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {title}
          </h3>
          <GooeySegmented
            options={[
              { id: 'table' as const, label: t.apiDocs.viewTable },
              { id: 'json' as const, label: t.apiDocs.viewJson },
            ]}
            value={schemaView}
            onChange={(next) => setSchemaView(next)}
            layoutId={`schema-view-${title}`}
            ariaLabel={title}
            size="sm"
          />
        </div>

        {schemaView === 'table' && rows.length > 0 ? (
          <div className="rounded-2xl border border-border overflow-hidden">
            <div className="hidden sm:grid grid-cols-[1.2fr_0.9fr_0.55fr_1.4fr] gap-2 border-b border-border bg-muted/50 px-3.5 py-2 text-[0.6875rem] font-semibold uppercase tracking-wider text-muted-foreground">
              <span>{t.apiDocs.colField}</span>
              <span>{t.apiDocs.colType}</span>
              <span>{t.apiDocs.colReq}</span>
              <span>{t.apiDocs.colDesc}</span>
            </div>
            <div className="divide-y divide-border">
              {rows.map((row) => (
                <div
                  key={row.name}
                  className="grid grid-cols-1 sm:grid-cols-[1.2fr_0.9fr_0.55fr_1.4fr] gap-1 sm:gap-2 px-3.5 py-2.5 text-xs"
                >
                  <span className="font-mono font-semibold text-foreground break-all">
                    {row.name}
                  </span>
                  <span className="font-mono text-[0.75rem] text-primary">{row.type}</span>
                  <span className="text-[0.75rem]">
                    {row.required ? (
                      <span className="text-rose-600 dark:text-rose-400 font-semibold">Yes</span>
                    ) : (
                      <span className="text-muted-foreground">Optional</span>
                    )}
                  </span>
                  <span className="text-[0.75rem] text-muted-foreground break-words">
                    {row.detail}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-border bg-zinc-950 p-3.5">
            <JsonHighlighter text={JSON.stringify(sample ?? {}, null, 2)} />
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-1 flex-col min-h-0">
      <WorkspaceHeader
        icon={<MotionIcon icon={Braces} effect="tilt" className="text-base" />}
        title={t.apiDocs.title}
        badge={
          <span className="hidden sm:inline-flex items-center rounded-full border border-border bg-muted/60 px-2.5 py-0.5 font-mono text-[0.6875rem] font-semibold text-muted-foreground">
            OpenAPI {spec.openapi}
          </span>
        }
        guide={t.apiDocs.guide}
        actions={
          <div className="flex items-center gap-2">
            {/* Compact Live Health Pill */}
            {health.loading ? (
              <PixelSkeleton className="h-8 w-28" />
            ) : (
              <motion.button
                type="button"
                whileTap={SQUISH_TAP}
                transition={BOUNCY_SPRING}
                onClick={() => void checkHealth()}
                className={cn(
                  'inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[0.75rem] font-semibold cursor-pointer transition-colors',
                  health.online
                    ? 'border-emerald-500/35 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                    : 'border-amber-500/35 bg-amber-500/12 text-amber-700 dark:text-amber-300',
                )}
                title={t.apiDocs.refresh}
              >
                <span
                  className={cn(
                    'h-2 w-2 rounded-full',
                    health.online ? 'bg-emerald-500' : 'bg-amber-500',
                  )}
                />
                <span>{health.online ? t.apiDocs.healthOnline : t.apiDocs.healthOffline}</span>
                {health.latencyMs !== undefined && (
                  <span className="font-mono opacity-80">{health.latencyMs}ms</span>
                )}
                <MotionIcon icon={RefreshCw} effect="spin" className="text-xs opacity-70" />
              </motion.button>
            )}

            <motion.button
              type="button"
              whileTap={SQUISH_TAP}
              transition={BOUNCY_SPRING}
              onClick={handleDownloadJson}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-background px-3 text-xs font-semibold text-foreground hover:bg-muted/70 cursor-pointer"
            >
              <MotionIcon icon={Download} effect="nudge-down" className="text-sm" />
              <span className="hidden sm:inline">{t.apiDocs.download}</span>
            </motion.button>
          </div>
        }
      />

      {/* Mobile Endpoint Picker Bar + Doc/Try Switcher */}
      <div className="lg:hidden border-b border-border bg-card p-3 space-y-2.5">
        <motion.button
          type="button"
          whileTap={SQUISH_TAP}
          transition={BOUNCY_SPRING}
          onClick={() => setPickerOpen(true)}
          className="flex h-11 w-full items-center justify-between gap-2 rounded-full border border-border bg-background px-3.5 text-left cursor-pointer"
        >
          <span className="flex items-center gap-2 min-w-0">
            {selectedEndpoint && (
              <span
                className={cn(
                  'shrink-0 rounded-full border px-2 py-0.5 font-mono text-[0.6875rem] font-bold',
                  METHOD_COLORS[selectedEndpoint.method],
                )}
              >
                {selectedEndpoint.method}
              </span>
            )}
            <span className="truncate font-mono text-xs font-semibold">
              {selectedEndpoint?.path ?? t.apiDocs.chooseEndpoint}
            </span>
          </span>
          <MotionIcon icon={ChevronDown} effect="nudge-down" className="text-base shrink-0 text-muted-foreground" />
        </motion.button>

        <GooeySegmented
          options={[
            { id: 'doc' as const, label: t.apiDocs.mobileDocTab },
            { id: 'try' as const, label: t.apiDocs.mobileTryTab },
          ]}
          value={mobilePane}
          onChange={(next) => setMobilePane(next)}
          layoutId="api-mobile-pane"
          ariaLabel="API view mode"
          className="w-full"
        />
      </div>

      {/* Stripe / Scalar 3-Column Master-Detail Layout */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[14.5rem_minmax(0,1fr)_19.5rem] xl:grid-cols-[16rem_minmax(0,1fr)_22rem] min-h-0">
        {/* Column 1: Desktop Navigator */}
        <aside className="hidden lg:flex flex-col border-r border-border bg-card/50 p-3 min-h-0 max-h-[calc(100dvh-4.25rem)] sticky top-[3.25rem]">
          {renderNavigatorList('desktop')}
        </aside>

        {/* Column 2: Readable Documentation */}
        <section
          className={cn(
            'p-4 sm:p-6 space-y-5 min-w-0',
            mobilePane !== 'doc' && 'hidden lg:block',
          )}
        >
          {selectedEndpoint ? (
            <>
              <div className="space-y-3 border-b border-border pb-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      'rounded-full border px-2.5 py-0.5 font-mono text-[0.75rem] font-bold',
                      METHOD_COLORS[selectedEndpoint.method],
                    )}
                  >
                    {selectedEndpoint.method}
                  </span>
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[0.6875rem] font-semibold',
                      selectedEndpoint.status === 'live'
                        ? 'border-emerald-500/35 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                        : 'border-border bg-muted/60 text-muted-foreground',
                    )}
                  >
                    {selectedEndpoint.status === 'live' && (
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    )}
                    {selectedEndpoint.status === 'live'
                      ? t.apiDocs.tabLive
                      : selectedEndpoint.status === 'building'
                        ? 'Building'
                        : 'Coming Soon'}
                  </span>
                  <span className="rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 font-mono text-[0.6875rem] font-semibold text-primary">
                    {selectedEndpoint.phase}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/50 px-2.5 py-0.5 text-[0.6875rem] font-medium text-muted-foreground">
                    {selectedEndpoint.auth === 'public' ? (
                      <MotionIcon icon={Globe} effect="spin" className="text-xs text-emerald-500" />
                    ) : (
                      <MotionIcon icon={Lock} effect="tilt" className="text-xs text-amber-500" />
                    )}
                    {selectedEndpoint.auth}
                  </span>
                </div>

                {/* Endpoint URL Bar with Morphing Copy Pill */}
                <div className="flex items-center justify-between gap-2 rounded-2xl border border-border bg-muted/40 px-3.5 py-2">
                  <code className="font-mono text-xs sm:text-sm font-semibold break-all text-foreground">
                    {selectedEndpoint.path}
                  </code>
                  <motion.button
                    type="button"
                    layout
                    whileTap={SQUISH_TAP}
                    transition={BOUNCY_SPRING}
                    onClick={() => copyText('url', fullUrl)}
                    className={cn(
                      'inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[0.75rem] font-semibold transition-colors cursor-pointer',
                      copiedKey === 'url'
                        ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : 'border-border bg-background text-foreground hover:bg-muted',
                    )}
                  >
                    <AnimatePresence mode="popLayout" initial={false}>
                      {copiedKey === 'url' ? (
                        <motion.span
                          key="copied"
                          initial={{ opacity: 0, scale: 0.7 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.7 }}
                          transition={BOUNCY_SPRING}
                          className="inline-flex items-center gap-1"
                        >
                          <MotionIcon icon={Check} effect="pop" className="text-xs text-emerald-500" />
                          <span>{t.apiDocs.copied}</span>
                        </motion.span>
                      ) : (
                        <motion.span
                          key="copy"
                          initial={{ opacity: 0, scale: 0.7 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.7 }}
                          transition={BOUNCY_SPRING}
                          className="inline-flex items-center gap-1"
                        >
                          <MotionIcon icon={Copy} effect="pop" className="text-xs" />
                          <span className="hidden sm:inline">{t.apiDocs.copyUrl}</span>
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </motion.button>
                </div>

                <div>
                  <h2 className="text-lg font-bold tracking-tight">
                    {selectedEndpoint.operation.summary}
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {selectedEndpoint.operation.description}
                  </p>
                </div>
              </div>

              {/* Health Dependencies Snapshot when inspecting /health/ready */}
              {selectedEndpoint.path === '/health/ready' && health.data && (
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-2xl border border-border bg-card p-3.5 flex items-center gap-2.5">
                    <MotionIcon icon={Database} effect="bounce" className="text-base text-primary shrink-0" />
                    <div className="min-w-0">
                      <div className="text-[0.6875rem] uppercase tracking-wider text-muted-foreground">
                        PostgreSQL 16
                      </div>
                      <div className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        {health.data.checks.database.status}
                        {health.data.checks.database.latencyMs !== undefined
                          ? ` (${health.data.checks.database.latencyMs}ms)`
                          : ''}
                      </div>
                    </div>
                  </div>
                  <div className="rounded-2xl border border-border bg-card p-3.5 flex items-center gap-2.5">
                    <MotionIcon icon={Layers} effect="tilt" className="text-base text-primary shrink-0" />
                    <div className="min-w-0">
                      <div className="text-[0.6875rem] uppercase tracking-wider text-muted-foreground">
                        Job Queue
                      </div>
                      <div className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        {health.data.checks.jobQueue.engine}: {health.data.checks.jobQueue.status}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {renderFieldTable(t.apiDocs.requestBody, reqRows, reqSample)}
              {renderFieldTable(t.apiDocs.responseOk, resRows, resSample)}

              {!reqRows.length && !resRows.length && !reqSample && !resSample && (
                <div className="rounded-2xl border border-border bg-muted/35 p-4 text-xs text-muted-foreground">
                  {t.apiDocs.plannedNotice}
                </div>
              )}
            </>
          ) : null}
        </section>

        {/* Column 3: Interactive Console (Morphing Send Request + cURL/fetch) */}
        <aside
          className={cn(
            'lg:border-l border-border bg-card/50 p-4 space-y-4 min-w-0',
            mobilePane !== 'try' && 'hidden lg:block',
          )}
        >
          {selectedEndpoint && (
            <>
              {/* Morphing Send Request Action Card */}
              <div className="rounded-2xl border border-border bg-card p-3.5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[0.75rem] font-bold text-muted-foreground truncate">
                    {selectedEndpoint.method} {selectedEndpoint.path}
                  </span>
                  {selectedEndpoint.status === 'live' ? (
                    <SquishyPill strength={3}>
                      <motion.button
                        type="button"
                        layout
                        onClick={() => void handleSendRequest()}
                        disabled={tryState.loading}
                        transition={BOUNCY_SPRING}
                        className={cn(
                          'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-70',
                          tryState.loading
                            ? 'bg-primary/85 text-primary-foreground'
                            : tryState.httpStatus !== undefined && tryState.httpStatus < 400
                              ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                              : tryState.error || (tryState.httpStatus !== undefined && tryState.httpStatus >= 400)
                                ? 'bg-rose-600 text-white hover:bg-rose-700'
                                : 'bg-primary text-primary-foreground hover:bg-primary-hover',
                        )}
                      >
                        <AnimatePresence mode="popLayout" initial={false}>
                          {tryState.loading ? (
                            <motion.span
                              key="sending"
                              initial={{ opacity: 0, scale: 0.75 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.75 }}
                              transition={BOUNCY_SPRING}
                              className="inline-flex items-center gap-1.5"
                            >
                              <span className="inline-flex animate-spin">
                                <MotionIcon icon={Loader2} effect="pop" className="text-xs" />
                              </span>
                              <span>{t.apiDocs.sending}</span>
                            </motion.span>
                          ) : tryState.httpStatus !== undefined ? (
                            <motion.span
                              key={`status-${tryState.httpStatus}`}
                              initial={{ opacity: 0, scale: 0.75 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.75 }}
                              transition={BOUNCY_SPRING}
                              className="inline-flex items-center gap-1.5"
                            >
                              <MotionIcon icon={Play} effect="nudge-right" className="text-xs" />
                              <span className="font-mono">
                                HTTP {tryState.httpStatus}
                                {tryState.latencyMs !== undefined ? ` · ${tryState.latencyMs}ms` : ''}
                              </span>
                            </motion.span>
                          ) : (
                            <motion.span
                              key="idle"
                              initial={{ opacity: 0, scale: 0.75 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.75 }}
                              transition={BOUNCY_SPRING}
                              className="inline-flex items-center gap-1.5"
                            >
                              <MotionIcon icon={Play} effect="nudge-right" className="text-xs" />
                              <span>{t.apiDocs.sendRequest}</span>
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </motion.button>
                    </SquishyPill>
                  ) : (
                    <span className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full border border-border bg-muted px-2.5 text-[0.6875rem] font-semibold text-muted-foreground">
                      <MotionIcon icon={Clock} effect="spin" className="text-xs" />
                      {selectedEndpoint.phase}
                    </span>
                  )}
                </div>

                {selectedEndpoint.status !== 'live' && (
                  <p className="text-[0.75rem] leading-relaxed text-muted-foreground">
                    {t.apiDocs.plannedNotice}
                  </p>
                )}

                {tryState.loading && <ApiResponseSkeleton />}

                {!tryState.loading && (tryState.body || tryState.error) && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={BOUNCY_SPRING}
                    className="space-y-2"
                  >
                    <div className="flex items-center gap-2 text-[0.75rem] font-mono">
                      {tryState.httpStatus !== undefined && (
                        <span
                          className={cn(
                            'rounded-full border px-2.5 py-0.5 font-bold',
                            tryState.httpStatus < 400
                              ? 'border-emerald-500/35 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                              : 'border-rose-500/35 bg-rose-500/12 text-rose-700 dark:text-rose-300',
                          )}
                        >
                          HTTP {tryState.httpStatus}
                        </span>
                      )}
                      {tryState.latencyMs !== undefined && (
                        <span className="text-muted-foreground">{tryState.latencyMs} ms</span>
                      )}
                    </div>
                    <div className="rounded-2xl border border-border bg-zinc-950 p-3 max-h-72 overflow-y-auto">
                      {tryState.error ? (
                        <div className="font-mono text-xs text-rose-400">
                          Error: {tryState.error}
                        </div>
                      ) : (
                        <JsonHighlighter text={tryState.body ?? ''} />
                      )}
                    </div>
                  </motion.div>
                )}
              </div>

              {/* Code Snippets: cURL / fetch with Morphing Copy Pill */}
              <div className="rounded-2xl border border-border bg-zinc-950 overflow-hidden">
                <div className="flex items-center justify-between border-b border-zinc-800 px-3 py-2">
                  <div className="flex gap-1">
                    {(['curl', 'fetch'] as const).map((lang) => (
                      <motion.button
                        key={lang}
                        type="button"
                        whileTap={SQUISH_TAP}
                        transition={BOUNCY_SPRING}
                        onClick={() => setCodeLang(lang)}
                        className={cn(
                          'rounded-full px-2.5 py-1 text-[0.6875rem] font-mono font-semibold uppercase cursor-pointer transition-colors',
                          codeLang === lang
                            ? 'bg-zinc-800 text-zinc-100'
                            : 'text-zinc-400 hover:text-zinc-200',
                        )}
                      >
                        {lang}
                      </motion.button>
                    ))}
                  </div>
                  <motion.button
                    type="button"
                    layout
                    whileTap={SQUISH_TAP}
                    transition={BOUNCY_SPRING}
                    onClick={() =>
                      copyText('code', codeLang === 'curl' ? curlSnippet : fetchSnippet)
                    }
                    className={cn(
                      'inline-flex h-7 items-center gap-1 rounded-full px-2.5 text-[0.6875rem] font-medium cursor-pointer transition-colors',
                      copiedKey === 'code'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'text-zinc-300 hover:bg-zinc-800',
                    )}
                  >
                    {copiedKey === 'code' ? (
                      <>
                        <MotionIcon icon={Check} effect="pop" className="text-xs text-emerald-400" />
                        <span>{t.apiDocs.copied}</span>
                      </>
                    ) : (
                      <>
                        <MotionIcon icon={Copy} effect="pop" className="text-xs" />
                        <span>Copy</span>
                      </>
                    )}
                  </motion.button>
                </div>
                <pre className="p-3.5 font-mono text-[0.75rem] leading-relaxed text-zinc-100 overflow-x-auto m-0">
                  {codeLang === 'curl' ? curlSnippet : fetchSnippet}
                </pre>
              </div>
            </>
          )}
        </aside>
      </div>

      {/* Portaled Mobile Endpoint Picker Bottom Sheet */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {pickerOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                className="fixed inset-0 z-[80] flex items-end bg-black/45 lg:hidden"
                onClick={() => setPickerOpen(false)}
                role="dialog"
                aria-modal="true"
                aria-label={t.apiDocs.chooseEndpoint}
              >
                <motion.div
                  initial={{ y: '100%' }}
                  animate={{ y: 0 }}
                  exit={{ y: '100%' }}
                  transition={BOUNCY_SPRING}
                  className="flex h-[80dvh] w-full flex-col rounded-t-3xl border-t border-border bg-popover p-4 pt-2.5 pb-[calc(18px+env(safe-area-inset-bottom))] shadow-2xl"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex justify-center pb-2" aria-hidden="true">
                    <span className="h-1 w-10 rounded-full bg-border" />
                  </div>
                  <div className="mb-3 flex items-center justify-between border-b border-border pb-2.5">
                    <span className="text-sm font-semibold">{t.apiDocs.chooseEndpoint}</span>
                    <motion.button
                      type="button"
                      whileTap={SQUISH_TAP}
                      transition={BOUNCY_SPRING}
                      onClick={() => setPickerOpen(false)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted cursor-pointer"
                      aria-label="Close"
                    >
                      <MotionIcon icon={X} effect="tilt" className="text-base" />
                    </motion.button>
                  </div>
                  <div className="flex-1 min-h-0">{renderNavigatorList('mobile', () => setPickerOpen(false))}</div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  );
}
