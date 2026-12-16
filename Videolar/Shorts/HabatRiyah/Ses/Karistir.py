# Karistir: HabatRiyah Shorts'unun son ses karisimi. Plan: Remotion/Kaynak/Videolar/HabatRiyah/SesPlani.json (Ses/PlanOlustur.py).
#   1) Muzik: nasheed kaydi (Ham/Nasheed.wav, YouTube 3DdMYbsrzoY, 48 kHz) plandaki parcalarla yerlesir. Su anki plan tek
#      parca: sarki kendi hizinda ve kesintisiz, 2.0 sn'den baslar (yumusak giris), sonda kararma. Plan birden fazla parca ve
#      kopru ugultusu da tasiyabilir (eski surum; bkz. Arastirma/MuzikAnalizi.md).
#   2) Anlatim: kanal sesi cumleleri plandaki video saniyelerine yerlesir ve uzun video zinciriyle ayni temizlikten gecer
#      (Araclar/SesKarisimi.py: highpass 70 Hz, de-esser, hafif sikistirma).
#   3) Muzik anlatim sirasinda sidechaincompress ile kisilir (Kural 7); bosluklarda nasheed tam seviyede duyulur.
#   4) Iki gecisli loudnorm: -14 LUFS, gercek tepe -1.5 dBTP.
# Kullanim: python3 -I Ses/Karistir.py  (video klasorunden; cikti: Ses/Karisim.wav)
import json
import re
import subprocess
from pathlib import Path

KLASOR = Path(__file__).resolve().parent
PLAN = KLASOR.parents[3] / 'Remotion/Kaynak/Videolar/HabatRiyah/SesPlani.json'
plan = json.loads(PLAN.read_text(encoding='utf-8'))
SURE = plan['sure']
ISLENMIS = KLASOR / 'Islenmis'
ISLENMIS.mkdir(exist_ok=True)
GECIS = 0.006


def ff(*args):
	subprocess.run(['ffmpeg', '-v', 'error', '-y', *args], check=True)


# 1) Muzik: her parca kendi video saniyesine gecikmeyle yerlesir; kopru ugultusu ayni yatagin icindedir
yollar = []
for i, p in enumerate(plan['muzik']):
	u = p['sarkiSon'] - p['sarkiBas']
	giris = p.get('giris', GECIS)
	sonum = p.get('sonum', GECIS)
	ms = int(round(p['videoBas'] * 1000))
	yollar.append(
		f"[0:a]atrim={p['sarkiBas']}:{p['sarkiSon']},asetpts=PTS-STARTPTS,afade=t=in:d={giris},afade=t=out:st={u - sonum:.3f}:d={sonum},"
		f"adelay={ms}|{ms},apad=whole_dur={SURE}[p{i}]"
	)
n = len(plan['muzik'])
etiketler = ''.join(f'[p{i}]' for i in range(n))
k = plan.get('kopru')
if k:
	ku = k['sarkiSon'] - k['sarkiBas']
	kms = int(round(k['videoBas'] * 1000))
	yollar.append(
		f"[0:a]atrim={k['sarkiBas']}:{k['sarkiSon']},asetpts=PTS-STARTPTS,highpass=f={k['yuksekGecis']}:poles=2,volume={k['kazancDb']}dB,"
		f"afade=t=in:d={k['giris']},afade=t=out:st={ku - k['cikis']:.3f}:d={k['cikis']},adelay={kms}|{kms},apad=whole_dur={SURE}[kp]"
	)
	etiketler += '[kp]'
	n += 1
birles = etiketler + f"amix=inputs={n}:duration=longest:normalize=0,atrim=0:{SURE}[m]"
ff('-i', str(KLASOR / 'Ham/Nasheed.wav'), '-filter_complex', ';'.join(yollar) + ';' + birles, '-map', '[m]', '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s24le', str(ISLENMIS / 'NasheedMontaj.wav'))

# 2) Anlatim yerlesimi ve temizligi
girdiler, yollar = [], []
for i, c in enumerate(plan['anlatim']):
	girdiler += ['-i', str(KLASOR / 'Cumleler' / c['dosya'])]
	ms = int(round(c['bas'] * 1000))
	yollar.append(f"[{i}:a]aresample=48000,adelay={ms},apad=whole_dur={SURE}[c{i}]")
n = len(plan['anlatim'])
# Muzik one ciktigi icin anlatima hafif bir varlik (presence) artisi verilir: 3 kHz cevresi +3 dB
karis = ''.join(f'[c{i}]' for i in range(n)) + f"amix=inputs={n}:duration=longest:normalize=0,atrim=0:{SURE},highpass=f=70,deesser=i=0.35,acompressor=threshold=-21dB:ratio=2.5:attack=8:release=140:makeup=2,equalizer=f=3000:t=q:w=1.2:g=3,pan=stereo|c0=c0|c1=c0[a]"
ff(*girdiler, '-filter_complex', ';'.join(yollar) + ';' + karis, '-map', '[a]', '-c:a', 'pcm_s24le', str(ISLENMIS / 'AnlatimYerlesik.wav'))

# 3) Karisim: nasheed one cikar (kanal sahibi: "muzigi coskulu ver, korkma sesten"); anlatim varken yalnizca hafifce
#    (yaklasik 4-5 dB) kisilir, bosluklarda tam seviyede calar
ff(
	'-i', str(ISLENMIS / 'NasheedMontaj.wav'), '-i', str(ISLENMIS / 'AnlatimYerlesik.wav'), '-filter_complex',
	'[1:a]asplit=2[konusma][yan];'
	'[0:a]volume=0dB[muz];'
	'[muz][yan]sidechaincompress=threshold=0.03:ratio=3:attack=15:release=320:makeup=1[muzik];'
	f'[muzik][konusma]amix=inputs=2:duration=longest:normalize=0,apad=whole_dur={SURE},atrim=0:{SURE}[o]',  # sidechaincompress son kareyi kisaltabilir
	'-map', '[o]', '-c:a', 'pcm_s24le', str(ISLENMIS / 'KarisimHam.wav'),
)

# 4) Iki gecisli loudnorm
olcum = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(ISLENMIS / 'KarisimHam.wav'), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'],
                       capture_output=True, encoding='utf-8', errors='replace').stderr
o = json.loads(re.search(r'\{[^{}]*"input_i"[^{}]*\}', olcum, re.S).group(0))
ff('-i', str(ISLENMIS / 'KarisimHam.wav'), '-af',
   f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={o['input_i']}:measured_TP={o['input_tp']}:measured_LRA={o['input_lra']}:measured_thresh={o['input_thresh']}:offset={o['target_offset']}:linear=true,aresample=48000",
   '-c:a', 'pcm_s24le', str(KLASOR / 'Karisim.wav'))
son = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(KLASOR / 'Karisim.wav'), '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, encoding='utf-8', errors='replace').stderr
print('Karisim.wav', ' '.join(l.strip() for l in son.splitlines() if re.match(r'\s+(I|LRA|Peak):', l)))
