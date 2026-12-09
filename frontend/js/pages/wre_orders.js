/*
 * 姓名：【王如恩】 | 学号：【24002120528】 | 时间：2026-12-09 | 大模型：GLM-5.3-Flash
 * 功能：我的订单页脚本 —— Tab 切换 + 待收货（子筛选+订单卡+确认收货）+ 评价（统计卡+待评价商品卡+已评价列表）
 */

/* ============ 全局状态 ============ */
let wre_curTab = 'review';       // URL ?tab= 或默认 review
let wre_curSub = 'all';          // 待收货子筛选
let wre_allOrders = [];          // 全部订单（带 status 分组）
let wre_reviewData = null;       // GET /api/reviews 返回（stats + reviews + pending）

/* ============ 登录守卫 ============ */
function wre_guard() {
  if (!wre_getToken()) { location.href = './login.html?redirect=' + encodeURIComponent(location.href); return false; }
  return true;
}

/* ============ Tab 切换 ============ */
function wre_switchTab(tab) {
  wre_curTab = tab;
  document.querySelectorAll('.wre_orders_tab').forEach(a => a.classList.toggle('wre_active', a.dataset.tab === tab));
  const isReview = tab === 'review';
  const isShipped = tab === 'shipped';
  document.getElementById('wre_orders_review').style.display = isReview ? 'block' : 'none';
  document.getElementById('wre_orders_ship').style.display = isShipped ? 'block' : 'none';
  document.getElementById('wre_orders_other').style.display = (!isReview && !isShipped) ? 'block' : 'none';
  if (isReview) wre_renderReview();
  else if (isShipped) wre_renderShipped();
  else wre_renderOther();
}

/* ============ 评价 Tab（图一）========= */
async function wre_loadReviews() {
  try { wre_reviewData = await wre_GET('/api/reviews'); wre_renderReview(); }
  catch (e) { if (!String(e.message).includes('未登录')) alert('评价加载失败：' + e.message); }
}

function wre_renderReview() {
  const box = document.getElementById('wre_orders_review');
  if (!wre_reviewData) { box.innerHTML = '<p style="padding:60px;text-align:center;color:#aaa;">加载中...</p>'; return; }
  const d = wre_reviewData;
  const s = d.stats || {};

  // ① 评价统计卡（图一上半：头像+12已评价/-获评论/+3/+2812被浏览+471）
  const statsCard = `
    <div class="wre_rev_stats">
      <div class="wre_rev_stats_top">
        <div class="wre_rev_avatar">👤</div>
        <div class="wre_rev_stats_right">
          <div class="wre_rev_stats_row">
            <div class="wre_rev_stat"><b>${s.total || 0}</b><span>已评价</span></div>
            <div class="wre_rev_stat"><b>${s.replied || 0}</b><span>获评论</span></div>
            <div class="wre_rev_stat"><b>${s.good || 0}</b><span>好评</span></div>
          </div>
          <div class="wre_rev_stats_row">
            <div class="wre_rev_stat_big"><b>${s.viewed_sum || 0}</b><span>被浏览</span></div>
            <div class="wre_rev_stat_badge">+471</div>
          </div>
        </div>
      </div>
      <div class="wre_rev_notice">💬 评价消息提醒 <b>1</b></div>
      <div class="wre_rev_reward">🎁 评价领奖励 › <span>查看全部</span></div>
    </div>`;

  // ② 待评价商品卡（图一下半：商品+店铺+价格+更多/申请退款/再次拼单/立即评价+五星）
  const pendingHTML = (d.pending || []).map(p => `
    <div class="wre_rev_pending">
      <div class="wre_order_card_header">
        <span class="wre_order_shop">店铺 · ${(p.name || '').substring(0,6)}优选</span>
        <span class="wre_order_tag">待评价</span>
      </div>
      <a class="wre_order_card_body" href="./detail.html?id=${p.product_id}">
        <img class="wre_order_img" src="${p.cover}" alt="">
        <div class="wre_order_info">
          <div class="wre_order_name wre_ellipsis_2">${p.name}</div>
          <div class="wre_order_btm">
            <span class="wre_order_price">实付 ¥${Number(p.price).toFixed(2)}</span>
            <span class="wre_order_qty">×${p.qty}</span>
          </div>
        </div>
      </a>
      <div class="wre_order_actions">
        <button>更多</button>
        <button>申请退款</button>
        <button>再次拼单</button>
        <button class="wre_btn_red">立即评价</button>
      </div>
    </div>`).join('');

  // ③ 已评价列表（简单 3 条）
  const reviewedHTML = (d.reviews || []).slice(0,3).map(r => `
    <div class="wre_review_item">
      <div class="wre_rev_stars">${'★'.repeat(r.rating)}${'☆'.repeat(5-r.rating)}</div>
      <div class="wre_rev_content">${r.content}</div>
      <div class="wre_rev_meta">👍 ${r.like_count} · 💬 ${r.reply_count} · ${r.created_at?.substring(0,10)}</div>
    </div>`).join('');

  box.innerHTML = statsCard + (pendingHTML || '<div style="padding:20px;color:#aaa;text-align:center;">暂无待评价商品</div>') + reviewedHTML;
}

/* ============ 待收货 Tab（图二）========= */
async function wre_loadOrders() {
  try { wre_allOrders = await wre_GET('/api/orders?status=shipped'); wre_renderShipped(); }
  catch (e) { if (!String(e.message).includes('未登录')) alert('订单加载失败：' + e.message); }
}

function wre_renderShipped() {
  const list = document.getElementById('wre_orders_list');
  const empty = document.getElementById('wre_orders_ship_empty');
  // 子筛选数量（演示：shipped 全部算待取件）
  const all = wre_allOrders;
  const signed = []; const pick = all.slice(); const dispatch = []; const transit = [];
  document.getElementById('wre_ship_cnt_all').textContent = all.length;
  document.getElementById('wre_ship_cnt_signed').textContent = signed.length;
  document.getElementById('wre_ship_cnt_pick').textContent = pick.length;
  document.getElementById('wre_ship_cnt_dispatch').textContent = dispatch.length;
  document.getElementById('wre_ship_cnt_transit').textContent = transit.length;
  // 今日快递提示（有待取件则显示）
  const daily = document.getElementById('wre_ship_daily');
  const pickCount = pick.length;
  if (pickCount > 0) { daily.style.display = 'flex'; document.getElementById('wre_ship_daily_num').textContent = pickCount; }
  else daily.style.display = 'none';

  const filtered = wre_curSub === 'all' ? all :
                   wre_curSub === 'signed' ? signed :
                   wre_curSub === 'pick' ? pick :
                   wre_curSub === 'dispatch' ? dispatch : transit;
  if (!filtered.length) { list.innerHTML = ''; empty.style.display = 'block'; return; }
  empty.style.display = 'none';
  list.innerHTML = filtered.map(o => wre_orderCardHTML(o, 'shipped')).join('');
  list.querySelectorAll('.wre_receive').forEach(btn => btn.addEventListener('click', () => wre_receive(btn, Number(btn.dataset.oid))));
}

/* 功能：订单卡片 HTML（两种形态通用，底部按钮由 tab 决定）*/
function wre_orderCardHTML(o, tab) {
  const item = o.items[0];
  let actions = '';
  let trackBar = '';
  if (tab === 'shipped') {
    actions = `<button>更多</button><button>申请退款</button><button>查看物流</button><button class="wre_btn_red wre_receive" data-oid="${o.order_id}">确认收货</button>`;
    trackBar = `<div class="wre_track_bar">🚚 待取件 韵达快递：【代收点】您的快件已暂存至...</div>`;
  } else if (tab === 'paid') {
    actions = `<button>取消订单</button><button>提醒发货</button><button class="wre_btn_red wre_ship" data-oid="${o.order_id}">商家已发货</button>`;
  } else if (tab === 'pending') {
    actions = `<button>取消订单</button><button class="wre_btn_red wre_pay" data-oid="${o.order_id}">立即付款</button>`;
  } else if (tab === 'done') {
    actions = `<button>再次购买</button><button>申请售后</button>`;
  } else {
    actions = `<button>再次购买</button>`;
  }
  return `
    <div class="wre_order_card" data-oid="${o.order_id}">
      <div class="wre_order_card_header">
        <span class="wre_order_shop">店铺 · ${(item.name || '').substring(0,6)}优选</span>
        <span class="wre_order_tag wre_tag_${o.status}">${o.status === 'shipped' ? '待收货' : o.status === 'paid' ? '拼团中' : o.status === 'pending' ? '待付款' : o.status === 'done' ? '已完成' : o.status}</span>
      </div>
      <a class="wre_order_card_body" href="./detail.html?id=${item.product_id}">
        <img class="wre_order_img" src="${item.cover}" alt="">
        <div class="wre_order_info">
          <div class="wre_order_name wre_ellipsis_2">${item.name}</div>
          <div class="wre_order_btm">
            <span class="wre_order_price">¥${Number(item.price).toFixed(2)}</span>
            <span class="wre_order_qty">×${item.qty}</span>
          </div>
        </div>
      </a>
      ${trackBar}
      <div class="wre_order_actions">${actions}</div>
    </div>`;
}

/* 功能：确认收货 —— PUT /api/orders/:id/receive 后自动跳"全部"Tab（已完成状态）*/
async function wre_receive(btn, oid) {
  if (!confirm('确认已收到商品？')) return;
  try {
    await wre_PUT(`/api/orders/${oid}/receive`);
    alert('已确认收货 ✅ 订单已变为"已完成"状态');
    wre_curTab = 'all'; wre_switchTab('all'); wre_loadOrders();
  } catch (e) { alert(e.message || '操作失败'); }
}

/* 功能：商家已发货 —— PUT /api/orders/:id/ship 后自动跳待收货 Tab*/
async function wre_ship(btn, oid) {
  try {
    await wre_PUT(`/api/orders/${oid}/ship`);
    alert('🎉 已发货！订单已出现在"待收货"Tab');
    wre_curTab = 'shipped'; wre_switchTab('shipped'); wre_loadOrders();
  } catch (e) { alert(e.message || '操作失败'); }
}

/* 功能：立即付款 —— PUT /api/orders/:id/pay 后自动跳拼团中 Tab*/
async function wre_pay(btn, oid) {
  try {
    await wre_PUT(`/api/orders/${oid}/pay`);
    alert('已付款 ✅ 订单已变为"拼团中"');
    wre_curTab = 'paid'; wre_switchTab('paid'); wre_renderOther();
  } catch (e) { alert(e.message || '操作失败'); }
}

/* ============ 其它 Tab（全部/待付款/拼团中/打包中）========= */
async function wre_renderOther() {
  const list = document.getElementById('wre_other_list');
  const empty = document.getElementById('wre_other_empty');
  let status = wre_curTab === 'all' ? '' : wre_curTab;
  try {
    const orders = await wre_GET(status ? `/api/orders?status=${status}` : '/api/orders');
    if (!orders.length) { list.innerHTML = ''; empty.style.display = 'block'; return; }
    empty.style.display = 'none';
    list.innerHTML = orders.map(o => wre_orderCardHTML(o, wre_curTab)).join('');
    // 绑定按钮事件（ship / pay / receive）
    list.querySelectorAll('.wre_ship').forEach(b => b.addEventListener('click', () => wre_ship(b, Number(b.dataset.oid))));
    list.querySelectorAll('.wre_pay').forEach(b => b.addEventListener('click', () => wre_pay(b, Number(b.dataset.oid))));
    list.querySelectorAll('.wre_receive').forEach(b => b.addEventListener('click', () => wre_receive(b, Number(b.dataset.oid))));
  } catch (e) {
    list.innerHTML = '<p style="padding:40px;text-align:center;color:#aaa;">加载失败</p>';
  }
}

/* ============ 启动 ============ */
document.addEventListener('DOMContentLoaded', () => {
  if (!wre_guard()) return;
  const params = new URLSearchParams(location.search);
  wre_curTab = params.get('tab') || 'review';

  // Tab 点击
  document.querySelectorAll('.wre_orders_tab').forEach(a => {
    a.addEventListener('click', () => wre_switchTab(a.dataset.tab));
  });
  // 待收货子筛选
  document.querySelectorAll('.wre_orders_sub').forEach(a => {
    a.addEventListener('click', () => {
      wre_curSub = a.dataset.sub;
      document.querySelectorAll('.wre_orders_sub').forEach(x => x.classList.toggle('wre_active', x === a));
      wre_renderShipped();
    });
  });

  wre_switchTab(wre_curTab);
  wre_loadReviews();
  wre_loadOrders();
});
