# AnlatimKontrol: uretilmis anlatimi cumle cumle denetler (ortak arac, Kural 9).
#   1) Anlasilirlik: her cumle Whisper ile yaziya dokulur ve senaryo metniyle karsilastirilir (sayilar iki tarafta da
#      yaziya cevrilerek: 1884 -> eighteen eighty-four, 54 -> fifty-four, 6th -> sixth).
#   2) Ses tutarliligi (--benzerlik): her cumlenin konusmaci gomusu kanal sesinin kaynak kaydiyla karsilastirilir
#      (Qwen3-TTS Base konusmaci kodlayicisi). Ayni kaydin iki yarisi ~0.997, farkli konusmacilar ~0.95-0.97 verir.
# Kullanim:
#   ~/.local/share/uv/tools/mlx-audio/bin/python -I Araclar/AnlatimKontrol.py <ses_klasoru> --whisper <model_yolu>
#       [--benzerlik] [--esik 92] [--benzerlikEsik 0.98]
# ses_klasoru: Seslendir.py ciktisi (Anlatim.wav, Zamanlama.json). Sonuc: <ses_klasoru>/Kontrol.json ve ekranda
# esigin altinda kalan cumleler. Whisper kayit sonunda olmayan ifade uydurabilir; supheli cumle elle bolunup yeniden dinlenir.
import argparse
import difflib
import json
import re
import wave
from pathlib import Path

import mlx.core as mx
import numpy as np

a = argparse.ArgumentParser()
a.add_argument('klasor')
a.add_argument('--whisper', required=True)
a.add_argument('--benzerlik', action='store_true')
a.add_argument('--esik', type=float, default=92)
a.add_argument('--benzerlikEsik', type=float, default=0.98)
a.add_argument('--kanalSesi', default=str(Path(__file__).resolve().parents[1] / 'Kanal/KanalSesi/Referans/Kimlik.json'))
g = a.parse_args()

from num2words import num2words  # noqa: E402


def sayiYaz(m: re.Match) -> str:
	s = m.group(0).replace(',', '')
	if re.fullmatch(r'\d+(st|nd|rd|th)', s):
		return num2words(int(re.sub(r'\D', '', s)), to='ordinal')
	n = int(s)
	return num2words(n, to='year') if 1000 <= n <= 2099 and ',' not in m.group(0) else num2words(n)


def normal(metin: str) -> list[str]:
	metin = metin.lower().replace('%', ' per cent').replace('percent', 'per cent')
	metin = re.sub(r'\d+(?:,\d{3})*(st|nd|rd|th)?', sayiYaz, metin)
	metin = re.sub(r"[^a-z' ]", ' ', metin.replace('-', ' ')).replace("'", '')
	return metin.split()


klasor = Path(g.klasor)
zaman = json.loads((klasor / 'Zamanlama.json').read_text(encoding='utf-8'))
with wave.open(str(klasor / 'Anlatim.wav')) as w:
	sr = w.getframerate()
	ses = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32) / 32768

cumleler = [(s['id'], i + 1, c) for s in zaman['sahneler'] for i, c in enumerate(s['cumleler'])]
gecici = klasor / '_kontrol.wav'


def parcaYaz(c: dict) -> np.ndarray:
	x = ses[int(c['bas'] * sr) : int(c['son'] * sr)]
	with wave.open(str(gecici), 'wb') as w:
		w.setnchannels(1)
		w.setsampwidth(2)
		w.setframerate(sr)
		w.writeframes((x * 32767).astype('<i2').tobytes())
	return x


from mlx_audio.stt.utils import load_model as sttYukle  # noqa: E402

wm = sttYukle(g.whisper)
# Bazi MLX Whisper kopyalarinda (ornegin mlx-community/whisper-large-v3-turbo-q4) dil isleyicisi yoktur; o durumda
# ozgun modelin isleyicisi yuklenir (yalnizca belirtec dosyalari, model agirliklari degil).
if getattr(wm, '_processor', None) is None:
	from transformers import WhisperProcessor
	wm._processor = WhisperProcessor.from_pretrained('openai/whisper-large-v3-turbo')
sonuc = {}
for sid, n, c in cumleler:
	parcaYaz(c)
	duyulan = wm.generate(str(gecici), language='en').text.strip()
	oran = difflib.SequenceMatcher(None, normal(c['metin']), normal(duyulan)).ratio() * 100
	sonuc[f'{sid}.{n}'] = {'eslesme': round(oran, 1), 'metin': c['metin'], 'duyulan': duyulan, 'sure': round(c['son'] - c['bas'], 2)}
del wm
mx.clear_cache()

if g.benzerlik:
	from scipy.signal import resample_poly

	from mlx_audio.tts.utils import load_model

	q = load_model('mlx-community/Qwen3-TTS-12Hz-1.7B-Base-bf16')
	kimlikYolu = Path(g.kanalSesi)
	kimlik = json.loads(kimlikYolu.read_text(encoding='utf-8'))

	def gomu(x: np.ndarray, xsr: int) -> np.ndarray:
		y = resample_poly(x, 24000, xsr).astype(np.float32) if xsr != 24000 else x
		v = np.array(q.extract_speaker_embedding(mx.array(y), 24000)).flatten()
		return v / np.linalg.norm(v)

	with wave.open(str(kimlikYolu.parent / kimlik['kaynak']['dosya'])) as w:
		ksr = w.getframerate()
		kaynak = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32) / 32768
	ana = gomu(kaynak, ksr)
	for sid, n, c in cumleler:
		x = ses[int(c['bas'] * sr) : int(c['son'] * sr)]
		sonuc[f'{sid}.{n}']['benzerlik'] = round(float(gomu(x, sr) @ ana), 3)

gecici.unlink(missing_ok=True)
(klasor / 'Kontrol.json').write_text(json.dumps(sonuc, indent=1, ensure_ascii=False), encoding='utf-8')
oranlar = [v['eslesme'] for v in sonuc.values()]
print(f'{len(sonuc)} cumle, ortalama eslesme {np.mean(oranlar):.1f}')
if g.benzerlik:
	b = [v['benzerlik'] for v in sonuc.values()]
	print(f'benzerlik: ortalama {np.mean(b):.3f}, en dusuk {min(b):.3f}')
for k, v in sonuc.items():
	if v['eslesme'] < g.esik or v.get('benzerlik', 1) < g.benzerlikEsik:
		print(f"DIKKAT {k} eslesme {v['eslesme']} benzerlik {v.get('benzerlik', '-')}\n   metin  : {v['metin']}\n   duyulan: {v['duyulan']}")
