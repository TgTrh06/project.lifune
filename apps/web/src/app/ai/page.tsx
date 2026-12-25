'use client';

import Link from 'next/link';
import { ArrowRight, ShieldCheck, Sparkles, Cpu, Layers } from 'lucide-react';
import { WorkspaceHeader } from '@/components/layout/workspace-header';
import { MartenMeadowCluster, PixelCornerTicks } from '@/components/botanical/pine-grass-accents';
import { MartenMascot } from '@/components/marten/marten-mascot';
import { MotionIcon } from '@/components/ui/motion-icon';
import { useI18n } from '@/providers/i18n-provider';

export default function AiAssistantPage() {
  const { locale, t } = useI18n();
  const isEn = locale === 'en';

  const features = isEn
    ? [
        { icon: Cpu, effect: 'spin' as const, title: 'Multi-Agent Routing', desc: 'Fast Flash triage routes quick logs to specialists and complex plans to Pro Planner.' },
        { icon: ShieldCheck, effect: 'pop' as const, title: 'Tiered Approval', desc: 'Tier 1 runs instantly with 1-click Undo; Tier 2 (deletes, Google Calendar, >= 2M VND) pauses at a Confirm Card.' },
        { icon: Layers, effect: 'tilt' as const, title: 'Provider Abstraction', desc: 'Swap Gemini, OpenAI, or Anthropic via .env using Vercel AI SDK Core with monthly budget hard cap.' },
        { icon: Sparkles, effect: 'tilt' as const, title: 'Opt-in Free/Busy', desc: 'Finds common free slots across members in a shared space while stripping 100% of private event titles.' },
      ]
    : [
        { icon: Cpu, effect: 'spin' as const, title: 'Đa tác tử (Multi-Agent)', desc: 'Router Flash phân luồng nhanh cho ghi chép hằng ngày, Planner Pro xử lý kế hoạch xuyên module.' },
        { icon: ShieldCheck, effect: 'pop' as const, title: 'Phê duyệt phân tầng', desc: 'Tier 1 tự chạy kèm Hoàn tác 1 chạm; Tier 2 (xóa, Google Calendar, >= 2M VND) bật Confirm Card.' },
        { icon: Layers, effect: 'tilt' as const, title: 'Đổi hãng AI linh hoạt', desc: 'Chuyển Gemini / OpenAI / Anthropic qua .env với Vercel AI SDK Core và trần ngân sách tháng.' },
        { icon: Sparkles, effect: 'tilt' as const, title: 'Opt-in Free/Busy', desc: 'Tìm giờ trống chung giữa các thành viên trong khu vực chung mà ẩn 100% tiêu đề lịch riêng tư.' },
      ];

  return (
    <div className="flex flex-1 flex-col">
      <WorkspaceHeader
        icon={<MartenMascot size="xs" pose="idle" className="h-5 w-6" />}
        title="Marten"
        badge={
          <span className="inline-flex items-center gap-1 rounded-md border border-primary/30 bg-primary/10 px-2 py-0.5 font-mono text-[0.6875rem] font-semibold text-primary">
            Phase 3
          </span>
        }
      />

      <div className="flex-1 p-4 sm:p-6">
        <div className="max-w-3xl space-y-4">
          {/* Marten Sanctuary Intro Card */}
          <div className="botanical-mist relative rounded-lg border border-border bg-card p-6 flex flex-col sm:flex-row items-center gap-6">
            <PixelCornerTicks />
            <div className="flex flex-col items-center shrink-0">
              <MartenMascot size="lg" pose="happy" label="Marten AI Assistant" />
              <MartenMeadowCluster className="-mt-3" />
            </div>

            <div className="space-y-2 text-center sm:text-left">
              <div className="inline-flex items-center rounded-md border border-chestnut/30 bg-chestnut/10 px-2 py-0.5 text-[0.6875rem] font-bold uppercase tracking-wider text-chestnut">
                Lifune Assistant · Phase 3
              </div>
              <h2 className="text-xl font-bold tracking-tight">
                {isEn ? 'Meet Marten — your calm AI companion' : 'Xin chào, mình là Marten'}
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {isEn
                  ? 'Marten connects safely to Tasks, Calendar, Habits, Nutrition, and VND Finance through Zod-validated domain services — never touching the database directly.'
                  : 'Marten kết nối an toàn với Công việc, Lịch trình, Thói quen, Dinh dưỡng và Tài chính VND qua các NestJS Domain Services có kiểm tra quyền — tuyệt đối không truy cập DB trực tiếp.'}
              </p>
            </div>
          </div>

          {/* 4 Capability Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {features.map((feat) => (
              <div key={feat.title} className="rounded-lg border border-border bg-card p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <MotionIcon icon={feat.icon} effect={feat.effect} className="text-base text-primary shrink-0" />
                  <span>{feat.title}</span>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">{feat.desc}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <Link
              href="/roadmap"
              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary-hover transition-colors"
            >
              <span>{t.preview.viewRoadmap}</span>
              <MotionIcon icon={ArrowRight} effect="nudge-right" className="text-sm" />
            </Link>
            <Link
              href="/api-docs"
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-background px-4 text-xs font-semibold text-foreground hover:bg-muted/70 transition-colors"
            >
              {t.preview.viewApi}
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex h-9 items-center px-3 text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              {t.preview.backDashboard}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
