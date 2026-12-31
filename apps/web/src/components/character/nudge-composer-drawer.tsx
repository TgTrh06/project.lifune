'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeftRight,
  BellOff,
  Check,
  Hand,
  Heart,
  PartyPopper,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { AvatarExpression, PeekReminderTone } from '@lifune/shared';
import { CharacterAvatar } from '@/components/character/character-avatar';
import { useCompanion } from '@/providers/companion-provider';
import { useTheme } from '@/providers/theme-provider';
import { useI18n } from '@/providers/i18n-provider';
import { cn } from '@/lib/utils';

const TONE_OPTIONS: readonly {
  id: PeekReminderTone;
  vi: string;
  en: string;
  expression: AvatarExpression;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'gentle', vi: 'Dịu dàng', en: 'Gentle', expression: 'calm', icon: Sparkles },
  { id: 'knock', vi: 'Gõ kính', en: 'Knock', expression: 'mischievous', icon: Hand },
  { id: 'pleading', vi: 'Mắt cún', en: 'Please', expression: 'pleading', icon: Heart },
  { id: 'celebrate', vi: 'Ăn mừng', en: 'Celebrate', expression: 'happy', icon: PartyPopper },
  { id: 'hug', vi: 'Gửi ôm', en: 'Hug', expression: 'happy', icon: Heart },
];

const QUICK_PRESETS_VI = [
  'Uống ngụm nước mát đi nào!',
  'Nghỉ mắt 2 phút rời màn hình nha.',
  'Cốc cốc, xong việc chưa nè?',
  'Gửi một cái ôm nạp lại năng lượng!',
];

const QUICK_PRESETS_EN = [
  'Drink a glass of cool water!',
  'Rest your eyes for 2 minutes.',
  'Knock knock, how is that task going?',
  'Sending a warm recharge hug!',
];

export function NudgeComposerDrawer() {
  const { locale } = useI18n();
  const { soundEnabled, toggleSound } = useTheme();
  const {
    composerOpen,
    setComposerOpen,
    composerTargetId,
    activeActor,
    otherMember,
    friends,
    setActiveActorId,
    getMemberById,
    reminders,
    dndEnabled,
    toggleDnd,
    sendReminder,
    completeReminder,
  } = useCompanion();

  const [mounted, setMounted] = useState(false);
  const [tone, setTone] = useState<PeekReminderTone>('knock');
  const [message, setMessage] = useState('');
  const [recipientId, setRecipientId] = useState<string>(otherMember.id);
  const [justSent, setJustSent] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (composerTargetId && composerTargetId !== activeActor.id) {
      setRecipientId(composerTargetId);
    } else if (recipientId === activeActor.id && otherMember.id !== activeActor.id) {
      setRecipientId(otherMember.id);
    }
  }, [composerTargetId, activeActor.id, otherMember.id, recipientId]);

  useEffect(() => {
    if (!composerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setComposerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [composerOpen, setComposerOpen]);

  if (!mounted || !composerOpen) return null;

  const selectedToneMeta = TONE_OPTIONS.find((o) => o.id === tone) ?? TONE_OPTIONS[0];
  const presets = locale === 'en' ? QUICK_PRESETS_EN : QUICK_PRESETS_VI;

  const targetMember = getMemberById(recipientId);
  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const text = message.trim() || presets[0];
    sendReminder({ message: text, tone, targetMemberId: targetMember.id });
    setMessage('');
    setJustSent(true);
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[85] flex justify-end bg-black/35"
      role="dialog"
      aria-modal="true"
      aria-label={locale === 'en' ? 'Peek Reminders & Nudges' : 'Hộp Nhắc & Chọc Ghẹo'}
      onClick={() => setComposerOpen(false)}
    >
      <div
        className="hud-enter flex h-full w-full max-w-[27rem] flex-col border-l border-border bg-card shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sky-ribbon-header flex shrink-0 items-center justify-between border-b border-border px-5 py-3.5">
          <div>
            <h2 className="m-0 text-sm font-semibold text-foreground">
              {locale === 'en' ? 'Peeking Reminder Window' : 'Cửa Sổ Nhân Vật Ngó'}
            </h2>
            <p className="m-0 text-[0.7rem] text-muted-foreground">
              {locale === 'en'
                ? 'Send playful peeks instead of plain bells'
                : 'Thay chuông thông báo bằng nhân vật ngó màn hình'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setComposerOpen(false)}
            aria-label="Close"
            className="btn-soft inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border bg-background text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
          {/* Demo Role Switcher */}
          <div className="flex items-center justify-between gap-2 rounded-2xl border border-border bg-muted/50 px-3 py-2.5">
            <div className="flex min-w-0 items-center gap-2">
              <CharacterAvatar config={activeActor.avatar} size={34} showBackdrop />
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-foreground">
                  {locale === 'en' ? `Viewing as ${activeActor.name}` : `Đang ở vai: ${activeActor.name}`}
                </div>
                <div className="text-[0.65rem] text-muted-foreground">
                  {locale === 'en'
                    ? `Sending peeks to ${otherMember.name}`
                    : `Gửi lời nhắc sang: ${otherMember.name}`}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setActiveActorId(activeActor.id === 'self' ? (friends[0]?.id ?? 'self') : 'self');
                setJustSent(false);
              }}
              className="btn-soft inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border border-border bg-card px-2.5 py-1.5 text-[0.68rem] font-medium text-foreground hover:border-primary"
            >
              <ArrowLeftRight className="h-3 w-3 text-primary" />
              {locale === 'en' ? `Switch to ${otherMember.name}` : `Sang ${otherMember.name}`}
            </button>
          </div>

          {/* Toggles: Quiet Peek (DND) & Sound */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={toggleDnd}
              className={cn(
                'btn-soft flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full border px-3 text-xs font-medium',
                dndEnabled
                  ? 'border-primary bg-accent text-primary'
                  : 'border-border bg-background text-muted-foreground hover:text-foreground',
              )}
            >
              <BellOff className="h-3.5 w-3.5" />
              {dndEnabled
                ? locale === 'en'
                  ? 'Quiet peek ON'
                  : 'Đang bận: BẬT'
                : locale === 'en'
                  ? 'Quiet peek'
                  : 'Chế độ Đang bận'}
            </button>
            <button
              type="button"
              onClick={toggleSound}
              className={cn(
                'btn-soft flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full border px-3 text-xs font-medium',
                soundEnabled
                  ? 'border-primary/40 bg-accent/60 text-foreground'
                  : 'border-border bg-background text-muted-foreground hover:text-foreground',
              )}
            >
              {soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5 text-primary" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
              {soundEnabled
                ? locale === 'en'
                  ? 'Sound ON'
                  : 'Âm thanh: BẬT'
                : locale === 'en'
                  ? 'Sound OFF'
                  : 'Âm thanh: TẮT'}
            </button>
          </div>

          {/* Composer Card */}
          <form
            onSubmit={handleSend}
            className="space-y-3 rounded-2xl border border-border bg-background/70 p-3.5"
          >
            <div className="flex items-center gap-3">
              <div className={tone === 'knock' ? 'char-knock' : 'char-bob'}>
                <CharacterAvatar
                  config={activeActor.avatar}
                  expression={selectedToneMeta.expression}
                  size={64}
                  showBackdrop
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-foreground">
                  {locale === 'en'
                    ? `Peek onto ${otherMember.name}'s screen`
                    : `Cho ${activeActor.name} ngó vào màn hình ${otherMember.name}`}
                </div>
                <p className="m-0 text-[0.7rem] text-muted-foreground">
                  {locale === 'en'
                    ? 'Pick a mood and a short playful note'
                    : 'Chọn cảm xúc và viết câu nhắc ngắn'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {TONE_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTone(opt.id)}
                    className={cn(
                      'btn-soft inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1.5 text-[0.68rem] font-medium',
                      tone === opt.id
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-card text-muted-foreground hover:text-foreground',
                    )}
                  >
                    <Icon className="h-3 w-3" />
                    {locale === 'en' ? opt.en : opt.vi}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {presets.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setMessage(p)}
                  className="btn-soft cursor-pointer rounded-xl border border-border bg-card px-2.5 py-1 text-[0.68rem] text-muted-foreground hover:border-primary/50 hover:text-foreground"
                >
                  {p}
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                maxLength={160}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={
                  locale === 'en' ? 'Write a playful reminder…' : 'Viết lời nhắc tinh nghịch…'
                }
                className="h-10 min-w-0 flex-1 rounded-xl border border-input bg-card px-3 text-base text-foreground outline-none focus:border-primary sm:text-xs"
              />
              <button
                type="submit"
                className="btn-soft inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary-hover"
              >
                <Send className="h-3.5 w-3.5" />
                {locale === 'en' ? 'Peek!' : 'Gửi!'}
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {friends.filter((f) => f.id !== activeActor.id).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setRecipientId(f.id)}
                  className={cn(
                    'btn-soft inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2 py-1 text-[0.68rem] font-medium',
                    recipientId === f.id
                      ? 'border-primary bg-accent text-foreground'
                      : 'border-border bg-card text-muted-foreground hover:text-foreground',
                  )}
                >
                  <CharacterAvatar config={f.avatar} size={18} showBackdrop />
                  <span>{f.name}</span>
                </button>
              ))}
            </div>

            {justSent && (
              <div className="flex items-center justify-between gap-2 rounded-xl border border-primary/30 bg-accent/70 px-3 py-2 text-xs text-foreground">
                <span>
                  {locale === 'en'
                    ? `Sent! Switch to ${targetMember.name} to watch it peek.`
                    : `Đã gửi! Đổi sang ${targetMember.name} để xem nhân vật ngó nhé.`}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setActiveActorId(targetMember.id);
                    setJustSent(false);
                    setComposerOpen(false);
                  }}
                  className="btn-soft shrink-0 cursor-pointer rounded-full bg-primary px-2.5 py-1 text-[0.65rem] font-semibold text-primary-foreground"
                >
                  {locale === 'en' ? 'Watch peek' : 'Xem ngay'}
                </button>
              </div>
            )}
          </form>

          {/* Recent Peek History */}
          <div className="space-y-2">
            <div className="text-[0.68rem] font-semibold uppercase tracking-wider text-muted-foreground">
              {locale === 'en' ? 'Recent peeks' : 'Lời nhắc gần đây'}
            </div>
            <div className="space-y-2">
              {reminders.slice(0, 8).map((r) => {
                const s = getMemberById(r.senderId);
                const rc = getMemberById(r.recipientId);
                const done = Boolean(r.completedAt);
                return (
                  <div
                    key={r.id}
                    className={cn(
                      'flex items-start gap-2.5 rounded-xl border border-border bg-background/60 p-2.5',
                      done && 'opacity-65',
                    )}
                  >
                    <CharacterAvatar config={s.avatar} size={32} showBackdrop />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-[0.7rem] font-semibold text-foreground">
                          {s.name} → {rc.name}
                        </span>
                        {done ? (
                          <span className="text-[0.62rem] font-medium text-primary">
                            {locale === 'en' ? 'Done' : 'Đã xong'}
                          </span>
                        ) : (
                          r.recipientId === activeActor.id && (
                            <button
                              type="button"
                              onClick={() => completeReminder(r.id)}
                              className="inline-flex cursor-pointer items-center gap-0.5 rounded-full bg-accent px-2 py-0.5 text-[0.62rem] font-semibold text-primary"
                            >
                              <Check className="h-3 w-3" />
                              {locale === 'en' ? 'Done' : 'Xong'}
                            </button>
                          )
                        )}
                      </div>
                      <p className="m-0 mt-0.5 text-xs leading-snug text-muted-foreground">
                        {r.message}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
