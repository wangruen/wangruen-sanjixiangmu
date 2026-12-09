/*
 * 姓名：【王如恩】 | 学号：【24002120528】 | 时间：2026-12-05 | 大模型：GLM-5.3-Flash
 * 功能：商品详情页脚本 —— URL 传参 id + fetch /api/products/:id + 加购 / 立即购买
 */

document.addEventListener('DOMContentLoaded', function () {
  const params = new URLSearchParams(location.search);
  const wre_id = Number(params.get('id'));

  if (!wre_id) {
    document.getElementById('wre_detail_loading').textContent = '参数错误，请从首页/分类页进入';
    return;
  }

  let wre_currentProduct = null;
  let wre_images = [];
  let wre_imgIdx = 0;

  /* 功能：切换图集到指定索引（渲染主图 + 计数器 + 缩略条高亮）*/
  function wre_switchImg(idx) {
    if (!wre_images.length) return;
    wre_imgIdx = (idx + wre_images.length) % wre_images.length;
    document.getElementById('wre_detail_img').src = wre_images[wre_imgIdx];
    document.getElementById('wre_detail_counter').textContent =
      `${wre_imgIdx + 1} / ${wre_images.length}`;
    // 缩略条高亮
    document.querySelectorAll('#wre_detail_thumbs img').forEach((el, i) => {
      el.classList.toggle('wre_thumb_active', i === wre_imgIdx);
    });
  }

  /* 功能：渲染缩略条（图集下方的小图列表）*/
  function wre_renderThumbs(images) {
    const box = document.getElementById('wre_detail_thumbs');
    box.innerHTML = images.map((src, i) =>
      `<img src="${src}" class="${i === 0 ? 'wre_thumb_active' : ''}" data-idx="${i}">`
    ).join('');
    box.querySelectorAll('img').forEach(el => {
      el.addEventListener('click', () => wre_switchImg(Number(el.dataset.idx)));
    });
  }

  /* 功能：根据 URL 里的 id 拉商品详情并渲染（含图集）*/
  async function wre_loadDetail() {
    try {
      const p = await wre_GET(`/api/products/${wre_id}`);
      wre_currentProduct = p;
      document.title = '拼多多模仿 · ' + p.name;

      // ========== 图集：images 数组 || 退回 cover ==========
      try {
        wre_images = JSON.parse(p.images || '[]');
      } catch (e) { wre_images = []; }
      if (!Array.isArray(wre_images) || !wre_images.length) wre_images = [p.cover];
      wre_imgIdx = 0;
      wre_switchImg(0);          // 先渲染主图 + 计数器
      wre_renderThumbs(wre_images); // 再渲染缩略条

      // ========== 基础信息 ==========
      document.getElementById('wre_detail_price').textContent   = '¥' + p.price;
      document.getElementById('wre_detail_original').textContent = '¥' + p.original_price;
      document.getElementById('wre_detail_name').textContent   = p.name;
      document.getElementById('wre_detail_desc').textContent   = p.description || '暂无描述';
      document.getElementById('wre_detail_sales').textContent  = p.sales;
      document.getElementById('wre_detail_stock').textContent  = p.stock;
      document.getElementById('wre_detail_tags').innerHTML = (p.tags || '').split(',')
        .filter(Boolean).map(t => `<span>${t.trim()}</span>`).join('');

      document.getElementById('wre_detail_loading').style.display = 'none';
      document.getElementById('wre_detail_content').style.display = 'block';
    } catch (e) {
      console.error('详情加载失败', e);
      document.getElementById('wre_detail_loading').textContent = '商品不存在或已下架';
    }
  }

  /* 功能：加购物车 —— 未登录跳 login.html?redirect=当前页 */
  async function wre_addCart() {
    if (!wre_currentProduct) return;
    if (!wre_getToken()) {
      location.href = './login.html?redirect=' + encodeURIComponent(location.href);
      return;
    }
    try {
      await wre_POST('/api/cart', { product_id: wre_currentProduct.id, qty: 1 });
      alert('已加入购物车 🎉');
    } catch (e) { alert(e.message || '加购失败'); }
  }

  /* 功能：立即购买 —— 简化处理为加购后跳购物车 */
  function wre_buyNow() {
    wre_addCart();
    setTimeout(() => { location.href = './cart.html'; }, 600);
  }

  document.getElementById('wre_add_cart').addEventListener('click', wre_addCart);
  document.getElementById('wre_buy_now').addEventListener('click', wre_buyNow);
  document.getElementById('wre_detail_prev').addEventListener('click', () => wre_switchImg(wre_imgIdx - 1));
  document.getElementById('wre_detail_next').addEventListener('click', () => wre_switchImg(wre_imgIdx + 1));
  // 键盘 ← / → 切换
  document.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft')  wre_switchImg(wre_imgIdx - 1);
    if (e.key === 'ArrowRight') wre_switchImg(wre_imgIdx + 1);
  });

  wre_loadDetail();
});
