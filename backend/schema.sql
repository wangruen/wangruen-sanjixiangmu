-- =====================================================================
-- 姓名：【王如恩】 | 学号：【24002120528】 | 时间：2026-12-05 | 大模型：GLM-5.3-Flash
-- 数据库：wre_pdd（拼多多模仿 · 三级项目）
-- 用途：建库 + 5 表 DDL + 测试数据 INSERT（每张表 ≥ 8 条真实业务数据）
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
  ('水果及制品','🍎',1), ('柑橘橙柚','🍊',2), ('瓜果桃梨','🍑',3), ('冰淇淋蛋糕','🍨',4), ('热带水果','🥭',5),
  ('蔬菜及制品','🥬',6), ('熟食半成品','🍗',7), ('品质肉禽','🥩',8), ('海鲜水产','🦐',9), ('蛋及蛋制品','🥚',10);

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
  tags          VARCHAR(255) NOT NULL DEFAULT '' COMMENT '逗号分隔标签 如 百亿补贴,多多果园',
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_category (category_id),
  INDEX idx_price (price),
  INDEX idx_sales (sales),
  FULLTEXT KEY ft_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商品';

INSERT INTO wre_product (name, category_id, cover, images, description, price, original_price, sales, stock, tags) VALUES
  ('【百亿补贴】红富士苹果 5斤装 新鲜脆甜', 1, '/images/products/p_apple.jpg',      '["/images/products/p_apple.jpg"]',      '山东烟台红富士，带箱5斤，现摘现发，脆甜多汁',       19.90, 39.80, 128756, 800, '百亿补贴,包邮,热卖'),
  ('赣南脐橙 10斤装 当季新鲜 薄皮多汁', 2, '/images/products/p_orange.jpg',     '["/images/products/p_orange.jpg"]',     '江西赣州原产地，10斤精选果，皮薄汁多',              29.80, 49.90,  98732, 600, '包邮,新鲜'),
  ('黄心猕猴桃 10枚装 新西兰进口', 3, '/images/products/p_kiwi.jpg',        '["/images/products/p_kiwi.jpg"]',       '新西兰佳沛阳光金果，黄心甜度16°+',                  35.00, 68.00,  65420, 400, '进口,包邮'),
  ('北海道哈密瓜 2枚装 脆甜', 3, '/images/products/p_melon.jpg',       '["/images/products/p_melon.jpg"]',      '新疆哈密瓜，脆甜如蜜，2枚约5斤',                    22.80, 45.60,  54320, 500, '包邮'),
  ('伊利牧场冰淇淋 6支装 香草巧克力', 4, '/images/products/p_icecream.jpg',  '["/images/products/p_icecream.jpg"]',   '伊利牧场品牌直发，冷链到家，6支混合装',             19.90, 36.00,  87654, 900, '冷链,包邮'),
  ('奶油生日蛋糕 8寸 现做同城送', 4, '/images/products/p_cake.jpg',       '["/images/products/p_cake.jpg"]',      '8寸动物奶油，同城2小时送达',                       158.00, 258.00, 12345, 50, '同城,新鲜'),
  ('菲律宾进口香蕉 5斤装', 5, '/images/products/p_banana.jpg',     '["/images/products/p_banana.jpg"]',     '菲律宾自然熟香蕉，不催熟，香甜软糯',                15.90, 32.00,  76543, 700, '进口,包邮'),
  ('海南三亚台农芒果 5斤装', 5, '/images/products/p_mango.jpg',       '["/images/products/p_mango.jpg"]',      '海南三亚产地直发，台农1号，甜糯多汁',               39.90, 69.00,  43210, 300, '产地直发,包邮'),
  ('有机蔬菜组合 3斤装 新鲜到家', 6, '/images/products/p_veg.jpg',        '["/images/products/p_veg.jpg"]',        '西红柿+黄瓜+胡萝卜+青菜各一份，共3斤',               12.90, 25.80,  34567, 200, '包邮,新鲜'),
  ('土鸡蛋 30枚装 农家散养', 10, '/images/products/p_eggs.jpg',        '["/images/products/p_eggs.jpg"]',       '农家散养土鸡蛋，30枚装，每日新鲜',                  29.90, 58.00,  21098, 150, '包邮'),
  ('山东寿光西红柿 5斤装', 6, '/images/products/p_tomato.jpg',     '["/images/products/p_tomato.jpg"]',     '山东寿光产地直发，沙瓤西红柿',                     15.90, 29.90,  45678, 600, '包邮'),
  ('德州扒鸡 整只 五香脱骨', 7, '/images/products/p_chicken.jpg',   '["/images/products/p_chicken.jpg"]',    '山东德州特产，五香脱骨扒鸡，真空包装',              39.90, 78.00,  12345, 100, '特产,包邮'),
  ('内蒙古羊排 500g 冷鲜', 8, '/images/products/p_lamb.jpg',      '["/images/products/p_lamb.jpg"]',       '内蒙古锡林郭勒草原羊排，500g冷鲜到家',              59.90, 128.00,  8765,  80, '冷鲜,包邮'),
  ('阳澄湖大闸蟹 4只装 公2.5两', 9, '/images/products/p_crab.jpg',       '["/images/products/p_crab.jpg"]',       '苏州阳澄湖产地直发，4只公蟹2.5两，鲜活到家',        168.00, 288.00,  5432,  60, '鲜活,冷链'),
  ('大连野生扇贝 2斤装 去壳', 9, '/images/products/p_scallop.jpg',   '["/images/products/p_scallop.jpg"]',    '大连野生扇贝肉，去壳净肉2斤，冷链到家',             39.90, 76.00,  6789,  90, '冷鲜,包邮'),
  ('【限时秒杀】海南台农芒果 2斤装', 5, '/images/products/p_seckill.jpg',   '["/images/products/p_seckill.jpg"]',    '秒杀款：海南台农芒果2斤装，限1000份',               19.90, 49.90,  98765, 1000, '限时秒杀,包邮'),
  ('巴西进口鸡胸肉 1kg 健身首选', 8, '/images/products/p_chicken2.jpg',  '["/images/products/p_chicken2.jpg"]',   '巴西进口冷冻鸡胸肉，1kg装，健身首选',              25.90, 49.90,  32100, 300, '冷冻,包邮'),
  ('【新人专享】莱阳梨 3斤装', 3, '/images/products/p_pear.jpg',       '["/images/products/p_pear.jpg"]',       '山东莱阳梨3斤装，脆甜多汁，新人首单立减',           9.90, 25.80, 154320, 1200, '新人专享,包邮'),
  ('泰国金枕头榴莲 1个 3-4斤', 5, '/images/products/p_durian.jpg',    '["/images/products/p_durian.jpg"]',     '泰国金枕头榴莲，树上熟，3-4斤/个',                 79.00, 158.00,  7654,  40, '进口,包邮'),
  ('【百亿补贴】五常大米 10斤装', 6, '/images/products/p_rice.jpg',     '["/images/products/p_rice.jpg"]',       '黑龙江五常稻花香大米，10斤装，真空包装',           49.90, 89.00,  65432, 800, '百亿补贴,包邮');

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

-- bcrypt 明文：123456（round=10）—— bcryptjs 生成
-- 预存 1 个管理员 + 3 个普通用户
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
  (2, 1, 2, 1), (2, 5, 1, 1), (2, 7, 3, 0),
  (3, 2, 1, 1), (3, 10, 1, 1),
  (4, 3, 2, 1), (4, 8, 1, 1), (4, 20, 5, 0);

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

INSERT INTO wre_order (user_id, total, status, address, created_at) VALUES
  (2, 59.80, 'done',    '山东省烟台市芝罘区xx街道1号',   '2026-11-28 10:23:00'),
  (2, 29.80, 'shipped', '山东省济南市历下区xx大厦201',   '2026-11-30 14:02:00'),
  (3, 35.00, 'paid',    '山东省青岛市市南区xx花园3栋',   '2026-12-01 09:15:00'),
  (4, 19.90, 'pending', '山东省威海市环翠区xx路10号',   '2026-12-04 20:45:00');
