-- ============================================================
-- 订单明细 + 商品评价（配套 orders.html 评价/待收货 页）
-- ============================================================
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

-- 补 wre_order 测试数据（user_id=2 wangruen）
INSERT IGNORE INTO wre_order (user_id, total, status, address, created_at) VALUES
  (2, 59.90, 'shipped', '山东省烟台市芝罘区xx街道1号', '2026-12-05 10:00:00'),
  (2, 1399.00, 'shipped', '山东省烟台市芝罘区xx街道1号', '2026-12-04 15:20:00'),
  (2, 39.90, 'shipped', '山东省烟台市芝罘区xx街道1号', '2026-12-06 08:30:00'),
  (2, 19.90, 'done',    '山东省烟台市芝罘区xx街道1号', '2026-12-01 11:00:00'),
  (2, 8.90,  'shipped', '山东省烟台市芝罘区xx街道1号', '2026-12-07 14:10:00'),
  (2, 5.98,  'paid',    '山东省烟台市芝罘区xx街道1号', '2026-12-08 09:00:00');

-- 补订单明细（关联商品）
INSERT IGNORE INTO wre_order_item (order_id, product_id, qty, price) VALUES
  (5, 1, 1, 59.90),      -- 三只松鼠坚果
  (6, 3, 1, 1399.00),    -- 小米 Redmi
  (7, 5, 1, 39.90),      -- 收纳箱
  (8, 13, 2, 9.95),      -- 苹果 ×2
  (9, 15, 1, 8.90),      -- 五常大米
  (10, 16, 1, 5.98);     -- 金龙鱼调和油

-- 已有评价（完成订单的商品）
INSERT IGNORE INTO wre_review (order_item_id, user_id, product_id, rating, content, reply_count, like_count, viewed_count) VALUES
  (8, 2, 13, 5, '苹果很新鲜，水分足，发货快！', 3, 18, 2812),
  (7, 2, 5, 4, '收纳箱质量不错，就是有点小', 0, 5, 342),
  (5, 2, 1, 5, '坚果大礼包分量足，送人也体面', 2, 12, 678);

SELECT * FROM wre_order_item;
SELECT * FROM wre_review;
