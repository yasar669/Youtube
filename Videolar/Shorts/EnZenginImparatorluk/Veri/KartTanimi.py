# En Zengin Imparatorluk Shorts'unun sinir bolgelerini tanimlar ve Araclar/TarihiSinirlar.py'nin okudugu Kartlar.json'u
# uretir. Kurgu: imparatorluklar dunya ekonomisindeki tahmini paylariyla yarisir (Roma MS 14, Babur donemi Hindistan 1700,
# Qing Cin 1820), sonda Mali Imparatorlugu (1324, Mansa Musa'nin haci). Sayilar ve kaynaklar: ../Arastirma/Kaynaklar.md
#
# Kaynaklar ve yaklasiklik (aciklamada "borders approximate" notuyla verilir):
#   Roma: aourednik/historical-basemaps (GPL-3.0) world_bc1 "Roman Empire" (Augustus donemi, MS 14'e en yakin dosya).
#   Babur: world_1700 "Mughal Empire" (Evrengzib donemi). Maddison'un %24.4'u tum alt kitayi kapsar; harita yalnizca
#     Babur topraklarini gosterir, ekrandaki ad "MUGHAL INDIA".
#   Qing: world_1815 "Manchu Empire" (1820'ye en yakin dosya; Tibet ve Mogolistan dahil iki parca).
#   Mali: world_1300 "Mali" (1324'e en yakin dosya; Mali Imparatorlugu'nun sinirlari kaynaklarda kaba tahmindir).
# Kullanim: python3 KartTanimi.py  (Kartlar.json'u ayni klasore yazar)
import json
from pathlib import Path

GENIS = {'tolerans': 0.02, 'minAlan': 0.08, 'minDelik': 1.0}

KARTLAR = [
	{'id': 'ROMA', 'bolgeler': [{'id': 'roma', 'ifade': ['hb:bc1:Roman Empire'], **GENIS}]},
	{'id': 'BABUR', 'bolgeler': [{'id': 'babur', 'ifade': ['hb:1700:Mughal Empire'], **GENIS}]},
	{'id': 'QING', 'bolgeler': [{'id': 'qing', 'ifade': ['hb:1815:Manchu Empire'], **GENIS}]},
	{'id': 'MALI', 'bolgeler': [{'id': 'mali', 'ifade': ['hb:1300:Mali'], **GENIS}]},
]

if __name__ == '__main__':
	cikti = {
		'aciklama': 'En Zengin Imparatorluk sinir bolgeleri (KartTanimi.py ile uretilir; elle duzenlemeyin)',
		'kutu': [-30, -15, 150, 70],
		'tolerans': 0.02,
		'minAlan': 0.08,
		'minDelik': 1.0,
		'kaynaklar': [
			'aourednik/historical-basemaps (GPL-3.0): world_bc1, world_1300, world_1700, world_1815',
			'Natural Earth 10m (kamu mali): kara ve gol katmanlari (kiyi kirpma)',
		],
		'kartlar': KARTLAR,
	}
	Path(__file__).with_name('Kartlar.json').write_text(json.dumps(cikti, ensure_ascii=False, indent=1), encoding='utf-8')
	print('Kartlar.json yazildi:', len(KARTLAR), 'kart')
