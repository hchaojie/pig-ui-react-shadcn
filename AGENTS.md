# AGENTS.md — Pig UI React (shadcn/ui + Base UI) 架构与开发指南

> 本项目是将开源企业级 RBAC 中后台前端 [`pig-mesh/pig-ui`](https://github.com/pig-mesh/pig-ui)（Vue 3 + Element Plus）重构为 **React 19 + shadcn/ui v4 (`@base-ui/react` `base-nova` 风格) + Tailwind CSS v4 (OKLCH)** 技术栈的现代化前端工程，严格保留原项目的**系统架构、4 套布局体系、多页签缓存与草稿保护、RBAC 动态路由及 Pig 后端通信/加解密协议**，并融合现代 shadcn 后台最佳实践。

---

## 1. 权威架构文档索引

动手编写任何模块前，请先查阅以下两份架构规范：

1. **[docs/architecture/01-architecture-blueprint.md](docs/architecture/01-architecture-blueprint.md)** — 技术栈无关架构总蓝图（启动水合时序、动态路由二级拍平算法、10 个领域状态、4 套布局几何规范、WorkspaceTabs 状态机、Design Tokens、OAuth2 + AES/SM4 通信协议与业务模块全景）。
2. **[docs/architecture/02-react-shadcn-mapping.md](docs/architecture/02-react-shadcn-mapping.md)** — React 19 + shadcn/ui (`@base-ui/react`) + Tailwind v4 技术选型锁定、Element Plus → shadcn/Base UI 组件映射、OKLCH 多套预设主题与 View Transitions 换肤动效、`column.meta` 驱动 DataTable、TanStack Query 工厂模式、`PageContainer`/`StatusStates` 与 5 阶段迁移路线。

---

## 2. 锁定技术栈（未经确认不得随意替换）

| 层级 | 选型 | 版本约束 | 说明 |
| :--- | :--- | :--- | :--- |
| 核心框架 | **React 19 + TypeScript** | `react@^19.0`, `typescript@^5.7` | 原生 `<StrictMode>` 零废弃警告；`@base-ui/react` 原生为 React 19 设计 |
| UI 组件体系 | **shadcn/ui v4 (`base-nova`) + `@base-ui/react` + Lucide React** | `@base-ui/react@^1.10`, 源码级可控 (`src/components/ui/`) | 单包按需导入（`@base-ui/react/dialog` 等），统一 `render={...}` 组合范式，自带 `Combobox`/`NumberField` 与 Floating UI 浮层定位 |
| 构建与包管理 | **Vite + npm** | `vite@^6` | 路径别名统一为 `@/` → `src/` |
| 样式与主题 | **Tailwind CSS v4 + `@tailwindcss/vite` + `tw-animate-css` + CVA + `tailwind-merge`** | `tailwindcss@^4.1` | OKLCH 语义令牌 + `[data-theme="<preset>"]` 多套预设主题 + `.dark`/`[data-theme="dark"]` 暗色 + View Transitions 圆形扩散换肤动效 |
| 表格引擎 | **TanStack Table v8** | `@tanstack/react-table@^8` | `column.meta` 驱动自动筛选工具栏、分面多选、列显隐、排序、树形展开与骨架屏；默认页签局部状态（适配 KeepAlive） |
| 表单与校验 | **React Hook Form + Zod** | `react-hook-form@^7`, `zod@^3` | 结合 shadcn `<Form>` 桥接 Base UI 控件，实现强类型声明式表单与统一校验 |
| 路由 | **React Router v7 (SPA 模式)** | `react-router@^7` | 使用 `HashRouter`（兼容原 `createWebHashHistory`），动态二级扁平路由 + 渲染期同步守卫 |
| 客户端状态 | **Zustand** (`persist` + `immer`) | `zustand@^5` | 承接全部客户端全局状态，彻底消除原项目 `mittBus` |
| 服务端状态 & HTTP | **TanStack Query v5 + Axios + qs** | `@tanstack/react-query@^5`, `axios@^1.7` | 采用 `queryOptions()` / `mutationOptions()` 工厂模式 + `useTable` / `useDict` / `useParam`；启动配置走原生 `axios` |
| 通知与反馈 | **Sonner** + **Base UI AlertDialog / Dialog** | `sonner@^2` | 轻提示用 Sonner，424 过期与脏表单确认一律用声明式 `<AlertDialog>`（严禁命令式 `ReactDOM.render`） |
| 扩展专业组件 | **`react-resizable-panels` + `input-otp` + `recharts` + `react-dropzone` + `cmdk` + `@dnd-kit`** | 成熟稳定版 | 可拖拽分栏（部门/字典）、短信 OTP、首页工作台图表、文件拖拽上传、全局命令面板（菜单+动作）、页签拖拽 |
| 国际化 | **i18next + react-i18next** | `i18next@^24`, `react-i18next@^15` | `lowerCaseLng: true` + `initImmediate: false` 同步预热缓存 + 原生 `axios` 拉取 `/admin/system/config` 远程合并 |
| 安全与存储 | **crypto-js + sm-crypto + js-cookie + dayjs + nprogress** | 与 Pig 后端 100% 字节级兼容 | AES-128-CFB/NoPadding (IV=Key) + 国密 SM4 + Cookie/Session/Local 三层存储 |
| 测试与验收 | **Vitest + React Testing Library** | `vitest@^3` | 原生 ESM 零 hack 单测与组件集成测试 |

---

## 3. 不可违背的 8 条架构红线（Invariants）

1. **启动水合顺序与接口不可错**：必须先同步读本地缓存的远程 i18n，再通过**原生 `axios.get`** 请求 **`/admin/system/config`**（绝不走全局 424 拦截器），同时水合远程词条与 `siteConfig`（登录方式、验证码类型、密码规则、反调试、Clarity）。
2. **渲染期同步鉴权 + URL Token 直达**：路由守卫必须优先解析 URL query 中的 `access_token` / `refresh_token`，清旧会话、写新 Token、`replace` 移除参数后直达；未登录访问受保护路径时**在渲染期直接返回 `<Navigate to="/login" replace />`**，禁止先挂载 `<Layout>` 再跳转。
3. **三层存储与无前缀 Cookie 契约**：`Local`/`Session` 统一加 `${appName}${appVersion}:` 前缀；唯独 `token`、`refresh_token`、`deptId` 必须同步写入**无前缀 Cookie**（读时优先 Cookie）。
4. **后端路由两级拍平 + 布局内 404/401**：多级菜单树存入 `routesList` 供导航渲染；注册到路由器的业务路由全部拍平为 `/` 的直接子路由；已登录态的 404/401 必须落在 `/` Layout 内部。
5. **四套布局与精确断点**：默认 `classic`（`/home` 时隐藏 Aside 与 TagsView，开启 `isClassicSplitMenu` 时顶栏一级+侧栏二级）；支持 `defaults`/`classic`/`transverse`/`columns` 热切；视口 `< 1000px` 强制降级移动端 Sheet 抽屉。
6. **多页签缓存、Iframe 保活与脏表单拦截**：Iframe 缓存页签必须保持 DOM 挂载仅切换可见性；脏表单通过 `useTabDraft(isDirty)` 拦截关页签/刷新/跳页/切换共享页签/`beforeunload`；**表格筛选默认采用页签内局部状态**，避免多页签 KeepAlive 下 URL 参数互串。
7. **HTTP 协议 100% 字节级对齐 Pig 后端**：
   - GET 数组参数 `qs.stringify(params, { arrayFormat: 'repeat' })`；
   - `VITE_IS_MICRO !== 'true'` 时按 `adaptationUrl` 将首段服务名重写为 `/admin`；
   - `Enc-Flag` 缺省时按环境变量走 AES-CFB 或 SM4 透明加解密；响应 `data.encryption`（含错误响应）自动解密；
   - `data.code === 1` 视为业务异常抛出；HTTP `423` 提示演示只读；HTTP `424` 仅对**非 `skipToken` 请求**弹出声明式 `<AlertDialog>`，确认后清会话、重置路由并跳 `#/login`；
   - 字典列表接口为 `GET /admin/dict/list`；密码过期修改接口为 `PUT /admin/register/password`；
   - 登录后挂载 `CheckToken` 每 60s 巡检，剩余 ≤ 30min 带锁自动 `refresh_token`。
8. **禁止引入全局事件总线**：原 `mittBus` 事件全部改为 Zustand Store 派生状态或 Action，禁止新增 `mitt` / `EventEmitter`。

---

## 4. 目录结构规范

```text
src/
├── api/                 # 按后端服务划分的底层请求模块 (login/ admin/ daemon/ gen/) + Query 工厂，禁止组件内直写 axios
├── assets/              # 静态资源与自定义 SVG 图标
├── components/
│   ├── ui/              # shadcn/ui v4 (@base-ui/react) 原子组件 (button, loading-button, card, dialog, alert-dialog, sheet, dropdown-menu, context-menu, table, form, tabs, command, combobox, select, input, input-otp, number-field, switch, badge, tooltip, popover, scroll-area, separator, resizable, chart, file-uploader...)
│   ├── data-table/      # column.meta 驱动通用表格组件 (DataTable, DataTableToolbar, DataTableFacetedFilter, DataTableViewOptions, DataTablePagination, DataTableSkeleton)
│   ├── layout/          # PageContainer（统一滚动/标题/权限壳）与 StatusStates（404/403/500/空态）
│   └── business/        # Pig 通用业务组件 (AuthGuard, AppIcon, DictTag, DictSelect, DelWrap, QueryTree, Verifition, StrengthMeter, CheckToken)
├── config/              # 环境变量封装与常量配置
├── features/            # 复杂业务域垂直切片（schemas/, columns.tsx, queries.ts, 表单抽屉/弹窗等），由 views/ 轻量入口挂载
├── hooks/               # 通用 Hooks (useDataTable, useTable, useDict, useParam, useAuth, useTabDraft)
├── i18n/                # i18next 实例、本地词条与 /admin/system/config 远程水合逻辑
├── layout/              # 四套布局外壳 (defaults/ classic/ transverse/ columns/) + Header/Aside/ColumnsAside/TagsView/SettingsSheet/LockScreen/KeepAliveOutlet/CommandSearch
├── lib/                 # cn()、theme-transition.ts（View Transitions 圆形扩散换肤）与通用工具
├── router/              # 动态路由拍平转换器、同步鉴权守卫与 AppRouter
├── stores/              # Zustand Stores (themeConfig, userInfo, siteConfig, routesList, workspaceTabs, dict, param, msg)
├── theme/               # Tailwind v4 globals.css、OKLCH 多套预设主题 (themes/*.css) 与 TagsView 3套风格样式
├── types/               # 全局与领域 TypeScript 类型定义（含 TanStack Table ColumnMeta 声明扩展）
├── utils/               # request.ts, apiCrypto, passwordCrypto, crypto, color, storage, url, passwordRule
└── views/               # 业务路由入口页，与后端菜单路径严格对齐 (login/ home/ admin/ tools/ gen/ error/)
```

---

## 5. `@base-ui/react` + Tailwind v4 开发特别注意事项

- **禁止混用 Radix `asChild`**：所有触发器组合一律使用 Base UI 的 **`render={<Button ... />}`** 或 `render={(props, state) => ...}`，不引入任何 `@radix-ui/*` 包。
- **Base UI 分组标签上下文约束**：`@base-ui/react` 中的 `GroupLabel`（如 `DropdownMenuLabel`、`SelectLabel`）必须放在对应的 `Group`（如 `DropdownMenuGroup`、`SelectGroup`）内部，否则运行时会抛出 `Base UI error #31`（缺少 `MenuGroupContext`）。
- **Base UI 事件签名与 `null` 值处理**：`Select` / `Tabs` 的 `onValueChange` 签名为 `(value, eventDetails)`，`Select` 允许 `null` 值；`Checkbox` / `Switch` 的 `onCheckedChange` 签名为 `(checked, eventDetails)`；这些差异应在 `components/ui/*` 和表单桥接层做好类型收口。
- **OKLCH 语义令牌 + 预设主题 + 自定义主色**：
  - 业务代码统一使用 Tailwind 语义类（`bg-background`、`bg-card`、`text-foreground`、`text-muted-foreground`、`border-border`、`bg-primary`、`text-primary-foreground`）；
  - 主题预设通过 `document.documentElement.dataset.themePreset`（`[data-theme-preset="pig|vercel|supabase|claude"]`）与暗色标志 `.dark` / `[data-theme="dark"]` 独立正交控制；
  - 切换暗色模式或预设主题时调用 `startThemeTransition(apply, event)`，触发 View Transitions 圆形扩散动画（不支持的浏览器自动无感降级）。
- **单滚动容器原则**：所有业务页面统一包裹 `<PageContainer>`，禁止页面与 Layout 出现双层纵向滚动条。

---

## 6. 工作流与质量门禁

- **云端 CI 编译与测试（禁止本地编译）**：本项目**不在本地执行编译与测试**，所有类型检查（`npm run typecheck`）、代码规范检查（`npm run lint`）、单元测试（`npm run test`）与生产构建（`npm run build`）统一由 **GitHub Actions**（[`.github/workflows/ci.yml`](.github/workflows/ci.yml)）在每次 `push` / `pull_request` 时自动执行与验证。
- **按阶段增量交付与推送**：严格遵循 `docs/architecture/02-react-shadcn-mapping.md` 的 Phase 1 → Phase 5 顺序，每完成一个阶段执行一次 Git commit 并 `git push` 到远端分支，交由 GitHub Actions 完成编译与测试验收；若 CI 失败需及时定位修复后再推进下一阶段。
- **测试覆盖**：任何涉及存储前缀/Cookie、AES/SM4 加解密、URL 单体/微服务重写、424/`skipToken` 拦截、路由拍平、多页签草稿保护、`column.meta` 表格筛选与业务 CRUD 的模块都必须配套 Vitest 单元测试或组件集成测试，随代码提交由 GitHub Actions 自动运行。
