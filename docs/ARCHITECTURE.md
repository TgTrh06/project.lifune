# LIFUNE — TECHNICAL ARCHITECTURE & INDEPENDENT CRITIQUE BLUEPRINT

> **Dự án:** Personal Life Management Platform (**Lifune** / `project.lifune`)  
> **Đối tượng sử dụng:** Cá nhân + nhiều Khu vực chung (Gia đình, Nhóm bạn, Dự án nhóm — < 10 người dùng, **không mở SaaS công khai**)  
> **Mô hình phát triển:** Solo Developer + AI Coding Agent (Greenfield 100%, bỏ qua starter zip cũ)  
> **Ngân sách vận hành mục tiêu:** \$15–\$40/tháng (Hạ tầng + AI API)  
> **Trạng thái tài liệu:** Đã chốt toàn bộ quyết định kiến trúc cốt lõi — sẵn sàng làm tài liệu nguồn duy nhất (Single Source of Truth) cho Coding Agent triển khai từng module.

---

## 1. Executive Summary

Lifune là nền tảng quản lý cuộc sống cá nhân và gia đình tập trung vào 8 trụ cột nghiệp vụ (Tasks & Projects, Calendar, Habits, Nutrition, Body Tracking, Finance, Notes & Files, Analytics) kết hợp **Personal AI Assistant đa tác tử (Multi-Agent)** có khả năng đọc ngữ cảnh xuyên module và thực thi tác vụ thực tế an toàn.

Qua phân tích phản biện độc lập trên bối cảnh thực tế (**solo developer + AI coding agent, phục vụ < 10 người trong gia đình, không thương mại hóa SaaS, ngân sách \$15–\$40/tháng, muốn có bản dùng hằng ngày trong 4–8 tuần và tách sẵn backend cho Mobile App tương lai**), bản thiết kế đề xuất **giữ lại kiến trúc tách biệt Next.js + NestJS Modular Monolith**, nhưng **cắt bỏ toàn bộ phần overengineering** của đề xuất ban đầu:

1. **Loại bỏ Redis + BullMQ + Worker service riêng ở v1:** Thay bằng **`pg-boss`** (durable job queue chạy trực tiếp trên PostgreSQL) + `@nestjs/schedule` trong cùng process NestJS → giảm 1 managed database, 1 container và độ phức tạp vận hành.
2. **Thay Prisma bằng Drizzle ORM:** Gần SQL hơn, nhẹ hơn, hiệu năng cao hơn cho các truy vấn tổng hợp (Finance, Nutrition, Cross-module Analytics) và kiểm soát tốt transaction/index trên PostgreSQL.
3. **Chốt Invite-only Self-hosted Auth trong NestJS:** Không cần trả phí hoặc phụ thuộc Clerk/Auth0; dùng JWT Access Token + Refresh Token rotation (DB-backed, HttpOnly cookie cho Web / Secure Storage cho Mobile) + Google Sign-In.
4. **Giải quyết triệt để rào cản Google OAuth CASA:** Chỉ tích hợp **Google Sign-In + Google Calendar + Google Sheets/Tasks**, loại bỏ/hoãn vô thời hạn Gmail & Drive để tránh quy trình kiểm duyệt bảo mật CASA Tier 2 tốn kém.
5. **Cơ chế quyền riêng tư Opt-in Free/Busy:** Giải quyết mâu thuẫn giữa "dữ liệu cá nhân tuyệt đối riêng tư" và bài toán AI tìm giờ trống chung giữa 2 người trong Shared Workspace.
6. **AI Multi-Agent + Tiered Approval:** Tách rõ Router/Triage (model nhanh, rẻ) và Specialist/Planner (model suy luận mạnh), đi kèm phê duyệt phân tầng (ghi nhẹ tự chạy + Undo; xóa/Calendar/tài chính lớn bắt buộc thẻ Xác nhận).

---

## 2. Những điểm hợp lý trong kiến trúc hiện tại

| Hạng mục | Đánh giá tích cực |
|---|---|
| **Modular Monolith thay vì Microservices** | Quyết định đúng đắn nhất trong brief. Một process backend duy nhất giúp quản lý database transaction xuyên module (ví dụ: AI vừa tạo task vừa ghi log audit), debug dễ dàng và deploy gọn nhẹ cho solo dev. |
| **Tách riêng Backend NestJS + Frontend Next.js** | Rất hợp lý khi có định hướng xây Mobile App (React Native/Flutter) về sau và tận dụng cấu trúc DI/Guard/Interceptor chuẩn hóa của NestJS mà AI coding agent sinh code cực kỳ nhất quán. |
| **PostgreSQL làm Primary Database** | Dữ liệu của Lifune mang tính quan hệ rất mạnh (Workspace → Member → Task/Transaction/Meal/CalendarEvent). PostgreSQL đáp ứng tốt cả OLTP, JSONB cho AI tool payloads, lẫn `pg-boss` và `pgvector` sau này. |
| **Nguyên tắc bảo mật cho AI Assistant** | Yêu cầu AI không truy cập DB trực tiếp, mọi thao tác đều đi qua tool validation, RBAC backend và Audit Log là tư duy Application Security rất chuẩn. |
| **Phân tách Personal Workspace & Shared Workspace** | Mô hình thống nhất mọi dữ liệu dưới `workspaceId` (kể cả không gian cá nhân cũng là 1 Workspace loại `PERSONAL`) giúp logic phân quyền nhất quán, không phải viết 2 nhánh code tách biệt. |

---

## 3. Những điểm sai, yếu hoặc cần thay đổi (Phản biện độc lập)

### 3.1. Overengineering hạ tầng cho quy mô < 10 người
- **Vấn đề:** Đề xuất ban đầu chạy đồng thời `apps/web`, `apps/api`, `apps/worker`, Managed PostgreSQL, Managed Redis + BullMQ. Với 2–10 người dùng, việc duy trì Redis và một Worker container riêng vừa tốn thêm \$10–\$20/tháng vừa tăng gấp đôi điểm lỗi khi deploy.
- **Thay đổi:** Dùng **`pg-boss`** chạy ngay trên PostgreSQL có sẵn cho toàn bộ background jobs (nhắc việc, giao dịch định kỳ, đồng bộ Google Calendar, dọn dẹp session). Khi nào lượng job thực sự cao mới tách Redis/BullMQ.

### 3.2. Mâu thuẫn giữa "Dữ liệu cá nhân tuyệt đối riêng tư" và bài toán AI tìm giờ rảnh chung
- **Vấn đề:** Brief yêu cầu *"dữ liệu cá nhân mặc định riêng tư, không được để workspace này truy cập workspace khác"*, nhưng lại yêu cầu AI xử lý câu lệnh: *"Tìm thời gian trống giữa các thành viên trong khu vực chung rồi tạo lịch hẹn"*. Nếu AI chỉ đọc Shared Calendar, nó sẽ không biết thành viên kia đang bận việc cá nhân ở Personal Workspace và đặt trùng lịch!
- **Thay đổi:** Thiết kế cơ chế **Opt-in Free/Busy Availability** gắn với `WorkspaceMember`. Khi thành viên bật chia sẻ Free/Busy cho một Shared Workspace, backend chỉ tính toán và trả về các khung giờ `{ startAt, endAt, status: 'BUSY' }` từ lịch cá nhân của họ — **tuyệt đối không lộ tiêu đề, địa điểm, mô tả hay chi tiết sự kiện**.

### 3.3. Bẫy kiểm duyệt Google OAuth (CASA Tier 2 & 7-day Token Expiry)
- **Vấn đề:** Brief liệt kê tích hợp cả **Gmail** và **Google Drive**. Cả hai đều thuộc nhóm **Restricted Scopes** của Google. Nếu publish app ra Production để Refresh Token không bị hết hạn sau 7 ngày, Google bắt buộc kiểm duyệt bảo mật **CASA Tier 2** (tốn hàng nghìn USD/năm hoặc quy trình audit cực nặng). Nếu để Testing Mode thì cứ **7 ngày** toàn bộ gia đình lại bị văng kết nối Google phải đăng nhập lại.
- **Thay đổi:** Loại bỏ/hoãn vô thời hạn Gmail và Drive. Chỉ tập trung **Google Sign-In + Google Calendar + Google Sheets/Tasks** (thuộc nhóm Non-sensitive / Sensitive, dễ vận hành lâu dài cho gia đình).

### 3.4. Đồng bộ Google Calendar 2 chiều ngay ở v1 là nguồn sinh bug lớn nhất
- **Vấn đề:** Two-way sync (webhook channel renewal mỗi 7 ngày, `syncToken` expiration 410 Gone, recurring event exceptions, loop prevention, conflict resolution) rất dễ ngốn 2–3 tuần debug ở giai đoạn đầu.
- **Thay đổi:** Ở **v1**, triển khai **1 chiều đọc từ Google Calendar về (`pull` định kỳ/thủ công) + đẩy sự kiện mới tạo từ Lifune lên Google Calendar (`push-on-create`)**. Chỉ nâng cấp lên Two-way Webhook Sync ở Phase 4 sau khi các module cốt lõi đã chạy ổn định.

### 3.5. Dùng `pgvector` và RAG quá sớm
- **Vấn đề:** 90% truy vấn của Lifune ở giai đoạn đầu (Tasks, Finance, Habits, Nutrition, Calendar) là dữ liệu **có cấu trúc (structured data)** cần lọc chính xác theo ngày, tổng tiền, tổng protein, trạng thái. Dùng vector search cho dữ liệu này vừa tốn chi phí embedding vừa cho kết quả sai lệch so với SQL query.
- **Thay đổi:** Dùng **Structured DB Tools** (Drizzle queries có kiểm tra quyền) + **Conversation Rolling Summary** ở v1. Chỉ bật extension `pgvector` ở Phase 5 khi xây module **Notes & Files**.

### 3.6. Xác nhận 100% mọi thao tác AI sẽ phá hỏng trải nghiệm dùng hằng ngày
- **Vấn đề:** Nếu mỗi lần nói *"Ghi bữa trưa 200g ức gà"* hay *"Chi 45k uống cà phê"* đều phải chờ thẻ xác nhận rồi bấm Confirm, người dùng sẽ chán sau 3 ngày.
- **Thay đổi:** Áp dụng **Phê duyệt phân tầng (Tiered Approval)** — tự thực thi ngay kèm nút `Hoàn tác (Undo)` cho các thao tác ghi nhẹ hằng ngày; chỉ bắt buộc thẻ `Xác nhận` cho thao tác có tính hủy diệt, tác động ra ngoài (Google Calendar), chia sẻ dữ liệu sang Shared Workspace hoặc thay đổi tài chính lớn.

### 3.7. Phạm vi v1 quá rộng nếu làm sâu ngay từ đầu
- **Vấn đề:** 10 module + AI + 5 Google APIs là khối lượng của 6 tháng làm việc full-time.
- **Thay đổi:** Triển khai theo chiến lược **Thin Vertical Slice MVP** (Auth/Workspace + Tasks + Calendar + Habits + Nutrition + Finance + Dashboard + AI v1 ở mức tối giản dùng được hằng ngày ngay), rồi mới làm sâu (Kanban, Subtasks, Recurring, Body Tracking, Notes/Files, Analytics nâng cao).

---

## 4. Kiến trúc đề xuất mới

```mermaid
flowchart TB
    subgraph Clients["Clients (Web & Future Mobile)"]
        Web["Next.js 15 App Router<br/>(Vercel Hobby)"]
        Mobile["Mobile App (Future)<br/>React Native / Flutter"]
    end

    subgraph Railway["Railway Cloud (Private Network)"]
        subgraph NestAPI["NestJS Modular Monolith (apps/api)"]
            Auth["Auth & RBAC Guards<br/>(Invite-only JWT + Google)"]
            Core["Core Domain Modules<br/>Tasks · Calendar · Habits<br/>Nutrition · Finance · Body · Notes"]
            AI["AI Multi-Agent Module<br/>Router -> Specialists -> Tools<br/>(Tiered Approval + Usage Guard)"]
            GInt["Google Integrations<br/>Calendar · Sheets · Tasks"]
            Jobs["Background Jobs<br/>(pg-boss + @nestjs/schedule)"]
        end
        PG[("Managed PostgreSQL 16<br/>App Tables + pg-boss<br/>(+ pgvector in Phase 5)")]
    end

    subgraph External["External Services"]
        R2[("Cloudflare R2<br/>(S3-compatible Storage)")]
        LLM["LLM Providers<br/>Gemini · OpenAI · Anthropic"]
        Google["Google APIs<br/>OAuth · Calendar · Sheets · Tasks"]
    end

    Web -->|HTTPS REST + SSE| Auth
    Mobile -.->|HTTPS REST + SSE| Auth
    Auth --> Core
    Auth --> AI
    AI -->|Validated Tool Calls| Core
    AI -->|Validated Tool Calls| GInt
    Core --> PG
    Jobs --> PG
    GInt --> Google
    AI --> LLM
    Core -->|Presigned URLs| R2
```

### Ranh giới Module trong NestJS (`apps/api/src/modules/`)

Để tránh phụ thuộc chéo hỗn loạn (spaghetti monolith), áp dụng **3 quy tắc kiến trúc bắt buộc**:
1. **Không import Repository/DB trực tiếp từ module khác:** Module A muốn đọc dữ liệu Module B phải gọi qua exported Service interface của Module B (hoặc một Query Port rõ ràng).
2. **Mọi Service nghiệp vụ đều nhận `ActorContext` (`{ userId, workspaceId, role }`):** Không bao giờ tin `workspaceId` từ request body mà không đối chiếu qua `WorkspaceGuard`.
3. **AI Tools chỉ gọi Domain Services:** Tuyệt đối không viết câu SQL trực tiếp bên trong `AiAssistantModule`.

Danh sách module NestJS (gọn từ 22 module đề xuất xuống **13 module cốt lõi**):
- `auth` (JWT, Refresh Rotation, Invite-only registration, Google Sign-In)
- `workspaces` (Personal/Shared Workspace, Members, Invitations, RBAC, Free/Busy settings)
- `tasks` (Projects + Tasks + Checklists + Subtasks)
- `calendar` (Calendars, Events, Free/Busy Availability Engine)
- `habits` (Habits, Daily Logs, Streaks)
- `nutrition` (Foods, Meals, MealItems, NutritionTargets, BodyMeasurements)
- `finance` (Accounts, Categories, Transactions, Budgets, SharedExpenses)
- `notes` *(Phase 5)* (Notes, File metadata, Cloudflare R2 Presigned URLs, pgvector)
- `analytics` *(Phase 6)* (Cross-module aggregations & Dashboard summaries)
- `ai-assistant` (Multi-Agent Router, Provider Adapter, Tool Registry, Approval Flow, Usage/Budget Guard)
- `google-integrations` (OAuth token vault, Calendar Sync, Sheets/Tasks export)
- `jobs` (`pg-boss` wrapper, reminders, recurring generators, sync cron)
- `audit` (AuditLog + Notification emitter)

---

## 5. Tech Stack cuối cùng và lý do lựa chọn

| Thành phần | Lựa chọn chốt | Phương án thay thế đã cân nhắc | Lý do chọn & Trade-off |
|---|---|---|---|
| **Monorepo** | **pnpm workspaces + Turborepo** | Nx, repo rời | Nhẹ, nhanh, chia sẻ `packages/shared` (Zod schemas, types, constants) giữa `apps/web` và `apps/api`. |
| **Frontend** | **Next.js 15 (App Router) + React 19 + TypeScript** | Vite SPA, Remix | Chuẩn SEO/SSR, PWA tốt trên mobile, deploy zero-config lên Vercel Hobby (\$0). |
| **UI System** | **Tailwind CSS v4 + shadcn/ui + Lucide + Recharts** | MUI, Ant Design | Toàn quyền kiểm soát code UI, dark/light mode mượt, AI coding agent sinh code Tailwind + shadcn cực chuẩn. |
| **Backend** | **NestJS 11 + Fastify Adapter + TypeScript** | Express, Hono, Next.js API | Kiến trúc module/DI/Guard rõ ràng, sẵn sàng phục vụ cả Web lẫn Mobile App; dùng Fastify adapter để nhẹ và nhanh hơn Express. |
| **Validation & API Contract** | **Zod (`nestjs-zod`) + Custom OpenAPI 3.1.0 UI (`/api-docs`)** | `class-validator`, Swagger UI | Dùng chung 1 schema Zod giữa Frontend Form, Backend DTO và AI Tool Parameter Schema. Bỏ hoàn toàn Swagger UI nặng tải trên NestJS; thay bằng đặc tả chuẩn `docs/openapi.json` + trang `/api-docs` tự build bằng Next.js siêu nhẹ. |
| **Database** | **PostgreSQL 16 (Managed trên Railway)** | Supabase, Neon | Nằm chung mạng nội bộ (private network) với NestJS trên Railway → latency < 2ms, miễn phí egress nội bộ, hỗ trợ `pg-boss` & `pgvector`. |
| **ORM** | **Drizzle ORM + `drizzle-kit`** | Prisma | Gần SQL thuần (viết query tổng hợp Finance/Nutrition/Analytics siêu dễ và tối ưu), bundle nhẹ, không có Rust binary engine nặng như Prisma. Trade-off: cần viết quan hệ thủ công rõ ràng hơn một chút. |
| **Auth** | **Self-hosted NestJS Auth (Argon2id + JWT 15m + Refresh Token 30d + Google OAuth)** | Clerk, Better Auth | \$0 chi phí, không vendor lock-in, kiểm soát 100% Invite-only và luồng Mobile App Bearer/Refresh Token. |
| **Background Jobs** | **`pg-boss` + `@nestjs/schedule`** | Redis + BullMQ | Không cần nuôi thêm Managed Redis ở v1; đảm bảo retry, backoff, transactional enqueue ngay trên PostgreSQL. |
| **AI SDK / Abstraction** | **Vercel AI SDK Core (`ai` + `@ai-sdk/google`, `@ai-sdk/openai`, `@ai-sdk/anthropic`)** | LangChain, OpenAI SDK thuần | Chuẩn hóa tool calling, structured output (`generateObject`), streaming SSE và đổi model giữa Gemini/OpenAI/Anthropic chỉ bằng 1 dòng config. Không cồng kềnh như LangChain. |
| **File Storage** | **Cloudflare R2 (AWS SDK v3 S3 client)** | AWS S3, Supabase Storage | 10GB miễn phí/tháng, **\$0 egress fee** cho ảnh tiến trình thể chất (progress photos) và file đính kèm. |

---

## 6. Database ERD và giải thích

### 6.1. Entity Relationship Diagram (Core Schema)

```mermaid
erDiagram
    users ||--o{ sessions : has
    users ||--o{ workspace_members : joins
    users ||--o{ oauth_credentials : owns
    workspaces ||--o{ workspace_members : contains
    workspaces ||--o{ workspace_invitations : issues

    workspaces ||--o{ projects : owns
    workspaces ||--o{ tasks : owns
    projects ||--o{ tasks : groups
    tasks ||--o{ task_checklists : has

    workspaces ||--o{ calendars : owns
    calendars ||--o{ calendar_events : contains

    workspaces ||--o{ habits : owns
    habits ||--o{ habit_logs : tracks

    workspaces ||--o{ nutrition_targets : sets
    workspaces ||--o{ foods : defines
    workspaces ||--o{ meals : logs
    meals ||--o{ meal_items : contains
    foods ||--o{ meal_items : referenced_by
    workspaces ||--o{ body_measurements : tracks

    workspaces ||--o{ finance_accounts : owns
    workspaces ||--o{ finance_categories : defines
    workspaces ||--o{ finance_transactions : records
    workspaces ||--o{ budgets : limits
    finance_accounts ||--o{ finance_transactions : holds
    finance_categories ||--o{ finance_transactions : categorizes

    workspaces ||--o{ chat_threads : scopes
    chat_threads ||--o{ chat_messages : contains
    chat_threads ||--o{ ai_action_approvals : requests
    workspaces ||--o{ ai_usage_logs : meters
    workspaces ||--o{ audit_logs : audits
```

### 6.2. Quy ước Thiết kế Bảng & Data Isolation

1. **Primary Key:** Sử dụng `UUIDv7` (sinh ở tầng ứng dụng bằng thư viện `uuidv7`) thay vì `UUIDv4` ngẫu nhiên để B-Tree index luôn tăng dần theo thời gian, giảm phân mảnh trang nhớ PostgreSQL.
2. **Tiền tệ (Finance):** Lưu số nguyên `BIGINT` (`amountVnd`) đại diện trực tiếp cho VND (không dùng `FLOAT`/`DOUBLE` để tránh sai số dấu phẩy động). Nếu sau này hỗ trợ ngoại tệ, thêm `currency CHAR(3) DEFAULT 'VND'`.
3. **Timestamps & Timezone:** Toàn bộ cột thời gian dùng `TIMESTAMPTZ` (lưu UTC), kèm `timezone VARCHAR(64) DEFAULT 'Asia/Ho_Chi_Minh'` trên `users` và `calendar_events` để xử lý chính xác lịch hẹn và recurring events.
4. **Soft Delete có chọn lọc:** Chỉ áp dụng `deletedAt TIMESTAMPTZ NULL` cho các thực thể có giá trị lịch sử/khôi phục cao (`tasks`, `projects`, `finance_transactions`, `meals`, `notes`, `calendar_events`). Không soft-delete các bảng log/system (`sessions`, `audit_logs`, `ai_usage_logs`, `habit_logs`).
5. **Quy ước cột chung:** Mọi bảng nghiệp vụ đều có:
   - `workspaceId UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE`
   - `createdBy UUID NOT NULL REFERENCES users(id)`
   - `createdAt TIMESTAMPTZ NOT NULL DEFAULT NOW()`
   - `updatedAt TIMESTAMPTZ NOT NULL DEFAULT NOW()`
6. **Quyền riêng tư Opt-in Free/Busy:** Bảng `workspace_members` có thêm 2 cột:
   - `shareFreeBusy BOOLEAN NOT NULL DEFAULT FALSE`
   - `freeBusyCalendarIds JSONB DEFAULT '[]'` (danh sách ID lịch cá nhân mà user cho phép trích xuất trạng thái bận/rảnh vào Shared Workspace này).

### 6.3. Đánh giá PostgreSQL Row-Level Security (RLS)
- **Quyết định:** **Chưa bật RLS ở v1.**
- **Lý do kỹ thuật:** Với mô hình gia đình (< 10 user) + Drizzle ORM + `pg-boss` chạy background jobs + nhu cầu truy vấn xuyên workspace có kiểm soát (Opt-in Free/Busy giữa Personal Workspace của thành viên A/B trong Shared Workspace), RLS buộc phải quản lý `SET LOCAL` trên mọi transaction, dùng 2 DB role riêng (`app_user` vs `bypassrls_worker`) và dễ gây bug ngầm với connection pool.
- **Biện pháp thay thế tương đương ở v1:**
  - Mọi repository method **bắt buộc nhận tham số đầu tiên là `scope: WorkspaceScope`** (không cho phép query không có `where(eq(table.workspaceId, scope.workspaceId))`).
  - Viết bộ **Automated Cross-Workspace Isolation Tests** chạy trên CI: mọi endpoint CRUD và mọi AI Tool đều bị test thử truy cập bằng token của User B vào resource của User A và bắt buộc trả về `403/404`.

### 6.4. Indexing & Constraints trọng yếu
- **Composite Indexes (bắt buộc dẫn đầu bằng `workspace_id`):**
  - `tasks`: `(workspace_id, status, due_date)` và `(workspace_id, project_id)`
  - `calendar_events`: `(workspace_id, start_at, end_at)` và unique partial index `(calendar_id, external_event_id) WHERE external_event_id IS NOT NULL` (chống duplicate khi sync Google Calendar)
  - `habit_logs`: `UNIQUE (habit_id, log_date)` (1 thói quen tối đa 1 log/ngày, idempotent)
  - `finance_transactions`: `(workspace_id, occurred_at DESC)` và `(workspace_id, category_id, occurred_at)`
  - `meals`: `(workspace_id, meal_date)`
- **AI Retrieval Readiness:**
  - Các bảng dữ liệu có cấu trúc (Tasks, Finance, Habits, Nutrition, Calendar) được truy xuất bằng SQL tổng hợp siêu nhanh nhờ các composite index trên.
  - Ở **Phase 5**, chỉ cần thêm bảng `note_chunks (id, note_id, workspace_id, content, embedding vector(1536))` với HNSW index trên `embedding` + filter bắt buộc `workspace_id` trước khi trả kết quả RAG.

---

## 7. AI Assistant Architecture chi tiết

### 7.1. Kiến trúc Đa tác tử (Multi-Agent Routing) & Provider Abstraction

Thay vì nhồi 30+ tools và prompt khổng lồ vào 1 model đắt tiền duy nhất (vừa chậm, vừa tốn token, vừa dễ gọi nhầm tool), `AiAssistantModule` sử dụng mô hình **Orchestrator-Router + Domain Specialists** xây trên **Vercel AI SDK Core (`ai`)**:

```mermaid
flowchart LR
    User["User Message + WorkspaceContext"] --> Guard["Auth + RBAC + Rate/Budget Guard"]
    Guard --> Router["Triage / Router Agent<br/>(Fast & Cheap: Gemini 2.5 Flash / GPT-4o-mini)"]

    Router -->|"Single-domain quick action"| FastPath["Domain Specialist<br/>(Tasks / Finance / Nutrition / Habits)<br/>Model: Flash / mini (chỉ nạp 4-6 tools liên quan)"]
    Router -->|"Cross-module planning / Complex"| Planner["Life Planner Agent<br/>(Strong Reasoning: Gemini 2.5 Pro / Claude Sonnet / GPT-4.1)<br/>Nạp Read Tools đa module + Write Tools có kiểm soát"]

    FastPath --> ToolExec["Tool Execution Gateway<br/>(Zod Validate -> RBAC Check -> Tiered Approval)"]
    Planner --> ToolExec

    ToolExec -->|"Tier 1 (Read / Low-risk Write)"| DomainSvc["NestJS Domain Services"]
    ToolExec -->|"Tier 2 (High-risk Write)"| Pending["Save AiActionApproval (PENDING)<br/>Trả Confirm Card về UI"]
    Pending -->|"User clicks Confirm"| DomainSvc
    DomainSvc --> Audit["AuditLog + AiToolExecution + UsageLog"]
```

**Lợi ích của Provider Abstraction + Multi-Agent:**
- **Đổi model không sửa nghiệp vụ:** Cấu hình qua `.env` (`AI_ROUTER_MODEL=google:gemini-2.5-flash`, `AI_PLANNER_MODEL=anthropic:claude-3-7-sonnet` hoặc `openai:gpt-4.1`).
- **Tối ưu chi phí trong ngân sách \$15–\$40/tháng:** ~80% câu lệnh hằng ngày (*"ghi 200g ức gà"*, *"chi 50k ăn sáng"*, *"hôm nay còn task gì"*) chạy trên model Flash/mini với giá vài cent/ngày; chỉ những yêu cầu lập kế hoạch phức tạp mới gọi model Pro/Sonnet.
- **Giảm ảo giác gọi sai tool:** Mỗi Specialist chỉ nhận đúng 4–6 tools trong phạm vi của nó thay vì 30+ tools cùng lúc.

### 7.2. Hệ thống phân tầng phê duyệt (Tiered Approval Workflow)

| Tầng rủi ro | Hành động ví dụ | Hành vi của AI Orchestrator | Cơ chế an toàn |
|---|---|---|---|
| **Tier 0 — Read-only** | `get_tasks`, `get_expenses_summary`, `get_nutrition_today`, `get_free_busy_slots` | Thực thi tự động ngay | Bắt buộc lọc theo `ActorContext` (RBAC + Opt-in Free/Busy) |
| **Tier 1 — Low-risk Write (Auto-execute + Undo)** | `log_meal`, `log_habit`, `create_task`, `create_transaction` (dưới ngưỡng, ví dụ < 2.000.000 VND) | Thực thi ngay để trải nghiệm hằng ngày mượt mà; trả về thẻ kết quả kèm **nút "Hoàn tác" (Undo)** | Ghi `AiToolExecution` + `AuditLog`; nút Undo gọi soft-delete/rollback trong 1 click |
| **Tier 2 — High-risk Write (Bắt buộc Xác nhận)** | `delete_*`, `create_google_calendar_event`, `update_calendar_event`, `create_shared_expense`, `create_transaction` (>= 2.000.000 VND), `update_budget`, mọi hành động ghi vào Shared Workspace có ảnh hưởng thành viên khác | **KHÔNG thực thi.** Tạo bản ghi `ai_action_approvals (status='PENDING', expiresAt=+15m, payloadHash)` và stream **Confirm Card** cho user | Khi user bấm **Xác nhận**, frontend gửi `POST /api/v1/ai/approvals/:id/confirm`; backend xác minh đúng `userId`, chưa hết hạn, chạy lại RBAC rồi mới thực thi |

### 7.3. Memory, Context & Cost Control
- **Short-term Memory:** Giữ 10–15 tin nhắn gần nhất của `ChatThread` + bản tóm tắt cuốn chiếu (`thread.rollingSummary`) được cập nhật nền mỗi 10 lượt hội thoại bằng model rẻ.
- **Structured Profile Injection:** Tự động nạp một JSON nhỏ (~200 tokens) vào System Prompt: `currentDateTime (Asia/Ho_Chi_Minh)`, `activeWorkspace (PERSONAL/SHARED)`, `userRole`, và `nutritionTargets` (nếu thuộc nhánh Nutrition).
- **Cost & Rate Limiting:**
  - Lưu `inputTokens`, `outputTokens`, `estimatedCostUsd`, `modelId` vào `ai_usage_logs` sau mỗi lần gọi.
  - Hard cap theo tháng (mặc định `AI_MONTHLY_BUDGET_USD=15` trong `.env`): cảnh báo ở 80%, tự động hạ cấp về model Flash ở 95%, chặn ở 100%.
  - Rate limit: tối đa 20 requests/phút/user.

### 7.4. Walkthrough chi tiết: Kịch bản xuyên nhiều module (Cross-Module Flow)

**Câu lệnh người dùng (User A, đang mở Shared Workspace "Gia đình" hoặc "Nhóm bạn"):**
> *"Xem lịch tuần tới của cả nhóm, kiểm tra lịch tập gym, tìm thời gian mọi người cùng rảnh rồi đề xuất lịch hẹn. Sau khi tôi xác nhận, tạo sự kiện trên Google Calendar."*

**Luồng thực thi End-to-End (10 bước):**
1. **Auth & Context Resolution:** NestJS `JwtAuthGuard` + `WorkspaceGuard` xác thực User A là `OWNER` của Shared Workspace `W_shared`.
2. **Router Agent (Flash):** Phân loại yêu cầu thuộc nhóm `CROSS_MODULE_PLANNING` (liên quan Calendar + Habits/Gym + Multi-user availability + Google Calendar write) → chuyển sang **Life Planner Agent**.
3. **Tool Call 1 — `get_workspace_members_availability`:**
   - Backend kiểm tra thành viên của `W_shared`: gồm User A và User B (thành viên cùng nhóm).
   - Kiểm tra cờ `shareFreeBusy`: User B đã bật `shareFreeBusy = true` cho `W_shared`.
   - Backend truy vấn `calendar_events` cá nhân của A (kèm Google Calendar đã sync), `calendar_events` cá nhân của B (**chỉ lấy `startAt, endAt` và gắn nhãn ẩn danh `BUSY`**, tuyệt đối không gửi title/description của B lên LLM!), và các sự kiện của `W_shared` trong tuần tới (`Mon 00:00` → `Sun 23:59`, `Asia/Ho_Chi_Minh`).
4. **Tool Call 2 — `get_habits_and_schedule`:**
   - Đọc thói quen tập gym của User A (ví dụ: T2/T4/T6 lúc 18:00–19:30) từ `Personal Workspace` của chính User A (hợp lệ vì `actor.userId === A`).
5. **Deterministic Free-Slot Calculation (Backend Code, không để LLM tự cộng trừ giờ):**
   - Tool `find_common_free_slots` dùng thuật toán merge intervals (TypeScript thuần) để trừ toàn bộ khung giờ bận của A, khung giờ `BUSY` của B và giờ tập gym của A khỏi khung giờ hợp lệ (ví dụ: 08:00–22:00) → trả về danh sách chính xác các khoảng trống (ví dụ: *T3 18:30–22:00*, *T5 19:00–22:00*, *T7 14:00–22:00*).
6. **AI Proposal:** Life Planner Agent tổng hợp, giải thích rõ đã né lịch tập gym T2/T4/T6 và các khung giờ bận, đề xuất 2–3 lựa chọn hẹn hò (ví dụ: Tối T7 19:00–21:00) và hỏi User A chọn khung giờ nào.
7. **User Confirmation Intent:** User A trả lời: *"Chọn tối thứ 7 19:00–21:00 đi ăn tối nhé"*.
8. **Tier 2 Approval Gate:** AI gọi tool `create_calendar_event` (chỉ định `calendarTarget: 'GOOGLE_SHARED'`). Tool Gateway thấy đây là **Tier 2** → **chặn thực thi**, lưu `AiActionApproval (PENDING)` chứa payload chuẩn hóa (ISO 8601 + timezone + `idempotencyKey`) và trả **Confirm Card** hiển thị rõ: Tiêu đề, Ngày/Giờ, Lịch đích, Khách mời (nếu có).
9. **Explicit Execution:** User A bấm nút **Xác nhận** trên UI → `POST /api/v1/ai/approvals/:id/confirm`:
   - Backend verify approval chưa hết hạn & chưa chạy (idempotent).
   - `CalendarService` tạo sự kiện trong PostgreSQL + gọi `GoogleCalendarService.createEvent()` (dùng OAuth token đã giải mã của User A) → lưu `externalEventId` trả về từ Google.
   - Ghi `AuditLog` (`action: 'AI_CALENDAR_EVENT_CREATED'`).
10. **Response:** Cập nhật trạng thái Confirm Card thành `✅ Đã tạo trên Google Calendar` kèm link mở sự kiện.

---

## 8. Google Integration Architecture

### 8.1. Phạm vi & Thực tế OAuth 2.0 (Tránh bẫy CASA)

| Dịch vụ Google | Trạng thái | OAuth Scope tối thiểu | Lý do |
|---|---|---|---|
| **Google Sign-In** | **Phase 1 (MVP)** | `openid email profile` | Đăng nhập 1 chạm, liên kết tài khoản invite-only. |
| **Google Calendar** | **Phase 2 (MVP)** | `https://www.googleapis.com/auth/calendar.events` + `calendar.readonly` | Ưu tiên cao nhất cho lịch cá nhân, lịch chung & AI đặt lịch. |
| **Google Tasks** | **Phase 5** | `https://www.googleapis.com/auth/tasks` | Đồng bộ nhanh task nhẹ với hệ sinh thái Google. |
| **Google Sheets** | **Phase 5** | `https://www.googleapis.com/auth/drive.file` (chỉ file do app tạo!) | Xuất báo cáo tài chính/thống kê ra Sheet mà **không** cần scope đọc toàn bộ Drive. |
| **Gmail & Full Drive** | **Loại bỏ / Hoãn vô thời hạn** | *(Restricted Scopes)* | Tránh hoàn toàn kiểm duyệt bảo mật CASA Tier 2 tốn kém và rủi ro lộ dữ liệu email nhạy cảm. |

> **Lưu ý vận hành Google Cloud Console:**  
> - Sử dụng **Incremental Authorization**: Lúc đăng nhập chỉ xin `openid email profile`. Khi người dùng vào `Settings -> Integrations` bấm *"Kết nối Google Calendar"* mới xin thêm scope Calendar (`access_type=offline`, `prompt=consent` lần đầu để lấy `refresh_token`).
> - Để tránh Refresh Token tự hết hạn sau 7 ngày (giới hạn của chế độ Testing), đặt OAuth Consent Screen ở trạng thái **Production** (với nhóm gia đình < 10 người, chỉ cần bấm *"Advanced -> Go to Lifune"* 1 lần duy nhất khi cấp quyền Unverified app, hoặc gửi Google xác minh mức Sensitive không mất phí CASA).

### 8.2. Bảo mật Token & Refresh
- Bảng `oauth_credentials` lưu `accessTokenEncrypted` và `refreshTokenEncrypted` mã hóa bằng **AES-256-GCM** (khóa `TOKEN_ENCRYPTION_KEY` 32-byte lưu trong Railway Secrets, kèm `iv` và `authTag` riêng cho từng dòng).
- Tự động refresh access token trước khi hết hạn 5 phút bằng mutex lock theo `userId` (tránh race condition khi 2 request cùng refresh 1 lúc).
- Hỗ trợ ngắt kết nối (Revoke token với Google endpoint + xóa bản ghi `oauth_credentials`).

### 8.3. Kiến trúc Sync Engine (v1 gọn nhẹ → v2 Two-way)
- **v1 (MVP — 1 chiều đọc về + đẩy khi tạo):**
  - Job định kỳ trên `pg-boss` (mỗi 15 phút hoặc khi user bấm nút *"Đồng bộ ngay"*) gọi `events.list` dùng `syncToken` (incremental sync — chỉ tải các sự kiện thay đổi, tiết kiệm quota). Nếu Google trả `410 Gone`, fallback chạy full sync cửa sổ `[-30 ngày, +90 ngày]`.
  - Khi tạo/sửa sự kiện từ Lifune (hoặc qua Marten AI) có gắn Google Calendar đích, backend gọi trực tiếp `events.insert` / `events.patch` với `extendedProperties.private.lifuneEventId` để đảm bảo **idempotency** (chống trùng lặp khi pull ngược lại).
- **v2 (Phase 4 — Full Two-way Webhook Sync):**
  - Đăng ký Google Calendar Push Notification (`events.watch`) + job `pg-boss` tự gia hạn channel trước khi hết hạn (tối đa 7 ngày).
  - **Conflict Resolution:** So sánh `etag` và `updated` timestamp theo nguyên tắc **Last-Write-Wins**, ghi log xung đột vào `audit_logs` nếu sự kiện bị sửa đồng thời từ cả 2 phía.

---

## 9. Security Architecture

### 9.1. Authentication & Invite-Only Registration
- **Không mở đăng ký công khai:** Chỉ có 2 cách tạo tài khoản:
  1. Seed tài khoản **Owner đầu tiên** qua CLI script (`pnpm --filter api seed:owner`).
  2. Owner gửi **Workspace/System Invitation** (token ngẫu nhiên 32-byte, hash SHA-256 lưu DB, TTL 72h, khóa chặt theo email được mời).
- **Password Hashing:** `Argon2id` (thư viện `@node-rs/argon2`).
- **Token Architecture (hỗ trợ cả Web & Mobile App):**
  - `Access Token` (JWT, TTL 15 phút, chứa `sub`, `email`, `sessionId`).
  - `Refresh Token` (opaque 32-byte random, lưu hash trong bảng `sessions`, TTL 30 ngày, có **Refresh Token Rotation & Reuse Detection** — nếu phát hiện token cũ bị dùng lại, lập tức thu hồi toàn bộ session chain).
  - Trên Web: gửi qua `HttpOnly; Secure; SameSite=Lax` cookies (kèm CSRF header check `X-Requested-With` hoặc Origin verification). Trên Mobile App tương lai: gửi qua `Authorization: Bearer` + Secure Storage.

### 9.2. Ma trận phân quyền RBAC

| Quyền hạn | `OWNER` | `ADMIN` | `MEMBER` | `VIEWER` |
|---|:---:|:---:|:---:|:---:|
| Xem dữ liệu trong Workspace | ✅ | ✅ | ✅ | ✅ |
| Tạo / Sửa dữ liệu của bản thân trong Workspace | ✅ | ✅ | ✅ | ❌ |
| Sửa / Xóa dữ liệu của thành viên khác | ✅ | ✅ | ❌ | ❌ |
| Mời / Xóa thành viên & đổi Role | ✅ | ✅ *(trừ OWNER)* | ❌ | ❌ |
| Xóa Workspace / Đổi cấu hình bảo mật | ✅ | ❌ | ❌ | ❌ |
| Dùng AI Assistant (Read Tools) | ✅ | ✅ | ✅ | ✅ |
| Dùng AI Assistant (Write Tools) | ✅ | ✅ | ✅ | ❌ |

### 9.3. Phòng chống IDOR, Privilege Escalation & Cross-Workspace Leakage
1. **Zero Trust với Client Params:** `workspaceId` được gửi qua header `X-Workspace-Id` (hoặc route param `/workspaces/:workspaceId/...`), xác thực bắt buộc bởi `WorkspaceGuard` đối chiếu bảng `workspace_members`.
2. **Scoped Lookup bắt buộc:** Khi `GET/PATCH/DELETE /tasks/:id`, câu SQL **bắt buộc** có điều kiện `AND workspace_id = $workspaceId`. Nếu không khớp, trả `404 Not Found` (không trả `403` để tránh lộ sự tồn tại của ID ở workspace khác — chống IDOR enumeration).
3. **Audit Log bất biến:** Mọi thao tác nhạy cảm (đăng nhập, mời thành viên, đổi role, kết nối/ngắt Google OAuth, mọi AI Tool Write/Delete, duyệt/từ chối `AiActionApproval`) đều ghi vào `audit_logs (workspaceId, actorUserId, actorType ['USER'|'AI'|'SYSTEM'], action, entityType, entityId, metadataJson, ipAddress, createdAt)`.

---

## 10. Deployment Architecture

### 10.1. Hạ tầng Production (Vercel + Railway + Cloudflare R2)

- **Frontend (`apps/web`):** Deploy trên **Vercel Hobby** (tự động build & preview URL cho mỗi Pull Request, HTTPS miễn phí, CDN toàn cầu).
- **Backend API (`apps/api`):** Deploy trên **Railway** bằng multi-stage `Dockerfile` (Node 22 Alpine, non-root user, chạy NestJS + `pg-boss` trong cùng container).
- **Database:** **Railway Managed PostgreSQL 16** (kết nối qua `DATABASE_PRIVATE_URL` nội bộ, bật Automated Daily Backups + Volume snapshot).
- **File Storage:** **Cloudflare R2** (Private bucket, cấp quyền đọc/ghi bằng Presigned URLs TTL 5–10 phút; cấu hình CORS cho domain Vercel).
- **CI/CD (GitHub Actions):**
  - On PR / Push to `main`: `pnpm lint` → `pnpm typecheck` → `pnpm test` (bao gồm **Cross-Workspace Isolation Tests** chạy với Postgres service container) → `pnpm build`.
  - Auto-deploy Vercel & Railway chỉ khi CI xanh. Migration Drizzle chạy tự động ở bước release command (`drizzle-kit migrate`) trước khi container mới nhận traffic.
- **Observability:**
  - Structured JSON logging bằng `nestjs-pino` (redact toàn bộ `authorization`, `cookie`, `password`, `token`).
  - Error tracking bằng **Sentry Free Tier** (cho cả Next.js & NestJS).
  - Health checks: `GET /health/live` và `GET /health/ready` (kiểm tra kết nối PostgreSQL & `pg-boss`).
- **Lộ trình Scale nếu cần:** Tách `pg-boss` worker thành service thứ 2 trên Railway (dùng chung Docker image, chỉ đổi `CMD`) hoặc nâng cấp sang Redis + BullMQ khi có nhu cầu pub/sub realtime lớn.

---

## 11. MVP Scope (v1 Thin Vertical Slice) & UI/UX Blueprint

### 11.1. Triết lý MVP v1 (4–8 tuần dùng thực tế hằng ngày)
Thay vì làm cực sâu 1–2 module rồi bỏ trống phần còn lại, v1 triển khai **lát cắt mỏng nhưng chạy thật End-to-End** cho 6 trụ cột cốt lõi + AI Assistant:

| Module | Có trong MVP v1 (Dùng hằng ngày ngay) | Hoãn sang Phase 4–6 |
|---|---|---|
| **Auth & Workspace** | Invite-only Email/Pass + Google Sign-In, Personal Workspace tự tạo, tạo nhiều Shared Workspace (Gia đình, Nhóm bạn…), mời thành viên, RBAC 4 role, Opt-in Free/Busy | Session management UI nâng cao, 2FA |
| **Tasks & Projects** | List view, CRUD Task (title, priority, status, due date, project), lọc hôm nay / quá hạn | Kanban kéo thả, Subtasks lồng nhau, Checklist phức tạp, Recurring Tasks |
| **Calendar** | Lịch tuần/tháng, tạo sự kiện local, đồng bộ Google Calendar 1 chiều đọc về + đẩy sự kiện mới tạo lên Google | Two-way webhook sync, Conflict UI, Calendar attendees phức tạp |
| **Habits** | Tạo 6–10 thói quen, tick hoàn thành hằng ngày (1 chạm), tính Streak & % tuần | Biểu đồ heatmap năm, nhắc nhở push notification nâng cao |
| **Nutrition** | Khởi tạo mục tiêu BMR/TDEE/Macros mặc định (2500 kcal, 180P/70F/288C — tự chỉnh được), lưu món ăn thường dùng, ghi nhật ký bữa ăn, thanh tiến độ Calo/Protein trong ngày | Tích hợp API dinh dưỡng ngoài, thực đơn AI tự động cả tuần |
| **Finance** | Tài khoản/Ví (VND), Danh mục thu/chi, ghi giao dịch Thu/Chi, đặt Ngân sách tháng & cảnh báo vượt ngân sách, tổng quan tháng | Chia tiền nhóm phức tạp (Splitwise), giao dịch định kỳ tự động, quản lý nợ/cho vay |
| **Dashboard** | Trang tổng quan Today: Việc hôm nay, Lịch hôm nay, Habit checklist nhanh, Calo/Protein hôm nay, Chi tiêu tháng này | Kéo thả tùy chỉnh widget dashboard |
| **AI Assistant** | Trang Chat riêng + Quick Drawer (`Cmd/Ctrl + K`), lưu lịch sử hội thoại, Multi-Agent Router, Structured Tools cho 5 module trên, Tiered Approval (Undo + Confirm Card) | RAG `pgvector` trên Notes/Files, tự động đề xuất chủ động (Proactive notifications) |
| **Body Tracking, Notes & Files, Analytics, Google Sheets/Tasks** | *(Hoãn)* | Triển khai lần lượt ở Phase 4, 5, 6 |

### 11.2. UI/UX Design System & Sitemap
- **Phong cách:** Clean Productivity Dashboard (lấy cảm hứng Linear / Notion / Raycast), hỗ trợ **Light Mode & Dark Mode** mượt mà.
- **Layout:**
  - Desktop: Fixed Left Sidebar (240px, có thể thu gọn) + **Workspace Switcher** nổi bật ở đầu Sidebar (hiển thị rõ badge `👤 Cá nhân` vs `💑 Chung` với viền màu phân biệt để không bao giờ nhập nhầm dữ liệu cá nhân vào không gian chung!).
  - Mobile (PWA-ready): Bottom Navigation Bar 5 mục chính (`Today`, `Tasks`, `Finance`, `Health`, `AI`) + nút Quick Add (`+`) để ghi chi tiêu/bữa ăn/habit trong < 5 giây.
  - Global AI Drawer: Nút mở nhanh AI Assistant ở góc phải (hoặc `Ctrl/Cmd + J`) mang theo ngữ cảnh trang và workspace hiện tại.
- **Sitemap:** `/dashboard`, `/tasks`, `/calendar`, `/habits`, `/nutrition`, `/finance`, `/ai`, `/body` *(P4)*, `/notes` *(P5)*, `/analytics` *(P6)*, `/settings/workspace`, `/settings/integrations`, `/roadmap` *(System: read-only build tracker)*, `/api-docs` *(System: custom OpenAPI 3.1.0 explorer)*.

---

## 12. Roadmap triển khai (Không ép deadline cứng — theo Phase)

### Phase 0: Architecture & Monorepo Foundation *(Độ phức tạp: Trung bình)*
- **Mục tiêu:** Dựng nền tảng monorepo, database, CI/CD và deploy "Walking Skeleton" lên Vercel + Railway ngay từ đầu.
- **Chức năng:** pnpm + Turborepo (`apps/web`, `apps/api`, `packages/shared`), Drizzle ORM + Postgres local Docker Compose (+ Mailpit), `nestjs-zod`, `docs/openapi.json` + custom `/api-docs` Explorer, `docs/roadmap-progress.json` + `/roadmap`, 5-Concept Theme Engine (Light/Dark) + VI/EN i18n, `pg-boss` bootstrap, GitHub Actions CI, Dockerfile & cloud configs sẵn sàng cho Vercel + Railway.
- **Dependencies:** Tài khoản GitHub, Vercel, Railway, Cloudflare R2.
- **Deliverables:** Repo chạy được `pnpm dev`, CI xanh, URL Staging/Prod online.
- **Acceptance Criteria:** `/health/ready` trả `200 OK` (DB + pg-boss healthy); đẩy commit lên `main` tự động deploy thành công.
- **Rủi ro:** Lỗi CORS/Cookie giữa domain Vercel và Railway → xử lý sớm bằng custom subdomain (`app.domain.com` & `api.domain.com`) hoặc cấu hình CORS/SameSite chuẩn ngay ở Phase 0.
- **KHÔNG làm ở Phase này:** Chưa viết bất kỳ bảng nghiệp vụ Tasks/Finance/AI nào.

### Phase 1: Identity, Invite-Only Auth & Workspace RBAC *(Độ phức tạp: Cao)*
- **Mục tiêu:** Hoàn thiện lớp bảo mật và phân quyền đa tài khoản vững chắc trước khi viết nghiệp vụ.
- **Chức năng:** Seed Owner, Invite-only registration, Login/Logout (JWT + Refresh Rotation), Google Sign-In, Personal Workspace tự động, tạo Shared Workspace, mời thành viên, RBAC 4 vai trò, cấu hình Opt-in Free/Busy, AuditLog nền tảng, bộ Isolation Tests đầu tiên.
- **Dependencies:** Phase 0.
- **Deliverables:** Luồng Auth hoàn chỉnh trên Web + Workspace Switcher + CI chạy Isolation Tests.
- **Acceptance Criteria:** User ngoài whitelist không thể tự đăng ký; User A và User B tách biệt 100% Personal Workspace nhưng cùng truy cập Shared Workspace đúng quyền RBAC.
- **Rủi ro:** Lỗi Refresh Token race condition khi mở nhiều tab → xử lý bằng grace window 10 giây hoặc lock phía client.
- **KHÔNG làm ở Phase này:** Chưa tích hợp Google Calendar/Sheets.

### Phase 2: Core Daily-Life Thin Vertical Slice *(Độ phức tạp: Cao)*
- **Mục tiêu:** Đưa 5 module cốt lõi vào sử dụng hằng ngày được ngay.
- **Chức năng:** CRUD tối giản cho **Tasks & Projects**, **Finance (VND + Budgets)**, **Habits (Daily tick + Streak)**, **Nutrition (Targets mặc định 2500 kcal / 180P / 70F / 288C + Meal logging)**, **Calendar (Local events)** và **Dashboard Today**.
- **Dependencies:** Phase 1.
- **Deliverables:** 6 trang chức năng dùng mượt trên Desktop & Mobile Web.
- **Acceptance Criteria:** Ghi được bữa ăn, tick habit, nhập chi tiêu, thêm task và xem tổng hợp ngay trên Dashboard; isolation test pass cho cả 5 module.
- **Rủi ro:** Sa đà vào tính năng phụ (Kanban, chart phức tạp) làm kéo dài MVP → tuân thủ nghiêm ngặt phạm vi Thin Vertical Slice.
- **KHÔNG làm ở Phase này:** Kanban kéo thả, Recurring tự động, Chia tiền nhóm phức tạp.

### Phase 3: Google Calendar v1 & AI Multi-Agent Assistant v1 *(Độ phức tạp: Rất cao)*
- **Mục tiêu:** Kích hoạt "trái tim" của Lifune — kết nối Google Calendar và AI Assistant thực thi việc thật.
- **Chức năng:** Google Calendar OAuth (mã hóa AES-256-GCM), đọc lịch Google về (`syncToken` via `pg-boss`), đẩy sự kiện tạo mới lên Google; AI Multi-Agent Router (Flash/Pro via Vercel AI SDK), Structured Tools cho 5 module + Opt-in Free/Busy Engine, Tiered Approval (Undo + Confirm Card), Usage/Budget Guard, Chat UI + Quick Drawer.
- **Dependencies:** Phase 2.
- **Deliverables:** Chatbot thực hiện trọn vẹn kịch bản tìm giờ rảnh giữa 2 người, né lịch tập gym, xin xác nhận và tạo sự kiện lên Google Calendar.
- **Acceptance Criteria:** Mọi Tier 2 action đều dừng ở Confirm Card; AI không bao giờ làm lộ tiêu đề lịch cá nhân của thành viên khác; giới hạn ngân sách AI hoạt động đúng.
- **Rủi ro:** LLM trả JSON sai schema hoặc hallucinate ngày giờ → ép dùng Zod schema strict + tính toán slot trống bằng code TypeScript thuần.
- **KHÔNG làm ở Phase này:** Two-way Google Calendar webhook, `pgvector` RAG.

### Phase 4: Deepening Core Modules & Body Tracking *(Độ phức tạp: Trung bình)*
- **Mục tiêu:** Nâng cấp độ sâu sử dụng hằng ngày sau khi đã dùng thử MVP v1.
- **Chức năng:** Tasks Kanban + Subtasks + Checklists; Finance Recurring Transactions + Shared Expense Split; Google Calendar Two-way Webhook Sync + Conflict Resolution; Module **Body Tracking** (cân nặng, số đo, upload Progress Photos lên Cloudflare R2 bằng Presigned URLs).
- **Dependencies:** Phase 3.
- **Acceptance Criteria:** Ảnh tiến trình upload trực tiếp lên R2 an toàn (private bucket + presigned GET); giao dịch định kỳ tự sinh đúng lịch qua `pg-boss`.
- **KHÔNG làm ở Phase này:** Chưa làm Notes/Files RAG.

### Phase 5: Notes & Files (`pgvector` RAG) + Google Sheets & Tasks *(Độ phức tạp: Trung bình – Cao)*
- **Mục tiêu:** Quản lý tri thức cá nhân và mở rộng xuất báo cáo Google.
- **Chức năng:** Module Notes (Markdown editor, gắn với Task/Project), File attachments trên R2, bật `pgvector` chunking/embedding cho Notes để AI tra cứu tài liệu cá nhân; tích hợp Google Sheets (xuất báo cáo tài chính/thống kê) & Google Tasks sync.
- **Dependencies:** Phase 4.
- **Acceptance Criteria:** AI tìm đúng ghi chú theo ngữ nghĩa mà vẫn lọc chặt theo `workspaceId`; xuất bảng chi tiêu tháng sang Google Sheets chỉ trong 1 click.
- **KHÔNG làm ở Phase này:** Không mở lại Gmail/Full Drive để giữ sạch rào cản CASA.

### Phase 6: Cross-Module Analytics, Automation & Production Hardening *(Độ phức tạp: Trung bình)*
- **Mục tiêu:** Biến dữ liệu tích lũy thành insight và gia cố độ tin cậy dài hạn.
- **Chức năng:** Trang Analytics tổng hợp đa module (tương quan thói quen ↔ hiệu suất công việc ↔ dinh dưỡng ↔ chi tiêu), Weekly AI Life Review tự động qua `pg-boss`, Security audit nội bộ, Backup/Restore drill trên PostgreSQL, tối ưu hiệu năng truy vấn & UX mobile.
- **Dependencies:** Phase 5.
- **Acceptance Criteria:** Diễn tập khôi phục DB từ backup thành công; 100% test suite (unit + integration + isolation) xanh.

---

## 13. Estimated Monthly Infrastructure Cost

Ước tính cho **2–10 người dùng hằng ngày** (hoàn toàn nằm gọn trong ngân sách **\$15–\$40/tháng**):

| Hạng mục | Nhà cung cấp / Gói | Chi phí dự kiến / tháng | Ghi chú |
|---|---|---:|---|
| **Frontend Hosting** | Vercel Hobby | **\$0** | Miễn phí cho dự án cá nhân (non-commercial) |
| **Backend API + `pg-boss`** | Railway (1 container ~512MB–1GB RAM) | **\$5 – \$8** | Gói Railway Hobby (\$5 credit bao gồm sẵn) |
| **Managed PostgreSQL 16** | Railway Postgres | **\$3 – \$6** | Bao gồm storage + private networking miễn phí |
| **Object Storage** | Cloudflare R2 | **\$0** | Free tier 10GB storage, 1M writes, \$0 egress |
| **Domain riêng** | Cloudflare Registrar / Namecheap | **~\$1** | ~\$10–\$12/năm chia đều |
| **Error Tracking & Logs** | Sentry Developer Free | **\$0** | 5.000 events/tháng |
| **AI API (Multi-Agent)** | Gemini Flash/Pro + OpenAI/Anthropic | **\$6 – \$18** | 80% chạy Flash/mini, 20% chạy Pro/Sonnet; có hard cap \$15–\$20 |
| **TỔNG CỘNG** | | **\$15 – \$33 / tháng** | Đúng mục tiêu \$15–\$40/tháng, dư biên độ an toàn |

---

## 14. Danh sách rủi ro và phương án xử lý

| Mã | Mức độ | Rủi ro | Phương án xử lý / Giảm thiểu |
|---|---|---|---|
| **R1** | **Cao** | **Rò rỉ dữ liệu chéo giữa Personal & Shared Workspace (IDOR / AI Leakage)** | Mọi Repository bắt buộc nhận `WorkspaceScope`; Opt-in Free/Busy chỉ trả về `{startAt, endAt, BUSY}` (strip toàn bộ metadata); chạy Automated Isolation Tests trên CI. |
| **R2** | **Cao** | **AI thực hiện sai hành động ghi/xóa hoặc hiểu nhầm ngày giờ** | Áp dụng Tiered Approval (Tier 2 bắt buộc Confirm Card); mọi phép tính ngày/giờ trống chạy bằng code TypeScript thuần kèm timezone tường minh; Tier 1 có nút Hoàn tác (Undo). |
| **R3** | **Trung bình** | **Vượt ngân sách AI API do vòng lặp tool calling** | Giới hạn `maxSteps: 5` trên mỗi lượt AI; Multi-Agent routing đẩy 80% tác vụ sang model Flash; đặt hard cap `AI_MONTHLY_BUDGET_USD` trong DB. |
| **R4** | **Trung bình** | **Google OAuth Refresh Token hết hạn sau 7 ngày (Testing Mode)** | Chuyển OAuth Consent Screen sang Production cho các scope Calendar/Sheets/Tasks (không xin Gmail/Drive nên tránh CASA); thêm cảnh báo trên UI nếu token bị revoke. |
| **R5** | **Trung bình** | **Phạm vi 6 module ở MVP v1 gây quá tải, bỏ dở giữa chừng** | Kỷ luật tuyệt đối với Thin Vertical Slice ở Phase 2 (mỗi module chỉ làm 3–4 tính năng cốt lõi dùng được ngay); quản lý tiến độ không áp lực thời gian qua `docs/lifune-personal-tracker.xlsx`. |
| **R6** | **Thấp** | **Lỗi Cookie Auth cross-domain giữa Vercel và Railway** | Gắn custom domain chung root (`lifune.yourdomain.com` và `api.lifune.yourdomain.com`) để dùng `SameSite=Lax` cookie mượt mà, không bị Safari ITP chặn. |

---

## 15. Danh sách Quyết định Kiến trúc (ADRs) & Quy ước cho Coding Agent

Toàn bộ các quyết định nền tảng đã được chốt — Coding Agent **không cần tự suy đoán lại**:

| ADR | Chủ đề | Quyết định chính thức |
|---|---|---|
| **ADR-001** | Mô hình sử dụng | Personal + Multiple Shared Workspaces (Gia đình, Nhóm bạn, Dự án nhóm — < 10 users), **non-SaaS**, Invite-only. |
| **ADR-002** | Kiến trúc Repo & App | Monorepo `pnpm + Turborepo`: `apps/web` (Next.js 15), `apps/api` (NestJS 11 Modular Monolith + Fastify), `packages/shared` (Zod + Types). Greenfield 100%. |
| **ADR-003** | Database & ORM | PostgreSQL 16 + **Drizzle ORM** + `UUIDv7` PKs + `BIGINT` VND + `TIMESTAMPTZ`. Chưa bật RLS ở v1; bảo vệ bằng `WorkspaceGuard` + `WorkspaceScope` + CI Isolation Tests. |
| **ADR-004** | Background Jobs | Dùng **`pg-boss` + `@nestjs/schedule`** trong cùng NestJS process ở v1. Không triển khai Redis/BullMQ riêng. |
| **ADR-005** | Authentication | Self-hosted NestJS Auth (`Argon2id` + JWT 15m + DB Refresh Token Rotation 30d + Google Sign-In). |
| **ADR-006** | Shared Privacy | Cơ chế **Opt-in Free/Busy** trên `workspace_members` để chia sẻ trạng thái bận/rảnh mà ẩn hoàn toàn chi tiết sự kiện cá nhân. |
| **ADR-007** | AI Assistant | Vercel AI SDK Core (`ai`) Provider Abstraction + **Multi-Agent Routing** (Router Flash → Specialist / Planner Pro) + **Tiered Approval** (Auto+Undo vs. Confirm Card) + hoãn `pgvector` sang Phase 5. |
| **ADR-008** | Google Ecosystem | Chỉ tích hợp **Sign-In + Calendar + Sheets/Tasks** (bỏ Gmail & full Drive). Calendar v1: Pull (`syncToken`) + Push-on-create; v2: Two-way webhook. |
| **ADR-009** | Hosting & Storage | Vercel Hobby (Web) + Railway (API + Postgres) + Cloudflare R2 (Files). |

### Cấu trúc thư mục chuẩn để khởi tạo (Phase 0)

```text
project.lifune/
├── apps/
│   ├── web/                    # Next.js 15 App Router + Tailwind v4 + shadcn/ui
│   └── api/                    # NestJS 11 Modular Monolith + Fastify + Drizzle + pg-boss
│       ├── src/
│       │   ├── common/         # Guards, Decorators, ActorContext, Crypto, Filters
│       │   ├── database/       # Drizzle schema/, migrations/, db.module.ts
│       │   └── modules/        # auth, workspaces, tasks, calendar, habits, nutrition,
│       │                       # finance, ai-assistant, google-integrations, jobs, audit
│       └── test/               # isolation/, e2e/
├── packages/
│   └── shared/                 # Zod schemas (DTOs + AI Tool inputs), Enums, Types
├── docs/
│   ├── ARCHITECTURE.md         # Tài liệu kiến trúc chuẩn này
│   ├── roadmap-progress.json   # Single Source of Truth cho trang /roadmap
│   ├── openapi.json            # OpenAPI 3.1.0 spec cho trang /api-docs (không dùng Swagger UI)
│   └── lifune-personal-tracker.xlsx # Snapshot Excel ban đầu
├── scripts/
│   └── check-progress-updated.mjs # Soft pre-commit reminder cập nhật roadmap-progress.json
├── .githooks/
│   └── pre-commit
├── AGENTS.md                   # Quy ước kiến trúc, nghiệp vụ & bắt buộc cập nhật tiến độ cho AI
├── docker-compose.yml          # Local PostgreSQL 16 + Mailpit
├── turbo.json
└── pnpm-workspace.yaml
```

---

## 16. Core Business Rules (9 Luật Nghiệp vụ Cốt lõi)

Toàn bộ các module nghiệp vụ ở Phase 1 → Phase 6 **bắt buộc** tuân thủ 9 luật đã thống nhất dưới đây:

1. **Finance — 3 loại giao dịch (`INCOME` / `EXPENSE` / `TRANSFER`):** Chuyển tiền nội bộ giữa các ví (`TRANSFER`) cập nhật số dư 2 ví nhưng **KHÔNG** tính vào tổng Thu/Chi hay Ngân sách. Tách bạch Ví cá nhân (`Personal Workspace`) và Quỹ/Chi phí chung (`Shared Workspace`).
2. **Finance — Chu kỳ Ngân sách cố định:** Tính cố định **100% theo tháng dương lịch** (ngày 01 → ngày cuối tháng).
3. **Habits — Streak linh hoạt & Tick bù:** Hỗ trợ cả `DAILY` và `WEEKLY_TARGET` / ngày cố định trong tuần (ví dụ: Tập gym T2/T4/T6 — ngày nghỉ **không** làm gãy Streak). Cho phép **tick bù ngày hôm qua** theo múi giờ `Asia/Ho_Chi_Minh`.
4. **Shared Habits — Theo từng thành viên:** Sử dụng `UNIQUE (habit_id, user_id, log_date)` — mỗi thành viên tự tick phần của chính mình và xem được tiến độ/Streak của nhau cạnh nhau để tạo động lực.
5. **Nutrition — Khẩu phần & Snapshot lịch sử:** Bảng `foods` hỗ trợ linh hoạt theo `100g` hoặc theo khẩu phần (`serving`). Mọi lần ghi bữa ăn bắt buộc **snapshot cứng** `calories, protein, carbs, fat` vào `meal_items` để việc sửa công thức món ăn về sau không làm sai lệch lịch sử cũ.
6. **Ranh giới Workspace theo Module:** `Nutrition` & `Body Tracking` chỉ tồn tại ở **Personal Workspace** (riêng tư 100%). `Tasks`, `Calendar`, `Habits`, `Finance`, `Notes`, và `AI` hoạt động ở cả Personal và Shared Workspace.
7. **Tasks ↔ Calendar — Không nhân đôi dữ liệu:** Task có `dueDate` tự hiển thị dạng chip/overlay trên Calendar (không tạo bản ghi trùng lặp). Chỉ khi người dùng chủ động bấm **Time-block lên lịch** (chọn khung giờ cụ thể) mới tạo `calendar_event` thật gắn `linkedTaskId` và có thể đẩy lên Google Calendar.
8. **AI Smart Defaults & Ngưỡng xác nhận:** Khi thiếu tên ví, AI tự chọn **Ví mặc định**. Với món ăn chưa có trong thư viện `foods`, AI tự ước lượng Calo/Macros và gắn nhãn `AI ước lượng`. Ngưỡng giao dịch lớn bắt buộc thẻ Confirm Card (Tier 2) mặc định `>= 2.000.000 VND`.
9. **Shared Workspace & Xóa dữ liệu:** Khi một thành viên rời Shared Workspace, toàn bộ dữ liệu chung (chi tiêu, task, dự án) vẫn được giữ nguyên. Mọi thao tác xóa nghiệp vụ áp dụng **Soft Delete** (`deletedAt`, khôi phục được trong 30 ngày).
