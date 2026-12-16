# MuzikZarfi: "The Untold" (Secession Studios) muziginin videodaki bolumunu (sarki 53.0-104.0 sn) keser ve kurguya
# bagli kazanc zarfini uygular. Ardindan Karisim adimi (FFmpeg) konusmayla sidechaincompress yapar.
# Zarf: kalp atisindan sonra 10.4-10.95 sn neredeyse sessiz (keman patlamasina hazirlik), konusma boyunca -1.5 dB,
# gunes darbesi (43.0) ve Misak-i Milli tutti'si (47.0) tam guc. Kullanim: python -I MuzikZarfi.py <giris> <cikti>
import subprocess
import sys

import numpy as np

SR = 48000
BAS, SURE = 53.0, 51.0
KAZANC_DB = 3.0
NOKTALAR = [  # (video sn, dB)
	(0.0, 3), (2.3, 3), (2.8, 2), (10.15, 2), (10.4, -16), (10.95, -16), (11.0, 4),
	(17.7, 4), (18.15, -1.5), (42.62, -1.5), (42.95, 2), (43.4, 2), (43.9, -4), (46.75, -4), (46.98, 1), (SURE, 1),
]
ham = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(BAS), '-t', str(SURE), '-i', sys.argv[1], '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'],
					 check=True, capture_output=True).stdout
x = np.frombuffer(ham, dtype=np.float32).reshape(-1, 2).copy()
t = np.arange(len(x)) / SR
zt, zd = zip(*NOKTALAR)
kazanc = 10 ** ((np.interp(t, zt, zd) + KAZANC_DB) / 20)
x *= kazanc[:, None]
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_f32le', sys.argv[2]],
			   input=x.astype(np.float32).tobytes(), check=True)
print('yazildi:', sys.argv[2], f'{len(x) / SR:.2f} sn')
