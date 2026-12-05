/*
 * 姓名：【王如恩】 | 学号：【24002120528】 | 时间：2026-12-05 | 大模型：GLM-5.3-Flash
 * 功能：搜索列表页脚本 —— URLSearchParams 解析 ?q= + 筛选排序 + 分页
 */

document.addEventListener('DOMContentLoaded', function () {
  const params = new URLSearchParams(location.search);
  let wre_q = params.get('q') || '';
  let wre_sort = params.get('sort') || 'new';
  let wre_page = 1;
  let wre_pages = 1;

  document.getElementById('wre_list_q').value = wre_q;

  /* 功能：渲染筛选 tab 的高亮状态 */
  function wre_highlightSort() {
    document.querySelectorAll('.wre_filter_sort').forEach(n => {
      n.classList.toggle('wre_active', n.dataset.sort === wre_sort);
    });
  }
  document.querySelectorAll('.wre_filter_sort').forEach(n => {
    n.addEventListener('click', () => {
      wre_sort = n.dataset.sort;
      wre_page = 1;
      wre_highlightSort();
      wre_load();
    });
  });

  /* 功能：搜索按钮 + 回车提交 */
  function wre_bindSearch() {
    const qInput = document.getElementById('wre_list_q');
    const btn    = document.getElementById('wre_list_search');
    const go = () => {
      wre_q = qInput.value.trim();
      wre_page = 1;
      wre_load();
    };
    btn.addEventListener('click', go);
    qInput.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
  }

  /* 功能：根据关键词 + 排序 + 页码调接口，渲染商品网格 + 分页 */
  async function wre_load() {
    try {
      let data;
      const box = document.getElementById('wre_list_goods');
      if (wre_q) {
        data = await wre_GET(`/api/products/search?q=${encodeURIComponent(wre_q)}&page=${wre_page}`);
      } else {
        data = await wre_GET(`/api/products?page=${wre_page}&size=10&sort=${wre_sort}`);
      }
      wre_pages = data.pages || 1;

      if (!data.list.length) {
        box.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:var(--wre-text-light);padding:40px 0;">没有匹配的商品</p>';
      } else {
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
      }
      wre_renderPager();
    } catch (e) { console.error('搜索失败', e); }
  }

  /* 功能：渲染分页条（上一页 / 当前页 / 下一页）*/
  function wre_renderPager() {
    const box = document.getElementById('wre_list_pager');
    if (wre_pages <= 1) { box.textContent = ''; return; }
    box.innerHTML = `
      <button id="wre_prev" ${wre_page <= 1 ? 'disabled style="opacity:.4;"' : ''}>上一页</button>
      第 ${wre_page} / ${wre_pages} 页
      <button id="wre_next" class="wre_primary" ${wre_page >= wre_pages ? 'disabled style="opacity:.4;"' : ''}>下一页</button>
    `;
    const prev = document.getElementById('wre_prev');
    const next = document.getElementById('wre_next');
    if (prev) prev.addEventListener('click', () => { if (wre_page > 1) { wre_page--; wre_load(); window.scrollTo(0, 0); } });
    if (next) next.addEventListener('click', () => { if (wre_page < wre_pages) { wre_page++; wre_load(); window.scrollTo(0, 0); } });
  }

  wre_highlightSort();
  wre_bindSearch();
  wre_load();
});
