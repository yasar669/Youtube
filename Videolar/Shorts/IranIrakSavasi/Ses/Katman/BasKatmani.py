# Iran-Irak Savasi Shorts'unun kendi ses izi: kanalin urettigi ozgun bas katmani (telif yok). Yuklemede YouTube uygulamasi
# kutuphaneden eklenen sarkiyi (Yungatita "7 Weeks & 3 Days", 0:00'dan) bu izin ustune calar; ikisi birlikte duyulur.
# Katman yalnizca Amerika'nin girdigi bolumde vardir (9-14. olcu); oncesi tam sessizliktir. Amerika sarkinin bas ve davul
# girisinde (o(8) = 14.72 sn) iner (kanal sahibinin istegi, 2026-11-29); katman bu girisi kalinlastirir.
#   - 8. olcunun son iki vurusu: yukselen gurultu (riser), inise hazirlik
#   - 9. olcu basi (14.72 sn): derin darbe (Amerika iner, sarkinin bas girisiyle ayni an)
#   - 9-14. olcu: 808 bas, sarkinin bas kokleriyle ayni (Si - La# - Re - Mi, olcu olcu), sarkinin kick'leriyle ayni on altiliklarda
#     (0, 6, 14); telefon hoparlorunde duyulsun diye tanh ile hafif doyurulur (ust harmonikler)
#   - ayni yerlerde alcak bir alt kick (vurusu destekler)
# Zamanlar Remotion Plan.ts ile aynidir: olcu basi o(k) = -0.049 + k * 1.84615; olcumde sarkinin kick'leri izgaradan ~0.023 sn
# sonra geliyor, katman bu kaymayla yerlestirilir (Arastirma/MuzikAnalizi.md).
# Kullanim (video klasorunden): python3 Ses/Katman/BasKatmani.py  -> Ses/Katman/BasKatmani.wav (48 kHz, stereo, 16 bit)
import wave
from pathlib import Path

import numpy as np

SR = 48000
VURUS = 60 / 130
OLCU = 4 * VURUS
FAZ = -0.049
KAYMA = 0.035  # sarkinin kick'leri izgaranin ~0.023 sn arkasinda; 808 atak tepesi icin +0.012 (zarf olcumu)
o = lambda k: FAZ + k * OLCU
SURE = o(14)
ON6 = VURUS / 4

N = int(round(SURE * SR))
sol = np.zeros(N)
sag = np.zeros(N)
rng = np.random.default_rng(1991)


def ekle(sinyal, bas, kanal='ikisi', kazanc=1.0):
	i = int(round(bas * SR))
	if i >= N:
		return
	s = sinyal[: N - i] * kazanc
	if kanal in ('ikisi', 'sol'):
		sol[i:i + len(s)] += s
	if kanal in ('ikisi', 'sag'):
		sag[i:i + len(s)] += s


def zarf(n, atak, dusme, birakma=0.02):
	t = np.arange(n) / SR
	z = np.minimum(1, t / max(atak, 1e-4)) * np.exp(-t / dusme)
	r = int(birakma * SR)
	if r and n > r:
		z[-r:] *= np.linspace(1, 0, r)
	return z


def bas808(f0, sure):
	n = int(sure * SR)
	t = np.arange(n) / SR
	f = f0 * (1 + 1.1 * np.exp(-t / 0.018))  # vurusta kisa perde dususu
	faz = 2 * np.pi * np.cumsum(f) / SR
	x = np.sin(faz)
	x = np.tanh(2.4 * x) / np.tanh(2.4)  # doygunluk: ust harmonikler (telefon hoparlorunde duyulur)
	return x * zarf(n, 0.003, 0.9, 0.03)


def altKick():
	n = int(0.22 * SR)
	t = np.arange(n) / SR
	f = 48 + 75 * np.exp(-t / 0.03)
	x = np.sin(2 * np.pi * np.cumsum(f) / SR) * zarf(n, 0.001, 0.09, 0.01)
	tik = rng.standard_normal(n) * np.exp(-t / 0.002) * 0.25
	return np.tanh(1.6 * (x + tik))


def darbe():
	n = int(2.6 * SR)
	t = np.arange(n) / SR
	f = 30 + 42 * np.exp(-t / 0.35)
	x = np.sin(2 * np.pi * np.cumsum(f) / SR) * zarf(n, 0.002, 1.1, 0.2)
	gurultu = rng.standard_normal(n)
	# alcak gecirgen gurultu (gumburtu): basit tek kutuplu suzgec
	g = np.zeros(n)
	a = np.exp(-2 * np.pi * 180 / SR)
	for i in range(1, n):
		g[i] = a * g[i - 1] + (1 - a) * gurultu[i]
	g = g / np.abs(g).max() * np.exp(-t / 0.25)
	return np.tanh(1.8 * (x + 0.55 * g))


def riser(sure):
	n = int(sure * SR)
	t = np.arange(n) / SR
	u = t / sure
	cikti = []
	for kanal in range(2):
		g = rng.standard_normal(n)
		# yukari kayan bant geciren (iki tek kutuplu suzgec farki), 300 Hz -> 5 kHz
		fc = 300 * (5000 / 300) ** u
		lp = np.zeros(n)
		hp_izi = np.zeros(n)
		for i in range(1, n):
			a = np.exp(-2 * np.pi * fc[i] / SR)
			lp[i] = a * lp[i - 1] + (1 - a) * g[i]
			b = np.exp(-2 * np.pi * fc[i] * 0.35 / SR)
			hp_izi[i] = b * hp_izi[i - 1] + (1 - b) * g[i]
		x = lp - hp_izi
		x = x / (np.abs(x).max() + 1e-9) * (u ** 2.2)
		cikti.append(x)
	return cikti


# 8. olcunun son iki vurusu: riser (darbede kesilir)
GIRIS = 8
rs = riser(2 * VURUS)
ekle(rs[0], o(GIRIS) - 2 * VURUS + KAYMA, 'sol', 0.32)
ekle(rs[1], o(GIRIS) - 2 * VURUS + KAYMA, 'sag', 0.32)
# 9. olcu basi: darbe
ekle(darbe(), o(GIRIS) + KAYMA, kazanc=0.62)
# 9-14. olcu: 808 bas ve alt kick; kokler sarkinin 4 olculuk dongusu (o(8)'den: Si, La#, Re, Mi)
DONGU = [61.735, 58.270, 73.416, 82.407]  # B1, A#1, D2, E2
KOKLER = {k: DONGU[(k - 8) % 4] for k in range(GIRIS, 14)}
SON = max(KOKLER)
DESEN = [(0, 6), (6, 8), (14, 2)]  # (on altilik, uzunluk on altilik)
for k, f0 in KOKLER.items():
	for bas, uz in DESEN:
		t0 = o(k) + bas * ON6 + KAYMA
		sure = uz * ON6 if not (k == SON and bas == 14) else (SURE - t0)
		ekle(bas808(f0, sure), t0, kazanc=0.5)
		ekle(altKick(), t0, kazanc=0.42)

# son: 0.15 sn yumusak bitis
r = int(0.15 * SR)
sol[-r:] *= np.linspace(1, 0, r)
sag[-r:] *= np.linspace(1, 0, r)
tepe = max(np.abs(sol).max(), np.abs(sag).max())
olcek = 10 ** (-2.0 / 20) / tepe  # tepe -2 dBFS (yaklasik -14 LUFS; sarkinin bu bolumu -9.3 LUFS)
sol *= olcek
sag *= olcek
st = np.stack([sol, sag], 1)
cikti = Path(__file__).with_name('BasKatmani.wav')
with wave.open(str(cikti), 'wb') as w:
	w.setnchannels(2)
	w.setsampwidth(2)
	w.setframerate(SR)
	w.writeframes((np.clip(st, -1, 1) * 32767).astype(np.int16).tobytes())
bolum = st[int(o(GIRIS) * SR):]
print(f'yazildi: {cikti.name}, {SURE:.3f} sn; 9-14. olcu RMS {20 * np.log10(np.sqrt((bolum ** 2).mean())):.1f} dBFS, tepe -2.0 dBFS')
