'use client';

import React from 'react';
import { Html } from '@react-three/drei';
import type { PlacedFurniture, RoomReminder } from '@lifune/shared';
import { getCatalogItem } from '@/components/room/catalog';
import { tileToWorld } from '@/components/room/coords';

export function Reminders3D({
  reminders,
  furniture,
  gridSize,
  onSelectReminder,
}: {
  reminders: readonly RoomReminder[];
  furniture: readonly PlacedFurniture[];
  gridSize: number;
  onSelectReminder: () => void;
}) {
  const half = gridSize / 2;
  const active = reminders.filter((r) => !r.completed && r.kind !== 'chibi-status');

  return (
    <group>
      {active.map((rem) => {
        if (rem.kind === 'wall-note') {
          const isLeft = (rem.wall ?? 'left') === 'left';
          const u = rem.wallU ?? 3.5;
          const v = rem.wallV ?? 2.3;
          const pos: [number, number, number] = isLeft
            ? [-half + 0.08, v, u - half]
            : [u - half, v, -half + 0.08];
          const rot: [number, number, number] = isLeft ? [0, Math.PI / 2, 0] : [0, 0, 0];

          return (
            <group
              key={rem.id}
              position={pos}
              rotation={rot}
              onClick={(e) => {
                e.stopPropagation();
                onSelectReminder();
              }}
            >
              <mesh castShadow>
                <boxGeometry args={[0.42, 0.38, 0.04]} />
                <meshStandardMaterial
                  color={rem.color}
                  emissive={rem.color}
                  emissiveIntensity={0.45}
                  roughness={0.55}
                />
              </mesh>
              <mesh position={[0, 0.12, 0.03]}>
                <sphereGeometry args={[0.04, 10, 10]} />
                <meshStandardMaterial color="#e53935" roughness={0.4} />
              </mesh>
              <Html position={[0, -0.32, 0.04]} center distanceFactor={13} zIndexRange={[10, 0]}>
                <button
                  type="button"
                  onClick={onSelectReminder}
                  className="max-w-[140px] truncate rounded-full border border-black/10 bg-amber-50/95 px-2 py-0.5 text-[10px] font-semibold text-slate-900 shadow-sm cursor-pointer hover:scale-105 transition-transform"
                >
                  {rem.text}
                </button>
              </Html>
            </group>
          );
        }

        // Object floating bubble
        const target = furniture.find((f) => f.instanceId === rem.targetInstanceId);
        if (!target) return null;
        const cat = getCatalogItem(target.catalogId);
        if (!cat) return null;
        const [wx, , wz] = tileToWorld(target.gx, target.gz, gridSize, cat, target.rotation);

        return (
          <Html
            key={rem.id}
            position={[wx, cat.bubbleHeight + 0.2, wz]}
            center
            distanceFactor={12}
            zIndexRange={[10, 0]}
          >
            <button
              type="button"
              onClick={onSelectReminder}
              style={{ backgroundColor: rem.color }}
              className="max-w-[160px] truncate rounded-full border border-black/10 px-2.5 py-0.5 text-[10px] font-bold text-slate-900 shadow-md cursor-pointer transition-transform hover:scale-105"
            >
              {rem.text}
            </button>
          </Html>
        );
      })}
    </group>
  );
}
