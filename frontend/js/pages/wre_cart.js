/*
 * 姓名：【王如恩】 | 学号：【24002120528】 | 时间：2026-12-05 | 大模型：GLM-5.3-Flash
 * 功能：购物车页脚本 —— GET/POST/PUT/DELETE /api/cart + toggle + toggle-all + clear
 */

document.addEventListener('DOMContentLoaded', function () {

  /* 功能：未登录跳 login 并把当前页存 redirect（购物车页面本身需要登录）*/
  function wre_ensureLogin() {
    if (!wre_getToken()) {
      location.href = './login.html?redirect=' + encodeURIComponent(location.href);
      return false;
    }
    return true;
  }

  /* 功能：渲染购物车列表 + 总价 + 全选状态 */
  let wre_cacheData = null;
  async function wre_load() {
    if (!wre_ensureLogin()) return;
    try {
      const data = await wre_GET('/api/cart');
      wre_cacheData = data;
      wre_renderList(data);
      wre_renderBar(data);
    } catch (e) { console.error('购物车加载失败', e); }
  }

  function wre_renderList(data) {
    const box = document.getElementById('wre_cart_list');
    const empty = document.getElementById('wre_cart_empty');
    if (!data.list.length) {
      box.innerHTML = '';
      empty.style.display = 'block';
      return;
    }
    empty.style.display = 'none';
    box.innerHTML = data.list.map(it => `
      <div class="wre_cart_item${it.checked ? ' wre_checked' : ''}" data-id="${it.id}">
        <span class="wre_checkbox" data-action="toggle" data-id="${it.id}"></span>
        <div class="wre_cart_img"><img src="${it.cover}" alt=""></div>
        <div class="wre_cart_info">
          <div class="wre_name wre_ellipsis_2">${it.name}</div>
          <div class="wre_bottom">
            <span class="wre_price">¥${it.price}</span>
            <div class="wre_qty_ctrl">
              <button data-action="dec" data-id="${it.id}">−</button>
              <span>${it.qty}</span>
              <button data-action="inc" data-id="${it.id}">+</button>
            </div>
          </div>
          <div class="wre_cart_delete" data-action="delete" data-id="${it.id}">删除</div>
        </div>
      </div>
    `).join('');

    // 给列表里的按钮绑定事件
    box.addEventListener('click', async function (e) {
      const t = e.target;
      const id = Number(t.dataset.id);
      if (!id) return;
      if (t.dataset.action === 'toggle') {
        await wre_POST('/api/cart/toggle', { id });
      } else if (t.dataset.action === 'inc') {
        const it = data.list.find(x => x.id === id);
        if (it) await wre_PUT(`/api/cart/${id}`, { qty: it.qty + 1 });
      } else if (t.dataset.action === 'dec') {
        const it = data.list.find(x => x.id === id);
        if (it && it.qty > 1) await wre_PUT(`/api/cart/${id}`, { qty: it.qty - 1 });
        else if (it) { if (confirm('确定删除？')) await wre_DEL(`/api/cart/${id}`); }
      } else if (t.dataset.action === 'delete') {
        if (confirm('确定删除？')) await wre_DEL(`/api/cart/${id}`);
      }
      wre_load();
    });
  }

  function wre_renderBar(data) {
    const bar = document.getElementById('wre_cart_bar');
    document.getElementById('wre_cart_total').textContent = '¥' + data.totalMoney.toFixed(2);
    document.getElementById('wre_cart_count').textContent = data.checkedCount;
    bar.classList.toggle('wre_all_checked', data.list.length > 0 && data.checkedCount === data.list.length);
  }

  /* 功能：底部结算栏 —— 全选 / 去结算 */
  document.getElementById('wre_cart_all_check').addEventListener('click', async function () {
    if (!wre_cacheData || !wre_cacheData.list.length) return;
    const val = !document.getElementById('wre_cart_bar').classList.contains('wre_all_checked');
    await wre_POST('/api/cart/toggle-all', { checked: val });
    wre_load();
  });

  document.getElementById('wre_cart_submit').addEventListener('click', async function () {
    if (!wre_cacheData) return;
    if (!wre_cacheData.checkedCount) { alert('请先选择要结算的商品'); return; }
    alert(`结算成功！共 ${wre_cacheData.checkedCount} 件，合计 ¥${wre_cacheData.totalMoney.toFixed(2)}\n（课程项目简化实现，未对接真实支付）`);
    // 简化：结算后清空购物车（真实项目应走订单接口）
    await wre_POST('/api/cart/clear');
    wre_load();
  });

  wre_load();
});
