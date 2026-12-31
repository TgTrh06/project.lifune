'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import type * as THREE from 'three';
import type { CoinBurstEvent } from '@/providers/room-provider';

interface ActiveBurst {
  id: number;
  x: number;
  z: number;
  startedAt: number;
}

export function CoinBurst3D({ event }: { event: CoinBurstEvent | null }) {
  const [bursts, setBursts] = useState<ActiveBurst[]>([]);

  useEffect(() => {
    if (!event) return;
    setBursts((prev) => [...prev.slice(-3), { id: event.id, x: event.x, z: event.z, startedAt: performance.now() }]);
    const timer = setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== event.id));
    }, 1150);
    return () => clearTimeout(timer);
  }, [event]);

  return (
    <group>
      {bursts.map((burst) => (
        <SingleBurst key={burst.id} burst={burst} />
      ))}
    </group>
  );
}

function SingleBurst({ burst }: { burst: ActiveBurst }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!ref.current) return;
    const t = Math.min(1, (performance.now() - burst.startedAt) / 1100);
    ref.current.children.forEach((child, idx) => {
      const ang = (idx / 6) * Math.PI * 2;
      const spread = t * 0.7;
      child.position.set(
        Math.cos(ang) * spread,
        1.2 + Math.sin(t * Math.PI) * 1.65 + idx * 0.08,
        Math.sin(ang) * spread,
      );
      child.rotation.y = t * Math.PI * 4 + idx;
      child.scale.setScalar(Math.max(0.001, 1 - t * 0.75));
    });
  });

  return (
    <group ref={ref} position={[burst.x, 0, burst.z]}>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <mesh key={i} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.13, 0.13, 0.045, 16]} />
          <meshStandardMaterial
            color="#ffd166"
            emissive="#ffca3a"
            emissiveIntensity={1.1}
            metalness={0.55}
            roughness={0.25}
          />
        </mesh>
      ))}
    </group>
  );
}
