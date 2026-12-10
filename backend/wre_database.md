# 拼多多模仿 · 三级项目 数据库文档

> 姓名：王如恩 | 学号：24002120528 | 最后更新：2026-12-10
> 数据库：MySQL 8.0 · `wre_pdd`（UTF8MB4，ENGINE=InnoDB）

## 🚀 一键重建

```powershell
# 方法 1：直接用 schema.sql（推荐，包含 DROP + CREATE + 全部测试数据）
& "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -uroot -pRoot@123 -e "SOURCE d:/Python/高级网页/wbporojectwangruen/24002120528-王如恩/三级项目/backend/schema.sql"

# 方法 2：本文件全部 SQL 复制粘贴到 MySQL Workbench / Navicat
```

## 📑 表结构概览（8 张表）

| # | 表名 | 用途 | 核心字段 |
|---|---|---|---|
| 1 | `wre_category` | 商品分类 | id, name, icon, sort |
| 2 | `wre_product` | 商品（20 条 × 10 品类） | id, name, category_id, price, original_price, images(JSON), tags |
| 3 | `wre_user` | 用户 | id, username(UNIQUE), phone(UNIQUE), password(bcrypt), role(user/admin) |
| 4 | `wre_cart` | 购物车 | id, user_id, product_id, qty, checked |
| 5 | `wre_favorite` | 商品收藏 | id, user_id, product_id（UNIQUE 防重复）|
| 6 | `wre_order` | 订单 | id, user_id, total, status(pending/paid/shipped/done) |
| 7 | `wre_order_item` | 订单明细 | id, order_id, product_id, qty, price（下单时快照）|
| 8 | `wre_review` | 商品评价 | id, order_item_id(UNIQUE), user_id, product_id, rating(1-5) |
| 9 | `wre_history` | 历史浏览 | id, user_id, product_id（UNIQUE 去重，保留最新 visited_at）|

## 🧪 预置账号（bcrypt 明文统一为 `password`，round=10）

| username | phone | role |
|---|---|---|
| admin | 13800000000 | admin（可进后台）|
| wangruen | 13900000001 | user |
| zhangsan | 13900000002 | user |
| lisi | 13900000003 | user |

---

## 🧾 完整 DDL + DML（与 `backend/schema.sql` 保持一致）

```sql
-- =====================================================================
-- 姓名：【王如恩】 | 学号：【24002120528】 | 时间：2026-12-05（最后更新 2026-12-10）| 大模型：GLM-5.3-Flash
-- 数据库：wre_pdd（拼多多模仿 · 三级项目）
-- 用途：建库 + 9 表 DDL + 测试数据 INSERT
-- 恢复：mysql -uroot -p"Root@123" < backend/schema.sql
-- =====================================================================

DROP DATABASE IF EXISTS wre_pdd;
CREATE DATABASE wre_pdd DEFAULT CHARSET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE wre_pdd;

-- ============ 1. 分类 ============
CREATE TABLE wre_category (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(50)  NOT NULL COMMENT '分类名',
  icon        VARCHAR(100) NOT NULL DEFAULT '' COMMENT '图标（emoji 或字体名）',
  sort        INT          NOT NULL DEFAULT 0 COMMENT '排序',
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商品分类';

INSERT INTO wre_category (name, icon, sort) VALUES
  ('零食酒水','🍿',1), ('数码家电','📱',2), ('居家百货','🧺',3), ('服饰鞋包','👟',4), ('美妆个护','💄',5),
  ('母婴玩具','🍼',6), ('生鲜水果','🍎',7), ('粮油调味','🌾',8), ('宠物用品','🐱',9), ('运动户外','⚽',10);

-- ============ 2. 商品 ============
CREATE TABLE wre_product (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100) NOT NULL COMMENT '商品标题',
  category_id   INT UNSIGNED NOT NULL COMMENT '所属分类',
  cover         VARCHAR(255) NOT NULL DEFAULT '' COMMENT '封面相对路径',
  images        JSON         NULL     COMMENT '图片数组 JSON',
  description   TEXT         NULL     COMMENT '详情',
  price         DECIMAL(10,2) NOT NULL COMMENT '现价',
  original_price DECIMAL(10,2) NOT NULL DEFAULT 0 COMMENT '原价',
  sales         INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '销量',
  stock         INT UNSIGNED NOT NULL DEFAULT 1000 COMMENT '库存',
  tags          VARCHAR(255) NOT NULL DEFAULT '' COMMENT '逗号分隔标签',
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_category (category_id),
  INDEX idx_price (price),
  INDEX idx_sales (sales),
  FULLTEXT KEY ft_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商品';

INSERT INTO wre_product (id, name, category_id, cover, images, description, price, original_price, sales, stock, tags) VALUES
  (1,  '【百亿补贴】三只松鼠坚果大礼包 1500g', 1, '/materials/三只松鼠坚果大礼包.jpg', ... , 59.90, 128.00, 215832, 500, '百亿补贴,包邮,热卖'),
  (2,  '青岛经典啤酒 500ml*24罐 整箱',       1, '/materials/青岛啤酒.jpg',           ... , 99.00, 138.00,  98756, 800, '包邮,整箱'),
  (3,  '小米Redmi Note 13 智能手机 12+256',    2, '/materials/小米智能手机.jpg',       ... , 1399.00, 1699.00, 15432, 200, '百亿补贴,新品'),
  (4,  '美的变频空调 1.5匹 一级能效 酷省电',   2, '/materials/美的变频空调.jpg',       ... , 2399.00, 2899.00,  4567,  60, '家电下乡,包邮'),
  (5,  '收纳箱 66L 带盖 加厚 家用整理箱 3只装',3, '/materials/收纳箱.jpg',             ... , 39.90, 79.00,    76543, 900, '包邮,热卖'),
  (6,  '南极人加厚被子 6斤 冬被 单人双人 纯棉',3, '/materials/南极人加厚被子.jpg',     ... , 89.00, 159.00,   45678, 400, '包邮,冬季'),
  (7,  '【百亿补贴】安踏运动跑鞋 男女款 缓震透气',4,'/materials/安踏鞋.jpg',             ... , 199.00, 399.00,  165432, 300, '百亿补贴,包邮'),
  (8,  '优衣库风格纯棉T恤 男女同款 短袖 圆领 2件装',4,'/materials/优衣库T恤.jpg',          ... , 49.90, 99.00,   234567,1000, '包邮,基础款'),
  (9,  '【百亿补贴】云南白药牙膏 薄荷香型 180g*3支',5,'/materials/云南白药牙膏.jpg',       ... , 49.90, 89.00,   123456, 600, '百亿补贴,包邮'),
  (10, '屈臣氏洗面奶 氨基酸温和清洁 男女通用 120ml',5,'/materials/屈臣氏洗面奶.jpg',       ... , 29.90, 59.00,    89012, 500, '包邮,新人专享'),
  (11, '好奇纸尿裤 铂金装 XL码 108片 宝宝尿不湿',   6, '/materials/好奇纸尿裤.jpg',          ... , 159.00, 239.00,   34567, 300, '包邮,爆款'),
  (12, '乐高积木 入门级 城市系列 儿童益智玩具 6岁+',6,'/materials/乐高积木.jpg',           ... , 199.00, 299.00,   12345,  80, '包邮,六一'),
  (13, '【新人专享】红富士苹果 5斤装 新鲜脆甜',     7, '/materials/苹果.jpg',               ... , 9.90, 25.90,   198765, 1200, '新人专享,包邮'),
  (14, '【限时秒杀】海南台农芒果 2斤装',            7, '/materials/海南芒果.jpg',           ... , 19.90, 49.90,   123456, 1000, '限时秒杀,包邮'),
  (15, '【百亿补贴】五常大米 10斤装 稻花香',       8, '/materials/五常大米.jpg',           ... , 49.90, 89.00,    65432, 800, '百亿补贴,包邮'),
  (16, '金龙鱼食用调和油 5L 桶装 厨房家用',         8, '/materials/金龙鱼油.jpg',           ... , 79.90, 119.00,   56789, 500, '包邮,粮油'),
  (17, '皇家狗粮 中型犬成犬粮 12kg 狗狗主粮',       9, '/materials/皇家狗粮.jpg',           ... , 399.00, 599.00,   12345,  60, '包邮,品牌'),
  (18, '猫砂 豆腐砂 10L 除臭结团 可冲厕所',       9, '/materials/猫砂豆腐砂.jpg',         ... , 59.90, 99.00,    87654, 700, '包邮,宠物'),
  (19, '迪卡侬折叠帐篷 2人露营帐篷 加厚防雨',      10, '/materials/迪卡侬折叠帐篷.jpg',    ... , 199.00, 359.00,    9876, 100, '包邮,户外'),
  (20, '得力羽毛球拍 双拍套装 初学训练 送羽毛球',  10, '/materials/得力羽毛球拍.jpg',      ... , 79.90, 149.00,   43210, 400, '包邮,运动');
-- （完整 20 条 INSERT 已在 backend/schema.sql 中，此处省略 images 字段以节省篇幅）

-- ============ 3. 用户 ============
CREATE TABLE wre_user (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  username     VARCHAR(50)  NOT NULL UNIQUE COMMENT '用户名',
  phone        VARCHAR(20)  NOT NULL UNIQUE COMMENT '手机号',
  password     VARCHAR(100) NOT NULL COMMENT 'bcrypt 加密后',
  avatar       VARCHAR(255) NOT NULL DEFAULT '' COMMENT '头像',
  nickname     VARCHAR(50)  NOT NULL DEFAULT '' COMMENT '昵称',
  role         VARCHAR(20)  NOT NULL DEFAULT 'user' COMMENT 'user/admin',
  created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户';

-- bcrypt 明文统一为 password（round=10）
INSERT INTO wre_user (username, phone, password, nickname, role) VALUES
  ('admin',  '13800000000', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '拼多多管理员', 'admin'),
  ('wangruen','13900000001', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '王如恩',       'user'),
  ('zhangsan','13900000002', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '张三',         'user'),
  ('lisi',    '13900000003', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '李四',         'user');

-- ============ 4. 购物车 ============
CREATE TABLE wre_cart (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id      INT UNSIGNED NOT NULL,
  product_id   INT UNSIGNED NOT NULL,
  qty          INT          NOT NULL DEFAULT 1,
  checked      TINYINT(1)   NOT NULL DEFAULT 1 COMMENT '0 未选 1 已选',
  created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user (user_id),
  INDEX idx_product (product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='购物车';

INSERT INTO wre_cart (user_id, product_id, qty, checked) VALUES
  (2, 1, 2, 1), (2, 7, 1, 1), (2, 13, 1, 0),
  (3, 3, 1, 1), (3, 15, 2, 1),
  (4, 17, 1, 1), (4, 4, 1, 0);

-- ============ 5. 订单 ============
CREATE TABLE wre_order (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id      INT UNSIGNED NOT NULL,
  total        DECIMAL(10,2) NOT NULL COMMENT '订单金额',
  status       VARCHAR(20)  NOT NULL DEFAULT 'pending' COMMENT 'pending/paid/shipped/done/cancel',
  address      VARCHAR(255) NOT NULL DEFAULT '',
  created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user (user_id),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单';

-- ============ 6. 商品收藏（2026-12-09 新增） ============
CREATE TABLE IF NOT EXISTS wre_favorite (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  product_id INT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY wre_uk_user_product (user_id, product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商品收藏表';

-- ============ 7. 订单明细 ============
CREATE TABLE IF NOT EXISTS wre_order_item (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  qty INT NOT NULL DEFAULT 1,
  price DECIMAL(10,2) NOT NULL COMMENT '下单时单价',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  KEY wre_oi_order (order_id),
  KEY wre_oi_product (product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单明细表';

-- ============ 8. 商品评价 ============
CREATE TABLE IF NOT EXISTS wre_review (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_item_id INT NOT NULL,
  user_id INT NOT NULL,
  product_id INT NOT NULL,
  rating TINYINT NOT NULL DEFAULT 5 COMMENT '1-5 星',
  content VARCHAR(500) DEFAULT '',
  reply_count INT NOT NULL DEFAULT 0,
  like_count INT NOT NULL DEFAULT 0,
  viewed_count INT NOT NULL DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY wre_ru_oi (order_item_id),
  KEY wre_r_user (user_id),
  KEY wre_r_product (product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商品评价表';

-- ============ 9. 历史浏览（2026-12-09 新增） ============
CREATE TABLE IF NOT EXISTS wre_history (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  product_id INT NOT NULL,
  visited_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_user_product (user_id, product_id),
  KEY idx_user_time (user_id, visited_at DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =============== 全部测试数据 ===============
-- 订单（含 wangruen/user_id=2 的 9 单 + 张三/李四各一单）
INSERT IGNORE INTO wre_order (user_id, total, status, address, created_at) VALUES
  (2, 109.80, 'done',    '山东省烟台市芝罘区xx街道1号',   '2026-11-28 10:23:00'),
  (3, 1399.00,'shipped', '山东省青岛市市南区xx花园3栋',   '2026-11-30 14:02:00'),
  (4, 399.00, 'paid',    '山东省济南市历下区xx大厦201',   '2026-12-01 09:15:00'),
  (2, 19.90,  'pending', '山东省威海市环翠区xx路10号',   '2026-12-04 20:45:00'),
  (2, 59.90,  'shipped', '山东省烟台市芝罘区xx街道1号',   '2026-12-05 10:00:00'),
  (2, 1399.00,'shipped', '山东省烟台市芝罘区xx街道1号',   '2026-12-04 15:20:00'),
  (2, 39.90,  'shipped', '山东省烟台市芝罘区xx街道1号',   '2026-12-06 08:30:00'),
  (2, 19.90,  'done',    '山东省烟台市芝罘区xx街道1号',   '2026-12-01 11:00:00'),
  (2, 8.90,   'shipped', '山东省烟台市芝罘区xx街道1号',   '2026-12-07 14:10:00'),
  (2, 5.98,   'paid',    '山东省烟台市芝罘区xx街道1号',   '2026-12-08 09:00:00'),
  (2, 2399.00,'shipped', '山东省烟台市芝罘区xx街道1号',   '2026-12-06 11:30:00'),
  (2, 299.00, 'shipped', '山东省烟台市芝罘区xx街道1号',   '2026-12-05 16:00:00'),
  (2, 79.80,  'shipped', '山东省烟台市芝罘区xx街道1号',   '2026-12-04 09:15:00');

-- 订单明细
INSERT IGNORE INTO wre_order_item (order_id, product_id, qty, price) VALUES
  (5, 1, 1, 59.90),      -- 三只松鼠坚果
  (6, 3, 1, 1399.00),    -- 小米 Redmi
  (7, 5, 1, 39.90),      -- 收纳箱
  (8, 13, 2, 9.95),      -- 苹果 ×2
  (9, 15, 1, 8.90),      -- 五常大米
  (10, 16, 1, 5.98),     -- 金龙鱼调和油
  (11, 4, 1, 2399.00),   -- 美的空调
  (12, 7, 1, 299.00),    -- 安踏鞋
  (13, 1, 2, 39.90);     -- 三只松鼠 ×2

-- 评价
INSERT IGNORE INTO wre_review (order_item_id, user_id, product_id, rating, content, reply_count, like_count, viewed_count) VALUES
  (8, 2, 13, 5, '苹果很新鲜，水分足，发货快！', 3, 18, 2812),
  (7, 2, 5, 4, '收纳箱质量不错，就是有点小', 0, 5, 342),
  (5, 2, 1, 5, '坚果大礼包分量足，送人也体面', 2, 12, 678);

-- 收藏
INSERT IGNORE INTO wre_favorite (user_id, product_id) VALUES
  (2, 1), (2, 3), (2, 13), (3, 7);

-- 历史浏览
INSERT IGNORE INTO wre_history (user_id, product_id, visited_at) VALUES
  (2, 1,  NOW() - INTERVAL 10 MINUTE),
  (2, 3,  NOW() - INTERVAL 2 HOUR),
  (2, 7,  NOW() - INTERVAL 1 DAY),
  (2, 13, NOW() - INTERVAL 2 DAY),
  (2, 4,  NOW() - INTERVAL 3 DAY);
```

---

## 🗂️ 参考
- 完整 SQL 文件：[schema.sql](./schema.sql)（最权威来源，含 20 条完整商品 INSERT）
- 接口文档：[wre_interface.md](./wre_interface.md)
- 代码：后端路由 [routes/](../routes/) 目录
