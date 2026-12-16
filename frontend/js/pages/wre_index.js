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
      { icon: '💰', cls: 'wre_ic_cheap',   name: '9块9特卖' },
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

  // ============ 百亿补贴区（4 个小图横排，取前 4 件商品；价格从原价慢速滚到 8 折）============
  async function wre_renderSubsidy() {
    try {
      const data = await wre_GET('/api/products?page=1&size=4&sort=sales');
      const box = document.getElementById('wre_subsidy_list');
      box.innerHTML = data.list.map(p => {
        const orig    = Number(p.original_price) || Number(p.price) * 1.25;  // 没有原价就给一个像样的原价
        const price   = Number(p.price) || 0;
        const eight   = Math.max(0.01, price * 0.8).toFixed(2);              // 8 折
        return `
        <a class="wre_subsidy_card" href="./detail.html?id=${p.id}">
          <img src="${p.cover}" alt="">
          <div>
            <!-- 价格区：先展示原价，data-from→data-to 由 JS 慢速（5s）滚到 8 折 -->
            <span class="wre_s_price"
                  data-from="${orig.toFixed(2)}"
                  data-to="${eight}"
                  data-duration="5000">¥${orig.toFixed(2)}</span>
            <span class="wre_s_o">¥${orig.toFixed(2)}</span>
          </div>
        </a>`;
      }).join('');
      // 渲染完立即触发慢速降价动画
      document.querySelectorAll('#wre_subsidy_list .wre_s_price[data-from]').forEach(el => {
        wre_countDownSlow(el);
      });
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
      const html = data.list.map((p, idx) => `
        <a class="wre_goods_card" href="./detail.html?id=${p.id}" style="transition-delay:${(idx%5)*60}ms">
          <div class="wre_img_wrap"><img src="${p.cover}" alt=""></div>
          <div class="wre_info">
            <div class="wre_name wre_ellipsis_2">${p.name}</div>
            <div class="wre_bottom">
              <!-- 动画 ④ 数字滚动：data-target 由 wre_countUpFrom0 驱动 -->
              <span class="wre_price">¥<span class="wre_price_num" data-target="${Number(p.price)||0}">0</span><small></small></span>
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

  /* =========================================================
   * 🎬 动画区 JS 实现（课程指导书要求：不少于 3 处）
   * —— 动画 ③ Canvas 粒子：顶部红渐变条中的飘动粒子（requestAnimationFrame）
   * —— 动画 ④ 数字滚动：价格从 0 滚到真实值（配合 CSS .wre_count_up 发光）
   * —— 动画 ⑤ 商品卡渐入：IntersectionObserver 进入视口时加 .wre_reveal
   * ========================================================= */

  // 动画 ③ 功能：启动 Canvas 粒子层 —— 红/黄两色粒子在 header_bar 区域内循环飘落
  function wre_startParticleCanvas() {
    const cvs = document.getElementById('wre_particle_canvas');
    if (!cvs) return null;
    const ctx = cvs.getContext('2d');
    let w = 0, h = 0, dpr = Math.max(1, window.devicePixelRatio || 1);
    const particles = [];
    const COLORS = ['#ffd100', '#fff3f2', '#ffffff', '#ff8a80'];  // 拼多多黄 + 白 + 浅红

    // 内部类：单个粒子（位置、速度、尺寸、颜色、摇摆相位）
    function WreParticle() {
      this.reset = function () {
        this.x = Math.random() * w;
        this.y = Math.random() * h;
        this.vy = 0.3 + Math.random() * 0.9;      // 向下飘的速度
        this.vx = (Math.random() - 0.5) * 0.6;   // 左右漂移
        this.r  = 1.5 + Math.random() * 3.5;
        this.color = COLORS[Math.floor(Math.random() * COLORS.length)];
        this.phase = Math.random() * Math.PI * 2; // 左右摇摆相位
        this.alpha = 0.25 + Math.random() * 0.55;
      };
      this.reset();
    }

    function wre_resize() {
      const rect = cvs.parentElement.getBoundingClientRect();
      w = rect.width; h = rect.height;
      cvs.width  = Math.round(w * dpr);
      cvs.height = Math.round(h * dpr);
      cvs.style.width  = w + 'px';
      cvs.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // 根据面积动态调整粒子数量（上限 60）
      const target = Math.min(60, Math.max(24, Math.round((w * h) / 18000)));
      while (particles.length < target) particles.push(new WreParticle());
      while (particles.length > target) particles.pop();
    }

    let rafId = 0;
    let lastTs = performance.now();
    function wre_loop(ts) {
      const dt = Math.min(40, ts - lastTs); lastTs = ts;
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.phase += dt * 0.003;
        p.x += p.vx + Math.sin(p.phase) * 0.25;
        p.y += p.vy;
        // 边界循环
        if (p.y - p.r > h) { p.y = -p.r; p.x = Math.random() * w; }
        if (p.x < -p.r) p.x = w + p.r;
        if (p.x > w + p.r) p.x = -p.r;
        ctx.beginPath();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(wre_loop);
    }

    wre_resize();
    window.addEventListener('resize', wre_resize);
    rafId = requestAnimationFrame(wre_loop);

    // 返回清理句柄，防止内存泄露（History Back 时 cancelAnimationFrame）
    return () => { cancelAnimationFrame(rafId); };
  }
  // DOM 加载后立即启动
  const wre_stopParticles = wre_startParticleCanvas();

  // 动画 ④ 功能：数字滚动 —— 从 0 滚到 data-target 指定的数值，时长 900ms，easeOutCubic
  function wre_countUpFrom0(el, target) {
    if (el.dataset.counted === '1') return;
    el.dataset.counted = '1';
    el.classList.add('wre_count_up');
    const duration = 900;
    const start = performance.now();
    const from = 0;
    function wre_step(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);   // easeOutCubic
      const val = from + (target - from) * eased;
      el.textContent = val.toFixed(target % 1 === 0 ? 0 : 2);
      if (t < 1) {
        requestAnimationFrame(wre_step);
      } else {
        el.classList.remove('wre_count_up');
        el.textContent = (Number(el.dataset.target) || 0).toString();
      }
    }
    requestAnimationFrame(wre_step);
  }

  // 动画 ⑤ 功能：IntersectionObserver —— 商品卡进入视口时加 .wre_reveal（配合 CSS transition 渐入）
  function wre_observeReveal() {
    const grid = document.getElementById('wre_goods_grid');
    if (!grid || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          en.target.classList.add('wre_reveal');
          io.unobserve(en.target);
          // 同时触发该卡上的价格数字滚动（动画 ④）
          const num = en.target.querySelector('.wre_price_num[data-target]');
          if (num) wre_countUpFrom0(num, Number(num.dataset.target) || 0);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px 40px 0px' });
    // 对当前已有的 .wre_goods_card 逐个观察
    document.querySelectorAll('.wre_goods_card').forEach(c => io.observe(c));
    // 商品流无限滚动新增卡片时，重新观察（用 MutationObserver 监听 grid 变化）
    const mo = new MutationObserver(() => {
      grid.querySelectorAll('.wre_goods_card:not(.wre_reveal)').forEach(c => io.observe(c));
    });
    mo.observe(grid, { childList: true });
  }

  /* =========================================================
   * 🎬 新需求 1：慢速降价 —— 从原价降到 8 折，时长 5000ms 让用户看清
   * @param el {HTMLElement} .wre_s_price 元素，需带 data-from / data-to / data-duration
   * ========================================================= */
  // 功能：慢速降价滚动，easeOutCubic，价格高亮变红，结束恢复正常红色
  function wre_countDownSlow(el) {
    if (el.dataset.slowDone === '1') return;
    el.dataset.slowDone = '1';
    const from = Number(el.dataset.from) || 0;
    const to   = Number(el.dataset.to)   || 0;
    const dur  = Number(el.dataset.duration) || 5000;
    el.classList.add('wre_counting_down');
    const start = performance.now();
    function wre_step(now) {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = from + (to - from) * eased;
      el.textContent = '¥' + val.toFixed(2);
      if (t < 1) {
        requestAnimationFrame(wre_step);
      } else {
        el.textContent = '¥' + to.toFixed(2);
        el.classList.remove('wre_counting_down');
      }
    }
    requestAnimationFrame(wre_step);
  }

  /* =========================================================
   * 🎁 新需求 2：TabBar 中间礼盒点击 → 弹出“领券成功 🎉”浮层
   * ========================================================= */
  // 功能：在 body 上挂一个飘入-停留-飘出 的 toast 浮层，不影响后续点击
  function wre_bindCouponToast() {
    // 找 TabBar 中间凸起的礼盒按钮（文本含"领券"）
    const btn = document.querySelector('.wre_tabbar_hi');
    if (!btn) return;

    // 先检查是否已创建过浮层 DOM（避免重复 appendChild）
    let toast = document.getElementById('wre_coupon_toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'wre_coupon_toast';
      toast.className = 'wre_coupon_toast';
      toast.innerHTML = '<span class="wre_toast_tick">✓</span>'
                      + '<span>领券成功 🎉</span>'
                      + '<span class="wre_toast_gift">🎁</span>';
      document.body.appendChild(toast);
    }

    let wre_busy = false;
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();

      // === 登录门禁（改动点：未登录不弹 toast，跳登录页带回跳）===
      if (typeof wre_getToken !== 'function' || !wre_getToken()) {
        alert('请先登录再领券');
        location.href = './login.html?redirect=' + encodeURIComponent(location.href);
        return;
      }
      // === 登录门禁结束 ===

      if (wre_busy) return;
      wre_busy = true;
      toast.classList.remove('wre_hide');
      toast.classList.add('wre_show');
      // 2.2s 后淡出；动画 0.35s，总共约 2.55s 可再次触发
      setTimeout(() => {
        toast.classList.remove('wre_show');
        toast.classList.add('wre_hide');
        setTimeout(() => {
          wre_busy = false;
          toast.classList.remove('wre_hide');
        }, 360);
      }, 2200);
    });
  }

  /* =========================================================
   * 🔐 首页登录态：右上角"退出登录 / 去登录"
   * ========================================================= */
  // 功能：按登录态渲染首页右上角按钮——已登录显示"退出"（点击确认后清 token 刷新），未登录显示"登录"（跳登录页带回跳）
  function wre_bindLoginState() {
    const el = document.getElementById('wre_login_state');
    if (!el) return;
    const hasToken = typeof wre_getToken === 'function' && wre_getToken();
    el.textContent = hasToken ? '退出' : '登录';
    el.addEventListener('click', function () {
      if (wre_getToken()) {
        if (confirm('确定退出登录？')) {
          wre_clearToken();
          // 用 replace 而非 reload：不保留历史记录、绕过移动端缓存、强制干净进入首页
          location.replace('./index.html');
        }
      } else {
        location.href = './login.html?redirect=' + encodeURIComponent(location.href);
      }
    });
  }

  wre_observeReveal();
  wre_bindCouponToast();
  wre_bindLoginState();
});
