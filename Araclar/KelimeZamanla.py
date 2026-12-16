# KelimeZamanla: anlatimdaki her kelimenin baslangic ve bitis zamanini cikarir (ortak arac, Kural 9). Kelime kelime
# altyazi (Shorts) ve kelimeye bagli animasyonlar icin kullanilir. Whisper kelime zamanlari senaryonun kesin metniyle
# eslestirilir; ekrandaki yazim senaryodan gelir (Whisper'in yazimi degil). Sayilar iki tarafta da yaziya cevrilerek
# eslenir (1951 = nineteen fifty-one). Eslesmeyen kelimenin zamani komsularindan dogrusal olarak tahmin edilir.
# Kullanim:
#   ~/.local/share/uv/tools/mlx-audio/bin/python -I Araclar/KelimeZamanla.py <ses.wav> <cumleler.json> <cikti.json> --whisper <model>
# cumleler.json: {"cumleler": [{"metin": "...", "bas": 0.25, "son": 9.6}]}   (zamanlar ses dosyasina gore, saniye)
# cikti.json: {"kelimeler": [{"k": "Libya", "bas": 2.61, "son": 2.98, "cumle": 0, "eslesti": true}]}
import argparse
import difflib
import json
import re
from pathlib import Path

a = argparse.ArgumentParser()
a.add_argument('ses')
a.add_argument('cumleler')
a.add_argument('cikti')
a.add_argument('--whisper', required=True)
g = a.parse_args()

from num2words import num2words  # noqa: E402


def parcala(kelime: str) -> list[str]:
	# Bir kelimeyi esleme birimlerine ayirir: kucuk harf, noktalamasiz, sayilar yaziyla
	k = kelime.lower().replace('%', ' per cent')

	def sayi(m):
		s = m.group(0).replace(',', '')
		if re.fullmatch(r'\d+(st|nd|rd|th)', s):
			return num2words(int(re.sub(r'\D', '', s)), to='ordinal')
		n = int(s)
		return num2words(n, to='year') if 1000 <= n <= 2099 and ',' not in m.group(0) else num2words(n)

	k = re.sub(r'\d+(?:,\d{3})*(st|nd|rd|th)?', sayi, k)
	k = re.sub(r"[^a-z' ]", ' ', k.replace('-', ' ')).replace("'", '')
	return k.split()


tanim = json.loads(Path(g.cumleler).read_text(encoding='utf-8'))
gosterim = []  # (kelime, cumle)
for ci, c in enumerate(tanim['cumleler']):
	for k in c['metin'].split():
		gosterim.append((k, ci))

from mlx_audio.stt.utils import load_model  # noqa: E402

wm = load_model(g.whisper)
# Bazi MLX Whisper kopyalarinda (ornegin mlx-community/whisper-large-v3-turbo-q4) dil isleyicisi yoktur; o durumda
# ozgun modelin isleyicisi yuklenir (yalnizca belirtec dosyalari, model agirliklari degil).
if getattr(wm, '_processor', None) is None:
	from transformers import WhisperProcessor
	wm._processor = WhisperProcessor.from_pretrained('openai/whisper-large-v3-turbo')
r = wm.generate(g.ses, language='en', word_timestamps=True)
duyulan = [(w['word'].strip(), float(w['start']), float(w['end'])) for s in r.segments for w in s.get('words', [])]

# Alt birim dizileri ve kaynak indeksleri
sA, iA = [], []
for i, (k, _) in enumerate(gosterim):
	for p in parcala(k):
		sA.append(p)
		iA.append(i)
sB, iB = [], []
for j, (k, _, _) in enumerate(duyulan):
	for p in parcala(k):
		sB.append(p)
		iB.append(j)

bas = [None] * len(gosterim)
son = [None] * len(gosterim)
for blok in difflib.SequenceMatcher(None, sA, sB, autojunk=False).get_matching_blocks():
	for d in range(blok.size):
		i, j = iA[blok.a + d], iB[blok.b + d]
		_, wb, ws = duyulan[j]
		bas[i] = wb if bas[i] is None else min(bas[i], wb)
		son[i] = ws if son[i] is None else max(son[i], ws)

eslesti = [b is not None for b in bas]
# Eslesmeyenler: once cumle sinirlarini, sonra komsulari kullanarak doldur
for i, (k, ci) in enumerate(gosterim):
	if bas[i] is not None:
		continue
	onceki = next((x for x in range(i - 1, -1, -1) if bas[x] is not None), None)
	sonraki = next((x for x in range(i + 1, len(gosterim)) if bas[x] is not None), None)
	sol = son[onceki] if onceki is not None else tanim['cumleler'][ci]['bas']
	sag = bas[sonraki] if sonraki is not None else tanim['cumleler'][ci]['son']
	bosluk = (sonraki if sonraki is not None else len(gosterim)) - (onceki if onceki is not None else -1)
	sira = i - (onceki if onceki is not None else -1)
	adim = (sag - sol) / bosluk
	bas[i] = sol + adim * (sira - 1)
	son[i] = sol + adim * sira

cikti = {'kelimeler': [{'k': k, 'bas': round(bas[i], 3), 'son': round(son[i], 3), 'cumle': ci, 'eslesti': eslesti[i]} for i, (k, ci) in enumerate(gosterim)]}
Path(g.cikti).write_text(json.dumps(cikti, ensure_ascii=False, indent=1), encoding='utf-8')
print(f'{len(gosterim)} kelime, {sum(eslesti)} tanesi Whisper ile eslesti; eslesmeyenler: {[k for (k, _), e in zip(gosterim, eslesti) if not e]}')
