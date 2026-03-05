# KOLMeet 專案規則

## 專案概述
KOL 合作市集平台 — 廠商上架商品發布合作，KOL 瀏覽市集申請合作，取得分潤連結導流至廠商官網，平台計算佣金並透過綠界結算。

## 技術棧
- **Framework**: Next.js 16 (App Router + Turbopack)
- **Language**: TypeScript (strict mode)
- **Database**: SQLite via better-sqlite3 + Drizzle ORM
- **Auth**: Auth.js v5 (next-auth@beta) + JWT strategy
- **UI**: Tailwind CSS v4 + shadcn/ui (淺色主題)
- **Validation**: Zod v4
- **IDs**: nanoid
- **Payment**: 綠界 ECPay (test mode)

## 開發指令
```bash
npm run dev          # 啟動開發伺服器 (Turbopack)
npm run build        # 生產環境建置
npm run db:push      # 推送 schema 到 SQLite
npm run db:seed      # 執行種子資料 (npx tsx src/lib/db/seed.ts)
npm run db:studio    # 開啟 Drizzle Studio
```

## 測試帳號
所有密碼皆為 `password123`
| Email | Role |
|-------|------|
| admin@kolmeet.com | admin |
| vendor1@test.com | vendor |
| vendor2@test.com | vendor |
| kol1@test.com | kol |
| kol2@test.com | kol |

## 專案結構
```
src/
├── app/
│   ├── (auth)/          # 登入/註冊頁面 (置中卡片佈局)
│   ├── (dashboard)/     # 角色 dashboard (側邊欄佈局)
│   │   ├── vendor/      # 廠商：商品、合作案、銷售報告、結算
│   │   ├── kol/         # KOL：市集、我的合作、收益
│   │   └── admin/       # 管理員：對帳、結算、用戶管理
│   └── api/             # API Routes
├── components/
│   ├── ui/              # shadcn/ui 元件
│   ├── layout/          # AppSidebar, Topbar
│   ├── collaboration/   # 合作案相關元件
│   └── dashboard/       # StatCard 等
├── lib/
│   ├── db/              # DB 初始化 + schema/ + seed
│   ├── auth.ts          # 完整 Auth (含 DB adapter)
│   ├── auth.config.ts   # Edge-safe Auth (給 middleware 用)
│   ├── constants.ts     # 導航、分類、狀態常數
│   ├── commission.ts    # 佣金計算邏輯
│   └── validations/     # Zod schemas
└── types/               # 型別擴展 (next-auth.d.ts)
```

## 重要開發規則

### Auth 雙檔案模式
- `auth.config.ts` — Edge-safe，不可引入任何 DB/Node.js 模組，僅用於 middleware JWT 驗證
- `auth.ts` — 完整版，含 DrizzleAdapter 和 Credentials authorize 邏輯，用於 API routes
- **middleware.ts 只能引入 auth.config.ts**

### Zod v4 注意事項
- 錯誤存取用 `result.error.issues`，不是 `result.error.errors`
- 使用 `z.safeParse()` 進行驗證

### shadcn/ui 規則
- Toast 通知使用 `sonner`，不要用已棄用的 `toast`
- 新增元件：`npx shadcn@latest add <component-name>`

### DrizzleAdapter
- 因 `@auth/drizzle-adapter` 和 `next-auth@beta` 版本衝突，需用 `as any` 轉型

### 資料庫
- DB 檔案位於 `data/kolmeet.db`（已 gitignore）
- Schema 修改後執行 `npm run db:push`
- 使用 `nanoid` 生成所有 primary key

### API Routes 慣例
- 使用 `auth()` 從 `@/lib/auth` 取得 session
- 角色檢查：`session?.user` 的 `role` 欄位
- 錯誤回傳格式：`{ error: "訊息" }` + 適當 HTTP status code
- 成功回傳格式：直接回傳資料或 `{ success: true }`

### 佣金計算
```
grossCommission = salesAmount × commissionRate
platformFee = grossCommission × 0.2 (平台抽成 20%)
netKolPayout = grossCommission - platformFee
```

### 角色路由
| Role | Dashboard | 登入後導向 |
|------|-----------|-----------|
| vendor | /vendor | /vendor |
| kol | /kol | /kol/marketplace |
| admin | /admin | /admin |

### UI 語言
- 介面使用**繁體中文**
- 程式碼中的變數名稱使用英文

## 環境變數 (.env.local)
```
AUTH_SECRET=         # Auth.js 密鑰
AUTH_URL=            # 應用 URL (開發: http://localhost:3000)
ECPAY_MERCHANT_ID=   # 綠界商店代號 (測試: 3002607)
ECPAY_HASH_KEY=      # 綠界 HashKey
ECPAY_HASH_IV=       # 綠界 HashIV
NEXT_PUBLIC_BASE_URL=# 公開 URL
```

## Git 規則
- 不要提交 `data/` 目錄（SQLite 資料庫）
- 不要提交 `.env*` 檔案
- Commit message 使用英文
