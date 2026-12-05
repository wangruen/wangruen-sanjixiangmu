/*
 * 姓名：【王如恩】 | 学号：【24002120528】 | 时间：2026-12-05 | 大模型：GLM-5.3-Flash
 * 功能：首页脚本 —— 搜索提交、分类宫格、秒杀区、商品流（支持下拉更多）
 */

document.addEventListener('DOMContentLoaded', function () {
  /* 功能：从接口拉取并渲染分类宫格（emoji 图标 + 分类名）*/
  async function wre_renderCategories() {
    try {
      const cats = await wre_GET('/api/categories');
      const grid = document.getElementById('wre_category_grid');
      grid.innerHTML = cats.map(c => `
        <a class="wre_category_item" href="./category.html?cid=${c.id}">
          <span class="wre_category_icon">${c.icon}</span>
          <span>${c.name}</span>
        </a>
      `).join('');
    } catch (e) { console.error('分类渲染失败', e); }
  }

  /* 功能：渲染秒杀商品列表（tags 含 限时秒杀，横向滚动）*/
  async function wre_renderSeckill() {
    try {
      const list = await wre_GET('/api/products/seckill');
      const box = document.getElementById('wre_seckill_list');
      if (!list.length) { box.innerHTML = '<div style="color:var(--wre-text-light);padding:20px 0;">暂时没有秒杀商品</div>'; return; }
      box.innerHTML = list.map(p => `
        <a class="wre_seckill_card" href="./detail.html?id=${p.id}">
          <div class="wre_img" style="background:var(--wre-primary-light);"><img src="${p.cover}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:6px;"></div>
          <div class="wre_name wre_ellipsis">${p.name}</div>
          <div class="wre_price">¥${p.price}</div>
          <div class="wre_sales" style="color:var(--wre-text-light);font-size:11px;font-weight:normal;">¥${p.original_price}</div>
        </a>
      `).join('');
    } catch (e) { console.error('秒杀渲染失败', e); }
  }

  /* 功能：商品流渲染（按销量降序），支持上滑自动加载更多 */
  let wre_page = 1, wre_page_size = 10, wre_loading = false, wre_hasMore = true;
  async function wre_renderGoods() {
    if (wre_loading || !wre_hasMore) return;
    wre_loading = true;
    try {
      const data = await wre_GET(`/api/products?page=${wre_page}&size=${wre_page_size}&sort=sales`);
      const grid = document.getElementById('wre_goods_grid');
      const html = data.list.map(p => `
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
      if (wre_page === 1) grid.innerHTML = '';
      grid.insertAdjacentHTML('beforeend', html);

      wre_hasMore = wre_page < data.pages;
      const hint = document.getElementById('wre_load_more');
      hint.textContent = wre_hasMore ? `下拉加载更多（${wre_page}/${data.pages}）` : '— 已到底部 —';
      wre_page++;
    } catch (e) { console.error('商品流失败', e); }
    wre_loading = false;
  }

  /* 功能：滚动监听，上滑到底 80px 内触发加载下一页 */
  function wre_bindInfiniteScroll() {
    window.addEventListener('scroll', function () {
      if (wre_hasMore && !wre_loading &&
          window.innerHeight + window.scrollY >= document.body.offsetHeight - 80) {
        wre_renderGoods();
      }
    });
  }

  /* 功能：搜索栏回车 / 按钮点击跳搜索列表页 */
  function wre_bindSearch() {
    const input = document.getElementById('wre_search_input');
    const btn   = document.getElementById('wre_search_btn');
    const go = () => {
      const q = (input.value || '').trim();
      if (q) location.href = './list.html?q=' + encodeURIComponent(q);
    };
    btn.addEventListener('click', go);
    input.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
  }

  /* 功能：秒杀倒计时占位（仅显示时间戳差异，不精确到秒）*/
  function wre_renderCountdown() {
    const el = document.getElementById('wre_seckill_countdown');
    if (el) el.textContent = '限时特惠 · 全场最低价';
  }

  /* 功能：🤖 AI 导购弹框交互 —— 点击"问一下"打开弹框，点击发送调后端 /api/ai/chat */
  function wre_bindAI() {
    const mask   = document.getElementById('wre_ai_mask');
    const open   = document.getElementById('wre_ai_open');
    const close  = document.getElementById('wre_ai_close');
    const send   = document.getElementById('wre_ai_submit');
    const input  = document.getElementById('wre_ai_input');
    const reply  = document.getElementById('wre_ai_reply');

    if (!mask) return;
    open.addEventListener('click', () => { mask.style.display = 'block'; input.focus(); });
    close.addEventListener('click', () => { mask.style.display = 'none'; });
    mask.addEventListener('click', e => { if (e.target === mask) mask.style.display = 'none'; });

    async function wre_doAI() {
      const q = input.value.trim();
      if (!q) { alert('请输入你的需求'); return; }
      reply.style.display = 'block';
      reply.textContent   = '🤖 小拼思考中…';
      send.disabled = true;
      try {
        const txt = await wre_POST('/api/ai/chat', { userMessage: q });
        reply.textContent = txt || '（AI 没说话）';
      } catch (e) {
        reply.textContent = '❌ ' + (e.message || 'AI 服务暂时不可用');
      }
      send.disabled = false;
    }
    send.addEventListener('click', wre_doAI);
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) wre_doAI();
    });
  }

  // 启动
  wre_renderCategories();
  wre_renderSeckill();
  wre_renderGoods();
  wre_bindInfiniteScroll();
  wre_bindSearch();
  wre_bindAI();
  wre_renderCountdown();
});
