import urllib.request, json
BASE = 'http://localhost:8528'
data = {'userMessage':'我想给家人买点当季水果，有什么推荐？'}
body = json.dumps(data).encode()
req = urllib.request.Request(BASE + '/api/ai/chat', data=body, headers={'Content-Type':'application/json'})
r = urllib.request.urlopen(req, timeout=60)
result = json.loads(r.read().decode())
print('code =', result['code'])
print('msg  =', result['msg'])
print('reply=')
print(result['data'])
