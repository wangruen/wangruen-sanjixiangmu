/*
 * 姓名：【王如恩】 | 学号：【24002120528】 | 时间：2026-12-05 | 大模型：GLM-5.3-Flash
 * 功能：登录页脚本 —— POST /api/auth/login，成功存 wre_token + 跳 redirect（未登录加购场景）
 */

document.addEventListener('DOMContentLoaded', function () {
  const params = new URLSearchParams(location.search);
  const wre_redirect = params.get('redirect') || './index.html';

  /* 功能：表单提交 —— 校验非空后调登录接口 */
  document.getElementById('wre_login_form').addEventListener('submit', async function (e) {
    e.preventDefault();
    const account  = document.getElementById('wre_login_account').value.trim();
    const password = document.getElementById('wre_login_password').value.trim();
    if (!account || !password) { alert('请输入账号和密码'); return; }
    try {
      const data = await wre_POST('/api/auth/login', { account, password });
      wre_setToken(data.token);
      console.log('[wre_login] 登录成功', data.user);
      alert('登录成功！欢迎 ' + (data.user.nickname || data.user.username));
      location.href = wre_redirect;
    } catch (err) {
      alert(err.message || '登录失败');
    }
  });
});
