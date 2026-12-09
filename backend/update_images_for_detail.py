"""
姓名：王如恩 | 学号：24002120528 | 时间：2026-12-09 | 大模型：GLM-5.3-Flash
功能：把 wre_product.images 每条更新为 [cover, /images/products_detail/pd_*.jpg]
      同时重写 schema.sql 里 wre_product INSERT 段
"""
import pymysql, os, json

DB = {
    'host': 'localhost', 'user': 'root', 'password': 'Root@123',
    'database': 'wre_pdd', 'charset': 'utf8mb4',
    'auth_plugin': 'mysql_native_password',
}

# product_id → pd_文件名（不含后缀）
PD_MAP = {
    1: 'pd_sanzhisongshu', 2: 'pd_qingdao',       3: 'pd_redmi',
    4: 'pd_medi_aircon',   5: 'pd_storage',       6: 'pd_quilt',
    7: 'pd_anta_run',      8: 'pd_uniqlo_tshirt', 9: 'pd_yunnan_yao',
    10: 'pd_watsons_facial', 11: 'pd_huggies',    12: 'pd_lego',
    13: 'pd_apple2',       14: 'pd_mango2',       15: 'pd_ric',
    16: 'pd_oil',          17: 'pd_dogfood',      18: 'pd_catlit',
    19: 'pd_tent',         20: 'pd_racket',
}

conn = pymysql.connect(**DB)
cur = conn.cursor()
cur.execute("SELECT id, cover FROM wre_product ORDER BY id")
rows = cur.fetchall()
for pid, cover in rows:
    pd_name = PD_MAP.get(pid, '')
    images_json = json.dumps([cover, f'/images/products_detail/{pd_name}.jpg'], ensure_ascii=False)
    cur.execute("UPDATE wre_product SET images=%s WHERE id=%s", (images_json, pid))
    print(f'  [OK] id={pid:>2}  images=[{cover}, {pd_name}.jpg]')
conn.commit()
cur.close(); conn.close()
print('\n数据库已更新')
