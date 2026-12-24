import { ModulePreviewPage } from '@/components/layout/module-preview';

export default function NutritionPage() {
  return (
    <ModulePreviewPage
      moduleKey="nutrition"
      titleVi="Dinh dưỡng cá nhân"
      titleEn="Personal Nutrition"
      phase="Phase 2"
      descriptionVi="Chỉ khả dụng ở Personal Workspace (riêng tư 100%). Mục tiêu khởi tạo: 2,500 kcal · 180g Protein · 70g Fat · 288g Carbs."
      descriptionEn="Personal Workspace only (100% private). Default target: 2,500 kcal · 180g Protein · 70g Fat · 288g Carbs."
      highlightsVi={[
        'Thực phẩm theo 100g hoặc khẩu phần (Rule #5)',
        'Snapshot cứng Calo/Macros vào lịch sử bữa ăn',
        'Chặn tuyệt đối trong Shared Workspace (Rule #6)',
        'AI ước lượng món ăn mới kèm nhãn rõ ràng (Rule #8)',
      ]}
      highlightsEn={[
        'Foods measured per 100g or serving (Rule #5)',
        'Hard snapshot of calories/macros per logged meal',
        'Strictly Personal Workspace only (Rule #6)',
        'AI macro estimation clearly labeled (Rule #8)',
      ]}
    />
  );
}
