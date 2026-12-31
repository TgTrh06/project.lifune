'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Lock, MailOpen, Plus, Sparkles, Star, X } from 'lucide-react';
import type { StarJarColor } from '@lifune/shared';
import { MartenMascot } from '@/components/marten/marten-mascot';
import { useCompanion } from '@/providers/companion-provider';
import { useI18n } from '@/providers/i18n-provider';
import { cn } from '@/lib/utils';

export const STAR_COLOR_HEX: Record<StarJarColor, string> = {
  butter: '#fde047',
  peach: '#fdba74',
  mint: '#86efac',
  sky: '#93c5fd',
  lavender: '#d8b4fe',
  rose: '#f9a8d4',
};

export function StarJarSvg({
  stars,
  lastDroppedId,
  className,
}: {
  stars: readonly { id: string; color: StarJarColor; label: string }[];
  lastDroppedId?: string | null;
  className?: string;
}) {
  const visible = stars.slice(0, 18);
  return (
    <svg
      viewBox="0 0 180 210"
      role="img"
      aria-label="Star Jar"
      className={cn('select-none overflow-visible', className)}
    >
      {/* Jar cork lid */}
      <rect x="60" y="10" width="60" height="18" rx="6" fill="#d9a066" stroke="#5a3b22" strokeWidth="2.8" />
      <rect x="52" y="24" width="76" height="12" rx="6" fill="#f3f8fb" stroke="#6d8b9b" strokeWidth="2.4" />

      {/* Jar glass body */}
      <path
        d="M54 36 C34 44, 24 68, 24 98 L24 166 C24 186, 40 198, 90 198 C140 198, 156 186, 156 166 L156 98 C156 68, 146 44, 126 36 Z"
        fill="rgba(255,255,255,0.58)"
        stroke="#6d8b9b"
        strokeWidth="2.8"
      />
      {/* Glass sheen highlight */}
      <path
        d="M42 74 C38 96, 38 140, 44 168"
        fill="none"
        stroke="rgba(255,255,255,0.85)"
        strokeWidth="6"
        strokeLinecap="round"
      />

      {/* Glowing origami paper stars stacked at the bottom */}
      {visible.map((star, idx) => {
        const col = idx % 4;
        const row = Math.floor(idx / 4);
        const cx = 50 + col * 27 + (row % 2 === 1 ? 8 : 0) + ((idx * 7) % 9) - 4;
        const cy = 172 - row * 22 - ((idx * 5) % 5);
        const rot = ((idx * 37) % 40) - 20;
        const isNew = star.id === lastDroppedId;
        return (
          <g
            key={star.id}
            transform={`translate(${cx}, ${cy}) rotate(${rot})`}
            className={isNew ? 'char-star-fall' : undefined}
          >
            <title>{star.label}</title>
            <path
              d="M0 -11 L3.4 -3.5 L11.5 -2.5 L5.5 3 L7 11 L0 7 L-7 11 L-5.5 3 L-11.5 -2.5 L-3.4 -3.5 Z"
              fill={STAR_COLOR_HEX[star.color] ?? '#fde047'}
              stroke="#5c4632"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          </g>
        );
      })}
    </svg>
  );
}

export function StarJarDrawer() {
  const { locale } = useI18n();
  const {
    starJarOpen,
    setStarJarOpen,
    starJarTab,
    setStarJarTab,
    starJar,
    lastDroppedStarId,
    addStar,
    livingMetrics,
    timeCapsules,
    createCapsule,
    openCapsule,
    members,
    getMemberById,
    otherMember,
  } = useCompanion();

  const [mounted, setMounted] = useState(false);
  const [newStarLabel, setNewStarLabel] = useState('');
  const [capTitle, setCapTitle] = useState('');
  const [capBody, setCapBody] = useState('');
  const [capDays, setCapDays] = useState(30);
  const [capRecipientId, setCapRecipientId] = useState(otherMember.id);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!starJarOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setStarJarOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [starJarOpen, setStarJarOpen]);

  if (!mounted || !starJarOpen) return null;

  const handleDropStar = (e: React.FormEvent) => {
    e.preventDefault();
    const label = newStarLabel.trim() || (locale === 'en' ? 'A tiny happy moment' : 'Một khoảnh khắc nhỏ dễ thương');
    addStar('memory', label);
    setNewStarLabel('');
  };

  const handleCreateCapsule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!capTitle.trim() || !capBody.trim()) return;
    const unlockAt = new Date(Date.now() + capDays * 86_400_000).toISOString();
    createCapsule({
      title: capTitle,
      body: capBody,
      unlockAt,
      recipientId: capRecipientId,
    });
    setCapTitle('');
    setCapBody('');
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[85] flex justify-end bg-black/35"
      role="dialog"
      aria-modal="true"
      aria-label={locale === 'en' ? 'Star Jar & Memories' : 'Hũ Sao & Hộp Thư Tương Lai'}
      onClick={() => setStarJarOpen(false)}
    >
      <div
        className="hud-enter flex h-full w-full max-w-[29rem] flex-col border-l border-border bg-card shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sky-ribbon-header flex shrink-0 items-center justify-between border-b border-border px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Star className="h-4 w-4 text-amber-500" />
            <div>
              <h2 className="m-0 text-sm font-semibold text-foreground">
                {locale === 'en' ? 'Star Jar & Time Capsule' : 'Hũ Sao & Ký Ức'}
              </h2>
              <p className="m-0 text-[0.7rem] text-muted-foreground">
                {locale === 'en'
                  ? `${starJar.length} glowing stars saved`
                  : `${starJar.length} ngôi sao đã thả vào hũ`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setStarJarOpen(false)}
            aria-label="Close"
            className="btn-soft inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border bg-background text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="shrink-0 px-5 pt-3">
          <div className="grid grid-cols-3 gap-1 rounded-full border border-border bg-muted/60 p-1">
            {(
              [
                ['jar', locale === 'en' ? 'Star Jar' : 'Hũ sao'],
                ['postcard', locale === 'en' ? 'Postcard' : 'Bưu thiếp'],
                ['capsule', locale === 'en' ? 'Capsules' : 'Hộp thư'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setStarJarTab(id)}
                className={cn(
                  'btn-soft cursor-pointer rounded-full py-1.5 text-xs font-medium',
                  starJarTab === id
                    ? 'bg-card text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
          {starJarTab === 'jar' && (
            <>
              <div className="sky-window-surface flex flex-col items-center justify-center rounded-2xl border border-border/80 py-5">
                <StarJarSvg
                  stars={starJar}
                  lastDroppedId={lastDroppedStarId}
                  className="h-48 w-44"
                />
              </div>

              <form onSubmit={handleDropStar} className="flex gap-2">
                <input
                  type="text"
                  maxLength={80}
                  value={newStarLabel}
                  onChange={(e) => setNewStarLabel(e.target.value)}
                  placeholder={
                    locale === 'en'
                      ? 'Save a tiny happy memory…'
                      : 'Ghi 1 điều dễ thương hôm nay…'
                  }
                  className="h-10 min-w-0 flex-1 rounded-xl border border-input bg-background px-3 text-base text-foreground outline-none focus:border-primary sm:text-xs"
                />
                <button
                  type="submit"
                  className="btn-soft inline-flex h-10 shrink-0 cursor-pointer items-center gap-1 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {locale === 'en' ? 'Drop star' : 'Thả sao'}
                </button>
              </form>

              <div className="space-y-2">
                {starJar.slice(0, 12).map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center gap-2.5 rounded-xl border border-border bg-background/70 px-3 py-2"
                  >
                    <span
                      className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/15"
                      style={{ backgroundColor: STAR_COLOR_HEX[s.color] }}
                    />
                    <span className="min-w-0 flex-1 truncate text-xs text-foreground">{s.label}</span>
                    <span className="shrink-0 text-[0.62rem] uppercase text-muted-foreground">
                      {s.source}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}

          {starJarTab === 'postcard' && (
            <div className="space-y-4">
              <div className="relative overflow-hidden rounded-2xl border-2 border-dashed border-primary/35 bg-[#fffbf2] p-5 text-[#2d231d] shadow-sm dark:bg-[#241e19] dark:text-[#f5ece4]">
                {/* Postage stamp */}
                <div className="absolute top-4 right-4 flex h-14 w-12 flex-col items-center justify-center rounded-md border border-dashed border-primary/50 bg-accent/80 text-[0.58rem] font-bold text-primary">
                  <Sparkles className="h-4 w-4" />
                  LIFUNE
                </div>

                <div className="flex items-center gap-3 pr-14">
                  <MartenMascot size="md" pose="waving" />
                  <div>
                    <div className="text-[0.68rem] font-semibold uppercase tracking-wider text-primary">
                      {locale === 'en' ? 'Weekly Postcard from Marten' : 'Bưu thiếp tuần từ Marten'}
                    </div>
                    <h3 className="m-0 text-base font-semibold">
                      {locale === 'en' ? 'A gentle week well tuned' : 'Một tuần giữ nhịp thật êm'}
                    </h3>
                  </div>
                </div>

                <p className="mt-4 text-xs leading-relaxed opacity-90">
                  {locale === 'en'
                    ? `You gathered ${starJar.length} glowing stars, finished ${livingMetrics.tasksDoneToday} tasks today, and protected a ${livingMetrics.habitStreakDays}-day habit streak. Even on busy days, pausing to send a kind peek made the space warmer.`
                    : `Tuần này hũ sao đã gom được ${starJar.length} ngôi sao sáng, riêng hôm nay xong ${livingMetrics.tasksDoneToday} việc và giữ vững chuỗi streak ${livingMetrics.habitStreakDays} ngày. Dù bận rộn, chỉ cần một cái gõ kính nhẹ cũng làm cả ngày dịu hơn rất nhiều.`}
                </p>

                <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl border border-current/10 bg-black/5 p-2.5 dark:bg-white/5">
                    <div className="text-lg font-bold">{starJar.length}</div>
                    <div className="text-[0.62rem] opacity-75">
                      {locale === 'en' ? 'Stars' : 'Ngôi sao'}
                    </div>
                  </div>
                  <div className="rounded-xl border border-current/10 bg-black/5 p-2.5 dark:bg-white/5">
                    <div className="text-lg font-bold">{livingMetrics.habitStreakDays}d</div>
                    <div className="text-[0.62rem] opacity-75">Streak</div>
                  </div>
                  <div className="rounded-xl border border-current/10 bg-black/5 p-2.5 dark:bg-white/5">
                    <div className="text-lg font-bold">{livingMetrics.waterCups}/8</div>
                    <div className="text-[0.62rem] opacity-75">
                      {locale === 'en' ? 'Water' : 'Ly nước'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {starJarTab === 'capsule' && (
            <div className="space-y-4">
              <form
                onSubmit={handleCreateCapsule}
                className="space-y-2.5 rounded-2xl border border-border bg-background/70 p-3.5"
              >
                <div className="text-xs font-semibold text-foreground">
                  {locale === 'en' ? 'Seal a Time Capsule' : 'Gửi Hộp Thư Cho Tương Lai'}
                </div>
                <input
                  type="text"
                  maxLength={60}
                  value={capTitle}
                  onChange={(e) => setCapTitle(e.target.value)}
                  placeholder={locale === 'en' ? 'Letter title…' : 'Tiêu đề bức thư…'}
                  className="h-10 w-full rounded-xl border border-input bg-card px-3 text-base text-foreground outline-none focus:border-primary sm:text-xs"
                />
                <textarea
                  rows={3}
                  maxLength={500}
                  value={capBody}
                  onChange={(e) => setCapBody(e.target.value)}
                  placeholder={
                    locale === 'en'
                      ? 'Write something kind to your future self or space member…'
                      : 'Viết vài dòng cho bản thân hoặc thành viên cùng nhóm trong tương lai…'
                  }
                  className="w-full rounded-xl border border-input bg-card p-3 text-base text-foreground outline-none focus:border-primary sm:text-xs"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs">
                    <select
                      value={capRecipientId}
                      onChange={(e) => setCapRecipientId(e.target.value)}
                      className="h-9 rounded-xl border border-input bg-card px-2 text-xs text-foreground"
                    >
                      {members.map((m) => (
                        <option key={m.id} value={m.id}>
                          {locale === 'en' ? `To ${m.name}` : `Gửi ${m.name}`}
                        </option>
                      ))}
                    </select>
                    <select
                      value={capDays}
                      onChange={(e) => setCapDays(Number(e.target.value))}
                      className="h-9 rounded-xl border border-input bg-card px-2 text-xs text-foreground"
                    >
                      <option value={7}>{locale === 'en' ? '7 days' : '7 ngày'}</option>
                      <option value={30}>{locale === 'en' ? '30 days' : '30 ngày'}</option>
                      <option value={90}>{locale === 'en' ? '90 days' : '90 ngày'}</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="btn-soft inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground"
                  >
                    <Lock className="h-3.5 w-3.5" />
                    {locale === 'en' ? 'Seal letter' : 'Niêm phong'}
                  </button>
                </div>
              </form>

              <div className="space-y-2.5">
                {timeCapsules.map((cap) => {
                  const isReady = new Date(cap.unlockAt).getTime() <= Date.now();
                  const opened = Boolean(cap.openedAt);
                  const author = getMemberById(cap.authorId);
                  const recipient = getMemberById(cap.recipientId);
                  return (
                    <div
                      key={cap.id}
                      className="space-y-2 rounded-2xl border border-border bg-background/65 p-3.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                            {opened || isReady ? (
                              <MailOpen className="h-3.5 w-3.5 text-primary" />
                            ) : (
                              <Lock className="h-3.5 w-3.5 text-muted-foreground" />
                            )}
                            {cap.title}
                          </div>
                          <div className="mt-0.5 text-[0.65rem] text-muted-foreground">
                            {author.name} → {recipient.name} ·{' '}
                            {new Date(cap.unlockAt).toLocaleDateString(
                              locale === 'en' ? 'en-US' : 'vi-VN',
                            )}
                          </div>
                        </div>
                        {!opened && (
                          <button
                            type="button"
                            onClick={() => openCapsule(cap.id)}
                            className="btn-soft shrink-0 cursor-pointer rounded-full border border-primary/40 bg-accent px-2.5 py-1 text-[0.65rem] font-semibold text-primary"
                          >
                            {isReady
                              ? locale === 'en'
                                ? 'Open'
                                : 'Mở thư'
                              : locale === 'en'
                                ? 'Preview'
                                : 'Mở thử'}
                          </button>
                        )}
                      </div>
                      {opened ? (
                        <p className="m-0 rounded-xl bg-card p-2.5 text-xs leading-relaxed text-foreground">
                          {cap.body}
                        </p>
                      ) : (
                        <p className="m-0 text-[0.7rem] italic text-muted-foreground">
                          {isReady
                            ? locale === 'en'
                              ? 'Ready to unseal!'
                              : 'Đã tới ngày mở rồi!'
                            : locale === 'en'
                              ? 'Sealed safely for the future.'
                              : 'Đang được niêm phong chờ ngày mở.'}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
