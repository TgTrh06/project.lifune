'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, MessageSquare, ShieldCheck, Sparkles, Zap } from 'lucide-react';
import { WorkspaceHeader } from '@/components/layout/workspace-header';
import { MartenMascot } from '@/components/marten/marten-mascot';
import { useI18n } from '@/providers/i18n-provider';
import { getSpaceDisplayName, useWorkspace } from '@/providers/workspace-provider';

export default function AiPage() {
  const { locale, t } = useI18n();
  const { activeSpace } = useWorkspace();

  return (
    <div className="flex min-h-full flex-col">
      <WorkspaceHeader
        icon={<MartenMascot size="xs" pose="idle" />}
        title="Marten"
        badge={
          <span className="rounded-full border border-primary/25 bg-accent px-2.5 py-0.5 text-[0.65rem] font-semibold text-primary">
            Phase 3 · Multi-Agent
          </span>
        }
      />

      <div className="mx-auto w-full max-w-4xl flex-1 space-y-5 px-4 py-6 sm:px-6">
        <div className="sky-window-surface relative overflow-hidden rounded-3xl border border-border/80 p-6 shadow-sm">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <div className="char-bob rounded-full border-2 border-white/75 bg-white/60 p-2 shadow-sm">
              <MartenMascot size="lg" pose="waving" />
            </div>
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-2.5 py-0.5 text-[0.68rem] font-semibold text-slate-800">
                <Sparkles className="h-3 w-3 text-emerald-700" />
                {getSpaceDisplayName(activeSpace, locale)}
              </div>
              <h2 className="m-0 text-xl font-bold tracking-tight">
                {locale === 'en' ? 'Meet Marten, your calm AI companion' : 'Gặp Marten — trợ lý AI gọn gàng của Lifune'}
              </h2>
              <p className="m-0 max-w-2xl rounded-2xl border border-black/10 bg-white/82 px-3.5 py-2 text-xs leading-relaxed text-slate-800">
                {t.aiDrawer.desc}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          <div className="dreamy-card space-y-1.5 p-4">
            <Zap className="h-4 w-4 text-primary" />
            <div className="text-xs font-semibold text-foreground">Tier 0 · Read</div>
            <p className="m-0 text-[0.72rem] leading-relaxed text-muted-foreground">
              {locale === 'en'
                ? 'Queries scoped tasks, free/busy blocks, budgets, and nutrition summaries.'
                : 'Đọc dữ liệu đúng quyền Workspace hiện tại, tự ẩn chi tiết lịch riêng.'}
            </p>
          </div>
          <div className="dreamy-card space-y-1.5 p-4">
            <MessageSquare className="h-4 w-4 text-amber-600" />
            <div className="text-xs font-semibold text-foreground">Tier 1 · Auto + Undo</div>
            <p className="m-0 text-[0.72rem] leading-relaxed text-muted-foreground">
              {locale === 'en'
                ? 'Logs meals, habits, and small expenses instantly with a clear Undo button.'
                : 'Ghi nhanh bữa ăn, thói quen và khoản chi nhỏ kèm nút Hoàn tác tức thì.'}
            </p>
          </div>
          <div className="dreamy-card space-y-1.5 p-4">
            <ShieldCheck className="h-4 w-4 text-rose-600" />
            <div className="text-xs font-semibold text-foreground">Tier 2 · Confirm Card</div>
            <p className="m-0 text-[0.72rem] leading-relaxed text-muted-foreground">
              {locale === 'en'
                ? 'Requires explicit confirmation for transactions >= 2,000,000 VND or deletes.'
                : 'Bắt buộc thẻ xác nhận cho giao dịch >= 2.000.000 ₫ hoặc thao tác xóa.'}
            </p>
          </div>
        </div>

        <div className="dreamy-card space-y-2.5 p-5">
          <div className="text-xs font-semibold text-foreground">{t.aiDrawer.samplesLabel}</div>
          <div className="grid gap-2">
            {t.aiDrawer.samples.map((s) => (
              <div
                key={s}
                className="rounded-xl border border-border bg-background/70 px-3.5 py-2.5 text-xs text-foreground"
              >
                “{s}”
              </div>
            ))}
          </div>
          <div className="pt-2">
            <Link
              href="/dashboard"
              className="btn-soft inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-background px-4 text-xs font-medium text-foreground hover:border-primary/40"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {t.preview.backDashboard}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
