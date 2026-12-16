# OfsetTasi: anlatim yeniden uretildiginde (ses degisimi, hiz degisimi) Remotion planlarindaki cumle-ici ofsetleri
# yeni sese tasir (ortak arac, Kural 9). Planlar olaylari T('S02', 0, 4.4) gibi "cumle basindan 4.4 sn sonra" diye
# baglar; yeni seste cumle kisalip uzayinca olay baska kelimeye kayar. Arac, eski seste ofsetin denk geldigi kelimeyi
# Whisper kelime zamanlariyla bulur ve yeni seste ayni kelimenin zamanina tasir. Kelimenin bulunamadigi veya ofsetin
# cumle sonunu astigi durumda cumle suresine orantili olcekler.
# Kullanim:
#   python -I Araclar/OfsetTasi.py --whisper <model> \   (model environment; Ortak/LocalModels.py)
#       --eski <eski_Zamanlama.json> <eski_Anlatim.wav> --yeni <Zamanlama.json> <Anlatim.wav> \
#       [--esik 1.0] [--uygula] <kaynak.tsx/ts> [...]
# --uygula olmadan yalnizca tabloyu yazar; --uygula ile kaynak dosyalardaki sayilari degistirir.
import argparse
import difflib
import json
import re
import sys
import wave
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent / 'Ortak'))
from LocalModels import Whisper  # noqa: E402

a = argparse.ArgumentParser()
a.add_argument('--whisper', required=True)
a.add_argument('--eski', nargs=2, required=True)
a.add_argument('--yeni', nargs=2, required=True)
a.add_argument('--esik', type=float, default=1.0, help='bu degerden kucuk ofsetler tasinmaz')
a.add_argument('--uygula', action='store_true')
a.add_argument('kaynaklar', nargs='+')
g = a.parse_args()

DESEN = re.compile(r"\bT\('([A-Z0-9]+)',\s*(\d+),\s*(\d+(?:\.\d+)?)\)")


def yukle(zamanYolu: str, sesYolu: str):
	z = json.loads(Path(zamanYolu).read_text(encoding='utf-8'))
	with wave.open(sesYolu) as w:
		sr = w.getframerate()
		x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32) / 32768
	return {s['id']: s for s in z['sahneler']}, x, sr


eskiZ, eskiX, eskiSr = yukle(*g.eski)
yeniZ, yeniX, yeniSr = yukle(*g.yeni)

olaylar = {}
for k in g.kaynaklar:
	for m in DESEN.finditer(Path(k).read_text(encoding='utf-8')):
		sid, n, ofs = m.group(1), int(m.group(2)), float(m.group(3))
		if ofs >= g.esik and eskiZ.get(sid, {}).get('cumleler'):
			olaylar[(sid, n, m.group(3))] = ofs

wm = Whisper(g.whisper)
gecici = Path(g.yeni[1]).parent / '_ofset.wav'
onbellek = {}


def kelimeler(z, x, sr, sid, n, etiket):
	anahtar = (etiket, sid, n)
	if anahtar in onbellek:
		return onbellek[anahtar]
	c = z[sid]['cumleler'][min(n, len(z[sid]['cumleler']) - 1)]
	parca = x[int(c['bas'] * sr) : int(c['son'] * sr)]
	with wave.open(str(gecici), 'wb') as w:
		w.setnchannels(1)
		w.setsampwidth(2)
		w.setframerate(sr)
		w.writeframes((parca * 32767).astype('<i2').tobytes())
	r = wm.transcribe(gecici, language='en', word_timestamps=True)
	liste = [(re.sub(r'[^a-z0-9]', '', k['word'].lower()), float(k['start'])) for s in r.segments for k in s.get('words', [])]
	onbellek[anahtar] = (liste, c['son'] - c['bas'])
	return onbellek[anahtar]


degisim = {}
print(f"{'olay':<16}{'eski':>6}{'yeni':>7}  kelime / yontem")
for (sid, n, yazi), ofs in sorted(olaylar.items()):
	eskiK, eskiSure = kelimeler(eskiZ, eskiX, eskiSr, sid, n, 'e')
	yeniK, yeniSure = kelimeler(yeniZ, yeniX, yeniSr, sid, n, 'y')
	yeni, yontem = None, 'orantili'
	if ofs < eskiSure - 0.1 and eskiK and yeniK:
		# Ofset anindaki kelime (baslangici ofsetten once olan son kelime); kelime icindeki konum kelime suresine
		# orantili tasinir. Parca parca dogrusal bir esleme oldugu icin olaylarin sirasi korunur.
		i = max((j for j, (_, t) in enumerate(eskiK) if t <= ofs + 0.05), default=None)
		if i is not None:
			eslesme = difflib.SequenceMatcher(None, [w for w, _ in eskiK], [w for w, _ in yeniK], autojunk=False)
			for blok in eslesme.get_matching_blocks():
				if blok.a <= i < blok.a + blok.size:
					j = blok.b + (i - blok.a)
					eskiBas, yeniBas = eskiK[i][1], yeniK[j][1]
					eskiSon = eskiK[i + 1][1] if i + 1 < len(eskiK) else eskiSure
					yeniSon = yeniK[j + 1][1] if j + 1 < len(yeniK) else yeniSure
					oran = (yeniSon - yeniBas) / (eskiSon - eskiBas) if eskiSon - eskiBas > 0.05 else 1.0
					yeni = yeniBas + (ofs - eskiBas) * oran
					yontem = f'"{eskiK[i][0]}" kelimesi'
					break
	elif ofs >= eskiSure - 0.1:
		yeni, yontem = yeniSure + (ofs - eskiSure), 'cumle sonuna gore'
	if yeni is None:
		yeni = ofs * yeniSure / eskiSure
	yeni = max(0.0, round(yeni, 1))
	degisim[(sid, n, yazi)] = yeni
	print(f"{sid}.{n:<12}{ofs:>6.1f}{yeni:>7.1f}  {yontem}")
gecici.unlink(missing_ok=True)

if g.uygula:
	for k in g.kaynaklar:
		p = Path(k)
		metin = p.read_text(encoding='utf-8')

		def degistir(m):
			anahtar = (m.group(1), int(m.group(2)), m.group(3))
			if anahtar not in degisim:
				return m.group(0)
			bas, son = m.start(3) - m.start(0), m.end(3) - m.start(0)
			return m.group(0)[:bas] + f'{degisim[anahtar]:.1f}' + m.group(0)[son:]

		yeniMetin = DESEN.sub(degistir, metin)
		if yeniMetin != metin:
			p.write_text(yeniMetin, encoding='utf-8')
			print('guncellendi:', k)
