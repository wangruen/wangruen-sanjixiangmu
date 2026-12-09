-- ============================================================
-- 商品收藏表（购物车改造为收藏功能）
-- ============================================================
CREATE TABLE IF NOT EXISTS wre_favorite (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  product_id INT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY wre_uk_user_product (user_id, product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商品收藏表';

-- 测试数据：wangruen(id=2) 收藏 3 件，zhangsan(id=3) 收藏 1 件
INSERT IGNORE INTO wre_favorite (user_id, product_id) VALUES
  (2, 1), (2, 3), (2, 13),
  (3, 7);

SELECT * FROM wre_favorite ORDER BY id;
