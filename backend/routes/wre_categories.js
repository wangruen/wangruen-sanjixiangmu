/*
 * 姓名：【王如恩】 | 学号：【24002120528】 | 时间：2026-12-05 | 大模型：GLM-5.3-Flash
 * 功能：分类路由 —— GET /api/categories 返回所有分类（按 sort 升序）
 */
const express = require('express');
const router = express.Router();
const { wre_pool } = require('../server');

/* 功能：返回全部分类（列表页、首页分类宫格共用）*/
router.get('/categories', async (req, res) => {
  try {
    const [rows] = await wre_pool.query(
      'SELECT id, name, icon, sort FROM wre_category ORDER BY sort ASC, id ASC'
    );
    res.ok(rows, '分类列表获取成功');
  } catch (e) {
    console.error('[GET /api/categories]', e);
    res.fail('获取分类失败');
  }
});

module.exports = router;
