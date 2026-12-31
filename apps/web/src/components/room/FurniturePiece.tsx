'use client';

import React, { Suspense, useMemo, useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import type { PlacedFurniture } from '@lifune/shared';
import { getCatalogItem, type CatalogItem } from '@/components/room/catalog';
import { tileToWorld } from '@/components/room/coords';

const DRACO_PATH = '/draco/';

function GlbModel({ path }: { path: string }) {
  const gltf = useGLTF(path, DRACO_PATH);
  const cloned = useMemo(() => {
    const copy = gltf.scene.clone(true);
    copy.traverse((node) => {
      if ((node as THREE.Mesh).isMesh) {
        node.castShadow = true;
        node.receiveShadow = true;
      }
    });
    return copy;
  }, [gltf.scene]);

  return <primitive object={cloned} />;
}

function ClayFallbackBox({ item }: { item: CatalogItem }) {
  const [w, h, d] = item.fallbackSize;
  const y = item.slot === 'wall-left' || item.slot === 'wall-right' ? 0 : h / 2;
  return (
    <mesh position={[0, y, 0]} castShadow receiveShadow>
      <boxGeometry args={[w, h, d]} />
      <meshStandardMaterial color={item.fallbackColor} roughness={0.68} />
    </mesh>
  );
}

function FloatingMusicNotes() {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    ref.current.children.forEach((child, idx) => {
      const phase = (t * 0.65 + idx * 0.55) % 1;
      child.position.y = 1.3 + phase * 0.85;
      child.position.x = Math.sin(t * 1.8 + idx * 2) * 0.14;
      child.scale.setScalar(Math.sin(phase * Math.PI) * 0.9 + 0.15);
    });
  });

  return (
    <group ref={ref} position={[0, 0, 0.18]}>
      {[0, 1].map((i) => (
        <mesh key={i}>
          <octahedronGeometry args={[0.075, 0]} />
          <meshStandardMaterial
            color="#8b8cff"
            emissive="#7274ff"
            emissiveIntensity={0.6}
            transparent
            opacity={0.85}
          />
        </mesh>
      ))}
    </group>
  );
}

export function FurniturePiece({
  instance,
  gridSize,
  selected,
  buildMode,
  onSelect,
}: {
  instance: PlacedFurniture;
  gridSize: number;
  selected: boolean;
  buildMode: boolean;
  onSelect: (instance: PlacedFurniture, item: CatalogItem) => void;
}) {
  const item = getCatalogItem(instance.catalogId);
  const [hovered, setHovered] = useState(false);
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!groupRef.current || !item) return;
    const targetScale = hovered || selected ? 1.045 : 1.0;
    const s = THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, Math.min(1, delta * 12));
    groupRef.current.scale.setScalar(s);
  });

  if (!item) return null;

  const pos = tileToWorld(instance.gx, instance.gz, gridSize, item, instance.rotation);
  const finalY =
    item.slot === 'wall-left' || item.slot === 'wall-right'
      ? (instance.wallY ?? pos[1])
      : pos[1];
  const rotY = (instance.rotation * Math.PI) / 180;

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect(instance, item);
  };

  return (
    <group
      ref={groupRef}
      position={[pos[0], finalY, pos[2]]}
      rotation={[0, rotY, 0]}
      onClick={handleClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        if (item.module || buildMode) {
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      <Suspense fallback={<ClayFallbackBox item={item} />}>
        <GlbModel path={item.glbPath} />
      </Suspense>

      {item.id === 'speaker_tower' && <FloatingMusicNotes />}

      {/* Subtle interactive ring in Build Mode or on hover for module objects */}
      {(selected || (hovered && (item.module || buildMode))) &&
        item.slot !== 'wall-left' &&
        item.slot !== 'wall-right' && (
          <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.48, 0.62, 28]} />
            <meshBasicMaterial
              color={selected ? '#f59e0b' : '#7ca7f5'}
              transparent
              opacity={0.78}
              side={THREE.DoubleSide}
            />
          </mesh>
        )}
    </group>
  );
}
