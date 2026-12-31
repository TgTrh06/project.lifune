'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Shuffle, Sparkles, X } from 'lucide-react';
import type {
  AvatarBackdropColor,
  AvatarCheekStyle,
  AvatarExpression,
  AvatarEyeStyle,
  AvatarFaceShape,
  AvatarGlasses,
  AvatarHairColor,
  AvatarHairStyle,
  AvatarHat,
  AvatarMouthStyle,
  AvatarOutfit,
  AvatarOutfitColor,
  AvatarShoulderPet,
  AvatarSkinTone,
} from '@lifune/shared';
import {
  BACKDROP_HEX,
  CharacterAvatar,
  HAIR_COLOR_HEX,
  OUTFIT_COLOR_HEX,
  SKIN_TONE_HEX,
} from '@/components/character/character-avatar';
import { useCompanion } from '@/providers/companion-provider';
import { useI18n } from '@/providers/i18n-provider';
import { cn } from '@/lib/utils';

type StudioTab = 'face' | 'hair' | 'style' | 'extras';

const EXPRESSIONS: readonly { id: AvatarExpression; vi: string; en: string }[] = [
  { id: 'calm', vi: 'Êm dịu', en: 'Calm' },
  { id: 'happy', vi: 'Hớn hở', en: 'Happy' },
  { id: 'mischievous', vi: 'Tinh nghịch', en: 'Wink' },
  { id: 'pleading', vi: 'Năn nỉ', en: 'Pleading' },
  { id: 'sweating', vi: 'Toát mồ hôi', en: 'Sweat' },
  { id: 'sleepy', vi: 'Ngái ngủ', en: 'Sleepy' },
];

const FACE_SHAPES: readonly { id: AvatarFaceShape; label: string }[] = [
  { id: 'round', label: 'Tròn' },
  { id: 'oval', label: 'Trái xoan' },
  { id: 'soft-square', label: 'Vuông mềm' },
  { id: 'heart', label: 'Trái tim' },
];

const SKIN_TONES: readonly AvatarSkinTone[] = [
  'porcelain',
  'peach',
  'warm-beige',
  'honey',
  'caramel',
  'cocoa',
];

const HAIR_STYLES: readonly { id: AvatarHairStyle; label: string }[] = [
  { id: 'short-fluff', label: 'Ngắn bồng' },
  { id: 'bob-cut', label: 'Bob ngang' },
  { id: 'wavy-long', label: 'Xoăn dài' },
  { id: 'bun-top', label: 'Búi củ tỏi' },
  { id: 'curly-puff', label: 'Xù dễ thương' },
  { id: 'side-part', label: 'Rẽ ngôi' },
  { id: 'twin-tails', label: 'Buộc 2 bên' },
  { id: 'messy-spiky', label: 'Rối nghịch' },
];

const HAIR_COLORS: readonly AvatarHairColor[] = [
  'espresso',
  'chestnut',
  'midnight',
  'honey-blonde',
  'rose-pastel',
  'lavender',
  'sage',
  'silver',
];

const EYE_STYLES: readonly { id: AvatarEyeStyle; label: string }[] = [
  { id: 'sparkle', label: 'Long lanh' },
  { id: 'round', label: 'Tròn xoe' },
  { id: 'smiling', label: 'Mắt cười' },
  { id: 'cat-eye', label: 'Mắt mèo' },
  { id: 'sleepy', label: 'Mơ màng' },
  { id: 'starry', label: 'Sao trời' },
];

const MOUTH_STYLES: readonly { id: AvatarMouthStyle; label: string }[] = [
  { id: 'gentle-smile', label: 'Cười nhẹ' },
  { id: 'cat-w', label: 'Miệng mèo' },
  { id: 'open-joy', label: 'Cười toe' },
  { id: 'whistle', label: 'Huýt sáo' },
  { id: 'shy-curve', label: 'Ngại ngùng' },
  { id: 'grin', label: 'Rạng rỡ' },
];

const CHEEK_STYLES: readonly { id: AvatarCheekStyle; label: string }[] = [
  { id: 'soft-blush', label: 'Má hồng' },
  { id: 'peach-glow', label: 'Má đào' },
  { id: 'freckles', label: 'Tàn nhang' },
  { id: 'star-sticker', label: 'Sticker sao' },
  { id: 'none', label: 'Tự nhiên' },
];

const GLASSES_OPTIONS: readonly { id: AvatarGlasses; label: string }[] = [
  { id: 'none', label: 'Không' },
  { id: 'round-gold', label: 'Tròn vàng' },
  { id: 'square-ink', label: 'Vuông mực' },
  { id: 'cat-rose', label: 'Mắt mèo' },
  { id: 'half-rim', label: 'Nửa viền' },
];

const HAT_OPTIONS: readonly { id: AvatarHat; label: string }[] = [
  { id: 'none', label: 'Không' },
  { id: 'beret', label: 'Mũ nồi' },
  { id: 'beanie', label: 'Len tròn' },
  { id: 'sprout-clip', label: 'Mầm xanh' },
  { id: 'star-hairpin', label: 'Kẹp sao' },
  { id: 'cat-ears', label: 'Tai mèo' },
  { id: 'headphones', label: 'Tai nghe' },
  { id: 'sleep-cap', label: 'Mũ ngủ' },
];

const OUTFIT_OPTIONS: readonly { id: AvatarOutfit; label: string }[] = [
  { id: 'cozy-sweater', label: 'Áo len ấm' },
  { id: 'collared-shirt', label: 'Sơ mi cổ' },
  { id: 'hoodie', label: 'Hoodie' },
  { id: 'cardigan', label: 'Cardigan' },
  { id: 'overalls', label: 'Yếm xinh' },
  { id: 'striped-tee', label: 'Áo sọc' },
];

const OUTFIT_COLORS: readonly AvatarOutfitColor[] = [
  'pine',
  'sky',
  'peach',
  'lavender',
  'butter',
  'ink',
];

const PET_OPTIONS: readonly { id: AvatarShoulderPet; label: string }[] = [
  { id: 'none', label: 'Không' },
  { id: 'mini-marten', label: 'Chồn nhỏ' },
  { id: 'cloud-cat', label: 'Mèo mây' },
  { id: 'baby-duck', label: 'Vịt vàng' },
  { id: 'star-sprite', label: 'Sao nhỏ' },
  { id: 'sprout-frog', label: 'Ếch mầm' },
];

const BACKDROP_COLORS: readonly AvatarBackdropColor[] = [
  'cream',
  'mint',
  'blush',
  'sky',
  'lavender',
  'sunset',
];

export function AvatarStudioDrawer() {
  const { locale } = useI18n();
  const {
    studioOpen,
    setStudioOpen,
    studioMemberId,
    openStudioFor,
    members,
    getMemberById,
    updateMemberProfile,
    updateMemberAvatar,
    randomizeAvatar,
  } = useCompanion();

  const [mounted, setMounted] = useState(false);
  const [tab, setTab] = useState<StudioTab>('face');
  const [previewExp, setPreviewExp] = useState<AvatarExpression>('calm');

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!studioOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setStudioOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [studioOpen, setStudioOpen]);

  if (!mounted || !studioOpen) return null;

  const member = getMemberById(studioMemberId);
  const av = member.avatar;

  return createPortal(
    <div
      className="fixed inset-0 z-[85] flex justify-end bg-black/35"
      role="dialog"
      aria-modal="true"
      aria-label={locale === 'en' ? 'Avatar Studio' : 'Xưởng Nhân Vật'}
      onClick={() => setStudioOpen(false)}
    >
      <div
        className="hud-enter flex h-full w-full max-w-[29rem] flex-col border-l border-border bg-card shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sky-ribbon-header flex shrink-0 items-center justify-between border-b border-border px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <div>
              <h2 className="m-0 text-sm font-semibold text-foreground">
                {locale === 'en' ? 'Avatar Studio' : 'Xưởng Nhân Vật'}
              </h2>
              <p className="m-0 text-[0.7rem] text-muted-foreground">
                {locale === 'en'
                  ? '9 modular SVG layers · saved automatically'
                  : '9 lớp SVG ghép kiểu Duolingo · tự động lưu'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setStudioOpen(false)}
            aria-label="Close"
            className="btn-soft inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border bg-background text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
          {/* Switch Member to customize */}
          <div className="flex items-center gap-2">
            {members.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => openStudioFor(m.id)}
                className={cn(
                  'btn-soft flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium',
                  m.id === member.id
                    ? 'border-primary bg-accent text-foreground'
                    : 'border-border bg-background text-muted-foreground hover:text-foreground',
                )}
              >
                <CharacterAvatar config={m.avatar} size={22} showBackdrop />
                <span className="truncate">{m.name}</span>
              </button>
            ))}
          </div>

          {/* Live Preview Stage */}
          <div className="sky-window-surface relative flex flex-col items-center gap-3 overflow-hidden rounded-2xl border border-border/80 p-4">
            <button
              type="button"
              onClick={() => randomizeAvatar(member.id)}
              className="btn-soft absolute top-3 right-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border/70 bg-card/90 px-3 py-1.5 text-[0.7rem] font-semibold text-foreground shadow-sm hover:border-primary"
            >
              <Shuffle className="h-3.5 w-3.5 text-primary" />
              {locale === 'en' ? 'Random' : 'Ngẫu nhiên'}
            </button>

            <div className="char-bob">
              <CharacterAvatar
                config={av}
                expression={previewExp}
                size={136}
                showBackdrop
              />
            </div>

            <div className="flex flex-wrap justify-center gap-1.5">
              {EXPRESSIONS.map((ex) => (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => setPreviewExp(ex.id)}
                  className={cn(
                    'btn-soft cursor-pointer rounded-full border px-2.5 py-1 text-[0.68rem] font-medium',
                    previewExp === ex.id
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border/70 bg-card/85 text-foreground hover:border-primary/60',
                  )}
                >
                  {locale === 'en' ? ex.en : ex.vi}
                </button>
              ))}
            </div>
          </div>

          {/* Name & Tagline */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <label className="grid gap-1 text-[0.7rem] font-medium text-muted-foreground">
              {locale === 'en' ? 'Display name' : 'Tên nhân vật'}
              <input
                type="text"
                maxLength={24}
                value={member.name}
                onChange={(e) => updateMemberProfile(member.id, { name: e.target.value })}
                className="h-10 rounded-xl border border-input bg-background px-3 text-base text-foreground outline-none focus:border-primary sm:text-xs"
              />
            </label>
            <label className="grid gap-1 text-[0.7rem] font-medium text-muted-foreground">
              {locale === 'en' ? 'Status note' : 'Dòng trạng thái'}
              <input
                type="text"
                maxLength={60}
                value={member.tagline}
                onChange={(e) => updateMemberProfile(member.id, { tagline: e.target.value })}
                className="h-10 rounded-xl border border-input bg-background px-3 text-base text-foreground outline-none focus:border-primary sm:text-xs"
              />
            </label>
          </div>

          {/* Category Tabs */}
          <div className="grid grid-cols-4 gap-1 rounded-full border border-border bg-muted/60 p-1">
            {(
              [
                ['face', locale === 'en' ? 'Face' : 'Mặt'],
                ['hair', locale === 'en' ? 'Hair' : 'Tóc'],
                ['style', locale === 'en' ? 'Outfit' : 'Đồ'],
                ['extras', locale === 'en' ? 'Extras' : 'Phụ kiện'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={cn(
                  'btn-soft cursor-pointer rounded-full py-1.5 text-xs font-medium',
                  tab === key
                    ? 'bg-card text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Layer Controls */}
          {tab === 'face' && (
            <div className="space-y-4">
              <Section label={locale === 'en' ? 'Skin tone' : 'Màu da'}>
                <div className="flex flex-wrap gap-2">
                  {SKIN_TONES.map((tone) => (
                    <button
                      key={tone}
                      type="button"
                      onClick={() => updateMemberAvatar(member.id, { skinTone: tone })}
                      aria-label={tone}
                      className={cn(
                        'btn-soft h-9 w-9 cursor-pointer rounded-full border-2',
                        av.skinTone === tone ? 'border-primary ring-2 ring-primary/25' : 'border-border',
                      )}
                      style={{ backgroundColor: SKIN_TONE_HEX[tone].fill }}
                    />
                  ))}
                </div>
              </Section>

              <Section label={locale === 'en' ? 'Face shape' : 'Dáng mặt'}>
                <ChipGrid
                  items={FACE_SHAPES}
                  value={av.faceShape}
                  onSelect={(faceShape) => updateMemberAvatar(member.id, { faceShape })}
                />
              </Section>

              <Section label={locale === 'en' ? 'Eyes' : 'Mắt'}>
                <ChipGrid
                  items={EYE_STYLES}
                  value={av.eyeStyle}
                  onSelect={(eyeStyle) => updateMemberAvatar(member.id, { eyeStyle })}
                />
              </Section>

              <Section label={locale === 'en' ? 'Mouth' : 'Miệng mặc định'}>
                <ChipGrid
                  items={MOUTH_STYLES}
                  value={av.mouthStyle}
                  onSelect={(mouthStyle) => updateMemberAvatar(member.id, { mouthStyle })}
                />
              </Section>

              <Section label={locale === 'en' ? 'Cheeks & freckles' : 'Má hồng / Sticker'}>
                <ChipGrid
                  items={CHEEK_STYLES}
                  value={av.cheekStyle}
                  onSelect={(cheekStyle) => updateMemberAvatar(member.id, { cheekStyle })}
                />
              </Section>
            </div>
          )}

          {tab === 'hair' && (
            <div className="space-y-4">
              <Section label={locale === 'en' ? 'Hair style' : 'Kiểu tóc'}>
                <ChipGrid
                  items={HAIR_STYLES}
                  value={av.hairStyle}
                  onSelect={(hairStyle) => updateMemberAvatar(member.id, { hairStyle })}
                />
              </Section>

              <Section label={locale === 'en' ? 'Hair color' : 'Màu tóc'}>
                <div className="flex flex-wrap gap-2">
                  {HAIR_COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => updateMemberAvatar(member.id, { hairColor: color })}
                      aria-label={color}
                      className={cn(
                        'btn-soft h-9 w-9 cursor-pointer rounded-full border-2',
                        av.hairColor === color ? 'border-primary ring-2 ring-primary/25' : 'border-border',
                      )}
                      style={{ backgroundColor: HAIR_COLOR_HEX[color].main }}
                    />
                  ))}
                </div>
              </Section>
            </div>
          )}

          {tab === 'style' && (
            <div className="space-y-4">
              <Section label={locale === 'en' ? 'Outfit' : 'Trang phục'}>
                <ChipGrid
                  items={OUTFIT_OPTIONS}
                  value={av.outfit}
                  onSelect={(outfit) => updateMemberAvatar(member.id, { outfit })}
                />
              </Section>

              <Section label={locale === 'en' ? 'Outfit color' : 'Màu áo'}>
                <div className="flex flex-wrap gap-2">
                  {OUTFIT_COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => updateMemberAvatar(member.id, { outfitColor: color })}
                      aria-label={color}
                      className={cn(
                        'btn-soft h-9 w-9 cursor-pointer rounded-full border-2',
                        av.outfitColor === color ? 'border-primary ring-2 ring-primary/25' : 'border-border',
                      )}
                      style={{ backgroundColor: OUTFIT_COLOR_HEX[color].main }}
                    />
                  ))}
                </div>
              </Section>

              <Section label={locale === 'en' ? 'Backdrop tint' : 'Màu nền tròn'}>
                <div className="flex flex-wrap gap-2">
                  {BACKDROP_COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => updateMemberAvatar(member.id, { backdropColor: color })}
                      aria-label={color}
                      className={cn(
                        'btn-soft h-9 w-9 cursor-pointer rounded-full border-2',
                        av.backdropColor === color ? 'border-primary ring-2 ring-primary/25' : 'border-border',
                      )}
                      style={{ backgroundColor: BACKDROP_HEX[color] }}
                    />
                  ))}
                </div>
              </Section>
            </div>
          )}

          {tab === 'extras' && (
            <div className="space-y-4">
              <Section label={locale === 'en' ? 'Glasses' : 'Kính'}>
                <ChipGrid
                  items={GLASSES_OPTIONS}
                  value={av.glasses}
                  onSelect={(glasses) => updateMemberAvatar(member.id, { glasses })}
                />
              </Section>

              <Section label={locale === 'en' ? 'Hat / Hairpin' : 'Mũ / Cài tóc'}>
                <ChipGrid
                  items={HAT_OPTIONS}
                  value={av.hat}
                  onSelect={(hat) => updateMemberAvatar(member.id, { hat })}
                />
              </Section>

              <Section label={locale === 'en' ? 'Shoulder pet' : 'Thú cưng đậu vai'}>
                <ChipGrid
                  items={PET_OPTIONS}
                  value={av.shoulderPet}
                  onSelect={(shoulderPet) => updateMemberAvatar(member.id, { shoulderPet })}
                />
              </Section>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <div className="text-[0.68rem] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      {children}
    </div>
  );
}

function ChipGrid<T extends string>({
  items,
  value,
  onSelect,
}: {
  items: readonly { id: T; label: string }[];
  value: T;
  onSelect: (id: T) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onSelect(item.id)}
          className={cn(
            'btn-soft min-h-[2.25rem] cursor-pointer rounded-xl border px-2.5 py-1.5 text-xs font-medium',
            value === item.id
              ? 'border-primary bg-accent text-foreground'
              : 'border-border bg-background text-muted-foreground hover:text-foreground',
          )}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
