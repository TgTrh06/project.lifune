import { ModulePreviewPage } from '@/components/layout/module-preview';

export default function TasksPage() {
  return (
    <ModulePreviewPage
      moduleKey="tasks"
      titleVi="Công việc & Dự án"
      titleEn="Tasks & Projects"
      phase="Phase 2"
      descriptionVi="Quản lý danh sách công việc hằng ngày, độ ưu tiên, dự án và thao tác Time-block trực tiếp lên lịch mà không tạo dữ liệu trùng lặp."
      descriptionEn="Manage daily tasks, priorities, projects, and explicit calendar time-blocking without duplicating records."
      highlightsVi={[
        'List view & bộ lọc Hôm nay / Quá hạn (Phase 2)',
        'Task dueDate hiện overlay trên Calendar (Rule #7)',
        'Kanban Board, Subtasks & Checklist (Phase 4)',
        'Soft Delete khôi phục trong 30 ngày (Rule #9)',
      ]}
      highlightsEn={[
        'List view & Today / Overdue filters (Phase 2)',
        'Task dueDate overlays on Calendar (Rule #7)',
        'Kanban Board, Subtasks & Checklists (Phase 4)',
        '30-day Soft Delete recovery (Rule #9)',
      ]}
    />
  );
}
