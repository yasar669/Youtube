# SesTasarla: yazili bir tariften (dogal dil) yeni bir yapay zeka sesi tasarlar ve adaylari karsilastirmali dinleme
# icin uretir (ortak arac, Kural 9). Ses tasarimi her uretimde biraz farkli bir konusmaci cikarir; bu yuzden ayni tarif
# farkli tohumlarla denenir, secilen aday daha sonra sabit referans olarak saklanir ve tum anlatimlar o referanstan
# klonlanir (Kural 4: gercek bir kisinin sesi taklit edilmez; referans tamamen tariften uretilmis bir sestir).
#
# Modeller (Apache 2.0, mlx-audio ile Mac uzerinde, yerel):
#   qwen  : mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-bf16 (24 kHz)
#   voxcpm: mlx-community/VoxCPM2-bf16, tasarim kipi (48 kHz)
#
# Kullanim:
#   ~/.local/share/uv/tools/mlx-audio/bin/python -I Araclar/SesTasarla.py <tanim.json> <cikti_klasoru> [--yalniz A01,A02]
# tanim.json:
#   {"metin": "Okunacak deneme metni",
#    "tarifler": {"Ingiliz": "Dogal dilde ses tarifi ..."},
#    "adaylar": [{"id": "A01", "model": "qwen", "tarif": "Ingiliz", "tohum": 1, "sicaklik": 0.8}]}
# Cikti: <id>.wav (ham model ciktisi), Olcumler.json (sure, ortalama perde, konusma hizi). Mevcut aday yeniden uretilmez.
import argparse
import json
import time
import wave
from pathlib import Path

import mlx.core as mx
import numpy as np

MODELLER = {
	'qwen': 'mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-bf16',
	'voxcpm': 'mlx-community/VoxCPM2-bf16',
}

a = argparse.ArgumentParser()
a.add_argument('tanim')
a.add_argument('cikti')
a.add_argument('--yalniz', help='virgulle ayrilmis aday kimlikleri')
g = a.parse_args()

t = json.loads(Path(g.tanim).read_text(encoding='utf-8'))
cikti = Path(g.cikti)
cikti.mkdir(parents=True, exist_ok=True)
secili = set(g.yalniz.split(',')) if g.yalniz else None
adaylar = [x for x in t['adaylar'] if not secili or x['id'] in secili]


def wavYaz(yol: Path, ses: np.ndarray, sr: int) -> None:
	ses = np.clip(ses, -1, 1)
	with wave.open(str(yol), 'wb') as w:
		w.setnchannels(1)
		w.setsampwidth(2)
		w.setframerate(sr)
		w.writeframes((ses * 32767).astype('<i2').tobytes())


def wavOku(yol: Path) -> tuple[np.ndarray, int]:
	with wave.open(str(yol), 'rb') as w:
		sr = w.getframerate()
		x = np.frombuffer(w.readframes(w.getnframes()), dtype='<i2').astype(np.float32) / 32768
	return x, sr


def perdeOlc(x: np.ndarray, sr: int) -> dict:
	# Basit otokorelasyon perde tahmini: 40 ms pencere, 10 ms adim, 60-300 Hz; yalnizca sesli kareler
	from scipy.signal import resample_poly

	y = resample_poly(x, 16000, sr) if sr != 16000 else x
	sr = 16000
	n, adim = int(0.04 * sr), int(0.01 * sr)
	enAz, enCok = int(sr / 300), int(sr / 60)
	enerjiEsik = 0.02 * np.max(np.abs(y))
	perdeler = []
	for bas in range(0, len(y) - n, adim):
		p = y[bas : bas + n] - np.mean(y[bas : bas + n])
		if np.sqrt(np.mean(p**2)) < enerjiEsik:
			continue
		r = np.correlate(p, p, 'full')[n - 1 :]
		if r[0] <= 0:
			continue
		r = r / r[0]
		k = enAz + int(np.argmax(r[enAz:enCok]))
		if r[k] > 0.55:
			perdeler.append(sr / k)
	if not perdeler:
		return {'perdeMedyanHz': None}
	p = np.array(perdeler)
	return {
		'perdeMedyanHz': round(float(np.median(p)), 1),
		'perdeAraligiHz': [round(float(np.percentile(p, 10)), 1), round(float(np.percentile(p, 90)), 1)],
	}


def konusmaSuresi(x: np.ndarray, sr: int) -> float:
	# 20 ms karelerde enerjisi tepe degerin %3'unu asan sure
	n = int(0.02 * sr)
	k = x[: len(x) // n * n].reshape(-1, n)
	e = np.sqrt(np.mean(k**2, axis=1))
	return float(np.sum(e > 0.03 * e.max()) * 0.02)


olcumYolu = cikti / 'Olcumler.json'
olcumler = json.loads(olcumYolu.read_text(encoding='utf-8')) if olcumYolu.exists() else {}
kelime = len(t['metin'].split())

for modelAd in MODELLER:
	isler = [x for x in adaylar if x['model'] == modelAd and not (cikti / f"{x['id']}.wav").exists()]
	if not isler:
		continue
	from mlx_audio.tts.utils import load_model

	model = load_model(MODELLER[modelAd])
	for x in isler:
		tarif = t['tarifler'][x['tarif']]
		mx.random.seed(x.get('tohum', 0))
		np.random.seed(x.get('tohum', 0))
		bas = time.time()
		if modelAd == 'qwen':
			sonuclar = list(model.generate_voice_design(text=t['metin'], instruct=tarif, language='English', temperature=x.get('sicaklik')))
		else:
			sonuclar = list(model.generate(text=t['metin'], instruct=tarif, inference_timesteps=x.get('adim', 10), cfg_value=x.get('cfg', 2.0)))
		ses = np.concatenate([np.array(s.audio, dtype=np.float32) for s in sonuclar])
		sr = sonuclar[0].sample_rate
		wavYaz(cikti / f"{x['id']}.wav", ses, sr)
		print(f"{x['id']}: {len(ses) / sr:.1f} sn ses, {time.time() - bas:.0f} sn surede", flush=True)
	del model
	mx.clear_cache()

for x in adaylar:
	yol = cikti / f"{x['id']}.wav"
	if not yol.exists():
		continue
	ses, sr = wavOku(yol)
	konusma = konusmaSuresi(ses, sr)
	olcumler[x['id']] = {
		'model': x['model'],
		'tarif': x['tarif'],
		'tohum': x.get('tohum', 0),
		'sureSn': round(len(ses) / sr, 2),
		'dakikadaKelime': round(kelime / (len(ses) / sr) * 60, 1),
		'konusmaSuresiSn': round(konusma, 2),
		**perdeOlc(ses, sr),
	}
olcumYolu.write_text(json.dumps(olcumler, indent=1, ensure_ascii=False), encoding='utf-8')
for k, v in sorted(olcumler.items()):
	print(k, v)
