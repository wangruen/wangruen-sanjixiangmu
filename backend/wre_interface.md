# 拼多多模仿 · 三级项目 接口文档（后端：Express + MySQL · 端口 8528）

> 姓名：王如恩 | 学号：24002120528 | 最后更新：2026-12-10
> 路径前缀：所有业务接口以 `/api` 开头，服务端口 8528
> 统一响应格式：`{ "code": 0|"msg": "...", "data": ... }`（code=0 成功，401 未登录，403 无权限，404 不存在）
> 鉴权头：需要登录的接口请带 `Authorization: Bearer <token>`（登录后由 `/api/auth/login` 返回）

## 📑 目录

- [1. 系统接口](#1-系统接口)
- [2. AI 导购](#2-ai-导购)
- [3. 分类](#3-分类)
- [4. 商品](#4-商品)
- [5. 认证（登录/注册/当前用户）](#5-认证登录注册当前用户)
- [6. 购物车](#6-购物车)
- [7. 商品收藏](#7-商品收藏)
- [8. 订单 + 评价](#8-订单--评价)
- [9. 历史浏览](#9-历史浏览)
- [10. 后台管理（需 admin 角色）](#10-后台管理需-admin-角色)

---

## 1. 系统接口

### GET /api/health
健康检查，不鉴权。
**响应示例**
```json
{ "code": 0, "msg": "ok", "data": { "service": "wre_pdd_三级项目", "time": "2026-12-10T05:00:00.000Z" } }
```

---

## 2. AI 导购

### POST /api/ai/chat
调用硅基流动 `deepseek-ai/DeepSeek-V4-Flash`，后端代理防止前端暴露密钥。
**请求 body**
```json
{ "message": "帮我推荐一款手机" }
```
**响应示例**
```json
{ "code": 0, "msg": "ok", "data": { "reply": "推荐华为、小米、OPPO 三大主流……" } }
```
**备注**：`wre_ai.js` 内维护了系统提示词（"你是拼多多风格电商平台的智能导购，名叫小拼"）。

---

## 3. 分类

### GET /api/categories
分类列表（无鉴权，前端首页/分类页消费）。
**响应示例**
```json
{
  "code": 0, "msg": "ok",
  "data": [
    { "id": 1, "name": "零食酒水", "icon": "🍿", "sort": 1 },
    { "id": 2, "name": "数码家电", "icon": "📱", "sort": 2 }
    // ...共 10 条
  ]
}
```

---

## 4. 商品

### GET /api/products
分页列表（无鉴权）。
**Query 参数**：`page`（默认 1）、`size`（默认 10，上限 50）、`sort`（`sales` / 空，空 = id 倒序）、`category_id`（可选，按分类过滤）
**响应示例**
```json
{ "code": 0, "msg": "商品列表获取成功",
  "data": {
    "list": [ { "id": 1, "name": "...", "category_id": 1, "cover": "/materials/三只松鼠坚果大礼包.jpg",
                "images": ["/materials/三只松鼠坚果大礼包.jpg", "..."],
                "description": "...", "price": "59.90", "original_price": "128.00",
                "sales": 215832, "tags": "百亿补贴,包邮,热卖", "stock": 500 } ],
    "total": 20, "page": 1, "size": 10, "pages": 2
  } }
```
**备注**：`price`/`original_price` 在 MySQL DECIMAL 返回字符串；`images`（JSON 列）mysql2 已自动 parse 成数组。

### GET /api/products/search?kw=xxx&page=1&size=10
关键词搜索（无鉴权）。`kw` 在 `name` 上做 FULLTEXT + 前缀 LIKE 兜底。

### GET /api/products/seckill
秒杀列表（无鉴权），取 `tags` 含 `限时秒杀` 的前 10 条，附加 `discount` 折扣比。

### GET /api/products/:id
商品详情（无鉴权）。
**响应 data**：同列表中的商品对象，含完整 `description`、`images`、`tags`。

---

## 5. 认证（登录/注册/当前用户）

### POST /api/auth/register
**请求 body**
```json
{ "username": "zhangsan_new", "phone": "13900000099", "password": "password123", "nickname": "张三" }
```
**校验**：username ≥ 2 位、phone 正则 `/^1[3-9]\d{9}$/`、password ≥ 6 位；username 或 phone 唯一性。
**密码加密**：`bcryptjs.hashSync(password, 10)`
**响应**
```json
{ "code": 0, "msg": "注册成功", "data": { "token": "...", "user": { "id": 6, "username": "...", "role": "user" } } }
```

### POST /api/auth/login
**请求 body**
```json
{ "account": "admin", "password": "password" }
```
**account** 支持用户名或手机号二选一。密码 bcrypt 比对。
**响应**：同 register，返回 JWT（有效期 7 天，payload `{id, username, role}`）。

### GET /api/auth/me
**鉴权**：`wre_auth`（需带 token）
**响应 data**：`{ id, username, phone, nickname, role, avatar, created_at }`

---

## 6. 购物车

> 整个 router 要求登录：`router.use(wre_auth)`

### GET /api/cart
当前用户购物车。
**响应 data**：`[{ id, product_id, qty, checked, product_name, price, cover }]`

### POST /api/cart
**请求 body**：`{ product_id, qty }`。若已存在则 qty 累加。

### PUT /api/cart/:id
**请求 body**：`{ qty, checked }`（二选一或都传）。

### DELETE /api/cart/:id
删除单项。

### POST /api/cart/toggle  /  POST /api/cart/toggle-all
勾选切换：前者 body `{ id, checked }`，后者 `{ checked }` 一键全选/全不选。

### POST /api/cart/clear
一键清空当前用户购物车。

---

## 7. 商品收藏

> 整个 router 要求登录：`router.use(wre_auth)`；表 wre_favorite 有 UNIQUE(user_id, product_id) 防重复。

### GET /api/favorites
当前用户收藏列表。

### POST /api/favorites
**请求 body**：`{ product_id }`。若已存在则幂等返回 `{created:false}`。

### DELETE /api/favorites/:productId
取消收藏。

### GET /api/favorites/check/:productId
返回当前用户是否已收藏该商品：`data: { checked: true }`

---

## 8. 订单 + 评价

> 整个 router 要求登录：`router.use(wre_auth)`

### GET /api/orders
订单列表。可选 query `status`（pending / paid / shipped / done / cancel）按状态过滤。
**响应 data**：`[{ id, total, status, address, created_at, items:[...], reviewed:bool }]`

### POST /api/orders
**请求 body**：`{ address, items:[{ product_id, qty }] }`。后端事务写入 wre_order + wre_order_item，自动计算 total。创建后 status=`pending`（待付款）。

### PUT /api/orders/:id/pay
立即付款 → status=`paid`。

### PUT /api/orders/:id/ship
模拟发货 → status=`shipped`。

### PUT /api/orders/:id/receive
确认收货 → status=`done`，并自动把关联 `order_item` 标记为可评价。

### GET /api/reviews
**鉴权**：需登录（返回的是"当前用户"的评价，订单页评价 Tab 消费）。
**响应 data**：`{ stats: { total, good, replied, viewed_sum, liked_sum }, list: [...], pending: [...] }`
- `stats` — 评价统计（总数/好评数/已回复/浏览/点赞）
- `list` — 当前用户已发评价（连商品表）
- `pending` — shipped/done 但未评价的订单商品（待评价卡片）

### POST /api/reviews
**请求 body**：`{ order_item_id, rating(1-5), content }`。order_item_id 必须属于当前用户且其订单已 done。

---

## 9. 历史浏览

> 整个 router 要求登录：`router.use(wre_auth)`；表 wre_history UNIQUE(user_id, product_id) 去重，同一商品只保留最新 visited_at。

### GET /api/history
当前用户历史浏览，按 visited_at DESC。

### POST /api/history
**请求 body**：`{ product_id }`。详情页加载时静默调用，实现"自动打点浏览"。

### DELETE /api/history/:id
删除单条。

### DELETE /api/history
一键清空当前用户全部历史。

---

## 10. 后台管理（需 admin 角色）

> 整个 router 要求 **登录且 role=admin**：`router.use(wre_auth, wre_admin)`；未登录 → HTTP 401；非 admin → HTTP 403。

### GET /api/admin/stats
仪表盘统计（admin.html ECharts 数据源）。
**响应 data**
```json
{
  "total": { "categories": 10, "products": 20, "users": 4, "orders": 10, "revenue": "6185.50" },
  "by_category": [{ "name": "零食酒水", "count": 2 }, { "name": "数码家电", "count": 2 }],
  "by_status":   [{ "status": "pending", "count": 1 }, { "status": "done", "count": 2 }],
  "price_bucket": { "cheap": 2, "mid": 6, "mid2": 7, "high": 5 }
}
```

### 🛒 商品 CRUD
- **GET /api/admin/products?page=1&size=10** — 列表 + 分页（返回 `{list, total, page, size, pages}`）
- **POST /api/admin/products** — 新增。body `{ name, category_id, cover, description, price, original_price, tags }`
- **PUT /api/admin/products/:id** — 修改。支持上述字段任意子集动态拼 SQL
- **DELETE /api/admin/products/:id** — 删除

### 📁 分类 CRUD（2026-12-10 补 GET + 搜索 + 分页）
- **GET /api/admin/categories?page=1&size=10&kw=** — 新增。kw 对 name 做 LIKE 模糊搜索
- **POST /api/admin/categories** — 新增。body `{ name, icon, sort }`，name 必填
- **PUT /api/admin/categories/:id** — 修改
- **DELETE /api/admin/categories/:id** — 删除

### 👥 用户 CRUD（2026-12-10 补全）
- **GET /api/admin/users?page=1&size=10&kw=** — 列表 + 分页 + 搜索（kw 同时匹配 username / nickname / phone）
- **POST /api/admin/users** — 新增。body `{ username, phone, nickname, password, role }`；password bcrypt 加密；username/phone 唯一性校验
- **PUT /api/admin/users/:id** — 修改。支持改 username / phone / nickname / role；若 body 带非空 `password` 则重新 bcrypt
- **DELETE /api/admin/users/:id** — 删除。保护：admin 账号不可删除（SQL 加 `AND role <> 'admin'`）

---

## ✅ 接口总数统计

| 分组 | 数量 | 鉴权 |
|---|---|---|
| 系统 health | 1 | ✗ |
| AI 导购 | 1 | ✗ |
| 分类 | 1 | ✗ |
| 商品 | 4 | ✗ |
| 认证 login/register/me | 3 | me 需 token |
| 购物车 | 7 | wre_auth |
| 收藏 | 4 | wre_auth |
| 订单 + 评价 | 7 | wre_auth（reviews GET 公开） |
| 历史浏览 | 4 | wre_auth |
| **后台 admin** | **10** | wre_auth + wre_admin |
| **合计** | **42** | |

（注：前后实际实现以上代码为准，以 `backend/routes/*.js` 为准）

---

## 🧪 测试账号

| 账号 | 密码 | 角色 |
|---|---|---|
| admin | password | admin（可进后台） |
| wangruen | password | 普通用户（有收藏/历史/订单/评价） |
| zhangsan | password | 普通用户 |
| lisi | password | 普通用户 |

---

## 🗂️ 相关文档
- 数据库重建脚本：[wre_database.md](./wre_database.md)（或直接 `backend/schema.sql`）
- Git 仓库：https://github.com/wangruen/wangruen-sanjixiangmu.git
- 提示词记录：[../wangruen_prompt.md](../wangruen_prompt.md)（≥ 30 条）
- 项目根 README：[../README.md](../README.md)
