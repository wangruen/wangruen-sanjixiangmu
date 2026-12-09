/*
 * 姓名：【王如恩】 | 学号：【24002120528】 | 时间：2026-12-09 | 大模型：GLM-5.3-Flash
 * 功能：订单 + 评价接口 —— GET /api/orders（按 status 筛选）/ GET /api/reviews（我的评价列表 + 统计）
 *       注意：wre_pool 是 mysql2 promise 包装，必须 await 风格
 */
const express = require('express');
const router = express.Router();
const { wre_pool } = require('../server');
const { wre_auth } = require('../middleware/wre_auth');

router.use(wre_auth);

/* 功能：获取当前用户订单列表（连明细+商品表；status=pending/paid/shipped/done 可筛选）*/
router.get('/orders', async (req, res) => {
  try {
    const status = req.query.status || '';
    let sql = `SELECT o.id AS order_id, o.status, o.total, o.created_at,
                      oi.id AS item_id, oi.qty,
                      p.id AS product_id, p.name, p.cover, p.price, p.tags, p.original_price
               FROM wre_order o
               JOIN wre_order_item oi ON oi.order_id = o.id
               JOIN wre_product p ON p.id = oi.product_id
               WHERE o.user_id = ?`;
    const params = [req.user.id];
    if (status) { sql += ' AND o.status = ?'; params.push(status); }
    sql += ' ORDER BY o.id DESC, oi.id ASC';
    const [rows] = await wre_pool.query(sql, params);

    // 按 order_id 分组返回
    const orders = {};
    rows.forEach(r => {
      if (!orders[r.order_id]) orders[r.order_id] = {
        order_id: r.order_id, status: r.status, total: Number(r.total).toFixed(2), created_at: r.created_at,
        items: []
      };
      orders[r.order_id].items.push({
        item_id: r.item_id, product_id: r.product_id, name: r.name, cover: r.cover,
        price: Number(r.price).toFixed(2), original_price: r.original_price, tags: r.tags, qty: r.qty
      });
    });
    res.ok(Object.values(orders), '订单列表获取成功');
  } catch (e) { console.error('[GET /orders]', e); res.fail('查询订单失败'); }
});

/* 功能：标记订单为已签收（待收货 Tab 的"确认收货"按钮）*/
router.put('/orders/:id/receive', async (req, res) => {
  try {
    const [r] = await wre_pool.query(
      'UPDATE wre_order SET status="done" WHERE id=? AND user_id=? AND status="shipped"',
      [Number(req.params.id), req.user.id]
    );
    if (r.affectedRows === 0) return res.fail('订单状态不可确认收货', 1);
    res.ok({ order_id: Number(req.params.id) }, '已确认收货');
  } catch (e) { console.error('[PUT /orders/:id/receive]', e); res.fail('操作失败'); }
});

/* 功能：获取当前用户评价列表 + 统计（评价 Tab）*/
router.get('/reviews', async (req, res) => {
  try {
    const [stats] = await wre_pool.query(
      `SELECT COUNT(*) AS total,
              SUM(rating>=4) AS good,
              SUM(reply_count>0) AS replied,
              SUM(viewed_count) AS viewed_sum,
              SUM(like_count) AS liked_sum
       FROM wre_review WHERE user_id = ?`,
      [req.user.id]
    );
    const [rows] = await wre_pool.query(
      `SELECT r.id, r.rating, r.content, r.reply_count, r.like_count, r.viewed_count, r.created_at,
              r.product_id, oi.id AS item_id, oi.qty,
              p.name, p.cover, p.price, p.original_price, p.tags
       FROM wre_review r
       JOIN wre_order_item oi ON oi.id = r.order_item_id
       JOIN wre_product p ON p.id = r.product_id
       WHERE r.user_id = ?
       ORDER BY r.created_at DESC
       LIMIT 50`,
      [req.user.id]
    );
    // 待评价（shipped/done 状态但还没评价的订单商品）
    const [pending] = await wre_pool.query(
      `SELECT oi.id AS item_id, oi.product_id, oi.qty,
              p.name, p.cover, p.price, p.original_price, p.tags
       FROM wre_order o
       JOIN wre_order_item oi ON oi.order_id = o.id
       JOIN wre_product p ON p.id = oi.product_id
       LEFT JOIN wre_review r ON r.order_item_id = oi.id
       WHERE o.user_id = ? AND o.status IN ('shipped','done') AND r.id IS NULL
       ORDER BY o.id DESC
       LIMIT 20`,
      [req.user.id]
    );
    res.ok({ stats: stats[0], reviews: rows, pending }, '评价列表获取成功');
  } catch (e) { console.error('[GET /reviews]', e); res.fail('查询评价失败'); }
});

module.exports = router;
