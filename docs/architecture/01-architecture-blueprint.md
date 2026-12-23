# `pig-ui` 技术栈无关架构迁移蓝图（Architecture Migration Blueprint）

> 本文档直接基于 [`pig-mesh/pig-ui`](https://github.com/pig-mesh/pig-ui)（v4.2.1）源码提取，并结合真实 Pig 后端联调核验结果修订，沉淀为**技术栈无关的架构契约、状态模型、布局几何规范、网络与安全协议、组件与模块清单**。

---

## 1. 系统总览与分层架构

`pig-ui` 是一个**后端驱动路由的 RBAC 企业级中后台工作台**（原仓库 `src/` 下共 443 个文件，含 191 个页面/组件视图、180 个 TypeScript 逻辑模块、27 个样式表、29 个 SVG 图标）。

```mermaid
flowchart TD
    Boot["应用启动与水合层 (Boot & Hydration)"] --> Auth["认证与会话层 (OAuth2 + Cookie/Session/Local)"]
    Auth --> Router["动态路由与权限引擎 (Backend Menu -> Two-Stage Flat Routes)"]
    Router --> Shell["四态布局外壳层 (defaults / classic / transverse / columns)"]
    Shell --> Tabs["工作区多页签与缓存引擎 (WorkspaceTabs + KeepAlive + DraftGuard)"]
    Shell --> Theme["主题与视觉令牌系统 (Light/Dark + CSS Variables + Filters)"]
    Tabs --> Pages["业务视图层 (login / home / admin / tools / gen / error)"]
    Pages --> CRUD["通用数据引擎 (useTable + useDict + 权限控制)"]
    Pages --> UI["业务通用组件库 (25+ Components + Icon System)"]
    CRUD --> HTTP["集中式 HTTP 与安全层 (Axios + AES/SM4 + 微服务URL适配 + 424拦截)"]
    Auth --> HTTP
    Boot --> HTTP
```

### 1.1 必须保留的 8 项核心架构不变量（Invariants）

1. **后端控制路由**：菜单树由 `GET /admin/menu` 动态下发，本地仅保留静态公开路由（`/login`、`/authredirect`）和默认内置动态路由（`/home`、`/personal`）。
2. **视图路由扁平化为二级结构**：菜单树可多级嵌套，但实际注册到路由器的路径全部拍平为 `/` 下的直接子路由（一级外壳 + 二级页面），保证页面状态缓存（KeepAlive）生效。
3. **四套可热切换布局 + 移动端降级**：默认布局为 `classic`，支持 `defaults` / `classic` / `transverse` / `columns` 运行时切换；视口 `< 1000px` 自动降级为 `defaults` 移动端抽屉模式。
4. **工作区多页签 + Iframe 保活 + 未保存草稿拦截**：支持共享/独立页签、拖拽排序、持久化恢复、Iframe 隐藏保活（不卸载 DOM）、以及脏表单在关页签/刷新/跳页/关浏览器时的二次确认。
5. **双通道暗色主题与运行时 CSS 变量**：通过根元素 `data-theme="dark"` 与 `.dark` 类双标记切换浅/深色，并动态向 `:root` 注入主色阶与导航背景变量。
6. **三层存储与无前缀 Cookie 同步**：应用缓存带 `${name}${version}:` 前缀，但 `token`、`refresh_token`、`deptId` 必须同步写入**无前缀 Cookie**。
7. **集中式 HTTP 拦截与透明加解密**：支持 AES-CFB / SM4 透明加解密、单体/微服务路径自动重写、灰度版本号注入、424 过期弹窗（仅非公开请求）及 60s 后台静默续期。
8. **远程 i18n 与站点配置合并下发**：启动阶段通过**原生 axios** 调用 `GET /admin/system/config`（无需登录、不走 424 弹窗），同时水合远程词条与全局 `siteConfig`。

---

## 2. 启动生命周期与全局水合流程

```mermaid
sequenceDiagram
    participant App as 应用入口 (Boot)
    participant Storage as 本地存储 (Local/Session)
    participant ConfigAPI as 远程配置接口 (/admin/system/config)
    participant Guard as 同步路由守卫 (Router Guard)
    participant API as 认证与菜单接口

    App->>Storage: 1. 立即同步加载本地缓存的远程 i18n 词条 (防首屏闪烁 key)
    App->>Storage: 2. 恢复 themeConfig、themeConfigStyle(CSS变量)、isTagsViewCurrenFull
    App->>ConfigAPI: 3. 原生 axios 异步请求 /admin/system/config (带指数退避重试，绕过424拦截)
    ConfigAPI-->>App: 返回 { site, i18n } -> 写入 siteConfig Store 并合并多语言词条
    Note over App: 若 siteConfig.clarityId 非空 -> 初始化 Clarity / 若 antiDebugEnable 为真 -> 初始化反调试
    App->>Guard: 4. 首次路由渲染触发同步守卫
    Guard->>Guard: 4a. 检查 URL query 是否含 access_token / refresh_token
    Note over Guard: 若携带 -> 清空旧会话、写入新 Token、replace 移除参数后直达目标页
    Guard->>Guard: 4b. 若目标路由为公开页 (/login, /authredirect) -> 直接放行
    Guard->>Guard: 4c. 无 Token -> 渲染期直接重定向 /login?redirect=path&params=json (绝不闪挂 Layout)
    Guard->>API: 4d. 有 Token 且 routesList 未就绪 -> 串行拉取 /admin/user/info 与 /admin/menu
    API-->>Guard: 注入二级扁平路由 + 写入 routesList & flatRoutes -> 渲染 Layout 与目标页
    App->>App: 5. 进入 Layout 后挂载 CheckToken 60s 定时巡检 + WorkspaceTabs 恢复
```

---

## 3. 路由、菜单与 RBAC 权限架构

### 3.1 路由表分层与 Meta 契约

| 路由层级 | 默认路由项 | 关键规则 |
| :--- | :--- | :--- |
| **静态公开路由 (`staticRoutes`)** | `/login`、`/authredirect` | `meta.isAuth = false`，不经 Layout 渲染 |
| **错误路由 (`notFoundAndNoPower`)** | `/*` (404)、`/401` | 登录加载动态路由后挂载在 `/` 的 children 内，确保已登录态下 404/401 显示在 Layout 内部 |
| **基础外壳路由 (`baseRoutes`)** | `/` (`redirect: '/home'`) | 绑定根 Layout 组件，所有业务页挂载于此 |
| **默认内置业务路由 (`dynamicRoutes`)** | `/home` (`isAffix: true`, `isKeepAlive: true`)、`/personal` (`isHide: true`) | 与后端返回菜单合并，位于后端菜单之前 |

**标准 Route Meta 字段契约**：
```ts
export interface RouteMetaContract {
  title?: string;        // 菜单/标签页/搜索/标题展示文案（支持 i18n key）
  icon?: string;         // 图标标识：ele-xxx / iconfont xxx / fa xxx / 本地 svg 名
  isLink?: string;       // 外链 URL；外链触发条件：isLink 非空 && isIframe === false
  isIframe?: boolean;    // 内嵌窗口；触发条件：isIframe === true && isLink 非空
  isHide?: boolean;      // 是否在侧栏/顶栏菜单隐藏（仍保留在路由与 tagsView 中）
  isKeepAlive?: boolean; // 是否开启页面实例状态缓存
  isAuth?: boolean;      // 显式设为 false 时跳过登录校验
  isAffix?: boolean;     // 是否固定在 TagsView 不可关闭
  roles?: string[];      // 前端路由模式下的角色白名单
  isDynamic?: boolean;   // 自动派生：path 包含 "/:" 时置为 true
  isDynamicPath?: string;// 自动派生：原始带参数的路由模板路径
}
```

### 3.2 后端路由转换算法（`backEndComponent` + 两级拍平）

1. **HTTP 外链/内嵌转换**：`path.startsWith('http')` → `meta.isIframe ? IframeView : ExternalLinkView`，路径重写为 `/iframes/${window.btoa(originPath)}`。
2. **视图组件动态解析**：优先 `item.componentPath`，否则 `item.path`，在业务视图目录中唯一匹配。
3. **目录节点默认重定向**：`item.children` 存在时设 `item.redirect = item.children[0].path`。
4. **唯一路由名**：`item.name = String(item.id || item.name)`，防重名覆盖。
5. **空路径防御**：递归过滤 `path` 为空的脏菜单节点。
6. **双份存储分离**：多级树存 `routesList` 渲染导航；DFS 拍平为二级数组注册路由器并供 TagsView/搜索使用。

### 3.3 RBAC 按钮级权限契约
基于 `/admin/user/info` 返回的 `permissions: string[]`，提供 `hasAuth(code)`、`hasAnyAuth(codes)`、`hasAllAuth(codes)` 与 `<AuthGuard>`。

---

## 4. 全局状态模型与事件解耦规范

### 4.1 10 个核心领域 Store 契约

| Store | 核心状态字段 | 持久化策略 | 职责说明 |
| :--- | :--- | :--- | :--- |
| **`userInfo`** | `user`, `roles[]`, `authBtnList[]`, `deptId`, `deptList[]`, `time` | Token/deptId 同步写入无前缀 Cookie + Session (+ Local) | 登录、刷新 Token、拉取用户信息、切换主部门 |
| **`siteConfig`** | `title`, `footer`, `logo`, `privacyTip`, `captchaType`, `passwordRule`, `forceResetPwd`, `forceLogout`, `smsLoginEnable`, `socialLoginEnable`, `registerEnable`, `resetPassword`, `i18nEnable`, `darkModeEnable`, `antiDebugEnable`, `antiDebugKey`, `clarityId` | 内存（由 `/admin/system/config` 水合，内置默认值） | 站点品牌、登录方式开关、安全与监控策略 |
| **`themeConfig`** | 38 项完整布局与视觉配置（见第 6 节） | `Local('themeConfig')` + `Local('themeConfigStyle')` | 布局模式、色彩、导航行为、无障碍滤镜、水印、语言、密度 |
| **`routesList`** | `routesList[]`, `flatRoutes[]`, `requestOldRoutes[]`, `isRoutesLoaded`, `columnsMenuHover`, `columnsNavHover`, `hoveredColumnPath`, `viewportWidth` | 内存（刷新重建） | 菜单树、扁平路由表、分栏悬停预加载与响应视口宽度 |
| **`workspaceTabs`** | `list[]`, `pages`, `drafts`, `favoriteRoutes[]`, `isFullscreen`, `uncachedVersion` | `Session('tagsViewList')`, `Session('isTagsViewCurrenFull')`, `Local('tagsViewFavorites')` | 多页签状态机、页面保活索引、脏表单保护、快捷收藏（上限 `quickLinkNum: 12`） |
| **`dict`** | `dictMap: Record<string, DictItem[]>` | 内存（会话缓存） | 数据字典按类型懒加载缓存 |
| **`param`** | `params: Record<string, string>` | 内存 | 系统参数按 key 懒加载缓存 |
| **`msg`** | `notices[]` | 内存 | 顶栏站内信/公告列表与已读状态 |

### 4.2 三层持久化存储规范
- `Local` 与 `Session` 统一加前缀 `${appName}${appVersion}:`。
- 仅 `token`、`refresh_token`、`deptId` 同步写入**无前缀 Cookie**，读取优先 Cookie 再兜底 `sessionStorage`。

### 4.3 彻底消除 `mittBus`
原 `openSettingsDrawer`、`layoutMobileResize`、`setSendColumnsChildren`、`restoreDefault`、`setSendClassicChildren`、`getBreadcrumbIndexSetFilterRoutes`、`onCurrentContextmenuClick` 全部改为 Zustand Store 状态派生与 Action 调用。

---

## 5. 四套布局体系、几何规范与多页签状态机

### 5.1 核心尺寸与响应断点规范

| 元素 / 状态 | 精确尺寸 / 规则 | 备注 |
| :--- | :--- | :--- |
| 顶栏 Header | 高度 **`50px`** | 浅色默认 135° 主色渐变；暗色切为 `#1e2732` |
| 多页签栏 TagsView | 高度 **`34px`** | `classic` 布局中置于右侧内容区顶部且 `/home` 隐藏 |
| PC 侧栏展开宽度 | 中文 **`220px`** / 英文 **`250px`** | 200ms `cubic-bezier(0.4, 0, 0.2, 1)` 过渡 |
| PC 侧栏折叠宽度 | 常规 **`64px`** / `columns` 模式下 **`1px`** | `transverse` 无侧栏且强制 `isCollapse = false` |
| 分栏一级导航轨 (`ColumnsAside`) | 宽度 **`70px`** | 单项 `50px`；指示器支持 `columns-round` / `columns-card`；项布局支持 `columns-vertical` / `columns-horizontal` |
| 移动端降级断点 | **`clientWidth < 1000px`** | 降级为 `defaults` 布局 + 侧栏抽屉 |
| 顶栏工具折叠断点 | **`max-width: 768px`** | 隐藏面包屑与扩展工具图标 |
| 设置抽屉宽度 | 右侧滑出 **`280px`** (原 260px，兼容 shadcn Sheet) | 实时预览并持久化 `themeConfig` |

### 5.2 四种布局结构拓扑

- **`defaults`**：左 Aside (Logo + 纵向菜单) ｜ 右 (Header + TagsView + Main)
- **`classic`（默认）**：顶部通栏 Header (Logo + 分割一级菜单/面包屑 + 工具栏) ／ 下 (左 Aside [`/home` 隐藏] ｜ 右 [TagsView [`/home` 隐藏] + Main])
- **`transverse`**：顶部通栏 Header (Logo + 完整横向菜单 + 工具栏) + TagsView ／ Main（无 Aside）
- **`columns`**：最左 70px 一级图标轨（支持悬停预加载）｜ 次级 Aside (Logo + 子菜单，可折叠至 1px) ｜ 右 (Header + TagsView + Main)

### 5.3 WorkspaceTabs 多页签与保活状态机
- **去重规则**：`isShareTagsView || meta.isAffix` 按路由 `path` 去重；否则按 `fullPath` 去重。
- **保活机制**：`meta.isKeepAlive === true` 纳入缓存槽位，切换时 `display: none` 不卸载组件/Iframe；刷新时递增 `key` 触发重新挂载。
- **草稿保护**：`useTabDraft(isDirty)` 在关页签、关其他/全部、替换共享页签、刷新、切换共享设置、`beforeunload` 节点拦截确认。
- **交互**：拖拽排序、滚轮横向滚动、中键关闭、右键 6 动作（刷新/关当前/关其他/关全部/内容全屏/收藏）、`tagsViewName` 自定义标题、3 套视觉风格（`tags-style-one` / `tags-style-four` / `tags-style-five`）。

---

## 6. 主题、Design Tokens 与视觉系统规范

### 6.1 `ThemeConfig` 38 项核心配置
涵盖全局主题（`primary: '#2E5CF6'`、`isDark: false`、`globalComponentSize: 'default'`、`globalI18n: 'zh-cn'`）、布局（`layout: 'classic'`）、顶栏/菜单/分栏配色与渐变开关、导航交互（折叠/手风琴/固定 Header/经典分割/悬停预加载/自动锁屏）、显隐开关（Logo/面包屑/TagsView/缓存/拖拽/共用/Footer/水印/灰阶/色弱）与视觉风格（`tagsStyle`、`animation`、`columnsAsideStyle`、`columnsAsideLayout`）。

### 6.2 浅色 (Slate) / 深色 (Twitter Dim) 视觉令牌

| 语义 | Light Mode | Dark Mode (`[data-theme='dark']` + `.dark`) |
| :--- | :--- | :--- |
| **主品牌色 (`primary`)** | `#2E5CF6` | `#1d9bf0` |
| **主画布背景 (`background`)** | `#f8fafc` | `#15202b` |
| **卡片/浮层表面 (`card / popover`)** | `#ffffff` | `#1e2732` |
| **次级表面 (`muted / secondary`)** | `#f1f5f9` | `#192734` / `#273340` |
| **主文字 (`foreground`)** | `#1e293b` | `#e7e9ea` |
| **次级文字 (`muted-foreground`)** | `#64748b` | `#8b98a5` |
| **边框 (`border / input`)** | `#e2e8f0` | `#38444d` |
| **语义色 (Success / Warning / Destructive)** | `#16a34a` / `#d97706` / `#dc2626` | `#00ba7c` / `#ffd400` / `#f4212e` |

---

## 7. HTTP 通信、认证安全与加密协议规范

1. **参数序列化**：`qs.stringify(params, { arrayFormat: 'repeat' })`。
2. **单体/微服务 URL 重写（`adaptationUrl`）**：`VITE_IS_MICRO === 'false'` 时将首个服务段重写为 `/admin`。
3. **透明加解密**：
   - 全站接口（`apiCrypto.ts`）：`VITE_SM4_ENC_KEY` 非空走 SM4，否则 `VITE_API_ENC_ENABLED === 'true'` 走 AES-128-CFB/NoPadding（IV=Key）；请求头带 `Enc-Flag` 跳过；响应（含错误响应）若含 `data.encryption` 自动解密。
   - 登录密码（`passwordCrypto.ts`）：由 `VITE_PWD_ENC_TYPE` (`AES` | `SM4`) + `VITE_PWD_ENC_KEY` 控制；登录接口带 `Enc-Flag: 'false'`。
4. **OAuth2 与状态拦截**：
   - `POST /auth/oauth2/token`（`application/x-www-form-urlencoded` + `Authorization: Basic base64(client)`），支持 `password` / `mobile` (`SMS@mobile`) / `social` (`provider@code`) / `refresh_token`；
   - `data.code === 1` 抛出业务异常；HTTP `423` 演示只读；HTTP `424`（仅非 `skipToken` 请求）弹出确认框清会话跳 `#/login`；
   - 登录后每 60s 轮询 `GET /auth/token/check_token`，距过期 ≤ 30 分钟带锁自动续期。
5. **经真实 Pig 后端核对的易错接口清单**：
   - 远程配置与 i18n：`GET /admin/system/config`（原生 axios）
   - 字典类型列表：`GET /admin/dict/list`
   - 过期密码修改：`PUT /admin/register/password`

---

## 8. 业务模块与 API 全景

| 领域模块 | 视图路径 (`src/views/`) | 配套 API (`src/api/`) |
| :--- | :--- | :--- |
| **认证与错误页** | `login/`、`error/` (401/404) | `login/index.ts` |
| **工作台首页** | `home/`（用户信息、指标趋势、快捷导航、日程待办、公告动态、看板自定义） | `admin/schedule.ts`, `admin/message.ts` |
| **RBAC 系统管理** | `admin/system/{user,menu,role,dept}/`、`admin/dict/`、`admin/log/` | `admin/{user,menu,role,dept,dict,param,log}.ts` |
| **运维工具** | `tools/{job-manage,message}/` | `daemon/job.ts`, `admin/message.ts` |
| **代码生成器** | `gen/{datasource,table}/` | `gen/{datasource,table}.ts` |
