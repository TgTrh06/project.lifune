# Lifune (`project.lifune`)

Nền tảng quản lý cuộc sống cá nhân và gia đình (**< 10 người dùng, non-SaaS, invite-only**) kết hợp **AI Assistant đa tác tử (Multi-Agent)** và tích hợp **Google Calendar / Sheets / Tasks** an toàn.

## Kiến trúc tổng quan

- **Frontend (`apps/web`):** Next.js 15 (App Router) + React 19 + Tailwind CSS v4 (Vibrant Bento UI) + **5 Concept màu (Sáng & Tối)** + **i18n VI/EN**
- **Backend (`apps/api`):** NestJS 11 Modular Monolith (**Fastify adapter**) + `nestjs-zod` + `nestjs-pino` + **Drizzle ORM** + **`pg-boss`** (không cần Redis ở v1)
- **Shared (`packages/shared`):** Zod schemas, domain enums, constants và TypeScript types dùng chung
- **Database & Local Infra:** PostgreSQL 16 + Mailpit (Docker Compose)
- **Tài liệu & Tracking tích hợp ngay trong app:**
  - **`/roadmap`** — Đọc trực tiếp từ [docs/roadmap-progress.json](docs/roadmap-progress.json) (chỉ đọc trên UI, cập nhật qua code mỗi lần commit)
  - **`/api-docs`** — Custom OpenAPI 3.1.0 Explorer siêu nhẹ đọc từ [docs/openapi.json](docs/openapi.json) (**không dùng Swagger UI**), có Live Health Banner & nút Test Live

## Khởi chạy nhanh trên Local

> **Lưu ý Windows PowerShell:** Nếu PowerShell chặn `pnpm.ps1`, dùng `pnpm.cmd`.

```bash
# 1. Cài dependencies
pnpm install

# 2. Khởi động PostgreSQL 16 & Mailpit
docker compose up -d

# 3. Sao chép file biến môi trường (nếu chưa có)
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local

# 4. Build shared package & chạy migration Drizzle
pnpm --filter @lifune/shared build
pnpm db:migrate

# 5. Bật soft git hook nhắc cập nhật roadmap-progress.json khi commit
pnpm hooks:install

# 6. Chạy dev đồng thời API (:4000) & Web (:3000)
pnpm dev
```

Mở trình duyệt:
- **Web App:** http://localhost:3000/dashboard
- **Tiến độ xây dựng:** http://localhost:3000/roadmap
- **API Hệ thống (OpenAPI 3.1):** http://localhost:3000/api-docs
- **API Health Ready:** http://localhost:4000/health/ready
- **Mailpit UI (email local):** http://localhost:8025

## Kiểm tra chất lượng

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm check:progress
```

## Hướng dẫn Deploy Cloud (Vercel + Railway + Cloudflare R2)

### 1. Backend (`apps/api`) trên Railway
1. Tạo Project mới trên Railway → thêm plugin **PostgreSQL 16**.
2. Thêm Service từ GitHub repo `TgTrh06/project.lifune`, đặt Root Directory là `/` (vì `apps/api/Dockerfile` copy workspace `packages/shared`).
3. Railway tự nhận `apps/api/railway.json` (Dockerfile builder + healthcheck `/health/ready`).
4. Thiết lập biến môi trường:
   - `NODE_ENV=production`
   - `PORT=4000`
   - `DATABASE_URL=${{Postgres.DATABASE_PRIVATE_URL}}`
   - `CORS_ORIGINS=https://your-vercel-domain.vercel.app`
   - `PG_BOSS_ENABLED=true`
   - `APP_TIMEZONE=Asia/Ho_Chi_Minh`

### 2. Frontend (`apps/web`) trên Vercel Hobby
1. Import repo vào Vercel, chọn **Root Directory:** `apps/web`.
2. Đặt biến môi trường:
   - `NEXT_PUBLIC_API_URL=https://your-api.up.railway.app`
3. Deploy và kiểm tra lại CORS giữa domain Vercel ↔ Railway (khuyến nghị gắn subdomain chung root, ví dụ `app.yourdomain.com` & `api.yourdomain.com`).

### 3. File Storage trên Cloudflare R2 (dùng từ Phase 4)
1. Tạo private bucket `lifune-files` trên Cloudflare R2.
2. Cấu hình CORS cho phép `GET`/`PUT`/`HEAD` từ domain Vercel.

## Tài liệu tham chiếu

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — Kiến trúc 15 phần & 9 Luật Nghiệp vụ Cốt lõi
- [AGENTS.md](AGENTS.md) — Quy tắc kỹ thuật & bắt buộc đồng bộ tiến độ cho AI coding agent
- [docs/roadmap-progress.json](docs/roadmap-progress.json) — Single Source of Truth cho `/roadmap`
- [docs/openapi.json](docs/openapi.json) — OpenAPI 3.1.0 spec cho `/api-docs`
- [docs/lifune-personal-tracker.xlsx](docs/lifune-personal-tracker.xlsx) — Snapshot Excel ban đầu
