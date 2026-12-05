/*
 * 姓名：【王如恩】 | 学号：【24002120528】 | 时间：2026-12-05 | 大模型：GLM-5.3-Flash
 * 功能：商品路由 —— 列表 / 详情 / 搜索 / 秒杀
 *   GET  /api/products?category=1&page=1&size=10&sort=sales|price|new
 *   GET  /api/products/:id        详情
 *   GET  /api/products/search?q=梨&page=1
 *   GET  /api/products/seckill    限时秒杀（tags 含 "限时秒杀"）
 */
const express = require('express');
const router = express.Router();
const { wre_pool } = require('../server');

/* 功能：SQL 拼 WHERE（动态可选：分类 + 价格区间）*/
function wre_buildListWhere(query) {
  const conds = [];
  const params = [];
  if (query.category) { conds.push('category_id = ?'); params.push(Number(query.category)); }
  if (query.min_price) { conds.push('price >= ?'); params.push(Number(query.min_price)); }
  if (query.max_price) { conds.push('price <= ?'); params.push(Number(query.max_price)); }
  return { where: conds.length ? `WHERE ${conds.join(' AND ')}` : '', params };
}

/* 功能：统一排序字段映射（防 SQL 注入，仅允许枚举）*/
function wre_buildSort(sort) {
  switch (sort) {
    case 'price_desc': return 'price DESC';
    case 'price_asc':  return 'price ASC';
    case 'sales':      return 'sales DESC';
    case 'new':        return 'created_at DESC';
    default:           return 'id ASC';
  }
}

/* 功能：商品列表（首页商品流 + 分类页共用，支持分页和排序）*/
router.get('/products', async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const size = Math.min(50, Math.max(1, Number(req.query.size) || 10));
    const { where, params } = wre_buildListWhere(req.query);
    const sort = wre_buildSort(req.query.sort);

    const [[totalRow]] = await wre_pool.query(
      `SELECT COUNT(*) cnt FROM wre_product ${where}`, params
    );
    const [rows] = await wre_pool.query(
      `SELECT id, name, category_id, cover, price, original_price, sales, tags
         FROM wre_product ${where} ORDER BY ${sort} LIMIT ? OFFSET ?`,
      [...params, size, (page - 1) * size]
    );
    res.ok({
      list: rows,
      total: totalRow.cnt,
      page, size,
      pages: Math.ceil(totalRow.cnt / size)
    }, '商品列表获取成功');
  } catch (e) {
    console.error('[GET /api/products]', e);
    res.fail('获取商品列表失败');
  }
});

/* 功能：关键词搜索（课程指导书必做：标题或描述或标签含关键词命中）—— 必须写在 /products/:id 之前，防止 Express 把 search 当 id */
router.get('/products/search', async (req, res) => {
  try {
    const q = (req.query.q || '').trim();
    const page = Math.max(1, Number(req.query.page) || 1);
    const size = Math.min(50, Math.max(1, Number(req.query.size) || 10));
    if (!q) return res.ok({ list: [], total: 0, page, size, pages: 0 }, '请输入关键词');

    const like = `%${q}%`;
    const [[totalRow]] = await wre_pool.query(
      `SELECT COUNT(*) cnt FROM wre_product WHERE name LIKE ? OR description LIKE ? OR tags LIKE ?`,
      [like, like, like]
    );
    const [rows] = await wre_pool.query(
      `SELECT id, name, category_id, cover, price, original_price, sales, tags
         FROM wre_product WHERE name LIKE ? OR description LIKE ? OR tags LIKE ?
         ORDER BY sales DESC LIMIT ? OFFSET ?`,
      [like, like, like, size, (page - 1) * size]
    );
    res.ok({
      list: rows,
      total: totalRow.cnt,
      page, size,
      pages: Math.ceil(totalRow.cnt / size),
      keyword: q
    }, '搜索成功');
  } catch (e) {
    console.error('[GET /api/products/search]', e);
    res.fail('搜索失败');
  }
});

/* 功能：限时秒杀（首页 banner 下方秒杀区，tags 含 "限时秒杀"）—— 必须写在 /products/:id 之前 */
router.get('/products/seckill', async (req, res) => {
  try {
    const [rows] = await wre_pool.query(
      `SELECT id, name, cover, price, original_price, sales
         FROM wre_product WHERE tags LIKE '%限时秒杀%' LIMIT 6`
    );
    res.ok(rows, '秒杀商品获取成功');
  } catch (e) {
    console.error('[GET /api/products/seckill]', e);
    res.fail('获取秒杀失败');
  }
});

/* 功能：商品详情（URL 传参 id，详情页用 location.search 解析）—— 写在 search/seckill 之后，防止动态参数覆盖静态路由 */
router.get('/products/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!id) return res.fail('参数错误');
    const [rows] = await wre_pool.query(
      'SELECT * FROM wre_product WHERE id = ?', [id]
    );
    if (!rows.length) return res.fail('商品不存在', 404, null);
    const product = rows[0];
    // JSON 字段转数组（存字符串兼容）
    try { product.images = typeof product.images === 'string' ? JSON.parse(product.images) : product.images; } catch (e) { product.images = []; }
    res.ok(product, '商品详情获取成功');
  } catch (e) {
    console.error('[GET /api/products/:id]', e);
    res.fail('获取商品详情失败');
  }
});

module.exports = router;
