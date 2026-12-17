/*
 * 姓名：【王如恩】 | 学号：【24002120528】 | 时间：2026-12-05 | 大模型：GLM-5.3-Flash
 * 功能：登录页脚本 —— POST /api/auth/login，成功存 wre_token + 跳 redirect（未登录加购场景）
 */

// 登录防重入锁 —— 避免用户快速连点两次导致重复请求 / 竞态
let wre_loggingIn = false;

document.addEventListener('DOMContentLoaded', function () {
  const params = new URLSearchParams(location.search);
  const wre_redirect = params.get('redirect') || './index.html';

  /* 功能：表单提交 —— 校验非空后调登录接口，带防重入锁 */
  document.getElementById('wre_login_form').addEventListener('submit', async function (e) {
    e.preventDefault();
    if (wre_loggingIn) return;                  // 防重复提交
    const account  = document.getElementById('wre_login_account').value.trim();
    const password = document.getElementById('wre_login_password').value.trim();
    if (!account || !password) { alert('请输入账号和密码'); return; }
    wre_loggingIn = true;
    try {
      const data = await wre_POST('/api/auth/login', { account, password });
      wre_setToken(data.token);
      console.log('[wre_login] 登录成功', data.user);
      // 管理员直接跳 PC 端后台管理页（admin.html）；普通用户按 redirect 回跳
      if (data.user && data.user.role === 'admin') {
        location.replace('./admin.html');
        return;
      }
      location.replace(wre_redirect);           // replace 不保留登录页历史，back 不回登录
    } catch (err) {
      alert(err.message || '登录失败');
    } finally {
      wre_loggingIn = false;
    }
  });
});
