# MuzikZarfi: "The Untold" (Secession Studios) muziginden videonun 56 sn'lik muzik izini kurar ve kurguya bagli kazanc
# zarfini uygular. Ardindan Karisim adimi (FFmpeg) konusmayla sidechaincompress yapar.
# Montaj (2026-11-16, ikinci surum; kanal sahibi acilisin yavas ve muzigin sakin akmasini istedi):
#   video 0.0-8.0  = sarki 16.0-24.0 (bas ve alt yaylilarin sekizlik ostinatosu girer; muzigin anlasilir baslangici)
#   video 8.0-56.0 = sarki 56.0-104.0 (geri cekilme, 64.0 keman = video 16.0, kirilma 96.25-99.75 = video 48.25-51.75,
#                    tutti 100.0 = video 52.0)
#   Ek noktasi video 8.0, iki taraf da olcu basi (120 BPM, olcu 2 sn) ve ayni tonalite (G# minor). 40 ms esit-guc
#   capraz gecis ekin ortasina oturur.
# Zarf: acilis sakin ama duyulur (sarki 16-24 cok sessiz kaydedilmis oldugu icin +7..+10.5 dB, eke dogru azalir), kalp atislari 11-15,
# 15.4-15.95 neredeyse sessiz (keman patlamasina hazirlik), konusma boyunca muzik onceki surumden 4.5 dB yukarida
# (konusmanin altinda daha dolgun yatak), gunes darbesi (48.0) ve Misak-i Milli tutti'si (52.0) tam guc.
# Kullanim: python -I MuzikZarfi.py <giris> <cikti>
import subprocess
import sys

import numpy as np

SR = 48000
SURE = 56.0
EK = 8.0  # video saniyesi
PARCALAR = [(16.0, 0.0, EK), (56.0, EK, SURE)]  # (sarki bas, video bas, video son)
CAPRAZ = 0.040
ACILIS = 0.3
ALT_FREKANS, ALT_GIRIS = 120.0, 1.5  # ekten sonra alcak bas bandinin acilma suresi (sn)
KAZANC_DB = 3.0
NOKTALAR = [  # (video sn, dB)
	(0.0, 10.5), (5.0, 9.5), (7.98, 7.0), (8.02, 2), (15.15, 2), (15.4, -16), (15.95, -16), (16.0, 4),
	(22.7, 4), (23.15, 3), (47.62, 3), (47.95, 4), (48.4, 4), (48.9, -4), (51.75, -4), (51.98, 1), (SURE, 1),
]


def oku(bas, sure):
	ham = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{bas:.4f}', '-t', f'{sure:.4f}', '-i', sys.argv[1], '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'],
						 check=True, capture_output=True).stdout
	return np.frombuffer(ham, dtype=np.float32).reshape(-1, 2).astype(np.float64)


n = int(round(SURE * SR))
x = np.zeros((n, 2))
yarim = CAPRAZ / 2
for i, (sb, vb, vs) in enumerate(PARCALAR):
	# Her parca ekin iki yaninda yarim capraz gecis kadar fazla okunur
	once = yarim if i > 0 else 0.0
	sonra = yarim if i < len(PARCALAR) - 1 else 0.0
	if i > 0:
		# Sarki 56'daki alcak bas ugultusu (120 Hz alti) 16-24'te yok (yaklasik 25 dB fark); ekte ani bas girisi olmasin
		# diye bu bant ekten sonra ALT_GIRIS saniyede yumusakca acilir. Alcak bant, ekin 2 sn oncesini de iceren
		# okumadan FFT ile ayrilir; rampa 1'e ulastiginda sinyal kaynakla birebir aynidir.
		baglam = 2.0
		q = oku(sb - once - baglam, (vs - vb) + once + sonra + baglam)
		f = np.fft.rfftfreq(len(q), 1 / SR)
		alcak = np.fft.irfft(np.fft.rfft(q, axis=0) * (f < ALT_FREKANS)[:, None], len(q), axis=0)
		j = int(round(baglam * SR))
		p, alcak = q[j:], alcak[j:]
		u = np.clip(np.arange(len(p)) / (ALT_GIRIS * SR), 0, 1)
		rampa = u * u * (3 - 2 * u)
		p = p - (1 - rampa)[:, None] * alcak
	else:
		p = oku(sb - once, (vs - vb) + once + sonra)
	b = int(round((vb - once) * SR))
	m = min(len(p), n - b)
	p = p[:m]
	g = np.ones(m)
	k = int(round(CAPRAZ * SR))
	if once:
		g[:k] *= np.sin(0.5 * np.pi * np.arange(k) / k)  # esit-guc giris
	if sonra:
		g[-k:] *= np.cos(0.5 * np.pi * np.arange(k) / k)  # esit-guc cikis
	x[b : b + m] += p * g[:, None]
t = np.arange(n) / SR
zt, zd = zip(*NOKTALAR)
kazanc = 10 ** ((np.interp(t, zt, zd) + KAZANC_DB) / 20)
kazanc *= np.clip(t / ACILIS, 0, 1) ** 2
x *= kazanc[:, None]
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_f32le', sys.argv[2]],
			   input=x.astype(np.float32).tobytes(), check=True)
print('yazildi:', sys.argv[2], f'{len(x) / SR:.2f} sn')
