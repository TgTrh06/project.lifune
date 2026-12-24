import { ModulePreviewPage } from '@/components/layout/module-preview';

export default function HabitsPage() {
  return (
    <ModulePreviewPage
      moduleKey="habits"
      titleVi="Thói quen & Streak"
      titleEn="Habits & Streaks"
      phase="Phase 2"
      descriptionVi="Theo dõi 6–10 thói quen cốt lõi 1 chạm. Hỗ trợ cả DAILY và WEEKLY_TARGET / ngày cố định (Gym T2/T4/T6) kèm tick bù hôm qua."
      descriptionEn="One-tap tracking for 6–10 core habits supporting DAILY and WEEKLY_TARGET schedules with yesterday backfill."
      highlightsVi={[
        'Ngày nghỉ không làm gãy Streak (Rule #3)',
        'Mỗi thành viên tự tick phần mình ở Shared (Rule #4)',
        'Múi giờ chuẩn Asia/Ho_Chi_Minh',
        'Biểu đồ Heatmap cả năm (Phase 4)',
      ]}
      highlightsEn={[
        'Rest days never break streaks (Rule #3)',
        'Per-member ticks in Shared Workspaces (Rule #4)',
        'Timezone-accurate Asia/Ho_Chi_Minh',
        'Yearly contribution heatmap (Phase 4)',
      ]}
    />
  );
}
