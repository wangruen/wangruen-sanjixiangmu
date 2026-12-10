/*
 * 姓名：【王如恩】 | 学号：【24002120528】 | 时间：2026-12-05 | 大模型：GLM-5.3-Flash
 * 功能：后台管理路由 —— 统一需 admin 角色（wre_auth + wre_admin）
 *   GET  /api/admin/stats            仪表盘统计（ECharts 数据源）
 *   商品 / 分类 / 用户 的 CRUD（阶段 4 验收点）
 */
const express = require('express');
const router = express.Router();
const { wre_pool } = require('../server');
const { wre_auth, wre_admin } = require('../middleware/wre_auth');

router.use(wre_auth, wre_admin);

/* 功能：仪表盘统计 —— 4 组聚合查询，ECharts 直接消费 */
router.get('/admin/stats', async (req, res) => {
  try {
    const [[total]] = await wre_pool.query(`
      SELECT
        (SELECT COUNT(*) FROM wre_category) AS categories,
        (SELECT COUNT(*) FROM wre_product)   AS products,
        (SELECT COUNT(*) FROM wre_user)     AS users,
        (SELECT COUNT(*) FROM wre_order)    AS orders,
        (SELECT IFNULL(SUM(total),0) FROM wre_order WHERE status IN ('paid','shipped','done')) AS revenue
    `);
    const [byCategory] = await wre_pool.query(`
      SELECT c.name, COUNT(p.id) AS count
        FROM wre_category c LEFT JOIN wre_product p ON p.category_id = c.id
       GROUP BY c.id ORDER BY count DESC, c.sort ASC`);
    const [byStatus] = await wre_pool.query(`
      SELECT status, COUNT(*) AS count FROM wre_order GROUP BY status`);
    const [priceBucket] = await wre_pool.query(`
      SELECT
        SUM(price < 20)              AS cheap,
        SUM(price BETWEEN 20 AND 50) AS mid,
        SUM(price BETWEEN 50 AND 100)AS mid2,
        SUM(price >= 100)            AS high
      FROM wre_product`);
    res.ok({
      total,
      by_category: byCategory,
      by_status:   byStatus,
      price_bucket: priceBucket[0]
    }, '统计成功');
  } catch (e) {
    console.error('[GET /api/admin/stats]', e);
    res.fail('统计失败');
  }
});

/* ============ 商品 CRUD ============ */
router.get('/admin/products', async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const size = Math.min(50, Math.max(1, Number(req.query.size) || 10));
  const [[t]] = await wre_pool.query('SELECT COUNT(*) cnt FROM wre_product');
  const [rows] = await wre_pool.query(
    'SELECT id, name, category_id, cover, price, sales, created_at FROM wre_product ORDER BY id DESC LIMIT ? OFFSET ?',
    [size, (page - 1) * size]
  );
  res.ok({ list: rows, total: t.cnt, page, size, pages: Math.ceil(t.cnt / size) });
});

router.post('/admin/products', async (req, res) => {
  const { name, category_id, cover, description, price, original_price, tags } = req.body;
  if (!name || !category_id || price == null) return res.fail('必填项缺失', 400);
  const [r] = await wre_pool.query(
    `INSERT INTO wre_product (name, category_id, cover, description, price, original_price, tags)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [name, category_id, cover || '', description || '', price, original_price || price, tags || '']
  );
  res.ok({ id: r.insertId }, '新增成功');
});

router.put('/admin/products/:id', async (req, res) => {
  const id = Number(req.params.id);
  const fields = []; const vals = [];
  for (const k of ['name','category_id','cover','description','price','original_price','stock','tags']) {
    if (req.body[k] !== undefined) { fields.push(`${k}=?`); vals.push(req.body[k]); }
  }
  if (!fields.length) return res.fail('无更新字段', 400);
  vals.push(id);
  await wre_pool.query(`UPDATE wre_product SET ${fields.join(',')} WHERE id=?`, vals);
  res.ok(null, '修改成功');
});

router.delete('/admin/products/:id', async (req, res) => {
  const [r] = await wre_pool.query('DELETE FROM wre_product WHERE id=?', [Number(req.params.id)]);
  res.ok({ deleted: r.affectedRows }, r.affectedRows ? '删除成功' : '商品不存在');
});

/* ============ 分类 CRUD ============ */
// 功能：分类列表 —— 分页 + 搜索，覆盖前台导航所需全部字段
router.get('/admin/categories', async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const size = Math.min(50, Math.max(1, Number(req.query.size) || 10));
  const kw   = (req.query.kw || '').trim();
  const whereKw = kw ? 'WHERE name LIKE ?' : '';
  const vals = kw ? [`%${kw}%`] : [];
  const [[t]] = await wre_pool.query(`SELECT COUNT(*) cnt FROM wre_category ${whereKw}`, vals);
  const [rows] = await wre_pool.query(
    `SELECT id, name, icon, sort FROM wre_category ${whereKw} ORDER BY sort ASC, id ASC LIMIT ? OFFSET ?`,
    [...vals, size, (page - 1) * size]
  );
  res.ok({ list: rows, total: t.cnt, page, size, pages: Math.ceil(t.cnt / size) });
});

router.post('/admin/categories', async (req, res) => {
  const { name, icon, sort } = req.body;
  if (!name) return res.fail('分类名必填', 400);
  const [r] = await wre_pool.query('INSERT INTO wre_category (name, icon, sort) VALUES (?,?,?)', [name, icon || '', sort || 0]);
  res.ok({ id: r.insertId });
});
router.put('/admin/categories/:id', async (req, res) => {
  const fields = []; const vals = [];
  for (const k of ['name','icon','sort']) if (req.body[k] !== undefined) { fields.push(`${k}=?`); vals.push(req.body[k]); }
  if (!fields.length) return res.fail('无更新字段', 400);
  vals.push(Number(req.params.id));
  await wre_pool.query(`UPDATE wre_category SET ${fields.join(',')} WHERE id=?`, vals);
  res.ok(null);
});
router.delete('/admin/categories/:id', async (req, res) => {
  await wre_pool.query('DELETE FROM wre_category WHERE id=?', [Number(req.params.id)]);
  res.ok(null);
});

/* ============ 用户 CRUD ============ */
const bcrypt = require('bcryptjs');

// 功能：用户列表 —— 分页 + 搜索（按用户名/昵称/手机号模糊匹配）
router.get('/admin/users', async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const size = Math.min(50, Math.max(1, Number(req.query.size) || 10));
  const kw   = (req.query.kw || '').trim();
  const whereKw = kw ? 'WHERE username LIKE ? OR nickname LIKE ? OR phone LIKE ?' : '';
  const vals = kw ? [`%${kw}%`, `%${kw}%`, `%${kw}%`] : [];
  const [[t]] = await wre_pool.query(`SELECT COUNT(*) cnt FROM wre_user ${whereKw}`, vals);
  const [rows] = await wre_pool.query(
    `SELECT id, username, phone, nickname, role, created_at FROM wre_user ${whereKw} ORDER BY id ASC LIMIT ? OFFSET ?`,
    [...vals, size, (page - 1) * size]
  );
  res.ok({ list: rows, total: t.cnt, page, size, pages: Math.ceil(t.cnt / size) });
});

// 功能：新增用户 —— 密码 bcrypt 加密，默认 role=user
router.post('/admin/users', async (req, res) => {
  const { username, phone, nickname, password, role } = req.body;
  if (!username || !password) return res.fail('用户名和密码必填', 400);
  const [[dup]] = await wre_pool.query('SELECT id FROM wre_user WHERE username=?', [username]);
  if (dup) return res.fail('用户名已存在', 400);
  const hash = bcrypt.hashSync(password, 10);
  const [r] = await wre_pool.query(
    `INSERT INTO wre_user (username, phone, nickname, password, role) VALUES (?,?,?,?,?)`,
    [username, phone || '', nickname || username, hash, role === 'admin' ? 'admin' : 'user']
  );
  res.ok({ id: r.insertId }, '新增用户成功');
});

// 功能：修改用户 —— 支持仅改昵称/手机/角色；若带 password 则重新加密存库
router.put('/admin/users/:id', async (req, res) => {
  const id = Number(req.params.id);
  const fields = []; const vals = [];
  for (const k of ['username','phone','nickname','role']) {
    if (req.body[k] !== undefined) { fields.push(`${k}=?`); vals.push(req.body[k]); }
  }
  if (req.body.password && String(req.body.password).trim()) {
    fields.push('password=?');
    vals.push(bcrypt.hashSync(String(req.body.password).trim(), 10));
  }
  if (!fields.length) return res.fail('无更新字段', 400);
  vals.push(id);
  const [r] = await wre_pool.query(`UPDATE wre_user SET ${fields.join(',')} WHERE id=?`, vals);
  res.ok({ affected: r.affectedRows }, r.affectedRows ? '修改用户成功' : '用户不存在');
});

router.delete('/admin/users/:id', async (req, res) => {
  await wre_pool.query('DELETE FROM wre_user WHERE id=? AND role <> ?', [Number(req.params.id), 'admin']);
  res.ok(null);
});

module.exports = router;
