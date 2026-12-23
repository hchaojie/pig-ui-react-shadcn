# Pig UI React (shadcn/ui + Base UI)

[![CI](https://github.com/hchaojie/pig-ui-react-shadcn/actions/workflows/ci.yml/badge.svg)](https://github.com/hchaojie/pig-ui-react-shadcn/actions/workflows/ci.yml)

基于 **React 19 + shadcn/ui v4 (`@base-ui/react`) + Tailwind CSS v4 (OKLCH)** 重构的开源企业级 RBAC 中后台前端，源自 [`pig-mesh/pig-ui`](https://github.com/pig-mesh/pig-ui)，严格保留原项目的**系统架构、4 套布局体系、多页签缓存与脏表单拦截、动态二级路由及 Pig 后端通信/加解密/行为验证码协议**，并融合现代 shadcn 后台工程实践。

---

## 核心特性

- **现代 UI 底座与高审美视觉**
  - 采用 **shadcn/ui v4 (`base-nova`) + `@base-ui/react`** 源码级组件体系，原生适配 React 19，统一 `render={...}` 组合范式。
  - **Tailwind CSS v4 + OKLCH 语义令牌**，内置 4 套预设主题（`Pig Slate` / `Vercel Minimal` / `Supabase Emerald` / `Claude Warm`）+ 任意自定义主色 + 亮/暗双模式，并支持 **View Transitions API 圆形扩散换肤动效**。
  - 采用 shadcn Inset 悬浮主卡片布局，多级侧边栏支持竖向树形引导线与缩进高亮胶囊。
- **完整保留 `pig-ui` 核心工作区架构**
  - **4 套布局热切换**：`defaults`（默认通顶侧栏）、`classic`（经典，支持首页隐藏侧栏/页签与顶栏分割菜单）、`transverse`（横向顶栏）、`columns`（70px 图标分栏 + 悬停预加载）；视口 `< 1000px` 自动降级移动端抽屉。
  - **多页签保活与草稿防丢**：`WorkspaceTabs` 支持 3 套页签风格、`@dnd-kit` 拖拽排序、右键 6 项快捷动作、KeepAlive 普通页签 & Iframe 保活，以及 `useTabDraft` 脏表单关闭/刷新/跳页拦截。
  - **增强版 `Ctrl+K` 命令面板**：支持模糊搜索动态路由菜单，并一键切换主题、布局、暗黑模式、锁屏与清理缓存。
- **100% 字节级对齐 Pig 后端协议**
  - **启动水合**：同步预热本地远程 i18n 缓存，再通过原生 `axios` 请求 `GET /admin/system/config` 水合词条与站点全局配置（避免未登录触发 424 拦截）。
  - **安全认证与行为验证**：完整对接 OAuth2（密码登录 / 钉钉 & 企业微信第三方授权 / 账号注册 / 过期强制改密 `/admin/register/password` / `CheckToken` 60s 自动续期），以及后端生成图片的 **AJ-Captcha 行为验证**（`/auth/code/create` + `/auth/code/check`，`clickWord` 点选 / `blockPuzzle` 滑块拼图 AES-ECB-PKCS7 加密 / `math` 图形码）。
  - **加解密与多部署适配**：支持登录密码 AES-128-CFB/SM4 加密、全站报文透明加解密（`Enc-Flag` 跳过）、单体/微服务 URL 自动重写（`VITE_IS_MICRO`）、三层存储（`token`/`refresh_token`/`deptId` 双写无前缀 Cookie）与声明式 HTTP 424 过期弹窗。
  - **离线演示模式**：登录页内置“离线演示模式免密体验”，无后端环境亦可完整体验全部布局与业务模块。
- **高效 CRUD 与已迁移业务模块**
  - **`column.meta` 驱动 DataTable**：基于 TanStack Table v8 自动生成文本搜索、多选分面筛选、列显隐与加载骨架（默认页签内局部状态，完美适配多页签 KeepAlive）。
  - **TanStack Query v5 工厂模式**：采用 `queryOptions` / `mutationOptions` 分离数据请求与 UI 副作用。
  - **已迁移模块**：登录与工作台首页（Recharts 可视化图表 + 自定义小组件）、个人中心、用户管理（`Resizable` 部门树+用户表）、菜单管理、角色管理（权限树分配）、部门管理、字典管理（`Resizable` 左右联动）、日志管理、定时任务、消息与公告中心（含拖拽附件上传）、数据源管理、代码生成表（多文件在线代码预览与复制）。

---

## 技术栈

| 层级 | 选型 |
| :--- | :--- |
| 核心框架 | React 19 + TypeScript 5.8 + Vite 6 |
| UI 原语与组件 | shadcn/ui v4 (`@base-ui/react`) + Lucide React |
| 样式与主题 | Tailwind CSS v4 (`@tailwindcss/vite`) + `tw-animate-css` + OKLCH |
| 路由与状态 | React Router v7 (`HashRouter`) + Zustand 5 + TanStack Query v5 |
| 表格与表单 | TanStack Table v8 + React Hook Form + Zod |
| 增强交互组件 | `cmdk` · `sonner` · `recharts` · `react-resizable-panels` · `react-dropzone` · `@dnd-kit` |
| 安全与通信 | Axios + `qs` + `crypto-js` (AES-CFB / AES-ECB) + `sm-crypto` (SM4) + `js-cookie` + `i18next` |
| 测试与 CI | Vitest 3 + React Testing Library + ESLint 9 + GitHub Actions |

---

## 目录结构

```text
├── .github/workflows/ci.yml   # GitHub Actions 云端类型检查、Lint、单测与构建流水线
├── docs/architecture/         # 架构迁移蓝图与 React + shadcn 映射规范
├── AGENTS.md                  # 架构红线、Base UI 约定与开发协作指南
└── src/
    ├── api/                   # 按后端服务划分的接口模块与 Query 工厂 (login/ admin/ daemon/ gen/)
    ├── components/
    │   ├── ui/                # shadcn/ui v4 (@base-ui/react) 原子基础组件
    │   ├── data-table/        # column.meta 驱动通用表格组件套件
    │   ├── layout/            # PageContainer、StatusStates (404/403/500)、ErrorBoundary
    │   └── business/          # Pig 业务组件 (Verifition, AuthGuard, DictTag, QueryTree, DelWrap...)
    ├── config/                # 运行时环境变量封装
    ├── features/              # 业务域垂直切片 (schemas, 表单弹窗等)
    ├── hooks/                 # useDataTable, useDict, useParam, useAuth, useTable
    ├── i18n/                  # i18next 配置、本地词条与远程 /admin/system/config 水合
    ├── layout/                # 4 套布局外壳、Header、SidebarMenu、TagsView、KeepAliveOutlet、CommandSearch、SettingsSheet
    ├── lib/                   # cn() 与 View Transitions 换肤动效
    ├── router/                # 后端动态路由两级拍平转换与同步鉴权守卫
    ├── stores/                # Zustand 全局状态 (themeConfig, userInfo, siteConfig, routesList, workspaceTabs, dict, msg)
    ├── theme/                 # Tailwind v4 globals.css 与 4 套 OKLCH 预设主题
    ├── utils/                 # request, apiCrypto, passwordCrypto, crypto, storage, url, color, passwordRule
    ├── views/                 # 业务页面路由入口 (login/ home/ personal/ admin/ tools/ gen/ error/)
    └── __tests__/             # Vitest 单元测试与组件集成测试
```

---

## 快速开始

### 1. 环境要求

- Node.js `>= 20`（推荐 `22 LTS`）
- npm `>= 10`

### 2. 安装与启动开发服务

```bash
git clone git@github.com:hchaojie/pig-ui-react-shadcn.git
cd pig-ui-react-shadcn
npm install
npm run dev
```

启动后访问 `http://localhost:8888`。

- **对接本地 Pig 后端**：默认代理 `/api` → `http://localhost:9999`，可在 `.env.development` 中修改 `VITE_ADMIN_PROXY_PATH`。
- **无后端快速预览**：在登录页点击 **「离线演示模式免密体验」** 即可直接进入完整工作台。

### 3. 常用环境变量（`.env`）

| 变量名 | 默认值 | 说明 |
| :--- | :--- | :--- |
| `VITE_PORT` | `8888` | 开发服务器端口 |
| `VITE_API_URL` | `/api` | 接口请求前缀 |
| `VITE_ADMIN_PROXY_PATH` | `http://localhost:9999` | 开发代理指向的 Pig 网关/后端地址 |
| `VITE_IS_MICRO` | `true` | `true` 为微服务模式；`false` 为单体模式（自动将首段服务路径重写为 `/admin`） |
| `VITE_PWD_ENC_TYPE` | `AES` | 登录密码加密方式（`AES` / `SM4`） |
| `VITE_PWD_ENC_KEY` | `thanks,pig4cloud` | 密码加密密钥（与后端 `security.encode-key` 保持一致） |
| `VITE_API_ENC_ENABLED` | `false` | 是否开启全站 API 报文加解密 |
| `VITE_SM4_ENC_KEY` | 空 | 配置 32 位 HEX 密钥后自动启用国密 SM4 报文加解密 |

---

## 构建与质量验证（GitHub Actions CI）

本项目通过 [`.github/workflows/ci.yml`](.github/workflows/ci.yml) 在每次 `push` / `pull_request` 到 `main` 时自动执行全套质量门禁：

| 命令 | 说明 |
| :--- | :--- |
| `npm run typecheck` | TypeScript 严格模式类型检查 (`tsc -b --noEmit`) |
| `npm run lint` | ESLint 9 + React Hooks 代码规范检查 |
| `npm run test` | Vitest 单元测试与组件集成测试（存储、加解密、HTTP 拦截、行为验证码、动态路由、多页签、CRUD 与全量业务模块） |
| `npm run build` | 生产构建 (`tsc -b && vite build`) |

---

## 架构文档

- [AGENTS.md](AGENTS.md) — 项目技术栈锁定、8 条架构红线、Base UI 约定与开发工作流
- [docs/architecture/01-architecture-blueprint.md](docs/architecture/01-architecture-blueprint.md) — 技术栈无关架构总蓝图
- [docs/architecture/02-react-shadcn-mapping.md](docs/architecture/02-react-shadcn-mapping.md) — React 19 + shadcn/ui (`@base-ui/react`) 映射方案与实施路线

---

## 致谢

- [`pig-mesh/pig-ui`](https://github.com/pig-mesh/pig-ui) — 原版企业级 RBAC 架构与后端协议设计
- [`shadcn/ui`](https://ui.shadcn.com/) & [`Base UI`](https://base-ui.com/) — 现代无障碍 UI 组件体系
- [`Kiranism/next-shadcn-dashboard-starter`](https://github.com/Kiranism/next-shadcn-dashboard-starter) — `column.meta` DataTable、Inset 侧栏与主题动效工程参考
