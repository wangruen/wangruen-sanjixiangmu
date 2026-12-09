/*
 * 姓名：【王如恩】 | 学号：【24002120528】 | 时间：2026-12-09 | 大模型：GLM-5.3-Flash
 * 功能：商品收藏接口 —— GET 列表(连商品表) / POST 收藏 / DELETE 取消收藏 / GET check 是否已收藏（均需 JWT 登录）
 *       注意：wre_pool 是 mysql2 的 promise 包装，必须用 await 风格，不能传回调
 */
const express = require('express');
const router = express.Router();
const { wre_pool } = require('../server');
const { wre_auth } = require('../middleware/wre_auth');

router.use(wre_auth);

/* 功能：获取当前用户的收藏列表（连商品表取名称/价格/封面）*/
router.get('/favorites', async (req, res) => {
  try {
    const [rows] = await wre_pool.query(
      `SELECT f.id AS fav_id, f.created_at AS fav_time,
              p.id, p.name, p.cover, p.price, p.original_price, p.sales, p.tags
       FROM wre_favorite f
       JOIN wre_product p ON p.id = f.product_id
       WHERE f.user_id = ?
       ORDER BY f.created_at DESC, f.id DESC`,
      [req.user.id]
    );
    res.ok(rows, '收藏列表获取成功');
  } catch (e) {
    console.error('[GET /api/favorites]', e);
    res.fail('查询收藏失败');
  }
});

/* 功能：收藏商品（同一商品重复收藏时提示已收藏）*/
router.post('/favorites', async (req, res) => {
  try {
    const pid = Number(req.body && req.body.product_id);
    if (!pid) return res.fail('参数错误：缺少 product_id', 400);
    const [r] = await wre_pool.query(
      'INSERT IGNORE INTO wre_favorite (user_id, product_id) VALUES (?, ?)',
      [req.user.id, pid]
    );
    if (r.affectedRows === 0) return res.fail('该商品已在收藏夹中');
    res.ok({ product_id: pid }, '收藏成功');
  } catch (e) {
    console.error('[POST /api/favorites]', e);
    res.fail('收藏失败');
  }
});

/* 功能：取消收藏（按商品 id 删除当前用户的收藏记录）*/
router.delete('/favorites/:productId', async (req, res) => {
  try {
    const pid = Number(req.params.productId);
    if (!pid) return res.fail('参数错误', 400);
    const [r] = await wre_pool.query(
      'DELETE FROM wre_favorite WHERE user_id = ? AND product_id = ?',
      [req.user.id, pid]
    );
    if (r.affectedRows === 0) return res.fail('该商品不在收藏夹中', 404);
    res.ok({ product_id: pid }, '已取消收藏');
  } catch (e) {
    console.error('[DELETE /api/favorites/:productId]', e);
    res.fail('取消收藏失败');
  }
});

/* 功能：查询某商品是否已收藏（详情页收藏按钮初始状态用）*/
router.get('/favorites/check/:productId', async (req, res) => {
  try {
    const pid = Number(req.params.productId);
    const [rows] = await wre_pool.query(
      'SELECT id FROM wre_favorite WHERE user_id = ? AND product_id = ? LIMIT 1',
      [req.user.id, pid]
    );
    res.ok({ favorited: rows.length > 0 });
  } catch (e) {
    console.error('[GET /api/favorites/check/:productId]', e);
    res.fail('查询失败');
  }
});

module.exports = router;
