# Osmanli Geri Donuyor Shorts'unun sinir bolgelerini tanimlar ve Araclar/TarihiSinirlar.py'nin okudugu Kartlar.json'u uretir.
# Kurgu: bugunku harita uzerinde Osmanli'nin c. 1683 sinirlari "hayalet" bir cizgi olarak durur; vuruslarda bu cizginin
# icindeki bugunku ulkeler dort blok halinde Osmanli bayragiyla dolar (Balkanlar, Macaristan, Orta Dogu, Kuzey Afrika).
# Kaynak: aourednik/historical-basemaps world_1650.geojson (GPL-3.0; Veri/Ham/HistoricalBasemaps) ve Natural Earth 10m ulke,
# kara ve gol katmanlari (kamu mali; Videolar/Shorts/TurkiyeTarihi/Veri/Ham/NaturalEarth). Sinirlar yaklasiktir; aciklamaya
# "borders approximate" notu yazilir. Vasal devletler (Eflak, Bogdan, Erdel, Kirim Hanligi) veride Osmanli'ya dahildir.
# Veri duzeltmeleri (Arastirma/Kaynaklar.md):
#   - Kafkasya ve Iran cikarilir: 1639 Kasr-i Sirin (Zuhab) Antlasmasi'yla Revan (Erivan) ve Dogu Kafkasya Safevilerde kaldi;
#     historical-basemaps 1650 dosyasi bu bolgeleri Osmanli'ya katiyor. Bugunku Ermenistan, Azerbaycan ve Gurcistan dolguya
#     girmez (ayrica konu disi tutulur).
#   - Yemen cikarilir: Osmanlilar 1635 civarinda Yemen'den cekildi (Zeydi imamlar).
#   - Bugunku Turkiye'nin tamami Turkiye bolgesidir; hayalet cizgi Turkiye ile Osmanli bloklarinin birlesiminden cizilir.
# Kullanim: python3 KartTanimi.py  (Kartlar.json'u ayni klasore yazar)
import json
from pathlib import Path

AYAR = {'tolerans': 0.012, 'minAlan': 0.02, 'minDelik': 0.4}
OSM = 'kart:K1683/osmanliTum'


def ulkeler(*kodlar):
	return [f'ne0:{kodlar[0]}'] + [f'+ne0:{k}' for k in kodlar[1:]]


KARTLAR = [
	{'id': 'K1683', 'bolgeler': [
		{'id': 'osmanliTum', 'ifade': ['hb:1650:Ottoman Empire', '+ne0:TUR', '-ne0:ARM', '-ne0:AZE', '-ne0:GEO', '-ne0:IRN', '-ne0:YEM'], 'gizli': True, **AYAR},
		{'id': 'turkiye', 'ifade': ['ne0:TUR'], **AYAR},
		# hayalet cizgi: imparatorlugun tamami (dis kontur)
		{'id': 'hayalet', 'ifade': [OSM], 'minDelik': 50, 'tolerans': 0.02, 'minAlan': 0.3},
		{'id': 'balkan', 'ifade': ulkeler('GRC', 'BGR', 'SRB', 'MKD', 'ALB', 'MNE', 'BIH', 'KOS', 'HRV', 'ROU', 'MDA', 'UKR') + [f'&{OSM}'], **AYAR},
		{'id': 'macaristan', 'ifade': ulkeler('HUN', 'SVK') + [f'&{OSM}'], **AYAR},
		{'id': 'ortadogu', 'ifade': ulkeler('SYR', 'IRQ', 'LBN', 'ISR', 'PSX', 'JOR', 'KWT', 'SAU', 'CYP', 'CYN', 'CNM', 'ESB', 'WSB') + [f'&{OSM}'], **AYAR},
		{'id': 'afrika', 'ifade': ulkeler('EGY', 'LBY', 'TUN', 'DZA', 'SDN', 'ERI', 'BRT') + [f'&{OSM}'], **AYAR},
		# Viyana sahnesi: bugunku Avusturya (kendi bayragiyla)
		{'id': 'avusturya', 'ifade': ['ne0:AUT'], **AYAR},
	]},
]

if __name__ == '__main__':
	burasi = Path(__file__).parent
	tanim = {
		'aciklama': "Osmanli Geri Donuyor Shorts, c. 1683 Osmanli sinirlari ve bugunku ulkeler (KartTanimi.py ile uretilir; elle duzenlemeyin)",
		'kutu': [-12, 8, 62, 56],
		**AYAR,
		'kaynaklar': [
			'aourednik/historical-basemaps world_1650.geojson (GPL-3.0)',
			'Natural Earth 10m (kamu mali): ulke, kara ve gol katmanlari',
		],
		'kartlar': KARTLAR,
	}
	(burasi / 'Kartlar.json').write_text(json.dumps(tanim, ensure_ascii=False, indent=1), encoding='utf-8')
	print('Kartlar.json yazildi')
