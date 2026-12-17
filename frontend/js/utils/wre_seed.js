/*
 * 姓名：【王如恩】 | 学号：【24002120528】 | 时间：2026-12-17 | 大模型：GLM-5.3-Flash
 * 功能：静态发布兜底数据 —— 当后端接口不可达（如 GitHub Pages 纯静态托管）时，
 *       用内置种子数据（与 MySQL wre_pdd 库完全一致）模拟接口响应，
 *       保证首页/分类/搜索/详情/收藏/订单等页面在静态站上也能正常浏览。
 * 注意：仅兜底"读"为主的演示交互，内存态刷新后重置；真实数据以本地 Express + MySQL 为准。
 */

/* 功能：计算站点根路径 —— GitHub Pages 项目站（https://用户名.github.io/仓库名/）资源挂在子路径下，
 *      本地或自定义域名则直接返回 / ，保证 /materials/xxx.jpg 在两种环境下都能正确加载 */
const wre_SITE_BASE = (function () {
  if (location.hostname.endsWith('.github.io')) {
    const m = location.pathname.match(/^\/[^/]+?\//);
    if (m) return m[0];
  }
  return '/';
})();

/* 功能：把数据库风格的绝对路径（/materials/xxx.jpg）解析成当前环境可访问的完整路径 */
function wre_seedAsset(p) {
  return p ? p.replace(/^\//, wre_SITE_BASE) : p;
}

/* ============ 分类（10 条，与 wre_category 一致）============ */
const wre_SEED_CATEGORIES = [
  { id: 1,  name: '零食酒水', icon: '🍿', sort: 1 },
  { id: 2,  name: '数码家电', icon: '📱', sort: 2 },
  { id: 3,  name: '居家百货', icon: '🧺', sort: 3 },
  { id: 4,  name: '服饰鞋包', icon: '👟', sort: 4 },
  { id: 5,  name: '美妆个护', icon: '💄', sort: 5 },
  { id: 6,  name: '母婴玩具', icon: '🍼', sort: 6 },
  { id: 7,  name: '生鲜水果', icon: '🍎', sort: 7 },
  { id: 8,  name: '粮油调味', icon: '🌾', sort: 8 },
  { id: 9,  name: '宠物用品', icon: '🐱', sort: 9 },
  { id: 10, name: '运动户外', icon: '⚽', sort: 10 },
];

/* ============ 商品（20 条，与 wre_product 一致）============ */
const wre_SEED_PRODUCTS = [
  { id: 1,  name: '【百亿补贴】三只松鼠坚果大礼包 1500g', category_id: 1,  cover: '/materials/三只松鼠坚果大礼包.jpg', images: ['/materials/三只松鼠坚果大礼包.jpg','/materials/皇家狗粮.jpg','/materials/好奇纸尿裤.jpg'], description: '每日坚果7种混合装，1500g大礼包，家庭分享', price: '59.90',  original_price: '128.00', sales: 215832, stock: 500,  tags: '百亿补贴,包邮,热卖' },
  { id: 2,  name: '青岛经典啤酒 500ml*24罐 整箱',          category_id: 1,  cover: '/materials/青岛啤酒.jpg',           images: ['/materials/青岛啤酒.jpg','/materials/三只松鼠坚果大礼包.jpg','/materials/金龙鱼油.jpg'], description: '青岛经典系列，500ml*24罐，新老包装随机发货', price: '99.00',  original_price: '138.00', sales: 98756,  stock: 800,  tags: '包邮,整箱' },
  { id: 3,  name: '小米Redmi Note 13 智能手机 12+256',      category_id: 2,  cover: '/materials/小米智能手机.jpg',       images: ['/materials/小米智能手机.jpg','/materials/美的变频空调.jpg','/materials/小米智能手机.jpg'], description: '骁龙6s gen2处理器，6.79英寸屏幕，5000万像素主摄', price: '1399.00', original_price: '1699.00', sales: 15432, stock: 200, tags: '百亿补贴,新品' },
  { id: 4,  name: '美的变频空调 1.5匹 一级能效 酷省电',      category_id: 2,  cover: '/materials/美的变频空调.jpg',       images: ['/materials/美的变频空调.jpg','/materials/小米智能手机.jpg','/materials/美的变频空调.jpg'], description: '一级能效变频挂机，酷省电，30秒制冷', price: '2399.00', original_price: '2899.00', sales: 4567,  stock: 60,  tags: '家电下乡,包邮' },
  { id: 5,  name: '收纳箱 66L 带盖 加厚 家用整理箱 3只装',   category_id: 3,  cover: '/materials/收纳箱.jpg',             images: ['/materials/收纳箱.jpg','/materials/南极人加厚被子.jpg','/materials/收纳箱.jpg'], description: '66L大容量，加厚PP材质，可堆叠，3只装', price: '39.90',  original_price: '79.00',  sales: 76543,  stock: 900,  tags: '包邮,热卖' },
  { id: 6,  name: '南极人加厚被子 6斤 冬被 单人双人 纯棉',    category_id: 3,  cover: '/materials/南极人加厚被子.jpg',     images: ['/materials/南极人加厚被子.jpg','/materials/收纳箱.jpg','/materials/南极人加厚被子.jpg'], description: '加厚冬被，6斤重，柔软保暖，适合15-25℃环境', price: '89.00',  original_price: '159.00', sales: 45678,  stock: 400,  tags: '包邮,冬季' },
  { id: 7,  name: '【百亿补贴】安踏运动跑鞋 男女款 缓震透气',  category_id: 4,  cover: '/materials/安踏鞋.jpg',             images: ['/materials/安踏鞋.jpg','/materials/得力羽毛球拍.jpg','/materials/安踏鞋.jpg'], description: '安踏缓震科技，透气网面，男女同款，多色可选', price: '199.00', original_price: '399.00', sales: 165432, stock: 300, tags: '百亿补贴,包邮' },
  { id: 8,  name: '优衣库风格纯棉T恤 男女同款 短袖 圆领 2件装', category_id: 4,  cover: '/materials/优衣库T恤.jpg',         images: ['/materials/优衣库T恤.jpg','/materials/南极人加厚被子.jpg','/materials/优衣库T恤.jpg'], description: '100%新疆棉，舒适透气，男女同款，2件装', price: '49.90',  original_price: '99.00',  sales: 234567, stock: 1000, tags: '包邮,基础款' },
  { id: 9,  name: '【百亿补贴】云南白药牙膏 薄荷香型 180g*3支', category_id: 5,  cover: '/materials/云南白药牙膏.jpg',      images: ['/materials/云南白药牙膏.jpg','/materials/屈臣氏洗面奶.jpg','/materials/云南白药牙膏.jpg'], description: '云南白药双效抗敏牙膏，180g*3支，家庭装', price: '49.90',  original_price: '89.00',  sales: 123456, stock: 600, tags: '百亿补贴,包邮' },
  { id: 10, name: '屈臣氏洗面奶 氨基酸温和清洁 男女通用 120ml', category_id: 5, cover: '/materials/屈臣氏洗面奶.jpg',      images: ['/materials/屈臣氏洗面奶.jpg','/materials/云南白药牙膏.jpg','/materials/屈臣氏洗面奶.jpg'], description: '氨基酸温和配方，清洁不紧绷，适合敏感肌', price: '29.90',  original_price: '59.00',  sales: 89012,  stock: 500, tags: '包邮,新人专享' },
  { id: 11, name: '好奇纸尿裤 铂金装 XL码 108片 宝宝尿不湿',   category_id: 6,  cover: '/materials/好奇纸尿裤.jpg',        images: ['/materials/好奇纸尿裤.jpg','/materials/乐高积木.jpg','/materials/好奇纸尿裤.jpg'], description: '好奇铂金装，透气不闷，XL码108片', price: '159.00', original_price: '239.00', sales: 34567,  stock: 300, tags: '包邮,爆款' },
  { id: 12, name: '乐高积木 入门级 城市系列 儿童益智玩具 6岁+',  category_id: 6,  cover: '/materials/乐高积木.jpg',         images: ['/materials/乐高积木.jpg','/materials/好奇纸尿裤.jpg','/materials/乐高积木.jpg'], description: '乐高城市系列，入门级，适合6岁以上儿童', price: '199.00', original_price: '299.00', sales: 12345,  stock: 80,  tags: '包邮,六一' },
  { id: 13, name: '【新人专享】红富士苹果 5斤装 新鲜脆甜',      category_id: 7,  cover: '/materials/苹果.jpg',             images: ['/materials/苹果.jpg','/materials/海南芒果.jpg','/materials/苹果.jpg'], description: '山东烟台红富士，新人专享价，5斤装', price: '9.90',   original_price: '25.90',  sales: 198765, stock: 1200, tags: '新人专享,包邮' },
  { id: 14, name: '【限时秒杀】海南台农芒果 2斤装',             category_id: 7,  cover: '/materials/海南芒果.jpg',         images: ['/materials/海南芒果.jpg','/materials/苹果.jpg','/materials/海南芒果.jpg'], description: '秒杀款：海南台农芒果2斤装，限1000份', price: '19.90',  original_price: '49.90',  sales: 123456, stock: 1000, tags: '限时秒杀,包邮' },
  { id: 15, name: '【百亿补贴】五常大米 10斤装 稻花香',         category_id: 8,  cover: '/materials/五常大米.jpg',         images: ['/materials/五常大米.jpg','/materials/金龙鱼油.jpg','/materials/五常大米.jpg'], description: '黑龙江五常稻花香大米，10斤真空包装', price: '49.90',  original_price: '89.00',  sales: 65432,  stock: 800,  tags: '百亿补贴,包邮' },
  { id: 16, name: '金龙鱼食用调和油 5L 桶装 厨房家用',          category_id: 8,  cover: '/materials/金龙鱼油.jpg',         images: ['/materials/金龙鱼油.jpg','/materials/五常大米.jpg','/materials/金龙鱼油.jpg'], description: '金龙鱼食用调和油，5L大桶装，适合家庭厨房', price: '79.90',  original_price: '119.00', sales: 56789,  stock: 500,  tags: '包邮,粮油' },
  { id: 17, name: '皇家狗粮 中型犬成犬粮 12kg 狗狗主粮',        category_id: 9,  cover: '/materials/皇家狗粮.jpg',         images: ['/materials/皇家狗粮.jpg','/materials/猫砂豆腐砂.jpg','/materials/皇家狗粮.jpg'], description: '皇家中型犬成犬粮，12kg装，营养均衡', price: '399.00', original_price: '599.00', sales: 12345,  stock: 60,  tags: '包邮,品牌' },
  { id: 18, name: '猫砂 豆腐砂 10L 除臭结团 可冲厕所',          category_id: 9,  cover: '/materials/猫砂豆腐砂.jpg',       images: ['/materials/猫砂豆腐砂.jpg','/materials/皇家狗粮.jpg','/materials/猫砂豆腐砂.jpg'], description: '豆腐猫砂，10L装，除臭结团，可冲厕所', price: '59.90',  original_price: '99.00',  sales: 87654,  stock: 700,  tags: '包邮,宠物' },
  { id: 19, name: '迪卡侬折叠帐篷 2人露营帐篷 加厚防雨',        category_id: 10, cover: '/materials/迪卡侬折叠帐篷.jpg',   images: ['/materials/迪卡侬折叠帐篷.jpg','/materials/得力羽毛球拍.jpg','/materials/迪卡侬折叠帐篷.jpg'], description: '迪卡侬折叠帐篷，2人款，加厚防雨，3分钟搭建', price: '199.00', original_price: '359.00', sales: 9876,   stock: 100, tags: '包邮,户外' },
  { id: 20, name: '得力羽毛球拍 双拍套装 初学训练 送羽毛球',     category_id: 10, cover: '/materials/得力羽毛球拍.jpg',    images: ['/materials/得力羽毛球拍.jpg','/materials/迪卡侬折叠帐篷.jpg','/materials/得力羽毛球拍.jpg'], description: '得力羽毛球拍双拍套装，铝合金杆，送3只羽毛球', price: '79.90',  original_price: '149.00', sales: 43210,  stock: 400, tags: '包邮,运动' },
];

/* ============ 用户（4 个，密码明文均为 password）============ */
const wre_SEED_USERS = [
  { id: 1, username: 'admin',     phone: '13800000000', nickname: '拼多多管理员', role: 'admin' },
  { id: 2, username: 'wangruen',  phone: '13900000001', nickname: '王如恩',       role: 'user'  },
  { id: 3, username: 'zhangsan',  phone: '13900000002', nickname: '张三',         role: 'user'  },
  { id: 4, username: 'lisi',      phone: '13900000003', nickname: '李四',         role: 'user'  },
];

/* ============ 评价（3 条，与 wre_review 一致）============ */
const wre_SEED_REVIEWS = [
  { rating: 5, content: '苹果很新鲜，水分足，发货快！',       like_count: 18, reply_count: 3, viewed_count: 2812, created_at: '2026-12-02 10:00:00' },
  { rating: 4, content: '收纳箱质量不错，就是有点小',         like_count: 5,  reply_count: 0, viewed_count: 342,  created_at: '2026-12-03 09:00:00' },
  { rating: 5, content: '坚果大礼包分量足，送人也体面',       like_count: 12, reply_count: 2, viewed_count: 678,  created_at: '2026-12-04 15:00:00' },
];

/* 功能：按 id（或直接传商品对象）取商品并解析图片路径（静态站子路径适配） */
function wre_seedProductById(pid) {
  const p = (pid && typeof pid === 'object') ? pid : wre_SEED_PRODUCTS.find(x => x.id === Number(pid));
  if (!p) return null;
  return Object.assign({}, p, {
    cover:  wre_seedAsset(p.cover),
    images: (p.images || []).map(wre_seedAsset),
  });
}

/* ============ 演示用内存态（收藏 / 订单，刷新后重置）============ */
const wre_SEED_STATE = {
  favs: [1, 3, 13],   // wangruen 的初始收藏（与种子数据一致）
  orders: [
    { order_id: 1,  status: 'done',    total: '109.80',  address: '山东省烟台市芝罘区xx街道1号', created_at: '2026-11-28 10:23:00', items: [{ product_id: 2,  qty: 1, price: '99.00'  }] },
    { order_id: 2,  status: 'shipped', total: '1399.00', address: '山东省青岛市市南区xx花园3栋', created_at: '2026-11-30 14:02:00', items: [{ product_id: 3,  qty: 1, price: '1399.00' }] },
    { order_id: 3,  status: 'shipped', total: '399.00',  address: '山东省济南市历下区xx大厦201', created_at: '2026-12-01 09:15:00', items: [{ product_id: 17, qty: 1, price: '399.00' }] },
    { order_id: 4,  status: 'pending', total: '19.90',   address: '山东省威海市环翠区xx路10号',  created_at: '2026-12-04 20:45:00', items: [{ product_id: 14, qty: 1, price: '19.90'  }] },
    { order_id: 5,  status: 'shipped', total: '59.90',   address: '山东省烟台市芝罘区xx街道1号', created_at: '2026-12-05 10:00:00', items: [{ product_id: 1,  qty: 1, price: '59.90'  }] },
    { order_id: 6,  status: 'shipped', total: '1399.00', address: '山东省烟台市芝罘区xx街道1号', created_at: '2026-12-04 15:20:00', items: [{ product_id: 3,  qty: 1, price: '1399.00' }] },
    { order_id: 7,  status: 'shipped', total: '39.90',   address: '山东省烟台市芝罘区xx街道1号', created_at: '2026-12-06 08:30:00', items: [{ product_id: 5,  qty: 1, price: '39.90'  }] },
    { order_id: 8,  status: 'done',    total: '19.90',   address: '山东省烟台市芝罘区xx街道1号', created_at: '2026-12-01 11:00:00', items: [{ product_id: 13, qty: 2, price: '9.95'   }] },
    { order_id: 9,  status: 'shipped', total: '8.90',    address: '山东省烟台市芝罘区xx街道1号', created_at: '2026-12-07 14:10:00', items: [{ product_id: 15, qty: 1, price: '8.90'   }] },
    { order_id: 10, status: 'paid',    total: '5.98',    address: '山东省烟台市芝罘区xx街道1号', created_at: '2026-12-08 09:00:00', items: [{ product_id: 16, qty: 1, price: '5.98'   }] },
    { order_id: 11, status: 'shipped', total: '2399.00', address: '山东省烟台市芝罘区xx街道1号', created_at: '2026-12-06 11:30:00', items: [{ product_id: 4,  qty: 1, price: '2399.00' }] },
    { order_id: 12, status: 'shipped', total: '299.00',  address: '山东省烟台市芝罘区xx街道1号', created_at: '2026-12-05 16:00:00', items: [{ product_id: 7,  qty: 1, price: '299.00'  }] },
    { order_id: 13, status: 'shipped', total: '79.80',   address: '山东省烟台市芝罘区xx街道1号', created_at: '2026-12-04 09:15:00', items: [{ product_id: 1,  qty: 2, price: '39.90'  }] },
  ],
  nextOrderId: 14,
};

/* 功能：给订单对象补全 items 的商品展示字段（name/cover），与后端 JOIN 后的结构一致 */
function wre_seedOrderOut(o) {
  return Object.assign({}, o, {
    items: o.items.map(it => {
      const p = wre_seedProductById(it.product_id) || {};
      return Object.assign({}, it, { name: p.name || '商品', cover: p.cover || '' });
    }),
  });
}

/* 功能：抛出带 HTTP 语义 code 的模拟错误（401 未登录 / 1 业务失败） */
function wre_seedError(code, msg) {
  const e = new Error(msg || 'fail');
  e.code = code;
  return e;
}

/* 功能：模拟登录用户 —— 有 token 即视为已登录（与 token 体系解耦的演示态） */
function wre_seedCurrentUser() {
  if (!localStorage.getItem('wre_token')) throw wre_seedError(401, '未登录');
  const name = localStorage.getItem('wre_seed_user') || 'wangruen';
  return wre_SEED_USERS.find(u => u.username === name) || wre_SEED_USERS[1];
}

/* 功能：管理员守卫 —— 非管理员角色抛 403（与后端 wre_admin_auth 行为一致） */
function wre_seedAdminGuard() {
  const u = wre_seedCurrentUser();
  if (u.role !== 'admin') throw wre_seedError(403, '无管理员权限');
  return u;
}

/* 功能：静态兜底"迷你路由"—— 用与后端 wre_* 路由一致的路径规则返回种子数据
 * @returns 任何成功数据；失败时抛带 code 的 Error（401/1） */
function wre_seedRoute(method, url, body) {
  const u = new URL(url, 'http://mock.local');
  const path = u.pathname.replace(/^\/api/, '') || '/';
  const q = u.searchParams;
  const M = method.toUpperCase();

  /* ---- 商品列表（分页 + 排序 + 分类过滤）---- */
  if (M === 'GET' && path === '/products') {
    let list = wre_SEED_PRODUCTS.slice();
    if (q.get('category')) list = list.filter(p => p.category_id === Number(q.get('category')));
    const sort = q.get('sort') || '';
    if (sort === 'sales') list.sort((a, b) => b.sales - a.sales);
    else if (sort === 'price') list.sort((a, b) => Number(a.price) - Number(b.price));
    else list.sort((a, b) => a.id - b.id);
    const page = Number(q.get('page')) || 1;
    const size = Number(q.get('size')) || 10;
    const pages = Math.max(1, Math.ceil(list.length / size));
    return {
      list: list.slice((page - 1) * size, page * size).map(wre_seedProductById),
      pages: pages,
      total: list.length,
      page: page,
    };
  }

  /* ---- 搜索 ---- */
  if (M === 'GET' && path === '/products/search') {
    const kw = (q.get('q') || '').toLowerCase();
    const list = wre_SEED_PRODUCTS.filter(p => (p.name + p.description).toLowerCase().includes(kw));
    const page = Number(q.get('page')) || 1;
    const size = 10;
    const pages = Math.max(1, Math.ceil(list.length / size));
    return { list: list.slice((page - 1) * size, page * size).map(wre_seedProductById), pages: pages, total: list.length, page: page };
  }

  /* ---- 商品详情 ---- */
  const mDetail = path.match(/^\/products\/(\d+)$/);
  if (M === 'GET' && mDetail) {
    const p = wre_seedProductById(mDetail[1]);
    if (!p) throw wre_seedError(404, '商品不存在');
    return p;
  }

  /* ---- 分类 ---- */
  if (M === 'GET' && path === '/categories') return wre_SEED_CATEGORIES.slice();

  /* ---- 登录（演示账号：admin / wangruen / zhangsan / lisi，密码都是 password）---- */
  if (M === 'POST' && path === '/auth/login') {
    const acc = (body && (body.account || body.username) || '').trim();
    const pwd = (body && body.password) || '';
    const user = wre_SEED_USERS.find(x => x.username === acc || x.phone === acc);
    if (!user || pwd !== 'password') throw wre_seedError(1, '账号或密码错误（静态演示：密码为 password）');
    localStorage.setItem('wre_seed_user', user.username);
    return { token: 'wre_static_' + user.username + '_' + Date.now(), user: user };
  }

  /* ---- 注册（演示环境直接成功）---- */
  if (M === 'POST' && path === '/auth/register') return {};

  /* ---- 当前用户 ---- */
  if (M === 'GET' && path === '/auth/me') return wre_seedCurrentUser();

  /* ---- 收藏 ---- */
  if (M === 'GET' && path === '/favorites') {
    wre_seedCurrentUser();
    return wre_SEED_STATE.favs.map(wre_seedProductById).filter(Boolean);
  }
  if (M === 'GET' && path.match(/^\/favorites\/check\/(\d+)$/)) {
    wre_seedCurrentUser();
    return { favorited: wre_SEED_STATE.favs.includes(Number(RegExp.$1)) };
  }
  if (M === 'POST' && path === '/favorites') {
    wre_seedCurrentUser();
    const pid = Number(body && body.product_id);
    if (pid && !wre_SEED_STATE.favs.includes(pid)) wre_SEED_STATE.favs.push(pid);
    return {};
  }
  if (M === 'DELETE' && path.match(/^\/favorites\/(\d+)$/)) {
    wre_seedCurrentUser();
    wre_SEED_STATE.favs = wre_SEED_STATE.favs.filter(x => x !== Number(RegExp.$1));
    return {};
  }

  /* ---- 订单 ---- */
  if (M === 'GET' && path === '/orders') {
    const user = wre_seedCurrentUser();
    const st = q.get('status');
    let list = wre_SEED_STATE.orders.slice();
    if (st) list = list.filter(o => o.status === st);
    return list.map(wre_seedOrderOut);
  }
  if (M === 'POST' && path === '/orders') {
    const user = wre_seedCurrentUser();
    const p = wre_seedProductById(body && body.product_id);
    if (!p) throw wre_seedError(1, '商品不存在');
    const qty = Number(body && body.qty) || 1;
    const o = { order_id: wre_SEED_STATE.nextOrderId++, status: 'paid', total: (Number(p.price) * qty).toFixed(2), address: '山东省烟台市芝罘区xx街道1号', created_at: new Date().toISOString().replace('T', ' ').substring(0, 19), items: [{ product_id: p.id, qty: qty, price: p.price }] };
    wre_SEED_STATE.orders.unshift(o);
    return wre_seedOrderOut(o);
  }
  const mOrderAct = path.match(/^\/orders\/(\d+)\/(pay|ship|receive)$/);
  if (M === 'PUT' && mOrderAct) {
    wre_seedCurrentUser();
    const o = wre_SEED_STATE.orders.find(x => x.order_id === Number(mOrderAct[1]));
    if (!o) throw wre_seedError(404, '订单不存在');
    if (mOrderAct[2] === 'pay') o.status = 'paid';
    else if (mOrderAct[2] === 'ship') o.status = 'shipped';
    else o.status = 'done';
    return {};
  }

  /* ---- 评价（个人中心评价 Tab）---- */
  if (M === 'GET' && path === '/reviews') {
    const user = wre_seedCurrentUser();
    const reviewedIds = [13, 5, 1];
    const pending = wre_SEED_STATE.orders
      .filter(o => o.status === 'done')
      .map(o => o.items[0])
      .filter(it => it && !reviewedIds.includes(it.product_id))
      .map(it => Object.assign({}, wre_seedProductById(it.product_id) || {}, { qty: it.qty, product_id: it.product_id }));
    return {
      stats: { total: 3, replied: 5, good: 3, viewed_sum: 3832 },
      pending: pending,
      reviews: wre_SEED_REVIEWS.slice(),
    };
  }

  /* ---- 历史浏览（静态演示：仅成功应答）---- */
  if (M === 'POST' && path === '/history') return {};

  /* ========== 以下为管理员接口（PC 后台 admin.html 专用，均需 admin 角色）========== */

  /* ---- 仪表盘统计：核心指标 + 分类占比 + 价格段分布 ---- */
  if (M === 'GET' && path === '/admin/stats') {
    wre_seedAdminGuard();
    const revenue = wre_SEED_STATE.orders.reduce((s, o) => s + Number(o.total || 0), 0);
    const by_category = wre_SEED_CATEGORIES.map(c => ({
      name: c.name,
      count: wre_SEED_PRODUCTS.filter(p => p.category_id === c.id).length,
    })).filter(x => x.count > 0);
    let cheap = 0, mid = 0, mid2 = 0, high = 0;
    wre_SEED_PRODUCTS.forEach(p => {
      const v = Number(p.price);
      if (v < 20) cheap++;
      else if (v < 50) mid++;
      else if (v < 100) mid2++;
      else high++;
    });
    return {
      total: {
        categories: wre_SEED_CATEGORIES.length,
        products: wre_SEED_PRODUCTS.length,
        users: wre_SEED_USERS.length,
        orders: wre_SEED_STATE.orders.length,
        revenue: revenue.toFixed(2),
      },
      by_category: by_category,
      price_bucket: { cheap: cheap, mid: mid, mid2: mid2, high: high },
    };
  }

  /* ---- 商品管理：分页列表 ---- */
  if (M === 'GET' && path === '/admin/products') {
    wre_seedAdminGuard();
    const page = Number(q.get('page')) || 1;
    const size = Number(q.get('size')) || 10;
    const pages = Math.max(1, Math.ceil(wre_SEED_PRODUCTS.length / size));
    return {
      total: wre_SEED_PRODUCTS.length,
      page: page,
      pages: pages,
      list: wre_SEED_PRODUCTS.slice((page - 1) * size, page * size).map(p => Object.assign({}, p, { created_at: '2026-12-05 08:00:00' })),
    };
  }

  /* ---- 商品管理：新增 ---- */
  if (M === 'POST' && path === '/admin/products') {
    wre_seedAdminGuard();
    const maxId = wre_SEED_PRODUCTS.reduce((m, p) => Math.max(m, p.id), 0);
    const cover = (body && body.cover) || '/materials/苹果.jpg';
    wre_SEED_PRODUCTS.push({
      id: maxId + 1,
      name: (body && body.name) || '未命名商品',
      category_id: Number(body && body.category_id) || 1,
      cover: cover,
      images: [cover],
      description: (body && body.description) || '',
      price: String((body && body.price) || 9.90),
      original_price: String(((Number(body && body.price) || 9.9) * 1.3).toFixed(2)),
      sales: 0,
      stock: 1000,
      tags: (body && body.tags) || '',
    });
    return {};
  }

  /* ---- 商品管理：删除 ---- */
  if (M === 'DELETE' && path.match(/^\/admin\/products\/(\d+)$/)) {
    wre_seedAdminGuard();
    const idx = wre_SEED_PRODUCTS.findIndex(p => p.id === Number(RegExp.$1));
    if (idx >= 0) wre_SEED_PRODUCTS.splice(idx, 1);
    return {};
  }

  /* ---- 分类管理：新增 ---- */
  if (M === 'POST' && path === '/admin/categories') {
    wre_seedAdminGuard();
    const maxId = wre_SEED_CATEGORIES.reduce((m, c) => Math.max(m, c.id), 0);
    wre_SEED_CATEGORIES.push({ id: maxId + 1, name: (body && body.name) || '新分类', icon: (body && body.icon) || '🍎', sort: Number(body && body.sort) || 0 });
    return {};
  }

  /* ---- 分类管理：删除 ---- */
  if (M === 'DELETE' && path.match(/^\/admin\/categories\/(\d+)$/)) {
    wre_seedAdminGuard();
    const idx = wre_SEED_CATEGORIES.findIndex(c => c.id === Number(RegExp.$1));
    if (idx >= 0) wre_SEED_CATEGORIES.splice(idx, 1);
    return {};
  }

  /* ---- 用户管理：分页 + 关键词搜索 ---- */
  if (M === 'GET' && path === '/admin/users') {
    wre_seedAdminGuard();
    const kw = (q.get('kw') || '').toLowerCase();
    let list = wre_SEED_USERS.map(u => Object.assign({}, u, { created_at: '2026-12-05 08:00:00', password: undefined }));
    if (kw) list = list.filter(u => (u.username + u.nickname + u.phone).toLowerCase().includes(kw));
    const page = Number(q.get('page')) || 1;
    const size = Number(q.get('size')) || 10;
    const pages = Math.max(1, Math.ceil(list.length / size));
    return { list: list.slice((page - 1) * size, page * size), total: list.length, page: page, size: size, pages: pages };
  }

  /* ---- 用户管理：新增 ---- */
  if (M === 'POST' && path === '/admin/users') {
    wre_seedAdminGuard();
    const maxId = wre_SEED_USERS.reduce((m, u) => Math.max(m, u.id), 0);
    wre_SEED_USERS.push({
      id: maxId + 1,
      username: (body && body.username) || 'user' + (maxId + 1),
      phone: (body && body.phone) || '13900000000',
      nickname: (body && body.nickname) || (body && body.username) || '新用户',
      role: (body && body.role) === 'admin' ? 'admin' : 'user',
    });
    return {};
  }

  /* ---- 用户管理：修改（昵称 / 角色）---- */
  if (M === 'PUT' && path.match(/^\/admin\/users\/(\d+)$/)) {
    wre_seedAdminGuard();
    const u = wre_SEED_USERS.find(x => x.id === Number(RegExp.$1));
    if (!u) throw wre_seedError(404, '用户不存在');
    if (body && body.nickname) u.nickname = body.nickname;
    if (body && body.role) u.role = body.role === 'admin' ? 'admin' : 'user';
    return {};
  }

  /* ---- 用户管理：删除 ---- */
  if (M === 'DELETE' && path.match(/^\/admin\/users\/(\d+)$/)) {
    wre_seedAdminGuard();
    const idx = wre_SEED_USERS.findIndex(x => x.id === Number(RegExp.$1));
    if (idx >= 0 && wre_SEED_USERS[idx].role !== 'admin') wre_SEED_USERS.splice(idx, 1);
    return {};
  }

  /* ---- AI 导购（静态演示： canned 回复）---- */
  if (M === 'POST' && path === '/ai/chat') {
    const msg = (body && body.userMessage) || '';
    const hits = wre_SEED_PRODUCTS.filter(p => (p.name + p.description).toLowerCase().includes(msg.toLowerCase())).slice(0, 3);
    const rec = hits.length
      ? hits.map(p => `${p.name}（¥${p.price}，已拼${p.sales}）`).join('、')
      : '【百亿补贴】三只松鼠坚果大礼包（¥59.90）、【新人专享】红富士苹果 5斤装（¥9.90）、优衣库风格纯棉T恤 2件装（¥49.90）';
    return '【静态演示模式 · 完整 AI 导购请在本地 start.bat 启动后体验】根据你的需求「' + msg + '」，为你推荐：' + rec + '。都在参加百亿补贴，点击商品卡即可查看详情～';
  }

  /* ---- 未覆盖的接口：按 404 处理 ---- */
  throw wre_seedError(404, '接口不存在（静态兜底未覆盖）');
}

/* 暴露给 wre_api.js 的兜底入口 */
window.wre_seedRoute = wre_seedRoute;
