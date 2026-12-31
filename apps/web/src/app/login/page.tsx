'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Chrome, Lock, Mail, Sparkles } from 'lucide-react';
import { DEFAULT_AVATAR_PRIMARY } from '@lifune/shared';
import { DreamySkyBackdrop, LifuneMark } from '@/components/dreamy/sky-accents';
import { CharacterAvatar } from '@/components/character/character-avatar';
import { useCompanion } from '@/providers/companion-provider';
import { useTheme } from '@/providers/theme-provider';
import { useI18n } from '@/providers/i18n-provider';

export default function LoginPage() {
  const router = useRouter();
  const { resolvedSky } = useTheme();
  const { locale } = useI18n();
  const { loginAccount, enterDemoMode } = useCompanion();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginAccount({ email: email.trim() || 'minh@lifune.app' });
    router.push('/dashboard');
  };

  return (
    <div className="dreamy-hero-glow flex min-h-[100dvh] flex-col bg-background text-foreground">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <LifuneMark />
          <span className="text-base font-bold tracking-tight">Lifune</span>
        </Link>
        <Link
          href="/register"
          className="btn-soft rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-foreground hover:border-primary/40"
        >
          {locale === 'en' ? 'Create account' : 'Tạo tài khoản'}
        </Link>
      </header>

      <main className="page-enter mx-auto flex w-full max-w-4xl flex-1 items-center justify-center px-4 py-8 sm:px-6">
        <div className="grid w-full grid-cols-1 overflow-hidden rounded-3xl border border-border bg-card shadow-lg md:grid-cols-2">
          {/* Left Sky Stage */}
          <div className="sky-window-surface relative hidden flex-col justify-between overflow-hidden p-7 md:flex">
            <DreamySkyBackdrop sky={resolvedSky} />
            <div className="relative z-10 space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 text-[0.68rem] font-semibold text-slate-800">
                <Sparkles className="h-3 w-3 text-emerald-700" />
                Open Sign-Up · Personal + Friends
              </span>
              <h1 className="m-0 text-2xl font-bold leading-tight tracking-tight">
                {locale === 'en' ? 'Welcome back to your calm rhythm.' : 'Chào mừng trở lại nhịp sống của bạn.'}
              </h1>
            </div>
            <div className="relative z-10 flex items-center gap-3 pt-8">
              <div className="char-bob rounded-full border-2 border-white/75 bg-white/50 p-1">
                <CharacterAvatar config={DEFAULT_AVATAR_PRIMARY} expression="happy" size={82} showBackdrop />
              </div>
              <p className="m-0 rounded-2xl border border-black/10 bg-white/82 px-3.5 py-2 text-xs leading-relaxed text-slate-800">
                {locale === 'en'
                  ? 'Your friends are waiting in the Rainy Café Focus Room!'
                  : 'Bạn bè đang chờ bạn ở Quán Cà Phê Mưa nè!'}
              </p>
            </div>
          </div>

          {/* Right Form */}
          <div className="flex flex-col justify-center gap-5 p-6 sm:p-8">
            <div className="space-y-1">
              <h2 className="m-0 text-xl font-bold tracking-tight">
                {locale === 'en' ? 'Sign in' : 'Đăng nhập'}
              </h2>
              <p className="m-0 text-xs text-muted-foreground">
                {locale === 'en'
                  ? 'Frontend preview session stored locally until Phase 1 DB connects.'
                  : 'Phiên đăng nhập mẫu lưu trên máy (sẽ nối Backend DB thật ở Phase 1).'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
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
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="h-10 w-full rounded-xl border border-input bg-background pl-9 pr-3 text-base text-foreground outline-none focus:border-primary sm:text-xs"
                  />
                </div>
              </label>

              <button
                type="submit"
                className="btn-soft inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
              >
                {locale === 'en' ? 'Sign in' : 'Đăng nhập'}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </form>

            <div className="space-y-2 border-t border-border pt-4">
              <button
                type="button"
                onClick={() => {
                  loginAccount({ email: 'google-user@lifune.app', name: 'Lifuner' });
                  router.push('/dashboard');
                }}
                className="btn-soft inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-border bg-background text-xs font-medium text-foreground hover:border-primary/40"
              >
                <Chrome className="h-4 w-4 text-primary" />
                {locale === 'en' ? 'Continue with Google (Demo)' : 'Tiếp tục với Google (Demo)'}
              </button>

              <button
                type="button"
                onClick={() => {
                  enterDemoMode();
                  router.push('/dashboard');
                }}
                className="btn-soft inline-flex h-9 w-full cursor-pointer items-center justify-center rounded-full text-xs font-medium text-primary hover:bg-accent"
              >
                {locale === 'en' ? 'Try instantly without an account →' : 'Vào dùng thử ngay không cần tài khoản →'}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
