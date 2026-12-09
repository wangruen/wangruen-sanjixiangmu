/*
 * 姓名：【王如恩】 | 学号：【24002120528】 | 时间：2026-12-09 | 大模型：GLM-5.3-Flash
 * 功能：商品收藏页脚本（原购物车改造）—— 登录守卫 + 渲染收藏列表 + 取消收藏 + 点击进详情
 */

document.addEventListener('DOMContentLoaded', function () {

  /* 功能：登录守卫 —— 未登录跳登录页并带 redirect 回跳*/
  function wre_guard() {
    if (!wre_getToken()) {
      location.href = './login.html?redirect=' + encodeURIComponent(location.href);
      return false;
    }
    return true;
  }

  /* 功能：渲染收藏列表（封面 + 名称 + 价格 + 销量 + 取消收藏按钮）*/
  function wre_renderList(rows) {
    const box = document.getElementById('wre_fav_list');
    const empty = document.getElementById('wre_fav_empty');
    const label = document.getElementById('wre_fav_count_label');
    if (label) label.textContent = rows.length ? `共 ${rows.length} 件` : '';
    if (!rows.length) {
      box.innerHTML = '';
      empty.style.display = 'block';
      return;
    }
    empty.style.display = 'none';
    box.innerHTML = rows.map(p => `
      <div class="wre_fav_row" data-pid="${p.id}">
        <a class="wre_fav_main" href="./detail.html?id=${p.id}">
          <img class="wre_fav_img" src="${p.cover}" alt="">
          <div class="wre_fav_info">
            <div class="wre_fav_name wre_ellipsis_2">${p.name}</div>
            <div class="wre_fav_bottom">
              <span class="wre_fav_price">¥${Number(p.price).toFixed(2)}</span>
              <span class="wre_fav_sales">已拼${p.sales}</span>
            </div>
          </div>
        </a>
        <button class="wre_fav_del" data-pid="${p.id}">取消收藏</button>
      </div>
    `).join('');
    // 绑定取消收藏
    box.querySelectorAll('.wre_fav_del').forEach(btn => {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        wre_removeFav(Number(this.dataset.pid));
      });
    });
  }

  /* 功能：拉取收藏列表并渲染*/
  async function wre_loadFavs() {
    try {
      const rows = await wre_GET('/api/favorites');
      wre_renderList(rows || []);
    } catch (e) {
      console.error('收藏列表加载失败', e);
      // 401 已由 wre_api 自动跳登录，其它错误提示
      if (!String(e.message).includes('未登录')) alert(e.message || '加载失败');
    }
  }

  /* 功能：取消收藏 —— DELETE /api/favorites/:productId 后刷新列表*/
  async function wre_removeFav(pid) {
    if (!confirm('确定取消收藏该商品？')) return;
    try {
      await wre_DEL('/api/favorites/' + pid);
      alert('已取消收藏');
      wre_loadFavs();
    } catch (e) { alert(e.message || '操作失败'); }
  }

  // 启动
  if (wre_guard()) wre_loadFavs();
});
