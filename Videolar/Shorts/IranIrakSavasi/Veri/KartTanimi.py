# Iran-Irak Savasi Shorts'unun sinir bolgelerini tanimlar; Araclar/TarihiSinirlar.py'nin okudugu Kartlar.json'u uretir.
# Bolgeler bugunku Natural Earth 10m sinirlaridir (1975 Cezayir Anlasmasi'ndan beri Iran-Irak siniri ayni; Kuveyt siniri
# 1963/1993 BM cizimiyle pratikte ayni). Her bolge Remotion'da donem bayragiyla doldurulur.
# Kullanim (repo kokunden):
#   python3 Videolar/Shorts/IranIrakSavasi/Veri/KartTanimi.py
#   <uv python> -I Araclar/TarihiSinirlar.py --tanim Videolar/Shorts/IranIrakSavasi/Veri/Kartlar.json \
#     --ohm Videolar/Shorts/IranIrakSavasi/Veri/Ham --hb Videolar/Shorts/IranIrakSavasi/Veri/Ham \
#     --ne Videolar/Shorts/TurkiyeTarihi/Veri/Ham/NaturalEarth --cikti Remotion/Public/Videolar/IranIrakSavasi/Sinirlar.json
import json
from pathlib import Path

ORTAK = {'tolerans': 0.01, 'minAlan': 0.002, 'minDelik': 0.5}
KUTU = (36.0, 22.0, 64.0, 41.0)  # bati guney dogu kuzey

kartlar = [
	{'id': 'KBolge', 'bolgeler': [
		{'id': 'irak', 'ifade': ['ne0:IRQ'], 'karaKirp': False, **ORTAK},
		{'id': 'iran', 'ifade': ['ne0:IRN'], 'karaKirp': False, 'tolerans': 0.015, 'minAlan': 0.005, 'minDelik': 0.5},
		{'id': 'kuveyt', 'ifade': ['ne0:KWT'], 'karaKirp': False, 'tolerans': 0.003, 'minAlan': 0.0005, 'minDelik': 0.2},
	]},
]
tanim = {
	'aciklama': 'Iran-Irak Savasi sinir bolgeleri (KartTanimi.py ile uretilir; elle duzenlemeyin)',
	'kutu': list(KUTU),
	**ORTAK,
	'kaynaklar': ['Natural Earth 10m ulkeler (kamu mali)'],
	'kartlar': kartlar,
}
Path(__file__).with_name('Kartlar.json').write_text(json.dumps(tanim, ensure_ascii=False, indent=1), encoding='utf-8')
print('Kartlar.json yazildi')
