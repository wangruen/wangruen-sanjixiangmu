/*
 * 姓名：【王如恩】 | 学号：【24002120528】 | 时间：2026-12-05 | 大模型：GLM-5.3-Flash
 * 功能：购物车 CRUD —— 全部需登录，操作隔离在 req.user.id 下
 *   GET    /api/cart           查当前用户购物车（含商品信息）
 *   POST   /api/cart           加商品 / 改数量
 *   DELETE /api/cart/:id       移除
 *   POST   /api/cart/toggle    勾选 / 取消
 *   POST   /api/cart/toggle-all
 *   POST   /api/cart/clear     清空
 */
const express = require('express');
const router = express.Router();
const { wre_pool } = require('../server');
const { wre_auth } = require('../middleware/wre_auth');

router.use(wre_auth);

/* 功能：查当前用户购物车（LEFT JOIN 商品详情）*/
router.get('/cart', async (req, res) => {
  try {
    const [rows] = await wre_pool.query(
      `SELECT c.id, c.qty, c.checked, c.product_id,
              p.name, p.cover, p.price, p.original_price, p.stock
         FROM wre_cart c JOIN wre_product p ON p.id = c.product_id
        WHERE c.user_id = ? ORDER BY c.id DESC`,
      [req.user.id]
    );
    // 汇总统计
    let checkedCount = 0, totalMoney = 0, totalQty = 0;
    rows.forEach(c => {
      totalQty += c.qty;
      if (c.checked) { checkedCount++; totalMoney += Number(c.price) * c.qty; }
    });
    res.ok({ list: rows, totalQty, totalMoney: Number(totalMoney.toFixed(2)), checkedCount }, '购物车获取成功');
  } catch (e) {
    console.error('[GET /api/cart]', e);
    res.fail('获取购物车失败');
  }
});

/* 功能：加购物车（已存在则累加数量）*/
router.post('/cart', async (req, res) => {
  try {
    const { product_id, qty = 1 } = req.body || {};
    if (!product_id || qty <= 0) return res.fail('参数错误', 400, null);

    const user_id = req.user.id;
    const qtyInt  = Math.floor(Number(qty));

    const [[exist]] = await wre_pool.query(
      'SELECT id, qty FROM wre_cart WHERE user_id = ? AND product_id = ? LIMIT 1',
      [user_id, product_id]
    );
    if (exist) {
      await wre_pool.query('UPDATE wre_cart SET qty = qty + ? WHERE id = ?', [qtyInt, exist.id]);
    } else {
      await wre_pool.query(
        'INSERT INTO wre_cart (user_id, product_id, qty) VALUES (?, ?, ?)',
        [user_id, product_id, qtyInt]
      );
    }
    res.ok(null, '已加入购物车');
  } catch (e) {
    console.error('[POST /api/cart]', e);
    res.fail('加入购物车失败');
  }
});

/* 功能：修改数量 */
router.put('/cart/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { qty } = req.body || {};
    if (!id || qty <= 0) return res.fail('参数错误', 400, null);
    const [r] = await wre_pool.query(
      'UPDATE wre_cart SET qty = ? WHERE id = ? AND user_id = ?',
      [Math.floor(Number(qty)), id, req.user.id]
    );
    if (r.affectedRows === 0) return res.fail('购物车项不存在', 404, null);
    res.ok(null, '数量已更新');
  } catch (e) {
    console.error('[PUT /api/cart/:id]', e);
    res.fail('更新数量失败');
  }
});

/* 功能：删除购物车项 */
router.delete('/cart/:id', async (req, res) => {
  try {
    const [r] = await wre_pool.query(
      'DELETE FROM wre_cart WHERE id = ? AND user_id = ?',
      [Number(req.params.id), req.user.id]
    );
    res.ok({ deleted: r.affectedRows }, r.affectedRows ? '已删除' : '购物车项不存在');
  } catch (e) {
    console.error('[DELETE /api/cart/:id]', e);
    res.fail('删除购物车失败');
  }
});

/* 功能：单条勾选 / 取消 */
router.post('/cart/toggle', async (req, res) => {
  const { id } = req.body || {};
  if (!id) return res.fail('参数错误', 400, null);
  const [[row]] = await wre_pool.query('SELECT checked FROM wre_cart WHERE id = ? AND user_id = ?', [id, req.user.id]);
  if (!row) return res.fail('购物车项不存在', 404, null);
  const next = row.checked ? 0 : 1;
  await wre_pool.query('UPDATE wre_cart SET checked = ? WHERE id = ?', [next, id]);
  res.ok({ id, checked: !!next }, '已更新');
});

/* 功能：全选 / 取消全选 */
router.post('/cart/toggle-all', async (req, res) => {
  const { checked } = req.body || {};
  const val = checked ? 1 : 0;
  await wre_pool.query('UPDATE wre_cart SET checked = ? WHERE user_id = ?', [val, req.user.id]);
  res.ok({ checked: !!val }, '已更新');
});

/* 功能：清空购物车（结算前用）*/
router.post('/cart/clear', async (req, res) => {
  await wre_pool.query('DELETE FROM wre_cart WHERE user_id = ?', [req.user.id]);
  res.ok(null, '购物车已清空');
});

module.exports = router;
