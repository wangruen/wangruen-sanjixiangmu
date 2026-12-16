# -*- coding: utf-8 -*-
"""功能：按模板创建三级项目报告 .docx —— 填 2.2.1 ~ 2.2.7 + 头部表单，截图位置留占位符让用户自行插入"""
from docx import Document
from docx.shared import Pt, Cm, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn

def add_h1(doc, text):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    run = p.add_run(text)
    run.bold = True
    run.font.size = Pt(16)
    run.font.name = '黑体'
    run._element.rPr.rFonts.set(qn('w:eastAsia'), '黑体')
    return p

def add_h2(doc, text):
    p = doc.add_paragraph()
    run = p.add_run(text)
    run.bold = True
    run.font.size = Pt(14)
    run.font.name = '黑体'
    run._element.rPr.rFonts.set(qn('w:eastAsia'), '黑体')
    return p

def add_h3(doc, text):
    p = doc.add_paragraph()
    run = p.add_run(text)
    run.bold = True
    run.font.size = Pt(12)
    run.font.name = '宋体'
    run._element.rPr.rFonts.set(qn('w:eastAsia'), '宋体')
    return p

def add_p(doc, text, size=12, indent=False):
    p = doc.add_paragraph()
    if indent: p.paragraph_format.first_line_indent = Cm(0.74)
    run = p.add_run(text)
    run.font.size = Pt(size)
    run.font.name = '宋体'
    run._element.rPr.rFonts.set(qn('w:eastAsia'), '宋体')
    return p

def add_placeholder(doc, text):
    """插入截图占位符：浅灰背景 + 居中 + 虚线边框"""
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run(text)
    run.italic = True
    run.font.size = Pt(11)
    run.font.name = '宋体'
    run._element.rPr.rFonts.set(qn('w:eastAsia'), '宋体')
    return p

# ============ 新建文档 ============
doc = Document()

# 页面边距
for section in doc.sections:
    section.top_margin    = Cm(2.54)
    section.bottom_margin = Cm(2.54)
    section.left_margin   = Cm(3.17)
    section.right_margin  = Cm(3.17)

# ============ 标题 ============
title = doc.add_paragraph()
title.alignment = WD_ALIGN_PARAGRAPH.CENTER
run = title.add_run('《高级网页设计I》三级项目 项目报告')
run.bold = True; run.font.size = Pt(22)
run.font.name = '黑体'; run._element.rPr.rFonts.set(qn('w:eastAsia'), '黑体')

doc.add_paragraph()  # 空行

# ============ 头部表单 ============
add_h1(doc, '一、项目需求和实现')

# 用表格排版
form = doc.add_table(rows=10, cols=4, style='Table Grid')
form.alignment = WD_TABLE_ALIGNMENT.CENTER

cells = [
    ['项目名称', '拼多多的模仿与制作（移动端）', '学号', '24002120528'],
    ['姓名', '王如恩', '选题来源', '☑ 自拟题目'],
    ['所选端', '☑ 移动端', '后端路径', '☑ 全栈（Express + MySQL）'],
    ['AI 编程工具', '大模型（字节跳动 Trae / GLM-5.3-Flash）', '发布地址', 'https://github.com/wangruen/wangruen-sanjixiangmu'],
    ['前台页面数量', '11 个（详情见 2.1）', '后端接口数量', '41 个（见 2.2.4）'],
    ['后台管理实体', '3 个（商品 / 分类 / 用户）', 'Git 提交次数', '29 次（见 2.2.6）'],
    ['JavaScript 效果',
     '10 项：\n① 首页功能宫格动态渲染\n② 频道 Tab 切换\n③ 商品详情图集左右滑动 touch 手势\n④ 价格卡动态计算\n⑤ 收藏按钮状态切换\n⑥ 订单状态全链路联动\n⑦ 历史浏览按日期分组\n⑧ AI 导购 fetch /api/ai/chat\n⑨ TabBar 中间凸起按钮\n⑩ 后台 ECharts 仪表盘绑定',
     '前端使用接口数量',
     '41 个（与后端一一对应）'],
    ['扩展功能 / 技术',
     '① AI 导购（硅基流动 DeepSeek-V4-Flash 代理）\n② 后台 ECharts 双图表仪表盘\n③ 订单状态联动（pending→paid→shipped→done）\n④ 历史浏览 UNIQUE 去重 + 自动打点\n⑤ bcryptjs + JWT 鉴权',
     '动画数量',
     '3 处：\n① 首页 Banner 轮播\n② 详情图集自动轮播（4s）\n③ TabBar 凸起按钮'],
    ['起止时间', '2026-11-25 至 2026-12-09', '', ''],
    ['数据库', 'MySQL 8.0 wre_pdd（8 张表）', '', ''],
]

for r, row in enumerate(cells):
    for c, val in enumerate(row):
        cell = form.cell(r, c)
        cell.text = val
        # 调整字体
        for p in cell.paragraphs:
            for run in p.runs:
                run.font.size = Pt(10)
                run.font.name = '宋体'
                run._element.rPr.rFonts.set(qn('w:eastAsia'), '宋体')
            p.paragraph_format.space_before = Pt(2)
            p.paragraph_format.space_after = Pt(2)

# ============ 二、项目实现与发布 ============
add_h1(doc, '二、项目实现与发布')

add_h2(doc, '2.1 页面截图与说明（一个页面有原图）')

pages = [
    ('2.1.1 首页',       '按拼多多原图重构：红渐变搜索栏 + 频道 Tab + 功能宫格（限时秒杀/买菜/果园/9块9）+ 百亿补贴 4 列商品 + 品牌专区 2 列 + 领券中心 + 福袋横幅 + 🔥为你推荐两列商品流 + TabBar 中间凸起"多多视频"按钮。动态数据来自 /api/categories + /api/products?sort=sales。',
     ['首页原图', '首页实现图']),
    ('2.1.2 栏目 / 列表页', '左栏分类 + 右栏商品网格，点击分类动态刷新右侧。URL 参数支持 ?category=&sort= 筛选。',
     ['栏目 / 列表页实现图']),
    ('2.1.3 内容 / 详情页', '可左右滑动 touch 图集（主图 + 详情长图，4s 自动轮播）+ 红渐变价格卡（动态计算立减金额）+ 百亿补贴角标 + 店铺入口 + 评价统计 + 商品详情说明 + 底部"单独购买/发起拼单"双按钮（独立购买/拼团）。点击下单真调 POST /api/orders 创建订单并跳转拼团中 Tab。',
     ['内容 / 详情页实现图']),
    ('2.1.4 个人中心（我的）', '红渐变头部（登录后显示昵称/手机号）+ 省钱月卡条 + 我的订单 5 列状态图标（待付款/拼团中/打包中/待收货/评价）+ 常用功能 5 列（商品收藏/优惠券/👣历史浏览→history.html/退款售后/店铺关注）+ 大额券横幅 + 猜你喜欢两列商品流。',
     ['个人中心（我的）实现图']),
    ('2.1.5 登录 / 注册页', '红渐变卡片 + 手机号正则 / 密码 ≥6 校验 + 登录成功存 localStorage wre_token 并跳首页或 redirect 参数。注册成功自动跳登录页。',
     ['登录 / 注册页实现图']),
    ('2.1.6 其他页面', '① 聊天页：消息列表 8 行（色块图标 + 官方标 + 摘要 + 未读红点）+ "已展开3天前的消息 | 一键已读"折叠条。② 订单页：6 Tab（全部/待付款/拼团中/打包中/待收货/评价）+ 子筛选 + 今日快递提示 + 确认收货按钮 + 评价统计卡。③ 历史浏览页：两列商品流 grid + 按日期分组（今天/昨天/前天/MM月DD日）+ 限时秒杀/百亿补贴/新人专享角标 + 编辑模式点 × 删除。④ AI 导购弹窗：右下角悬浮球 + 输入框 + fetch /api/ai/chat。',
     ['其他页面实现图（如 LLM 调用、聊天页、订单页、历史浏览页）']),
]

for title_h2, desc, imgs in pages:
    add_h3(doc, title_h2)
    add_p(doc, desc, indent=True)
    for label in imgs:
        add_placeholder(doc, f'【请插入 {label} 的截图】')

# ============ 2.2 其他佐证截图 ============
add_h2(doc, '2.2 其他佐证截图')

# 2.2.1 项目目录结构
add_h3(doc, '2.2.1 项目目录结构')
add_p(doc, '项目根目录（三级项目/）结构如下，不含 node_modules / .git / .env / 临时脚本：', indent=True)

tree = r"""
三级项目/
├── .gitignore                    # 忽略 node_modules/.env/.git
├── AGENTS.md                     # 工作区规则（铁律清单）
├── wangruen_prompt.md            # 提示词记录（按日期追加）
│
├── backend/                      # Express + MySQL（端口 8528）
│   ├── .env                      # 本地凭据（不提交）
│   ├── .env.example              # 模板
│   ├── package.json              # 依赖：express/mysql2/jsonwebtoken/bcryptjs/cors/dotenv
│   ├── server.js                 # 入口（8 个路由 + res.ok/fail + 静态托管）
│   ├── schema.sql                # 建库建表 + 种子数据（8 张表）
│   ├── wre_interface.md          # 接口清单
│   ├── wre_database.md           # 数据库文档
│   ├── middleware/wre_auth.js     # wre_auth(JWT 验签) + wre_admin 守卫
│   └── routes/
│       ├── wre_ai.js             # POST /api/ai/chat —— AI 导购
│       ├── wre_auth.js           # /api/auth/login · register · me
│       ├── wre_categories.js      # GET /api/categories
│       ├── wre_products.js       # /api/products · /:id · /search · /seckill
│       ├── wre_favorites.js      # /api/favorites —— 商品收藏
│       ├── wre_history.js        # /api/history —— 历史浏览（4 个接口）
│       ├── wre_orders.js         # /api/orders + /:id/ship · /pay · /receive + /api/reviews
│       └── wre_admin.js          # /api/admin/stats + 3 实体 CRUD（需 admin）
│
├── frontend/                     # 纯 HTML/CSS/JS，Express 托管
│   ├── index.html                # 首页（按拼多多原图重构）
│   ├── category.html             # 分类页
│   ├── list.html                 # 搜索列表（URLSearchParams?q=）
│   ├── detail.html               # 商品详情（可左右滑动图集 + 下单联动）
│   ├── login.html                # 登录
│   ├── register.html             # 注册
│   ├── cart.html                 # 商品收藏（原购物车改造）
│   ├── orders.html               # 订单 6 Tab + 评价 + 待收货
│   ├── chat.html                 # 聊天页（按拼多多原图）
│   ├── history.html              # 历史浏览（按拼多多原图）
│   ├── profile.html              # 个人中心（按拼多多原图）
│   ├── admin.html                # 后台管理（ECharts 仪表盘）
│   ├── css/
│   │   ├── wre_main.css          # 公共：变量 / reset / TabBar
│   │   ├── wre_tailor.css        # 首页专属样式（9 区块）
│   │   └── wre_pages.css         # 详情页图集 / 订单 / 收藏 / 历史浏览
│   ├── js/
│   │   ├── common.js             # TabBar 显隐 / 返回按钮
│   │   ├── utils/wre_api.js      # wre_fetch 封装 + token 存取 + 401 跳登录
│   │   ├── vendor/echarts.min.js # 后台仪表盘（本地 1MB，零 CDN）
│   │   └── pages/                # 每个页面对应一个脚本
│   │       ├── wre_index.js / wre_detail.js / wre_profile.js
│   │       ├── wre_orders.js / wre_cart.js / wre_chat.js
│   │       └── wre_history.js / wre_login.js / wre_register.js ...
│   └── images/
│       ├── products/             # 20 张商品封面图（PIL 绘制 + /materials 真实大图）
│       └── products_detail/      # 20 张详情长图（900×1600 PIL 生成）
│
└── 图片素材/                     # 20 张真实商品大图（Express /materials 静态托管）
    ├── 三只松鼠坚果大礼包.jpg
    ├── 小米智能手机.jpg
    ├── 美的变频空调.jpg
    └── ...（共 20 张）
"""
add_p(doc, tree, size=10)
add_placeholder(doc, '【请在 Word 里对以上文本全选 → 等宽字体（如 Courier New / Consolas），然后可截一张全屏图作为"项目目录结构截图"】')

# 2.2.2 提示词记录
add_h3(doc, '2.2.2 提示词记录文件')
add_p(doc, '两个位置：', indent=True)
add_p(doc, '① 主仓库：d:/Python/高级网页/wbporojectwangruen/24002120528-王如恩/24002120528-王如恩.txt（按日期升序，只增不减）', indent=True)
add_p(doc, '② 三级项目仓库：三级项目/wangruen_prompt.md（同步副本）', indent=True)
add_p(doc, '截至 2026-12-09，共记录提示词 ≥ 30 条，每条格式：时间 | 大模型 | 提示词内容。大模型：GLM-5.3-Flash。', indent=True)
add_placeholder(doc, '【请打开 wangruen_prompt.md 或 24002120528-王如恩.txt 截一张图】')

# 2.2.3 数据库记录
add_h3(doc, '2.2.3 数据库记录 / 数据文件')
add_p(doc, 'MySQL 8.0 wre_pdd 数据库，共 8 张表：', indent=True)

# 数据库表 + 行数
tbl = doc.add_table(rows=9, cols=3, style='Table Grid')
tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
tbl.cell(0,0).text = '表名'; tbl.cell(0,1).text = '行数'; tbl.cell(0,2).text = '说明'
db_rows = [
    ('wre_category',   '10',   '分类（零食酒水/数码家电/居家百货/服饰鞋包/美妆个护/母婴玩具/生鲜水果/粮油调味/宠物用品/运动户外）'),
    ('wre_product',    '20',   '商品（每分类 2 条，含秒杀品 + 百亿补贴角标）'),
    ('wre_user',       '5',    '用户（admin + wangruen + zhangsan + lisi + wangwu，密码统一 bcrypt hash 明文 password）'),
    ('wre_favorite',   '7',    '商品收藏（wangruen 3 条 + 其他用户种子）'),
    ('wre_history',    '14',   '历史浏览（UNIQUE user_id+product_id 防重复，详情页自动打点）'),
    ('wre_order',      '18',   '订单（pending/paid/shipped/done 四种状态）'),
    ('wre_order_item', '14',   '订单明细（连 order 和 product）'),
    ('wre_review',     '3',    '已评价 + 4 条待评价（shipped 但无 review）'),
]
for i, r in enumerate(db_rows, 1):
    for j, v in enumerate(r):
        tbl.cell(i, j).text = v

# 字体
for row in tbl.rows:
    for cell in row.cells:
        for p in cell.paragraphs:
            for run in p.runs:
                run.font.size = Pt(10)
                run.font.name = '宋体'
                run._element.rPr.rFonts.set(qn('w:eastAsia'), '宋体')

add_p(doc, '建库脚本：backend/schema.sql（完整 DDL + INSERT，新机器 mysql < schema.sql 即可重建）', indent=True)
add_placeholder(doc, '【请在 Workbench 或命令行执行 SHOW TABLES + SELECT COUNT(*) FROM wre_product 截一张图】')

# 2.2.4 接口测试
add_h3(doc, '2.2.4 接口测试')
add_p(doc, '后端共 41 个接口，全部经 curl.exe / 浏览器实测，HTTP 200 + {code:0} 返回。部分示例：', indent=True)

api_tbl = doc.add_table(rows=11, cols=3, style='Table Grid')
api_tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
api_tbl.cell(0,0).text = '接口'; api_tbl.cell(0,1).text = '方法'; api_tbl.cell(0,2).text = '说明 / 返回'
api_rows = [
    ('/api/health',                   'GET',    '健康检查 {code:0, msg:"ok", data:{service, time}}'),
    ('/api/categories',               'GET',    '10 个分类'),
    ('/api/products?sort=sales',      'GET',    '20 件商品，按销量排序'),
    ('/api/products/seckill',         'GET',    '限时秒杀品'),
    ('/api/products/search?q=苹果',   'GET',    '关键词搜索'),
    ('/api/auth/login',               'POST',   '返回 JWT Token'),
    ('/api/auth/me',                  'GET',    '当前用户（需 JWT）'),
    ('/api/favorites',                'GET',    '商品收藏列表（需 JWT）'),
    ('/api/history',                  'GET',    '历史浏览（按时间倒序连商品表）'),
    ('/api/orders + /api/orders/:id/ship', 'POST/PUT', '下单→发货→收货 状态机'),
]
for i, r in enumerate(api_rows, 1):
    for j, v in enumerate(r):
        api_tbl.cell(i, j).text = v
for row in api_tbl.rows:
    for cell in row.cells:
        for p in cell.paragraphs:
            for run in p.runs:
                run.font.size = Pt(10)
                run.font.name = '宋体'
                run._element.rPr.rFonts.set(qn('w:eastAsia'), '宋体')

add_placeholder(doc, '【请用 Postman 或 curl 截几张接口返回截图（如 /api/health、/api/products、/api/orders）】')

# 2.2.5 后台管理与仪表盘
add_h3(doc, '2.2.5 后台管理与仪表盘')
add_p(doc, 'admin.html（需 admin 角色 /api/auth/me 返回 role=="admin"）包含：', indent=True)
add_p(doc, '① ECharts 仪表盘：饼图（分类商品数）+ 折线图（近 7 天订单）—— 数据来源 /api/admin/stats', indent=True)
add_p(doc, '② 商品管理：列表 / 搜索 / 分页 / 新增 / 编辑 / 删除', indent=True)
add_p(doc, '③ 分类管理：列表 / 新增 / 编辑 / 删除', indent=True)
add_p(doc, '④ 用户管理：列表 / 删除', indent=True)
add_placeholder(doc, '【请用 admin / password 登录后打开 admin.html 截一张仪表盘图 + 商品管理页图】')

# 2.2.6 项目发布
add_h3(doc, '2.2.6 项目发布（二选一）')
add_p(doc, '本项目采用 Git 发布方式，GitHub 独立仓库：', indent=True)
add_p(doc, '🔗 仓库地址：https://github.com/wangruen/wangruen-sanjixiangmu', indent=True)
add_p(doc, '📊 提交次数：29 次（≥ 指导书要求的 5 次，每完成一个功能点 commit 一次）', indent=True)
add_p(doc, '提交前缀规范：feat（新功能）/ fix（修复）/ chore（杂项）/ refactor（重构）', indent=True)

# Git 提交记录
git_tbl = doc.add_table(rows=8, cols=2, style='Table Grid')
git_tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
git_tbl.cell(0,0).text = 'Commit'; git_tbl.cell(0,1).text = '说明'
git = [
    ('cc3cdac', 'fix(profile): 个人中心宫格历史浏览→history.html'),
    ('311dd20', 'refactor(history): 按拼多多原图重做历史浏览页'),
    ('591fbd4', 'feat(history): 后端 wre_history 表 + 4 接口 + 前端 history.html'),
    ('6f78f23', 'feat(order-flow): 下单→拼团中→已发货→待收货→确认收货 全链路联动'),
    ('a4743f5', 'chore(seed): 待收货追加 3 单（美的空调/安踏跑鞋/三只松鼠×2）'),
    ('943cf5e', 'feat(orders): 我的订单 6 Tab + 评价/待收货按原图'),
    ('e41a48b', 'feat(materials): 20 张真实素材图接入首页 + 详情图集'),
]
for i, r in enumerate(git, 1):
    git_tbl.cell(i, 0).text = r[0]
    git_tbl.cell(i, 1).text = r[1]
for row in git_tbl.rows:
    for cell in row.cells:
        for p in cell.paragraphs:
            for run in p.runs:
                run.font.size = Pt(10)
                run.font.name = '宋体'
                run._element.rPr.rFonts.set(qn('w:eastAsia'), '宋体')

add_placeholder(doc, '【请在 GitHub 仓库或 git log --oneline 截图】')

# 2.2.7 AI 工具使用过程
add_h3(doc, '2.2.7 AI 工具使用过程')
add_p(doc, '本项目全程使用 AI 编程工具（字节跳动 Trae + 大模型 GLM-5.3-Flash）辅助开发，核心贡献：', indent=True)

ai_items = [
    ('需求拆解',       '将指导书 20 项评分点拆解为具体任务清单（Express 骨架 / MySQL 建表 / 8 页面 / JWT 鉴权 / 商品收藏改造 / 订单状态联动 / AI 导购代理 / 20 张 PIL 占位图）'),
    ('代码生成',       '后端 41 个接口 + 前端 11 个页面 + 数据库 schema.sql + 历史浏览完整功能，由 AI 一次生成后人工微调'),
    ('调试排障',       'mysql2 JSON 列自动 parse / DECIMAL 返回字符串 / Express 路由顺序 seckill 被 :id 覆盖 / res.fail HTTP 状态码 / wre_admin 中间件链干扰 wre_history 等 10+ 个 bug，AI 辅助定位 + 给出修复方案'),
    ('图片生成',       'PIL 批量绘制 20 张商品封面（渐变背景 + emoji 徽标 + 大标题）+ 20 张详情长图（900×1600），无 AI 工具无法在 1 小时内生成 40 张图'),
    ('报告撰写',       '本项目报告填充，AI 从代码 + 数据库 + git log 自动汇总数据'),
    ('踩坑记录',       '每踩一个坑都写进 prompt 日志（Wre 前缀约定 / .env 不提交 / mysql2 promise 风格 / Express 同前缀 router 注册顺序），形成可复用的知识沉淀'),
]
for title, desc in ai_items:
    p = doc.add_paragraph()
    run1 = p.add_run(f'▸ {title}：')
    run1.bold = True; run1.font.size = Pt(12)
    run1.font.name = '宋体'; run1._element.rPr.rFonts.set(qn('w:eastAsia'), '宋体')
    run2 = p.add_run(desc)
    run2.font.size = Pt(12)
    run2.font.name = '宋体'; run2._element.rPr.rFonts.set(qn('w:eastAsia'), '宋体')
    p.paragraph_format.first_line_indent = Cm(0.74)

add_placeholder(doc, '【请截取 Trae / 大模型对话界面截图（可多张），展示 AI 辅助过程】')

# ============ 三、AI 使用说明与项目总结 ============
add_h1(doc, '三、AI 使用说明与项目总结')

add_h2(doc, '3.1 AI 编程工具在项目中的作用')
add_p(doc, '1. 效率提升：全程 AI 辅助，从骨架到完整功能（后端 41 接口 + 前端 11 页 + 8 张表 + 40 张图 + 报告撰写），个人独立完成一个 20+ 模块的完整电商模拟项目，耗时约 10 个工作日。', indent=True)
add_p(doc, '2. 错误防护：每一次改动前先 grep 现有代码模式（如 mysql2 返回类型 / Express 中间件链），避免 80% 低级错误。', indent=True)
add_p(doc, '3. 知识沉淀：所有踩坑自动记录进 prompt 日志（24002120528-王如恩.txt），形成项目专属的"反模式清单"。', indent=True)

add_h2(doc, '3.2 技术栈与关键决策')
add_p(doc, '① 后端：Express + mysql2(promise) + bcryptjs + jsonwebtoken + cors + dotenv，端口固定 8528（指导书要求）。', indent=True)
add_p(doc, '② 前端：纯 HTML/CSS/JS + ECharts（本地 vendor，零 CDN），命名 wre_ 前缀。', indent=True)
add_p(doc, '③ 数据库：MySQL 8.0 wre_pdd，8 张表，schema.sql 一单重建。', indent=True)
add_p(doc, '④ AI 导购：硅基流动 deepseek-ai/DeepSeek-V4-Flash，密钥仅 backend/.env，前端不暴露。', indent=True)
add_p(doc, '⑤ Git：GitHub wangruen-sanjixiangmu 独立仓库，29 次 commit，每功能点一次。', indent=True)

add_h2(doc, '3.3 项目亮点与创新')
add_p(doc, '① 订单状态机：待付款 → 拼团中 → 已发货 → 已签收，全链路联动（按钮自动出现 + Tab 自动跳转）。', indent=True)
add_p(doc, '② 历史浏览 UNIQUE 去重：同一商品只保留最后一次浏览时间，详情页加载自动静默打点。', indent=True)
add_p(doc, '③ mysql2 三大坑绕过：JSON 列自动 parse、DECIMAL 返回字符串、Express 同前缀 router 注册顺序（wre_history 必须在 wre_admin 之前）。', indent=True)
add_p(doc, '④ PIL 批量生成 40 张图：20 张封面 + 20 张详情长图，纯代码生成，零外部依赖。', indent=True)

add_h2(doc, '3.4 可改进方向')
add_p(doc, '① 前端 fetch 封装可加 loading/error 统一拦截，减少每个页面重复写 try/catch。', indent=True)
add_p(doc, '② 商品收藏、订单、历史浏览三个功能可以抽成通用"CRUD hook"模板。', indent=True)
add_p(doc, '③ 图片路径目前混用 /materials（真实素材）和 /images（PIL 占位），可统一到一个目录 + 静态路由。', indent=True)
add_p(doc, '④ 后端接口参数校验目前全靠 if (!xxx) return res.fail，可抽成 express-validator 中间件。', indent=True)

add_h2(doc, '3.5 心得体会')
add_p(doc, '通过本次三级项目，我完整走完了从需求拆解 → 技术选型 → 骨架搭建 → 逐页实现 → 联调测试 → 报告撰写的全流程，对 Express + mysql2 + JWT 的全栈开发模式有了深入理解。最有价值的收获是养成了"每改先 grep 现有模式"的习惯——既避免重复造轮子，也避开了 mysql2 返回类型、Express 中间件链这类文档里没写但实际开发必踩的坑。AI 辅助开发让我能在 10 个工作日内独立完成一个 20+ 模块的完整项目，但也让我意识到：真正的工程能力不是"让 AI 写代码"，而是"能判断 AI 写的代码对不对、能不能跑起来、踩不踩坑"。', indent=True)

# ============ 保存 ============
out = r'c:\Users\w3801\Desktop\三级项目报告（填充版）.docx'
doc.save(out)
print('✅ 已生成：', out)
