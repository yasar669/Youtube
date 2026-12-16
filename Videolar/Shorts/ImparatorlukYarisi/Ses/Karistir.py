# KULLANILMIYOR (2026-11-23): kanal sahibi anlatimi kaldirtti; video sessiz teslim edilir. Dosya ilk surumun kaydidir.
# Karistir: Imparatorluk Yarisi Shorts'unun ses karisimi.
#   Muzik videoya GOMULMEZ (Kural 7): INTERWORLD "METAMORPHOSIS" telefonda Shorts kutuphanesinden 0:00'dan eklenir. Bu dosya
#   yalnizca kanal sesi anlatimini tasir; cumleler muzik izgarasina bagli video saniyelerine yerlesir (Remotion Plan.ts ile
#   ayni formul: b(n) = FAZ + n * VURUS) ve uzun video zinciriyle ayni temizlikten gecer (highpass, de-esser, hafif
#   sikistirma). Iki gecisli loudnorm: -14 LUFS, gercek tepe -1.5 dBTP.
# Kullanim: python3 -I Ses/Karistir.py  (video klasorunden; cikti: Ses/Karisim.wav)
import json
import re
import subprocess
from pathlib import Path

KLASOR = Path(__file__).resolve().parent
ISLENMIS = KLASOR / 'Islenmis'
ISLENMIS.mkdir(exist_ok=True)

VURUS = 0.34268
FAZ = 0.0112


def b(n):
	return FAZ + n * VURUS


SURE = round(b(112), 3)
# Plan.ts ANLATIM ile ayni yerlesim
YERLESIM = {'A1': 0.3, 'A2': b(16) + 0.2, 'A3': b(32) + 0.28, 'A4': b(75) + 0.05, 'A5': b(79) + 0.1, 'A6': b(96) + 0.14}


def ff(*arg):
	subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', *arg], check=True)


girdiler, yollar = [], []
for i, (cid, bas) in enumerate(YERLESIM.items()):
	dosya = sorted((KLASOR / 'Cumleler').glob(f'{cid}_01_*.wav'))[-1]
	girdiler += ['-i', str(dosya)]
	ms = int(round(bas * 1000))
	yollar.append(f'[{i}:a]aresample=48000,adelay={ms},apad=whole_dur={SURE}[c{i}]')
n = len(YERLESIM)
karis = ''.join(f'[c{i}]' for i in range(n)) + (
	f'amix=inputs={n}:duration=longest:normalize=0,atrim=0:{SURE},highpass=f=70,deesser=i=0.35,'
	'acompressor=threshold=-21dB:ratio=2.5:attack=8:release=140:makeup=2,equalizer=f=3000:t=q:w=1.2:g=2.5,pan=stereo|c0=c0|c1=c0[a]'
)
ff(*girdiler, '-filter_complex', ';'.join(yollar) + ';' + karis, '-map', '[a]', '-c:a', 'pcm_s24le', str(ISLENMIS / 'AnlatimYerlesik.wav'))

olcum = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(ISLENMIS / 'AnlatimYerlesik.wav'), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'],
                       capture_output=True, encoding='utf-8', errors='replace').stderr
o = json.loads(re.search(r'\{[^{}]*"input_i"[^{}]*\}', olcum, re.S).group(0))
ff('-i', str(ISLENMIS / 'AnlatimYerlesik.wav'), '-af',
   f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={o['input_i']}:measured_TP={o['input_tp']}:measured_LRA={o['input_lra']}:measured_thresh={o['input_thresh']}:offset={o['target_offset']}:linear=true,aresample=48000",
   '-c:a', 'pcm_s24le', str(KLASOR / 'Karisim.wav'))
son = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(KLASOR / 'Karisim.wav'), '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, encoding='utf-8', errors='replace').stderr
print('Karisim.wav', SURE, 'sn', ' '.join(l.strip() for l in son.splitlines() if re.match(r'\s+(I|LRA|Peak):', l)))
for cid, bas in YERLESIM.items():
	print(f'  {cid}: {bas:.2f} sn')
