'use client';

import Link from 'next/link';
import { ArrowRight, ShieldCheck, Sparkles, Cpu, Layers, Box } from 'lucide-react';
import { WorkspaceHeader } from '@/components/layout/workspace-header';
import { TuniAvatarBadge } from '@/components/brand/tuni-badge';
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
        icon={<TuniAvatarBadge size="xs" />}
        title="Tuni AI"
        badge={
          <span className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 font-mono text-[0.6875rem] font-semibold text-primary">
            v0.3 · Phase 3
          </span>
        }
      />

      <div className="flex-1 p-4 sm:p-6">
        <div className="max-w-3xl space-y-4">
          <div className="clay-card p-6 flex flex-col sm:flex-row items-center gap-6">
            <img
              src="/sprites/furniture/tuni_robot.webp"
              alt="Tuni Robot"
              className="cozy-bob-a h-24 w-auto object-contain shrink-0"
            />
            <div className="space-y-2 text-center sm:text-left">
              <div className="inline-flex items-center rounded-full border border-chestnut/30 bg-chestnut/10 px-2.5 py-0.5 text-[0.6875rem] font-bold uppercase tracking-wider text-chestnut">
                Mini Retro Robot · Lifune AI
              </div>
              <h2 className="text-xl font-bold tracking-tight">
                {isEn ? 'Meet Tuni — your Cozy 2D room AI buddy' : 'Xin chào, mình là Tuni'}
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {isEn
                  ? 'Tuni lives right inside your Cozy 2D isometric room and connects safely to Tasks, Calendar, Habits, Nutrition, and VND Finance through Zod-validated domain services.'
                  : 'Tuni sống ngay trong căn phòng Cozy 2D của bạn, kết nối an toàn với Công việc, Lịch trình, Thói quen, Dinh dưỡng và Tài chính VND qua các NestJS Domain Services có kiểm tra quyền.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {features.map((feat) => (
              <div key={feat.title} className="clay-card p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary/12 text-primary shrink-0">
                    <MotionIcon icon={feat.icon} effect={feat.effect} className="text-base" />
                  </span>
                  <span>{feat.title}</span>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">{feat.desc}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <Link
              href="/dashboard?panel=ai"
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground hover:bg-primary-hover transition-colors"
            >
              <Box className="h-4 w-4" />
              <span>{t.preview.openInRoom}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/roadmap"
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-border bg-background px-5 text-xs font-semibold text-foreground hover:bg-muted/70 transition-colors"
            >
              {t.preview.viewRoadmap}
            </Link>
            <Link
              href="/api-docs"
              className="inline-flex h-10 items-center rounded-full px-3 text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              {t.preview.viewApi}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
