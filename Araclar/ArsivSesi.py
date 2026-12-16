# ArsivSesi: eski arsiv konusma kayitlarini (optik film, plak, radyo) temizler, istege bagli perde kaydirir ve videoya
# hazir hale getirir (ortak arac, Kural 9). Ses yeniden uretilmez: gurultu bastirma maske tabanlidir (konusmayi suzer,
# yeni ses sentezlemez); perde degisimi Praat PSOLA ile kaydin kendi dalga bicimini kaydirir.
#
# Ilke (Turkiye Shorts'unda olculdu, 2026-11-16): DeepFilterNet eski kayitta gurultuyle birlikte unsuzleri de bastirir;
# ses bogulur ve anlasilirlik duser (Whisper benzerligi ham 0.78 -> tam DFN 0.36). Bu yuzden DFN yalnizca konusma
# aralarinda tam uygulanir; konusma sirasinda kaydin kendisi (hafif klasik gurultu azaltmayla) duyulur. Konusmanin
# icindeki hisirtiyi konusmanin kendisi ve muzik orter. Sonuc: aralar temiz (konusma/ara farki ~58 dB), anlasilirlik
# hama yakin (0.71). Yapay ust harmonik (aexciter) ve atempo ile perde degisimi cizirti yaptigi icin kullanilmaz.
#
# Asamalar:
#   1) On temizlik (FFmpeg): ugultu ve harmoniklerine dar notch, yuksek geciren, tik/citirti temizligi (adeclick).
#   2) DeepFilterNet v3 (MLX, 48 kHz; mlx-community/DeepFilterNet-mlx, MIT/Apache-2.0) -> "temiz" kopya.
#   3) Hafif klasik gurultu azaltma (afftdn) -> "dogal" kopya.
#   4) Konusma etkinligi temiz kopyanin zarfindan (5 ms, esik tepe -38 dB, atak 8 ms, birakma 220 ms):
#      cikis = (1 - w*d) * temiz + w*d * dogal   (w: konusma etkinligi 0-1, d: --dogallik)
#   5) Perde (istege bagli): Praat PSOLA (overlap-add); sure ve kelime zamanlari degismez.
#   6) Istege bagli konusma super cozunurlugu (--superCozunurluk): ClearerVoice-Studio MossFormer2_SR_48K (Apache-2.0;
#      ayri ortam ~/.local/share/SesOnarim, PyTorch, CPU). Eski kayitta kesik olan ust bandi (bizim kopyada 4.7 kHz ustu)
#      konusmaya uygun bicimde yeniden kurar. Model butun dalga bicimini vokoderle yeniden sentezledigi icin (Whisper
#      anlasilirligi 0.67 -> 0.54 dustu) yalnizca ust bandi alinir: 4.6 kHz altinda kaydin kendisi, ustunde model
#      (4.3-4.9 kHz arasi kosinus gecisli, sifir fazli bant birlestirme; gecikme korelasyonla hizalanir). Ornek gosterilen "yapay zekayla
#      iyilestirilmis" Shorts sesinin tonal dengesi (2-4 kHz -14.4, 4-8 kHz -22.8 dB) bu adimla yakalandi (-14.6 / -23.7).
#      Bu bir yapay zeka onarimidir: ust bant modelce uretilir; aciklamada "AI-assisted restoration" diye belirtilir.
#   7) EQ (super cozunurlukte: 200 Hz +2, 1.4 kHz -2.5, 2.8 kHz +8, 4 kHz +3, 10 kHz alcak geciren; ust bant
#      --ustKazanc ile +4.5 dB; degilse netlik EQ: 300 Hz -3, 1.5 kHz +1.5, 2.8 kHz +6, 4.2 kHz +3.5 dB), kompresor, istege bagli yumusak salon, ses yuksekligi hedefi ve
#      gercek tepe sinirlayici.
# Onerilen kip (--temizleyici se, 2026-11-16 Turkiye Shorts'unda kanal sahibinin hisirti ve bogukluk sikayetlerinden sonra):
#   ClearerVoice MossFormer2_SE_48K (Apache-2.0, ~/.local/share/SesOnarim) her yerde tam uygulanir; DeepFilterNet'in aksine
#   unsuzleri korur (Whisper benzerligi 0.78, ham kayitla ayni; tam DFN 0.36). Ardindan netlik EQ (SE_EQ) ve --ustKes ile
#   kaydin kesik bandinin ustu (yalnizca hisirti olan 5.6 kHz ustu) sifir fazli kesilir: konusmadaki 6-12 kHz hisirti
#   -30 dB'den -106 dB'ye iner. --superCozunurluk hisirtiyi geri getirdigi icin bu kipte kullanilmaz.
# Kullanim (mlx-audio ortami; parselmouth bu ortama kuruludur):
#   ~/.local/share/uv/tools/mlx-audio/bin/python -I Araclar/ArsivSesi.py giris.wav cikis.wav \
#       [--ugultu 49.4] [--yarimTon -1] [--lufs -11 | --kazanc 3.2] [--temizleyici se|dfn] [--dogallik 1.0] [--ustKes 5600]
#       [--salon 0.12 --salonRT 1.1 --salonKoyu 2500] [--superCozunurluk]
# Koyu salon (dusuk --salonKoyu) konusmadaki kalan hafif hisirtiyi orter ve sese kursu/salon derinligi verir; parlak
# yanki ise hisirtiyi cogaltir.
# Cikti 48 kHz mono 24 bit WAV.
import argparse
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent / 'Ortak'))
from Platform import data_dir, venv_python  # noqa: E402

SR = 48000
NETLIK_EQ = 'equalizer=f=300:t=o:w=1.0:g=-3,equalizer=f=1500:t=o:w=1.0:g=1.5,equalizer=f=2800:t=o:w=1.2:g=6,equalizer=f=4200:t=o:w=0.8:g=3.5'
SR_EQ = 'equalizer=f=200:t=o:w=1.2:g=2,equalizer=f=1400:t=o:w=1.2:g=-2.5,equalizer=f=2800:t=o:w=1.2:g=8,equalizer=f=4000:t=o:w=0.8:g=3,lowpass=f=10000:p=2'
SR_PY = venv_python(data_dir('SesOnarim', 'SES_ONARIM'))  # separate PyTorch environment (ClearerVoice)
# SE kipinde temizleyicinin cikisina cok az dokunulur: buyuk netlik yukseltmesi kalan hisirtiyi buyutur, yanki ve sert
# sikistirma harmonik olmayan enerji ekler (olcum: 1.5-5 kHz HNR SE cikisinda 10.8 dB, +9 dB EQ + yanki sonrasi 5.7 dB).
# Parlaklik harmonik uyaricidan gelir: temiz sesin 2 kHz ustundeki harmoniklerinden ust harmonik turetir (gurultulu seste
# cizirti yapar, SE sonrasi temiz seste yapmaz). amount 1.5: HNR 8.4, unlulerde 6-12 kHz -34.7 dB (ornek Shorts -35.5).
SE_EQ = 'equalizer=f=200:t=o:w=1.2:g=1.5,equalizer=f=1400:t=o:w=1.2:g=-1.5'
SE_KOMPRESOR = 'acompressor=threshold=-22dB:ratio=2:attack=10:release=150:knee=6:makeup=1'
SE_KOD = '''
import sys, torch
torch.backends.mps.is_available = lambda: False  # MPS float64 desteklemiyor; CPU
from clearvoice import ClearVoice
cv = ClearVoice(task='speech_enhancement', model_names=['MossFormer2_SE_48K'])
cv.write(cv(input_path=sys.argv[1], online_write=False), output_path=sys.argv[2])
'''
SR_KOD = '''
import sys, torch
torch.backends.mps.is_available = lambda: False  # MPS float64 desteklemiyor; CPU
from clearvoice import ClearVoice
cv = ClearVoice(task='speech_super_resolution', model_names=['MossFormer2_SR_48K'])
cv.write(cv(input_path=sys.argv[1], online_write=False), output_path=sys.argv[2])
'''
KOMPRESOR = 'acompressor=threshold=-24dB:ratio=3:attack=8:release=150:knee=6:makeup=1'


def ffmpeg(*a):
	subprocess.run(['ffmpeg', '-v', 'error', '-y', *a], check=True)


def oku(yol):
	b = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(yol), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
	return np.frombuffer(b, np.float32).astype(np.float64)


def yaz(yol, x):
	subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'pcm_f32le', str(yol)],
				   input=x.astype(np.float32).tobytes(), check=True)


def lufs(yol):
	o = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(yol), '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, encoding='utf-8', errors='replace').stderr
	satir = [s for s in o.splitlines() if s.strip().startswith('I:')]
	return float(satir[-1].split()[1])


def konusma_etkinligi(x, esik_db=38.0, atak=0.008, birakma=0.22):
	h = int(0.005 * SR)
	m = len(x) // h
	e = 20 * np.log10(np.sqrt((x[: m * h].reshape(m, h) ** 2).mean(1)) + 1e-9)
	v = (e > np.percentile(e, 99) - esik_db).astype(float)
	ka, kb = 1 - np.exp(-0.005 / atak), 1 - np.exp(-0.005 / birakma)
	w = np.zeros(m)
	s = 0.0
	for i in range(m):
		s += (ka if v[i] > s else kb) * (v[i] - s)
		w[i] = s
	return np.interp(np.arange(len(x)), np.arange(m) * h + h / 2, w)


def salon_tepkisi(sure=0.6, rt60=0.45, on_gecikme=0.012, seed=1933, kesim=3500.0):
	# Yumusak oda: ustel sonumlu, alcak gecirenle koyulasan gurultu kuyrugu (tekrarlayan yansima yok, metalik cinlama olmaz)
	rng = np.random.default_rng(seed)
	n = int(sure * SR)
	t = np.arange(n) / SR
	g = rng.standard_normal(n) * np.exp(-6.91 * t / rt60)
	G = np.fft.rfft(g)
	f = np.fft.rfftfreq(n, 1 / SR)
	G *= 1 / (1 + (f / kesim) ** 4)  # koyu kuyruk: kesimin ustunde hizla duser (hisirtiyi cogaltmaz, orter)
	g = np.fft.irfft(G, n)
	g[: int(on_gecikme * SR)] = 0
	return g / np.sqrt(np.sum(g ** 2))


def katlama(x, h):
	n = len(x) + len(h) - 1
	m = 1 << (n - 1).bit_length()
	return np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(h, m), m)[: len(x)]


def gecikme(a, b, en_cok=0.05):
	# b'nin a'ya gore gecikmesi (ornek); 300-3000 Hz bandinda capraz korelasyon
	n = 1 << (min(len(a), len(b)) - 1).bit_length()
	A, Bf = np.fft.rfft(a, n), np.fft.rfft(b, n)
	f = np.fft.rfftfreq(n, 1 / SR)
	m = (f > 300) & (f < 3000)
	c = np.fft.irfft(np.where(m, Bf * np.conj(A), 0), n)
	k = int(en_cok * SR)
	adaylar = np.concatenate([c[:k], c[-k:]])
	i = int(np.argmax(adaylar))
	return i if i < k else i - 2 * k


def bant_birlestir(alt, ust, f0, f1):
	# Sifir fazli birlestirme: f0 altinda 'alt', f1 ustunde 'ust', arada kosinus gecis
	n = len(alt)
	f = np.fft.rfftfreq(n, 1 / SR)
	w = np.clip((f - f0) / (f1 - f0), 0, 1)
	w = 0.5 - 0.5 * np.cos(np.pi * w)
	return np.fft.irfft(np.fft.rfft(alt) * (1 - w) + np.fft.rfft(ust) * w, n)


def alcak_gecir(x, f0, f1):
	# Sifir fazli kesim: f0'a kadar duz, f0-f1 arasi kosinus gecis, f1 ustu sifir
	n = len(x)
	f = np.fft.rfftfreq(n, 1 / SR)
	w = np.clip((f - f0) / (f1 - f0), 0, 1)
	return np.fft.irfft(np.fft.rfft(x) * (0.5 + 0.5 * np.cos(np.pi * w)), n)


def psola(x, yarim_ton):
	import parselmouth
	from parselmouth.praat import call

	ses = parselmouth.Sound(x, SR)
	man = call(ses, 'To Manipulation', 0.01, 90, 700)
	tier = call(man, 'Extract pitch tier')
	call(tier, 'Multiply frequencies', ses.xmin, ses.xmax, 2 ** (yarim_ton / 12))
	call([tier, man], 'Replace pitch tier')
	y = call(man, 'Get resynthesis (overlap-add)').values[0]
	return np.pad(y, (0, max(0, len(x) - len(y))))[: len(x)]


def ana():
	a = argparse.ArgumentParser()
	a.add_argument('giris')
	a.add_argument('cikis')
	a.add_argument('--ugultu', type=float, default=0.0, help='sebeke ugultusu temel frekansi (Hz); 0 kapatir')
	a.add_argument('--yarimTon', type=float, default=0.0)
	a.add_argument('--lufs', type=float)
	a.add_argument('--kazanc', type=float)
	a.add_argument('--temizleyici', choices=['dfn', 'se'], default='dfn', help='se: ClearerVoice MossFormer2_SE_48K (onerilen)')
	a.add_argument('--dogallik', type=float, help='konusma sirasinda dogal kopyanin payi (dfn: 1.0, se: 0)')
	a.add_argument('--ustKes', type=float, default=0.0, help='bu frekansin ustunu kes (Hz; gecis -400/+400); 0 kapatir')
	a.add_argument('--salonRT', type=float, default=0.45, help='salon sonum suresi RT60 (sn)')
	a.add_argument('--salonKoyu', type=float, default=3500.0, help='salon kuyrugunun kesim frekansi (Hz); dusuk = koyu')
	a.add_argument('--parlaklik', type=float, default=1.5, help='SE kipinde harmonik uyarici miktari (aexciter amount; 0 kapatir)')
	a.add_argument('--salon', type=float, default=0.05, help='salon yankisi karisim orani (0-1)')
	a.add_argument('--superCozunurluk', action='store_true', help='MossFormer2_SR_48K ile ust bandi yeniden kur')
	a.add_argument('--ustKazanc', type=float, default=4.5, help='modelden alinan ust bandin kazanci (dB)')
	g = a.parse_args()

	with tempfile.TemporaryDirectory() as d:
		d = Path(d)
		notch = ','.join(f'bandreject=f={g.ugultu * k:.2f}:t=q:w=8' for k in range(1, 5)) if g.ugultu > 0 else 'anull'
		ffmpeg('-i', g.giris, '-af', f'{notch},highpass=f=85:p=2,adeclick=w=55:o=75:a=2:t=2.5,aresample={SR}:filter_size=64', '-ac', '1', '-c:a', 'pcm_f32le', str(d / 'on.wav'))
		if g.temizleyici == 'se':
			subprocess.run([str(SR_PY), '-I', '-c', SE_KOD, str(d / 'on.wav'), str(d / 'temiz.wav')], check=True, capture_output=True)
		else:
			from mlx_audio.sts.models.deepfilternet import DeepFilterNetModel

			DeepFilterNetModel.from_pretrained().enhance_file(str(d / 'on.wav'), str(d / 'temiz.wav'))
		dogallik = g.dogallik if g.dogallik is not None else (0.0 if g.temizleyici == 'se' else 1.0)
		ffmpeg('-i', str(d / 'on.wav'), '-af', 'afftdn=nr=10:nf=-42:tn=1', '-c:a', 'pcm_f32le', str(d / 'dogal.wav'))
		temiz, dogal = oku(d / 'temiz.wav'), oku(d / 'dogal.wav')
		n = min(len(temiz), len(dogal))
		temiz, dogal = temiz[:n], dogal[:n]
		w = konusma_etkinligi(temiz) * dogallik
		x = (1 - w) * temiz + w * dogal
		if g.yarimTon:
			x = psola(x, g.yarimTon)
		yaz(d / 'perde.wav', x)
		eq = SE_EQ if g.temizleyici == 'se' else NETLIK_EQ
		komp = KOMPRESOR
		if g.temizleyici == 'se':
			komp = SE_KOMPRESOR
			if g.parlaklik > 0:
				eq += f',aexciter=amount={g.parlaklik}:drive=6:blend=0:freq=2000:ceil=9999,lowpass=f=9000:p=2'
		if g.superCozunurluk:
			subprocess.run([str(SR_PY), '-I', '-c', SR_KOD, str(d / 'perde.wav'), str(d / 'sr.wav')], check=True, capture_output=True)
			ust = oku(d / 'sr.wav')
			ust = np.pad(ust, (0, max(0, len(x) - len(ust))))[: len(x)]
			ust = np.roll(ust, -gecikme(x, ust))
			x = bant_birlestir(x, ust * 10 ** (g.ustKazanc / 20), 4300, 4900)
			yaz(d / 'perde.wav', x)
			eq = SR_EQ
		ffmpeg('-i', str(d / 'perde.wav'), '-af', f'{eq},{komp}', '-c:a', 'pcm_f32le', str(d / 'eq.wav'))
		x = oku(d / 'eq.wav')
		if g.ustKes > 0:
			x = alcak_gecir(x, g.ustKes - 400, g.ustKes + 400)
		if g.salon > 0:
			islak = katlama(x, salon_tepkisi(sure=max(0.6, 1.5 * g.salonRT), rt60=g.salonRT, kesim=g.salonKoyu))
			x = x + g.salon * islak * (np.sqrt(np.mean(x ** 2)) / max(1e-9, np.sqrt(np.mean(islak ** 2))))
		yaz(d / 'son.wav', x)
		kazanc = g.kazanc if g.kazanc is not None else (g.lufs - lufs(d / 'son.wav') if g.lufs is not None else 0.0)
		# Sinirlayici tepeleri kestikce ses yuksekligi duser; --lufs hedefinde olcup kazanci en fazla 3 kez duzelt
		for _ in range(3 if g.lufs is not None and g.kazanc is None else 1):
			ffmpeg('-i', str(d / 'son.wav'), '-af', f'volume={kazanc:.2f}dB,aresample=192000,alimiter=limit=0.84:attack=3:release=60:level=false,aresample={SR}',
				   '-c:a', 'pcm_s24le', g.cikis)
			if g.lufs is None or g.kazanc is not None:
				break
			fark = g.lufs - lufs(g.cikis)
			if abs(fark) < 0.2:
				break
			kazanc += fark * 1.3
	print(f'yazildi: {g.cikis}  kazanc {kazanc:+.2f} dB  I {lufs(g.cikis):.1f} LUFS')


if __name__ == '__main__':
	ana()
