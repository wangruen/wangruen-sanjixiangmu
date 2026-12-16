﻿/*
 * 姓名：【王如恩】 | 学号：【24002120528】 | 时间：2026-12-05 | 大模型：GLM-5.3-Flash
 * 功能：Express 入口 —— 加载 .env、连接 MySQL、挂载 cors + 统一 res 方法 + JWT 鉴权、静态托管 frontend、注册路由
 * 注意：中间件顺序 —— 先 cors/parser → 再 res.ok/fail 全局方法 → 再 health/stats 系统路由 → 最后业务路由
 */
require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');

const wre_PORT   = process.env.PORT   || 8528;
const wre_ORIGIN = process.env.CORS_ORIGIN || '*';

/* 功能：创建 MySQL 连接池（promise 版本），整个后端共用。
 *   MySQL 8 默认用 caching_sha2_password，需 allowPublicKeyRetrieval=true 让驱动自动从服务端拉公钥；
 *   本地课程作业场景，风险可接受（仅限 localhost 连接）。*/
const wre_pool = mysql.createPool({
  host:     process.env.DB_HOST,
  user:     process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4',
  allowPublicKeyRetrieval: true,
  /* 云数据库（如 Aiven）强制 TLS —— DB_SSL=true 时启用加密连接，本地 MySQL 不受影响 */
  ssl: process.env.DB_SSL === 'true' ? { minVersion: 'TLSv1.2', rejectUnauthorized: true } : undefined
});
module.exports.wre_pool = wre_pool;

const app = express();

/* 功能：① 全局中间件 —— cors 开放全部跨域，body 解析 json + urlencoded */
app.use(cors({ origin: wre_ORIGIN, credentials: true }));
app.use(express.json({ limit: '4mb' }));
app.use(express.urlencoded({ extended: true }));

/* 功能：② 全局 res 方法（必须在所有业务路由之前挂载）*/
app.use((req, res, next) => {
  res.ok   = (data, msg = 'ok')        => res.json({ code: 0, msg, data });
  res.fail = (msg = 'fail', code = 1, data = null) => {
    // code 含义：0 成功 / 1 业务失败 / 401 未登录 / 403 无权限 / 404 接口或资源不存在 / 500 服务器内部
    const realHttp = code === 401 ? 401 : code === 403 ? 403 : code === 404 ? 404 : 200;
    res.status(realHttp).json({ code, msg, data });
  };
  next();
});

/* 功能：③ 系统级路由（health / stats 独立于 /api 业务组，不受 JWT 干扰）*/
app.get('/api/health', (req, res) => res.ok({
  service: 'wre_pdd_三级项目',
  time:    new Date().toISOString()
}));

/* 功能：④ 业务路由 */
app.use('/api', require('./routes/wre_ai'));        // AI 导购（无 JWT 依赖，先挂载）
app.use('/api', require('./routes/wre_categories'));
app.use('/api', require('./routes/wre_products'));
app.use('/api', require('./routes/wre_auth'));
app.use('/api', require('./routes/wre_cart'));
app.use('/api', require('./routes/wre_favorites'));  // 商品收藏（购物车改造）
app.use('/api', require('./routes/wre_orders'));     // 订单 + 评价
app.use('/api', require('./routes/wre_history'));    // 历史浏览（普通用户即可 —— 必须在 wre_admin 之前注册避免被 403 覆盖）
app.use('/api', require('./routes/wre_admin'));

/* 功能：⑤ 静态托管 —— 商品真实素材（虚拟路径 /materials/ 映射到 materials/）*/
app.use('/materials', express.static(path.join(__dirname, '..', 'materials'), {
  // 中文+空格文件名自动 URL 解码
  setHeaders: (res) => { res.setHeader('Cache-Control', 'public, max-age=3600'); }
}));

/* 功能：⑥ 静态托管 frontend/（前端 HTML/CSS/JS/生成的占位商品图）*/
app.use(express.static(path.join(__dirname, '..', 'frontend')));

/* 功能：⑥ 兜底 404 + 错误（必须在最后）*/
app.use((req, res) => {
  if (typeof res.fail === 'function') return res.fail('接口不存在', 404, null);
  res.status(404).json({ code: 404, msg: '接口不存在', data: null });
});
app.use((err, req, res, next) => {
  console.error('[wre_server 错误]', err);
  if (typeof res.fail === 'function') return res.fail(err.message || '服务器内部错误', 500, null);
  res.status(500).json({ code: 500, msg: err.message || '服务器内部错误', data: null });
});

/* 功能：启动入口 —— 先测试 MySQL 连通，成功后监听端口 8528 */
wre_pool.query('SELECT 1 AS ok')
  .then(() => {
    app.listen(wre_PORT, () => {
      console.log('==========================================');
      console.log(`  拼多多模仿 · 三级项目 已启动`);
      console.log(`  端口：${wre_PORT}    数据库：wre_pdd`);
      console.log(`  前端：http://localhost:${wre_PORT}/`);
      console.log(`  API： http://localhost:${wre_PORT}/api/health`);
      console.log('==========================================');
    });
  })
  .catch(err => {
    console.error('数据库连接失败，请检查 backend/.env：', err.message);
    process.exit(1);
  });

