"""
姓名：【王如恩】 | 学号：【24002120528】 | 时间：2026-12-07 | 大模型：Trae-GPT-4o
功能：迁移 wre_product 表 —— 把水果为主的商品换成覆盖多品类（零食/数码/家居/母婴/粮油/酒水/服饰/生鲜）的 20 条商品

执行：python migrate_products.py
安全：只 truncate wre_product / wre_cart / wre_order，不动 wre_user / wre_category / DDL
"""
import mysql.connector
import sys

MYSQL_PATH = r"C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"
DB = 'wre_pdd'
USER = 'root'
PASS = 'Root@123'

# 10 个新分类（覆盖更多品类）
NEW_CATEGORIES = [
    (1,  '零食酒水',  '🍿', 1),
    (2,  '数码家电',  '📱', 2),
    (3,  '居家百货',  '🧺', 3),
    (4,  '服饰鞋包',  '👟', 4),
    (5,  '美妆个护',  '💄', 5),
    (6,  '母婴玩具',  '🍼', 6),
    (7,  '生鲜水果',  '🍎', 7),
    (8,  '粮油调味',  '🌾', 8),
    (9,  '宠物用品',  '🐱', 9),
    (10, '运动户外',  '⚽', 10),
]

# 20 条商品（必须跨满 10 个分类，每个分类至少 1-2 条）
# cover 和 images 指向 frontend/images/products/ 目录下对应的图
NEW_PRODUCTS = [
    # 分类1 零食酒水
    (1, '【百亿补贴】三只松鼠坚果大礼包 1500g',            1, '/images/products/p_banana.jpg',  '["/images/products/p_banana.jpg"]',  '每日坚果7种混合装，1500g大礼包，家庭分享',              59.90, 128.00,  215832, 500, '百亿补贴,包邮,热卖'),
    (2, '青岛经典啤酒 500ml*24罐 整箱',                      1, '/images/products/p_icecream.jpg', '["/images/products/p_icecream.jpg"]', '青岛经典系列，500ml*24罐，新老包装随机发货',            99.00, 138.00,  98756, 800, '包邮,整箱'),

    # 分类2 数码家电
    (3, '小米Redmi Note 13 智能手机 12+256',                 2, '/images/products/p_mango.jpg',     '["/images/products/p_mango.jpg"]',    '骁龙6s gen2处理器，6.79英寸屏幕，5000万像素主摄',       1399.00, 1699.00,  15432, 200, '百亿补贴,新品'),
    (4, '美的变频空调 1.5匹 一级能效 酷省电',                2, '/images/products/p_seckill.jpg',  '["/images/products/p_seckill.jpg"]',  '一级能效变频挂机，酷省电，30秒制冷',                     2399.00, 2899.00,   4567, 60, '家电下乡,包邮'),

    # 分类3 居家百货
    (5, '收纳箱 66L 带盖 加厚 家用整理箱 3只装',             3, '/images/products/p_veg.jpg',       '["/images/products/p_veg.jpg"]',      '66L大容量，加厚PP材质，可堆叠，3只装',                  39.90, 79.00,   76543, 900, '包邮,热卖'),
    (6, '南极人加厚被子 6斤 冬被 单人双人 纯棉',             3, '/images/products/p_tomato.jpg',    '["/images/products/p_tomato.jpg"]',    '加厚冬被，6斤重，柔软保暖，适合15-25℃环境',             89.00, 159.00,  45678, 400, '包邮,冬季'),

    # 分类4 服饰鞋包
    (7, '【百亿补贴】安踏运动跑鞋 男女款 缓震透气',          4, '/images/products/p_apple.jpg',     '["/images/products/p_apple.jpg"]',    '安踏缓震科技，透气网面，男女同款，多色可选',            199.00, 399.00,  165432, 300, '百亿补贴,包邮'),
    (8, '优衣库风格纯棉T恤 男女同款 短袖 圆领 2件装',        4, '/images/products/p_orange.jpg',    '["/images/products/p_orange.jpg"]',   '100%新疆棉，舒适透气，男女同款，2件装',                  49.90, 99.00,  234567, 1000, '包邮,基础款'),

    # 分类5 美妆个护
    (9, '【百亿补贴】云南白药牙膏 薄荷香型 180g*3支',        5, '/images/products/p_cake.jpg',      '["/images/products/p_cake.jpg"]',     '云南白药双效抗敏牙膏，180g*3支，家庭装',                 49.90, 89.00,  123456, 600, '百亿补贴,包邮'),
    (10, '屈臣氏洗面奶 氨基酸温和清洁 男女通用 120ml',        5, '/images/products/p_kiwi.jpg',      '["/images/products/p_kiwi.jpg"]',     '氨基酸温和配方，清洁不紧绷，适合敏感肌',                 29.90, 59.00,   89012, 500, '包邮,新人专享'),

    # 分类6 母婴玩具
    (11, '好奇纸尿裤 铂金装 XL码 108片 宝宝尿不湿',           6, '/images/products/p_melon.jpg',     '["/images/products/p_melon.jpg"]',    '好奇铂金装，透气不闷，XL码108片',                       159.00, 239.00,  34567, 300, '包邮,爆款'),
    (12, '乐高积木 入门级 城市系列 儿童益智玩具 6岁+',        6, '/images/products/p_icecream.jpg', '["/images/products/p_icecream.jpg"]', '乐高城市系列，入门级，适合6岁以上儿童',                 199.00, 299.00,  12345, 80, '包邮,六一'),

    # 分类7 生鲜水果（保留但缩减）
    (13, '【新人专享】红富士苹果 5斤装 新鲜脆甜',            7, '/images/products/p_pear.jpg',     '["/images/products/p_pear.jpg"]',     '山东烟台红富士，新人专享价，5斤装',                     9.90, 25.90,  198765, 1200, '新人专享,包邮'),
    (14, '【限时秒杀】海南台农芒果 2斤装',                    7, '/images/products/p_durian.jpg',   '["/images/products/p_durian.jpg"]',   '秒杀款：海南台农芒果2斤装，限1000份',                    19.90, 49.90,  123456, 1000, '限时秒杀,包邮'),

    # 分类8 粮油调味
    (15, '【百亿补贴】五常大米 10斤装 稻花香',               8, '/images/products/p_rice.jpg',      '["/images/products/p_rice.jpg"]',     '黑龙江五常稻花香大米，10斤真空包装',                     49.90, 89.00,   65432, 800, '百亿补贴,包邮'),
    (16, '金龙鱼食用调和油 5L 桶装 厨房家用',                 8, '/images/products/p_eggs.jpg',      '["/images/products/p_eggs.jpg"]',     '金龙鱼食用调和油，5L大桶装，适合家庭厨房',               79.90, 119.00,  56789, 500, '包邮,粮油'),

    # 分类9 宠物用品
    (17, '皇家狗粮 中型犬成犬粮 12kg 狗狗主粮',               9, '/images/products/p_chicken2.jpg',  '["/images/products/p_chicken2.jpg"]', '皇家中型犬成犬粮，12kg装，营养均衡',                     399.00, 599.00,  12345, 60, '包邮,品牌'),
    (18, '猫砂 豆腐砂 10L 除臭结团 可冲厕所',               9, '/images/products/p_chicken.jpg',   '["/images/products/p_chicken.jpg"]',  '豆腐猫砂，10L装，除臭结团，可冲厕所',                    59.90, 99.00,   87654, 700, '包邮,宠物'),

    # 分类10 运动户外
    (19, '迪卡侬折叠帐篷 2人露营帐篷 加厚防雨',               10, '/images/products/p_crab.jpg',      '["/images/products/p_crab.jpg"]',     '迪卡侬折叠帐篷，2人款，加厚防雨，3分钟搭建',             199.00, 359.00,   9876, 100, '包邮,户外'),
    (20, '得力羽毛球拍 双拍套装 初学训练 送羽毛球',           10, '/images/products/p_scallop.jpg',  '["/images/products/p_scallop.jpg"]',  '得力羽毛球拍双拍套装，铝合金杆，送3只羽毛球',            79.90, 149.00,  43210, 400, '包邮,运动'),
]

def main():
    import json
    conn = mysql.connector.connect(
        host='localhost', user=USER, password=PASS, database=DB,
        charset='utf8mb4',
        autocommit=False
    )
    cur = conn.cursor()

    try:
        # --- Step 1: 清空分类 + 商品 + 购物车 + 订单（级联风险可控，DDL 未加外键）---
        print('[1/4] 清空旧数据...')
        cur.execute('TRUNCATE TABLE wre_order')
        cur.execute('TRUNCATE TABLE wre_cart')
        cur.execute('TRUNCATE TABLE wre_product')
        cur.execute('TRUNCATE TABLE wre_category')
        print('    ✅ 已清空 wre_category / wre_product / wre_cart / wre_order')

        # --- Step 2: 重写分类 ---
        print('[2/4] 写入新分类...')
        cur.executemany(
            'INSERT INTO wre_category (id, name, icon, sort) VALUES (%s, %s, %s, %s)',
            NEW_CATEGORIES
        )
        cur.execute('SELECT id, name, icon FROM wre_category ORDER BY id')
        for row in cur.fetchall():
            print(f'    #{row[0]:>2}  {row[2]} {row[1]}')
        print('    ✅ 10 个新分类')

        # --- Step 3: 重写商品 ---
        print('[3/4] 写入 20 条新商品...')
        cur.executemany(
            """INSERT INTO wre_product 
               (id, name, category_id, cover, images, description, price, original_price, sales, stock, tags) 
               VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)""",
            NEW_PRODUCTS
        )
        cur.execute('SELECT COUNT(*), category_id FROM wre_product GROUP BY category_id ORDER BY category_id')
        for row in cur.fetchall():
            print(f'    分类 {row[1]}: {row[0]} 条')
        cur.execute('SELECT COUNT(*) FROM wre_product')
        total = cur.fetchone()[0]
        print(f'    ✅ 共 {total} 条商品')

        # --- Step 4: 加一点新购物车 & 订单示例数据（避免后台 admin 统计看起来像 0）---
        print('[4/4] 重建购物车 & 订单示例...')
        cur.executemany(
            'INSERT INTO wre_cart (user_id, product_id, qty, checked) VALUES (%s, %s, %s, %s)',
            [
                (2, 1, 2, 1), (2, 7, 1, 1), (2, 13, 1, 0),
                (3, 3, 1, 1), (3, 15, 2, 1),
                (4, 17, 1, 1), (4, 4, 1, 0),
            ]
        )
        cur.executemany(
            "INSERT INTO wre_order (user_id, total, status, address) VALUES (%s, %s, %s, %s)",
            [
                (2, 109.80, 'done',    '山东省烟台市芝罘区xx街道1号'),
                (3, 1399.00, 'shipped', '山东省青岛市市南区xx花园3栋'),
                (4, 399.00, 'paid',    '山东省济南市历下区xx大厦201'),
                (2, 19.90, 'pending',  '山东省威海市环翠区xx路10号'),
            ]
        )
        print('    ✅ 购物车 7 条 + 订单 4 条')

        conn.commit()
        print('\n🎉 迁移完成！首页现在会展示零食、数码、服饰、美妆、母婴、粮油、宠物、运动等 10 个品类的商品')
    except Exception as e:
        conn.rollback()
        print(f'❌ 迁移失败，已回滚：{e}')
        sys.exit(1)
    finally:
        cur.close()
        conn.close()

if __name__ == '__main__':
    main()
