'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

type OrbitControlsImpl = React.ComponentRef<typeof OrbitControls>;
import type {
  ChibiAvatar,
  FurnitureRotation,
  PlacedFurniture,
  RoomMood,
  RoomReminder,
} from '@lifune/shared';
import type { CatalogItem } from '@/components/room/catalog';
import { getRoomMoodPreset } from '@/components/room/moods';
import { DioramaRoomShell } from '@/components/room/DioramaRoomShell';
import { FurniturePiece } from '@/components/room/FurniturePiece';
import { ChibiCharacter } from '@/components/room/ChibiCharacter';
import { Reminders3D } from '@/components/room/Reminders3D';
import { CoinBurst3D } from '@/components/room/CoinBurst3D';
import type { CoinBurstEvent } from '@/providers/room-provider';

interface CameraRigProps {
  focusPoint: [number, number, number] | null;
  defaultPos: [number, number, number];
  autoRotate?: boolean;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}

function CameraRig({ focusPoint, defaultPos, autoRotate = false, controlsRef }: CameraRigProps) {
  const { camera } = useThree();
  const desiredTarget = useRef(new THREE.Vector3(0, 0.9, 0));
  const desiredPos = useRef(new THREE.Vector3(...defaultPos));
  const activeLerp = useRef(false);

  useEffect(() => {
    if (focusPoint) {
      desiredTarget.current.set(focusPoint[0], focusPoint[1], focusPoint[2]);
      desiredPos.current.set(focusPoint[0] + 5.6, focusPoint[1] + 5.1, focusPoint[2] + 5.6);
      activeLerp.current = true;
    } else {
      desiredTarget.current.set(0, 0.9, 0);
      desiredPos.current.set(...defaultPos);
      activeLerp.current = true;
    }
  }, [focusPoint, defaultPos]);

  useFrame((_, delta) => {
    if (!activeLerp.current || autoRotate) return;
    const controls = controlsRef.current;
    if (!controls) return;
    const alpha = Math.min(1, delta * 5.2);
    controls.target.lerp(desiredTarget.current, alpha);
    camera.position.lerp(desiredPos.current, alpha);
    controls.update();
    if (
      camera.position.distanceTo(desiredPos.current) < 0.06 &&
      controls.target.distanceTo(desiredTarget.current) < 0.04
    ) {
      activeLerp.current = false;
    }
  });

  return null;
}

export interface RoomSceneProps {
  gridSize: number;
  mood: RoomMood;
  resolvedMode: 'light' | 'dark';
  furniture: readonly PlacedFurniture[];
  reminders?: readonly RoomReminder[];
  chibis?: readonly ChibiAvatar[];
  coinBurst?: CoinBurstEvent | null;
  buildMode?: boolean;
  selectedInstanceId?: string | null;
  ghostCatalogId?: string | null;
  ghostRotation?: FurnitureRotation;
  ghostValid?: boolean;
  focusPoint?: [number, number, number] | null;
  resetSignal?: number;
  autoRotate?: boolean;
  compact?: boolean;
  onFloorClick?: (gx: number, gz: number) => void;
  onFurnitureSelect?: (instance: PlacedFurniture, item: CatalogItem) => void;
  onReminderClick?: () => void;
  onChibiClick?: () => void;
  onHoverTileChange?: (tile: [number, number] | null) => void;
}

export default function RoomScene({
  gridSize,
  mood,
  resolvedMode,
  furniture,
  reminders = [],
  chibis = [],
  coinBurst = null,
  buildMode = false,
  selectedInstanceId = null,
  ghostCatalogId = null,
  ghostRotation = 0,
  ghostValid = true,
  focusPoint = null,
  resetSignal = 0,
  autoRotate = false,
  compact = false,
  onFloorClick,
  onFurnitureSelect,
  onReminderClick,
  onChibiClick,
  onHoverTileChange,
}: RoomSceneProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const [hoverTile, setHoverTile] = useState<[number, number] | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setIsMobile(window.innerWidth < 768 || 'ontouchstart' in window);
  }, []);

  const preset = getRoomMoodPreset(mood, resolvedMode);
  const dist = gridSize === 10 ? 13.8 : 11.6;
  const defaultPos: [number, number, number] = compact
    ? [dist * 0.85, dist * 0.72, dist * 0.85]
    : [dist * 0.88, dist * 0.76, dist * 0.88];

  const handleFloorMove = (gx: number, gz: number) => {
    setHoverTile((prev) => {
      if (prev && prev[0] === gx && prev[1] === gz) return prev;
      onHoverTileChange?.([gx, gz]);
      return [gx, gz];
    });
  };

  return (
    <Canvas
      shadows={!isMobile ? 'percentage' : true}
      dpr={isMobile ? [1, 1.5] : [1, 2]}
      camera={{ position: defaultPos, fov: 30, near: 0.1, far: 80 }}
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: resolvedMode === 'dark' ? 1.08 : 1.02,
      }}
      className="h-full w-full touch-none"
    >
      <color attach="background" args={[preset.bgColor]} />

      {/* Studio Cozy Clay Lighting Rig */}
      <ambientLight color={preset.ambientColor} intensity={preset.ambientIntensity} />
      <hemisphereLight
        args={[preset.hemiSky, preset.hemiGround, preset.hemiIntensity]}
      />
      <directionalLight
        position={[9, 13, 8]}
        color={preset.sunColor}
        intensity={preset.sunIntensity}
        castShadow
        shadow-mapSize={isMobile ? [1024, 1024] : [2048, 2048]}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-camera-near={1}
        shadow-camera-far={34}
        shadow-bias={-0.0005}
      />

      {/* Warm indoor cove fill light */}
      <pointLight
        position={[-gridSize * 0.28, 2.9, -gridSize * 0.28]}
        color={preset.ledColor}
        intensity={resolvedMode === 'dark' ? 7.5 : 2.2}
        distance={14}
        decay={1.6}
      />
      {/* Warm arc-lamp accent light */}
      <pointLight
        position={[-gridSize * 0.35 + 1.0, 2.0, -gridSize * 0.35 + 0.2]}
        color="#ffe2a3"
        intensity={preset.lampGlowIntensity * 2.1}
        distance={7.5}
        decay={1.8}
      />

      <DioramaRoomShell
        gridSize={gridSize}
        preset={preset}
        buildMode={buildMode}
        hoverTile={hoverTile}
        ghostCatalogId={ghostCatalogId}
        ghostRotation={ghostRotation}
        ghostValid={ghostValid}
        onFloorClick={onFloorClick}
        onFloorMove={handleFloorMove}
      />

      {furniture.map((inst) => (
        <FurniturePiece
          key={inst.instanceId}
          instance={inst}
          gridSize={gridSize}
          selected={inst.instanceId === selectedInstanceId}
          buildMode={buildMode}
          onSelect={(f, item) => onFurnitureSelect?.(f, item)}
        />
      ))}

      {chibis.map((avatar, idx) => (
        <ChibiCharacter
          key={avatar.id}
          avatar={avatar}
          gridSize={gridSize}
          isPrimary={idx === 0}
          onClick={idx === 0 ? onChibiClick : undefined}
        />
      ))}

      {!compact && (
        <Reminders3D
          reminders={reminders}
          furniture={furniture}
          gridSize={gridSize}
          onSelectReminder={() => onReminderClick?.()}
        />
      )}

      {!compact && <CoinBurst3D event={coinBurst} />}

      {!isMobile && (
        <ContactShadows
          position={[0, -0.37, 0]}
          opacity={resolvedMode === 'dark' ? 0.55 : 0.32}
          scale={gridSize * 2.2}
          blur={2.2}
          far={4}
        />
      )}

      <OrbitControls
        ref={controlsRef}
        makeDefault
        enableDamping
        dampingFactor={0.08}
        enablePan={false}
        autoRotate={autoRotate}
        autoRotateSpeed={0.85}
        minAzimuthAngle={Math.PI * 0.25 - (compact ? Math.PI : (35 * Math.PI) / 180)}
        maxAzimuthAngle={Math.PI * 0.25 + (compact ? Math.PI : (35 * Math.PI) / 180)}
        minPolarAngle={0.55}
        maxPolarAngle={1.26}
        minDistance={6.5}
        maxDistance={gridSize === 10 ? 22 : 18.5}
        target={[0, 0.9, 0]}
      />

      <CameraRig
        key={resetSignal}
        focusPoint={focusPoint}
        defaultPos={defaultPos}
        autoRotate={autoRotate}
        controlsRef={controlsRef}
      />
    </Canvas>
  );
}
