/*
 * 姓名：【王如恩】 | 学号：【24002120528】 | 时间：2026-12-05 | 大模型：GLM-5.3-Flash
 * 功能：公共初始化脚本 —— 根据 body class 隐藏 TabBar、绑定返回按钮、登录态判断
 */

// 页面加载后统一初始化
document.addEventListener('DOMContentLoaded', function () {
  /* 功能：根据 body class 决定是否隐藏 TabBar（登录/注册页加 wre_no_tabbar）*/
  const body = document.body;
  const isNoTabbar = body.classList.contains('wre_no_tabbar');
  if (isNoTabbar) {
    const tabbar = document.querySelector('.wre_tabbar');
    if (tabbar) tabbar.style.display = 'none';
  }

  /* 功能：绑定所有带 data-action="back" 的按钮为返回上一页 */
  document.querySelectorAll('[data-action="back"]').forEach(function (el) {
    el.addEventListener('click', function () {
      if (history.length > 1) { history.back(); }
      else { location.href = './index.html'; }
    });
  });

  /* 功能：控制台提示当前页面 + 登录态，方便调试 */
  const hasToken = !!localStorage.getItem('wre_token');
  console.log('[wre_common] 页面:', location.pathname, '| 登录态:', hasToken);
});
