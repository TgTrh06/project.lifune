import { ModulePreviewPage } from '@/components/layout/module-preview';

export default function CalendarPage() {
  return (
    <ModulePreviewPage
      moduleKey="calendar"
      titleVi="Lịch trình & Google Calendar"
      titleEn="Calendar & Google Sync"
      phase="Phase 2 · Phase 3"
      descriptionVi="Quản lý lịch cá nhân và lịch chung kết hợp cơ chế Opt-in Free/Busy ẩn 100% chi tiết riêng tư khi AI tìm thời gian trống giữa các thành viên trong khu vực chung."
      descriptionEn="Manage personal & shared calendars with Opt-in Free/Busy privacy that strips 100% of personal event details."
      highlightsVi={[
        'Lịch Tuần / Tháng & Agenda Mobile (Phase 2)',
        'Free/Busy Engine thuần TypeScript (Phase 2)',
        'Google Calendar pull syncToken + push-on-create (Phase 3)',
        'Two-way Webhook Sync (Phase 4)',
      ]}
      highlightsEn={[
        'Week / Month & Mobile Agenda views (Phase 2)',
        'Deterministic Free/Busy Engine (Phase 2)',
        'Google Calendar pull syncToken + push-on-create (Phase 3)',
        'Two-way Webhook Sync (Phase 4)',
      ]}
    />
  );
}
