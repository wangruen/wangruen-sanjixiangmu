-- 更新 wre_product.images 为 [cover, 详情长图]
UPDATE wre_product SET images='["/materials/三只松鼠坚果大礼包.jpg","/images/products_detail/pd_sanzhisongshu.jpg"]' WHERE id=1;
UPDATE wre_product SET images='["/materials/青岛啤酒.jpg","/images/products_detail/pd_qingdao.jpg"]' WHERE id=2;
UPDATE wre_product SET images='["/materials/小米智能手机.jpg","/images/products_detail/pd_redmi.jpg"]' WHERE id=3;
UPDATE wre_product SET images='["/materials/美的变频空调.jpg","/images/products_detail/pd_medi_aircon.jpg"]' WHERE id=4;
UPDATE wre_product SET images='["/materials/收纳箱.jpg","/images/products_detail/pd_storage.jpg"]' WHERE id=5;
UPDATE wre_product SET images='["/materials/南极人加厚被子.jpg","/images/products_detail/pd_quilt.jpg"]' WHERE id=6;
UPDATE wre_product SET images='["/materials/安踏鞋.jpg","/images/products_detail/pd_anta_run.jpg"]' WHERE id=7;
UPDATE wre_product SET images='["/materials/优衣库T恤.jpg","/images/products_detail/pd_uniqlo_tshirt.jpg"]' WHERE id=8;
UPDATE wre_product SET images='["/materials/云南白药牙膏.jpg","/images/products_detail/pd_yunnan_yao.jpg"]' WHERE id=9;
UPDATE wre_product SET images='["/materials/屈臣氏洗面奶.jpg","/images/products_detail/pd_watsons_facial.jpg"]' WHERE id=10;
UPDATE wre_product SET images='["/materials/好奇纸尿裤.jpg","/images/products_detail/pd_huggies.jpg"]' WHERE id=11;
UPDATE wre_product SET images='["/materials/乐高积木.jpg","/images/products_detail/pd_lego.jpg"]' WHERE id=12;
UPDATE wre_product SET images='["/materials/苹果.jpg","/images/products_detail/pd_apple2.jpg"]' WHERE id=13;
UPDATE wre_product SET images='["/materials/海南芒果.jpg","/images/products_detail/pd_mango2.jpg"]' WHERE id=14;
UPDATE wre_product SET images='["/materials/五常大米.jpg","/images/products_detail/pd_ric.jpg"]' WHERE id=15;
UPDATE wre_product SET images='["/materials/金龙鱼油.jpg","/images/products_detail/pd_oil.jpg"]' WHERE id=16;
UPDATE wre_product SET images='["/materials/皇家狗粮.jpg","/images/products_detail/pd_dogfood.jpg"]' WHERE id=17;
UPDATE wre_product SET images='["/materials/猫砂豆腐砂.jpg","/images/products_detail/pd_catlit.jpg"]' WHERE id=18;
UPDATE wre_product SET images='["/materials/迪卡侬折叠帐篷.jpg","/images/products_detail/pd_tent.jpg"]' WHERE id=19;
UPDATE wre_product SET images='["/materials/得力羽毛球拍.jpg","/images/products_detail/pd_racket.jpg"]' WHERE id=20;

SELECT id, LEFT(name,18), cover, images FROM wre_product ORDER BY id;
