/*
 * 姓名：【王如恩】 | 学号：【24002120528】 | 时间：2026-12-09 | 大模型：GLM-5.3-Flash
 * 功能：商品详情页脚本（自愈版）—— URL 参数缺失兜底 id=1 + DOM 元素找不到时不崩 + 触摸滑动 swiper（左右滑+自动轮播+点指示器）+ 完整区块按 API 数据渲染 + 加购/收藏/立即拼单
 */

document.addEventListener('DOMContentLoaded', function () {
  const params = new URLSearchParams(location.search);
  let wre_id = Number(params.get('id')) || 1; // 兜底：没带 id 或 id 非法 → 默认 id=1（三只松鼠）

  function wre_showError(msg) {
    /* 功能：兜底错误显示 —— 优先用 #wre_detail_loading，不存在则用 body.innerHTML 覆盖*/
    const loading = document.getElementById('wre_detail_loading');
    if (loading) { loading.style.display = 'block'; loading.textContent = msg; return; }
    // 用 body.innerHTML 覆盖（detail.html 没有 loading 元素时）
    const main = document.querySelector('.wre_main') || document.body;
    main.innerHTML = `<p style="padding:60px 20px;text-align:center;color:#aaa;">${msg}</p>
      <p style="text-align:center;margin-top:10px;"><a href="./index.html">← 返回首页</a></p>`;
  }

  let wre_current = null;
  let wre_imgs = [];
  let wre_idx = 0;
  let wre_autoplayTimer = null;

  /* ============ 顶部图集：触摸滑动 swiper ============ */

  function wre_buildTrack(images) {
    const track = document.getElementById('wre_dt_track');
    const dots  = document.getElementById('wre_dt_dots');
    const swip = document.getElementById('wre_dt_swiper');
    if (!track || !dots || !swip) return;
    const W = swip.clientWidth || 375;
    track.style.width = (images.length * 100) + '%';
    track.style.transform = `translateX(0)`;
    track.innerHTML = images.map(src =>
      `<div class="wre_dt_slide" style="width:${W}px;"><img src="${src}" alt=""></div>`
    ).join('');
    dots.innerHTML = images.map((_, i) => `<span data-idx="${i}" class="${i===0?'active':''}"></span>`).join('');
    dots.querySelectorAll('span').forEach(el => {
      el.addEventListener('click', () => wre_go(Number(el.dataset.idx)));
    });
  }

  function wre_go(i) {
    if (!wre_imgs.length) return;
    wre_idx = (i + wre_imgs.length) % wre_imgs.length;
    const W = (document.getElementById('wre_dt_swiper')?.clientWidth) || 375;
    const track = document.getElementById('wre_dt_track');
    if (track) track.style.transform = `translateX(${-wre_idx * W}px)`;
    const cnt = document.getElementById('wre_dt_counter');
    if (cnt) {
      cnt.textContent = `${wre_idx + 1}/${wre_imgs.length}`;
      cnt.style.display = wre_imgs.length > 1 ? 'block' : 'none';
    }
    document.querySelectorAll('#wre_dt_dots span').forEach(el => {
      el.classList.toggle('active', Number(el.dataset.idx) === wre_idx);
    });
    wre_restartAutoplay();
  }

  function wre_bindSwiper() {
    const track = document.getElementById('wre_dt_track');
    const swip  = document.getElementById('wre_dt_swiper');
    if (!track || !swip) return;
    let startX = 0, curX = 0, dragging = false;

    function onDown(e) {
      dragging = true;
      const p = e.touches ? e.touches[0] : e;
      startX = curX = p.clientX;
      track.style.transition = 'none';
      wre_stopAutoplay();
      e.preventDefault && e.preventDefault();
    }
    function onMove(e) {
      if (!dragging) return;
      const p = e.touches ? e.touches[0] : e;
      curX = p.clientX;
      const dx = curX - startX;
      const sw = swip.clientWidth || 375;
      track.style.transform = `translateX(${-wre_idx * sw + dx}px)`;
    }
    function onUp() {
      if (!dragging) return;
      dragging = false;
      const dx = curX - startX;
      const sw = swip.clientWidth || 375;
      track.style.transition = 'transform .25s ease';
      if (Math.abs(dx) > sw * 0.2) {
        wre_go(wre_idx + (dx > 0 ? -1 : 1));
      } else {
        wre_go(wre_idx);
      }
    }
    track.addEventListener('touchstart', onDown, { passive: false });
    track.addEventListener('touchmove',  onMove,  { passive: false });
    track.addEventListener('touchend',   onUp);
    track.addEventListener('mousedown', onDown);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup',   onUp);
  }

  function wre_restartAutoplay() {
    wre_stopAutoplay();
    wre_autoplayTimer = setTimeout(() => wre_go(wre_idx + 1), 4000);
  }
  function wre_stopAutoplay() {
    if (wre_autoplayTimer) { clearTimeout(wre_autoplayTimer); wre_autoplayTimer = null; }
  }

  /* ============ 主加载 ============ */

  async function wre_load() {
    try {
      const p = await wre_GET(`/api/products/${wre_id}`);
      wre_current = p;
      document.title = '拼多多模仿 · ' + p.name;

      // 图集：mysql2 对 JSON 列已自动 parse 成数组；若后端返回字符串再手动 parse
      if (Array.isArray(p.images)) {
        wre_imgs = p.images;
      } else {
        try { wre_imgs = JSON.parse(p.images || '[]'); } catch (e) { wre_imgs = []; }
      }
      if (!Array.isArray(wre_imgs) || !wre_imgs.length) wre_imgs = [p.cover];
      wre_buildTrack(wre_imgs);
      wre_go(0);
      wre_bindSwiper();
      wre_restartAutoplay();

      // 价格卡（DECIMAL 从 mysql2 返回的是字符串，必须 Number() 强转）
      const wre_price = Number(p.price) || 0;
      const wre_orig  = Number(p.original_price) || 0;
      wre_setText('wre_dt_price',   wre_price.toFixed(2));
      wre_setText('wre_dt_orig',    '¥' + wre_orig.toFixed(2));
      wre_setText('wre_dt_stub',    (wre_orig - wre_price).toFixed(2));
      const tags = (p.tags || '').split(',').filter(Boolean);
      wre_setText('wre_dt_badge',   tags[0] || '百亿补贴');
      wre_setText('wre_dt_discount',((wre_orig - wre_price) * 0.33).toFixed(2));
      // 底栏双按钮价格：单独购 = 拼单价 +2 元，券后拼单 = 拼单价
      wre_setText('wre_dt_alone_price', (wre_price + 2).toFixed(2));
      wre_setText('wre_dt_fan_price',   wre_price.toFixed(2));
      const sales = p.sales || 0;
      wre_setText('wre_dt_sales', sales > 10000 ? (sales/10000).toFixed(1)+'w' : sales);

      // 标题
      wre_setText('wre_dt_name',    p.name);
      wre_setText('wre_dt_desc',    p.description || '暂无详细描述');

      // 评价（演示 + sales 联动）
      const cnt = sales > 0 ? (sales / 2.5).toFixed(0) : '1000';
      wre_setText('wre_dt_review_cnt', cnt > 100000 ? (cnt/10000).toFixed(1)+'w+' : cnt + '+');

      // 店铺
      const shopNames = ['官方旗舰店','大牌直营店','品牌好货店','工厂直销店'];
      const shopName = shopNames[wre_id % shopNames.length];
      const shopNameEl = document.querySelector('.wre_dt_shop_name');
      if (shopNameEl) shopNameEl.innerHTML = shopName + ' <i class="wre_dt_shop_tag">品牌</i>';
      wre_setText('wre_dt_shop_logo', shopName[0]);

      // 收藏按钮初始状态（已登录时查询是否已收藏）
      if (wre_getToken()) {
        try {
          const chk = await wre_GET(`/api/favorites/check/${wre_id}`);
          wre_updateFavUI(chk.favorited);
        } catch (e) { /* 静默 */ }
      }

    } catch (e) {
      console.error('详情加载失败', e);
      wre_showError(e.message || '商品不存在或已下架');
    }
  }

  /* 功能：更新收藏按钮 UI（已收藏 ❤️ / 未收藏 🤍）*/
  function wre_updateFavUI(favorited) {
    const el = document.getElementById('wre_dt_fav');
    if (!el) return;
    el.dataset.favorited = favorited ? '1' : '';
    el.querySelector('span').textContent = favorited ? '❤️' : '🤍';
  }

  /* 功能：收藏 / 取消收藏 —— 未登录跳登录；已收藏则 DELETE，否则 POST*/
  async function wre_toggleFav() {
    if (!wre_getToken()) { location.href = './login.html?redirect=' + encodeURIComponent(location.href); return; }
    const el = document.getElementById('wre_dt_fav');
    const isFav = el && el.dataset.favorited === '1';
    try {
      if (isFav) {
        await wre_DEL('/api/favorites/' + wre_id);
        wre_updateFavUI(false);
        alert('已取消收藏');
      } else {
        await wre_POST('/api/favorites', { product_id: wre_id });
        wre_updateFavUI(true);
        alert('收藏成功 ⭐');
      }
    } catch (e) { alert(e.message || '操作失败'); }
  }

  /* 功能：安全地给 DOM 元素设文本 —— 找不到时静默跳过（不再崩）*/
  function wre_setText(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  }

  /* ============ 底栏按钮 ============ */

  /* 功能：下单（单独购买 / 发起拼单 共用）—— POST /api/orders 创建订单 → 拼团中 Tab 出现 → 点"商家已发货"→待收货 → 点"确认收货"→已完成*/
  async function wre_buyNow() {
    if (!wre_getToken()) {
      if (confirm('请先登录再下单，是否跳转登录页？')) {
        location.href = './login.html?redirect=' + encodeURIComponent(location.href);
      }
      return;
    }
    try {
      const order = await wre_POST('/api/orders', { product_id: wre_id, qty: 1 });
      alert('下单成功！🎉 订单已创建，点击"查看订单"跳转到拼团中 Tab');
      if (confirm('跳转订单页查看？')) location.href = './orders.html?tab=paid';
    } catch (e) {
      const msg = String(e.message || '');
      if (msg.includes('未登录')) {
        if (confirm('登录已过期，请重新登录')) location.href = './login.html?redirect=' + encodeURIComponent(location.href);
      } else {
        alert('下单失败：' + (e.message || '请稍后重试'));
      }
    }
  }
  function wre_fav() { wre_toggleFav(); }
  function wre_service() { alert('联系客服 💬（课程演示占位）'); }

  /* 功能：记录历史浏览（登录用户才打点，静默失败不打扰）*/
  async function wre_logHistory() {
    if (!wre_getToken()) return;
    try { await wre_POST('/api/history', { product_id: wre_id }); } catch (e) { /* 静默 */ }
  }
  wre_logHistory();

  const elAdd = document.getElementById('wre_dt_add_cart');
  const elBuy = document.getElementById('wre_dt_buy');
  const elFav = document.getElementById('wre_dt_fav');
  const elSvc = document.getElementById('wre_dt_service');
  if (elAdd) elAdd.addEventListener('click', wre_buyNow);
  if (elBuy) elBuy.addEventListener('click', wre_buyNow);
  if (elFav) elFav.addEventListener('click', wre_fav);
  if (elSvc) elSvc.addEventListener('click', wre_service);

  wre_load();
});
