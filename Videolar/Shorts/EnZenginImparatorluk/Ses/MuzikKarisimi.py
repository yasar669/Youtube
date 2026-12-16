# MuzikKarisimi: En Zengin Imparatorluk'un ses izi. Video anlatimsizdir; ses yalnizca muziktir ve kanal sahibinin
# secimiyle (2026-11-23) videoya gomulur: KSLV "Override" (YouTube NS8DPG62Fto) 0:00'dan, video suresince
# (b(72) = 38.94 sn), son vurus (b(71) -> b(72)) icinde sonumlenir. Iki gecisli loudnorm: -14 LUFS, gercek tepe -1.5 dBTP
# (kanal standardi). Cikti dogrudan Ses/Karisim.wav'dir (npm run birlestir bunu bekler).
# Kullanim: python3 -I Ses/MuzikKarisimi.py <sarki.wav>
import json
import re
import subprocess
import sys
from pathlib import Path

VURUS, FAZ = 0.53996, 0.063
b = lambda n: FAZ + n * VURUS
SURE = round(b(72), 3)
SONUM = round(b(71), 3)
kaynak = sys.argv[1]
hedef = Path(__file__).resolve().parent / 'Karisim.wav'
on = f'atrim=0:{SURE},asetpts=PTS-STARTPTS,aresample=48000,afade=t=out:st={SONUM}:d={SURE - SONUM:.3f}'
olcum = subprocess.run(['ffmpeg', '-hide_banner', '-i', kaynak, '-af', on + ',loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, encoding='utf-8', errors='replace').stderr
o = json.loads(re.search(r'\{[^{}]*"input_i"[^{}]*\}', olcum, re.S).group(0))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', kaynak, '-af',
                on + f",loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={o['input_i']}:measured_TP={o['input_tp']}:measured_LRA={o['input_lra']}:measured_thresh={o['input_thresh']}:offset={o['target_offset']}:linear=true,aresample=48000",
                '-ac', '2', '-c:a', 'pcm_s24le', str(hedef)], check=True)
son = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(hedef), '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, encoding='utf-8', errors='replace').stderr
print('Karisim.wav', SURE, 'sn |', ' '.join(l.strip() for l in son.splitlines() if re.match(r'\s+(I|Peak):', l)))
