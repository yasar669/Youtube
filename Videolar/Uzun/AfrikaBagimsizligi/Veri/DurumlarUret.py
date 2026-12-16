# Afrika videosu: harita bolgelerinin tarihe gore dolgu durumlarini uretir (Remotion/Public/Videolar/AfrikaBagimsizligi/Durumlar.json).
# Girdiler: Veri/Bagimsizlik.json (bagimsizlik tarihleri, kaynakli) ve Veri/Bayraklar.json (bayrak dosyalari ve kullanim tarihleri).
# Dolgu turleri:
#   bayrak  : bayrak resmi (dosya, oran)
#   azinlik : sade koyu dolgu. Guney Afrika 1928-1994 ve Rodezya UDI bayraklari bugun irkci gruplarca simge olarak
#             kullanildigi icin gosterilmez (tasarim karari); Namibya'daki Guney Afrika yonetimi de ayni dolguyla verilir.
#   notr    : tarafsiz gri (Bati Sahra 1976 sonrasi; Libya'nin BM gecis yonetimi; Ingiliz-Misir kondominyumu)
# Kullanim: python3 -I Videolar/Uzun/AfrikaBagimsizligi/Veri/DurumlarUret.py
import json
from pathlib import Path

KOK = Path(__file__).resolve().parents[4]
VERI = Path(__file__).resolve().parent
bag = json.load(open(VERI / 'Bagimsizlik.json', encoding='utf-8'))
bay = json.load(open(VERI / 'Bayraklar.json', encoding='utf-8'))

def tarih(t):
	if t is None:
		return None
	t = str(t)
	return t if len(t) == 10 else (t + '-01' if len(t) == 7 else t + '-01-01')

def oran(b):
	return b.get('oran') or 1.5

def bayrak(dosya, o=1.5, ad=None):
	d = {'tur': 'bayrak', 'dosya': dosya, 'oran': o}
	if ad:
		d['ad'] = ad
	return d

GUC = {
	'GBR': bayrak('Ortak/Bayrak/BirlesikKrallikBayragi.png', 1280 / 768, 'Britain'),
	'FRA': bayrak('Ortak/Bayrak/Afrika/FransaBayragi1794.svg', 1.5, 'France'),
	'PRT': bayrak('Ortak/Bayrak/Afrika/PortekizBayragi1911.svg', 1.5, 'Portugal'),
	'BEL': bayrak('Ortak/Bayrak/Afrika/BelcikaBayragi1831.svg', 15 / 13, 'Belgium'),
	'ESP': bayrak('Ortak/Bayrak/Afrika/IspanyaSivilBayragi.svg', 1.5, 'Spain'),
	'ITA': bayrak('Ortak/Bayrak/Afrika/ItalyaBayragi1946.svg', 1.5, 'Italy'),
}
GUC1914 = {
	'GBR': GUC['GBR'], 'FRA': GUC['FRA'], 'BEL': GUC['BEL'],
	'PRT': bayrak('Ortak/Bayrak/Afrika/PortekizBayragi1911.svg', 1.5, 'Portugal'),
	'DEU': bayrak('Ortak/Bayrak/Afrika/AlmanImparatorluguBayragi1867.svg', 1.5, 'Germany'),
	'ITA': bayrak('Ortak/Bayrak/Afrika/ItalyaKralligiBayragi1861.svg', 1.5, 'Italy'),
	'ESP': bayrak('Ortak/Bayrak/Afrika/IspanyaBayragi1843.svg', 1.5, 'Spain'),
}
GUC1880 = {
	'GBR': GUC['GBR'], 'FRA': GUC['FRA'],
	'PRT': bayrak('Ortak/Bayrak/Afrika/PortekizBayragi1830.svg', 1.5, 'Portugal'),
	'ESP': bayrak('Ortak/Bayrak/Afrika/IspanyaBayragi1843.svg', 1.5, 'Spain'),
	'OSM': bayrak('Ortak/Bayrak/Afrika/OsmanliBayragi1844.svg', 1.5, 'Ottoman Empire'),
}
AZINLIK_ZAF = {'tur': 'azinlik', 'etiket': 'White-minority rule'}
AZINLIK_NAM = {'tur': 'azinlik', 'etiket': 'South African rule'}
AZINLIK_RHO = {'tur': 'azinlik', 'etiket': 'Rhodesia (unrecognised)'}

ulkeBayrak = {u['adm0']: u for u in bay['ulkeler']}
ulkeBag = {u['adm0']: u for u in bag['ulkeler']}

def ulkeOlaylari(adm0):
	# bagimsizliktan sonraki bayrak olaylari: [(tarih, dolgu)]
	u = ulkeBayrak[adm0]
	olay = []
	bb = u.get('bagimsizlikBayragi')
	if bb:
		olay.append((tarih(u['bagimsizlik']) or tarih(bb.get('bas')), bayrak(bb['dosya'], oran(bb))))
	bugun = u.get('bugunkuBayrak')
	for ara in u.get('araBayraklar', []):
		if ara.get('bas'):
			olay.append((tarih(ara['bas']), bayrak(ara['dosya'], oran(ara))))
		if ara.get('bit'):
			geri = bugun if bugun and tarih(bugun.get('bas')) and tarih(bugun['bas']) <= tarih(ara['bit']) else bb
			if geri:
				olay.append((tarih(ara['bit']), bayrak(geri['dosya'], oran(geri))))
	if bugun and bugun.get('bas'):
		olay.append((tarih(bugun['bas']), bayrak(bugun['dosya'], oran(bugun))))
	olay.sort(key=lambda x: x[0])
	# bagimsizliktan once kabul edilmis bayraklar (ornegin 1954 Somali vesayet bayragi) hakim guc doneminde gosterilmez
	ilk = tarih(u.get('bagimsizlik'))
	if ilk:
		olay = [(max(t, ilk), v) for t, v in olay]
	return olay

BAS = '1900-01-01'
d = {}

def koy(bolge, olaylar):
	tekil = []
	for t, v in sorted(olaylar, key=lambda x: x[0]):
		if tekil and tekil[-1]['bas'] == t:
			tekil[-1] = {'bas': t, 'dolgu': v}
		else:
			tekil.append({'bas': t, 'dolgu': v})
	# ayni dolgu art arda gelirse tekrar gecis olmasin
	sade = []
	for e in tekil:
		if sade and sade[-1]['dolgu'] == e['dolgu']:
			continue
		sade.append(e)
	d[bolge] = sade

KIMDEN = {
	'GBR': ['BWA', 'GMB', 'GHA', 'KEN', 'LSO', 'MWI', 'MUS', 'NGA', 'SYC', 'SLE', 'SWZ', 'UGA', 'ZMB'],
	'FRA': ['DZA', 'BEN', 'BFA', 'CMR', 'CAF', 'TCD', 'COM', 'COG', 'CIV', 'DJI', 'GAB', 'GIN', 'MDG', 'MRT', 'MAR', 'NER', 'TGO', 'TUN'],
	'PRT': ['AGO', 'CPV', 'GNB', 'MOZ', 'STP'],
	'BEL': ['COD', 'RWA', 'BDI'],
	'ESP': ['GNQ'],
}
for guc, liste in KIMDEN.items():
	for k in liste:
		olay = [(BAS, GUC[guc])] + ulkeOlaylari(k)
		koy(k, olay)

# Mali Federasyonu: Senegal ve Mali 20 Haziran 1960'ta birlikte bagimsiz (federasyon bayragi)
for k in ['SEN', 'MLI']:
	koy(k, [(BAS, GUC['FRA'])] + ulkeOlaylari(k) + [('1960-06-20', bayrak('Ortak/Bayrak/Afrika/MaliBayragi1959.svg', 1.5))])
koy('SEN', [(e['bas'], e['dolgu']) for e in d['SEN']] + [('1960-08-20', bayrak(ulkeBayrak['SEN']['bugunkuBayrak']['dosya'], oran(ulkeBayrak['SEN']['bugunkuBayrak'])))])

somali = ulkeOlaylari('SOM')
koy('SOM', [(BAS, GUC['ITA'])] + somali)
koy('SOL', [(BAS, GUC['GBR']), ('1960-06-26', somali[0][1])] + somali)
kamerun = ulkeOlaylari('CMR')
koy('CMRG', [(BAS, GUC['GBR'])] + [(t, v) for t, v in kamerun if t >= '1961-10-01'])
tanzanya = bayrak(ulkeBayrak['TZA']['bugunkuBayrak']['dosya'], oran(ulkeBayrak['TZA']['bugunkuBayrak']))
koy('TZA', [(BAS, GUC['GBR']), ('1961-12-09', bayrak('Ortak/Bayrak/Afrika/TanganyikaBayragi1961.svg', 1.5)), ('1964-04-26', tanzanya)])
koy('ZNZ', [(BAS, GUC['GBR']), ('1963-12-10', bayrak('Ortak/Bayrak/Afrika/ZanzibarBayragi1963.svg', 1.5)),
	('1964-01-12', bayrak('Ortak/Bayrak/Afrika/ZanzibarBayragi1964.svg', 1.5)), ('1964-04-26', tanzanya)])
etiyopya = ulkeOlaylari('ETH')
koy('ETH', [(BAS, bayrak('Ortak/Bayrak/Afrika/EtiyopyaBayragi1941.svg', 1.5))] + [(t, v) for t, v in etiyopya if t >= '1941-05-05'])
koy('ERI', [(BAS, GUC['GBR'])] + [(max(t, '1952-09-15'), v) for t, v in d['ETH'] and [(e['bas'], e['dolgu']) for e in d['ETH']] if t < '1993-05-24'] + ulkeOlaylari('ERI'))
sudan = ulkeOlaylari('SDN')
KONDOMINYUM = {'tur': 'notr', 'etiket': 'Anglo-Egyptian rule'}
koy('SDN', [(BAS, KONDOMINYUM)] + sudan)
koy('SDS', [(BAS, KONDOMINYUM)] + [(t, v) for t, v in sudan if t < '2011-07-09'] + ulkeOlaylari('SDS'))
koy('LBY', [(BAS, {'tur': 'notr', 'etiket': 'British and French administration'})] + ulkeOlaylari('LBY'))
koy('SAH', [(BAS, GUC['ESP']), ('1976-02-26', {'tur': 'notr', 'etiket': 'Status disputed'})])
koy('NAM', [(BAS, AZINLIK_NAM)] + ulkeOlaylari('NAM'))
koy('ZAF', [(BAS, AZINLIK_ZAF), ('1994-04-27', bayrak(ulkeBayrak['ZAF']['bugunkuBayrak']['dosya'], oran(ulkeBayrak['ZAF']['bugunkuBayrak'])))])
koy('ZWE', [(BAS, GUC['GBR']), ('1965-11-11', AZINLIK_RHO)] + ulkeOlaylari('ZWE'))
misir = ulkeOlaylari('EGY')
koy('EGY', [(BAS, bayrak('Ortak/Bayrak/Afrika/MisirKralligiBayragi1923.svg', 1.5))] + [(t, v) for t, v in misir if t >= '1923-12-10'])
koy('LBR', [(BAS, bayrak('Ortak/Bayrak/Afrika/LiberyaBayragi1847.svg', 19 / 10))])
for bolge, guc in [('AV-FRA-REU', 'FRA'), ('AV-FRA-MYT', 'FRA'), ('AV-ESP-KAN', 'ESP'), ('AV-ESP-CEU', 'ESP'), ('AV-ESP-MEL', 'ESP'), ('AV-PRT-MAD', 'PRT'), ('AV-GBR-SHN', 'GBR')]:
	koy(bolge, [(BAS, GUC[guc])])

# 1914 ve 1880 kartlari: bolge kimligindeki gucle doldurulur; bagimsiz Afrika devletleri kendi bayraklariyla
kart1914 = {}
sinir = json.load(open(KOK / 'Remotion/Public/Videolar/AfrikaBagimsizligi/Sinirlar.json', encoding='utf-8'))
for k in sinir['kartlar']:
	if k['id'] == 'Y1914':
		for b in k['bolgeler']:
			kod = b['id'].split('-')[1]
			if b['id'] == '1914-BAG-Liberya':
				kart1914[b['id']] = bayrak('Ortak/Bayrak/Afrika/LiberyaBayragi1847.svg', 19 / 10, 'Liberia')
			elif b['id'] == '1914-BAG-Etiyopya':
				kart1914[b['id']] = bayrak('Ortak/Bayrak/Afrika/EtiyopyaBayragi1897.svg', 1.5, 'Ethiopia')
			elif kod == 'GBREGY':
				kart1914[b['id']] = KONDOMINYUM
			else:
				kart1914[b['id']] = GUC1914[kod]
kart1880 = {}
for k in sinir['kartlar']:
	if k['id'] == 'Y1880':
		for b in k['bolgeler']:
			kod = b['id'].split('-')[1]
			if kod == 'BAG':
				kart1880[b['id']] = {'tur': 'afrika'}  # Afrikali devletler: ayri dolgu yok, ortak sicak ton
			else:
				kart1880[b['id']] = GUC1880[kod]

# Bagimsiz devlet sayaci olaylari (Arastirma/BagimsizlikTablosu.md sayim yontemi)
sayac = []
for u in bag['ulkeler']:
	t = tarih(u['tarih'])
	if u['adm0'] in ('ETH',):
		t = '1800-01-01'
	if t:
		sayac.append([t, 1])
sayac = [s for s in sayac if s[0] != tarih('1960-06-20')] + [['1960-06-20', 1], ['1960-08-20', 1]]  # Mali Federasyonu tek, ayrilikta iki
sayac.append(['1963-12-10', 1])  # Zanzibar
sayac.append(['1964-04-26', -1])  # Tanganyika ve Zanzibar birlesir
sayac.sort()

# Etiket: yalnizca bagimsizlik (somurge, notr veya azinlik dolgusundan kendi bayragina gecis), birlesme ve ayrilma anlari.
# Bagimsizliktan sonraki bayrak tasarimi degisiklikleri etiketlenmez.
GUC_DOSYALARI = {v['dosya'] for v in GUC.values()}
for k, olaylar in d.items():
	for i, e in enumerate(olaylar):
		onceki = olaylar[i - 1]['dolgu'] if i > 0 else None
		v = e['dolgu']
		if i > 0 and v.get('tur') == 'bayrak' and v.get('dosya') not in GUC_DOSYALARI and (onceki.get('tur') in ('notr', 'azinlik') or onceki.get('dosya') in GUC_DOSYALARI):
			e['etiket'] = True
# Eritre 1952 (Etiyopya ile federasyon) ve Guney Sudan 1956 (Sudan'in bagimsizligi) bu bolgelerin kendi bagimsizligi degildir
for k, t in [('ERI', '1952-09-15'), ('SDS', '1956-01-01')]:
	for e in d[k]:
		if e['bas'] == t:
			e.pop('etiket', None)
for k, t in [('TZA', '1964-04-26'), ('ERI', '1993-05-24'), ('SDS', '2011-07-09')]:
	for e in d[k]:
		if e['bas'] == t:
			e['etiket'] = True

# Eksik bayrak dosyasi: gecici olarak notr dolgu (uyari yazilir; yayin oncesi eksik kalmamali)
eksik = set()
def denetle(v):
	if v.get('tur') == 'bayrak' and not (KOK / 'Remotion/Public' / v['dosya']).exists():
		eksik.add(v['dosya'])
		return {'tur': 'notr', 'etiket': 'eksik'}
	return v
for k in d:
	for e in d[k]:
		e['dolgu'] = denetle(e['dolgu'])
kart1914 = {k: denetle(v) for k, v in kart1914.items()}
kart1880 = {k: denetle(v) for k, v in kart1880.items()}
if eksik:
	print('UYARI eksik bayrak:', len(eksik))
cikti = {'bolgeler': d, 'kart1914': kart1914, 'kart1880': kart1880, 'sayac': sayac}
yol = KOK / 'Remotion/Public/Videolar/AfrikaBagimsizligi/Durumlar.json'
json.dump(cikti, open(yol, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
toplam = lambda gun: sum(v for t, v in sayac if t <= gun)
print('bolge', len(d), '| 1950 sonu', toplam('1950-12-31'), '| 1960 sonu', toplam('1960-12-31'), '| 1980 sonu', toplam('1980-12-31'), '| 2011 sonu', toplam('2011-12-31'))
