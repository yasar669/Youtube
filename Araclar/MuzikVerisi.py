# MuzikVerisi (Kural 9): bir sarkinin vurus izgarasindan Remotion'daki Ortak/Video/MuzikIzgarasi.ts'nin bekledigi JSON'u uretir.
# Izgara (vurus periyodu ve 0. vurusun sarki zamani) once ayri olculur (onset otokorelasyonu, bas onsetleri, Whisper satir
# baslari); bu arac yalnizca o izgaradaki her sekizlik konum icin bas ve orta bant onset gucunu (0-1) ve 60 fps bas/RMS
# zarflarini cikarir. Ses dosyasi videoya girmez; yalnizca zamanlama verisi uretilir (Kural 7).
# Gereksinim: numpy (ornegin ~/.local/share/uv/tools/mlx-audio/bin/python).
# Kullanim:
#   python -I Araclar/MuzikVerisi.py --ses Parca.wav --vurus 0.32012 --faz 0.11 --muzik-bas 0 --sure 40 --cikti Muzik.json
# Tum zamanlar ciktida video saniyesine gore yorumlanir: video 0. saniyede sarkinin `muzik-bas` saniyesindedir.
# Istege bagli: --bolum 4 izgarayi onaltiliga incelter (hi-hat gibi vurus arasi vurgular icin; JSON'da "bolum"), her konuma
# tiz bant (hi-hat, 5-10 kHz) gucu dorduncu alan olarak eklenir; zarfOrta melodinin/pad'in kabarip sonmesini (orta bant RMS)
# 60 fps verir. Eski JSON'lar (3 alanli sekizlik, bolum yok) MuzikIzgarasi.ts'de aynen calisir.
import argparse
import json
import subprocess

import numpy as np

a = argparse.ArgumentParser()
a.add_argument("--ses", required=True)
a.add_argument("--vurus", type=float, required=True, help="vurus periyodu (sn)")
a.add_argument("--faz", type=float, required=True, help="0. vurusun sarki zamani (sn)")
a.add_argument("--muzik-bas", type=float, default=0.0)
a.add_argument("--sure", type=float, required=True, help="video suresi (sn)")
a.add_argument("--cikti", required=True)
a.add_argument("--bas-ust", type=float, default=180.0, help="bas bandi ust siniri (Hz)")
a.add_argument("--bolum", type=int, default=2, help="vurus basina konum sayisi (2 = sekizlik, 4 = onaltilik)")
g = a.parse_args()

SR = 22050
ham = subprocess.run(
    ["ffmpeg", "-v", "error", "-ss", str(g.muzik_bas), "-t", str(g.sure + 1), "-i", g.ses, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"],
    check=True, capture_output=True,
).stdout
x = np.frombuffer(ham, dtype=np.int16).astype(np.float32) / 32768.0

HOP, WIN = 220, 2048
kare = np.lib.stride_tricks.sliding_window_view(np.pad(x, (WIN // 2, WIN // 2)), WIN)[::HOP] * np.hanning(WIN)
spek = np.abs(np.fft.rfft(kare, axis=1))
f = np.fft.rfftfreq(WIN, 1 / SR)
fps = SR / HOP


def aki(maske):
    s = np.log1p(100 * spek[:, maske])
    d = np.concatenate([[0], np.maximum(0, np.diff(s, axis=0)).sum(axis=1)])
    return d / (np.percentile(d, 99) + 1e-9)


akiBas = aki((f > 30) & (f < g.bas_ust))
akiOrta = aki((f > 300) & (f < 4000))
akiTiz = aki((f > 5000) & (f < 10000))


def tepe(dizi, t, pencere=0.035):
    i0, i1 = int((t - pencere) * fps), int((t + pencere) * fps) + 1
    i0, i1 = max(0, i0), min(len(dizi), i1)
    return float(dizi[i0:i1].max()) if i1 > i0 else 0.0


# Izgara konumlari (vurus no 1/bolum adimli), video suresi icinde
sekizlik = []
n0 = int(np.ceil((g.muzik_bas - g.faz) / g.vurus * g.bolum))
n = n0
while True:
    no = n / g.bolum
    t = g.faz + no * g.vurus - g.muzik_bas
    if t > g.sure:
        break
    if t >= 0:
        kayit = [no, min(1.0, tepe(akiBas, t)), min(1.0, tepe(akiOrta, t))]
        if g.bolum != 2:
            kayit.append(min(1.0, tepe(akiTiz, t)))
        sekizlik.append(kayit)
    n += 1

# 60 fps zarflar
def zarf(sinyal):
    adim = SR // 60
    k = len(sinyal) // adim
    r = np.sqrt((sinyal[: k * adim].reshape(k, adim) ** 2).mean(axis=1))
    return r / (np.percentile(r, 99) + 1e-9)


basSinyal = np.fft.irfft(np.fft.rfft(x) * (np.fft.rfftfreq(len(x), 1 / SR) < g.bas_ust), n=len(x))
zarfBas = np.clip(zarf(basSinyal), 0, 1)
zarfRms = np.clip(zarf(x), 0, 1)
ortaMaske = (np.fft.rfftfreq(len(x), 1 / SR) > 300) & (np.fft.rfftfreq(len(x), 1 / SR) < 4000)
zarfOrta = np.clip(zarf(np.fft.irfft(np.fft.rfft(x) * ortaMaske, n=len(x))), 0, 1)
kareSayisi = int(g.sure * 60) + 1
veri = {
    "muzikBas": g.muzik_bas,
    "vurus": g.vurus,
    "faz": g.faz,
    "sekizlik": [[s[0]] + [round(v, 3) for v in s[1:]] for s in sekizlik],
    "zarfBas": [round(float(v), 3) for v in zarfBas[:kareSayisi]],
    "zarfRms": [round(float(v), 3) for v in zarfRms[:kareSayisi]],
}
if g.bolum != 2:
    veri["bolum"] = g.bolum
    veri["zarfOrta"] = [round(float(v), 3) for v in zarfOrta[:kareSayisi]]
json.dump(
    veri,
    open(g.cikti, "w", encoding="utf-8"),
    separators=(",", ":"),
)
print(f"Yazildi: {g.cikti} | sekizlik {len(sekizlik)} | zarf {min(kareSayisi, len(zarfBas))} kare")
