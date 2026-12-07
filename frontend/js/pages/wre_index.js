/*
 * 姓名：【王如恩】 | 学号：【24002120528】 | 时间：2026-12-07 | 大模型：Trae-GPT-4o
 * 功能：首页脚本 —— 频道Tab / 功能宫格 / 百亿补贴 / 品牌专区 / 商品流无限滚动 / 搜索 / AI 导购
 */

document.addEventListener('DOMContentLoaded', function () {

  // ============ 功能宫格（固定 5 项，按拼多多原图）============
  function wre_renderFuncGrid() {
    const ITEMS = [
      { icon: '⏰', cls: 'wre_ic_seckill', name: '限时秒杀' },
      { icon: '🥬', cls: 'wre_ic_veg',     name: '多多买菜' },
      { icon: '🌳', cls: 'wre_ic_orch',    name: '多多果园' },
      { icon: '💰', cls: 'wre_ic_cheap',   name: '9块9特卖', badge: '0.99元限时抢' },
      { icon: '⋯',  cls: 'wre_ic_more',    name: '其他' },
    ];
    const box = document.getElementById('wre_func_gird');
    box.innerHTML = ITEMS.map(it => `
      <a class="wre_func_item wre_func_dot" data-badge="${it.badge || ''}">
        <span class="wre_func_icon ${it.cls}">${it.icon}</span>
        <span>${it.name}</span>
      </a>
    `).join('');
  }

  // ============ 百亿补贴区（4 个小图横排，取前 4 件商品）============
  async function wre_renderSubsidy() {
    try {
      const data = await wre_GET('/api/products?page=1&size=4&sort=sales');
      const box = document.getElementById('wre_subsidy_list');
      box.innerHTML = data.list.map(p => `
        <a class="wre_subsidy_card" href="./detail.html?id=${p.id}">
          <img src="${p.cover}" alt="">
          <div>
            <span class="wre_s_price">¥${p.price}</span>
            <span class="wre_s_o">¥${p.original_price}</span>
          </div>
        </a>
      `).join('');
    } catch (e) { console.error('百亿补贴渲染失败', e); }
  }

  // ============ 品牌专区（左大卡 + 右大卡，取销量前 2）============
  async function wre_renderBrandZone() {
    try {
      const data = await wre_GET('/api/products?page=1&size=4&sort=sales');
      const list = data.list.slice(0, 2);
      const box = document.getElementById('wre_brand_zone');
      box.innerHTML = list.map(p => `
        <a class="wre_brand_card" href="./detail.html?id=${p.id}">
          <span class="wre_brand_badge">专卖店</span>
          <div class="wre_brand_img"><img src="${p.cover}" alt=""></div>
          <div class="wre_brand_name wre_ellipsis_2">${p.name}</div>
          <div class="wre_brand_line">
            <div>
              <span class="wre_brand_price">券后¥${p.price}<small>¥${p.original_price}</small></span>
            </div>
            <span class="wre_brand_sales">已拼${p.sales}</span>
          </div>
        </a>
      `).join('');
    } catch (e) { console.error('品牌专区失败', e); }
  }

  // ============ 商品流（2 列卡，无限滚动）============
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
              <span class="wre_price">¥${p.price}<small></small></span>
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

  // ============ 无限滚动 ============
  function wre_bindInfiniteScroll() {
    window.addEventListener('scroll', function () {
      if (wre_hasMore && !wre_loading &&
          window.innerHeight + window.scrollY >= document.body.offsetHeight - 80) {
        wre_renderGoods();
      }
    });
  }

  // ============ 频道 Tab 点击（纯视觉切换，不上报）============
  function wre_bindChanTab() {
    document.querySelectorAll('.wre_chan').forEach(el => {
      el.addEventListener('click', () => {
        document.querySelectorAll('.wre_chan').forEach(x => x.classList.remove('wre_active'));
        el.classList.add('wre_active');
      });
    });
  }

  // ============ 搜索 ============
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

  // ============ 🤖 AI 导购（课程指导书必做项）============
  function wre_bindAI() {
    const mask  = document.getElementById('wre_ai_mask');
    const open  = document.getElementById('wre_ai_float');
    const close = document.getElementById('wre_ai_close');
    const send  = document.getElementById('wre_ai_submit');
    const input = document.getElementById('wre_ai_input');
    const reply = document.getElementById('wre_ai_reply');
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

  // ============ 启动 ============
  wre_renderFuncGrid();
  wre_renderSubsidy();
  wre_renderBrandZone();
  wre_renderGoods();
  wre_bindInfiniteScroll();
  wre_bindChanTab();
  wre_bindSearch();
  wre_bindAI();
});
