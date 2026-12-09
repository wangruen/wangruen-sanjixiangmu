/*
 * 姓名：【王如恩】 | 学号：【24002120528】 | 时间：2026-12-09 | 大模型：GLM-5.3-Flash
 * 功能：聊天页脚本 —— 渲染消息列表（图标/官方标/时间/未读红点）+ 一键已读 + 折叠条 + 领券横幅按钮
 */

document.addEventListener('DOMContentLoaded', function () {

  /* 功能：消息数据（静态演示数据，含图标色块/官方标记/时间/未读数/分组）*/
  const wre_MESSAGES = [
    { icon: '🏷️', bg: '#e85d3d', name: '优惠活动通知', official: true,  desc: '专属优惠已到账',                       time: '13:28',  unread: 18, group: 'new' },
    { icon: '🚚', bg: '#3cb54a', name: '物流助手',     official: true,  desc: '您的商品在代收点已超2天未取。若取…',   time: '10:41',  unread: 8,  group: 'new' },
    { icon: '📄', bg: '#f5a623', name: '交易通知',     official: true,  desc: '拼单成功，预计5小时内发货',            time: '星期五', unread: 1,  group: 'old' },
    { icon: '牌',  bg: '#222222', name: '品牌好货',     official: false, desc: '你收藏的商品直降13.3元',              time: '26/11/30', unread: 0, group: 'old' },
    { icon: '🧑', bg: '#c47ad6', name: '哑玫',         official: false, desc: 'TA查看了你分享的商品，加个好友吧~',    time: '26/11/26', unread: 0, group: 'old' },
    { icon: 'KK', bg: '#ffffff', name: '凯莉欧女装官方旗舰店', official: '旗舰', desc: '你收藏的商品正在疯抢中，仅剩2件，赶紧…', time: '26/11/22', unread: 0, group: 'old' },
    { icon: '🛋️', bg: '#9db8a0', name: '软软靠枕家纺', official: false, desc: '你浏览过的商品直降1.81元',            time: '26/10/19', unread: 0, group: 'old' },
    { icon: '🏢', bg: '#6aa4e8', name: '阳阳的办公文具店', official: false, desc: '[常见问题列表]',                    time: '26/10/14', unread: 0, group: 'old' },
  ];

  /* 功能：渲染消息列表（group=old 的行挂 wre_chat_old 类，供折叠条切换显示）*/
  function wre_renderChat() {
    document.getElementById('wre_chat_list').innerHTML = wre_MESSAGES.map(m => `
      <a class="wre_chat_row ${m.group === 'old' ? 'wre_chat_old' : ''}" href="#">
        <span class="wre_chat_avatar" style="background:${m.bg};${m.bg === '#ffffff' ? 'border:1px solid #eee;' : ''}">${m.icon}</span>
        <div class="wre_chat_mid">
          <div class="wre_chat_name">
            ${m.name}
            ${m.official === true ? '<i class="wre_chat_official">官方</i>' : ''}
            ${m.official === '旗舰' ? '<i class="wre_chat_official wre_chat_flagship">官方旗舰</i>' : ''}
          </div>
          <div class="wre_chat_desc wre_ellipsis">${m.desc}</div>
        </div>
        <div class="wre_chat_right">
          <span class="wre_chat_time">${m.time}</span>
          ${m.unread > 0 ? `<span class="wre_chat_unread">${m.unread}</span>` : ''}
        </div>
      </a>
    `).join('');
  }

  /* 功能：一键已读 —— 全部消息未读数清零并重新渲染，折叠条计数同步清空*/
  function wre_bindReadAll() {
    document.getElementById('wre_read_all').addEventListener('click', function () {
      wre_MESSAGES.forEach(m => { m.unread = 0; });
      wre_renderChat();
      document.getElementById('wre_fold_cnt').style.display = 'none';
      alert('全部消息已标记为已读 ✅');
    });
  }

  /* 功能：折叠条点击 —— 展开/收起 3 天前的旧消息（wre_chat_old 行显隐切换）*/
  function wre_bindFold() {
    let wre_folded = false;
    document.getElementById('wre_chat_fold').addEventListener('click', function (e) {
      if (e.target.id === 'wre_read_all') return; // 点"一键已读"不触发折叠
      wre_folded = !wre_folded;
      document.querySelectorAll('.wre_chat_old').forEach(el => {
        el.style.display = wre_folded ? 'none' : 'flex';
      });
      document.querySelector('.wre_chat_fold_left').textContent =
        wre_folded ? '🔔 已折叠3天前的消息' : '🔔 已展开3天前的消息';
    });
  }

  /* 功能：领券横幅按钮 —— 占位提示；右上角添加好友 —— 占位提示*/
  function wre_bindBanner() {
    document.getElementById('wre_chat_get').addEventListener('click', () => alert('领取成功：3 元无门槛券已到账 🎉'));
    document.getElementById('wre_chat_add').addEventListener('click', () => alert('添加好友（课程演示占位）'));
  }

  // 启动
  wre_renderChat();
  wre_bindReadAll();
  wre_bindFold();
  wre_bindBanner();
});
