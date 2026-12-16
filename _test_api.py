import urllib.request, json
BASE = 'http://localhost:8528'

def get(p):
    r = urllib.request.urlopen(BASE + p)
    print('GET', p, '=>', r.read().decode())

def post(p, data):
    body = json.dumps(data).encode()
    req = urllib.request.Request(BASE + p, data=body, headers={'Content-Type':'application/json'})
    try:
        r = urllib.request.urlopen(req)
        print('POST', p, '=>', r.read().decode())
    except urllib.error.HTTPError as e:
        print('POST', p, 'HTTP', e.code, '=>', e.read().decode())

get('/api/health')
get('/api/categories')
get('/api/products?page=1&size=3')
get('/api/products/1')
get('/api/products/seckill')
get('/api/products/search?q=%E6%A2%A8')
post('/api/auth/login', {'account':'admin','password':'password'})
post('/api/auth/login', {'account':'wangruen','password':'password'})
