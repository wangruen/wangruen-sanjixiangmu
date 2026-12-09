"""
姓名：王如恩 | 学号：24002120528 | 时间：2026-12-09 | 大模型：GLM-5.3-Flash
功能：为 wre_product 20 件商品各生成一张"商品详情长图"，风格与拼多多原图一致
输出：frontend/images/products_detail/pd_*.jpg  （900x1600，JPEG 85%质量）
"""
from PIL import Image, ImageDraw, ImageFont
import os, sys

# ---------- 字体 ----------
FONT_CANDIDATES = [
    r"C:\Windows\Fonts\msyh.ttc",   # 微软雅黑
    r"C:\Windows\Fonts\msyhbd.ttc", # 微软雅黑粗体
    r"C:\Windows\Fonts\simhei.ttf",
    r"C:\Windows\Fonts\simfang.ttf",
]
def get_font(size, bold=False):
    for p in FONT_CANDIDATES:
        if os.path.exists(p):
            try:
                return ImageFont.truetype(p, size)
            except:
                continue
    return ImageFont.load_default()

# ---------- 输出目录 ----------
OUT = os.path.join(os.path.dirname(__file__), "..", "frontend", "images", "products_detail")
os.makedirs(OUT, exist_ok=True)

# ---------- 商品数据（按 DB id 顺序）----------
PRODUCTS = [
    (1,  'pd_sanzhisongshu',  '#8a5a2b', '三只松鼠坚果大礼包',    '每日坚果7种混合装 · 1500g家庭分享装',      '低油烘烤 · 自然风味'),
    (2,  'pd_qingdao',        '#3e72b8', '青岛经典啤酒 500ml*24罐', '青岛经典系列 · 新老包装随机发货',         '清爽麦香 · 品质保证'),
    (3,  'pd_redmi',          '#2c2c2c', '小米Redmi Note 13',       '骁龙6s gen2 · 6.79英寸 · 5000万像素',      '高刷屏 · 强续航'),
    (4,  'pd_medi_aircon',    '#3cb54a', '美的变频空调 1.5匹 一级能效', '一级能效 · 酷省电 · 30秒制冷',          '静音舒适 · 品质家'),
    (5,  'pd_storage',        '#a0826d', '收纳箱 66L 3只装',        '加厚PP材质 · 可堆叠 · 带盖防尘',          '大容量 · 家庭收纳首选'),
    (6,  'pd_quilt',          '#d45b66', '南极人加厚被子 6斤',      '加厚冬被 · 15-25℃环境 · 柔软保暖',        '一被过冬 · 温暖舒适'),
    (7,  'pd anta_run',       '#d62d20', '安踏运动跑鞋',            '缓震科技 · 透气网面 · 男女同款',           '专业跑鞋 · 舒适缓震'),
    (8,  'pd_uniqlo_tshirt',  '#3d4c6d', '优衣库纯棉T恤 2件装',     '100%新疆棉 · 圆领短袖 · 男女同款',         '基础百搭 · 舒适透气'),
    (9,  'pd_yunnan_yao',     '#1fa67a', '云南白药牙膏 180g*3支',  '双效抗敏 · 薄荷香型 · 家庭装',             '护龈固齿 · 温和护口腔'),
    (10, 'pd_watsons_facial', '#a874d8', '屈臣氏氨基酸洗面奶',      '温和清洁 · 氨基酸配方 · 敏感肌可用',       '深层洁净 · 温和不紧绷'),
    (11, 'pd_huggies',        '#f07094', '好奇纸尿裤铂金装 XL',     '透气不闷 · 铂金装 · 婴儿尿不湿',           '干爽透气 · 呵护宝宝'),
    (12, 'pd_lego',           '#ff6b35', '乐高城市系列积木 入门',   '适合6岁+ · 益智拼装 · 入门级',             '开发智力 · 品质积木'),
    (13, 'pd_apple2',         '#e02e24', '红富士苹果 5斤 新人专享', '山东烟台红富士 · 脆甜多汁 · 新人价',       '时令鲜果 · 产地直发'),
    (14, 'pd_mango2',         '#ff8a3c', '海南台农芒果 2斤 秒杀',   '海南台农芒果 · 限1000份 · 秒杀价',         '甜蜜爆汁 · 限时特惠'),
    (15, 'pd_ric',            '#7b9e4a', '五常大米 10斤 稻花香',    '黑龙江五常 · 真空包装 · 稻花香',           '贡米品质 · 香糯可口'),
    (16, 'pd_oil',            '#c49a2d', '金龙鱼调和油 5L',         '5L大桶装 · 适合家庭厨房',                  '非转基因 · 营养均衡'),
    (17, 'pd_dogfood',        '#9e5a2c', '皇家狗粮 中型犬成犬粮 12kg', '皇家中型犬成犬粮 · 12kg装',             '营养均衡 · 专业配方'),
    (18, 'pd_catlit',         '#c0a480', '豆腐猫砂 10L',            '豆腐猫砂 · 除臭结团 · 可冲厕所',           '安全天然 · 结团迅速'),
    (19, 'pd_tent',           '#4b8c5e', '迪卡侬折叠帐篷 2人款',    '加厚防雨 · 3分钟搭建 · 露营帐篷',          '户外必备 · 便携收纳'),
    (20, 'pd_racket',         '#2b4e86', '得力羽毛球拍双拍套装',    '铝合金杆 · 送3只羽毛球 · 初学训练',        '初学首选 · 耐用坚韧'),
]

def draw_gradient(img, color_top):
    """把整张图做成从 col_top 到白的竖向渐变"""
    w, h = img.size
    dr = ImageDraw.Draw(img)
    top = Image.new('RGB', (1, 1), color_top).convert('RGB')
    for y in range(h):
        t = y / h            # 0=top 1=bottom
        r = int(color_top[0] * (1 - t) + 255 * t)
        g = int(color_top[1] * (1 - t) + 255 * t)
        b = int(color_top[2] * (1 - t) + 255 * t)
        dr.line([(0, y), (w, y)], fill=(r, g, b))

def draw_rounded_rect(dr, box, fill, radius=12):
    """圆角矩形（无描边）"""
    dr.rounded_rectangle(box, radius=radius, fill=fill)

def build_detail(cid, fname, hex_color, main_title, sub_title, tagline):
    """生成一张 900x1600 商品详情长图"""
    W, H = 900, 1600
    base = Image.new('RGB', (W, H), '#ffffff')
    draw_gradient(base, tuple(int(hex_color[i:i+2], 16) for i in (1,3,5)))
    dr = ImageDraw.Draw(base)

    # ---------- 1. 顶部主图占位块 ----------
    draw_rounded_rect(dr, (60, 100, 840, 700), '#ffffff', 20)
    # 中心画商品 emoji / 色块
    emoji_big = None
    EMOJI_MAP = {
        1:'🥜', 2:'🍺', 3:'📱', 4:'❄', 5:'📦', 6:'🛏', 7:'👟', 8:'👕',
        9:'🦷', 10:'🧴', 11:'👶', 12:'🧱', 13:'🍎', 14:'🥭', 15:'🍚',
        16:'🫗', 17:'🐶', 18:'🐱', 19:'⛺', 20:'🏸',
    }
    emoji = EMOJI_MAP.get(cid, '📦')
    fnt_big = get_font(220, bold=True)
    # 居中画 emoji（用临时 textbox 测宽高）
    bbox = dr.textbbox((0,0), emoji, font=fnt_big)
    tw, th = bbox[2]-bbox[0], bbox[3]-bbox[1]
    cx, cy = W//2, (100+700)//2
    dr.text((cx - tw//2, cy - th//2 - 20), emoji, fill=hex_color, font=fnt_big)

    # ---------- 2. 主标题 ----------
    fnt_title = get_font(64, bold=True)
    tw = dr.textlength(main_title, font=fnt_title)
    dr.text(((W - tw)//2, 740), main_title, fill='#222', font=fnt_title)

    # 副标题
    fnt_sub = get_font(32)
    tw = dr.textlength(sub_title, font=fnt_sub)
    dr.text(((W - tw)//2, 820), sub_title, fill='#666', font=fnt_sub)

    # tagline（左右虚线包围）
    fnt_tag = get_font(30)
    tag_y = 890
    dr.text((60, tag_y + 6), '—', fill='#bbb', font=fnt_tag)
    tw_tag = dr.textlength(tagline, font=fnt_tag)
    dr.text(((W - tw_tag)//2, tag_y), tagline, fill=hex_color, font=fnt_tag)
    dr.text((W - 60 - 20, tag_y + 6), '—', fill='#bbb', font=fnt_tag)

    # ---------- 3. 特点图标横排 ----------
    features = ['正品保障', '极速发货', '7天无理由', '破损包赔']
    fy = 970
    fnt_feat = get_font(26)
    per_w = W // len(features)
    for i, f in enumerate(features):
        cx_f = i * per_w + per_w // 2
        # 圆底
        dr.ellipse([cx_f - 28, fy, cx_f + 28, fy + 56], fill=hex_color)
        dr.text((cx_f - 10, fy + 14), '✓', fill='#fff', font=fnt_feat)
        # 文字
        tw = dr.textlength(f, font=get_font(24))
        dr.text((cx_f - tw//2, fy + 70), f, fill='#444', font=get_font(24))

    # ---------- 4. "产品信息" 分隔条 ----------
    sec_y = 1100
    fnt_sec = get_font(44, bold=True)
    tw = dr.textlength('产品信息', font=fnt_sec)
    dr.text(((W - tw)//2, sec_y), '产品信息', fill='#222', font=fnt_sec)
    # 英文小字
    fnt_en = get_font(22)
    tw_e = dr.textlength('information', font=fnt_en)
    dr.text(((W - tw_e)//2, sec_y + 55), 'information', fill='#bbb', font=fnt_en)
    # 横向装饰线
    dr.line([(120, sec_y + 85), (420, sec_y + 85)], fill=hex_color, width=2)
    dr.line([(480, sec_y + 85), (780, sec_y + 85)], fill=hex_color, width=2)
    # 菱形装饰
    r = 8
    cx_m = W // 2
    points = [(cx_m, sec_y + 85 - r), (cx_m + r, sec_y + 85), (cx_m, sec_y + 85 + r), (cx_m - r, sec_y + 85)]
    dr.polygon(points, fill=hex_color)

    # ---------- 5. 规格参数表格 ----------
    table_y = sec_y + 120
    rows = [
        ('商品名称', main_title),
        ('品牌', '品质国货 · 官方授权'),
        ('产地', '中国大陆'),
        ('规格', '标准规格'),
        ('保质期', '见包装'),
        ('贮存', '常温保存 · 避免阳光直射'),
    ]
    row_h = 52
    fnt_k = get_font(26)
    fnt_v = get_font(26)
    for i, (k, v) in enumerate(rows):
        ry = table_y + i * row_h
        bg = '#f8f8f8' if i % 2 else '#ffffff'
        draw_rounded_rect(dr, (60, ry, 840, ry + row_h - 4), bg, 6)
        dr.text((80, ry + 12), k, fill='#999', font=fnt_k)
        # v 可能太长，截断
        v_show = v if dr.textlength(v, font=fnt_v) < 500 else v[:18] + '…'
        dr.text((250, ry + 12), v_show, fill='#333', font=fnt_v)

    # ---------- 6. 底部提示 ----------
    foot_y = table_y + len(rows) * row_h + 30
    fnt_foot = get_font(22)
    foot_text = '※ 图片仅供参考，请以实物为准'
    tw = dr.textlength(foot_text, font=fnt_foot)
    dr.text(((W - tw)//2, foot_y), foot_text, fill='#bbb', font=fnt_foot)

    # 保存
    out_path = os.path.join(OUT, fname + '.jpg')
    base.save(out_path, 'JPEG', quality=85)
    return out_path

# ---------- 主循环 ----------
for cid, fname, hex_c, mt, st, tl in PRODUCTS:
    p = build_detail(cid, fname, hex_c, mt, st, tl)
    print(f'[OK] {os.path.basename(p)}')

print(f'\n共生成 {len(PRODUCTS)} 张详情长图 → {OUT}')
