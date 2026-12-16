# Moskova Kapisi Shorts'unun sinir bolgesini tanimlar ve Araclar/TarihiSinirlar.py'nin okudugu Kartlar.json'u uretir.
# Videoda tek sinir dolgusu 1941'dir: 22 Haziran 1941'de batidan yayilan ve 5 Aralik 1941'de Moskova'nin onunde duran Alman
# isgal alani (isgal isgalcinin bayragiyla, kanal karari). Sovyet tarafi dolgusuz birakilir: iki kirmizi (Nazi ve Sovyet
# bayraklari) yan yana cephe hattini okunmaz yapar; Sovyet tarafi karla kapli uydu haritasiyla ve etiketle okunur.
# Cephe hatti: Araclar/Ortak/TarihiCizgiler.py CEPHE_ARALIK_1941 (kaynaklari orada). Kiyi ve gol kirpma Natural Earth 10m.
# 1238, 1610 ve 1812 sahneleri sinir dolgusu kullanmaz (oklar, rotalar ve sehir isaretleri; Remotion tarafinda).
# Ikinci kart (KRusya): bugunku Rusya, yon bulma icin (kanal sahibinin 2026-11-26 istegi: izleyici haritanin Rusya oldugunu
# anlamali). Kancadan sonraki genis planda bayrakla doldurulur; tarihi bir sinir
# iddiasi tasimaz (1238, 1610, 1812 sinirlari degildir). Natural Earth 10m'nin bu surumu Kirim'i Rusya'ya katar; Kirim
# uluslararasi alanda Ukrayna topragi kabul edildigi icin Rusya dolgusundan cikarilir (36.6 D'ye kadar kutu; Kerc Bogazi'nin
# dogusundaki Taman yarimadasi Rusya'da kalir). 180. meridyenin dogusundaki Cukotka ucu kadraj disindadir, kesilir.
# Kullanim: python3 KartTanimi.py  (Kartlar.json'u ayni klasore yazar), sonra:
#   <python> -I Araclar/TarihiSinirlar.py --tanim Videolar/Shorts/MoskovaKapisi/Veri/Kartlar.json \
#     --ohm Videolar/Shorts/MoskovaKapisi/Veri/Ham --hb Videolar/Shorts/MoskovaKapisi/Veri/Ham \
#     --ne Videolar/Uzun/NormandiyaCikarmasi/Veri/Ham/NaturalEarth --cikti Remotion/Public/Videolar/MoskovaKapisi/Sinirlar.json
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[4] / 'Araclar' / 'Ortak'))
from TarihiCizgiler import CEPHE_ARALIK_1941  # noqa: E402

ORTAK = {'tolerans': 0.006, 'minAlan': 0.004, 'minDelik': 0.3}
KUTU = (18.0, 46.5, 46.0, 60.0)  # bati guney dogu kuzey; 1941 cekimlerinin kadraji bunun icinde kalir


def poligon(noktalar):
	return 'poligon:' + ';'.join(f'{x},{y}' for x, y in noktalar)


# Cephenin batisi: cepheyi kuzeyden guneye izler, sonra kutunun guney ve bati kenarindan kapanir
# kuzeyde Leningrad (kusatma altinda, Sovyet elinde) disarida kalir: hat Fin Korfezi kiyisindan Leningrad'in guneyine iner
LENINGRAD_GUNEYI = [(KUTU[0], 59.6), (28.0, 59.6), (28.6, 59.75), (29.4, 59.8), (30.0, 59.82), (30.33, 59.76)]
bati = list(CEPHE_ARALIK_1941) + [(38.9, KUTU[1]), (KUTU[0], KUTU[1])] + LENINGRAD_GUNEYI

KIRIM = 'kutu:32.0,44.0,36.6,46.4'
kartlar = [
	{'id': 'K1941', 'bolgeler': [
		{'id': 'almanya41', 'ifade': [poligon(bati), '&kutu:' + ','.join(map(str, KUTU))], **ORTAK},
	]},
	{'id': 'KRusya', 'bolgeler': [
		{'id': 'rusya', 'ifade': ['ne0:RUS', '-' + KIRIM, '&kutu:19,40,180,82'], 'karaKirp': False, 'acma': 0, 'tolerans': 0.03, 'minAlan': 0.35, 'minDelik': 2.0},
	]},
]
tanim = {
	'aciklama': 'Moskova Kapisi sinir bolgeleri (KartTanimi.py ile uretilir; elle duzenlemeyin)',
	'kutu': list(KUTU),
	**ORTAK,
	'kaynaklar': ['Elle yaklasik cephe hatti: Araclar/Ortak/TarihiCizgiler.py CEPHE_ARALIK_1941 (ABD Ordusu CMH, Ziemke ve Bauer)', 'Natural Earth 10m kara ve goller (kamu mali)', 'Natural Earth 10m ulkeler: bugunku Rusya (kamu mali; Kirim cikarilir)'],
	'kartlar': kartlar,
}
Path(__file__).with_name('Kartlar.json').write_text(json.dumps(tanim, ensure_ascii=False, indent=1), encoding='utf-8')
print('Kartlar.json yazildi')
