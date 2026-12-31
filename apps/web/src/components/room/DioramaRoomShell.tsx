'use client';

import React, { useMemo } from 'react';
import type { ThreeEvent } from '@react-three/fiber';
import type { FurnitureRotation } from '@lifune/shared';
import type { RoomLightingPreset } from '@/components/room/moods';
import { getCatalogItem, getEffectiveFootprint } from '@/components/room/catalog';
import { FLOOR_THICKNESS, WALL_HEIGHT, WALL_THICKNESS, tileToWorld, worldToTile } from '@/components/room/coords';

export function DioramaRoomShell({
  gridSize,
  preset,
  buildMode,
  hoverTile,
  ghostCatalogId,
  ghostRotation,
  ghostValid,
  onFloorClick,
  onFloorMove,
}: {
  gridSize: number;
  preset: RoomLightingPreset;
  buildMode: boolean;
  hoverTile: [number, number] | null;
  ghostCatalogId: string | null;
  ghostRotation: FurnitureRotation;
  ghostValid: boolean;
  onFloorClick?: (gx: number, gz: number) => void;
  onFloorMove?: (gx: number, gz: number) => void;
}) {
  const half = gridSize / 2;
  const plankCount = gridSize * 2;
  const plankWidth = gridSize / plankCount;

  const planks = useMemo(() => {
    const colors = [preset.floorPlankA, preset.floorPlankB, preset.floorPlankC];
    return Array.from({ length: plankCount }, (_, i) => ({
      x: -half + plankWidth * (i + 0.5),
      color: colors[i % 3],
    }));
  }, [half, plankCount, plankWidth, preset.floorPlankA, preset.floorPlankB, preset.floorPlankC]);

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (!buildMode || !onFloorMove) return;
    e.stopPropagation();
    const [gx, gz] = worldToTile(e.point.x, e.point.z, gridSize);
    onFloorMove(Math.floor(Math.max(0, Math.min(gridSize - 1, gx))), Math.floor(Math.max(0, Math.min(gridSize - 1, gz))));
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (!onFloorClick) return;
    e.stopPropagation();
    const [gx, gz] = worldToTile(e.point.x, e.point.z, gridSize);
    if (buildMode) {
      onFloorClick(Math.floor(Math.max(0, Math.min(gridSize - 1, gx))), Math.floor(Math.max(0, Math.min(gridSize - 1, gz))));
    } else {
      onFloorClick(gx, gz);
    }
  };

  const ghostItem = ghostCatalogId ? getCatalogItem(ghostCatalogId) : undefined;
  const ghostFootprint = ghostItem ? getEffectiveFootprint(ghostItem, ghostRotation) : [1, 1];
  const ghostPos =
    buildMode && ghostItem && hoverTile
      ? tileToWorld(hoverTile[0], hoverTile[1], gridSize, ghostItem, ghostRotation)
      : null;

  // Right-wall window center
  const winX = half * 0.15;
  const winY = 2.05;
  const winW = Math.min(2.1, gridSize * 0.25);
  const winH = 1.4;

  return (
    <group>
      {/* Thick rounded-style diorama base slab */}
      <mesh position={[0, -FLOOR_THICKNESS / 2 - 0.02, 0]} receiveShadow castShadow>
        <boxGeometry args={[gridSize + WALL_THICKNESS + 0.2, FLOOR_THICKNESS, gridSize + WALL_THICKNESS + 0.2]} />
        <meshStandardMaterial color={preset.slabBaseColor} roughness={0.78} />
      </mesh>

      {/* Alternating warm wood plank strips */}
      {planks.map((p, i) => (
        <mesh
          key={i}
          position={[p.x, -0.015, 0]}
          receiveShadow
          onClick={handleClick}
          onPointerMove={handlePointerMove}
        >
          <boxGeometry args={[plankWidth - 0.02, 0.03, gridSize]} />
          <meshStandardMaterial color={p.color} roughness={0.72} />
        </mesh>
      ))}

      {/* Subtle baseboard trim */}
      <mesh position={[-half + 0.03, 0.08, 0]} receiveShadow>
        <boxGeometry args={[0.06, 0.16, gridSize]} />
        <meshStandardMaterial color={preset.wallOuterColor} roughness={0.75} />
      </mesh>
      <mesh position={[0, 0.08, -half + 0.03]} receiveShadow>
        <boxGeometry args={[gridSize, 0.16, 0.06]} />
        <meshStandardMaterial color={preset.wallOuterColor} roughness={0.75} />
      </mesh>

      {/* Left cutaway wall (x = -half) */}
      <mesh position={[-half - WALL_THICKNESS / 2, WALL_HEIGHT / 2, 0]} receiveShadow castShadow>
        <boxGeometry args={[WALL_THICKNESS, WALL_HEIGHT, gridSize + WALL_THICKNESS]} />
        <meshStandardMaterial color={preset.wallColor} roughness={0.8} />
      </mesh>

      {/* Back/Right cutaway wall (z = -half) */}
      <mesh position={[0, WALL_HEIGHT / 2, -half - WALL_THICKNESS / 2]} receiveShadow castShadow>
        <boxGeometry args={[gridSize + WALL_THICKNESS, WALL_HEIGHT, WALL_THICKNESS]} />
        <meshStandardMaterial color={preset.wallColor} roughness={0.8} />
      </mesh>

      {/* Outer edge thickness filler corner */}
      <mesh position={[-half - WALL_THICKNESS / 2, WALL_HEIGHT / 2, -half - WALL_THICKNESS / 2]} castShadow>
        <boxGeometry args={[WALL_THICKNESS, WALL_HEIGHT, WALL_THICKNESS]} />
        <meshStandardMaterial color={preset.wallOuterColor} roughness={0.82} />
      </mesh>

      {/* Signature Royal-Navy / Mood Top Cornice Cap (rounded look from Blender reference!) */}
      <mesh position={[-half - WALL_THICKNESS / 2 + 0.04, WALL_HEIGHT + 0.16, 0]} castShadow receiveShadow>
        <boxGeometry args={[WALL_THICKNESS + 0.28, 0.32, gridSize + WALL_THICKNESS + 0.32]} />
        <meshStandardMaterial color={preset.wallTrimColor} roughness={0.48} />
      </mesh>
      <mesh position={[0, WALL_HEIGHT + 0.16, -half - WALL_THICKNESS / 2 + 0.04]} castShadow receiveShadow>
        <boxGeometry args={[gridSize + WALL_THICKNESS + 0.32, 0.32, WALL_THICKNESS + 0.28]} />
        <meshStandardMaterial color={preset.wallTrimColor} roughness={0.48} />
      </mesh>

      {/* Glowing Warm Cove LED Strip tucked right below cornice */}
      <mesh position={[-half + 0.04, WALL_HEIGHT - 0.05, 0]}>
        <boxGeometry args={[0.07, 0.09, gridSize - 0.1]} />
        <meshStandardMaterial
          color={preset.ledColor}
          emissive={preset.ledColor}
          emissiveIntensity={preset.ledIntensity}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, WALL_HEIGHT - 0.05, -half + 0.04]}>
        <boxGeometry args={[gridSize - 0.1, 0.09, 0.07]} />
        <meshStandardMaterial
          color={preset.ledColor}
          emissive={preset.ledColor}
          emissiveIntensity={preset.ledIntensity}
          toneMapped={false}
        />
      </mesh>

      {/* Decorative Window with Blinds on back/right wall */}
      <group position={[winX, winY, -half + 0.02]}>
        {/* Outer frame */}
        <mesh castShadow>
          <boxGeometry args={[winW + 0.22, winH + 0.22, 0.12]} />
          <meshStandardMaterial color={preset.windowFrameColor} roughness={0.62} />
        </mesh>
        {/* Glowing glass recess */}
        <mesh position={[0, 0, 0.045]}>
          <boxGeometry args={[winW - 0.04, winH - 0.04, 0.04]} />
          <meshStandardMaterial
            color={preset.windowGlassColor}
            emissive={preset.windowGlassColor}
            emissiveIntensity={preset.showSunBeam ? 0.9 : 0.45}
            roughness={0.22}
          />
        </mesh>
        {/* Mullion cross */}
        <mesh position={[0, 0, 0.07]}>
          <boxGeometry args={[0.08, winH, 0.05]} />
          <meshStandardMaterial color={preset.windowFrameColor} roughness={0.6} />
        </mesh>
        {/* Venetian blind slats at top */}
        {[0.5, 0.36, 0.22, 0.08].map((by, idx) => (
          <mesh key={idx} position={[0, by, 0.08]} rotation={[0.25, 0, 0]}>
            <boxGeometry args={[winW - 0.06, 0.09, 0.03]} />
            <meshStandardMaterial color={preset.windowBlindColor} roughness={0.7} />
          </mesh>
        ))}
        {/* Soft daytime sunbeam floor patch */}
        {preset.showSunBeam && (
          <mesh position={[-0.25, -winY + 0.015, 2.0]} rotation={[-Math.PI / 2, 0, 0.2]}>
            <planeGeometry args={[winW * 1.15, 2.9]} />
            <meshBasicMaterial color="#fff3d1" transparent opacity={0.2} depthWrite={false} />
          </mesh>
        )}
      </group>

      {/* Build Mode Grid Overlay */}
      {buildMode && (
        <group position={[0, 0.012, 0]}>
          <gridHelper args={[gridSize, gridSize, '#7ca7f5', '#64748b']} />
        </group>
      )}

      {/* Build Mode Live Placement Ghost (Emerald valid / Rose collision) */}
      {buildMode && ghostItem && ghostPos && (
        <mesh
          position={[
            ghostPos[0],
            ghostItem.slot === 'wall-left' || ghostItem.slot === 'wall-right'
              ? ghostPos[1]
              : ghostItem.fallbackSize[1] / 2,
            ghostPos[2],
          ]}
        >
          <boxGeometry
            args={
              ghostItem.slot === 'wall-left' || ghostItem.slot === 'wall-right'
                ? ghostItem.fallbackSize
                : [ghostFootprint[0] * 0.94, ghostItem.fallbackSize[1], ghostFootprint[1] * 0.94]
            }
          />
          <meshStandardMaterial
            color={ghostValid ? '#22c55e' : '#f43f5e'}
            transparent
            opacity={0.45}
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  );
}
