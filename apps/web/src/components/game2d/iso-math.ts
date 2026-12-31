export const TILE_W = 88;
export const TILE_H = 44;
export const WALL_HEIGHT_PX = 168;

/**
 * Convert fractional grid coordinate (gx, gz) into 2:1 isometric pixel coordinates.
 * Origin (0,0) sits at the back-top corner of the room floor diamond.
 */
export function tileToIso(gx: number, gz: number): { x: number; y: number } {
  return {
    x: (gx - gz) * (TILE_W / 2),
    y: (gx + gz) * (TILE_H / 2),
  };
}

/**
 * Inverse transform from isometric world pixel (x, y) back to fractional grid (gx, gz).
 */
export function isoToTile(x: number, y: number): { gx: number; gz: number } {
  const halfW = TILE_W / 2;
  const halfH = TILE_H / 2;
  return {
    gx: (x / halfW + y / halfH) / 2,
    gz: (y / halfH - x / halfW) / 2,
  };
}

export interface GridPoint {
  gx: number;
  gz: number;
}

/**
 * Lightweight 4-way BFS pathfinder for 8x8 / 10x10 isometric rooms.
 * Walks smoothly around furniture obstacles; if goal tile is occupied, finds closest walkable neighbor.
 */
export function findGridPath(
  gridSize: number,
  start: GridPoint,
  goal: GridPoint,
  blocked: ReadonlySet<string>,
): GridPoint[] {
  const clamp = (v: number) => Math.max(0, Math.min(gridSize - 1, Math.round(v)));
  const sx = clamp(start.gx);
  const sz = clamp(start.gz);
  let tx = clamp(goal.gx);
  let tz = clamp(goal.gz);

  const key = (x: number, z: number) => `${x},${z}`;
  if (sx === tx && sz === tz) return [];

  // If clicked inside a furniture tile, pick nearest unblocked neighbor
  if (blocked.has(key(tx, tz))) {
    let best: GridPoint | null = null;
    let bestDist = Infinity;
    for (let z = 0; z < gridSize; z++) {
      for (let x = 0; x < gridSize; x++) {
        if (blocked.has(key(x, z))) continue;
        const d = Math.hypot(x - tx, z - tz);
        if (d < bestDist) {
          bestDist = d;
          best = { gx: x, gz: z };
        }
      }
    }
    if (!best) return [];
    tx = best.gx;
    tz = best.gz;
    if (sx === tx && sz === tz) return [];
  }

  const queue: GridPoint[] = [{ gx: sx, gz: sz }];
  const cameFrom = new Map<string, GridPoint | null>();
  cameFrom.set(key(sx, sz), null);

  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ] as const;

  let found = false;
  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (cur.gx === tx && cur.gz === tz) {
      found = true;
      break;
    }
    for (const [dx, dz] of dirs) {
      const nx = cur.gx + dx;
      const nz = cur.gz + dz;
      if (nx < 0 || nz < 0 || nx >= gridSize || nz >= gridSize) continue;
      const nk = key(nx, nz);
      if (cameFrom.has(nk)) continue;
      if (blocked.has(nk) && !(nx === tx && nz === tz)) continue;
      cameFrom.set(nk, cur);
      queue.push({ gx: nx, gz: nz });
    }
  }

  if (!found) {
    return [{ gx: tx, gz: tz }];
  }

  const path: GridPoint[] = [];
  let cur: GridPoint | null = { gx: tx, gz: tz };
  while (cur && !(cur.gx === sx && cur.gz === sz)) {
    path.push(cur);
    cur = cameFrom.get(key(cur.gx, cur.gz)) ?? null;
  }
  path.reverse();
  return path;
}
