import fs from 'node:fs';
import path from 'node:path';
import type { OpenApiDocument, RoadmapData } from '@lifune/shared';

interface CacheEntry<T> {
  filePath: string;
  mtimeMs: number;
  data: T;
}

const docsPathCache = new Map<string, string>();
const docsDataCache = new Map<string, CacheEntry<unknown>>();

function resolveDocsFile(fileName: string): string {
  const cached = docsPathCache.get(fileName);
  if (cached && fs.existsSync(cached)) {
    return cached;
  }

  const candidates = [
    path.resolve(process.cwd(), '../../docs', fileName),
    path.resolve(process.cwd(), 'docs', fileName),
    path.resolve(process.cwd(), '../docs', fileName),
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      docsPathCache.set(fileName, candidate);
      return candidate;
    }
  }

  throw new Error(`Could not locate docs/${fileName}. Tried: ${candidates.join(', ')}`);
}

function loadCachedJson<T>(fileName: string): T {
  const filePath = resolveDocsFile(fileName);
  const { mtimeMs } = fs.statSync(filePath);
  const existing = docsDataCache.get(fileName) as CacheEntry<T> | undefined;
  if (existing && existing.filePath === filePath && existing.mtimeMs === mtimeMs) {
    return existing.data;
  }

  const raw = fs.readFileSync(filePath, 'utf8');
  const parsed = JSON.parse(raw) as T;
  docsDataCache.set(fileName, { filePath, mtimeMs, data: parsed });
  return parsed;
}

export function loadRoadmapData(): RoadmapData {
  return loadCachedJson<RoadmapData>('roadmap-progress.json');
}

export function loadOpenApiDocument(): OpenApiDocument {
  return loadCachedJson<OpenApiDocument>('openapi.json');
}
