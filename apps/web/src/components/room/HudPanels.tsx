'use client';

import React, { useState } from 'react';
import {
  X,
  Plus,
  Check,
  Trash2,
  Coins,
  Send,
  ShieldCheck,
  CalendarDays,
  StickyNote,
  Sparkles,
} from 'lucide-react';
import type {
  ChibiAccessory,
  ChibiHairStyle,
  RoomModuleId,
  RoomReminderKind,
  TransactionType,
} from '@lifune/shared';
import { TuniAvatarBadge } from '@/components/brand/tuni-badge';
import { getCatalogItem } from '@/components/room/catalog';
import { MotionIcon } from '@/components/ui/motion-icon';
import { sfx } from '@/lib/sfx';
import { useI18n } from '@/providers/i18n-provider';
import { useRoom } from '@/providers/room-provider';
import { cn } from '@/lib/utils';

export type ActiveHudPanel = RoomModuleId | 'chibi' | null;

const DAYS_SHORT = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'] as const;
const NOTE_COLORS = ['#ffe082', '#ffab91', '#a5d8ff', '#b2f2bb', '#e5dbff'] as const;
const AVATAR_COLORS = ['#6b7fd7', '#f28c74', '#4ecdc4', '#ffd166', '#9b89c9', '#51cf66', '#3b2e35', '#2d3748'] as const;

export function HudPanels({
  panel,
  onClose,
}: {
  panel: ActiveHudPanel;
  onClose: () => void;
}) {
  const { t } = useI18n();
  if (!panel) return null;

  const title = t.room.moduleTitles[panel];

  return (
    <div
      className="hud-panel-bottom lg:hud-panel-right pointer-events-auto absolute inset-x-0 bottom-0 z-30 flex max-h-[68dvh] flex-col rounded-t-3xl border-t border-border bg-popover/97 shadow-2xl lg:inset-x-auto lg:inset-y-3 lg:right-3 lg:max-h-none lg:w-[22rem] lg:rounded-3xl lg:border"
      role="dialog"
      aria-label={title}
    >
      <div className="flex justify-center pt-2 lg:hidden" aria-hidden="true">
        <span className="h-1 w-10 rounded-full bg-border" />
      </div>

      <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
        <div className="flex items-center gap-2 min-w-0">
          {panel === 'ai' && <TuniAvatarBadge size="xs" />}
          <h2 className="truncate text-sm font-bold text-foreground">{title}</h2>
        </div>
        <button
          type="button"
          onClick={() => {
            sfx.pop();
            onClose();
          }}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
          aria-label="Close"
        >
          <MotionIcon icon={X} effect="spin" className="text-sm" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {panel === 'tasks' && <TasksHud />}
        {panel === 'finance' && <FinanceHud />}
        {panel === 'habits' && <HabitsHud />}
        {panel === 'nutrition' && <NutritionHud />}
        {panel === 'calendar' && <CalendarHud />}
        {panel === 'reminders' && <RemindersHud />}
        {panel === 'ai' && <TuniAiHud />}
        {panel === 'chibi' && <ChibiHud />}
      </div>
    </div>
  );
}

function TasksHud() {
  const { room, addTask, toggleTask, deleteTask } = useRoom();
  const [title, setTitle] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addTask(title);
    sfx.pop();
    setTitle('');
  };

  return (
    <div className="space-y-3">
      <form onSubmit={handleAdd} className="flex gap-1.5">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Thêm việc mới (+10 xu khi xong)…"
          className="h-9 flex-1 rounded-full border border-input bg-background px-3.5 text-base sm:text-xs outline-none focus:border-ring"
        />
        <button
          type="submit"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground cursor-pointer hover:bg-primary-hover"
          aria-label="Add task"
        >
          <Plus className="h-4 w-4" />
        </button>
      </form>

      <div className="space-y-1.5">
        {room.tasks.map((task) => (
          <div
            key={task.id}
            className={cn(
              'flex items-center gap-2 rounded-2xl border px-3 py-2 text-xs transition-colors',
              task.done ? 'border-border bg-muted/50 text-muted-foreground' : 'border-border bg-card',
            )}
          >
            <button
              type="button"
              onClick={() => {
                const rewarded = toggleTask(task.id);
                if (rewarded) sfx.coinChime();
                else sfx.tick();
              }}
              className={cn(
                'inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border cursor-pointer',
                task.done
                  ? 'border-emerald-500 bg-emerald-500 text-white'
                  : 'border-border bg-background',
              )}
              aria-label="Toggle task"
            >
              {task.done && <Check className="h-3 w-3" />}
            </button>
            <div className="min-w-0 flex-1">
              <div className={cn('font-medium leading-snug', task.done && 'line-through')}>
                {task.title}
              </div>
              {task.dueLabel && (
                <div className="text-[0.6875rem] text-muted-foreground">{task.dueLabel}</div>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                sfx.pop();
                deleteTask(task.id);
              }}
              className="text-muted-foreground hover:text-destructive cursor-pointer p-1"
              aria-label="Delete"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function HabitsHud() {
  const { room, addHabit, toggleHabitDay } = useRoom();
  const [title, setTitle] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addHabit(title);
    sfx.pop();
    setTitle('');
  };

  return (
    <div className="space-y-3">
      <form onSubmit={handleAdd} className="flex gap-1.5">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Thêm thói quen (+15 xu/tick)…"
          className="h-9 flex-1 rounded-full border border-input bg-background px-3.5 text-base sm:text-xs outline-none focus:border-ring"
        />
        <button
          type="submit"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground cursor-pointer"
        >
          <Plus className="h-4 w-4" />
        </button>
      </form>

      <div className="space-y-2.5">
        {room.habits.map((h) => (
          <div key={h.id} className="rounded-2xl border border-border bg-card p-3 space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs font-semibold">
              <span>{h.title}</span>
              <span className="inline-flex items-center gap-0.5 font-mono text-[0.6875rem] text-amber-500">
                <Coins className="h-3 w-3" />
                {h.days.filter(Boolean).length}/7
              </span>
            </div>
            <div className="grid grid-cols-7 gap-1">
              {DAYS_SHORT.map((d, i) => {
                const on = h.days[i];
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => {
                      const rewarded = toggleHabitDay(h.id, i);
                      if (rewarded) sfx.coinChime();
                      else sfx.tick();
                    }}
                    className={cn(
                      'h-8 rounded-full font-mono text-[0.6875rem] font-bold transition-colors cursor-pointer',
                      on
                        ? 'bg-primary text-primary-foreground'
                        : 'border border-border bg-muted/50 text-muted-foreground hover:border-primary/50',
                    )}
                  >
                    {d}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function FinanceHud() {
  const { room, addFinanceEntry } = useRoom();
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<TransactionType>('EXPENSE');

  const income = room.finance.filter((f) => f.type === 'INCOME').reduce((s, f) => s + f.amountVnd, 0);
  const expense = room.finance.filter((f) => f.type === 'EXPENSE').reduce((s, f) => s + f.amountVnd, 0);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!title.trim() || !num) return;
    addFinanceEntry(title, num, type);
    sfx.coinChime();
    setTitle('');
    setAmount('');
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-2xl border border-border bg-card p-2.5">
          <div className="text-[0.6875rem] text-muted-foreground">Thu nhập</div>
          <div className="font-mono text-sm font-bold text-emerald-500">
            +{income.toLocaleString('en-US')} ₫
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-2.5">
          <div className="text-[0.6875rem] text-muted-foreground">Chi tiêu (≠ Transfer)</div>
          <div className="font-mono text-sm font-bold text-rose-500">
            -{expense.toLocaleString('en-US')} ₫
          </div>
        </div>
      </div>

      <form onSubmit={handleAdd} className="space-y-2 rounded-2xl border border-border bg-card p-3">
        <div className="grid grid-cols-3 gap-1">
          {(['EXPENSE', 'INCOME', 'TRANSFER'] as const).map((tp) => (
            <button
              key={tp}
              type="button"
              onClick={() => setType(tp)}
              className={cn(
                'h-7 rounded-full text-[0.6875rem] font-semibold cursor-pointer',
                type === tp ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground',
              )}
            >
              {tp}
            </button>
          ))}
        </div>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Nội dung giao dịch…"
          className="h-9 w-full rounded-full border border-input bg-background px-3 text-base sm:text-xs outline-none"
        />
        <div className="flex gap-1.5">
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Số tiền VND"
            className="h-9 flex-1 rounded-full border border-input bg-background px-3 text-base sm:text-xs outline-none font-mono"
          />
          <button
            type="submit"
            className="inline-flex h-9 items-center rounded-full bg-primary px-3.5 text-xs font-semibold text-primary-foreground cursor-pointer"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </form>

      <div className="space-y-1.5">
        {room.finance.map((f) => (
          <div key={f.id} className="flex items-center justify-between gap-2 rounded-xl border border-border bg-card px-3 py-2 text-xs">
            <div className="min-w-0">
              <div className="font-medium truncate">{f.title}</div>
              <div className="text-[0.6875rem] text-muted-foreground">
                {f.type} · {f.dateLabel}
              </div>
            </div>
            <span
              className={cn(
                'font-mono font-bold shrink-0',
                f.type === 'INCOME'
                  ? 'text-emerald-500'
                  : f.type === 'EXPENSE'
                    ? 'text-rose-500'
                    : 'text-sky-500',
              )}
            >
              {f.amountVnd.toLocaleString('en-US')} ₫
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function NutritionHud() {
  const { room, isPersonal, addMealItem } = useRoom();
  const [name, setName] = useState('');
  const [kcal, setKcal] = useState('450');
  const [protein, setProtein] = useState('40');

  if (!isPersonal) {
    return (
      <div className="rounded-2xl border border-amber-500/35 bg-amber-500/10 p-3 text-xs text-foreground">
        Nutrition &amp; Body Tracking chỉ khả dụng trong Phòng Cá nhân (Business Rule #6).
      </div>
    );
  }

  const totalKcal = room.meals.reduce((s, m) => s + m.calories, 0);
  const totalP = room.meals.reduce((s, m) => s + m.protein, 0);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addMealItem(name, Number(kcal) || 0, Number(protein) || 0, 35, 10);
    sfx.tick();
    setName('');
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-2xl border border-border bg-card p-2.5">
          <div className="text-[0.6875rem] text-muted-foreground">Calories / 2,500</div>
          <div className="font-mono text-sm font-bold text-primary">{totalKcal} kcal</div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-2.5">
          <div className="text-[0.6875rem] text-muted-foreground">Protein / 180g</div>
          <div className="font-mono text-sm font-bold text-primary">{totalP} g</div>
        </div>
      </div>

      <form onSubmit={handleAdd} className="space-y-2 rounded-2xl border border-border bg-card p-3">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Tên món (vd: 200g ức gà)…"
          className="h-9 w-full rounded-full border border-input bg-background px-3 text-base sm:text-xs outline-none"
        />
        <div className="flex gap-1.5">
          <input
            type="number"
            value={kcal}
            onChange={(e) => setKcal(e.target.value)}
            placeholder="kcal"
            className="h-9 w-24 rounded-full border border-input bg-background px-3 text-xs font-mono"
          />
          <input
            type="number"
            value={protein}
            onChange={(e) => setProtein(e.target.value)}
            placeholder="P (g)"
            className="h-9 w-20 rounded-full border border-input bg-background px-3 text-xs font-mono"
          />
          <button
            type="submit"
            className="inline-flex h-9 flex-1 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground cursor-pointer"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </form>

      <div className="space-y-1.5">
        {room.meals.map((m) => (
          <div key={m.id} className="flex items-center justify-between gap-2 rounded-xl border border-border bg-card px-3 py-2 text-xs">
            <span className="font-medium truncate">{m.name}</span>
            <span className="font-mono text-[0.6875rem] text-muted-foreground shrink-0">
              {m.calories} kcal · {m.protein}P
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function CalendarHud() {
  const { room, addEventItem } = useRoom();
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('19:00');
  const [day, setDay] = useState('T7');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addEventItem(title, time, day, true);
    sfx.pop();
    setTitle('');
  };

  return (
    <div className="space-y-3">
      <form onSubmit={handleAdd} className="space-y-2 rounded-2xl border border-border bg-card p-3">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Thêm lịch hẹn…"
          className="h-9 w-full rounded-full border border-input bg-background px-3 text-base sm:text-xs outline-none"
        />
        <div className="flex gap-1.5">
          <input value={day} onChange={(e) => setDay(e.target.value)} className="h-9 w-20 rounded-full border border-input bg-background px-3 text-xs" />
          <input value={time} onChange={(e) => setTime(e.target.value)} className="h-9 flex-1 rounded-full border border-input bg-background px-3 text-xs font-mono" />
          <button type="submit" className="inline-flex h-9 items-center rounded-full bg-primary px-3 text-primary-foreground cursor-pointer">
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </form>

      <div className="space-y-1.5">
        {room.events.map((ev) => (
          <div key={ev.id} className="flex items-start gap-2.5 rounded-2xl border border-border bg-card p-3 text-xs">
            <CalendarDays className="h-4 w-4 text-primary shrink-0 mt-0.5" />
            <div className="min-w-0 flex-1">
              <div className="font-semibold">{ev.title}</div>
              <div className="text-[0.6875rem] text-muted-foreground font-mono">
                {ev.dayLabel} · {ev.timeLabel}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function RemindersHud() {
  const { locale, t } = useI18n();
  const { room, addReminder, toggleReminder, deleteReminder } = useRoom();
  const [kind, setKind] = useState<RoomReminderKind>('wall-note');
  const [text, setText] = useState('');
  const [color, setColor] = useState<string>(NOTE_COLORS[0]);
  const [targetId, setTargetId] = useState<string>(room.furniture[0]?.instanceId ?? '');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    addReminder({
      kind,
      text: text.trim(),
      color,
      authorId: room.chibis[0]?.id ?? 'me',
      authorName: room.chibis[0]?.name ?? 'Bạn',
      ...(kind === 'wall-note'
        ? { wall: 'left', wallU: 1.8 + Math.random() * 4.5, wallV: 1.9 + Math.random() * 0.9 }
        : kind === 'object-bubble'
          ? { targetInstanceId: targetId || room.furniture[0]?.instanceId }
          : { targetChibiId: room.chibis[0]?.id }),
    });
    sfx.place();
    setText('');
  };

  return (
    <div className="space-y-3">
      <form onSubmit={handleAdd} className="space-y-2 rounded-2xl border border-border bg-card p-3">
        <div className="grid grid-cols-3 gap-1">
          {(['wall-note', 'object-bubble', 'chibi-status'] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setKind(k)}
              className={cn(
                'rounded-full px-1.5 py-1.5 text-[0.65rem] font-semibold cursor-pointer truncate',
                kind === k ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground',
              )}
            >
              {t.room.reminderKinds[k]}
            </button>
          ))}
        </div>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Nhập nội dung lời nhắc 3D…"
          className="h-9 w-full rounded-full border border-input bg-background px-3 text-base sm:text-xs outline-none"
        />
        {kind === 'object-bubble' && (
          <select
            value={targetId}
            onChange={(e) => setTargetId(e.target.value)}
            className="h-9 w-full rounded-full border border-input bg-background px-3 text-xs outline-none"
          >
            {room.furniture.map((f) => {
              const cat = getCatalogItem(f.catalogId);
              return (
                <option key={f.instanceId} value={f.instanceId}>
                  {cat ? (locale === 'en' ? cat.nameEn : cat.nameVi) : f.catalogId}
                </option>
              );
            })}
          </select>
        )}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {NOTE_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={cn(
                  'h-6 w-6 rounded-full border cursor-pointer',
                  color === c ? 'border-foreground scale-110' : 'border-black/15',
                )}
                style={{ backgroundColor: c }}
                aria-label={c}
              />
            ))}
          </div>
          <button
            type="submit"
            className="inline-flex h-8 items-center gap-1 rounded-full bg-primary px-3 text-xs font-semibold text-primary-foreground cursor-pointer"
          >
            <StickyNote className="h-3.5 w-3.5" />
            Ghim
          </button>
        </div>
      </form>

      <div className="space-y-1.5">
        {room.reminders.map((rem) => (
          <div key={rem.id} className="flex items-start gap-2 rounded-2xl border border-border bg-card p-2.5 text-xs">
            <span className="mt-1 h-3 w-3 shrink-0 rounded-full border border-black/15" style={{ backgroundColor: rem.color }} />
            <div className="min-w-0 flex-1">
              <button
                type="button"
                onClick={() => {
                  sfx.tick();
                  toggleReminder(rem.id);
                }}
                className={cn('text-left font-medium cursor-pointer', rem.completed && 'line-through text-muted-foreground')}
              >
                {rem.text}
              </button>
              <div className="text-[0.6875rem] text-muted-foreground">
                {t.room.reminderKinds[rem.kind]} · {rem.authorName}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                sfx.pop();
                deleteReminder(rem.id);
              }}
              className="text-muted-foreground hover:text-destructive cursor-pointer p-1"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function TuniAiHud() {
  const { room, addTask, addReminder } = useRoom();
  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState<{ role: 'tuni' | 'user'; text: string }[]>([
    {
      role: 'tuni',
      text: `Chào ${room.chibis[0]?.name ?? 'bạn'}! Mình là Tuni. Bạn có ${room.wallet.coins} Tune Coins và ${room.tasks.filter((t) => !t.done).length} việc chưa xong. Thử nhắn "Tạo task …" hoặc "Ghim nhắc …" nhé!`,
    },
  ]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = prompt.trim();
    if (!clean) return;
    sfx.pop();
    const lower = clean.toLowerCase();
    let reply = 'Mình đã ghi nhận! Ở Phase 3 mình sẽ nối trực tiếp Gemini / OpenAI / Anthropic với Tiered Approval.';
    if (lower.startsWith('tạo task') || lower.startsWith('add task')) {
      const taskText = clean.replace(/^(tạo task|add task)\s*:?\s*/i, '').trim() || clean;
      addTask(taskText, 'Hôm nay', 'medium');
      reply = `Đã tạo task "${taskText}" ngay trên bàn PC! Hoàn thành để nhận +10 Tune Coins nhé.`;
    } else if (lower.startsWith('ghim') || lower.startsWith('nhắc')) {
      addReminder({
        kind: 'wall-note',
        text: clean,
        color: '#ffe082',
        authorId: 'tuni',
        authorName: 'Tuni AI',
        wall: 'left',
        wallU: 3.2,
        wallV: 2.35,
      });
      reply = 'Đã ghim 1 giấy note phát sáng lên tường phòng 3D cho bạn rồi!';
    }
    setMessages((prev) => [...prev, { role: 'user', text: clean }, { role: 'tuni', text: reply }]);
    setPrompt('');
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-2xl border border-primary/25 bg-primary/10 px-3 py-2 text-[0.6875rem] flex items-center gap-1.5">
        <ShieldCheck className="h-3.5 w-3.5 text-primary shrink-0" />
        <span>Preview local — Phase 3 nối AI Orchestrator &amp; Tier 2 Confirm Card.</span>
      </div>

      <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
        {messages.map((m, i) => (
          <div
            key={i}
            className={cn(
              'rounded-2xl px-3 py-2 text-xs leading-relaxed',
              m.role === 'user'
                ? 'ml-6 bg-primary text-primary-foreground'
                : 'mr-6 border border-border bg-card text-foreground',
            )}
          >
            {m.role === 'tuni' && (
              <span className="inline-flex items-center gap-1 font-bold text-primary mr-1">
                <Sparkles className="h-3 w-3" />
                Tuni:
              </span>
            )}
            {m.text}
          </div>
        ))}
      </div>

      <form onSubmit={handleSend} className="flex gap-1.5">
        <input
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder='Thử "Tạo task đọc sách"…'
          className="h-9 flex-1 rounded-full border border-input bg-background px-3.5 text-base sm:text-xs outline-none"
        />
        <button
          type="submit"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground cursor-pointer"
          aria-label="Send"
        >
          <Send className="h-3.5 w-3.5" />
        </button>
      </form>
    </div>
  );
}

function ChibiHud() {
  const { room, updatePrimaryChibi } = useRoom();
  const me = room.chibis[0];
  if (!me) return null;

  const hairStyles: readonly ChibiHairStyle[] = ['bob', 'spiky', 'bun', 'cap'];
  const accessories: readonly ChibiAccessory[] = ['none', 'headphones', 'beanie', 'bow'];

  return (
    <div className="space-y-3 text-xs">
      <div className="space-y-1">
        <label className="text-[0.6875rem] font-semibold uppercase tracking-wider text-muted-foreground">
          Tên hiển thị
        </label>
        <input
          value={me.name}
          onChange={(e) => updatePrimaryChibi({ name: e.target.value.slice(0, 20) })}
          className="h-9 w-full rounded-full border border-input bg-background px-3 text-base sm:text-xs outline-none"
        />
      </div>

      <div className="space-y-1">
        <label className="text-[0.6875rem] font-semibold uppercase tracking-wider text-muted-foreground">
          Status trên đầu Chibi
        </label>
        <input
          value={me.statusText ?? ''}
          onChange={(e) => updatePrimaryChibi({ statusText: e.target.value.slice(0, 48) })}
          placeholder="vd: Đang focus 25p…"
          className="h-9 w-full rounded-full border border-input bg-background px-3 text-base sm:text-xs outline-none"
        />
      </div>

      <div className="space-y-1.5">
        <div className="text-[0.6875rem] font-semibold uppercase tracking-wider text-muted-foreground">
          Kiểu tóc
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {hairStyles.map((hs) => (
            <button
              key={hs}
              type="button"
              onClick={() => {
                sfx.pop();
                updatePrimaryChibi({ hairStyle: hs });
              }}
              className={cn(
                'h-8 rounded-full border text-xs font-semibold capitalize cursor-pointer',
                me.hairStyle === hs ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card',
              )}
            >
              {hs}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="text-[0.6875rem] font-semibold uppercase tracking-wider text-muted-foreground">
          Phụ kiện
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {accessories.map((acc) => (
            <button
              key={acc}
              type="button"
              onClick={() => {
                sfx.pop();
                updatePrimaryChibi({ accessory: acc });
              }}
              className={cn(
                'h-8 rounded-full border text-xs font-semibold capitalize cursor-pointer',
                me.accessory === acc ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card',
              )}
            >
              {acc}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="text-[0.6875rem] font-semibold uppercase tracking-wider text-muted-foreground">
          Màu áo
        </div>
        <div className="flex flex-wrap gap-2">
          {AVATAR_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                sfx.tick();
                updatePrimaryChibi({ shirtColor: c });
              }}
              className={cn(
                'h-7 w-7 rounded-full border cursor-pointer',
                me.shirtColor === c ? 'border-foreground scale-110' : 'border-black/15',
              )}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="text-[0.6875rem] font-semibold uppercase tracking-wider text-muted-foreground">
          Màu tóc
        </div>
        <div className="flex flex-wrap gap-2">
          {AVATAR_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                sfx.tick();
                updatePrimaryChibi({ hairColor: c });
              }}
              className={cn(
                'h-7 w-7 rounded-full border cursor-pointer',
                me.hairColor === c ? 'border-foreground scale-110' : 'border-black/15',
              )}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
