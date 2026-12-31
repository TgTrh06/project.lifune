'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, AtSign, Lock, Mail, Shuffle, Sparkles, User } from 'lucide-react';
import {
  DEFAULT_AVATAR_PRIMARY,
  type AvatarConfig,
  type AvatarHairColor,
  type AvatarHairStyle,
  type AvatarHat,
  type AvatarOutfitColor,
  type AvatarShoulderPet,
} from '@lifune/shared';
import {
  CharacterAvatar,
  HAIR_COLOR_HEX,
  OUTFIT_COLOR_HEX,
} from '@/components/character/character-avatar';
import { DreamySkyBackdrop, LifuneMark } from '@/components/dreamy/sky-accents';
import { useCompanion } from '@/providers/companion-provider';
import { useTheme } from '@/providers/theme-provider';
import { useI18n } from '@/providers/i18n-provider';
import { cn } from '@/lib/utils';

const HAIR_OPTIONS: readonly { id: AvatarHairStyle; label: string }[] = [
  { id: 'short-fluff', label: 'Ngắn bồng' },
  { id: 'bob-cut', label: 'Bob ngang' },
  { id: 'wavy-long', label: 'Xoăn dài' },
  { id: 'bun-top', label: 'Búi cao' },
  { id: 'side-part', label: 'Rẽ ngôi' },
  { id: 'twin-tails', label: '2 bên' },
];

const HAT_OPTIONS: readonly { id: AvatarHat; label: string }[] = [
  { id: 'none', label: 'Không' },
  { id: 'sprout-clip', label: 'Mầm xanh' },
  { id: 'beret', label: 'Mũ nồi' },
  { id: 'cat-ears', label: 'Tai mèo' },
  { id: 'headphones', label: 'Tai nghe' },
];

const PET_OPTIONS: readonly { id: AvatarShoulderPet; label: string }[] = [
  { id: 'mini-marten', label: 'Chồn nhỏ' },
  { id: 'cloud-cat', label: 'Mèo mây' },
  { id: 'baby-duck', label: 'Vịt vàng' },
  { id: 'star-sprite', label: 'Sao nhỏ' },
  { id: 'none', label: 'Không' },
];

const HAIR_COLORS: readonly AvatarHairColor[] = [
  'espresso',
  'chestnut',
  'midnight',
  'rose-pastel',
  'lavender',
  'sage',
];

const OUTFIT_COLORS: readonly AvatarOutfitColor[] = [
  'pine',
  'sky',
  'peach',
  'lavender',
  'butter',
  'ink',
];

export default function RegisterPage() {
  const router = useRouter();
  const { resolvedSky } = useTheme();
  const { locale } = useI18n();
  const { registerAccount, enterDemoMode } = useCompanion();

  const [step, setStep] = useState<1 | 2>(1);
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [avatar, setAvatar] = useState<AvatarConfig>({ ...DEFAULT_AVATAR_PRIMARY });

  const cleanUsername = username
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._]/g, '');

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    setStep(2);
  };

  const handleComplete = () => {
    registerAccount({
      email: email.trim() || 'new@lifune.app',
      name: name.trim() || cleanUsername || 'Lifuner',
      username: cleanUsername || 'lifuner',
      avatar,
    });
    router.push('/dashboard');
  };

  const handleRandomize = () => {
    setAvatar((prev) => ({
      ...prev,
      hairStyle: HAIR_OPTIONS[Math.floor(Math.random() * HAIR_OPTIONS.length)].id,
      hairColor: HAIR_COLORS[Math.floor(Math.random() * HAIR_COLORS.length)],
      hat: HAT_OPTIONS[Math.floor(Math.random() * HAT_OPTIONS.length)].id,
      outfitColor: OUTFIT_COLORS[Math.floor(Math.random() * OUTFIT_COLORS.length)],
      shoulderPet: PET_OPTIONS[Math.floor(Math.random() * PET_OPTIONS.length)].id,
    }));
  };

  return (
    <div className="dreamy-hero-glow flex min-h-[100dvh] flex-col bg-background text-foreground">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <LifuneMark />
          <span className="text-base font-bold tracking-tight">Lifune</span>
        </Link>
        <Link
          href="/login"
          className="btn-soft rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-foreground hover:border-primary/40"
        >
          {locale === 'en' ? 'Sign in' : 'Đăng nhập'}
        </Link>
      </header>

      <main className="page-enter mx-auto flex w-full max-w-2xl flex-1 items-center justify-center px-4 py-8 sm:px-6">
        <div className="w-full overflow-hidden rounded-3xl border border-border bg-card shadow-lg">
          {/* Progress Header */}
          <div className="sky-window-surface relative overflow-hidden border-b border-border/70 px-6 py-4">
            <DreamySkyBackdrop sky={resolvedSky} />
            <div className="relative z-10 flex items-center justify-between gap-2">
              <div>
                <div className="text-[0.65rem] font-semibold uppercase tracking-wider text-slate-700">
                  {locale === 'en' ? `Step ${step} of 2 · Open Registration` : `Bước ${step}/2 · Đăng ký mở`}
                </div>
                <h1 className="m-0 text-lg font-bold tracking-tight">
                  {step === 1
                    ? locale === 'en'
                      ? 'Create your Lifune account'
                      : 'Tạo tài khoản Lifune của bạn'
                    : locale === 'en'
                      ? 'Design your character'
                      : 'Tạo nhanh nhân vật đồng hành'}
                </h1>
              </div>
              <div className="flex gap-1.5">
                <span className={cn('h-2 w-8 rounded-full', step >= 1 ? 'bg-slate-900' : 'bg-white/60')} />
                <span className={cn('h-2 w-8 rounded-full', step >= 2 ? 'bg-slate-900' : 'bg-white/60')} />
              </div>
            </div>
          </div>

          {step === 1 ? (
            <form onSubmit={handleNext} className="space-y-3.5 p-6">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="grid gap-1 text-xs font-medium text-muted-foreground">
                  {locale === 'en' ? 'Display name' : 'Tên hiển thị'}
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type="text"
                      required
                      maxLength={24}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Minh"
                      className="h-10 w-full rounded-xl border border-input bg-background pl-9 pr-3 text-base text-foreground outline-none focus:border-primary sm:text-xs"
                    />
                  </div>
                </label>

                <label className="grid gap-1 text-xs font-medium text-muted-foreground">
                  @username
                  <div className="relative">
                    <AtSign className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type="text"
                      required
                      maxLength={24}
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="minh.tune"
                      className="h-10 w-full rounded-xl border border-input bg-background pl-9 pr-3 text-base text-foreground outline-none focus:border-primary sm:text-xs"
                    />
                  </div>
                </label>
              </div>

              {cleanUsername.length >= 2 && (
                <p className="m-0 text-[0.7rem] text-primary">
                  @{cleanUsername} · {locale === 'en' ? 'Ready for friends to find you!' : 'Sẵn sàng để bạn bè tìm và kết bạn!'}
                </p>
              )}

              <label className="grid gap-1 text-xs font-medium text-muted-foreground">
                Email
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="h-10 w-full rounded-xl border border-input bg-background pl-9 pr-3 text-base text-foreground outline-none focus:border-primary sm:text-xs"
                  />
                </div>
              </label>

              <label className="grid gap-1 text-xs font-medium text-muted-foreground">
                {locale === 'en' ? 'Password' : 'Mật khẩu'}
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="h-10 w-full rounded-xl border border-input bg-background pl-9 pr-3 text-base text-foreground outline-none focus:border-primary sm:text-xs"
                  />
                </div>
              </label>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    enterDemoMode();
                    router.push('/dashboard');
                  }}
                  className="btn-soft cursor-pointer rounded-full px-3 py-2 text-xs font-medium text-muted-foreground hover:text-foreground"
                >
                  {locale === 'en' ? 'Skip & try demo' : 'Bỏ qua, dùng thử ngay'}
                </button>
                <button
                  type="submit"
                  className="btn-soft inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-primary px-6 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
                >
                  {locale === 'en' ? 'Next: Customize avatar' : 'Tiếp: Chọn nhân vật'}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4 p-6">
              <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-muted/40 py-4">
                <div className="char-bob">
                  <CharacterAvatar config={avatar} expression="happy" size={120} showBackdrop />
                </div>
                <button
                  type="button"
                  onClick={handleRandomize}
                  className="btn-soft inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-foreground hover:border-primary"
                >
                  <Shuffle className="h-3.5 w-3.5 text-primary" />
                  {locale === 'en' ? 'Randomize' : 'Phối ngẫu nhiên'}
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <div className="text-[0.68rem] font-semibold uppercase text-muted-foreground">
                    {locale === 'en' ? 'Hair' : 'Kiểu tóc'}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {HAIR_OPTIONS.map((h) => (
                      <button
                        key={h.id}
                        type="button"
                        onClick={() => setAvatar((p) => ({ ...p, hairStyle: h.id }))}
                        className={cn(
                          'btn-soft cursor-pointer rounded-full border px-2.5 py-1 text-[0.7rem]',
                          avatar.hairStyle === h.id
                            ? 'border-primary bg-accent font-semibold text-primary'
                            : 'border-border bg-background text-muted-foreground',
                        )}
                      >
                        {h.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="text-[0.68rem] font-semibold uppercase text-muted-foreground">
                    {locale === 'en' ? 'Hair & Outfit colors' : 'Màu tóc & Áo'}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {HAIR_COLORS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setAvatar((p) => ({ ...p, hairColor: c }))}
                        aria-label={c}
                        className={cn(
                          'h-7 w-7 cursor-pointer rounded-full border-2',
                          avatar.hairColor === c ? 'border-primary' : 'border-border',
                        )}
                        style={{ backgroundColor: HAIR_COLOR_HEX[c].main }}
                      />
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {OUTFIT_COLORS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setAvatar((p) => ({ ...p, outfitColor: c }))}
                        aria-label={c}
                        className={cn(
                          'h-7 w-7 cursor-pointer rounded-lg border-2',
                          avatar.outfitColor === c ? 'border-primary' : 'border-border',
                        )}
                        style={{ backgroundColor: OUTFIT_COLOR_HEX[c].main }}
                      />
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="text-[0.68rem] font-semibold uppercase text-muted-foreground">
                    {locale === 'en' ? 'Headgear' : 'Mũ / Cài'}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {HAT_OPTIONS.map((h) => (
                      <button
                        key={h.id}
                        type="button"
                        onClick={() => setAvatar((p) => ({ ...p, hat: h.id }))}
                        className={cn(
                          'btn-soft cursor-pointer rounded-full border px-2.5 py-1 text-[0.7rem]',
                          avatar.hat === h.id
                            ? 'border-primary bg-accent font-semibold text-primary'
                            : 'border-border bg-background text-muted-foreground',
                        )}
                      >
                        {h.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="text-[0.68rem] font-semibold uppercase text-muted-foreground">
                    {locale === 'en' ? 'Shoulder pet' : 'Thú cưng vai'}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {PET_OPTIONS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setAvatar((prev) => ({ ...prev, shoulderPet: p.id }))}
                        className={cn(
                          'btn-soft cursor-pointer rounded-full border px-2.5 py-1 text-[0.7rem]',
                          avatar.shoulderPet === p.id
                            ? 'border-primary bg-accent font-semibold text-primary'
                            : 'border-border bg-background text-muted-foreground',
                        )}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-border pt-4">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="btn-soft inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-background px-4 text-xs font-medium text-foreground"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  {locale === 'en' ? 'Back' : 'Quay lại'}
                </button>
                <button
                  type="button"
                  onClick={handleComplete}
                  className="btn-soft inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-primary px-6 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {locale === 'en' ? 'Start using Lifune' : 'Vào Lifune thôi!'}
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
