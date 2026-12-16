# SesEfektleri: videoya gomulecek kisa ses efektlerini sifirdan sentezler (ortak arac, Kural 9). Hazir ses kutuphanesi
# kullanilmaz; tum efektler matematiksel olarak uretildigi icin lisans sorusu dogmaz. Telefon hoparloru 150 Hz altini
# zayif verdigi icin alcak efektlere doyurma (tanh) ile ust harmonik eklenir.
# Turler:
#   kalp      : "lub-dub" kalp atisi (0.24 sn arayla iki vurus)
#   kivilcim  : kisa citirti ve ince tini (bir isigin yanmasi)
#   yukselis  : baslangic-bitis araliginda tizlesen ve guclenen nefes; bitiste keskin kesilir (bir girise hazirlik)
#   gumbur    : alcak, uzun sonumlu darbe (acilis vurusu)
#   patlama   : buyuk patlama (~6.5 sn, stereo): catlama, perdesi dusen alt darbe ve gogus vurusu, zamanla kararan ates
#               topu govdesi, uzun yuvarlanan gurleme, enkaz, uzak yankilar ve yankilanma; bant dengesi gercek patlama
#               kayitlarina gore (2026-11-24; eski surum orta bantta doyurulmus gurultuydu, hisirti gibi duyuluyordu)
# Kullanim:
#   python -I Araclar/SesEfektleri.py --sure 51 --cikti Efektler.wav \
#       --iz "kalp@6,7,8,9,10" --iz "kivilcim@2.55" --iz "yukselis@10.2-11.0" --iz "gumbur@0" [--seviye kalp=-5]
#   Bir anin seviyesi turun seviyesine gore ayrica kaydirilabilir: --iz "patlama@33.62,35.20:-5" (ikinci patlama 5 dB alcak)
# Cikti: 48 kHz stereo 24 bit WAV; her turun tepe seviyesi dBFS olarak --seviye ile ayarlanir.
import argparse
import subprocess

import numpy as np

SR = 48000
VARSAYILAN_SEVIYE = {'kalp': -5.0, 'kivilcim': -15.0, 'yukselis': -17.0, 'gumbur': -7.0, 'patlama': -1.5}
rng = np.random.default_rng(1933)


def zarf(n, atak, tau):
	t = np.arange(n) / SR
	a = np.clip(t / max(atak, 1e-4), 0, 1)
	return a * np.exp(-np.maximum(0, t - atak) / tau)


def kayan_sinus(n, f0, f1, tau_f):
	t = np.arange(n) / SR
	f = f1 + (f0 - f1) * np.exp(-t / tau_f)
	return np.sin(2 * np.pi * np.cumsum(f) / SR)


def bant(x, f_alt, f_ust):
	X = np.fft.rfft(x)
	f = np.fft.rfftfreq(len(x), 1 / SR)
	X[(f < f_alt) | (f > f_ust)] = 0
	return np.fft.irfft(X, len(x))


def vurus(f0, f1, tau, genlik):
	n = int(0.45 * SR)
	g = kayan_sinus(n, f0, f1, 0.03) * zarf(n, 0.004, tau)
	g = np.tanh(2.6 * g) * genlik  # ust harmonik: telefonda duyulur
	tik = bant(rng.standard_normal(n), 700, 2200) * zarf(n, 0.001, 0.012) * 0.18 * genlik
	return g + tik


def kalp():
	lub = vurus(66, 46, 0.075, 1.0)
	dub = vurus(78, 54, 0.055, 0.68)
	n = int(0.75 * SR)
	y = np.zeros(n)
	y[: len(lub)] += lub
	k = int(0.24 * SR)
	y[k : k + len(dub)] += dub[: n - k]
	return y


def kivilcim():
	n = int(1.1 * SR)
	cit = bant(rng.standard_normal(n), 2500, 9000) * zarf(n, 0.002, 0.05)
	# seyrek citirtilar
	for _ in range(7):
		i = int(rng.uniform(0.0, 0.25) * SR)
		m = int(0.012 * SR)
		cit[i : i + m] += bant(rng.standard_normal(m * 4), 3000, 10000)[:m] * np.exp(-np.arange(m) / (0.003 * SR)) * 0.8
	t = np.arange(n) / SR
	tini = (np.sin(2 * np.pi * 1760 * t) + 0.5 * np.sin(2 * np.pi * 2637 * t)) * zarf(n, 0.01, 0.35) * 0.35
	return cit + tini


def yukselis(sure):
	n = int(sure * SR)
	t = np.arange(n) / SR
	g = rng.standard_normal(n)
	# zamanla yukselen bant: kisa pencerelerle merkez frekansi kaydir
	y = np.zeros(n)
	pencere = int(0.05 * SR)
	for i in range(0, n, pencere // 2):
		j = min(n, i + pencere)
		ilerleme = i / n
		fc = 250 * (12 ** ilerleme)
		parca = bant(np.pad(g[i:j], (0, pencere - (j - i))), fc * 0.6, fc * 1.8)[: j - i]
		y[i:j] += parca * np.hanning(pencere)[: j - i]
	return y * (t / sure) ** 2.2


def gumbur():
	n = int(1.6 * SR)
	g = kayan_sinus(n, 70, 38, 0.08) * zarf(n, 0.006, 0.42)
	g = np.tanh(2.2 * g)
	g += bant(rng.standard_normal(n), 80, 900) * zarf(n, 0.002, 0.06) * 0.25
	return g


def stft_filtre(x, yanit, n=4096, hop=1024):
	# Zamanla degisen filtre: her pencerede yanit(f, t) genlik egrisiyle carpar (ortusmeli topla). Bas ve son pencerelerin
	# normalizasyonu bozmamasi icin sinyal iki yandan doldurulur.
	pen = np.hanning(n)
	N = len(x)
	xp = np.pad(x, (n, 2 * n))
	cikis = np.zeros(len(xp))
	norm = np.zeros(len(xp))
	f = np.fft.rfftfreq(n, 1 / SR)
	for i in range(0, len(xp) - n, hop):
		tc = (i + n / 2 - n) / SR
		y = np.fft.irfft(np.fft.rfft(xp[i : i + n] * pen) * yanit(f, max(0.0, tc)), n) * pen
		cikis[i : i + n] += y
		norm[i : i + n] += pen**2
	return (cikis / np.maximum(norm, 1e-6))[n : n + N]


def yavas_gurultu(n, f_alt, f_ust):
	g = bant(rng.standard_normal(n), f_alt, f_ust)
	return g / (np.max(np.abs(g)) + 1e-9)


def gecikmeli(x, sn, n):
	i = int(sn * SR)
	y = np.zeros(n)
	y[i:] = x[: n - i]
	return y


def patlama():
	# Buyuk patlama (~6.5 sn, stereo). Gercek patlama kayitlarinin bant dengesine gore kurulur: enerji 60-500 Hz'de toplanir,
	# 500-2000 Hz ~10-13 dB, 2-8 kHz ~25-30 dB asagidadir (Wikimedia Commons kamu mali kayitlarinin olcumu, 2026-11-24).
	# Katmanlar: catlama (ilk ms'ler), perdesi dusen alt darbe ve gogus vurusu (tanh: telefonda duyulan harmonikler), zamanla
	# kararan ates topu govdesi, uzun ve yuvarlanan gurleme, enkaz citirtisi ve dusen parca toklari, uzak yamaclardan uc yanki,
	# stereo yankilanma.
	sure = 6.5
	n = int(sure * SR)
	t = np.arange(n) / SR
	atak = lambda s: np.clip(t / s, 0, 1)
	# 1) alt darbe: 106 -> 34 Hz; ~1.5 sn sonumlu, hafif doyurma
	f_alt = 34 + 72 * np.exp(-t / 0.08)
	alt = np.sin(2 * np.pi * np.cumsum(f_alt) / SR) * atak(0.002) * np.exp(-t / 0.35)
	alt = np.tanh(2.0 * alt) / np.tanh(2.0)
	# 2) gogus vurusu: 180 -> 70 Hz, cok kisa; ilk 100 ms'nin tokluğu
	f_gv = 70 + 110 * np.exp(-t / 0.03)
	gogus = np.tanh(2.5 * np.sin(2 * np.pi * np.cumsum(f_gv) / SR) * atak(0.001) * np.exp(-t / 0.09)) / np.tanh(2.5)

	# 3) ates topu govdesi: kahverengiye yakin gurultu, parlaklik 6 kHz'den ~250 Hz'e kararir; iki asamali sonum, girdap dalgasi
	def govde_yaniti(f, tc):
		fc = 400 + 4500 * np.exp(-tc / 0.09) + 1400 * np.exp(-tc / 0.6)
		egim = np.where(f > 150, (np.maximum(f, 1) / 150) ** -0.35, 1.0)
		return egim / np.sqrt(1 + (f / fc) ** 4) / np.sqrt(1 + (90 / np.maximum(f, 1)) ** 4)

	ortak = rng.standard_normal(n)
	govde = []
	for _ in range(2):
		g = stft_filtre(0.75 * ortak + 0.66 * rng.standard_normal(n), govde_yaniti)
		govde.append(g / (np.max(np.abs(g)) + 1e-9))
	girdap = 1 + 0.3 * yavas_gurultu(n, 2, 9)
	# ilk patlak hizla soner, ates topunun kukremesi ~1 sn neredeyse tepe seviyede surer (gercek kayitlardaki gibi)
	govde_zarf = atak(0.004) * (0.2 * np.exp(-t / 0.08) + 0.8 * np.exp(-t / 2.0)) * girdap

	# kukreme zarftan sonra doyurulur: yuksek yerde yogunlasir (telefonda duyulan govde), kuyruk dogal kalir; doyurmanin
	# urettigi tiz cizirti ayni kararan suzgecle temizlenir
	def govde_son_yaniti(f, tc):
		fc = 1.4 * (400 + 4500 * np.exp(-tc / 0.09) + 1400 * np.exp(-tc / 0.6))
		return 1 / np.sqrt(1 + (f / fc) ** 4)

	for k in range(2):
		g = govde[k] * govde_zarf
		g = stft_filtre(np.tanh(4.0 * g / (np.max(np.abs(g)) + 1e-9)), govde_son_yaniti)
		govde[k] = g / (np.max(np.abs(g)) + 1e-9)

	# 4) gurleme: 25-200 Hz, zamanla daha da kararir; yavas yukselir, uzun soner, yuvarlanir (genis stereo)
	def gurleme_yaniti(f, tc):
		fc = 160 + 200 * np.exp(-tc / 1.5)
		return 1 / np.sqrt(1 + (f / fc) ** 4) / np.sqrt(1 + (30 / np.maximum(f, 1)) ** 4)

	gurleme = []
	for _ in range(2):
		g = stft_filtre(rng.standard_normal(n), gurleme_yaniti)
		gurleme.append(g / (np.max(np.abs(g)) + 1e-9))
	yuvarlanma = 1 + 0.45 * yavas_gurultu(n, 0.5, 3)
	gurleme_zarf = (1 - np.exp(-t / 0.15)) * np.exp(-t / 2.2) * yuvarlanma

	# 5) catlama: 600 Hz - 12 kHz kisa patlak ve 9 ms sonra ikinci, daha kucuk dalga (N dalgasi hissi)
	catlama = bant(rng.standard_normal(n), 600, 12000) * atak(0.0002) * np.exp(-t / 0.022)
	catlama += gecikmeli(bant(rng.standard_normal(n), 400, 7000) * atak(0.0005) * np.exp(-t / 0.03), 0.009, n) * 0.6
	catlama /= np.max(np.abs(catlama)) + 1e-9

	# 6) enkaz: seyrek citirtilar (siklik zamanla azalir) ve dusen parcalarin alcak toklari
	enkaz = np.zeros((n, 2))
	an = 0.05
	while an < 3.0:
		an += rng.exponential(1 / (45 * np.exp(-an / 0.7) + 2))
		if an >= 3.0:
			break
		m = int(rng.uniform(0.004, 0.018) * SR)
		fm = rng.uniform(900, 4500)
		p = bant(rng.standard_normal(m * 4), fm * 0.6, fm * 1.6)[:m] * np.exp(-np.arange(m) / (m / 4))
		p *= np.exp(rng.uniform(np.log(0.05), np.log(0.3))) * np.exp(-an / 1.2) / (np.max(np.abs(p)) + 1e-9)
		yon = rng.uniform(0.15, 0.85)
		i = int(an * SR)
		j = min(n, i + m)
		enkaz[i:j, 0] += p[: j - i] * np.sqrt(1 - yon)
		enkaz[i:j, 1] += p[: j - i] * np.sqrt(yon)
	for an in np.sort(rng.uniform(0.6, 2.6, 6)):
		m = int(0.3 * SR)
		tt = np.arange(m) / SR
		tok = np.tanh(2 * np.sin(2 * np.pi * np.cumsum(60 + 50 * np.exp(-tt / 0.02)) / SR) * np.exp(-tt / 0.06)) * 0.18 * np.exp(-an / 1.5)
		yon = rng.uniform(0.2, 0.8)
		i = int(an * SR)
		j = min(n, i + m)
		enkaz[i:j, 0] += tok[: j - i] * np.sqrt(1 - yon)
		enkaz[i:j, 1] += tok[: j - i] * np.sqrt(yon)

	# kuru karisim (sol, sag)
	kuru = np.zeros((n, 2))
	merkez = 0.3 * alt + 0.6 * gogus + 0.4 * catlama
	for k in range(2):
		kuru[:, k] = merkez + 1.0 * govde[k] + 0.35 * gurleme[k] * gurleme_zarf
	kuru += enkaz

	# 7) uzak yamaclardan yankilar: govde ve gogus vurusunun alcak geciren kopyalari (gecikme sn, kazanc, sol pay)
	kaynak = np.mean(kuru, axis=1) - 0.3 * alt
	for gec, kaz, sol, ust in [(0.38, 0.32, 0.7, 900), (0.83, 0.2, 0.3, 600), (1.45, 0.12, 0.5, 400)]:
		y = gecikmeli(bant(kaynak, 30, ust), gec, n) * kaz
		kuru[:, 0] += y * np.sqrt(sol)
		kuru[:, 1] += y * np.sqrt(1 - sol)

	# 8) yankilanma: 3 sn stereo darbe yaniti (RT60 ~2.9 sn), zamanla kararir; birkac erken yansima
	m = int(3.0 * SR)
	tm = np.arange(m) / SR

	def yanki_yaniti(f, tc):
		return 1 / np.sqrt(1 + (f / (600 + 6000 * np.exp(-tc / 0.25))) ** 2)

	islak = np.zeros((n, 2))
	for k in range(2):
		ir = stft_filtre(rng.standard_normal(m), yanki_yaniti) * np.exp(-tm / 0.42) * atak(0.008)[:m]
		for _ in range(6):
			i = int(rng.uniform(0.01, 0.09) * SR)
			ir[i] += rng.uniform(-1, 1) * 0.8 * np.max(np.abs(ir))
		ir /= np.sqrt(np.sum(ir**2)) + 1e-9
		L = n + m
		islak[:, k] = np.fft.irfft(np.fft.rfft(kuru[:, k], L) * np.fft.rfft(ir, L), L)[:n]
	y = kuru + 0.3 * islak * (np.max(np.abs(kuru)) / (np.max(np.abs(islak)) + 1e-9))
	# yumusak doyurma: tepe/ortalama orani biraz duser, patlama yogun duyulur; sonda tik olmasin
	y = np.tanh(1.8 * y / (np.max(np.abs(y)) + 1e-9)) / np.tanh(1.8)
	y *= np.clip((sure - t) / 0.6, 0, 1)[:, None]
	return y


def normalize(x, db):
	t = np.max(np.abs(x)) or 1.0
	return x / t * 10 ** (db / 20)


def ana():
	a = argparse.ArgumentParser()
	a.add_argument('--sure', type=float, required=True)
	a.add_argument('--cikti', required=True)
	a.add_argument('--iz', action='append', default=[])
	a.add_argument('--seviye', action='append', default=[])
	g = a.parse_args()
	seviye = dict(VARSAYILAN_SEVIYE)
	for s in g.seviye:
		k, v = s.split('=')
		seviye[k] = float(v)
	out = np.zeros((int(g.sure * SR) + 7 * SR, 2))
	for iz in g.iz:
		tur, _, zamanlar = iz.partition('@')
		for z in zamanlar.split(','):
			z, _, kayma = z.partition(':')
			if tur == 'yukselis':
				b, e = map(float, z.split('-'))
				x, bas = yukselis(e - b), b
			else:
				x, bas = {'kalp': kalp, 'kivilcim': kivilcim, 'gumbur': gumbur, 'patlama': patlama}[tur](), float(z)
			x = normalize(x, seviye[tur] + (float(kayma) if kayma else 0.0))
			if x.ndim == 1:  # tek kanalli efektler iki kanala ayni gider; patlama stereodur
				x = np.stack([x, x], 1)
			i = int(bas * SR)
			out[i : i + len(x)] += x[: len(out) - i]
	st = out[: int(g.sure * SR)].astype(np.float32)
	subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s24le', g.cikti],
				   input=st.tobytes(), check=True)
	print('yazildi:', g.cikti)


if __name__ == '__main__':
	ana()
