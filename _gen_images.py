# 生成占位图片脚本 - 用 Python 内置 urllib 拿不到 emoji 图，改用 pillow 画纯色方块
import os, sys

TARGET = r'd:\Python\高级网页\wbporojectwangruen\24002120528-王如恩\三级项目\frontend\images\products'
os.makedirs(TARGET, exist_ok=True)

# 先尝试 pillow
try:
    from PIL import Image, ImageDraw
except ImportError:
    print("需要 pillow，先 pip install pillow"); sys.exit(1)

# 固定配色方案
COLORS = [
    '#ff6b6b', '#ffa94d', '#ffd43b', '#8ce99a', '#4dabf7',
    '#da77f2', '#f783ac', '#ff922b', '#868e96', '#51cf66',
    '#ff6b9d', '#5c7cfa', '#22b8cf', '#fcc419', '#69db7c',
    '#e64980', '#748ffc', '#12b886', '#ff8787', '#339af0',
]

NAMES = [
    'p_apple', 'p_orange', 'p_kiwi', 'p_melon', 'p_icecream',
    'p_cake', 'p_banana', 'p_mango', 'p_veg', 'p_eggs',
    'p_tomato', 'p_chicken', 'p_lamb', 'p_crab', 'p_scallop',
    'p_seckill', 'p_chicken2', 'p_pear', 'p_durian', 'p_rice',
]

for name, color in zip(NAMES, COLORS):
    img = Image.new('RGB', (400, 400), color)
    draw = ImageDraw.Draw(img)
    # 画个白色圆角边框 + 中心文字区
    draw.rectangle([40, 40, 360, 360], outline='white', width=8)
    out = os.path.join(TARGET, f'{name}.jpg')
    img.save(out, quality=85)
    print(f'生成 {out}')

print('完成！')
