/*
 * 姓名：【王如恩】 | 学号：【24002120528】 | 时间：2026-12-05 | 大模型：GLM-5.3-Flash
 * 功能：注册页脚本 —— 前端校验 + POST /api/auth/register，成功跳 login.html
 */

document.addEventListener('DOMContentLoaded', function () {

  /* 功能：手机号正则 + 密码 ≥ 6 位 + 用户名 ≥ 2 位 */
  function wre_validate(body) {
    if (body.username.length < 2) return '用户名至少 2 位';
    if (!/^1[3-9]\d{9}$/.test(body.phone)) return '请输入正确的 11 位手机号';
    if (body.password.length < 6) return '密码至少 6 位';
    return null;
  }

  /* 功能：表单提交 */
  document.getElementById('wre_register_form').addEventListener('submit', async function (e) {
    e.preventDefault();
    const username = document.getElementById('wre_reg_username').value.trim();
    const phone    = document.getElementById('wre_reg_phone').value.trim();
    const password = document.getElementById('wre_reg_password').value.trim();
    const nickname = document.getElementById('wre_reg_nickname').value.trim();

    const errs = wre_validate({ username, phone, password });
    if (errs) { alert(errs); return; }

    try {
      await wre_POST('/api/auth/register', { username, phone, password, nickname });
      alert('注册成功！即将跳转登录页');
      location.href = './login.html';
    } catch (err) {
      alert(err.message || '注册失败');
    }
  });
});
