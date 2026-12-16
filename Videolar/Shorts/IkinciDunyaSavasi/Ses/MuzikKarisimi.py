# MuzikKarisimi: Ikinci Dunya Savasi (Almanya-Italya) Shorts'unun ses izi. Video anlatimsizdir; ses muzik ve iki efektten
# olusur. Muzik kanal sahibinin secimiyle (2026-11-24) videoya gomulur: Pastel Ghost "Shadows" (slowed; YouTube Music
# ZpCmYiZrKcM) 0:00'dan, video suresince (b(62) = 39.31 sn), son iki vurusta (b(60) -> b(62)) sonumlenir.
# 4. surum (kanal sahibinin istegi): 6 Agustos 1945 "gumm"u. 5. surum (kanal sahibinin istegi: "tek patlama, guclu bir
# patlama"): yalnizca b(53)'te tek buyuk patlama (Hiroshima); Nagasaki sessiz. Muzik patlamadan 0.12 sn once nefesini tutar
# (-18 dB), patlamanin govdesi boyunca -18 dB kalir, sonra -12 dB'e acilir, kapanista (b(58)) 0.3 sn'de geri gelir. Efekt
# Araclar/SesEfektleri.py ile sifirdan sentezlenir (lisans sorusu yok), Ses/Efektler.wav'a yazilir.
# Iki gecisli loudnorm: -14 LUFS, gercek tepe -1.5 dBTP (kanal standardi). Cikti Ses/Karisim.wav (npm run birlestir bunu
# bekler). Zamanlar Remotion/Kaynak/Videolar/IkinciDunyaSavasi/Plan.ts ile aynidir.
# Kullanim (numpy gerekir): <python> -I Ses/MuzikKarisimi.py <sarki.wav>
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np

VURUS, FAZ = 0.63247, 0.0949
b = lambda n: FAZ + n * VURUS
SURE = round(b(62), 3)
SONUM = round(b(60), 3)
ATOM, KAPANIS = b(53), b(58)
# kisma: patlamadan once nefes (sn), govde boyunca derin kisma, sonra orta kisma; kapanista donus (sn)
KISMA_ONCE, KISMA_DERIN_DB, KISMA_ORTA_DB, KISMA_ACILMA, KISMA_DONUS = 0.12, -18.0, -12.0, (1.8, 1.0), 0.3
# patlamanin tepe seviyesi (dBFS): loudnorm'un dogrusal kalmasi icin muzigin gercek tepesinin altinda tutulur
PATLAMA_DB = -0.8
SR = 48000

kaynak = sys.argv[1]
klasor = Path(__file__).resolve().parent
hedef = klasor / 'Karisim.wav'
efekt = klasor / 'Efektler.wav'
repo = klasor.parents[3]

# 1) efektler (lisanssiz sentez)
subprocess.run([sys.executable, '-I', str(repo / 'Araclar' / 'SesEfektleri.py'), '--sure', str(SURE), '--cikti', str(efekt),
				'--iz', f'patlama@{ATOM:.3f}', '--seviye', f'patlama={PATLAMA_DB}'], check=True)


def oku(yol):
	ham = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(yol), '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
	return np.frombuffer(ham, np.float32).reshape(-1, 2).astype(np.float64)


# 2) muzik: kisma ve sonum zarfi ornek hassasiyetinde
m = oku(kaynak)[: int(round(SURE * SR))]
t = np.arange(len(m)) / SR
yumusak = lambda x: 0.5 - 0.5 * np.cos(np.pi * np.clip(x, 0, 1))  # tiksiz rampa
giris = yumusak((t - (ATOM - KISMA_ONCE)) / KISMA_ONCE)
acilma = yumusak((t - (ATOM + KISMA_ACILMA[0])) / KISMA_ACILMA[1])
donus = yumusak((t - (KAPANIS - KISMA_DONUS)) / KISMA_DONUS)
g = 10 ** ((KISMA_DERIN_DB + (KISMA_ORTA_DB - KISMA_DERIN_DB) * acilma) / 20)
kazanc = 1 - (1 - g) * giris * (1 - donus)
e = oku(efekt)[: len(m)]
if len(e) < len(m):
	e = np.pad(e, ((0, len(m) - len(e)), (0, 0)))
# patlamanin gurleme kuyrugu muzik donmeden (b58, parcanin en guclu bas vurusu) 0.8 sn icinde -14 dB'e iner: kuyrugun alcak
# frekanslari vurusla ust uste binip gercek tepeyi asmasin (loudnorm dogrusal kalir), kapanis temiz duyulsun
e = e * (1 - 0.8 * yumusak((t - (KAPANIS - 0.8)) / 0.8))[:, None]
karisim = m * kazanc[:, None] + e
karisim *= np.clip((SURE - t) / (SURE - SONUM), 0, 1)[:, None]

with tempfile.TemporaryDirectory() as gecici:
	ara = Path(gecici) / 'karisim.wav'
	subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_f32le', str(ara)],
				   input=karisim.astype(np.float32).tobytes(), check=True)
	# 3) iki gecisli loudnorm
	olcum = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(ara), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'],
						   capture_output=True, encoding='utf-8', errors='replace').stderr
	o = json.loads(re.search(r'\{[^{}]*"input_i"[^{}]*\}', olcum, re.S).group(0))
	ikinci = subprocess.run(['ffmpeg', '-hide_banner', '-y', '-i', str(ara), '-af',
							 f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={o['input_i']}:measured_TP={o['input_tp']}:measured_LRA={o['input_lra']}:measured_thresh={o['input_thresh']}:offset={o['target_offset']}:linear=true:print_format=json,aresample=48000",
							 '-ac', '2', '-c:a', 'pcm_s24le', str(hedef)], capture_output=True, encoding='utf-8', errors='replace')
	if ikinci.returncode:
		sys.exit(ikinci.stderr)
	tur = re.search(r'"normalization_type"\s*:\s*"([^"]+)"', ikinci.stderr)
	print('olcum:', {k: o[k] for k in ('input_i', 'input_tp', 'input_lra')}, '| normalizasyon:', tur.group(1) if tur else '?')

son = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(hedef), '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, encoding='utf-8', errors='replace').stderr
print('Karisim.wav', SURE, 'sn |', ' '.join(l.strip() for l in son.splitlines() if re.match(r'\s+(I|Peak):', l)))
