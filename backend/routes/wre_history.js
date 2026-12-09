/* ============ 三级项目 历史浏览记录 路由 ============ */
const express = require('express');
const router = express.Router();
const { wre_auth } = require('../middleware/wre_auth');
const { wre_pool } = require('../server');

router.use(wre_auth);  // 所有路由需登录（不用 admin）

/* 功能：POST /api/history —— 详情页加载时自动打点浏览；UNIQUE(user_id, product_id) 保证同一商品只保留最后一次时间*/
router.post('/history', async (req, res) => {
  try {
    const { product_id } = req.body || {};
    const pid = Number(product_id);
    if (!pid) return res.fail('product_id 必填', 1);
    const [ps] = await wre_pool.query('SELECT id FROM wre_product WHERE id=?', [pid]);
    if (!ps.length) return res.fail('商品不存在', 1);
    // 先删旧记录（避免 UNIQUE 冲突）→ 再 insert
    await wre_pool.query('DELETE FROM wre_history WHERE user_id=? AND product_id=?', [req.user.id, pid]);
    const [r] = await wre_pool.query(
      'INSERT INTO wre_history (user_id, product_id) VALUES (?, ?)',
      [req.user.id, pid]
    );
    res.ok({ id: r.insertId, product_id: pid, visited_at: new Date().toISOString() }, '已记录浏览');
  } catch (e) { console.error('[POST /history]', e); res.fail('记录失败'); }
});

/* 功能：GET /api/history —— 返回当前用户浏览历史（按时间倒序，连商品表）*/
router.get('/history', async (req, res) => {
  try {
    const [rows] = await wre_pool.query(
      `SELECT h.id, h.product_id, h.visited_at,
              p.name, p.cover, p.price, p.original_price, p.sales
       FROM wre_history h JOIN wre_product p ON p.id = h.product_id
       WHERE h.user_id=?
       ORDER BY h.visited_at DESC`,
      [req.user.id]
    );
    res.ok(rows);
  } catch (e) { console.error('[GET /history]', e); res.fail('查询失败'); }
});

/* 功能：DELETE /api/history/:id —— 删除某一条浏览记录*/
router.delete('/history/:id', async (req, res) => {
  try {
    const [r] = await wre_pool.query(
      'DELETE FROM wre_history WHERE id=? AND user_id=?',
      [Number(req.params.id), req.user.id]
    );
    res.ok({ affected: r.affectedRows });
  } catch (e) { console.error('[DELETE /history/:id]', e); res.fail('删除失败'); }
});

/* 功能：DELETE /api/history —— 一键清空全部浏览历史*/
router.delete('/history', async (req, res) => {
  try {
    const [r] = await wre_pool.query('DELETE FROM wre_history WHERE user_id=?', [req.user.id]);
    res.ok({ affected: r.affectedRows });
  } catch (e) { console.error('[DELETE /history]', e); res.fail('清空失败'); }
});

module.exports = router;
