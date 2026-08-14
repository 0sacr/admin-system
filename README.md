# NEXUS · 权限控制台

基于 RBAC 模型的企业级后台权限管理系统，实现动态路由、按钮级权限控制与完整的多角色管理，配套 Mock 数据层支持独立开发。

## 技术栈

| 类别 | 技术 |
|---|---|
| 框架 | Vue 3 + TypeScript |
| 构建 | Vite |
| 状态管理 | Pinia |
| 路由 | Vue Router 4 |
| UI 库 | Element Plus |
| HTTP | Axios |
| 样式 | SCSS（深色主题） |
| 视觉特效 | WebGL（ogl）+ GSAP |
| 数据模拟 | Axios Mock Adapter |

## 核心特性

- **RBAC 三层权限模型**：用户 → 角色 → 权限，菜单树支持 directory / menu / button 三类节点
- **动态路由**：登录后按角色拉取菜单树，`import.meta.glob` 映射组件，`router.addRoute` 动态挂载，刷新自动恢复
- **按钮级权限**：自定义 `v-permission` 指令，无权限直接移除 DOM
- **角色权限分配**：树形勾选 + 持久化保存，支持全选 / 展开 / 已选数量统计
- **多角色支持**：超级管理员 / 运营经理 / 访客，权限各不相同
- **通知中心**：未读徽标、分类筛选、单条/全部已读、清空
- **数据导出**：用户列表 CSV 导出（UTF-8 BOM 防 Excel 乱码 + 字段转义）
- **完整 CRUD**：用户 / 角色 / 菜单 / 通知 全模块增删改查
- **视觉体系**：深色四层背景、6px 状态点、mono 字体表头；集成 ogl WebGL 波纹登录页 + GSAP 全局十字光标

## 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 预览生产构建
npm run preview
```

启动后访问：http://localhost:5173

## 测试账号

| 账号 | 密码 | 角色 | 权限 |
|---|---|---|---|
| admin | 123456 | 超级管理员 | 全部模块 + 所有操作 |
| operator | 123456 | 运营经理 | 工作台 + 用户管理（增/改）+ 角色查看 |
| guest | 123456 | 访客 | 工作台 + 用户管理（只读） |

## 目录结构

```
src/
├── api/                # 接口封装
│   └── index.ts
├── components/         # 公共组件
│   ├── AppLogo.vue     # 品牌 Logo
│   ├── Dither.vue      # WebGL 波纹背景
│   ├── NotificationPanel.vue  # 通知中心面板
│   ├── PageHeader.vue  # 页面统一头部
│   └── TargetCursor.vue # 全局十字光标
├── directive/
│   └── permission.ts   # v-permission 按钮级权限指令
├── layout/             # 整体布局
│   ├── index.vue
│   └── components/
│       ├── Header.vue  # 顶栏（含通知中心）
│       └── Sidebar.vue # 侧边栏（动态菜单）
├── mock/               # Mock 数据与接口
│   ├── data.ts         # 模拟数据
│   └── index.ts        # Axios Mock Adapter
├── router/
│   └── index.ts        # 路由 + 权限守卫
├── stores/             # Pinia 状态
│   ├── app.ts          # 布局状态（侧边栏折叠）
│   ├── permission.ts   # 权限与动态路由
│   └── user.ts         # 用户身份与登录
├── styles/             # 全局样式
│   ├── variables.scss  # 设计变量
│   ├── reset.scss      # 样式重置
│   └── global.scss     # 全局样式
├── utils/
│   └── request.ts      # Axios 封装（拦截器 + Mock）
├── views/              # 页面
│   ├── login/          # 登录页
│   ├── dashboard/      # 工作台
│   ├── profile/        # 个人中心
│   ├── settings/       # 账号设置（改密码）
│   ├── system/
│   │   ├── user/       # 用户管理
│   │   ├── role/       # 角色管理
│   │   └── menu/       # 菜单管理
│   └── error/404.vue
├── App.vue
└── main.ts
```

## 权限流程

```
登录 → 获取 token
  ↓
路由守卫 → 拉取用户信息 + 角色菜单树
  ↓
菜单树 → 转换为动态路由 + 收集权限点
  ↓
router.addRoute 挂载路由
  ↓
v-permission 指令按权限点控制按钮显隐
```

## 关键设计

### 动态路由
后端按角色返回菜单树，前端用 `import.meta.glob` 将组件字符串映射为真实组件，`router.addRoute` 动态挂载。刷新时守卫检测 `userInfo` 为空则重新拉取，保证权限不丢失。

### 按钮级权限
自定义 `v-permission` 指令在 `mounted` 钩子判断权限点，无权限直接 `parentNode.removeChild` 移除 DOM（比 `v-if` 更彻底）。

### 请求层封装
Axios 请求/响应拦截器统一处理 token 注入与 401 自动登出；通过 `VITE_USE_MOCK` 环境变量控制 Mock adapter 注入，业务代码与真实后端零耦合，切换后端仅需修改环境变量。Mock 返回深拷贝数据，避免 Vue 响应式失效。

### 角色权限分配
角色与菜单权限通过树形组件勾选分配，后端持久化保存（`PUT /roles/:id/permissions`），再次打开读取已保存勾选（`GET /roles/:id/permissions`），支持全选、展开、已选数量统计。

### 状态清理
采用观察者模式设计 logout 回调机制解耦状态清理，避免 store 与 router 的循环依赖。退出登录时联动清理：token、用户信息、权限点、动态路由全部清空。

## 浏览器要求

- Chrome / Edge / Firefox 最新版
- 需支持 WebGL（登录页波纹背景）
