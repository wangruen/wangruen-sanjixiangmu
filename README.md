# 🛒 拼多多模仿 · 三级项目

> **王如恩 · 学号 24002120528 · 高级网页设计 I · 2026 秋**

## 项目概况

本项目为大连东软信息学院《高级网页设计 I》三级项目，**路径 A（真实后端 + 真实 MySQL）**，按拼多多移动端 APP 设计风格进行模仿实现。

- **前端**：原生 HTML5 / CSS3 / ES6+（无任何框架、无 CDN）
- **后端**：Node.js + Express
- **数据库**：MySQL 8.0（数据库 `wre_pdd`，9 张表，20 条商品，13 张订单）
- **AI 导购**：硅基流动 `deepseek-ai/DeepSeek-V4-Flash`（后端代理，前端不暴露密钥）
- **图表**：ECharts（本地 vendor）

## 🗂️ 目录结构

```
三级项目/
├── agents.md                         # 项目规则（命名/目录/代码风格）
├── README.md                         # 本文件
├── wangruen_prompt.md                # AI 提示词记录（≥35 条）
├── .gitignore
├── backend/                          # Express 后端（端口 8528）
│   ├── server.js                     # 入口（中间件顺序、路由挂载、静态托管）
│   ├── schema.sql                    # 一键建库 + 全部测试数据（最权威来源）
│   ├── wre_interface.md              # 接口文档（42 个接口，含请求/响应示例）
│   ├── wre_database.md               # 数据库文档（DDL + DML）
│   ├── middleware/wre_auth.js        # JWT 鉴权 + role=admin 拦截
│   └── routes/                       # 9 个路由文件
│       ├── wre_products.js           # GET/POST/DELETE /api/products + search + seckill
│       ├── wre_orders.js             # /api/orders + /api/reviews（需登录）
│       ├── wre_favorites.js          # /api/favorites 收藏 CRUD
│       ├── wre_history.js            # /api/history 浏览历史（UNIQUE 去重）
│       ├── wre_categories.js         # /api/categories 分类
│       ├── wre_cart.js               # /api/cart 购物车
│       ├── wre_auth.js               # /api/auth/login/register/me
│       ├── wre_ai.js                 # /api/ai/chat（硅基流动代理）
│       └── wre_admin.js              # /api/admin/*（仪表盘 + 商品/分类/用户 CRUD）
├── frontend/                         # 静态前端（Express 托管）
│   ├── index.html                    # 首页
│   ├── category.html                  # 分类页
│   ├── list.html                     # 搜索列表页
│   ├── detail.html                   # 商品详情（URL 传参 id）
│   ├── cart.html                     # 商品收藏（原购物车改造）
│   ├── orders.html                   # 我的订单（6 状态 Tab + 自动状态流）
│   ├── profile.html                  # 个人中心（我的）
│   ├── chat.html                     # 聊天页
│   ├── history.html                  # 历史浏览
│   ├── login.html / register.html    # 登录 / 注册
│   ├── admin.html                    # 后台管理（admin 专属 + ECharts 双图表）
│   ├── css/                          # 外部样式（wre_ 前缀）
│   │   ├── wre_main.css              # 全局 + 公共组件
│   │   ├── wre_pages.css             # 各页面独立样式
│   │   └── wre_tailor.css            # 首页定制 + 所有动画定义
│   ├── js/
│   │   ├── utils/wre_api.js          # fetch 封装（自动加 Authorization、统一解析 401 跳 login）
│   │   ├── common.js                 # TabBar / Token 等公共逻辑
│   │   ├── pages/                    # 每页独立脚本
│   │   │   ├── wre_index.js          # 首页：商品流 / 频道 Tab / AI / Canvas 粒子 / 数字滚动 / 百亿补贴慢速降价 / 领券 toast
│   │   │   ├── wre_detail.js         # 详情：图集 touch 滑动 + 自动轮播 + 自动下单
│   │   │   ├── wre_orders.js         # 订单：6 Tab + 自动状态流
│   │   │   └── ...
│   │   └── vendor/echarts.min.js     # 本地 ECharts（无 CDN）
│   ├── fonts/                        # iconfont 字体
│   └── images/                       # 商品占位图
├── materials/                        # 20 张真实商品大图（Express 映射为 /materials/）
└── wangruen_prompt.md
```

## ▶️ 本地运行

### 1️⃣ 前置条件
- Node.js（PATH 中 `node` 可用）
- MySQL 8.0（PATH 中 `mysql` 可用，或手动指定完整路径）
- Python 3（可选，用于 PIL 生成占位图）

### 2️⃣ 建库（首次运行）
```powershell
& "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -uroot -pRoot@123 `
  -e "SOURCE d:/Python/高级网页/wbporojectwangruen/24002120528-王如恩/三级项目/backend/schema.sql"
```

### 3️⃣ 安装后端依赖（首次）
```powershell
cd 三级项目\backend
npm install express mysql2 jsonwebtoken bcryptjs cors dotenv
```

### 4️⃣ 配置环境变量
复制 `backend/.env.example` 为 `backend/.env`，修改数据库凭据（默认 root / Root@123）。
> ⚠️ `.env` 永不上传，已在 `.gitignore` 中。

### 5️⃣ 启动 Express（默认端口 8528）
```powershell
cd 三级项目\backend
node server.js
```

打开浏览器：
- 首页：http://localhost:8528/index.html
- 后台：http://localhost:8528/admin.html（需 admin 账号登录）
- API 健康检查：http://localhost:8528/api/health

## 🔑 测试账号

| 账号 | 密码 | 角色 | 说明 |
|---|---|---|---|
| admin | password | admin | 唯一可登录后台的账号 |
| wangruen | password | user | 有收藏/历史/9 张订单/3 条评价 |
| zhangsan | password | user | 有购物车 |
| lisi | password | user | 有购物车 + 1 张已付款订单 |

登录时前端会同时兼容 **用户名** 和 **手机号** 两种 account（后端 `POST /api/auth/login`）。

## 🧠 AI 导购

后端代理硅基流动 `deepseek-ai/DeepSeek-V4-Flash`，**密钥存 `.env` 前端不暴露**：

```
POST /api/ai/chat
body: { "message": "帮我推荐一款手机" }
```

前端入口：首页右下角 🤖 悬浮球。

## 🎬 动画总览

（全部在 `wre_tailor.css` + `wre_index.js` 内，三类全覆盖）

| 类型 | 位置 | 效果 |
|---|---|---|
| **Canvas** | 顶部红渐变 header_bar | 黄/白/浅红粒子 `requestAnimationFrame` 循环飘落 |
| **CSS transition** | 搜索框聚焦 + 功能宫格 icon + 商品卡 + TabBar 凸起按钮 | 0.2~0.4s 交互反馈 |
| **CSS @keyframes** | 百亿补贴 LOGO 脉冲 + AI 浮球呼吸+抖动 + 福袋 🎁 摇摆 + TabBar 红点心跳 | 2~5s infinite 循环 |
| **JS 数字滚动** | 商品卡价格 + 百亿补贴慢速降价 | `requestAnimationFrame` + easeOutCubic |
| **IntersectionObserver** | 商品卡懒加载渐入 + 无限滚动 MutationObserver 联动 | 进入视口即触发 |

## 📜 相关文档

- [backend/wre_interface.md](backend/wre_interface.md) — 42 个接口完整清单（路径/方法/参数/响应 JSON）
- [backend/wre_database.md](backend/wre_database.md) — 9 表 DDL + 全部测试数据 INSERT
- [wangruen_prompt.md](wangruen_prompt.md) — AI 提示词记录（≥35 条，按日期升序）
- [backend/schema.sql](backend/schema.sql) — 一键重建数据库的最权威 SQL
- [agents.md](agents.md) — 命名约定 / 目录约定 / 代码风格

## 🚀 GitHub

```
https://github.com/wangruen/wangruen-sanjixiangmu.git
```

提交次数 ≥ 29 次，粒度基本为一个功能一次提交，message 遵循 feat / fix / chore 等 Conventional Commits 风格。

## 📝 命名约定（三级项目 AGENTS.md 强制）

- CSS 类 / JS 变量 / JS 函数 / 数据库表与字段 一律 **`wre_` 前缀**
- 项目级日志：`24002120528-王如恩.txt`（只追加、按日期升序、禁止覆盖）
- 三级项目专属日志：`wangruen_prompt.md`（同上）
