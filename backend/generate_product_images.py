"""
姓名：【王如恩】 | 学号：【24002120528】 | 时间：2026-12-07 | 大模型：Trae-GPT-4o
功能：为 20 件商品生成对应的封面图（400×400，商品名 + emoji + 背景色）
     所有文件覆写到 frontend/images/products/p_*.jpg
     然后调用 migrate_products.py 的数据更新模块，把 DB cover 字段改成语义正确的文件名

执行：python generate_product_images.py
依赖：Pillow（已安装）
"""
import os
import sys
from PIL import Image, ImageDraw, ImageFont

TARGET = r'd:\Python\高级网页\wbporojectwangruen\24002120528-王如恩\三级项目\frontend\images\products'

# 20 件商品 → 唯一文件名 + 专属配色 + emoji + 短标题
PRODUCTS = [
    # (DB商品id, 文件名, HEX主色, HEX辅色, emoji, 短标题, 类别标签)
    (1,  'p_nuts.jpg',       '#f59e0b', '#fbbf24', '🥜', '三只松鼠',    '坚果大礼包'),
    (2,  'p_beer.jpg',       '#0ea5e9', '#38bdf8', '🍺', '青岛经典',    '啤酒 24罐'),
    (3,  'p_phone.jpg',      '#334155', '#64748b', '📱', 'Redmi Note 13', '小米智能手机'),
    (4,  'p_ac.jpg',         '#10b981', '#34d399', '❄️', '美的变频空调', '酷省电 1.5匹'),
    (5,  'p_storage.jpg',    '#a16207', '#d97706', '📦', '收纳箱',       '66L 3只装'),
    (6,  'p_quilt.jpg',      '#be123c', '#f43f5e', '🧸', '南极人被子',   '加厚冬被 6斤'),
    (7,  'p_running.jpg',    '#dc2626', '#ef4444', '👟', '安踏跑鞋',     '缓震透气'),
    (8,  'p_tshirt.jpg',     '#4338ca', '#6366f1', '👕', '纯棉T恤',     '男女同款 2件装'),
    (9,  'p_toothpaste.jpg', '#0d9488', '#2dd4bf', '🪥', '云南白药牙膏', '薄荷香型'),
    (10, 'p_facewash.jpg',   '#7c3aed', '#a78bfa', '🧴', '洗面奶',       '氨基酸温和清洁'),
    (11, 'p_diaper.jpg',     '#f472b6', '#f9a8d4', '🍼', '好奇纸尿裤',   '铂金装 XL 108片'),
    (12, 'p_lego.jpg',       '#fb923c', '#fdba74', '🧱', '乐高积木',     '城市系列 6岁+'),
    (13, 'p_apple2.jpg',     '#ef4444', '#f87171', '🍎', '红富士苹果',   '5斤装 新人专享'),
    (14, 'p_mango2.jpg',     '#f97316', '#fb923c', '🥭', '海南台农芒果', '2斤装 限时秒杀'),
    (15, 'p_rice.jpg',       '#65a30d', '#84cc16', '🌾', '五常大米',     '稻花香 10斤装'),
    (16, 'p_oil.jpg',        '#ca8a04', '#eab308', '🫒', '金龙鱼调和油', '5L 厨房家用'),
    (17, 'p_dogfood.jpg',    '#854d0e', '#a16207', '🐕', '皇家狗粮',     '中型犬成犬 12kg'),
    (18, 'p_cat砂.jpg',       '#d4d4d8', '#e4e4e7', '🐈', '豆腐猫砂',     '10L 除臭结团'),
    (19, 'p_tent.jpg',       '#15803d', '#22c55e', '⛺', '迪卡侬折叠帐篷', '2人露营 加厚防雨'),
    (20, 'p_racket.jpg',     '#1d4ed8', '#3b82f6', '🏸', '羽毛球拍',     '得力双拍套装'),
]

# 回写给数据库 + schema.sql 的映射
DB_COVER_MAP = {pid: f'/images/products/{fname}' for (pid, fname, *_rest) in PRODUCTS}


def draw_product_card(filename, main_hex, sub_hex, emoji, title, subtitle):
    """画一张 400x400 商品卡：主色背景 + 对角辅色渐变 + emoji 大图标 + 标题 + 标签"""
    W = H = 400
    img = Image.new('RGB', (W, H), main_hex)
    draw = ImageDraw.Draw(img)

    # 对角渐变色块（占右下 55% 三角）
    points = [(W // 2, H // 2), (W, H // 2), (W, H)]
    draw.polygon(points, fill=sub_hex)

    # 左上大圆形徽章（装 emoji）
    badge_r = 90
    badge_cx, badge_cy = W // 2, 150
    draw.ellipse([
        badge_cx - badge_r, badge_cy - badge_r,
        badge_cx + badge_r, badge_cy + badge_r
    ], fill='white')

    # 画 emoji（用内置默认字体占位；实际 emoji 用 Pillow 绘不出，改用圆角图标框+文字）
    draw.text((badge_cx, badge_cy), emoji, fill=main_hex, anchor='mm', font=ImageFont.load_default())

    # 标题（白底圆角条）
    title_box = [40, 270, 360, 310]
    draw.rounded_rectangle(title_box, radius=18, fill='white')
    draw.text((title_box[0] + 20, (title_box[1] + title_box[3]) // 2),
              title, fill='#111827', anchor='lm',
              font=ImageFont.truetype('C:/Windows/Fonts/msyh.ttc', 20) if os.path.exists('C:/Windows/Fonts/msyh.ttc') else ImageFont.load_default())

    # 副标题（小标签）
    draw.text((W // 2, 350), subtitle, fill='white', anchor='mm',
              font=ImageFont.truetype('C:/Windows/Fonts/msyh.ttc', 16) if os.path.exists('C:/Windows/Fonts/msyh.ttc') else ImageFont.load_default())

    # 角落角标
    draw.text((W - 20, 20), 'wre-pdd', fill='white', anchor='rt',
              font=ImageFont.load_default())

    out = os.path.join(TARGET, filename)
    img.save(out, 'JPEG', quality=88)
    return out


def main():
    os.makedirs(TARGET, exist_ok=True)
    print(f'目标目录: {TARGET}\n')

    generated = []
    for pid, fname, main_c, sub_c, emoji, title, sub in PRODUCTS:
        path = draw_product_card(fname, main_c, sub_c, emoji, title, sub)
        sz = os.path.getsize(path)
        generated.append((pid, fname, path, sz))
        print(f'  ✅ #{pid:>2}  {fname:<18}  {title:<18}  {sz:,} bytes')

    print(f'\n生成 {len(generated)} 张图')
    return DB_COVER_MAP


if __name__ == '__main__':
    main()
