import { ModulePreviewPage } from '@/components/layout/module-preview';

export default function FinancePage() {
  return (
    <ModulePreviewPage
      moduleKey="finance"
      titleVi="Tài chính & Ngân sách (VND)"
      titleEn="Finance & Budgets (VND)"
      phase="Phase 2"
      descriptionVi="Lưu trữ tiền tệ bằng số nguyên BIGINT VND tuyệt đối chính xác. Phân tách INCOME, EXPENSE và TRANSFER để không đội tổng Thu/Chi."
      descriptionEn="Stores currency as exact integer BIGINT VND. Splits INCOME, EXPENSE, and TRANSFER so internal transfers never inflate totals."
      highlightsVi={[
        'TRANSFER không tính vào Thu/Chi & Ngân sách (Rule #1)',
        'Chu kỳ ngân sách cố định tháng dương lịch (Rule #2)',
        'Cảnh báo vượt ngưỡng ngân sách tức thì',
        'Chi phí chung & Giao dịch định kỳ (Phase 4)',
      ]}
      highlightsEn={[
        'TRANSFER excluded from Income/Expense/Budgets (Rule #1)',
        'Strict calendar-month budget cycle (Rule #2)',
        'Instant budget threshold alerts',
        'Shared split & recurring transactions (Phase 4)',
      ]}
    />
  );
}
