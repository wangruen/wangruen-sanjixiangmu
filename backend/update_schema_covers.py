"""
姓名：王如恩 | 学号：24002120528 | 时间：2026-12-09 | 大模型：Trae-GPT-4o
功能：按行号切片替换 schema.sql 47..88 行为新 INSERT（/materials/真实素材）
"""
import os

SRC = os.path.join(os.path.dirname(__file__), 'schema.sql')
lines = open(SRC, encoding='utf-8').read().split('\n')

# 边界（从 Select-String 确认）
START = 47   # INSERT INTO wre_product ... VALUES
END   = 88   # );

NEW_BLOCK = """INSERT INTO wre_product (id, name, category_id, cover, images, description, price, original_price, sales, stock, tags) VALUES
  (1,  '【百亿补贴】三只松鼠坚果大礼包 1500g',             1, '/materials/三只松鼠坚果大礼包.jpg', '["/materials/三只松鼠坚果大礼包.jpg","/materials/皇家狗粮.jpg","/materials/好奇纸尿裤.jpg"]',
     '每日坚果7种混合装，1500g大礼包，家庭分享',             59.90, 128.00,  215832, 500, '百亿补贴,包邮,热卖'),
  (2,  '青岛经典啤酒 500ml*24罐 整箱',                      1, '/materials/青岛啤酒.jpg',           '["/materials/青岛啤酒.jpg","/materials/三只松鼠坚果大礼包.jpg","/materials/金龙鱼油.jpg"]',
     '青岛经典系列，500ml*24罐，新老包装随机发货',           99.00, 138.00,   98756, 800, '包邮,整箱'),
  (3,  '小米Redmi Note 13 智能手机 12+256',                 2, '/materials/小米智能手机.jpg',       '["/materials/小米智能手机.jpg","/materials/美的变频空调.jpg","/materials/小米智能手机.jpg"]',
     '骁龙6s gen2处理器，6.79英寸屏幕，5000万像素主摄',      1399.00, 1699.00, 15432, 200, '百亿补贴,新品'),
  (4,  '美的变频空调 1.5匹 一级能效 酷省电',                2, '/materials/美的变频空调.jpg',       '["/materials/美的变频空调.jpg","/materials/小米智能手机.jpg","/materials/美的变频空调.jpg"]',
     '一级能效变频挂机，酷省电，30秒制冷',                  2399.00, 2899.00,  4567,  60, '家电下乡,包邮'),
  (5,  '收纳箱 66L 带盖 加厚 家用整理箱 3只装',             3, '/materials/收纳箱.jpg',             '["/materials/收纳箱.jpg","/materials/南极人加厚被子.jpg","/materials/收纳箱.jpg"]',
     '66L大容量，加厚PP材质，可堆叠，3只装',               39.90, 79.00,    76543, 900, '包邮,热卖'),
  (6,  '南极人加厚被子 6斤 冬被 单人双人 纯棉',             3, '/materials/南极人加厚被子.jpg',     '["/materials/南极人加厚被子.jpg","/materials/收纳箱.jpg","/materials/南极人加厚被子.jpg"]',
     '加厚冬被，6斤重，柔软保暖，适合15-25℃环境',           89.00, 159.00,   45678, 400, '包邮,冬季'),
  (7,  '【百亿补贴】安踏运动跑鞋 男女款 缓震透气',          4, '/materials/安踏鞋.jpg',             '["/materials/安踏鞋.jpg","/materials/得力羽毛球拍.jpg","/materials/安踏鞋.jpg"]',
     '安踏缓震科技，透气网面，男女同款，多色可选',          199.00, 399.00,  165432, 300, '百亿补贴,包邮'),
  (8,  '优衣库风格纯棉T恤 男女同款 短袖 圆领 2件装',        4, '/materials/优衣库T恤.jpg',          '["/materials/优衣库T恤.jpg","/materials/南极人加厚被子.jpg","/materials/优衣库T恤.jpg"]',
     '100%新疆棉，舒适透气，男女同款，2件装',               49.90, 99.00,   234567, 1000, '包邮,基础款'),
  (9,  '【百亿补贴】云南白药牙膏 薄荷香型 180g*3支',        5, '/materials/云南白药牙膏.jpg',       '["/materials/云南白药牙膏.jpg","/materials/屈臣氏洗面奶.jpg","/materials/云南白药牙膏.jpg"]',
     '云南白药双效抗敏牙膏，180g*3支，家庭装',              49.90, 89.00,   123456, 600, '百亿补贴,包邮'),
  (10, '屈臣氏洗面奶 氨基酸温和清洁 男女通用 120ml',        5, '/materials/屈臣氏洗面奶.jpg',       '["/materials/屈臣氏洗面奶.jpg","/materials/云南白药牙膏.jpg","/materials/屈臣氏洗面奶.jpg"]',
      '氨基酸温和配方，清洁不紧绷，适合敏感肌',             29.90, 59.00,    89012, 500, '包邮,新人专享'),
  (11, '好奇纸尿裤 铂金装 XL码 108片 宝宝尿不湿',           6, '/materials/好奇纸尿裤.jpg',          '["/materials/好奇纸尿裤.jpg","/materials/乐高积木.jpg","/materials/好奇纸尿裤.jpg"]',
      '好奇铂金装，透气不闷，XL码108片',                    159.00, 239.00,   34567, 300, '包邮,爆款'),
  (12, '乐高积木 入门级 城市系列 儿童益智玩具 6岁+',        6, '/materials/乐高积木.jpg',           '["/materials/乐高积木.jpg","/materials/好奇纸尿裤.jpg","/materials/乐高积木.jpg"]',
      '乐高城市系列，入门级，适合6岁以上儿童',              199.00, 299.00,   12345,  80, '包邮,六一'),
  (13, '【新人专享】红富士苹果 5斤装 新鲜脆甜',            7, '/materials/苹果.jpg',               '["/materials/苹果.jpg","/materials/海南芒果.jpg","/materials/苹果.jpg"]',
      '山东烟台红富士，新人专享价，5斤装',                   9.90, 25.90,   198765, 1200, '新人专享,包邮'),
  (14, '【限时秒杀】海南台农芒果 2斤装',                    7, '/materials/海南芒果.jpg',           '["/materials/海南芒果.jpg","/materials/苹果.jpg","/materials/海南芒果.jpg"]',
      '秒杀款：海南台农芒果2斤装，限1000份',                19.90, 49.90,   123456, 1000, '限时秒杀,包邮'),
  (15, '【百亿补贴】五常大米 10斤装 稻花香',               8, '/materials/五常大米.jpg',           '["/materials/五常大米.jpg","/materials/金龙鱼油.jpg","/materials/五常大米.jpg"]',
      '黑龙江五常稻花香大米，10斤真空包装',                  49.90, 89.00,    65432, 800, '百亿补贴,包邮'),
  (16, '金龙鱼食用调和油 5L 桶装 厨房家用',                 8, '/materials/金龙鱼油.jpg',           '["/materials/金龙鱼油.jpg","/materials/五常大米.jpg","/materials/金龙鱼油.jpg"]',
      '金龙鱼食用调和油，5L大桶装，适合家庭厨房',             79.90, 119.00,   56789, 500, '包邮,粮油'),
  (17, '皇家狗粮 中型犬成犬粮 12kg 狗狗主粮',               9, '/materials/皇家狗粮.jpg',           '["/materials/皇家狗粮.jpg","/materials/猫砂豆腐砂.jpg","/materials/皇家狗粮.jpg"]',
      '皇家中型犬成犬粮，12kg装，营养均衡',                  399.00, 599.00,   12345,  60, '包邮,品牌'),
  (18, '猫砂 豆腐砂 10L 除臭结团 可冲厕所',               9, '/materials/猫砂豆腐砂.jpg',         '["/materials/猫砂豆腐砂.jpg","/materials/皇家狗粮.jpg","/materials/猫砂豆腐砂.jpg"]',
      '豆腐猫砂，10L装，除臭结团，可冲厕所',                 59.90, 99.00,    87654, 700, '包邮,宠物'),
  (19, '迪卡侬折叠帐篷 2人露营帐篷 加厚防雨',               10, '/materials/迪卡侬折叠帐篷.jpg',    '["/materials/迪卡侬折叠帐篷.jpg","/materials/得力羽毛球拍.jpg","/materials/迪卡侬折叠帐篷.jpg"]',
      '迪卡侬折叠帐篷，2人款，加厚防雨，3分钟搭建',          199.00, 359.00,    9876, 100, '包邮,户外'),
  (20, '得力羽毛球拍 双拍套装 初学训练 送羽毛球',           10, '/materials/得力羽毛球拍.jpg',      '["/materials/得力羽毛球拍.jpg","/materials/迪卡侬折叠帐篷.jpg","/materials/得力羽毛球拍.jpg"]',
      '得力羽毛球拍双拍套装，铝合金杆，送3只羽毛球',          79.90, 149.00,   43210, 400, '包邮,运动');"""

# 切片替换（Python list 切片是左闭右开，END+1 = 包含 END 行）
result = lines[:START - 1] + NEW_BLOCK.split('\n') + lines[END:]

open(SRC, 'w', encoding='utf-8').write('\n'.join(result))
print(f'[OK] schema.sql 已更新：第 {START}..{END} 行 → {len(NEW_BLOCK.split(chr(10)))} 行新 INSERT')
