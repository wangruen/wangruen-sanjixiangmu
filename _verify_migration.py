import urllib.request, json
BASE = 'http://localhost:8528'
cats = json.loads(urllib.request.urlopen(BASE+'/api/categories').read())['data']
print('=== 新分类 ===')
for c in cats: print(f'  #{c["id"]}  {c["icon"]} {c["name"]}')

prods = json.loads(urllib.request.urlopen(BASE+'/api/products?page=1&size=20').read())['data']
print(f'\n=== 商品（共 {prods["total"]} 条 ===')
# build name lookup
name_map = {c['id']: c['name'] for c in cats}
for p in prods['list']:
    print(f'  #{p["id"]:>2} [{name_map.get(p["category_id"],"?")}] ¥{p["price"]}  销量{p["sales"]:>8}  {p["name"][:30]}')
