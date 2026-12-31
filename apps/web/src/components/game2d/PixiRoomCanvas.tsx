'use client';

import React, { useEffect, useRef } from 'react';
import {
  Application,
  Assets,
  Container,
  Graphics,
  Sprite,
  Text,
  TextStyle,
  Texture,
} from 'pixi.js';
import type {
  ChibiAvatar,
  ChibiEmote,
  PlacedFurniture,
  RoomReminder,
} from '@lifune/shared';
import {
  CATALOG_2D_MAP,
  getCatalog2D,
  getChibiSpritePath,
  ROOM_CATALOG_2D,
  CHIBI_PRESETS,
  type CatalogItem2D,
} from '@/components/game2d/catalog2d';
import {
  findGridPath,
  isoToTile,
  TILE_H,
  TILE_W,
  tileToIso,
  WALL_HEIGHT_PX,
  type GridPoint,
} from '@/components/game2d/iso-math';
import type { CoinBurstEvent } from '@/providers/room-provider';

export interface PixiRoomCanvasProps {
  gridSize: number;
  isDark: boolean;
  furniture: readonly PlacedFurniture[];
  reminders: readonly RoomReminder[];
  chibis: readonly ChibiAvatar[];
  coinBurst: CoinBurstEvent | null;
  buildMode: boolean;
  selectedInstanceId: string | null;
  placingCatalogId: string | null;
  ghostFlipped: boolean;
  resetSignal: number;
  focusTile: { gx: number; gz: number; seq: number } | null;
  canPlaceCheck: (catalogId: string, gx: number, gz: number, flipped: boolean) => boolean;
  onFloorClick: (gx: number, gz: number) => void;
  onFurnitureSelect: (instance: PlacedFurniture, item: CatalogItem2D) => void;
  onReminderClick: () => void;
  onChibiClick: () => void;
}

const EMOTE_META: Record<ChibiEmote, { glyph: string; bg: number; fg: number }> = {
  heart: { glyph: '<3', bg: 0xffe0e6, fg: 0xd6336c },
  happy: { glyph: '^_^', bg: 0xfff3bf, fg: 0xd9480f },
  coffee: { glyph: 'cup', bg: 0xede0d4, fg: 0x6f4e37 },
  busy: { glyph: '...', bg: 0xd0ebff, fg: 0x1971c2 },
  sleepy: { glyph: 'zZz', bg: 0xe5dbff, fg: 0x5f3dc4 },
};

interface ChibiRuntime {
  id: string;
  container: Container;
  sprite: Sprite;
  emoteContainer: Container;
  statusContainer: Container;
  gx: number;
  gz: number;
  path: GridPoint[];
  phase: number;
  strollCooldown: number;
  facingLeft: boolean;
  lastPreset: string;
  lastEmote?: ChibiEmote;
  lastStatus?: string;
}

interface BurstParticle {
  gfx: Graphics;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

export default function PixiRoomCanvas(props: PixiRoomCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const propsRef = useRef(props);
  propsRef.current = props;

  // Store camera target refs so React prop updates can move camera smoothly without recreating Pixi
  const camStateRef = useRef({
    x: 0,
    y: 0,
    scale: 1,
    targetX: 0,
    targetY: 0,
    targetScale: 1,
  });

  const lastResetRef = useRef(props.resetSignal);
  const lastFocusSeqRef = useRef(props.focusTile?.seq ?? 0);
  const lastBurstIdRef = useRef(props.coinBurst?.id ?? 0);

  // Trigger rebuild flags for imperative layers
  const rebuildVersionRef = useRef(0);
  const pendingSceneRebuildRef = useRef(true);
  const pendingThemeRebuildRef = useRef(true);

  useEffect(() => {
    pendingSceneRebuildRef.current = true;
    rebuildVersionRef.current += 1;
  }, [props.gridSize, props.furniture, props.reminders, props.buildMode, props.selectedInstanceId, props.placingCatalogId, props.ghostFlipped]);

  useEffect(() => {
    pendingThemeRebuildRef.current = true;
    pendingSceneRebuildRef.current = true;
  }, [props.isDark]);

  useEffect(() => {
    if (props.resetSignal !== lastResetRef.current) {
      lastResetRef.current = props.resetSignal;
      const host = hostRef.current;
      if (host) {
        const g = props.gridSize;
        const centerY = (g * TILE_H) / 2 - WALL_HEIGHT_PX * 0.25;
        const fitScale = Math.min(host.clientWidth / (g * TILE_W + 170), host.clientHeight / (g * TILE_H + WALL_HEIGHT_PX + 170));
        const clamped = Math.max(0.62, Math.min(1.28, fitScale));
        camStateRef.current.targetX = host.clientWidth / 2;
        camStateRef.current.targetY = host.clientHeight / 2 - centerY * clamped + 10;
        camStateRef.current.targetScale = clamped;
      }
    }
  }, [props.resetSignal, props.gridSize]);

  useEffect(() => {
    if (props.focusTile && props.focusTile.seq !== lastFocusSeqRef.current) {
      lastFocusSeqRef.current = props.focusTile.seq;
      const host = hostRef.current;
      if (host) {
        const iso = tileToIso(props.focusTile.gx, props.focusTile.gz);
        const focusScale = Math.min(1.38, Math.max(camStateRef.current.targetScale, 1.08));
        camStateRef.current.targetScale = focusScale;
        const offsetX = host.clientWidth >= 1024 ? -120 : 0;
        camStateRef.current.targetX = host.clientWidth / 2 + offsetX - iso.x * focusScale;
        camStateRef.current.targetY = host.clientHeight / 2 - (iso.y - 36) * focusScale;
      }
    }
  }, [props.focusTile]);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;

    let cancelled = false;
    let app: Application | null = null;
    const textures = new Map<string, Texture>();

    const init = async () => {
      app = new Application();
      await app.init({
        canvas,
        resizeTo: host,
        antialias: true,
        resolution: Math.min(window.devicePixelRatio || 1, 2),
        autoDensity: true,
        backgroundColor: propsRef.current.isDark ? 0x171f33 : 0xfaf5ee,
      });

      if (cancelled) {
        app.destroy({ removeView: false }, { children: true, texture: false });
        return;
      }

      // World hierarchy
      const world = new Container();
      const roomLayer = new Container();
      const gridLayer = new Container();
      const entityLayer = new Container();
      entityLayer.sortableChildren = true;
      const ambientLayer = new Container();
      const particleLayer = new Container();
      const ghostLayer = new Container();
      ghostLayer.eventMode = 'none';

      world.addChild(roomLayer, gridLayer, entityLayer, ghostLayer, ambientLayer, particleLayer);
      app.stage.addChild(world);

      // Center initial camera cleanly
      const resetCameraImmediate = () => {
        const g = propsRef.current.gridSize;
        const centerY = (g * TILE_H) / 2 - WALL_HEIGHT_PX * 0.24;
        const fitScale = Math.min(
          host.clientWidth / (g * TILE_W + 170),
          host.clientHeight / (g * TILE_H + WALL_HEIGHT_PX + 185),
        );
        const s = Math.max(0.62, Math.min(1.22, fitScale));
        camStateRef.current = {
          x: host.clientWidth / 2,
          y: host.clientHeight / 2 - centerY * s + 10,
          scale: s,
          targetX: host.clientWidth / 2,
          targetY: host.clientHeight / 2 - centerY * s + 10,
          targetScale: s,
        };
        world.position.set(camStateRef.current.x, camStateRef.current.y);
        world.scale.set(s);
      };
      resetCameraImmediate();

      // Preload all sprites cleanly into texture cache
      const allPaths = [
        ...ROOM_CATALOG_2D.map((c) => c.spritePath),
        ...CHIBI_PRESETS.map((c) => c.spritePath),
      ];
      await Promise.allSettled(
        allPaths.map(async (p) => {
          const tex = await Assets.load<Texture>(p);
          if (tex) textures.set(p, tex);
        }),
      );
      if (cancelled) return;

      // Ambient particles (sun dust motes in Day, soft warm fireflies/LED shimmer in Night)
      const motes: { g: Graphics; baseX: number; baseY: number; speed: number; phase: number }[] = [];
      for (let i = 0; i < 16; i++) {
        const mg = new Graphics();
        ambientLayer.addChild(mg);
        motes.push({
          g: mg,
          baseX: (Math.random() - 0.5) * 440,
          baseY: Math.random() * 240 - 40,
          speed: 0.4 + Math.random() * 0.7,
          phase: Math.random() * Math.PI * 2,
        });
      }

      const chibiMap = new Map<string, ChibiRuntime>();
      const bursts: BurstParticle[] = [];
      let hoverTile: GridPoint | null = null;

      const buildBlockedSet = (): Set<string> => {
        const set = new Set<string>();
        for (const f of propsRef.current.furniture) {
          const cat = CATALOG_2D_MAP.get(f.catalogId);
          if (!cat || cat.slot !== 'floor') continue;
          const [w, d] = f.flipped ? [cat.footprint[1], cat.footprint[0]] : cat.footprint;
          for (let dx = 0; dx < w; dx++) {
            for (let dz = 0; dz < d; dz++) {
              set.add(`${Math.floor(f.gx) + dx},${Math.floor(f.gz) + dz}`);
            }
          }
        }
        return set;
      };

      const drawRoomShell = () => {
        if (!app) return;
        const p = propsRef.current;
        const dark = p.isDark;
        const g = p.gridSize;
        app.renderer.background.color = dark ? 0x171f33 : 0xfaf5ee;

        roomLayer.removeChildren();

        const ink = 0x5a3e36;
        const top = tileToIso(0, 0);
        const right = tileToIso(g, 0);
        const bottom = tileToIso(g, g);
        const left = tileToIso(0, g);
        const wallH = WALL_HEIGHT_PX;
        const slabH = 26;

        // Soft drop shadow beneath entire diorama island
        const shadow = new Graphics();
        shadow
          .poly([left.x - 16, left.y + slabH + 14, bottom.x, bottom.y + slabH + 22, right.x + 16, right.y + slabH + 14, top.x, top.y + slabH + 6])
          .fill({ color: dark ? 0x090d1a : 0xc9b4a0, alpha: dark ? 0.52 : 0.36 });
        roomLayer.addChild(shadow);

        // Floor thickness front slabs
        const slabLeft = new Graphics();
        slabLeft
          .poly([left.x, left.y, bottom.x, bottom.y, bottom.x, bottom.y + slabH, left.x, left.y + slabH])
          .fill(dark ? 0x7c553f : 0xc9966f)
          .stroke({ color: ink, width: 2.5, join: 'round' });
        roomLayer.addChild(slabLeft);

        const slabRight = new Graphics();
        slabRight
          .poly([bottom.x, bottom.y, right.x, right.y, right.x, right.y + slabH, bottom.x, bottom.y + slabH])
          .fill(dark ? 0x694633 : 0xb5825d)
          .stroke({ color: ink, width: 2.5, join: 'round' });
        roomLayer.addChild(slabRight);

        // Honey-oak alternating plank diamonds
        const plankColors = dark
          ? [0xa36449, 0x93563e, 0xad6e52]
          : [0xe6b587, 0xdca577, 0xedbf94];
        for (let gx = 0; gx < g; gx++) {
          for (let gz = 0; gz < g; gz++) {
            const p0 = tileToIso(gx, gz);
            const p1 = tileToIso(gx + 1, gz);
            const p2 = tileToIso(gx + 1, gz + 1);
            const p3 = tileToIso(gx, gz + 1);
            const tile = new Graphics();
            tile
              .poly([p0.x, p0.y, p1.x, p1.y, p2.x, p2.y, p3.x, p3.y])
              .fill(plankColors[(gx * 2 + gz) % 3])
              .stroke({ color: dark ? 0x7a4834 : 0xc99367, width: 1 });
            roomLayer.addChild(tile);
          }
        }

        // Left cutaway wall
        const leftWall = new Graphics();
        leftWall
          .poly([left.x, left.y, top.x, top.y, top.x, top.y - wallH, left.x, left.y - wallH])
          .fill(dark ? 0xd9c7ba : 0xf7efe4)
          .stroke({ color: ink, width: 2.5, join: 'round' });
        roomLayer.addChild(leftWall);

        // Right cutaway wall
        const rightWall = new Graphics();
        rightWall
          .poly([top.x, top.y, right.x, right.y, right.x, right.y - wallH, top.x, top.y - wallH])
          .fill(dark ? 0xcab6a8 : 0xede2d4)
          .stroke({ color: ink, width: 2.5, join: 'round' });
        roomLayer.addChild(rightWall);

        // Subtle baseboards
        const baseL = new Graphics();
        baseL
          .poly([left.x, left.y, top.x, top.y, top.x, top.y - 16, left.x, left.y - 16])
          .fill(dark ? 0xb59f92 : 0xe5d6c5)
          .stroke({ color: ink, width: 1.5 });
        const baseR = new Graphics();
        baseR
          .poly([top.x, top.y, right.x, right.y, right.x, right.y - 16, top.x, top.y - 16])
          .fill(dark ? 0xa38e82 : 0xd9c8b6)
          .stroke({ color: ink, width: 1.5 });
        roomLayer.addChild(baseL, baseR);

        // Slate-blue top cornice trim
        const capH = 22;
        const capL = new Graphics();
        capL
          .poly([left.x - 10, left.y - wallH, top.x, top.y - wallH, top.x, top.y - wallH - capH, left.x - 10, left.y - wallH - capH])
          .fill(dark ? 0x3b5998 : 0x6f8fb8)
          .stroke({ color: ink, width: 2.5, join: 'round' });
        const capR = new Graphics();
        capR
          .poly([top.x, top.y - wallH, right.x + 10, right.y - wallH, right.x + 10, right.y - wallH - capH, top.x, top.y - wallH - capH])
          .fill(dark ? 0x2f487a : 0x5c7ca3)
          .stroke({ color: ink, width: 2.5, join: 'round' });
        roomLayer.addChild(capL, capR);

        // Warm golden LED cove strip in Night mode
        if (dark) {
          const led = new Graphics();
          led
            .poly([left.x + 2, left.y - wallH + 4, top.x, top.y - wallH + 4, top.x, top.y - wallH + 14, left.x + 2, left.y - wallH + 14])
            .fill({ color: 0xffd58f, alpha: 0.92 })
            .poly([top.x, top.y - wallH + 4, right.x - 2, right.y - wallH + 4, right.x - 2, right.y - wallH + 14, top.x, top.y - wallH + 14])
            .fill({ color: 0xffd58f, alpha: 0.85 });
          const ledGlow = new Graphics();
          ledGlow
            .poly([left.x + 2, left.y - wallH + 10, top.x, top.y - wallH + 10, top.x, top.y - wallH + 62, left.x + 2, left.y - wallH + 62])
            .fill({ color: 0xffcf78, alpha: 0.16 })
            .poly([top.x, top.y - wallH + 10, right.x - 2, right.y - wallH + 10, right.x - 2, right.y - wallH + 62, top.x, top.y - wallH + 62])
            .fill({ color: 0xffcf78, alpha: 0.12 });
          roomLayer.addChild(ledGlow, led);
        }

        // Right-wall pastel lavender Window (starry sky + moon at night, sunbeams by day)
        const wx0 = g * 0.42;
        const wx1 = g * 0.72;
        const wp0 = tileToIso(wx0, 0);
        const wp1 = tileToIso(wx1, 0);
        const wyBot = -38;
        const wyTop = -124;

        const winFrame = new Graphics();
        winFrame
          .poly([wp0.x - 6, wp0.y + wyBot + 6, wp1.x + 6, wp1.y + wyBot + 6, wp1.x + 6, wp1.y + wyTop - 6, wp0.x - 6, wp0.y + wyTop - 6])
          .fill(0xa591cc)
          .stroke({ color: ink, width: 2.2, join: 'round' });
        const winGlass = new Graphics();
        winGlass
          .poly([wp0.x, wp0.y + wyBot, wp1.x, wp1.y + wyBot, wp1.x, wp1.y + wyTop, wp0.x, wp0.y + wyTop])
          .fill(dark ? 0x2b3a67 : 0xd8f3ff)
          .stroke({ color: ink, width: 1.5 });
        // Venetian blinds slats at top
        const blinds = new Graphics();
        for (let s = 0; s < 3; s++) {
          const yOff = wyTop + 8 + s * 11;
          blinds
            .poly([wp0.x + 1, wp0.y + yOff, wp1.x - 1, wp1.y + yOff, wp1.x - 1, wp1.y + yOff + 8, wp0.x + 1, wp0.y + yOff + 8])
            .fill(0xe8dfd5)
            .stroke({ color: ink, width: 1 });
        }
        roomLayer.addChild(winFrame, winGlass, blinds);

        if (dark) {
          // Tiny twinkling moon & stars inside window
          const moon = new Graphics();
          const mx = (wp0.x + wp1.x) * 0.58;
          const my = (wp0.y + wp1.y) * 0.5 + wyBot - 22;
          moon.circle(mx, my, 8).fill(0xfff3bf);
          moon.circle(mx + 3, my - 2, 7).fill(0x2b3a67);
          roomLayer.addChild(moon);
        } else {
          // Soft diagonal golden morning sunbeam across the wood floor
          const beam = new Graphics();
          const bTarget0 = tileToIso(wx0 - 0.5, 2.2);
          const bTarget1 = tileToIso(wx1 - 0.3, 2.8);
          beam
            .poly([wp0.x, wp0.y + wyBot, wp1.x, wp1.y + wyBot, bTarget1.x, bTarget1.y, bTarget0.x, bTarget0.y])
            .fill({ color: 0xfff3c4, alpha: 0.24 });
          roomLayer.addChild(beam);
        }
      };

      const drawGridOverlay = () => {
        gridLayer.removeChildren();
        const p = propsRef.current;
        if (!p.buildMode) return;
        const g = p.gridSize;
        const gr = new Graphics();
        for (let gx = 0; gx < g; gx++) {
          for (let gz = 0; gz < g; gz++) {
            const p0 = tileToIso(gx, gz);
            const p1 = tileToIso(gx + 1, gz);
            const p2 = tileToIso(gx + 1, gz + 1);
            const p3 = tileToIso(gx, gz + 1);
            gr.poly([p0.x, p0.y, p1.x, p1.y, p2.x, p2.y, p3.x, p3.y]).stroke({
              color: 0x82aef7,
              width: 1.4,
              alpha: 0.65,
            });
          }
        }
        gridLayer.addChild(gr);
      };

      const drawGhost = () => {
        ghostLayer.removeChildren();
        const p = propsRef.current;
        if (!p.buildMode || !p.placingCatalogId || !hoverTile) return;
        const cat = getCatalog2D(p.placingCatalogId);
        if (!cat) return;
        const valid = p.canPlaceCheck(cat.id, hoverTile.gx, hoverTile.gz, p.ghostFlipped);
        const [w, d] = p.ghostFlipped ? [cat.footprint[1], cat.footprint[0]] : cat.footprint;
        const g0 = tileToIso(hoverTile.gx, hoverTile.gz);
        const g1 = tileToIso(hoverTile.gx + w, hoverTile.gz);
        const g2 = tileToIso(hoverTile.gx + w, hoverTile.gz + d);
        const g3 = tileToIso(hoverTile.gx, hoverTile.gz + d);
        const box = new Graphics();
        box
          .poly([g0.x, g0.y, g1.x, g1.y, g2.x, g2.y, g3.x, g3.y])
          .fill({ color: valid ? 0x22c55e : 0xf43f5e, alpha: 0.42 })
          .stroke({ color: valid ? 0x15803d : 0xbe123c, width: 2 });
        ghostLayer.addChild(box);
      };

      const syncFurnitureAndReminders = () => {
        const p = propsRef.current;
        // Remove all non-chibi children cleanly from entityLayer
        for (const child of [...entityLayer.children]) {
          if (child.label !== 'chibi') {
            entityLayer.removeChild(child);
          }
        }

        // Furniture sprites
        for (const inst of p.furniture) {
          const cat = getCatalog2D(inst.catalogId);
          if (!cat) continue;
          const isWall = cat.slot === 'wall-left' || cat.slot === 'wall-right';
          const isRug = cat.slot === 'rug';
          const [w, d] = inst.flipped ? [cat.footprint[1], cat.footprint[0]] : cat.footprint;
          const container = new Container();
          container.eventMode = 'static';
          container.cursor = cat.module || p.buildMode ? 'pointer' : 'default';

          let isoX = 0;
          let isoY = 0;
          if (isWall) {
            const onLeft = (inst.wallSide ?? (cat.slot === 'wall-left' ? 'left' : 'right')) === 'left';
            const anchor = onLeft ? tileToIso(0, inst.gz + 0.5) : tileToIso(inst.gx + 0.5, 0);
            isoX = anchor.x;
            isoY = anchor.y - WALL_HEIGHT_PX * 0.56;
            container.zIndex = 2;
          } else {
            const center = tileToIso(inst.gx + w / 2, inst.gz + d / 2);
            isoX = center.x;
            isoY = center.y + (isRug ? 0 : 4);
            container.zIndex = isRug ? 1 : (inst.gx + inst.gz + (w + d) * 0.4) * 10 + 10;
          }
          container.position.set(isoX, isoY);

          // Soft contact shadow under floor furniture
          if (!isWall && !isRug) {
            const sh = new Graphics();
            sh.ellipse(0, 2, cat.displayWidth * 0.36, cat.displayWidth * 0.14).fill({
              color: 0x2e1f18,
              alpha: p.isDark ? 0.36 : 0.18,
            });
            container.addChild(sh);
          }

          // Warm glow behind floor lamp in Night Mode
          if (p.isDark && inst.catalogId === 'floor_lamp') {
            const aura = new Graphics();
            aura.circle(0, -86, 72).fill({ color: 0xffe08a, alpha: 0.14 });
            aura.circle(0, -86, 38).fill({ color: 0xffeba8, alpha: 0.22 });
            container.addChild(aura);
          }

          // Selection ring in Build Mode
          if (inst.instanceId === p.selectedInstanceId) {
            const ring = new Graphics();
            ring.ellipse(0, 2, cat.displayWidth * 0.44, cat.displayWidth * 0.2).stroke({
              color: 0xf59e0b,
              width: 3,
            });
            container.addChild(ring);
          }

          const tex = textures.get(cat.spritePath);
          if (tex) {
            const sp = new Sprite(tex);
            const ratio = tex.height / Math.max(1, tex.width);
            sp.width = cat.displayWidth;
            sp.height = cat.displayWidth * ratio;
            sp.anchor.set(0.5, cat.anchorY);
            if (inst.flipped) sp.scale.x = -Math.abs(sp.scale.x);
            container.addChild(sp);
          } else {
            const fb = new Graphics();
            fb.roundRect(-cat.displayWidth / 2, -64, cat.displayWidth, 64, 10).fill(0xd9b38c);
            container.addChild(fb);
          }

          container.on('pointerover', () => {
            if (cat.module || propsRef.current.buildMode) {
              container.scale.set(1.045);
            }
          });
          container.on('pointerout', () => {
            container.scale.set(1);
          });
          container.on('pointertap', (e) => {
            e.stopPropagation();
            if (didDragRef) return;
            propsRef.current.onFurnitureSelect(inst, cat);
          });

          entityLayer.addChild(container);
        }

        // Reminders (wall notes & object bubbles)
        const activeRems = p.reminders.filter((r) => !r.completed && r.kind !== 'chibi-status');
        for (const rem of activeRems) {
          const pin = new Container();
          pin.eventMode = 'static';
          pin.cursor = 'pointer';
          pin.zIndex = 900;

          if (rem.kind === 'wall-note') {
            const isLeft = (rem.wall ?? 'left') === 'left';
            const u = Math.min(p.gridSize - 0.8, Math.max(0.8, rem.wallU ?? 4));
            const anchor = isLeft ? tileToIso(0, u) : tileToIso(u, 0);
            pin.position.set(anchor.x, anchor.y - WALL_HEIGHT_PX * (rem.wallV ?? 0.48));

            const note = new Graphics();
            note.roundRect(-16, -15, 32, 30, 5).fill(rem.color).stroke({ color: 0x5a3e36, width: 1.8 });
            note.circle(0, -10, 3.5).fill(0xe53935);
            pin.addChild(note);
          } else {
            const target = p.furniture.find((f) => f.instanceId === rem.targetInstanceId);
            if (!target) continue;
            const cat = getCatalog2D(target.catalogId);
            if (!cat) continue;
            const [w, d] = target.flipped ? [cat.footprint[1], cat.footprint[0]] : cat.footprint;
            const center = tileToIso(target.gx + w / 2, target.gz + d / 2);
            pin.position.set(center.x, center.y + cat.bubbleOffsetY);
          }

          const short = rem.text.length > 22 ? rem.text.slice(0, 21) + '…' : rem.text;
          const label = new Text({
            text: short,
            style: new TextStyle({
              fontFamily: 'Be Vietnam Pro, sans-serif',
              fontSize: 10.5,
              fontWeight: '700',
              fill: 0x2e201b,
            }),
          });
          label.anchor.set(0.5);
          const pillW = Math.min(168, label.width + 16);
          const pill = new Graphics();
          pill.roundRect(-pillW / 2, -32, pillW, 20, 10).fill(rem.color).stroke({ color: 0x5a3e36, width: 1.4 });
          label.position.set(0, -22);
          pin.addChild(pill, label);

          pin.on('pointertap', (e) => {
            e.stopPropagation();
            if (didDragRef) return;
            propsRef.current.onReminderClick();
          });
          entityLayer.addChild(pin);
        }
      };

      const syncChibis = () => {
        const p = propsRef.current;
        const aliveIds = new Set(p.chibis.map((c) => c.id));
        for (const [id, rt] of [...chibiMap.entries()]) {
          if (!aliveIds.has(id)) {
            entityLayer.removeChild(rt.container);
            chibiMap.delete(id);
          }
        }

        const blocked = buildBlockedSet();

        p.chibis.forEach((avatar, idx) => {
          let rt = chibiMap.get(avatar.id);
          if (!rt) {
            const container = new Container();
            container.label = 'chibi';
            container.eventMode = 'static';
            container.cursor = idx === 0 ? 'pointer' : 'default';

            const sh = new Graphics();
            sh.ellipse(0, 2, 22, 9).fill({ color: 0x2e1f18, alpha: 0.24 });
            container.addChild(sh);

            const tex = textures.get(getChibiSpritePath(avatar.presetId));
            const sp = new Sprite(tex ?? Texture.WHITE);
            sp.anchor.set(0.5, 0.94);
            if (tex) {
              const ratio = tex.height / Math.max(1, tex.width);
              sp.width = 58;
              sp.height = 58 * ratio;
            }
            container.addChild(sp);

            // Name badge pill
            const nameText = new Text({
              text: avatar.name,
              style: new TextStyle({
                fontFamily: 'Be Vietnam Pro, sans-serif',
                fontSize: 10.5,
                fontWeight: '700',
                fill: 0xffffff,
              }),
            });
            nameText.anchor.set(0.5);
            const nw = nameText.width + 14;
            const nameBg = new Graphics();
            nameBg.roundRect(-nw / 2, 8, nw, 18, 9).fill(avatar.badgeColor || '#3b5998');
            nameText.position.set(0, 17);
            container.addChild(nameBg, nameText);

            const statusContainer = new Container();
            const emoteContainer = new Container();
            container.addChild(statusContainer, emoteContainer);

            if (idx === 0) {
              container.on('pointertap', (e) => {
                e.stopPropagation();
                if (didDragRef) return;
                propsRef.current.onChibiClick();
              });
            }

            entityLayer.addChild(container);
            rt = {
              id: avatar.id,
              container,
              sprite: sp,
              emoteContainer,
              statusContainer,
              gx: avatar.gx,
              gz: avatar.gz,
              path: [],
              phase: idx * 1.4,
              strollCooldown: 7 + idx * 3.5,
              facingLeft: false,
              lastPreset: avatar.presetId,
            };
            chibiMap.set(avatar.id, rt);
          }

          // Update preset sprite if customized
          if (rt.lastPreset !== avatar.presetId) {
            const tex = textures.get(getChibiSpritePath(avatar.presetId));
            if (tex) {
              rt.sprite.texture = tex;
              const ratio = tex.height / Math.max(1, tex.width);
              rt.sprite.width = 58;
              rt.sprite.height = 58 * ratio;
              rt.lastPreset = avatar.presetId;
            }
          }

          // Update target path if primary Chibi moved via click
          if (
            Math.hypot(rt.gx - avatar.gx, rt.gz - avatar.gz) > 0.25 &&
            (rt.path.length === 0 ||
              rt.path[rt.path.length - 1].gx !== Math.round(avatar.gx) ||
              rt.path[rt.path.length - 1].gz !== Math.round(avatar.gz))
          ) {
            rt.path = findGridPath(
              p.gridSize,
              { gx: rt.gx, gz: rt.gz },
              { gx: avatar.gx, gz: avatar.gz },
              blocked,
            );
          }

          // Update status bubble
          if (rt.lastStatus !== avatar.statusText) {
            rt.lastStatus = avatar.statusText;
            rt.statusContainer.removeChildren();
            if (avatar.statusText) {
              const st = new Text({
                text: avatar.statusText.slice(0, 26),
                style: new TextStyle({
                  fontFamily: 'Be Vietnam Pro, sans-serif',
                  fontSize: 9.5,
                  fontWeight: '600',
                  fill: 0x2e201b,
                }),
              });
              st.anchor.set(0.5);
              const sw = Math.min(144, st.width + 14);
              const sbg = new Graphics();
              sbg.roundRect(-sw / 2, -124, sw, 19, 9).fill(0xfffdf9).stroke({ color: 0x5a3e36, width: 1.4 });
              st.position.set(0, -114.5);
              rt.statusContainer.addChild(sbg, st);
            }
          }

          // Update emote bubble
          if (rt.lastEmote !== avatar.activeEmote) {
            rt.lastEmote = avatar.activeEmote;
            rt.emoteContainer.removeChildren();
            if (avatar.activeEmote) {
              const em = EMOTE_META[avatar.activeEmote];
              const eb = new Graphics();
              eb.roundRect(-19, -154, 38, 24, 12).fill(em.bg).stroke({ color: 0x5a3e36, width: 1.6 });
              const et = new Text({
                text: em.glyph,
                style: new TextStyle({
                  fontFamily: 'Be Vietnam Pro, sans-serif',
                  fontSize: 10.5,
                  fontWeight: '800',
                  fill: em.fg,
                }),
              });
              et.anchor.set(0.5);
              et.position.set(0, -142);
              rt.emoteContainer.addChild(eb, et);
            }
          }
        });
      };

      const spawnCoinBurst = (gx: number, gz: number) => {
        const origin = tileToIso(gx + 0.5, gz + 0.5);
        for (let i = 0; i < 10; i++) {
          const isStar = i % 2 === 1;
          const gfx = new Graphics();
          if (isStar) {
            gfx.circle(0, 0, 5).fill(0xfff3bf);
          } else {
            gfx.circle(0, 0, 7).fill(0xffd166).stroke({ color: 0xb07d1b, width: 1.5 });
          }
          gfx.position.set(origin.x, origin.y - 68);
          particleLayer.addChild(gfx);
          const ang = (i / 10) * Math.PI * 2;
          bursts.push({
            gfx,
            vx: Math.cos(ang) * (1.2 + Math.random() * 1.4),
            vy: -3.2 - Math.random() * 2.2,
            life: 0,
            maxLife: 48 + Math.random() * 18,
          });
        }
      };

      // Pointer pan, zoom & tile click handling
      let isDragging = false;
      let didDragRef = false;
      let dragStartX = 0;
      let dragStartY = 0;
      let camStartX = 0;
      let camStartY = 0;

      const onPointerDown = (e: PointerEvent) => {
        isDragging = true;
        didDragRef = false;
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        camStartX = camStateRef.current.targetX;
        camStartY = camStateRef.current.targetY;
      };

      const onPointerMove = (e: PointerEvent) => {
        const rect = canvas.getBoundingClientRect();
        const lx = (e.clientX - rect.left - camStateRef.current.x) / camStateRef.current.scale;
        const ly = (e.clientY - rect.top - camStateRef.current.y) / camStateRef.current.scale;
        const t = isoToTile(lx, ly);
        const gx = Math.floor(t.gx);
        const gz = Math.floor(t.gz);
        const g = propsRef.current.gridSize;
        hoverTile = gx >= 0 && gz >= 0 && gx < g && gz < g ? { gx, gz } : null;
        if (propsRef.current.buildMode) drawGhost();

        if (!isDragging) return;
        const dx = e.clientX - dragStartX;
        const dy = e.clientY - dragStartY;
        if (Math.hypot(dx, dy) > 6) {
          didDragRef = true;
          camStateRef.current.targetX = camStartX + dx;
          camStateRef.current.targetY = camStartY + dy;
        }
      };

      const onPointerUp = (e: PointerEvent) => {
        if (!didDragRef) {
          const rect = canvas.getBoundingClientRect();
          const lx = (e.clientX - rect.left - camStateRef.current.x) / camStateRef.current.scale;
          const ly = (e.clientY - rect.top - camStateRef.current.y) / camStateRef.current.scale;
          const t = isoToTile(lx, ly);
          const g = propsRef.current.gridSize;
          if (t.gx >= 0 && t.gz >= 0 && t.gx < g && t.gz < g) {
            propsRef.current.onFloorClick(Math.floor(t.gx), Math.floor(t.gz));
          }
        }
        isDragging = false;
        setTimeout(() => {
          didDragRef = false;
        }, 0);
      };

      const onWheel = (e: WheelEvent) => {
        e.preventDefault();
        const delta = -Math.sign(e.deltaY) * 0.09;
        const nextScale = Math.max(0.58, Math.min(1.85, camStateRef.current.targetScale + delta));
        camStateRef.current.targetScale = nextScale;
      };

      canvas.addEventListener('pointerdown', onPointerDown);
      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
      canvas.addEventListener('wheel', onWheel, { passive: false });

      // Main 60fps Ticker
      let elapsed = 0;
      const tick = () => {
        if (!app || cancelled) return;
        const dt = Math.min(2, app.ticker.deltaTime);
        elapsed += dt * 0.016;

        if (pendingThemeRebuildRef.current) {
          pendingThemeRebuildRef.current = false;
          drawRoomShell();
        }
        if (pendingSceneRebuildRef.current) {
          pendingSceneRebuildRef.current = false;
          drawGridOverlay();
          syncFurnitureAndReminders();
        }
        syncChibis();

        // Check for new coin burst event
        const cb = propsRef.current.coinBurst;
        if (cb && cb.id !== lastBurstIdRef.current) {
          lastBurstIdRef.current = cb.id;
          spawnCoinBurst(cb.gx, cb.gz);
        }

        // Smooth camera lerp
        const c = camStateRef.current;
        c.x += (c.targetX - c.x) * 0.14;
        c.y += (c.targetY - c.y) * 0.14;
        c.scale += (c.targetScale - c.scale) * 0.14;
        world.position.set(c.x, c.y);
        world.scale.set(c.scale);

        // Animate ambient motes (sun dust in Day / warm fireflies at Night)
        const dark = propsRef.current.isDark;
        for (const m of motes) {
          m.g.clear();
          const mx = m.baseX + Math.sin(elapsed * m.speed + m.phase) * 18;
          const my = m.baseY + Math.cos(elapsed * m.speed * 0.7 + m.phase) * 14;
          const alpha = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(elapsed * 2 + m.phase));
          m.g.circle(mx, my, dark ? 2.4 : 2.8).fill({
            color: dark ? 0xffe08a : 0xfff8d6,
            alpha,
          });
        }

        // Animate Chibi path walk + idle breathing + autonomous strolling
        const blocked = buildBlockedSet();
        for (const rt of chibiMap.values()) {
          let moving = false;
          if (rt.path.length > 0) {
            moving = true;
            const next = rt.path[0];
            const dx = next.gx - rt.gx;
            const dz = next.gz - rt.gz;
            const dist = Math.hypot(dx, dz);
            const speed = 0.055 * dt;
            if (dist <= speed) {
              rt.gx = next.gx;
              rt.gz = next.gz;
              rt.path.shift();
            } else {
              rt.gx += (dx / dist) * speed;
              rt.gz += (dz / dist) * speed;
              const isoDirX = dx - dz;
              if (Math.abs(isoDirX) > 0.01) rt.facingLeft = isoDirX < 0;
            }
          } else {
            rt.strollCooldown -= dt * 0.016;
            if (rt.strollCooldown <= 0 && !propsRef.current.buildMode) {
              rt.strollCooldown = 9 + Math.random() * 6;
              const g = propsRef.current.gridSize;
              const rx = Math.floor(Math.random() * g);
              const rz = Math.floor(Math.random() * g);
              if (!blocked.has(`${rx},${rz}`)) {
                rt.path = findGridPath(g, { gx: rt.gx, gz: rt.gz }, { gx: rx, gz: rz }, blocked);
              }
            }
          }

          const iso = tileToIso(rt.gx + 0.5, rt.gz + 0.5);
          const hopY = moving ? -Math.abs(Math.sin(elapsed * 12 + rt.phase)) * 11 : 0;
          const breath = moving ? 1 : 1 + Math.sin(elapsed * 2.8 + rt.phase) * 0.025;
          rt.container.position.set(iso.x, iso.y + hopY);
          rt.container.zIndex = (rt.gx + rt.gz + 0.9) * 10 + 11;

          const baseScaleX = rt.sprite.texture.width > 0 ? 58 / rt.sprite.texture.width : 1;
          const baseScaleY = baseScaleX;
          rt.sprite.scale.set(rt.facingLeft ? -baseScaleX : baseScaleX, baseScaleY * breath);

          // Bounce emote bubble playfully
          rt.emoteContainer.position.y = Math.sin(elapsed * 4.5 + rt.phase) * 3;
        }

        // Update coin/star burst particles
        for (let i = bursts.length - 1; i >= 0; i--) {
          const b = bursts[i];
          b.life += dt;
          b.gfx.x += b.vx * dt;
          b.gfx.y += b.vy * dt;
          b.vy += 0.14 * dt;
          b.gfx.alpha = Math.max(0, 1 - b.life / b.maxLife);
          if (b.life >= b.maxLife) {
            particleLayer.removeChild(b.gfx);
            b.gfx.destroy();
            bursts.splice(i, 1);
          }
        }
      };

      app.ticker.add(tick);

      return () => {
        canvas.removeEventListener('pointerdown', onPointerDown);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        canvas.removeEventListener('wheel', onWheel);
      };
    };

    let detachListeners: (() => void) | undefined;
    void init().then((cleanup) => {
      detachListeners = cleanup;
    });

    return () => {
      cancelled = true;
      detachListeners?.();
      if (app) {
        app.destroy({ removeView: false }, { children: true, texture: false });
        app = null;
      }
    };
  }, [props.gridSize]);

  return (
    <div ref={hostRef} className="relative h-full w-full overflow-hidden touch-none select-none">
      <canvas ref={canvasRef} className="block h-full w-full cursor-grab active:cursor-grabbing" />
    </div>
  );
}
