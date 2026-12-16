# Ortak arac (Kural 9): arsiv fotograflarini videoya hazirlar.
# Kirpma (kenar seritleri, altyazi bantlari, banknot arka yuzu), en fazla genislige kucultme ve JPEG kaydi yapar;
# Remotion'in kullanacagi boyutlari bir manifest JSON'a yazar.
#
# Tanim JSON:
# {
#   "kaynak": "Videolar/.../Gorsel/Ham",
#   "cikti": "Remotion/Public/Videolar/.../Foto",
#   "manifest": "Remotion/Kaynak/Videolar/.../Fotolar.json",
#   "enGenislik": 2000,
#   "fotolar": {"Anahtar": {"dosya": "S01X.jpg", "kirp": [sol, ust, sag, alt], "odak": [x, y]}}
# }
# kirp: 0-1 arasi oranlar (sol, ust, sag, alt kenar konumlari). odak manifest'e aynen aktarilir.
# Kullanim: python -I Araclar/FotoHazirla.py --tanim Tanim.json  (depo kokunden)
import argparse, json, os
from PIL import Image, ImageOps

Image.MAX_IMAGE_PIXELS = None

ap = argparse.ArgumentParser()
ap.add_argument('--tanim', required=True)
a = ap.parse_args()
t = json.load(open(a.tanim, encoding='utf-8'))
os.makedirs(t['cikti'], exist_ok=True)
en = t.get('enGenislik', 2000)
manifest = {}
for ad, f in t['fotolar'].items():
    im = Image.open(os.path.join(t['kaynak'], f['dosya']))
    im = ImageOps.exif_transpose(im).convert('RGB')
    w, h = im.size
    l, u, r, b = f.get('kirp', [0, 0, 1, 1])
    im = im.crop((round(l * w), round(u * h), round(r * w), round(b * h)))
    if im.width > en:
        im = im.resize((en, round(im.height * en / im.width)), Image.LANCZOS)
    hedef = os.path.join(t['cikti'], ad + '.jpg')
    im.save(hedef, quality=90, optimize=True)
    manifest[ad] = {'dosya': os.path.relpath(hedef, t.get('publicKok', 'Remotion/Public')).replace(os.sep, '/'), 'g': im.width, 'y': im.height}
    if 'odak' in f:
        manifest[ad]['odak'] = f['odak']
    print(f'{ad}: {f["dosya"]} -> {im.width}x{im.height}')
json.dump(manifest, open(t['manifest'], 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
print('manifest:', t['manifest'], len(manifest))
