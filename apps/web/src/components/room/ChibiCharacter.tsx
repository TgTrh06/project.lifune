'use client';

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { ChibiAvatar } from '@lifune/shared';

/**
 * Stylized Cozy Clay Chibi 3D avatar with smooth click-to-walk hopping & status bubble.
 */
export function ChibiCharacter({
  avatar,
  gridSize,
  isPrimary,
  onClick,
}: {
  avatar: ChibiAvatar;
  gridSize: number;
  isPrimary?: boolean;
  onClick?: () => void;
}) {
  const half = gridSize / 2;
  const targetX = avatar.gx - half;
  const targetZ = avatar.gz - half;
  const groupRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const initialized = useRef(false);

  useFrame(({ clock }, delta) => {
    if (!groupRef.current || !bodyRef.current) return;
    if (!initialized.current) {
      groupRef.current.position.set(targetX, 0, targetZ);
      initialized.current = true;
      return;
    }

    const cur = groupRef.current.position;
    const dx = targetX - cur.x;
    const dz = targetZ - cur.z;
    const dist = Math.hypot(dx, dz);

    if (dist > 0.04) {
      const step = Math.min(dist, delta * 3.1);
      cur.x += (dx / dist) * step;
      cur.z += (dz / dist) * step;
      const desiredYaw = Math.atan2(dx, dz);
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        desiredYaw,
        Math.min(1, delta * 10),
      );
      bodyRef.current.position.y = Math.abs(Math.sin(clock.getElapsedTime() * 11)) * 0.14;
    } else {
      bodyRef.current.position.y = Math.sin(clock.getElapsedTime() * 2.2) * 0.025;
    }
  });

  return (
    <group
      ref={groupRef}
      onClick={(e) => {
        if (!onClick) return;
        e.stopPropagation();
        onClick();
      }}
      onPointerOver={(e) => {
        if (!onClick) return;
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      <group ref={bodyRef}>
        {/* Ground shadow ring */}
        <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.28, 20]} />
          <meshBasicMaterial color={isPrimary ? '#7ca7f5' : '#000000'} transparent opacity={isPrimary ? 0.35 : 0.2} />
        </mesh>

        {/* Legs */}
        <mesh position={[-0.09, 0.14, 0]} castShadow>
          <capsuleGeometry args={[0.075, 0.12, 6, 12]} />
          <meshStandardMaterial color={avatar.pantsColor} roughness={0.72} />
        </mesh>
        <mesh position={[0.09, 0.14, 0]} castShadow>
          <capsuleGeometry args={[0.075, 0.12, 6, 12]} />
          <meshStandardMaterial color={avatar.pantsColor} roughness={0.72} />
        </mesh>

        {/* Rounded shirt torso */}
        <mesh position={[0, 0.38, 0]} castShadow>
          <capsuleGeometry args={[0.17, 0.14, 8, 16]} />
          <meshStandardMaterial color={avatar.shirtColor} roughness={0.68} />
        </mesh>

        {/* Stubby arms */}
        <mesh position={[-0.22, 0.40, 0]} rotation={[0, 0, 0.35]} castShadow>
          <capsuleGeometry args={[0.055, 0.12, 6, 10]} />
          <meshStandardMaterial color={avatar.shirtColor} roughness={0.68} />
        </mesh>
        <mesh position={[0.22, 0.40, 0]} rotation={[0, 0, -0.35]} castShadow>
          <capsuleGeometry args={[0.055, 0.12, 6, 10]} />
          <meshStandardMaterial color={avatar.shirtColor} roughness={0.68} />
        </mesh>

        {/* Oversized Cute Chibi Head */}
        <mesh position={[0, 0.78, 0]} castShadow>
          <sphereGeometry args={[0.28, 24, 18]} />
          <meshStandardMaterial color="#f6d8c3" roughness={0.65} />
        </mesh>

        {/* Eyes & rosy cheeks */}
        <mesh position={[-0.09, 0.78, 0.245]}>
          <sphereGeometry args={[0.032, 10, 10]} />
          <meshStandardMaterial color="#23202a" roughness={0.3} />
        </mesh>
        <mesh position={[0.09, 0.78, 0.245]}>
          <sphereGeometry args={[0.032, 10, 10]} />
          <meshStandardMaterial color="#23202a" roughness={0.3} />
        </mesh>
        <mesh position={[-0.15, 0.72, 0.22]} scale={[1.2, 0.7, 0.4]}>
          <sphereGeometry args={[0.038, 10, 8]} />
          <meshStandardMaterial color="#f2a2a2" roughness={0.7} />
        </mesh>
        <mesh position={[0.15, 0.72, 0.22]} scale={[1.2, 0.7, 0.4]}>
          <sphereGeometry args={[0.038, 10, 8]} />
          <meshStandardMaterial color="#f2a2a2" roughness={0.7} />
        </mesh>

        {/* Hair Styles */}
        <mesh position={[0, 0.85, -0.03]} scale={[1.05, 0.92, 1.05]} castShadow>
          <sphereGeometry args={[0.28, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
          <meshStandardMaterial color={avatar.hairColor} roughness={0.72} />
        </mesh>
        {avatar.hairStyle === 'bun' && (
          <mesh position={[0, 1.07, -0.14]} castShadow>
            <sphereGeometry args={[0.12, 14, 12]} />
            <meshStandardMaterial color={avatar.hairColor} roughness={0.72} />
          </mesh>
        )}
        {avatar.hairStyle === 'spiky' && (
          <>
            <mesh position={[-0.08, 1.09, 0.02]} rotation={[0.2, 0, 0.35]} castShadow>
              <coneGeometry args={[0.08, 0.18, 10]} />
              <meshStandardMaterial color={avatar.hairColor} roughness={0.72} />
            </mesh>
            <mesh position={[0.09, 1.08, 0]} rotation={[0.1, 0, -0.35]} castShadow>
              <coneGeometry args={[0.075, 0.17, 10]} />
              <meshStandardMaterial color={avatar.hairColor} roughness={0.72} />
            </mesh>
          </>
        )}
        {avatar.hairStyle === 'cap' && (
          <mesh position={[0, 0.96, 0.18]} scale={[1.1, 0.25, 0.9]} castShadow>
            <sphereGeometry args={[0.2, 14, 10]} />
            <meshStandardMaterial color={avatar.shirtColor} roughness={0.62} />
          </mesh>
        )}

        {/* Accessories */}
        {avatar.accessory === 'headphones' && (
          <>
            <mesh position={[-0.29, 0.8, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.08, 0.08, 0.06, 14]} />
              <meshStandardMaterial color="#f28c74" roughness={0.45} />
            </mesh>
            <mesh position={[0.29, 0.8, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.08, 0.08, 0.06, 14]} />
              <meshStandardMaterial color="#f28c74" roughness={0.45} />
            </mesh>
            <mesh position={[0, 0.83, 0]}>
              <torusGeometry args={[0.29, 0.026, 8, 22, Math.PI]} />
              <meshStandardMaterial color="#f28c74" roughness={0.45} />
            </mesh>
          </>
        )}
        {avatar.accessory === 'beanie' && (
          <mesh position={[0, 0.94, 0]} scale={[1.05, 0.72, 1.05]}>
            <sphereGeometry args={[0.27, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
            <meshStandardMaterial color="#ffd166" roughness={0.85} />
          </mesh>
        )}
        {avatar.accessory === 'bow' && (
          <mesh position={[0.16, 1.02, 0.1]}>
            <boxGeometry args={[0.14, 0.08, 0.06]} />
            <meshStandardMaterial color="#ff85a2" roughness={0.6} />
          </mesh>
        )}

        {/* Compact floating Name Pill + optional Status */}
        <Html position={[0, 1.32, 0]} center distanceFactor={13} zIndexRange={[10, 0]}>
          <div className="pointer-events-none flex flex-col items-center gap-0.5 select-none">
            {avatar.statusText && (
              <div className="max-w-[140px] truncate rounded-full border border-black/10 bg-white/95 px-2 py-0.5 text-[10px] font-medium text-slate-800 shadow-sm">
                {avatar.statusText}
              </div>
            )}
            <div className="rounded-full bg-slate-900/80 px-2 py-0.5 text-[10px] font-semibold text-white shadow-sm whitespace-nowrap">
              {avatar.name}
            </div>
          </div>
        </Html>
      </group>
    </group>
  );
}
