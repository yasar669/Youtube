# Seslendir: senaryo JSON'undan yapay zeka anlatimi uretir (mlx-audio ile Mac uzerinde, yerel).
# Her cumle ayri uretilir; boylece cumle ve sahne zamanlamalari kesin bilinir. Bunlar Remotion sahne
# senkronu ve YouTube altyazisi (SRT) icin kullanilir. Ortak arac (Kural 9): her videoda ayni sekilde calisir.
#
# Iki motor:
#   "kanalSesi" (kanalin kendi sesi): Kanal/KanalSesi/Referans/Kimlik.json'daki tasarlanmis ses, VoxCPM2 (Apache 2.0)
#     ile referans + istem (devam) kipinde klonlanir. Gercek bir kisinin sesi degildir (Kural 4). 48 kHz.
#     Okunus: IPA desteklenmez; "yazilis" sozlugu kelimeyi okunacagi bicimde yeniden yazar. Yillar (1884, 1880s)
#     otomatik olarak yaziya cevrilir (eighteen eighty-four, eighteen eighties).
#   "kokoro" (eski videolar): Kokoro-82M hazir sesleri, "telaffuz" sozlugu IPA ile. 24 kHz.
#
# Kurulum (bir kez): ~/Library/Python/3.9/bin/uv tool install "mlx-audio==0.6.5" --python 3.12 --with misaki \
#   --with num2words --with "spacy>=3.8,<3.9" --with phonemizer-fork --with espeakng-loader --with en_core_web_sm@<url>
# Kullanim:
#   ~/.local/share/uv/tools/mlx-audio/bin/python Araclar/Seslendir.py <senaryo.json> <cikti_klasoru> [--kontrol] [--sahne S03]
# senaryo.json:
#   {"motor": "kanalSesi", "cumleArasi": 0.3, "sahneSonu": 0.75,
#    "yazilis": {"Houphouet": "Oofway"}, "tohumlar": {"S05.2": 1},
#    "sahneler": [{"id": "S01", "cumleler": ["...", "..."], "sonBosluk": 1.0}]}
#   Kokoro icin: {"motor": "kokoro", "ses": "bm_george", "dil": "b", "hiz": 0.95, "telaffuz": {"Croesus": "kɹˈiːsəs"}, ...}
#   "tohumlar": begenilmeyen bir cumleyi yeniden uretmek icin o cumlenin deneme numarasi ("S05.2" = S05'in 2. cumlesi).
# Cikti: Anlatim.wav (mono), Zamanlama.json, Altyazi.srt, Cumleler/<id>_<n>_<anahtar>.wav (onbellek)
# --kontrol: ses uretmeden her cumlenin okunacak bicimini (kokoro: fonemler ve yedek telaffuzlar) yazar.
# Onbellek: metni, sesi ve ayarlari degismeyen cumle yeniden uretilmez (senaryo duzeltmelerinde zaman kazandirir).
# kanalSesi'nde suresi metne gore asiri uzun veya kisa cikan cumle (model takilmasi) kendiliginden yeniden uretilir.
import argparse
import hashlib
import json
import re
import wave
from pathlib import Path

import numpy as np

a = argparse.ArgumentParser()
a.add_argument("senaryo")
a.add_argument("cikti")
a.add_argument("--kontrol", action="store_true")
a.add_argument("--sahne", help="yalnizca bu sahneyi uret (deneme icin)")
a.add_argument("--model", default="mlx-community/Kokoro-82M-bf16", help="yalnizca kokoro motoru icin")
g = a.parse_args()

KOK = Path(__file__).resolve().parents[1]
s = json.loads(Path(g.senaryo).read_text(encoding="utf-8"))
motor = s.get("motor", "kokoro")
ses, dil, hiz = s.get("ses", "bm_george"), s.get("dil", "b"), float(s.get("hiz", 0.95))
cumleArasi, sahneSonu = float(s.get("cumleArasi", 0.3)), float(s.get("sahneSonu", 0.75))
telaffuz, yazilis, tohumlar = s.get("telaffuz", {}), s.get("yazilis", {}), s.get("tohumlar", {})
sahneler = [x for x in s["sahneler"] if not g.sahne or x["id"] == g.sahne]


def telaffuzUygula(metin: str) -> str:
    # misaki isaretlemesi: [Kelime](/IPA/) kelimenin okunusunu sabitler
    for kelime, ipa in sorted(telaffuz.items(), key=lambda k: -len(k[0])):
        metin = re.sub(rf"(?<![\w\[])({re.escape(kelime)})(?![\w\]])", rf"[\1](/{ipa}/)", metin)
    return metin


def yillariYaz(metin: str) -> str:
    # 1884 -> eighteen eighty-four, 1880s -> eighteen eighties, 1900s -> nineteen hundreds
    from num2words import num2words

    def cogul(m):
        y = num2words(int(m.group(1)), to="year")
        return y[:-1] + "ies" if y.endswith("y") else y + "s"

    metin = re.sub(r"\b(1\d{3}|20\d{2})s\b", cogul, metin)
    return re.sub(r"\b(1\d{3}|20\d{2})\b", lambda m: num2words(int(m.group(1)), to="year"), metin)


def okunus(metin: str) -> str:
    # Motora verilecek metin
    if motor == "kokoro":
        return telaffuzUygula(metin)
    for kelime, yeni in sorted(yazilis.items(), key=lambda k: -len(k[0])):
        metin = re.sub(rf"(?<!\w){re.escape(kelime)}(?!\w)", yeni, metin)
    return yillariYaz(metin)


if g.kontrol and motor == "kanalSesi":
    for sahne in sahneler:
        for i, c in enumerate(sahne.get("cumleler", [])):
            o = okunus(c)
            print(f"{sahne['id']}.{i + 1}{' (degisti)' if o != c else ''}: {o}")
    raise SystemExit(0)

from mlx_audio.tts.utils import load_model  # noqa: E402

if motor == "kanalSesi":
    import mlx.core as mx

    kimlikYolu = KOK / s.get("kanalSesi", "Kanal/KanalSesi/Referans/Kimlik.json")
    kimlik = json.loads(kimlikYolu.read_text(encoding="utf-8"))
    refYol, istemYol = kimlikYolu.parent / kimlik["referans"]["dosya"], kimlikYolu.parent / kimlik["istem"]["dosya"]
    uretim = kimlik.get("uretim", {})
    adim, cfg = int(uretim.get("adim", 10)), float(uretim.get("cfg", 2.0))
    imza = hashlib.sha1(refYol.read_bytes() + istemYol.read_bytes() + kimlik["istem"]["metin"].encode() + f"{adim}|{cfg}".encode()).hexdigest()[:8]
    # Tempo: kanal sesinin okuma hizi (Kimlik.json uretim.tempo, senaryoda "tempo" ile ezilebilir). Onbellekte ham
    # model ciktisi durur; tempo birlestirmede ffmpeg atempo ile uygulanir (perde degismez, yeniden uretim gerekmez).
    tempo = float(s.get("tempo", uretim.get("tempo", 1.0)))
    model = load_model(kimlik["kaynak"]["model"])
    SR = model.sample_rate

    def tempoUygula(v: np.ndarray) -> np.ndarray:
        if abs(tempo - 1.0) < 1e-3:
            return v
        import subprocess

        r = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "pipe:0", "-af", f"atempo={tempo}", "-f", "f32le", "pipe:1"], input=v.astype(np.float32).tobytes(), capture_output=True, check=True)
        return np.frombuffer(r.stdout, dtype=np.float32)

    def uret(metin: str, tohum: int) -> np.ndarray:
        mx.random.seed(tohum)
        np.random.seed(tohum)
        r = model.generate(text=metin, ref_audio=str(refYol), prompt_audio=str(istemYol), prompt_text=kimlik["istem"]["metin"] + " ", inference_timesteps=adim, cfg_value=cfg)
        return np.concatenate([np.array(x.audio, dtype=np.float32) for x in r])
else:
    model = load_model(g.model)
    boru = model._get_pipeline(dil)
    SR = 24000

if g.kontrol:
    for sahne in sahneler:
        for i, c in enumerate(sahne["cumleler"]):
            fonem, belirtecler = boru.g2p(telaffuzUygula(c))
            supheli = [t.text for t in belirtecler if t.phonemes and getattr(t, "_", None) is not None and getattr(t._, "rating", 5) is not None and getattr(t._, "rating", 5) < 3]
            bos = [t.text for t in belirtecler if re.search(r"\w", t.text) and not t.phonemes]
            print(f"{sahne['id']}.{i + 1}: {fonem}")
            if supheli:
                print(f"   yedek telaffuz: {', '.join(supheli)}")
            if bos:
                print(f"   OKUNMAYAN: {', '.join(bos)}")
    raise SystemExit(0)

cikti = Path(g.cikti)
(cikti / "Cumleler").mkdir(parents=True, exist_ok=True)


def wavYaz(yol: Path, veri: np.ndarray):
    pcm = (np.clip(veri, -1, 1) * 32767).astype(np.int16)
    with wave.open(str(yol), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def wavOku(yol: Path) -> np.ndarray:
    with wave.open(str(yol), "rb") as w:
        return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32767


def sessizlikKirp(v: np.ndarray, esik=0.008) -> np.ndarray:
    # Cumle basindaki ve sonundaki sessizligi kirpar; boslugu senaryo belirler
    i = np.where(np.abs(v) > esik)[0]
    if len(i) == 0:
        return v
    return v[max(0, i[0] - int(0.02 * SR)) : min(len(v), i[-1] + int(0.06 * SR))]


parcalar, zaman, t = [], [], 0.0
for sahne in sahneler:
    sz = {"id": sahne["id"], "bas": round(t, 3), "cumleler": []}
    if not sahne.get("cumleler"):  # sessiz sahne (ornegin bolum basligi): yalnizca "sessiz" saniye kadar bosluk
        bosluk = float(sahne.get("sessiz", 2.5))
        parcalar.append(np.zeros(int(bosluk * SR), dtype=np.float32))
        t += bosluk
    for i, c in enumerate(sahne.get("cumleler", [])):
        isaretli = okunus(c)
        if motor == "kanalSesi":
            deneme = int(tohumlar.get(f"{sahne['id']}.{i + 1}", 0))
            anahtar = hashlib.sha1(f"kanalSesi|{imza}|{deneme}|{isaretli}".encode()).hexdigest()[:12]
        else:
            anahtar = hashlib.sha1(f"{ses}|{dil}|{hiz}|{isaretli}".encode()).hexdigest()[:12]
        yol = cikti / "Cumleler" / f"{sahne['id']}_{i + 1:02d}_{anahtar}.wav"
        if yol.exists():
            v = wavOku(yol)
        elif motor == "kanalSesi":
            # Beklenen sure: dakikada ~165 kelime; 0.45-2.2 kati disi model takilmasi sayilir ve yeni tohumla tekrarlanir
            beklenen = len(isaretli.split()) / 165 * 60 + 0.4
            tohum = int(hashlib.sha1(isaretli.encode()).hexdigest()[:7], 16) + deneme * 7919
            for tekrar in range(4):
                v = sessizlikKirp(uret(isaretli, tohum + tekrar * 104729))
                oran = len(v) / SR / beklenen
                if 0.45 <= oran <= 2.2:
                    break
                print(f"   {sahne['id']}.{i + 1}: sure orani {oran:.2f}, yeniden uretiliyor", flush=True)
            wavYaz(yol, v)
        else:
            sesler = [np.array(r.audio, dtype=np.float32) for r in model.generate(isaretli, voice=ses, speed=hiz, lang_code=dil, split_pattern=r"\n+")]
            v = sessizlikKirp(np.concatenate(sesler))
            wavYaz(yol, v)
        if motor == "kanalSesi":
            v = tempoUygula(v)
        sure = len(v) / SR
        sz["cumleler"].append({"metin": c, "bas": round(t, 3), "son": round(t + sure, 3)})
        parcalar.append(v)
        t += sure
        son = i == len(sahne["cumleler"]) - 1
        bosluk = float(sahne.get("sonBosluk", sahneSonu)) if son else float(sahne.get("cumleArasi", cumleArasi))
        parcalar.append(np.zeros(int(bosluk * SR), dtype=np.float32))
        t += bosluk
    sz["son"] = round(t, 3)
    zaman.append(sz)
    print(f"{sahne['id']}: {sz['bas']:.1f}-{sz['son']:.1f} sn ({len(sahne.get('cumleler', []))} cumle)", flush=True)

wavYaz(cikti / "Anlatim.wav", np.concatenate(parcalar))
(cikti / "Zamanlama.json").write_text(json.dumps({"toplam": round(t, 3), "sahneler": zaman}, ensure_ascii=False, indent=1), encoding="utf-8")


# Altyazi: uzun cumleler dengeli parcalara bolunur (en fazla 2 satir x 42). Parca sayisi cumle uzunlugundan hesaplanir ve
# her kesim hedef uzunluga en yakin kelime sinirina, varsa yakindaki virgule konur; boylece tek kelimelik kisa artik bloklar
# olusmaz. Zaman karakter sayisina orantili dagitilir.
def bol(metin: str, enFazla=84):
    if len(metin) <= enFazla:
        return [metin]
    import math as _m
    n = _m.ceil(len(metin) / enFazla)
    kelimeler = metin.split()
    sonuc, i = [], 0
    for parcaNo in range(n - 1):
        kalan = " ".join(kelimeler[i:])
        hedef = len(kalan) / (n - parcaNo)
        uz, enIyi, enIyiPuan = 0, i + 1, 1e9
        for j in range(i, len(kelimeler) - 1):
            uz += len(kelimeler[j]) + (1 if j > i else 0)
            if uz > enFazla:
                break
            puan = abs(uz - hedef) - (12 if kelimeler[j].endswith((",", ";", ":")) else 0)
            if puan < enIyiPuan:
                enIyi, enIyiPuan = j + 1, puan
        sonuc.append(" ".join(kelimeler[i:enIyi]))
        i = enIyi
    sonuc.append(" ".join(kelimeler[i:]))
    return [x for x in sonuc if x]


def satirla(metin: str, en=42):
    if len(metin) <= en:
        return metin
    orta = len(metin) // 2
    bosluklar = [i for i, ch in enumerate(metin) if ch == " "]
    k = min(bosluklar, key=lambda i: abs(i - orta)) if bosluklar else orta
    return metin[:k] + "\n" + metin[k + 1 :]


def zs(x: float):
    ms = int(round(x * 1000))
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


srt, n = [], 1
for sz in zaman:
    for c in sz["cumleler"]:
        parca = bol(c["metin"])
        toplamHarf = sum(len(p) for p in parca)
        b = c["bas"]
        for p in parca:
            e = b + (c["son"] - c["bas"]) * len(p) / toplamHarf
            srt.append(f"{n}\n{zs(b)} --> {zs(e)}\n{satirla(p)}\n")
            n += 1
            b = e
(cikti / "Altyazi.srt").write_text("\n".join(srt), encoding="utf-8")
print(f"Yazildi: {cikti / 'Anlatim.wav'} ({t / 60:.1f} dk), Zamanlama.json, Altyazi.srt")
