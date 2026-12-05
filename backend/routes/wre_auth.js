/*
 * 姓名：【王如恩】 | 学号：【24002120528】 | 时间：2026-12-05 | 大模型：GLM-5.3-Flash
 * 功能：登录 / 注册 / 当前用户信息 —— POST /api/auth/login / register，GET /api/auth/me
 */
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const router = express.Router();
const { wre_pool } = require('../server');
const { wre_auth } = require('../middleware/wre_auth');

/* 功能：签发 JWT（有效期 7 天），payload 带 id/username/role */
function wre_sign(user) {
  const secret = process.env.JWT_SECRET || 'wre_pdd_jwt_secret_replace_with_random_hex_20261205';
  return jwt.sign(
    { id: user.id, username: user.username, role: user.role || 'user' },
    secret, { expiresIn: '7d' }
  );
}

/* 功能：手机号正则（国内 11 位）、密码 ≥ 6 位 */
function wre_validate(body) {
  const errors = [];
  if (!body.username || body.username.length < 2) errors.push('用户名至少 2 位');
  if (!body.phone    || !/^1[3-9]\d{9}$/.test(body.phone))   errors.push('手机号格式错误');
  if (!body.password || body.password.length < 6) errors.push('密码至少 6 位');
  return errors;
}

/* 功能：注册 —— bcrypt 加密存库，返回 token + 基本信息 */
router.post('/auth/register', async (req, res) => {
  try {
    const { username, phone, password, nickname } = req.body || {};
    const errs = wre_validate(req.body || {});
    if (errs.length) return res.fail(errs[0], 400, null);

    // 唯一性校验
    const [[dup]] = await wre_pool.query(
      'SELECT id FROM wre_user WHERE username = ? OR phone = ? LIMIT 1',
      [username, phone]
    );
    if (dup) return res.fail('用户名或手机号已被注册', 400, null);

    const hashed = bcrypt.hashSync(password, 10);
    const [r] = await wre_pool.query(
      `INSERT INTO wre_user (username, phone, password, nickname, role)
       VALUES (?, ?, ?, ?, 'user')`,
      [username, phone, hashed, nickname || username]
    );
    const user = { id: r.insertId, username, nickname: nickname || username, role: 'user' };
    const token = wre_sign(user);
    res.ok({ token, user }, '注册成功');
  } catch (e) {
    console.error('[POST /api/auth/register]', e);
    res.fail('注册失败，请稍后再试');
  }
});

/* 功能：登录 —— 手机号 + 密码，bcrypt.compareSync 比对 */
router.post('/auth/login', async (req, res) => {
  try {
    const { account, password } = req.body || {};
    if (!account || !password) return res.fail('请输入手机号和密码', 400, null);

    const [rows] = await wre_pool.query(
      'SELECT * FROM wre_user WHERE phone = ? OR username = ? LIMIT 1',
      [account, account]
    );
    if (!rows.length) return res.fail('账号或密码错误', 401, null);
    const user = rows[0];

    if (!bcrypt.compareSync(password, user.password)) {
      return res.fail('账号或密码错误', 401, null);
    }

    const token = wre_sign(user);
    const safe = { id: user.id, username: user.username, nickname: user.nickname, role: user.role };
    res.ok({ token, user: safe }, '登录成功');
  } catch (e) {
    console.error('[POST /api/auth/login]', e);
    res.fail('登录失败');
  }
});

/* 功能：当前登录用户信息（需 token，配合前端"我的"页）*/
router.get('/auth/me', wre_auth, async (req, res) => {
  try {
    const [rows] = await wre_pool.query(
      'SELECT id, username, phone, nickname, role, avatar, created_at FROM wre_user WHERE id = ?',
      [req.user.id]
    );
    res.ok(rows[0] || null, '获取当前用户成功');
  } catch (e) {
    console.error('[GET /api/auth/me]', e);
    res.fail('获取用户信息失败');
  }
});

module.exports = router;
