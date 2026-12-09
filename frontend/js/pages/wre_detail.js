/*
 * 姓名：【王如恩】 | 学号：【24002120528】 | 时间：2026-12-09 | 大模型：GLM-5.3-Flash
 * 功能：商品详情页脚本 —— 触摸滑动 swiper（左右滑+自动轮播+点指示器）+ 完整区块按 API 数据渲染 + 加购/收藏/立即拼单
 */

document.addEventListener('DOMContentLoaded', function () {
  const params = new URLSearchParams(location.search);
  const wre_id = Number(params.get('id'));

  if (!wre_id) { document.body.innerHTML = '<p style="padding:40px;text-align:center;color:#aaa;">参数错误</p>'; return; }

  let wre_current = null;
  let wre_imgs = [];
  let wre_idx = 0;
  let wre_autoplayTimer = null;

  /* ============ 顶部图集：触摸滑动 swiper ============ */

  /* 功能：渲染图集 track（所有图横向堆叠）*/
  function wre_buildTrack(images) {
    const track = document.getElementById('wre_dt_track');
    const dots  = document.getElementById('wre_dt_dots');
    const W = document.getElementById('wre_dt_swiper').clientWidth;
    track.style.width = (images.length * 100) + '%';
    track.style.transform = `translateX(0)`;
    track.innerHTML = images.map(src =>
      `<div class="wre_dt_slide" style="width:${W}px;"><img src="${src}" alt=""></div>`
    ).join('');
    // 点指示器
    dots.innerHTML = images.map((_, i) => `<span data-idx="${i}" class="${i===0?'active':''}"></span>`).join('');
    dots.querySelectorAll('span').forEach(el => {
      el.addEventListener('click', () => wre_go(Number(el.dataset.idx)));
    });
  }

  /* 功能：切换到索引 i，更新 track translate + 计数器 + 点指示器高亮，重启动轮播计时器*/
  function wre_go(i) {
    if (!wre_imgs.length) return;
    wre_idx = (i + wre_imgs.length) % wre_imgs.length;
    const W = document.getElementById('wre_dt_swiper').clientWidth || 375;
    document.getElementById('wre_dt_track').style.transform = `translateX(${-wre_idx * W}px)`;
    document.getElementById('wre_dt_counter').textContent = `${wre_idx + 1}/${wre_imgs.length}`;
    document.querySelectorAll('#wre_dt_dots span').forEach(el => {
      el.classList.toggle('active', Number(el.dataset.idx) === wre_idx);
    });
    document.getElementById('wre_dt_counter').style.display = wre_imgs.length > 1 ? 'block' : 'none';
    wre_restartAutoplay();
  }

  /* 功能：触摸/鼠标滑动逻辑 —— pointerdown 记录起始 x + 当前位移，move 跟手，up 判定方向切换*/
  function wre_bindSwiper() {
    const track = document.getElementById('wre_dt_track');
    const W = document.getElementById('wre_dt_swiper');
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
      const sw = W.clientWidth;
      track.style.transform = `translateX(${-wre_idx * sw + dx}px)`;
    }
    function onUp() {
      if (!dragging) return;
      dragging = false;
      const dx = curX - startX;
      const sw = W.clientWidth;
      track.style.transition = 'transform .25s ease';
      if (Math.abs(dx) > sw * 0.2) {
        wre_go(wre_idx + (dx > 0 ? -1 : 1));
      } else {
        wre_go(wre_idx); // 弹回
      }
    }
    // 触摸
    track.addEventListener('touchstart', onDown, { passive: false });
    track.addEventListener('touchmove',  onMove,  { passive: false });
    track.addEventListener('touchend',   onUp);
    // 鼠标
    track.addEventListener('mousedown', onDown);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup',   onUp);
  }

  /* 功能：4 秒自动轮播下一张（在 wre_go 里每次调用）*/
  function wre_restartAutoplay() {
    wre_stopAutoplay();
    wre_autoplayTimer = setTimeout(() => wre_go(wre_idx + 1), 4000);
  }
  function wre_stopAutoplay() {
    if (wre_autoplayTimer) { clearTimeout(wre_autoplayTimer); wre_autoplayTimer = null; }
  }

  /* ============ 主加载流程 ============ */

  async function wre_load() {
    try {
      const p = await wre_GET(`/api/products/${wre_id}`);
      wre_current = p;
      document.title = '拼多多模仿 · ' + p.name;

      // ============ 图集 ============
      try { wre_imgs = JSON.parse(p.images || '[]'); } catch (e) { wre_imgs = []; }
      if (!Array.isArray(wre_imgs) || !wre_imgs.length) wre_imgs = [p.cover];
      wre_buildTrack(wre_imgs);
      wre_go(0);
      wre_bindSwiper();
      wre_restartAutoplay();

      // ============ 价格卡 ============
      document.getElementById('wre_dt_price').textContent   = p.price.toFixed(2);
      document.getElementById('wre_dt_orig').textContent   = '¥' + p.original_price.toFixed(2);
      document.getElementById('wre_dt_stub').textContent    = (p.original_price - p.price).toFixed(2);
      const tags = (p.tags || '').split(',').filter(Boolean);
      document.getElementById('wre_dt_badge').textContent   = tags[0] || '百亿补贴';
      document.getElementById('wre_dt_discount').textContent= ((p.original_price - p.price) * 0.33).toFixed(2); // 立减 ≈ 价差 1/3
      const sales = p.sales || 0;
      document.getElementById('wre_dt_sales').textContent  = sales > 10000 ? (sales/10000).toFixed(1)+'w' : sales;

      // ============ 标题 ============
      document.getElementById('wre_dt_name').textContent    = p.name;
      document.getElementById('wre_dt_desc').textContent    = p.description || '暂无详细描述';

      // ============ 评价（演示数据 + sales 联动）============
      const cnt = sales > 0 ? (sales / 2.5).toFixed(0) : '1000';
      document.getElementById('wre_dt_review_cnt').textContent = cnt > 100000 ? (cnt/10000).toFixed(1)+'w+' : cnt + '+';

      // ============ 店铺（演示：第一个商品默认店铺名）============
      const shopNames = ['官方旗舰店','大牌直营店','品牌好货店','工厂直销店'];
      document.querySelector('.wre_dt_shop_name').innerHTML =
        (shopNames[wre_id % shopNames.length]) + ' <i class="wre_dt_shop_tag">品牌</i>';
      document.getElementById('wre_dt_shop_logo').textContent = shopNames[wre_id % shopNames.length][0];

    } catch (e) {
      console.error('详情加载失败', e);
      document.body.innerHTML = '<p style="padding:40px;text-align:center;color:#aaa;">商品不存在或已下架</p>';
    }
  }

  /* ============ 底部按钮 ============ */

  async function wre_addCart() {
    if (!wre_getToken()) { location.href = './login.html?redirect=' + encodeURIComponent(location.href); return; }
    try {
      await wre_POST('/api/cart', { product_id: wre_current.id, qty: 1 });
      alert('已加入购物车 🎉');
    } catch (e) { alert(e.message || '加购失败'); }
  }
  function wre_buyNow() { wre_addCart(); setTimeout(() => location.href = './cart.html', 500); }
  function wre_fav() { alert('已收藏 ⭐（课程演示占位）'); }
  function wre_service() { alert('联系客服 🎧（课程演示占位）'); }

  document.getElementById('wre_dt_add_cart').addEventListener('click', wre_addCart);
  document.getElementById('wre_dt_buy').addEventListener('click', wre_buyNow);
  document.getElementById('wre_dt_fav').addEventListener('click', wre_fav);
  document.getElementById('wre_dt_service').addEventListener('click', wre_service);

  wre_load();
});
