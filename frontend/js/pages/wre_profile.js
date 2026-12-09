/*
 * 姓名：【王如恩】 | 学号：【24002120528】 | 时间：2026-12-09 | 大模型：GLM-5.3-Flash
 * 功能：个人中心脚本 —— 登录态渲染头部 + 订单/功能/服务宫格 + 大额券 + 猜你喜欢商品流 + 退出登录
 */

document.addEventListener('DOMContentLoaded', function () {

  /* 功能：我的订单 5 列状态图标 —— 各点击带 ?tab= 跳对应 Tab*/
  function wre_renderOrderGrid() {
    const ITEMS = [
      { icon: '💳', name: '待付款', href: './orders.html?tab=pending' },
      { icon: '📦', name: '拼团中', href: './orders.html?tab=paid' },
      { icon: '🕐', name: '打包中', href: './orders.html?tab=paid' },
      { icon: '🚚', name: '待收货', href: './orders.html?tab=shipped', badge: 1 },
      { icon: '⭐', name: '评价',   href: './orders.html?tab=review',  badge: 1 },
    ];
    document.getElementById('wre_order_grid').innerHTML = ITEMS.map(it => `
      <a class="wre_pf_order_item" href="${it.href}">
        <span class="wre_pf_order_icon">${it.icon}
          ${it.badge ? `<i class="wre_pf_badge">${it.badge}</i>` : ''}
        </span>
        <span>${it.name}</span>
      </a>
    `).join('');
  }

  /* 功能：常用功能 5 列红色圆底图标（商品收藏/优惠券/历史浏览/退款售后/店铺关注）*/
  function wre_renderFuncGrid() {
    const ITEMS = [
      { icon: '❤️', name: '商品收藏', href: './cart.html' },
      { icon: '🎫', name: '优惠券',   href: '#' },
      { icon: '👣', name: '历史浏览', href: './history.html' },
      { icon: '¥',  name: '退款售后', href: '#' },
      { icon: '➕', name: '店铺关注', href: '#' },
    ];
    document.getElementById('wre_func_grid').innerHTML = ITEMS.map(it => `
      <a class="wre_pf_func_item" href="${it.href}">
        <span class="wre_pf_func_icon">${it.icon}</span>
        <span>${it.name}</span>
      </a>
    `).join('');
  }

  /* 功能：服务入口 4 列描边图标（专属客服/充值中心/火车票/首件抢五折）*/
  function wre_renderServeRow() {
    const ITEMS = [
      { icon: '🎧', name: '专属客服' },
      { icon: '💰', name: '充值中心' },
      { icon: '🚄', name: '火车票' },
      { icon: '🎁', name: '首件抢五折' },
    ];
    document.getElementById('wre_serve_row').innerHTML = ITEMS.map(it => `
      <a class="wre_pf_serve_item" href="#">
        <span class="wre_pf_serve_icon">${it.icon}</span>
        <span>${it.name}</span>
      </a>
    `).join('');
  }

  /* 功能：猜你喜欢 —— 拉销量前 4 的真实商品渲染 2 列卡片*/
  async function wre_renderReco() {
    try {
      const data = await wre_GET('/api/products?page=1&size=4&sort=sales');
      document.getElementById('wre_reco_grid').innerHTML = data.list.map(p => `
        <a class="wre_pf_reco_card" href="./detail.html?id=${p.id}">
          <div class="wre_pf_reco_img"><img src="${p.cover}" alt=""></div>
          <div class="wre_pf_reco_info">
            <div class="wre_pf_reco_tag"><i>爆款</i><b>12.12</b></div>
            <div class="wre_pf_reco_name wre_ellipsis_2">${p.name}</div>
            <div class="wre_pf_reco_bottom">
              <span class="wre_pf_reco_price">¥${p.price}</span>
              <span class="wre_pf_reco_sales">已拼${p.sales}</span>
            </div>
          </div>
        </a>
      `).join('');
    } catch (e) { console.error('猜你喜欢渲染失败', e); }
  }

  /* 功能：获取当前登录用户信息并渲染头部；未登录时引导登录*/
  async function wre_renderProfile() {
    if (!wre_getToken()) {
      wre_renderLogout();
      return;
    }
    try {
      const u = await wre_GET('/api/auth/me');
      document.getElementById('wre_nickname').textContent = u.nickname || u.username;
      document.getElementById('wre_phone').textContent    = u.phone ? '📍 ' + u.phone.slice(0,3) + '****' + u.phone.slice(-4) + ' ›' : '📍 收货地址 ›';
      document.getElementById('wre_avatar').textContent   = (u.nickname || u.username || 'U')[0].toUpperCase();
      document.getElementById('wre_logout_btn').textContent = '退出登录';
    } catch (e) {
      // wre_api 里 401 已自动跳 login；其它错误显示为未登录
      wre_renderLogout();
    }
  }

  /* 功能：未登录展示 —— 引导点击头部去登录*/
  function wre_renderLogout() {
    document.getElementById('wre_nickname').textContent = '点击登录';
    document.getElementById('wre_phone').textContent    = '📍 登录后查看订单、优惠券…';
    document.getElementById('wre_avatar').textContent   = '?';
    document.getElementById('wre_logout_btn').textContent = '去登录';
    document.getElementById('wre_profile_head').style.cursor = 'pointer';
    document.getElementById('wre_profile_head').onclick = () => {
      location.href = './login.html?redirect=' + encodeURIComponent(location.href);
    };
  }

  /* 功能：设置按钮 —— 占位提示*/
  function wre_bindSetting() {
    document.getElementById('wre_setting_btn').addEventListener('click', () => alert('设置（课程演示占位）'));
  }

  /* 功能：大额券领取按钮 —— 占位提示*/
  function wre_bindCoupon() {
    document.getElementById('wre_coupon_btn').addEventListener('click', () => alert('领取成功：已到账 23 元优惠券 🎉'));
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

  // 启动
  wre_renderOrderGrid();
  wre_renderFuncGrid();
  wre_renderServeRow();
  wre_renderReco();
  wre_renderProfile();
  wre_bindSetting();
  wre_bindCoupon();
});
