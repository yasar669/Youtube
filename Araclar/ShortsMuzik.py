# ShortsMuzik: Shorts'a gomulen muzigin ses izini uretir (ortak altyapi, Kural 9). Sarki `--bas` saniyesinden kesilmeden
# `--sure` boyunca calar, son `--sonum` saniyede yumusakca (kosinus) sonumlenir, iki gecisli loudnorm ile kanal standardina
# (-14 LUFS, gercek tepe -1.5 dBTP) getirilir. Efekt ya da kisma gerektiren videolar kendi karisim betigini yazar; bu arac
# yalnizca "sarki, bas, sure, sonum" durumunu kapsar. Video akisina dokunmaz; Cikti: Ses/Karisim.wav (npm run birlestir).
# Tepeler loudnorm'dan once alimiter ile hedef tepenin 1.5 dB altina sinirlanir (dogrusal normalizasyon icin).
# Kullanim: python3 -I Araclar/ShortsMuzik.py --ses <sarki.wav> --bas 0 --sure 34.94 --sonum 0.46 --cikti Ses/Karisim.wav
import argparse
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

a = argparse.ArgumentParser()
a.add_argument('--ses', required=True)
a.add_argument('--bas', type=float, default=0.0, help='sarkinin videonun 0. saniyesine denk gelen ani (sn)')
a.add_argument('--sure', type=float, required=True, help='video suresi (sn)')
a.add_argument('--sonum', type=float, default=0.5, help='sondaki sonum suresi (sn)')
a.add_argument('--giris', type=float, default=0.0, help='bastaki yumusak giris (sn; Kural 13: muzik ilk saniyeden duyulur, varsayilan 0)')
a.add_argument('--cikti', required=True)
a.add_argument('--lufs', type=float, default=-14.0)
a.add_argument('--tepe', type=float, default=-1.5)
g = a.parse_args()

sonumBas = max(0.0, g.sure - g.sonum)
filtre = f"atrim=start={g.bas}:duration={g.sure},asetpts=PTS-STARTPTS,aresample=48000"
# tepeleri sinirla: yuksek mastirli sarkilarda loudnorm'un dogrusal (linear) kalabilmesi icin gercek tepe hedefin altina
# inmelidir; limiter kisa ataklarla yalnizca en ust tepeleri tirpanlar
filtre += f",alimiter=limit={10 ** ((g.tepe - 1.5) / 20):.4f}:attack=3:release=60:level=disabled"
if g.giris > 0:
	filtre += f",afade=t=in:st=0:d={g.giris}:curve=hsin"
if g.sonum > 0:
	filtre += f",afade=t=out:st={sonumBas:.4f}:d={g.sonum}:curve=hsin"

with tempfile.TemporaryDirectory() as gecici:
	ara = Path(gecici) / 'kesit.wav'
	subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', g.ses, '-af', filtre, '-ac', '2', '-c:a', 'pcm_f32le', str(ara)], check=True)
	olcum = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(ara), '-af', f'loudnorm=I={g.lufs}:TP={g.tepe}:LRA=11:print_format=json', '-f', 'null', '-'],
						   capture_output=True, encoding='utf-8', errors='replace').stderr
	o = json.loads(re.search(r'\{[^{}]*"input_i"[^{}]*\}', olcum, re.S).group(0))
	ikinci = subprocess.run(['ffmpeg', '-hide_banner', '-y', '-i', str(ara), '-af',
							 f"loudnorm=I={g.lufs}:TP={g.tepe}:LRA=11:measured_I={o['input_i']}:measured_TP={o['input_tp']}:measured_LRA={o['input_lra']}:measured_thresh={o['input_thresh']}:offset={o['target_offset']}:linear=true:print_format=json,aresample=48000,apad=whole_dur={g.sure}",
							 '-t', f'{g.sure}', '-ac', '2', '-c:a', 'pcm_s24le', g.cikti], capture_output=True, encoding='utf-8', errors='replace')
	if ikinci.returncode:
		sys.exit(ikinci.stderr)
	tur = re.search(r'"normalization_type"\s*:\s*"([^"]+)"', ikinci.stderr)
	print('olcum:', {k: o[k] for k in ('input_i', 'input_tp', 'input_lra')}, '| normalizasyon:', tur.group(1) if tur else '?')

son = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', g.cikti, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, encoding='utf-8', errors='replace').stderr
sure = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', g.cikti], capture_output=True, encoding='utf-8', errors='replace').stdout.strip()
print(Path(g.cikti).name, sure, 'sn |', ' '.join(l.strip() for l in son.splitlines() if re.match(r'\s+(I|Peak):', l)))
