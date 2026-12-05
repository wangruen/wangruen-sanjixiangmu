/*
 * 姓名：【王如恩】 | 学号：【24002120528】 | 时间：2026-12-05 | 大模型：GLM-5.3-Flash
 * 功能：JWT 鉴权中间件 —— 解析 Authorization 头里的 Bearer token，挂到 req.user
 * 用法：router.use(wre_auth);         // 下面所有路由需登录
 *       router.post('/xxx', wre_auth, handler);  // 单条路由需登录
 */
const jwt = require('jsonwebtoken');

/* 功能：通用 JWT 验证中间件，失败统一 res.fail(401) */
function wre_auth(req, res, next) {
  const h = req.headers['authorization'] || req.headers['Authorization'] || '';
  const token = h.startsWith('Bearer ') ? h.slice(7).trim() : h.trim();
  if (!token) return res.fail('未登录', 401, null);
  try {
    const secret = process.env.JWT_SECRET || 'wre_pdd_jwt_secret_replace_with_random_hex_20261205';
    const payload = jwt.verify(token, secret);
    req.user = payload; // { id, username, role }
    next();
  } catch (e) {
    return res.fail('登录已失效，请重新登录', 401, null);
  }
}

/* 功能：管理员权限守卫 —— 放在 wre_auth 之后，payload.role 必须是 admin */
function wre_admin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') return res.fail('需管理员权限', 403, null);
  next();
}

module.exports = { wre_auth, wre_admin };
