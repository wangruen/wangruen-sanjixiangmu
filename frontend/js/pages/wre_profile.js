/*
 * 姓名：【王如恩】 | 学号：【24002120528】 | 时间：2026-12-05 | 大模型：GLM-5.3-Flash
 * 功能：个人中心页脚本 —— 已登录则 GET /api/auth/me 显示昵称/手机号；未登录则引导登录；退出清 token
 */

document.addEventListener('DOMContentLoaded', function () {

  /* 功能：获取当前登录用户信息，未登录时 catch 401 自动跳登录*/
  async function wre_renderProfile() {
    if (!wre_getToken()) {
      wre_renderLogout();
      return;
    }
    try {
      const u = await wre_GET('/api/auth/me');
      document.getElementById('wre_nickname').textContent = u.nickname || u.username;
      document.getElementById('wre_phone').textContent    = u.phone ? u.phone.slice(0,3) + '****' + u.phone.slice(-4) : '';
      document.getElementById('wre_avatar').textContent   = (u.nickname || u username || 'U')[0].toUpperCase();
      document.getElementById('wre_logout_btn').textContent = '退出登录';
    } catch (e) {
      // wre_api 里 401 已自动跳 login；其它错误显示为未登录
      wre_renderLogout();
    }
  }

  /* 功能：未登录展示 —— 引导点击头像 / 昵称去登录 */
  function wre_renderLogout() {
    document.getElementById('wre_nickname').textContent = '点击登录';
    document.getElementById('wre_phone').textContent    = '登录后查看订单、购物车…';
    document.getElementById('wre_avatar').textContent   = '?';
    document.getElementById('wre_logout_btn').textContent = '去登录';
    document.getElementById('wre_profile_head').style.cursor = 'pointer';
    document.getElementById('wre_profile_head').onclick = () => {
      location.href = './login.html?redirect=' + encodeURIComponent(location.href);
    };
  }

  /* 功能：底部按钮 —— 已登录则退出；未登录则跳转登录*/
  document.getElementById('wre_logout_btn').addEventListener('click', function () {
    if (wre_getToken()) {
      if (confirm('确定退出登录？')) {
        wre_clearToken();
        wre_renderLogout();
        alert('已退出');
      }
    } else {
      location.href = './login.html?redirect=' + encodeURIComponent(location.href);
    }
  });

  wre_renderProfile();
});
