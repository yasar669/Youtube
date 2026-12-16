# AmblemDeseni: bayragi olmayan devletler icin amblemi tekrar eden, dikissiz doseme dokusu uretir (ortak arac, Kural 9, 24, 25).
# Doku Remotion'da Bayraklar.ts bicimindeki bir tanimla ({tur: 'resim', doku: true, dokuGenislik}) BayrakDolgu'ya verilir; kabartma,
# isik bandi, kumas dalgasi ve kenar parlamasi BayrakDolgu'dan gelir. Boylece bayraksiz devlet duz renkle degil, kendi amblem
# deseniyle dolar. Ayni doku --tekrar ile buyutulerek countryball topunun zemini olarak da kullanilir.
# Duzen: her karoda iki amblem, yarim kaydirmali (0.25, 0.25) ve (0.75, 0.75); kenardan tasan parcalar karsi kenara sarilir.
# Gorunum (zemin rengi, amblem buyuklugu, opaklik, golge, zemin dokusu) parametreyle verilir; her videoda farkli kullanilabilir.
# Kullanim:
#   python -I Araclar/AmblemDeseni.py --amblem Remotion/Public/Ortak/Bayrak/MogolAmblemi.png --zemin '#3E8FE6' \
#       --cikti Remotion/Public/Ortak/Bayrak/Desen/MogolDeseni.png [--boyut 512] [--olcek 0.46] [--opaklik 0.9] [--tekrar 1]
#       [--golge 0.35] [--doku 0.05] [--aci 0]
# Gereksinim: Pillow.
import argparse

from PIL import Image, ImageDraw, ImageFilter

a = argparse.ArgumentParser()
a.add_argument('--amblem', required=True, help='seffaf zeminli amblem PNG (BayrakCizimleri Still ciktisi)')
a.add_argument('--zemin', required=True, help='zemin rengi (#RRGGBB)')
a.add_argument('--cikti', required=True)
a.add_argument('--boyut', type=int, default=512, help='bir karonun kenari (piksel)')
a.add_argument('--olcek', type=float, default=0.46, help='amblem goruntusunun karo kenarina orani')
a.add_argument('--opaklik', type=float, default=0.9)
a.add_argument('--tekrar', type=int, default=1, help='ciktida N x N karo (top zemini icin 2)')
a.add_argument('--golge', type=float, default=0.35, help='amblemin altindaki yumusak golgenin gucu (0 kapali)')
a.add_argument('--doku', type=float, default=0.05, help='zemine ince capraz dokuma cizgilerinin gucu (0 kapali)')
a.add_argument('--aci', type=float, default=0.0, help='amblemlerin donme acisi (derece)')
g = a.parse_args()

B = g.boyut
zemin = tuple(int(g.zemin.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4))
karo = Image.new('RGBA', (B, B), zemin + (255,))

# ince capraz dokuma (kumas hissi; bayrak dokusunun duz renk gibi durmamasi icin)
if g.doku > 0:
	cizim = Image.new('RGBA', (B, B), (0, 0, 0, 0))
	d = ImageDraw.Draw(cizim)
	adim = max(4, B // 64)
	for k in range(-B, 2 * B, adim):
		d.line([(k, 0), (k + B, B)], fill=(255, 255, 255, int(255 * g.doku)), width=1)
		d.line([(k, B), (k + B, 0)], fill=(0, 0, 0, int(255 * g.doku * 0.8)), width=1)
	karo = Image.alpha_composite(karo, cizim)

amb = Image.open(g.amblem).convert('RGBA')
kenar = max(8, int(B * g.olcek))
amb = amb.resize((kenar, kenar), Image.LANCZOS)
if g.aci:
	amb = amb.rotate(g.aci, resample=Image.BICUBIC, expand=False)
if g.opaklik < 1:
	alfa = amb.getchannel('A').point(lambda v: int(v * g.opaklik))
	amb.putalpha(alfa)

golge = None
if g.golge > 0:
	golge = Image.new('RGBA', amb.size, (0, 0, 0, 0))
	golge.putalpha(amb.getchannel('A').point(lambda v: int(v * g.golge)))
	golge = golge.filter(ImageFilter.GaussianBlur(max(2, kenar // 30)))


def yapistir(katman, im, cx, cy, kay=(0, 0)):
	# dikissiz: komsu karolara tasan parcalar da yapistirilir
	for dx in (-1, 0, 1):
		for dy in (-1, 0, 1):
			x = int(round(cx + dx * B - im.width / 2 + kay[0]))
			y = int(round(cy + dy * B - im.height / 2 + kay[1]))
			_kirpYapistir(katman, im, x, y)


def _kirpYapistir(katman, im, x, y):
	x0, y0 = max(0, x), max(0, y)
	x1, y1 = min(B, x + im.width), min(B, y + im.height)
	if x1 <= x0 or y1 <= y0:
		return
	parca = im.crop((x0 - x, y0 - y, x1 - x, y1 - y))
	katman.alpha_composite(parca, (x0, y0))


for cx, cy in ((0.25 * B, 0.25 * B), (0.75 * B, 0.75 * B)):
	if golge is not None:
		yapistir(karo, golge, cx, cy, (0, kenar * 0.02))
	yapistir(karo, amb, cx, cy)

N = max(1, g.tekrar)
cikti = Image.new('RGB', (B * N, B * N))
for i in range(N):
	for j in range(N):
		cikti.paste(karo.convert('RGB'), (i * B, j * B))
cikti.save(g.cikti, optimize=True)
print(f'yazildi: {g.cikti} ({B * N}x{B * N}, karo {B}, amblem {kenar} px)')
