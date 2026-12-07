"""
姓名：【王如恩】 | 学号：【24002120528】 | 时间：2026-12-07 | 大模型：Trae-GPT-4o
功能：更新 wre_product 表的 cover 字段 → 指向刚生成的语义正确图片文件名
"""
import pymysql

DB_MAP = {
    1:  '/images/products/p_nuts.jpg',
    2:  '/images/products/p_beer.jpg',
    3:  '/images/products/p_phone.jpg',
    4:  '/images/products/p_ac.jpg',
    5:  '/images/products/p_storage.jpg',
    6:  '/images/products/p_quilt.jpg',
    7:  '/images/products/p_running.jpg',
    8:  '/images/products/p_tshirt.jpg',
    9:  '/images/products/p_toothpaste.jpg',
    10: '/images/products/p_facewash.jpg',
    11: '/images/products/p_diaper.jpg',
    12: '/images/products/p_lego.jpg',
    13: '/images/products/p_apple2.jpg',
    14: '/images/products/p_mango2.jpg',
    15: '/images/products/p_rice.jpg',
    16: '/images/products/p_oil.jpg',
    17: '/images/products/p_dogfood.jpg',
    18: '/images/products/p_cat砂.jpg',
    19: '/images/products/p_tent.jpg',
    20: '/images/products/p_racket.jpg',
}

conn = pymysql.connect(host='localhost', user='root', password='Root@123',
                       database='wre_pdd', charset='utf8mb4',
                       allow_public_key_retrieval=True)
cur = conn.cursor()

print('===== 批量更新 wre_product.cover =====')
for pid, new_cover in DB_MAP.items():
    cur.execute('SELECT id, cover, LEFT(name, 18) FROM wre_product WHERE id=%s', (pid,))
    row = cur.fetchone()
    old = row[1]
    cur.execute('UPDATE wre_product SET cover=%s WHERE id=%s', (new_cover, pid))
    conn.commit()
    print(f'  #{pid:>2}  {row[2]:<18}  {old.split("/")[-1]:<18} → {new_cover.split("/")[-1]}')

print('\n===== 最终核对 =====')
cur.execute('SELECT id, LEFT(name,18), cover FROM wre_product ORDER BY id')
for r in cur.fetchall():
    print(f'  #{r[0]:>2}  {r[1]:<18}  → {r[2].split("/")[-1]}')

cur.close(); conn.close()
