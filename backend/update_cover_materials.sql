-- ============================================================
-- 把 20 件商品的 cover + images 字段指向真实素材（/materials/虚拟路径）
-- 每张商品的 images 数组同时用 3 张图：主图 + 副图1 + 副图2
-- （副图 1/2 复用其他素材当"场景图"，保证详情页有图集）
-- ============================================================

UPDATE wre_product SET cover='/materials/三只松鼠坚果大礼包.jpg',
  images='["/materials/三只松鼠坚果大礼包.jpg","/materials/皇家狗粮.jpg","/materials/好奇纸尿裤.jpg"]'
  WHERE id=1;

UPDATE wre_product SET cover='/materials/青岛啤酒.jpg',
  images='["/materials/青岛啤酒.jpg","/materials/三只松鼠坚果大礼包.jpg","/materials/金龙鱼油.jpg"]'
  WHERE id=2;

UPDATE wre_product SET cover='/materials/小米智能手机.jpg',
  images='["/materials/小米智能手机.jpg","/materials/美的变频空调.jpg","/materials/小米智能手机.jpg"]'
  WHERE id=3;

UPDATE wre_product SET cover='/materials/美的变频空调.jpg',
  images='["/materials/美的变频空调.jpg","/materials/小米智能手机.jpg","/materials/美的变频空调.jpg"]'
  WHERE id=4;

UPDATE wre_product SET cover='/materials/收纳箱.jpg',
  images='["/materials/收纳箱.jpg","/materials/南极人加厚被子.jpg","/materials/收纳箱.jpg"]'
  WHERE id=5;

UPDATE wre_product SET cover='/materials/南极人加厚被子.jpg',
  images='["/materials/南极人加厚被子.jpg","/materials/收纳箱.jpg","/materials/南极人加厚被子.jpg"]'
  WHERE id=6;

UPDATE wre_product SET cover='/materials/安踏鞋.jpg',
  images='["/materials/安踏鞋.jpg","/materials/得力羽毛球拍.jpg","/materials/安踏鞋.jpg"]'
  WHERE id=7;

UPDATE wre_product SET cover='/materials/优衣库T恤.jpg',
  images='["/materials/优衣库T恤.jpg","/materials/南极人加厚被子.jpg","/materials/优衣库T恤.jpg"]'
  WHERE id=8;

UPDATE wre_product SET cover='/materials/云南白药牙膏.jpg',
  images='["/materials/云南白药牙膏.jpg","/materials/屈臣氏洗面奶.jpg","/materials/云南白药牙膏.jpg"]'
  WHERE id=9;

UPDATE wre_product SET cover='/materials/屈臣氏洗面奶.jpg',
  images='["/materials/屈臣氏洗面奶.jpg","/materials/云南白药牙膏.jpg","/materials/屈臣氏洗面奶.jpg"]'
  WHERE id=10;

UPDATE wre_product SET cover='/materials/好奇纸尿裤.jpg',
  images='["/materials/好奇纸尿裤.jpg","/materials/乐高积木.jpg","/materials/好奇纸尿裤.jpg"]'
  WHERE id=11;

UPDATE wre_product SET cover='/materials/乐高积木.jpg',
  images='["/materials/乐高积木.jpg","/materials/好奇纸尿裤.jpg","/materials/乐高积木.jpg"]'
  WHERE id=12;

UPDATE wre_product SET cover='/materials/苹果.jpg',
  images='["/materials/苹果.jpg","/materials/海南芒果.jpg","/materials/苹果.jpg"]'
  WHERE id=13;

UPDATE wre_product SET cover='/materials/海南芒果.jpg',
  images='["/materials/海南芒果.jpg","/materials/苹果.jpg","/materials/海南芒果.jpg"]'
  WHERE id=14;

UPDATE wre_product SET cover='/materials/五常大米.jpg',
  images='["/materials/五常大米.jpg","/materials/金龙鱼油.jpg","/materials/五常大米.jpg"]'
  WHERE id=15;

UPDATE wre_product SET cover='/materials/金龙鱼油.jpg',
  images='["/materials/金龙鱼油.jpg","/materials/五常大米.jpg","/materials/金龙鱼油.jpg"]'
  WHERE id=16;

UPDATE wre_product SET cover='/materials/皇家狗粮.jpg',
  images='["/materials/皇家狗粮.jpg","/materials/猫砂豆腐砂.jpg","/materials/皇家狗粮.jpg"]'
  WHERE id=17;

UPDATE wre_product SET cover='/materials/猫砂豆腐砂.jpg',
  images='["/materials/猫砂豆腐砂.jpg","/materials/皇家狗粮.jpg","/materials/猫砂豆腐砂.jpg"]'
  WHERE id=18;

UPDATE wre_product SET cover='/materials/迪卡侬折叠帐篷.jpg',
  images='["/materials/迪卡侬折叠帐篷.jpg","/materials/得力羽毛球拍.jpg","/materials/迪卡侬折叠帐篷.jpg"]'
  WHERE id=19;

UPDATE wre_product SET cover='/materials/得力羽毛球拍.jpg',
  images='["/materials/得力羽毛球拍.jpg","/materials/迪卡侬折叠帐篷.jpg","/materials/得力羽毛球拍.jpg"]'
  WHERE id=20;

SELECT id, LEFT(name,18), cover FROM wre_product ORDER BY id;
