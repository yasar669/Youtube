# TarihiSinirlar: tarihi devlet sinirlarini kart kart Remotion'a hazir veriye cevirir (ortak altyapi, Kural 9).
# Kaynaklar: OpenHistoricalMap iliskileri (CC0, Overpass "out geom" JSON), aourednik/historical-basemaps (GPL-3.0),
# Natural Earth 10m ulke/eyalet/kara/gol katmanlari (kamu mali).
# Her bolge bir ifadeyle tanimlanir: ilk oge temel geometri, sonrakiler "+" birlesim, "-" fark, "&" kesisim.
#   ohm:2692237              OpenHistoricalMap iliskisi (dosya: <ohm>/r_<id>.json)
#   hb:1650:Holy Roman Empire historical-basemaps yil dosyasinda NAME eslesmesi (tumu birlestirilir)
#   hbnokta:bc1:10,52        historical-basemaps yil dosyasinda noktayi iceren poligon (adsiz bolgeler icin)
#   ne0:DEU / ne1:Berlin     Natural Earth ulke (ADM0_A3) / eyalet (name) poligonu
#   ne1:Jura@FRA             eyalet adi + ulke filtresi (ayni adli komsu eyaletler karismasin)
#   kutu:x0,y0,x1,y1         boylam-enlem dikdortgeni (kesme icin)
#   poligon:lon,lat;lon,lat;... elle verilen yaklasik cokgen (kesme icin; kaynagi tanim dosyasinda aciklanir)
#   kart:K1214/fransa        daha once islenmis bir kartin bolgesi (kart sirasiyla hesaplanir; "yeni katilan" =
#                            [kart:K1214/fransa, -kart:K1154/fransa] gibi farklar icin)
# Bolge secenekleri: "genislet" (derece; kaba kaynaklarda kiyiya oturtmak icin tampon), "karaKirp" (varsayilan true),
# "minAlan" (derece^2; kucuk parcalari atar), "minDelik" (derece^2; bundan kucuk delikleri doldurur),
# "bosOlabilir" (true ise bos kalan bolge hata vermeden atlanir; ornegin degisiklik olmayan kartta fark bolgesi),
# "gizli" (true ise bolge hesaplanir ve "kart:" ile kullanilabilir ama ciktiya yazilmaz; ara bloklar icin),
# "yalnizAlan" (true ise yalnizca yuzolcumu kartin "alanlar" sozlugune yazilir, geometri yazilmaz),
# "acma" (derece; ince serit temizleme yaricapi, varsayilan 0.004; 0 kapatir), "tolerans" (sadelestirme; 0 kapatir).
# "basamak" (cikti koordinatlarinin ondalik basamagi, varsayilan 3 = ~100 m; Vatikan gibi cok kucuk bolgeler icin 6).
# Her bolgenin esit alanli (sinuzoidal) yaklasik yuzolcumu "alanKm2" olarak yazilir.
# Cikti koordinatlari Web Mercator dunya birimidir (0-256; z seviyesindeki piksel = birim * 2^z), uydu karolariyla birebir hizalanir.
# Kullanim:
#   python -I Araclar/TarihiSinirlar.py --tanim Kartlar.json --ohm HamOHM --hb HamSinir --ne HamNE --cikti Sinirlar.json [--kontrol Kontrol.png --uydu AvrupaZ7]
import argparse
import json
import math

import shapefile
import shapely
from shapely.geometry import LineString, Point, Polygon, box, shape
from shapely.ops import linemerge, polygonize, polylabel, unary_union


def mercator(lon, lat, z=None):
	lat = max(-85.0, min(85.0, lat))
	x = (lon + 180.0) / 360.0 * 256.0
	y = (1.0 - math.log(math.tan(math.pi / 4 + math.radians(lat) / 2)) / math.pi) / 2.0 * 256.0
	return x, y


def mercatorDizi(xy):
	# (N, 2) boylam-enlem dizisini Web Mercator dunya birimine cevirir (shapely.transform icin)
	import numpy as np
	lat = np.radians(np.clip(xy[:, 1], -85.0, 85.0))
	x = (xy[:, 0] + 180.0) / 360.0 * 256.0
	y = (1.0 - np.log(np.tan(np.pi / 4 + lat / 2)) / np.pi) / 2.0 * 256.0
	return np.column_stack([x, y])


def duzelt(g):
	if not g.is_valid:
		g = g.buffer(0)
	return g


def ohmOku(dosya):
	veri = json.load(open(dosya, encoding='utf-8'))
	iliski = [e for e in veri['elements'] if e['type'] == 'relation'][0]
	dis, ic = [], []
	for m in iliski['members']:
		if m['type'] != 'way' or 'geometry' not in m:
			continue
		cizgi = [(n['lon'], n['lat']) for n in m['geometry'] if n]
		if len(cizgi) < 2:
			continue
		(ic if m.get('role') == 'inner' else dis).append(LineString(cizgi))
	disG = unary_union(list(polygonize(linemerge(dis)))) if dis else Polygon()
	icG = unary_union(list(polygonize(linemerge(ic)))) if ic else Polygon()
	return duzelt(disG.difference(icG)), iliski['tags']


class Kaynaklar:
	def __init__(self, ohm, hb, ne, kutu):
		self.ohm, self.hb, self.ne = ohm, hb, ne
		self.kutu = box(*kutu)
		self.onbellek = {}
		self.etiketler = {}

	def _hbDosya(self, yil):
		anahtar = ('hb', yil)
		if anahtar not in self.onbellek:
			v = json.load(open(f'{self.hb}/world_{yil}.geojson', encoding='utf-8'))
			ozellik = []
			for f in v['features']:
				try:
					g = duzelt(shape(f['geometry']))
				except Exception:
					continue
				if g.intersects(self.kutu):
					ozellik.append((f['properties'].get('NAME'), g))
			self.onbellek[anahtar] = ozellik
		return self.onbellek[anahtar]

	def _neKatman(self, katman):
		anahtar = ('ne', katman)
		if anahtar not in self.onbellek:
			r = shapefile.Reader(f'{self.ne}/{katman}/{katman}.shp')
			alanlar = [a[0] for a in r.fields[1:]]
			kayitlar = []
			for s, k in zip(r.shapes(), r.records()):
				g = duzelt(shape(s.__geo_interface__))
				if g.intersects(self.kutu):
					kayitlar.append((dict(zip(alanlar, k)), g))
			self.onbellek[anahtar] = kayitlar
		return self.onbellek[anahtar]

	def geometri(self, terim):
		tur, _, deger = terim.partition(':')
		if tur == 'ohm':
			if ('ohm', deger) not in self.onbellek:
				g, etiket = ohmOku(f'{self.ohm}/r_{deger}.json')
				self.onbellek[('ohm', deger)] = g
				self.etiketler[deger] = {k: etiket.get(k) for k in ('name', 'name:en', 'start_date', 'end_date')}
			return self.onbellek[('ohm', deger)]
		if tur == 'hb':
			yil, _, ad = deger.partition(':')
			parcalar = [g for n, g in self._hbDosya(yil) if n == ad]
			if not parcalar:
				raise SystemExit(f'historical-basemaps {yil} icinde "{ad}" bulunamadi')
			return unary_union(parcalar)
		if tur == 'hbnokta':
			yil, _, xy = deger.partition(':')
			p = Point(*map(float, xy.split(',')))
			parcalar = [g for n, g in self._hbDosya(yil) if g.contains(p)]
			if not parcalar:
				raise SystemExit(f'historical-basemaps {yil} icinde {xy} noktasini iceren poligon yok')
			return min(parcalar, key=lambda g: g.area)
		if tur == 'ne0':
			return unary_union([g for k, g in self._neKatman('ne_10m_admin_0_countries') if k.get('ADM0_A3') == deger])
		if tur == 'ne1':
			ad, _, ulke = deger.partition('@')
			parcalar = [g for k, g in self._neKatman('ne_10m_admin_1_states_provinces')
						if k.get('name') == ad and (not ulke or k.get('adm0_a3') == ulke)]
			if not parcalar:
				raise SystemExit(f'Natural Earth eyaleti bulunamadi: {deger}')
			return unary_union(parcalar)
		if tur == 'kart':
			if ('kart', deger) not in self.onbellek:
				raise SystemExit(f'Onceden hesaplanmamis bolge: {deger} (kart sirasini kontrol edin)')
			return self.onbellek[('kart', deger)]
		if tur == 'kutu':
			return box(*map(float, deger.split(',')))
		if tur == 'poligon':
			return Polygon([tuple(map(float, q.split(','))) for q in deger.split(';')])
		raise SystemExit(f'Bilinmeyen kaynak turu: {terim}')

	def karaMaskesi(self):
		if 'kara' not in self.onbellek:
			kara = unary_union([g.intersection(self.kutu) for _, g in self._neKatman('ne_10m_land')])
			goller = unary_union([g for _, g in self._neKatman('ne_10m_lakes')])
			self.onbellek['kara'] = duzelt(kara.difference(goller))
		return self.onbellek['kara']


def ifadeHesapla(kaynak, ifade):
	sonuc = None
	for terim in ifade:
		islem = terim[0] if terim[0] in '+-&' else '+'
		g = kaynak.geometri(terim.lstrip('+-&'))
		if sonuc is None:
			sonuc = g
		elif islem == '+':
			sonuc = sonuc.union(g)
		elif islem == '-':
			sonuc = sonuc.difference(g)
		else:
			sonuc = sonuc.intersection(g)
		sonuc = duzelt(sonuc)
	return sonuc


def parcalar(g):
	if g.is_empty:
		return []
	if g.geom_type == 'Polygon':
		return [g]
	return [p for p in getattr(g, 'geoms', []) if p.geom_type == 'Polygon'] or [q for p in getattr(g, 'geoms', []) for q in parcalar(p)]


def yuvarla(halka, basamak=3):
	return [[round(x, basamak), round(y, basamak)] for x, y in halka]


def bolgeIsle(kaynak, tanim, varsayilan):
	g = ifadeHesapla(kaynak, tanim['ifade'])
	genislet = tanim.get('genislet', 0)
	if genislet:
		g = g.buffer(genislet, join_style=2)
	if tanim.get('karaKirp', True):
		g = g.intersection(kaynak.karaMaskesi())
	# ince serit artiklarini temizle (iki kaynagin sinirlari birebir cakismadiginda olusur); "acma" derece cinsinden
	# yaricaptir, farklar gibi serit uretmeye yatkin bolgelerde buyutulur
	acma = tanim.get('acma', 0.004)
	if acma > 0:
		g = duzelt(g.buffer(-acma).buffer(acma))
	g = g.simplify(tanim.get('tolerans', varsayilan['tolerans']), preserve_topology=True)
	minAlan = tanim.get('minAlan', varsayilan['minAlan'])
	minDelik = tanim.get('minDelik', varsayilan['minDelik'])
	# kucuk delikler (kucuk goller, kaynak artiklari) dolgu uzerinde leke gibi gorunur; yalnizca buyuk delikler tutulur
	poligonlar = [Polygon(p.exterior, [i for i in p.interiors if Polygon(i).area >= minDelik]) for p in parcalar(g) if p.area >= minAlan]
	if not poligonlar:
		if tanim.get('bosOlabilir'):
			return None, []
		raise SystemExit(f'{tanim["id"]}: bos geometri')
	merc = [shapely.transform(p, mercatorDizi) for p in poligonlar]
	enBuyuk = max(merc, key=lambda p: p.area)
	merkez = polylabel(enBuyuk, tolerance=0.002)
	yaricap = enBuyuk.boundary.distance(merkez)
	birlesik = unary_union(merc)
	bs = tanim.get('basamak', 3)
	x0, y0, x1, y1 = birlesik.bounds
	bx0, by0, bx1, by1 = enBuyuk.bounds
	return {
		'id': tanim['id'],
		'p': [[yuvarla(p.exterior.coords, bs)] + [yuvarla(i.coords, bs) for i in p.interiors] for p in merc],
		'kutu': [round(v, bs) for v in (x0, y0, x1, y1)],
		'anaKutu': [round(v, bs) for v in (bx0, by0, bx1, by1)],
		'merkez': [round(merkez.x, bs), round(merkez.y, bs)],
		'yaricap': round(yaricap, bs + 1),
		'alanDerece2': round(sum(p.area for p in poligonlar), 3),
		'alanKm2': round(sum(alanKm2(p) for p in poligonlar)),
	}, poligonlar


def alanKm2(g):
	# sinuzoidal (esit alanli) izdusumde yuzolcumu; ulke olceginde yuzde 0.5'ten iyi
	import numpy as np
	R = 6371.0088

	def sinus(xy):
		lat = np.radians(xy[:, 1])
		return np.column_stack([np.radians(xy[:, 0]) * np.cos(lat) * R, lat * R])

	return shapely.transform(g, sinus).area


def kontrolCiz(kartlar, uydu, cikti, panel=520):
	# Her kart kendi kutusuna (yuzde 18 pay) kirpilmis uydu panelinde, yari saydam dolgu ve beyaz sinirla cizilir
	from PIL import Image, ImageDraw
	bilgi = json.load(open(uydu + '.json', encoding='utf-8'))
	taban = Image.open(uydu + '.jpg').convert('RGB')
	olcek = 2 ** bilgi['zum']
	renkler = [(220, 40, 40), (40, 110, 230), (240, 190, 40), (40, 200, 110), (230, 230, 230), (190, 70, 210)]
	kol = min(5, len(kartlar))
	satir = math.ceil(len(kartlar) / kol)
	tuval = Image.new('RGB', (kol * panel, satir * panel), 'black')
	for i, kart in enumerate(kartlar):
		x0, y0, x1, y1 = kart['kutu']
		cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
		yari = max(x1 - x0, y1 - y0) * 0.59
		sol, ust_ = (cx - yari) * olcek - bilgi['karoX'] * 256, (cy - yari) * olcek - bilgi['karoY'] * 256
		boy = 2 * yari * olcek
		k = panel / boy
		im = taban.crop((int(sol), int(ust_), int(sol + boy), int(ust_ + boy))).resize((panel, panel)).convert('RGBA')
		ust = Image.new('RGBA', im.size, (0, 0, 0, 0))
		dr = ImageDraw.Draw(ust)

		def px(xy):
			return ((xy[0] * olcek - bilgi['karoX'] * 256 - sol) * k, (xy[1] * olcek - bilgi['karoY'] * 256 - ust_) * k)

		for j, b in enumerate(kart['bolgeler']):
			r = renkler[j % len(renkler)]
			for p in b['p']:
				dr.polygon([px(q) for q in p[0]], fill=r + (110,), outline=(255, 255, 255, 255))
				for delik in p[1:]:
					dr.polygon([px(q) for q in delik], fill=(0, 0, 0, 160))
			mx, my = px(b['merkez'])
			dr.ellipse([mx - 4, my - 4, mx + 4, my + 4], fill=(255, 255, 255, 255))
		im = Image.alpha_composite(im, ust)
		ImageDraw.Draw(im).text((8, 8), kart['id'], fill=(255, 255, 255, 255))
		tuval.paste(im.convert('RGB'), ((i % kol) * panel, (i // kol) * panel))
	tuval.save(cikti, quality=88)


def ana():
	ap = argparse.ArgumentParser()
	ap.add_argument('--tanim', required=True)
	ap.add_argument('--ohm', required=True)
	ap.add_argument('--hb', required=True)
	ap.add_argument('--ne', required=True)
	ap.add_argument('--cikti', required=True)
	ap.add_argument('--kontrol')
	ap.add_argument('--uydu')
	ap.add_argument('--kontrolKartlar', help='virgulle ayrilmis kart kimlikleri (bos: tumu)')
	a = ap.parse_args()
	tanim = json.load(open(a.tanim, encoding='utf-8'))
	varsayilan = {'tolerans': tanim.get('tolerans', 0.006), 'minAlan': tanim.get('minAlan', 0.004), 'minDelik': tanim.get('minDelik', 0)}
	kaynak = Kaynaklar(a.ohm, a.hb, a.ne, tanim['kutu'])
	kartlar = []
	for kart in tanim['kartlar']:
		bolgeler, alanlar = [], {}
		for b in kart['bolgeler']:
			veri, poligonlar = bolgeIsle(kaynak, b, varsayilan)
			kaynak.onbellek[('kart', f"{kart['id']}/{b['id']}")] = unary_union(poligonlar) if poligonlar else Polygon()
			if veri is None or b.get('gizli'):
				continue
			if b.get('yalnizAlan'):
				alanlar[b['id']] = veri['alanKm2']
				continue
			bolgeler.append(veri)
		if not bolgeler:
			print(f"{kart['id']:>8}: (gizli ara bloklar, {len(kart['bolgeler'])} bolge)")
			continue
		x0 = min(b['kutu'][0] for b in bolgeler)
		y0 = min(b['kutu'][1] for b in bolgeler)
		x1 = max(b['kutu'][2] for b in bolgeler)
		y1 = max(b['kutu'][3] for b in bolgeler)
		kartlar.append({'id': kart['id'], 'kutu': [x0, y0, x1, y1], 'bolgeler': bolgeler, **({'alanlar': alanlar} if alanlar else {})})
		print(f"{kart['id']:>8}: " + ', '.join(f"{b['id']} ({sum(len(r) for p in b['p'] for r in p)} nokta, {b['alanDerece2']} der2)" for b in bolgeler))
	json.dump({'birim': 'Web Mercator dunya birimi (0-256)', 'kartlar': kartlar,
			   'ohmEtiketleri': kaynak.etiketler, 'kaynaklar': tanim.get('kaynaklar', [])},
			  open(a.cikti, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
	if a.kontrol and a.uydu:
		secili = [k for k in kartlar if not a.kontrolKartlar or k['id'] in a.kontrolKartlar.split(',')]
		kontrolCiz(secili, a.uydu, a.kontrol)


if __name__ == '__main__':
	ana()
