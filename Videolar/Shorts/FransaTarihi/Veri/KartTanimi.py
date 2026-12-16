# Fransa Shorts'unun sinir kartlarini tanimlar ve Araclar/TarihiSinirlar.py'nin okudugu Kartlar.json'u uretir.
# Kurgu: bugunku "altigen" (l'Hexagone) parca parca, katilis tarihine gore dolar. Her kartta:
#   fransa  : o tarihte Fransiz tacina (kral ve kraliyet ailesinin apanajlari) ya da Fransiz devletine bagli topraklar
#   yeni    : bir onceki karta gore katilan parca (animasyonda disaridan gelip yerine oturur)
#   kayip   : bir onceki karta gore kaybedilen parca (animasyonda kopup gider)
#   rakipler: ayni toprak icindeki baska guclar (Ingiltere, Burgonya, Habsburg, Almanya, isgal)
#   icHedef : fransa ile bugunku metropol Fransa'nin kesisiminin alani (yuzde gostergesi icin, yalnizca alan)
# 1648 oncesi: tarihi eyaletler bugunku illerden (Natural Earth) yaklasik kurulur; 987 ve 1154 kraliyet topraklari elle
# cizilmis yaklasik cokgenlerdir. 1648'den itibaren sinirlar OpenHistoricalMap'ten (CC0) birebir alinir.
# Kaynaklar ve yaklasimlar: ../Arastirma/Bulgular.md, ../Arastirma/GorselKaynaklar.md
# Kullanim: python3 KartTanimi.py  (Kartlar.json'u ayni klasore yazar)
import json
from pathlib import Path

KUTU_FR = 'kutu:-6,41,10,52'


def il(*adlar):
	return [f'ne1:{a}@FRA' for a in adlar]


# Tarihi eyaletler -> bugunku iller (yaklasik; 1790'da iller buyuk olcude eski eyaletlerden kuruldu)
EYALET = {
	'IDF': il('Paris', 'Hauts-de-Seine', 'Seine-Saint-Denis', 'Val-de-Marne', 'Essonne', 'Yvelines', "Val-d'Oise", 'Seien-et-Marne', 'Oise'),
	'ORLEANAIS': il('Loiret', 'Loir-et-Cher', 'Eure-et-Loir'),
	'BERRY': il('Cher', 'Indre'),
	'NORMANDIE': il('Seine-Maritime', 'Eure', 'Calvados', 'Manche', 'Orne'),
	'MAINE': il('Sarthe', 'Mayenne'),
	'ANJOU': il('Maine-et-Loire'),
	'TOURAINE': il('Indre-et-Loire'),
	'PICARDIE': il('Somme', 'Aisne'),
	'ARTOIS': il('Pas-de-Calais'),
	'FLANDRE': il('Nord'),
	'CHAMPAGNE': il('Marne', 'Aube', 'Haute-Marne', 'Ardennes'),
	'BOURGOGNE': il("Côte-d'Or", 'Saône-et-Loire', 'Yonne'),
	'NIVERNAIS': il('Nièvre'),
	'BOURBONNAIS': il('Allier'),
	'AUVERGNE': il('Puy-de-Dôme', 'Cantal'),
	'LIMOUSIN': il('Creuse', 'Haute-Vienne', 'Corrèze'),
	'POITOU': il('Vienne', 'Deux-Sèvres', 'Vendée'),
	'AUNIS_SAINTONGE': il('Charente-Maritime'),
	'ANGOUMOIS': il('Charente'),
	'GUYENNE': il('Gironde', 'Dordogne', 'Lot-et-Garonne', 'Lot', 'Aveyron', 'Tarn-et-Garonne'),
	'GASCOGNE': il('Landes', 'Gers', 'Hautes-Pyrénées'),
	'LANGUEDOC': il('Haute-Garonne', 'Tarn', 'Aude', 'Hérault', 'Gard', 'Lozère', 'Ardèche', 'Haute-Loire'),
	'LANGUEDOC_DOGU': il('Aude', 'Hérault', 'Gard'),
	'FOIX': il('Ariège'),
	'BEARN': il('Pyrénées-Atlantiques'),
	'LYONNAIS': il('Rhône', 'Loire'),
	'DAUPHINE': il('Isère', 'Drôme', 'Hautes-Alpes'),
	'BRETAGNE': il('Finistère', "Côtes-d'Armor", 'Morbihan', 'Ille-et-Vilaine', 'Loire-Atlantique'),
	'BRESSE': il('Ain'),
	'FRANCHE_COMTE': il('Doubs', 'Jura', 'Haute-Saône'),
	'ALSACE_MOSELLE': il('Bas-Rhin', 'Haute-Rhin', 'Moselle'),
}

# Elle cizilmis yaklasik cokgenler (boylam, enlem)
COKGEN = {
	# Hugues Capet'nin dogrudan topraklari (987): Ile-de-France ve Orleanais cekirdegi (gercekte parcali)
	'D987': [(1.70, 49.20), (2.45, 49.30), (2.95, 49.30), (3.05, 48.85), (2.75, 48.45), (2.35, 47.95), (2.05, 47.75),
			 (1.65, 47.80), (1.50, 48.25), (1.62, 48.80)],
	# Louis VII donemi (1154) kraliyet topraklari: Ile-de-France, Orleanais, Gatinais, Sens, Bourges cevresi, Fransiz Vexin
	'D1154': [(1.60, 49.30), (2.60, 49.45), (3.10, 49.45), (3.45, 48.90), (3.50, 48.20), (3.05, 47.75), (2.75, 46.95),
			  (2.20, 46.80), (1.85, 47.25), (1.40, 47.80), (1.40, 48.40), (1.55, 48.90)],
	# Calais bolgesi (Pale of Calais, 1347-1558)
	'CALAIS': [(1.62, 50.98), (2.05, 51.03), (2.12, 50.85), (1.90, 50.76), (1.62, 50.84)],
	# Tende ve La Brigue (yukari Roya vadisi; 1947'de Fransa'ya gecti)
	'TENDE': [(7.45, 44.03), (7.56, 43.99), (7.71, 44.03), (7.72, 44.16), (7.57, 44.15), (7.47, 44.11)],
	# 1940 isgal bolgesi: ayrim cizgisinin (ligne de demarcation) bilinen noktalarindan gecen yaklasik cokgen
	'ISGAL1940': [(-7.0, 42.9), (-1.40, 42.9), (-1.40, 43.04), (-1.24, 43.16), (-0.77, 43.49), (-0.50, 43.89), (-0.25, 44.55),
				  (-0.24, 44.92), (0.16, 45.65), (0.40, 45.95), (0.55, 46.35), (0.68, 46.80), (1.00, 47.12), (2.07, 47.22),
				  (3.33, 46.57), (4.12, 46.45), (4.86, 46.78), (5.49, 46.95), (5.97, 46.14), (6.25, 46.30), (7.20, 47.00),
				  (10.0, 47.6), (10.0, 52.0), (-7.0, 52.0)],
}


def cokgen(ad):
	return 'poligon:' + ';'.join(f'{x},{y}' for x, y in COKGEN[ad])


def birlesim(*parcalar):
	# blok adlarini (kart:BLOK/...) veya hazir terimleri "+" ile birlestirir
	terimler = []
	for p in parcalar:
		t = f'kart:BLOK/{p}' if p in BLOK_ADLARI else p
		terimler.append(t if not terimler else '+' + t.lstrip('+'))
	return terimler


def fark(terimler, *cikanlar):
	return terimler + ['-' + (f'kart:BLOK/{c}' if c in BLOK_ADLARI else c) for c in cikanlar]


# Gizli ara bloklar: sadelestirme ve serit temizleme kapali (komsu iller birebir birlessin)
bloklar = [{'id': ad, 'ifade': ['+' + t if i else t for i, t in enumerate(terimler)], 'gizli': True, 'tolerans': 0, 'acma': 0}
		   for ad, terimler in EYALET.items()]
bloklar += [
	# Provence'in Alpes-Maritimes'teki payi (Grasse cevresi): 1860 oncesi Fransa siniriyla (Var nehri) kesilir
	{'id': 'PROVENCE', 'ifade': ['ne1:Alpes-Maritimes@FRA', '&ohm:2913644', '+ne1:Bouches-du-Rhône@FRA', '+ne1:Var@FRA',
								 '+ne1:Alpes-de-Haute-Provence@FRA'], 'gizli': True, 'tolerans': 0, 'acma': 0},
	{'id': 'CALAIS', 'ifade': [cokgen('CALAIS')], 'gizli': True, 'tolerans': 0, 'acma': 0},
	{'id': 'PONTHIEU', 'ifade': ['ne1:Somme@FRA', '&kutu:1.3,49.95,2.05,50.4'], 'gizli': True, 'tolerans': 0, 'acma': 0},
	{'id': 'LABOURD', 'ifade': ['ne1:Pyrénées-Atlantiques@FRA', '&kutu:-1.9,43.2,-1.05,43.6'], 'gizli': True, 'tolerans': 0, 'acma': 0},
	{'id': 'D987', 'ifade': [cokgen('D987')], 'gizli': True, 'tolerans': 0, 'acma': 0},
	{'id': 'D1154', 'ifade': [cokgen('D1154')], 'gizli': True, 'tolerans': 0, 'acma': 0},
]
BLOK_ADLARI = {b['id'] for b in bloklar}

# Ingiliz Guyenne'i (1259 Paris Antlasmasi'ndan 1337'ye; yaklasik: Gironde, Landes, Labourd)
bloklar.append({'id': 'GUYENNE_ING', 'ifade': ['ne1:Gironde@FRA', '+ne1:Landes@FRA', '+kart:BLOK/LABOURD'],
				'gizli': True, 'tolerans': 0, 'acma': 0})
BLOK_ADLARI.add('GUYENNE_ING')

# Kartlarin "fransa" ifadeleri (sirali)
F = {}
F['K987'] = birlesim('D987')
F['K1154'] = birlesim('D1154')
F['K1214'] = birlesim('D1154', 'IDF', 'ORLEANAIS', 'BERRY', 'NORMANDIE', 'MAINE', 'ANJOU', 'TOURAINE', 'PICARDIE', 'ARTOIS')
# 1224: Louis VIII Poitou, Saintonge ve Aunis'i Ingiltere'den alir; 1229 Paris Antlasmasi: Beziers-Carcassonne ve
# Nimes-Beaucaire senesallikleri (dogu Languedoc) taca gecer
F['K1229'] = fark(birlesim('kart:K1214/fransa', 'POITOU', 'AUNIS_SAINTONGE', 'LANGUEDOC_DOGU'), 'GUYENNE_ING')
# 1271: Toulouse kontlugu (bati Languedoc) ve Auvergne taca gecer
F['K1271'] = fark(birlesim('kart:K1229/fransa', 'LANGUEDOC', 'AUVERGNE'), 'GUYENNE_ING')
F['K1314'] = fark(birlesim('kart:K1271/fransa', 'CHAMPAGNE', 'LYONNAIS', 'ANGOUMOIS'), 'GUYENNE_ING')
# 1347: Crecy (1346) sonrasi Ingiltere Calais'yi alir
F['K1347'] = fark(birlesim('kart:K1314/fransa'), 'GUYENNE_ING', 'CALAIS')
F['K1349'] = fark(birlesim('kart:K1347/fransa', 'DAUPHINE'), 'GUYENNE_ING', 'CALAIS')
ING1360 = birlesim('GUYENNE', 'GASCOGNE', 'POITOU', 'AUNIS_SAINTONGE', 'ANGOUMOIS', 'ne1:Haute-Vienne@FRA', 'ne1:Corrèze@FRA',
				   'CALAIS', 'PONTHIEU', 'LABOURD')
F['K1360'] = fark(birlesim('kart:K1349/fransa'), 'kart:K1360/ingiltere')
KRALLIK = birlesim('IDF', 'ORLEANAIS', 'BERRY', 'NORMANDIE', 'MAINE', 'ANJOU', 'TOURAINE', 'PICARDIE', 'ARTOIS', 'CHAMPAGNE',
				   'BOURGOGNE', 'NIVERNAIS', 'BOURBONNAIS', 'AUVERGNE', 'LIMOUSIN', 'POITOU', 'AUNIS_SAINTONGE', 'ANGOUMOIS',
				   'GUYENNE', 'GASCOGNE', 'LANGUEDOC', 'LYONNAIS', 'DAUPHINE', 'LABOURD')
# 1380: V. Charles'in geri alislari; Ingiltere'ye kiyi Guyenne'i ve Calais kalir. Burgonya 1363'ten beri kraliyet ailesinin
# apanaji (tac sayilir); Artois ve Nevers Flandre kontunun elinde
F['K1380'] = fark(KRALLIK, 'GUYENNE_ING', 'CALAIS', 'NIVERNAIS', 'ARTOIS')
ING1420 = birlesim('NORMANDIE', 'MAINE', 'IDF', 'ne1:Eure-et-Loir@FRA', 'ne1:Gironde@FRA', 'ne1:Landes@FRA', 'LABOURD', 'CALAIS')
BUR1420 = birlesim('BOURGOGNE', 'FLANDRE', 'ARTOIS', 'PICARDIE', 'CHAMPAGNE', 'NIVERNAIS')
F['K1420'] = fark(KRALLIK, 'kart:K1420/ingiltere', 'kart:K1420/burgonya')
BUR1453 = birlesim('BOURGOGNE', 'FLANDRE', 'ARTOIS', 'PICARDIE', 'NIVERNAIS')
F['K1453'] = fark(KRALLIK, 'kart:K1453/burgonya', 'CALAIS')
HABS1477 = birlesim('FLANDRE', 'ARTOIS', 'FRANCHE_COMTE')
F['K1477'] = fark(birlesim('kart:K1453/fransa', 'BOURGOGNE', 'PICARDIE', 'NIVERNAIS'), 'CALAIS')
F['K1481'] = birlesim('kart:K1477/fransa', 'PROVENCE')
F['K1532'] = birlesim('kart:K1481/fransa', 'BRETAGNE')
F['K1558'] = birlesim('kart:K1532/fransa', 'CALAIS')
F['K1601'] = birlesim('kart:K1558/fransa', 'BRESSE')
F['K1620'] = birlesim('kart:K1601/fransa', 'BEARN', 'FOIX')
OHM = {'K843': 2750107, 'K1648': 2810169, 'K1659': 2955284, 'K1678': 2955282, 'K1681': 2957802, 'K1766': 2815505,
	   'K1768': 2810436, 'K1791': 2810437, 'K1812': 2696587, 'K1815': 2913644, 'K1860': 2747010, 'K1871': 2696298,
	   'K1918': 2696299, 'K1944': 2696301, 'K1947': 2692931, 'K2026': 2826451}
for k, r in OHM.items():
	F[k] = [f'ohm:{r}'] + (['&kutu:-12,35.5,22,57'] if k in ('K843', 'K1812') else ['&' + KUTU_FR])
# 1670-1697 arasi Lorraine Dukaligi Fransiz isgalindeydi ama ilhak edilmedi (1697 Ryswick ile dukaya iade); OHM bu yillarda
# dukaligi Fransa'ya katiyor. Kartlarda tac topraklari gosterildigi icin dukalik (1718-1766 siniri) cikarilir; 1766'da katilir.
for k in ('K1678', 'K1681'):
	F[k] = F[k] + ['-ohm:2815359']
F['K1940'] = fark(birlesim('kart:K1918/fransa'), cokgen('ISGAL1940'), 'ALSACE_MOSELLE')

SIRA = ['K843', 'K987', 'K1154', 'K1214', 'K1229', 'K1271', 'K1314', 'K1347', 'K1349', 'K1360', 'K1380', 'K1420', 'K1429', 'K1453', 'K1477', 'K1481',
		'K1532', 'K1558', 'K1601', 'K1620', 'K1648', 'K1659', 'K1678', 'K1681', 'K1766', 'K1768', 'K1791', 'K1812', 'K1815',
		'K1860', 'K1871', 'K1918', 'K1940', 'K1944', 'K1947', 'K2026']
F['K1429'] = ['kart:K1420/fransa']

RAKIP = {
	'K1154': [('ingiltere', ['ohm:2892369'])],
	'K1214': [('ingiltere', ['ohm:2892852', '&kutu:-6,42.7,3.0,47.4', '-kart:K1214/fransa'])],
	'K1229': [('ingiltere', ['kart:BLOK/GUYENNE_ING'])],
	'K1271': [('ingiltere', ['kart:BLOK/GUYENNE_ING'])],
	'K1314': [('ingiltere', ['kart:BLOK/GUYENNE_ING'])],
	'K1347': [('ingiltere', ['kart:BLOK/GUYENNE_ING', '+kart:BLOK/CALAIS'])],
	'K1349': [('ingiltere', ['kart:BLOK/GUYENNE_ING', '+kart:BLOK/CALAIS'])],
	'K1360': [('ingiltere', ING1360)],
	'K1380': [('ingiltere', ['kart:BLOK/GUYENNE_ING', '+kart:BLOK/CALAIS'])],
	'K1420': [('ingiltere', ING1420), ('burgonya', BUR1420)],
	'K1429': [('ingiltere', ['kart:K1420/ingiltere']), ('burgonya', ['kart:K1420/burgonya'])],
	'K1453': [('ingiltere', ['kart:BLOK/CALAIS']), ('burgonya', BUR1453)],
	'K1477': [('ingiltere', ['kart:BLOK/CALAIS']), ('habsburg', HABS1477)],
	'K1481': [('ingiltere', ['kart:BLOK/CALAIS']), ('habsburg', HABS1477)],
	'K1532': [('ingiltere', ['kart:BLOK/CALAIS']), ('habsburg', HABS1477)],
	'K1871': [('almanya', birlesim('ALSACE_MOSELLE'))],
	'K1940': [('isgal', fark(['kart:K1918/fransa', '&' + cokgen('ISGAL1940')], 'ALSACE_MOSELLE')), ('almanya', birlesim('ALSACE_MOSELLE'))],
}
# Kagit ustundeki krallik (843 Bati Frankya, 987 Fransa Krallgi): yalnizca kesikli sinir olarak cizilir
KRALLIK_CIZGI = {'K987': ['ohm:2750108', '&kutu:-12,35.5,22,57']}

kartlar = [
	{'id': 'ZEMIN', 'bolgeler': [
		{'id': 'kara', 'ifade': ['kutu:-12,35.5,22,57'], 'tolerans': 0.012, 'minAlan': 0.02, 'minDelik': 0.05},
		{'id': 'hedef', 'ifade': ['ohm:2826451', '&' + KUTU_FR], 'minDelik': 0.02},
	]},
	{'id': 'BLOK', 'bolgeler': bloklar},
]
onceki = None
for k in SIRA:
	bolgeler = []
	# rakipler, kendi kartinin fransa bolgesine atif yapmiyorsa fransa'dan once hesaplanir (fransa ifadesi rakibe atif
	# yapabilir); atif yapiyorsa sonra
	rakipler = [{'id': ad, 'ifade': ifade, 'minDelik': 0.02, 'bosOlabilir': True} for ad, ifade in RAKIP.get(k, [])]
	sonra = [r for r in rakipler if any(t.lstrip('+-&') == f'kart:{k}/fransa' for t in r['ifade'])]
	bolgeler += [r for r in rakipler if r not in sonra]
	bolgeler.append({'id': 'fransa', 'ifade': F[k], 'minDelik': 0.02})
	bolgeler += sonra
	if k in KRALLIK_CIZGI:
		bolgeler.append({'id': 'krallik', 'ifade': KRALLIK_CIZGI[k], 'minDelik': 0.05})
	if onceki:
		bolgeler.append({'id': 'yeni', 'ifade': [f'kart:{k}/fransa', f'-kart:{onceki}/fransa'], 'acma': 0.02, 'minAlan': 0.01,
						 'bosOlabilir': True})
		bolgeler.append({'id': 'kayip', 'ifade': [f'kart:{onceki}/fransa', f'-kart:{k}/fransa'], 'acma': 0.02, 'minAlan': 0.01,
						 'bosOlabilir': True})
	bolgeler.append({'id': 'icHedef', 'ifade': [f'kart:{k}/fransa', '&kart:ZEMIN/hedef'], 'yalnizAlan': True, 'acma': 0,
					 'tolerans': 0, 'bosOlabilir': True})
	kartlar.append({'id': k, 'bolgeler': bolgeler})
	onceki = k

tanim = {
	'aciklama': 'Fransa Shorts sinir kartlari (KartTanimi.py ile uretilir; elle duzenlemeyin)',
	'kutu': [-12, 35.5, 22, 57],
	'tolerans': 0.004,
	'minAlan': 0.004,
	'minDelik': 0,
	'kaynaklar': [
		'OpenHistoricalMap (CC0): Fransa/Bati Frankya/Angevin sinir iliskileri, 843-bugun',
		'Natural Earth 10m (kamu mali): kara, gol, Fransiz illeri (1648 oncesi eyaletlerin yaklasik kurulumu)',
		'Elle cizilmis yaklasik cokgenler: 987 ve 1154 kraliyet topraklari, Calais, Tende-La Brigue, 1940 ayrim cizgisi',
	],
	'kartlar': kartlar,
}
Path(__file__).with_name('Kartlar.json').write_text(json.dumps(tanim, ensure_ascii=False, indent=1), encoding='utf-8')
print(len(kartlar), 'kart yazildi')
