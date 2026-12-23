# React 19 + shadcn/ui (`@base-ui/react`) + Tailwind v4 技术选型与架构映射方案

> 本文档将 [01-architecture-blueprint.md](01-architecture-blueprint.md) 中的架构规范映射到 **React 19 + shadcn/ui v4 (`@base-ui/react` `base-nova`) + Tailwind CSS v4 (OKLCH) + TanStack Table v8 + TanStack Query v5 + React Hook Form + Zod + Sonner** 工程体系，融合现代 shadcn 后台最佳实践（`column.meta` 自动筛选表格、`queryOptions` 工厂、`PageContainer`/`StatusStates`、多套 OKLCH 预设主题与 View Transitions 圆形扩散换肤动效），提供完整依赖清单、组件映射与 5 阶段实施计划。

---

## 1. 完整技术栈选型与版本锁定

| 类别 | 选定库 | 建议版本 | 选型理由 |
| :--- | :--- | :--- | :--- |
| **核心框架** | `react`, `react-dom`, `typescript` | `^19.0.0`, `^5.7.2` | 全新生态原生兼容 React 19 + `<StrictMode>`，零 `findDOMNode` / `ReactDOM.render` 历史债务 |
| **UI 原语与体系** | `shadcn/ui v4 (base-nova)` + `@base-ui/react` + `class-variance-authority` + `clsx` + `tailwind-merge` | `@base-ui/react@^1.10` | 单包按需导入、无 Radix `asChild` Ref 坑（统一 `render={...}`）、原生自带 `Combobox`/`NumberField` 与 Floating UI 浮层定位 |
| **图标体系** | `lucide-react` | `^0.475` | 按需 Tree-shaking；通过 `<AppIcon>` 兼容 Pig 后端 `ele-*` / `iconfont` 图标名 |
| **构建工具** | `vite`, `@vitejs/plugin-react` | `^6.0`, `^4.3` | 极速 HMR、原生 ESM 与按模块自动拆包 |
| **样式与动画** | `tailwindcss`, `@tailwindcss/vite`, `tw-animate-css` | `^4.1` | Tailwind CSS v4 原生 `@theme inline` + OKLCH 语义令牌 + `@custom-variant dark`，零旧版 `tailwind.config.js` 样板 |
| **表格引擎** | `@tanstack/react-table` | `^8.20` | 成熟稳定；通过扩展 `ColumnMeta` 实现 `column.meta` 自动生成筛选栏、分面多选、日期筛选与列显隐 |
| **表单与校验** | `react-hook-form`, `@hookform/resolvers`, `zod` | `^7.54`, `^3.9`, `^3.24` | 声明式 Schema 校验、高性能非受控输入，封装适配 Base UI 控件的 shadcn `<Form>` |
| **路由引擎** | `react-router` | `^7.1` | SPA `HashRouter` 模式，兼容原项目 Hash 路由，原生无 v7 future flag 警告 |
| **客户端全局状态** | `zustand`, `immer` | `^5.0`, `^10.1` | 承接全部客户端 Store，彻底替代 Pinia 与 `mittBus` |
| **服务端状态 & HTTP** | `@tanstack/react-query`, `axios`, `qs` | `^5.66`, `^1.7`, `^6.13` | `queryOptions()` / `mutationOptions()` 工厂模式 + 字节级对齐 Pig 后端的 Axios 拦截器 |
| **通知与命令面板** | `sonner`, `cmdk` | `^2.0`, `^1.0` | Sonner 替代 `ElMessage`/`ElNotification`；`cmdk` 实现增强版 `Ctrl+K`（菜单跳转 + 快捷换肤/切布局/锁屏/清缓存） |
| **增强专业组件** | `react-resizable-panels`, `input-otp`, `recharts`, `react-dropzone` | 最新稳定版 | 可拖拽分栏（用户部门树/字典明细）、短信 OTP 输入、首页统计图表（配 shadcn `chart`）、拖拽文件上传 |
| **拖拽排序** | `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities` | `^6.3`, `^9.0` | TagsView 页签拖拽排序与菜单排序 |
| **国际化** | `i18next`, `react-i18next` | `^24.2`, `^15.4` | `lowerCaseLng: true` + `initImmediate: false` 同步预热缓存 + 原生 `axios` 拉取 `/admin/system/config` 远程合并 |
| **加密与存储** | `crypto-js`, `sm-crypto`, `js-cookie`, `dayjs`, `nprogress` | 与原项目协议一致 | AES-128-CFB/NoPadding (IV=Key) + SM4 + 三层存储（`token`/`refresh_token`/`deptId` 双写无前缀 Cookie） |
| **测试与代码规范** | `vitest` (`^3.0`), `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`, `eslint` | 最新稳定版 | Vitest 3 原生支持 Vite 6，无需任何 CJS/ESM 补丁 |

---

## 2. Element Plus → shadcn/ui (`@base-ui/react`) 组件映射表

| 原 `pig-ui` (Element Plus) | React + shadcn/ui (`@base-ui/react`) 对应实现 | 说明 |
| :--- | :--- | :--- |
| `el-button` | `ui/button` + `ui/loading-button` | CVA variants (`default/secondary/outline/ghost/destructive/link`)，`LoadingButton` 内置防连点 Spinner |
| `el-card` | `ui/card` (`Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardAction`, `CardContent`, `CardFooter`) | 统一圆角、边框与微阴影 Token |
| `el-dialog` | `ui/dialog` (`@base-ui/react/dialog`) | `Backdrop` + `Popup` 封装，用于业务新增/编辑弹窗、代码预览弹窗 |
| `ElMessageBox.confirm` | `ui/alert-dialog` (`@base-ui/react/alert-dialog`) | **声明式组件**承接 424 令牌过期与脏表单丢弃确认，彻底告别 `ReactDOM.render` |
| `el-popconfirm` | `ui/popover` 或 `ui/alert-dialog` 封装为 `business/DelWrap` | 删除二次确认气泡/弹框 |
| `el-drawer` | `ui/sheet` (`@base-ui/react/dialog` 侧滑变体) | 右侧 280px `SettingsSheet` 与 `<1000px` 移动端侧栏抽屉 |
| `ElMessage` / `ElNotification` | `sonner` (`<Toaster />` + `toast.success/error/warning/info`) | 自动跟随亮/暗模式 |
| `el-dropdown` | `ui/dropdown-menu` (`@base-ui/react/menu`) | 用户菜单、语言切换、横向导航子菜单（`Positioner` + `Popup`） |
| `TagsView` 右键菜单 | `ui/context-menu` (`@base-ui/react/context-menu`) | 每个页签右键原生触发 6 项菜单动作 |
| `el-tabs` | `ui/tabs` (`@base-ui/react/tabs`) | 登录方式切换、代码预览多文件 Tab（顶部 `TagsView` 保持专用组件还原 3 套风格） |
| `el-table` + `el-pagination` + `RightToolbar` | `@tanstack/react-table` + `data-table/*` (`DataTable`, `DataTableToolbar`, `DataTableFacetedFilter`, `DataTableViewOptions`, `DataTablePagination`, `DataTableSkeleton`) | 基于 `column.meta` 自动生成筛选器、多选分面过滤、列显隐与加载骨架 |
| `el-form` / `el-input` / `el-select` / `el-input-number` / `el-switch` / `el-checkbox` / `el-radio` / `el-slider` | `react-hook-form` + `zod` + `ui/{form,input,textarea,select,combobox,number-field,switch,checkbox,radio-group,slider,label}` | 全面基于 `@base-ui/react` 原语，原生获得 `Combobox` 与 `NumberField` |
| 短信验证码输入 | `ui/input-otp` (`input-otp`) | 短信登录 6 位 OTP 验证码输入 |
| 左右分栏（用户/部门、字典/明细） | `ui/resizable` (`react-resizable-panels`) | 支持鼠标拖拽调整左树/右表分栏宽度，移动端自动堆叠 |
| 首页统计图表 | `ui/chart` (`recharts`) | 首页工作台访问趋势 / 系统指标可视化卡片，自动响应 OKLCH 主题色 `--chart-1..5` |
| 文件上传 / Excel 导入 | `ui/file-uploader` (`react-dropzone`) | 拖拽上传、类型/大小校验与进度展示 |
| `el-tag` / `el-badge` | `ui/badge`（封装 `business/DictTag`） | 映射 `success/warning/danger/info/primary` 语义变体 |
| `el-tooltip` | `ui/tooltip` (`@base-ui/react/tooltip`) | 根部包裹 `<Tooltip.Provider>` |
| `el-avatar` / `el-breadcrumb` / `el-scrollbar` | `ui/avatar` (`@base-ui/react/avatar`)、`ui/breadcrumb`、`ui/scroll-area` (`@base-ui/react/scroll-area`) | 完整无障碍支持 |
| `el-color-picker` | 原生 `<input type="color">` + 预设色板 + Hex 输入封装 `ui/color-picker` | 零重量级外部依赖 |
| `el-tree` | 自建轻量递归 `<TreeView>`（基于 Tailwind + Lucide + Base UI `Checkbox`） | 支持关键词过滤、展开折叠、单选与角色权限级联勾选 |
| 菜单搜索弹窗 | `cmdk` + `ui/command` | `Ctrl+K` / `⌘+K` 全局命令面板：搜动态菜单 + 切布局 + 切主题 + 亮暗切换 + 锁屏 + 清缓存 |

---

## 3. Tailwind CSS v4 + OKLCH 多套预设主题与 View Transitions 换肤方案

### 3.1 样式架构（Tailwind v4 `@theme inline` + OKLCH）

`src/theme/globals.css` 采用 Tailwind CSS v4 原生语法，无需旧版 `tailwind.config.js`：

```css
@import 'tailwindcss';
@import 'tw-animate-css';

/* 兼容 .dark 与 pig-ui 原版 [data-theme="dark"] 双暗色标记 */
@custom-variant dark (&:is(.dark *, [data-theme='dark'] *));

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive);
  --color-destructive-foreground: var(--destructive-foreground);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);
  --color-chart-1: var(--chart-1);
  --color-chart-2: var(--chart-2);
  --color-chart-3: var(--chart-3);
  --color-chart-4: var(--chart-4);
  --color-chart-5: var(--chart-5);
  --radius-sm: calc(var(--radius) - 2px);
  --radius-md: var(--radius);
  --radius-lg: calc(var(--radius) + 2px);
  --radius-xl: calc(var(--radius) + 6px);
}
```

### 3.2 四套高颜值 OKLCH 预设主题 + 自定义主色

通过 `document.documentElement.dataset.themePreset`（`[data-theme-preset="<id>"]`）与暗色开关（`.dark` + `data-theme="dark"`）正交组合，内置 4 套开箱即用的预设主题（定义在 `src/theme/themes/`）：

| 预设 ID | 名称 | 浅色风格 | 暗色风格 |
| :--- | :--- | :--- | :--- |
| `pig`（默认） | **Pig Slate** | 精准对齐 `pig-ui` Slate 浅灰底 + 品牌蓝 `#2E5CF6` (`oklch(0.546 0.245 262.881)`) | 精准对齐 `pig-ui` Twitter Dim (`#15202b` / `#1e2732` / `#1d9bf0`) |
| `vercel` | **Vercel Minimal** | 纯白画布 + 极简中性灰 + 纯黑主按钮 | 极黑画布 + 高对比纯白主按钮 |
| `supabase` | **Supabase Emerald** | 柔和冷灰画布 + 翡翠绿主色 | 深碳灰画布 + 霓虹翡翠绿 |
| `claude` | **Claude Warm** | 暖羊皮纸底色 + 陶土橙主色 | 暖深褐炭底色 + 柔和暖橙 |

同时完整保留 `themeConfig.primary` 任意 Hex 自定义主色能力：修改 `primary` 时实时覆盖 `--primary`、`--ring` 与 `--next-color-primary*` 色阶，且同时兼容所有预设。

### 3.3 View Transitions 圆形扩散换肤动效

在 `src/lib/theme-transition.ts` 封装 `startThemeTransition(apply, origin?)`：
- 点击暗黑模式按钮或主题预设色块时，读取鼠标坐标 `(clientX, clientY)`，计算到视口最远角的半径 `maxRadius`；
- 浏览器支持 `document.startViewTransition` 且未开启 `prefers-reduced-motion` 时，通过 `::view-transition-new(root)` 的 `clip-path: circle(0px at X Y) → circle(R at X Y)` 播放 400ms 丝滑圆形扩散动画；
- 不支持的浏览器或测试环境直接同步执行 `apply()`，零报错无感降级。

---

## 4. 核心工程架构与组件模式

### 4.1 `column.meta` 驱动的 DataTable 引擎

在 `src/types/table.d.ts` 扩展 `@tanstack/react-table` 的 `ColumnMeta`：

```ts
declare module '@tanstack/react-table' {
  interface ColumnMeta<TData, TValue> {
    label?: string;
    placeholder?: string;
    variant?: 'text' | 'number' | 'select' | 'multiSelect' | 'date' | 'dateRange';
    options?: Array<{ label: string; value: string; count?: number; icon?: React.ComponentType<{ className?: string }> }>;
    unit?: string;
  }
}
```

- **`useDataTable` (`src/hooks/use-data-table.ts`)**：封装分页、排序、列筛选、列显隐、行勾选，**默认使用页签内局部 React 状态**（确保在 `WorkspaceTabs` 多页签 KeepAlive 模式下各页签筛选条件完全隔离，不会污染 URL）。
- **`DataTableToolbar`**：自动读取列配置中的 `enableColumnFilter` + `meta.variant`，自动渲染搜索框、`DataTableFacetedFilter`（多选分面下拉，集成 Pig 字典选项）、日期筛选、重置按钮与 `DataTableViewOptions`（列显隐开关）。
- **`DataTableSkeleton`**：请求加载时展示对齐列宽的骨架占位，避免布局抖动。

### 4.2 Feature 垂直切片 + TanStack Query 工厂模式

- **底层请求**按 Pig 服务划分放在 `src/api/{login,admin,daemon,gen}/`；
- **Query 工厂**采用 TanStack Query v5 官方推荐的 `queryOptions()` / `mutationOptions()` 模式（如 `userQueries.list(params)`、`userMutations.create()`），集中管理 `queryKey`、请求函数与离线演示回退，组件层仅负责调用与 `toast` / `invalidateQueries`；
- **路由入口** `src/views/admin/**/index.tsx` 保持轻量清晰（精确映射后端菜单 `path`），复杂页面的 `columns.tsx`、`schemas.ts`、表单弹窗/抽屉聚合在对应 `src/features/<domain>/` 中。

### 4.3 统一 `PageContainer` + `StatusStates`

- **`PageContainer` (`src/components/layout/page-container.tsx`)**：
  - 统一页面唯一纵向滚动容器（位于 `KeepAliveOutlet` 内），彻底避免后台常见的双滚动条；
  - 内置 `pageTitle`、`pageDescription`、`pageHeaderAction`、`scrollable`、`isLoading`（骨架态）与 `access`（对接 `hasAuth()`，无权限时自动渲染 `<ForbiddenState />`）。
- **`StatusStates` (`src/components/layout/status-states.tsx`)**：
  - 统一高审美 `NotFoundState (404)`、`ForbiddenState (401/403)`、`ErrorState (500 + 重试回调)`、`EmptyState` 组件。

### 4.4 增强版 `Ctrl+K` 全局命令面板 (`CommandSearch`)

基于 `cmdk` + Base UI `Dialog` 封装，支持 `Ctrl+K` / `⌘+K` 全局呼出，分组提供：
1. **菜单导航**：模糊搜索 `routesList` 中全部已授权动态路由并直达；
2. **快捷操作**：一键切换亮/暗模式（带 View Transitions 动效）、切换 4 套预设主题、切换 4 套布局（`defaults/classic/transverse/columns`）、立即锁屏、清除本地缓存。

### 4.5 同步路由守卫 + 多页签保活 + 草稿保护

- `HashRouter` + 渲染期同步 `AuthRouteGuard`（URL Token 直达剥离 + 未登录零闪屏重定向）；
- `<KeepAliveOutlet />` 支持普通页签 DOM 保活 + Iframe 隐藏保活 + key 递增强刷；
- `TagsView` 结合 `@dnd-kit/sortable` + Base UI `<ContextMenu>` 还原 3 套页签风格（含 Chrome 弧形标签 `tags-style-five`）与右键 6 动作；
- `useTabDraft(isDirty)` 配合根级声明式 Base UI `<AlertDialog>` 与 `beforeunload` 拦截 7 个退出/切换触点。

---

## 5. 五阶段实施路线与验收标准（本地每阶段独立 Commit）

| 阶段 | 核心交付物 | 验收门禁 |
| :--- | :--- | :--- |
| **Phase 1：底座与 shadcn/Base UI 基础层** | Vite 6 + React 19 + Tailwind CSS v4 + `@base-ui/react` 核心原子组件（`Button/LoadingButton/Card/Input/InputOTP/NumberField/Select/Combobox/Switch/Badge/Dialog/AlertDialog/Sheet/DropdownMenu/ContextMenu/Tabs/Table/Tooltip/Avatar/Breadcrumb/Separator/Label/Checkbox/RadioGroup/Slider/ScrollArea/Resizable/Command/Chart/FileUploader` + `Sonner`）；OKLCH 4 套预设主题 + View Transitions 换肤动画；三层存储；AES/SM4 协议；Axios 拦截器（含 `skipToken` 424 保护）；原生 axios `/admin/system/config` 启动水合；`PageContainer` + `StatusStates` | `typecheck` + `lint` + Vitest 单测（存储、加解密、URL 重写、HTTP 拦截、远程水合、主题预设/View Transitions）+ `vite build` 全通过，控制台零警告 |
| **Phase 2：动态路由与 4 套布局外壳** | `routeTransform` 二级拍平 + 同步 `AuthRouteGuard` + URL Token 直达；`defaults`/`classic`/`transverse`/`columns` 4 套布局；`TagsView`（3 风格 + `@dnd-kit` 拖拽 + Base UI `ContextMenu`）；`KeepAliveOutlet` + `useTabDraft`；`SettingsSheet`（含 4 套预设主题色板 + 布局切换）；增强版 `CommandSearch` (`Ctrl+K`)；`<1000px` 移动端 Sheet；`LockScreen`；`Watermark`；`CheckToken`；`<AuthGuard>` | 路由/页签/权限单测通过；4 套布局 + 4 套主题 + 浅/深色 + `classic` 首页隐藏 Aside/TagsView 全部验证 |
| **Phase 3：登录体系与工作台首页** | `login/` 全登录方式（密码 / `InputOTP` 短信 / 社交 / 注册 / 过期改密 `/admin/register/password` + `AuthRedirect`）+ `Verifition` 验证码 + `StrengthMeter` + `passwordRule`；`error/` 401/404（基于 `StatusStates`）；`home/` 可自定义工作台（含 `recharts` + shadcn `Chart` 统计图表小组件） | 密码规则单测 + 登录/首页组件测试通过，支持实机对接 Pig 后端与离线演示模式双通 |
| **Phase 4：`column.meta` CRUD 引擎与样板间** | `useDataTable` / `useTable` / `useDict` / `useParam` + `data-table/*`（`column.meta` 自动筛选栏 + 分面过滤 + 列显隐 + 骨架屏）+ TanStack Query 工厂模式 + `DictTag`/`DictSelect`/`DelWrap`/`QueryTree`；迁移 **`admin/system/user`**（`Resizable` 部门树+用户表）与 **`admin/system/menu`**（RHF + Zod 弹窗表单 + 脏草稿保护） | CRUD 引擎与样板页组件集成测试通过，完整覆盖分栏拖拽、自动筛选、弹窗校验、权限显隐、批量删除与导出 |
| **Phase 5：全量业务模块迁移** | 迁移 **`admin/system/role`**（权限勾选树）、**`admin/system/dept`**、**`admin/dict`**（`Resizable` 左右联动 `/admin/dict/list`）、**`admin/log`**、**`tools/job-manage`**、**`tools/message`**、**`gen/datasource`**、**`gen/table`**（多文件代码预览与下载） | 全量 8 大业务页集成测试通过，`vite build` 按模块干净拆包、零警告、零错误 |
