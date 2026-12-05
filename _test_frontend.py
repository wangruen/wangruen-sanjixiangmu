import urllib.request, json, sys
BASE = 'http://localhost:8528'

def test(name, method, p, body=None, token=None):
    full = BASE + p
    req_kwargs = {}
    headers = {}
    if body is not None:
        req_kwargs['data'] = json.dumps(body).encode()
        headers['Content-Type'] = 'application/json'
    if token: headers['Authorization'] = 'Bearer ' + token
    if headers: req_kwargs['headers'] = headers
    req = urllib.request.Request(full, method=method.upper(), **req_kwargs)
    try:
        r = urllib.request.urlopen(req)
        body = r.read().decode('utf-8', errors='ignore')
        ok = '✅' if r.status in (200,) else '❌'
        print(f"{ok} {name:20s} {method.upper()} {p:50s} HTTP {r.status} len={len(body)}")
        return body
    except urllib.error.HTTPError as e:
        print(f"❌ {name:20s} {method.upper()} {p:50s} HTTP {e.code} => {e.read().decode(errors='ignore')[:120]}")
        return None
    except Exception as e:
        print(f"❌ {name:20s} {method.upper()} {p:50s} ERR {e}")
        return None

print("=== 前端静态页面 ===")
for html in ['/index.html','/category.html','/list.html','/detail.html','/login.html','/register.html','/cart.html','/profile.html']:
    test('静态页面', 'GET', html)
print("\n=== 静态资源 ===")
for f in ['/css/wre_main.css','/css/wre_tailor.css','/css/wre_pages.css','/js/utils/wre_api.js','/js/pages/wre_index.js','/images/products/p_apple.jpg']:
    test('静态资源', 'GET', f)
print("\n=== 后端接口 ===")
test('健康检查', 'GET', '/api/health')
test('分类', 'GET', '/api/categories')
test('商品列表', 'GET', '/api/products?page=1&size=3')
test('商品详情', 'GET', '/api/products/1')
test('商品详情(不存在)', 'GET', '/api/products/9999')
test('秒杀', 'GET', '/api/products/seckill')
test('搜索', 'GET', '/api/products/search?q=%E6%A2%A8')
login_body = {'account':'wangruen','password':'password'}
resp = test('登录(wangruen)', 'POST', '/api/auth/login', login_body)
if resp:
    token = json.loads(resp)['data']['token']
    print(f"\n=== 需登录接口 (token={token[:20]}...) ===")
    test('me', 'GET', '/api/auth/me', token=token)
    test('购物车', 'GET', '/api/cart', token=token)
    test('加购', 'POST', '/api/cart', {'product_id': 1, 'qty': 1}, token=token)

print("\n=== 未登录 401 保护 ===")
test('未登录 me', 'GET', '/api/auth/me')
test('未登录 cart', 'GET', '/api/cart')
