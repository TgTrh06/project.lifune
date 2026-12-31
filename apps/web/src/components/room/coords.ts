import type { FurnitureRotation } from '@lifune/shared';
import { getEffectiveFootprint, type CatalogItem } from '@/components/room/catalog';

export const WALL_HEIGHT = 3.4;
export const WALL_THICKNESS = 0.28;
export const FLOOR_THICKNESS = 0.34;

/**
 * Convert a tile (gx, gz) with item footprint into world-space (x, y, z) centered on the room floor.
 */
export function tileToWorld(
  gx: number,
  gz: number,
  gridSize: number,
  item?: CatalogItem,
  rotation: FurnitureRotation = 0,
): [number, number, number] {
  const half = gridSize / 2;

  if (item && (item.slot === 'wall-left' || item.slot === 'wall-right')) {
    const wy = item.defaultWallY ?? 2.2;
    if (rotation === 90) {
      // Mounted on left cutaway wall (x = -half), facing +X
      return [-half + 0.015, wy, gz - half + 0.5];
    }
    // Mounted on back/right wall (z = -half), facing +Z
    return [gx - half + 0.5, wy, -half + 0.015];
  }

  const [w, d] = item ? getEffectiveFootprint(item, rotation) : [1, 1];
  return [gx - half + w / 2, 0, gz - half + d / 2];
}

export function worldToTile(wx: number, wz: number, gridSize: number): [number, number] {
  const half = gridSize / 2;
  return [wx + half, wz + half];
}
