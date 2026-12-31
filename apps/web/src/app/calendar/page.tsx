'use client';

import React, { useState } from 'react';
import { CalendarDays, Lock, Send, Users } from 'lucide-react';
import { WorkspaceHeader } from '@/components/layout/workspace-header';
import { FolderTabsCard } from '@/components/ui/sliding-tabs';
import { CharacterAvatar } from '@/components/character/character-avatar';
import { useCompanion } from '@/providers/companion-provider';
import { useI18n } from '@/providers/i18n-provider';

type CalTab = 'week' | 'freebusy';

const WEEK_EVENTS = [
  { day: 'Thứ 2', time: '09:00 – 10:30', title: 'Hoàn thiện báo cáo tuần', type: 'Cá nhân' },
  { day: 'Thứ 3', time: '18:00 – 19:15', title: 'Tập gym buổi chiều', type: 'Sức khỏe' },
  { day: 'Thứ 5', time: '19:30 – 21:00', title: 'Học & đọc sách yên tĩnh', type: 'Học tập' },
  { day: 'Thứ 7', time: '16:00 – 18:00', title: 'Cà phê chiều cùng bạn bè', type: 'Hẹn chung' },
];

const COMMON_SLOTS = [
  { day: 'Thứ 4', slot: '19:30 – 21:30', note: 'Cả hai đều rảnh (đã ẩn chi tiết lịch riêng)' },
  { day: 'Thứ 6', slot: '20:00 – 22:00', note: 'Trống lịch sau giờ tập luyện' },
  { day: 'Chủ nhật', slot: '14:00 – 17:00', note: 'Chiều rảnh đẹp để đi dạo hoặc Focus chung' },
];

export default function CalendarPage() {
  const { locale } = useI18n();
  const { friends, openComposerFor } = useCompanion();
  const [tab, setTab] = useState<CalTab>('week');

  const optInFriends = friends.filter((f) => f.shareFreeBusy);

  return (
    <div className="page-enter flex min-h-full flex-col">
      <WorkspaceHeader
        icon={<CalendarDays className="h-4 w-4" />}
        title={locale === 'en' ? 'Calendar' : 'Lịch trình'}
      />

      <div className="mx-auto w-full max-w-4xl flex-1 px-4 py-5 sm:px-6">
        <FolderTabsCard
          items={[
            { value: 'week', label: locale === 'en' ? 'This week' : 'Lịch tuần', count: WEEK_EVENTS.length, icon: <CalendarDays className="h-3.5 w-3.5" /> },
            { value: 'freebusy', label: locale === 'en' ? 'Free/Busy with Friends' : 'Giờ rảnh với bạn bè', count: COMMON_SLOTS.length, icon: <Users className="h-3.5 w-3.5" /> },
          ]}
          value={tab}
          onChange={setTab}
          cardClassName="p-4 sm:p-5"
        >
          {tab === 'week' ? (
            <div className="space-y-2.5">
              {WEEK_EVENTS.map((ev) => (
                <div
                  key={`${ev.day}-${ev.time}`}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-background/60 px-4 py-3"
                >
                  <div>
                    <div className="text-sm font-semibold text-foreground">{ev.title}</div>
                    <div className="text-xs text-muted-foreground">
                      {ev.day} · {ev.time}
                    </div>
                  </div>
                  <span className="rounded-full bg-accent px-2.5 py-0.5 text-[0.65rem] font-semibold text-primary">
                    {ev.type}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-2 rounded-xl border border-primary/25 bg-accent/60 px-3.5 py-2.5 text-xs text-foreground">
                <Lock className="h-4 w-4 shrink-0 text-primary" />
                <span>
                  {locale === 'en'
                    ? 'Opt-in Free/Busy strips 100% of personal event titles before sharing with friends.'
                    : 'Chế độ Rảnh/Bận (Opt-in) ẩn 100% tiêu đề & ghi chú riêng khi so lịch với bạn bè.'}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {optInFriends.map((f) => (
                  <span
                    key={f.id}
                    className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-2.5 py-1 text-xs font-medium"
                  >
                    <CharacterAvatar config={f.avatar} size={22} showBackdrop />
                    <span>{f.name}</span>
                  </span>
                ))}
              </div>

              <div className="space-y-2.5">
                {COMMON_SLOTS.map((s) => (
                  <div
                    key={s.day}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background/60 px-4 py-3"
                  >
                    <div>
                      <div className="text-sm font-semibold text-foreground">
                        {s.day} · <span className="font-mono text-primary">{s.slot}</span>
                      </div>
                      <div className="text-xs text-muted-foreground">{s.note}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => openComposerFor(optInFriends[0]?.id)}
                      className="btn-soft inline-flex h-8 cursor-pointer items-center gap-1 rounded-full bg-primary px-3 text-xs font-semibold text-primary-foreground"
                    >
                      <Send className="h-3 w-3" />
                      {locale === 'en' ? 'Suggest' : 'Rủ hẹn'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </FolderTabsCard>
      </div>
    </div>
  );
}
