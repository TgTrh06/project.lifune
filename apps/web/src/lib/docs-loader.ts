import fs from 'node:fs';
import path from 'node:path';
import type { OpenApiDocument, RoadmapData } from '@lifune/shared';

function resolveDocsFile(fileName: string): string {
  const candidates = [
    path.resolve(process.cwd(), '../../docs', fileName),
    path.resolve(process.cwd(), 'docs', fileName),
    path.resolve(process.cwd(), '../docs', fileName),
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }

  throw new Error(`Could not locate docs/${fileName}. Tried: ${candidates.join(', ')}`);
}

export function loadRoadmapData(): RoadmapData {
  const filePath = resolveDocsFile('roadmap-progress.json');
  const raw = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(raw) as RoadmapData;
}

export function loadOpenApiDocument(): OpenApiDocument {
  const filePath = resolveDocsFile('openapi.json');
  const raw = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(raw) as OpenApiDocument;
}
