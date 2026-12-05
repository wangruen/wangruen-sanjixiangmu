/*
 * 姓名：【王如恩】 | 学号：【24002120528】 | 时间：2026-12-05 | 大模型：GLM-5.3-Flash
 * 功能：分类页脚本 —— 左侧侧栏渲染 + 点击切换右侧商品列表
 */

document.addEventListener('DOMContentLoaded', function () {
  let wre_currentCid = null;

  /* 功能：渲染左侧分类侧栏，默认选中第一个，支持 URL 参数 ?cid= */
  async function wre_renderSidebar() {
    try {
      const cats = await wre_GET('/api/categories');
      const params = new URLSearchParams(location.search);
      const cid = params.get('cid');
      wre_currentCid = cid ? Number(cid) : cats[0].id;

      const box = document.getElementById('wre_cat_sidebar');
      box.innerHTML = cats.map(c => `
        <div class="wre_cat_item${c.id === wre_currentCid ? ' wre_active' : ''}" data-cid="${c.id}">
          <span class="wre_icon">${c.icon}</span>
          <span>${c.name}</span>
        </div>
      `).join('');
      box.addEventListener('click', function (e) {
        const item = e.target.closest('.wre_cat_item');
        if (!item) return;
        wre_currentCid = Number(item.dataset.cid);
        box.querySelectorAll('.wre_cat_item').forEach(n => n.classList.remove('wre_active'));
        item.classList.add('wre_active');
        wre_loadProducts();
      });
      wre_loadProducts();
    } catch (e) { console.error('分类侧栏渲染失败', e); }
  }

  /* 功能：根据当前选中分类加载商品列表 */
  async function wre_loadProducts() {
    try {
      const data = await wre_GET(`/api/products?category=${wre_currentCid}&page=1&size=20`);
      const box = document.getElementById('wre_cat_products');
      if (!data.list.length) {
        box.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:var(--wre-text-light);padding:40px 0;">该分类暂时没有商品</p>';
        return;
      }
      box.innerHTML = data.list.map(p => `
        <a class="wre_goods_card" href="./detail.html?id=${p.id}">
          <div class="wre_img_wrap"><img src="${p.cover}" alt=""></div>
          <div class="wre_info">
            <div class="wre_name wre_ellipsis_2">${p.name}</div>
            <div class="wre_bottom">
              <span class="wre_price">¥${p.price}</span>
              <span class="wre_sales">已拼${p.sales}</span>
            </div>
          </div>
        </a>
      `).join('');
    } catch (e) { console.error('分类商品加载失败', e); }
  }

  wre_renderSidebar();
});
