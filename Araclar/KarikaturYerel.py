# KarikaturYerel: Mac uzerinde calisan acik kaynak goruntu modeliyle (FLUX.2 klein 4B, Apache 2.0,
# mflux/MLX) bir portre fotografindan karikatur uretir; fotograf bilgisayardan disari cikmaz.
# Model bir kez yuklenir, istem dosyasindaki her istem icin verilen tohumlarla gorsel uretilir.
#
# Kurulum (bir kez): pip3 install --user uv && ~/Library/Python/3.9/bin/uv tool install "mflux==0.24.0" --python 3.12
# Kullanim:
#   ~/.local/share/uv/tools/mflux/bin/python Araclar/KarikaturYerel.py <girdi.png> <cikti_klasoru> <istemler.json>
#       [--tohumlar 1 2 3 4] [--adim 4] [--niceleme 8] [--boyut 1024] [--yukseklik 1280]
#   --yukseklik verilirse tam gorsel duzenleme --boyut x --yukseklik uretir (dikey/yatay portre); verilmezse karedir.
# istemler.json: {"UcBoyut": "Transform this man into ...", "IkiBoyut": "..."}
#   Bir istem kendi girdisini ve tohumlarini da tasiyabilir (tek model yuklemesinde farkli gorselleri duzenlemek icin):
#   {"Gravur": {"istem": "Change only ...", "girdi": "/yol/Gravur1.png", "tohumlar": [1]}}
#   Kucuk ayrintilar (ornegin gozler) icin bolge duzenleme: "bolge": [x, y, genislik, yukseklik] kirpilir, --boyut
#   genisligine buyutulup duzenlenir, kucultulup yalnizca "elipsler" [[cx, cy, rx, ry], ...] icinden (verilmezse tum
#   bolgeden) "yumusaklik" piksellik yumusak kenarla girdiye geri yapistirilir. Koordinatlar girdi pikselidir.
# Cikti: <cikti_klasoru>/<IstemAdi><tohum>.png (bolge duzenlemede ara dosyalar <IstemAdi>Bolge*.png)
import argparse
import json
import time
from pathlib import Path

from mflux.models.flux2.variants import Flux2KleinEdit
from PIL import Image, ImageDraw, ImageFilter


def bolgeyiDuzenle(model, deger, girdi, tohum, onek, a):
    x, y, g, h = deger["bolge"]
    kaynak = Image.open(girdi).convert("RGB")
    hedefG = a.boyut
    hedefH = max(16, round(a.boyut * h / g / 16) * 16)
    kirpimYolu = f"{onek}.png"
    kaynak.crop((x, y, x + g, y + h)).resize((hedefG, hedefH), Image.LANCZOS).save(kirpimYolu)
    sonuc = model.generate_image(
        seed=tohum,
        prompt=deger["istem"],
        num_inference_steps=a.adim,
        width=hedefG,
        height=hedefH,
        image_paths=[kirpimYolu],
    )
    araYol = f"{onek}{tohum}.png"
    sonuc.save(araYol)
    yeni = Image.open(araYol).convert("RGB").resize((g, h), Image.LANCZOS)

    yumusaklik = deger.get("yumusaklik", 6)
    maske = Image.new("L", (g, h), 0)
    ciz = ImageDraw.Draw(maske)
    for cx, cy, rx, ry in deger.get("elipsler", []):
        ciz.ellipse((cx - x - rx, cy - y - ry, cx - x + rx, cy - y + ry), fill=255)
    if not deger.get("elipsler"):
        ciz.rectangle((2 * yumusaklik, 2 * yumusaklik, g - 2 * yumusaklik, h - 2 * yumusaklik), fill=255)
    maske = maske.filter(ImageFilter.GaussianBlur(yumusaklik))

    birlesik = kaynak.copy()
    birlesik.paste(yeni, (x, y), maske)
    return birlesik

ayristirici = argparse.ArgumentParser(description="Portreden yerel modelle karikatur uretir.")
ayristirici.add_argument("girdi")
ayristirici.add_argument("cikti")
ayristirici.add_argument("istemler")
ayristirici.add_argument("--tohumlar", type=int, nargs="+", default=[1, 2, 3, 4])
ayristirici.add_argument("--adim", type=int, default=4)
ayristirici.add_argument("--niceleme", type=int, default=8, choices=[3, 4, 5, 6, 8])
ayristirici.add_argument("--boyut", type=int, default=1024)
ayristirici.add_argument("--yukseklik", type=int)
a = ayristirici.parse_args()

istemler = json.loads(Path(a.istemler).read_text(encoding="utf-8"))
cikti = Path(a.cikti)
cikti.mkdir(parents=True, exist_ok=True)

baslangic = time.time()
model = Flux2KleinEdit(quantize=a.niceleme)
print(f"Model yuklendi: {time.time() - baslangic:.0f} sn", flush=True)

for ad, deger in istemler.items():
    if isinstance(deger, str):
        deger = {"istem": deger}
    istem, girdi, tohumlar = deger["istem"], deger.get("girdi", a.girdi), deger.get("tohumlar", a.tohumlar)
    for tohum in tohumlar:
        t = time.time()
        yol = cikti / f"{ad}{tohum}.png"
        if "bolge" in deger:
            bolgeyiDuzenle(model, deger, girdi, tohum, str(cikti / f"{ad}Bolge"), a).save(yol)
        else:
            sonuc = model.generate_image(
                seed=tohum,
                prompt=istem,
                num_inference_steps=a.adim,
                width=a.boyut,
                height=a.yukseklik or a.boyut,
                image_paths=[girdi],
            )
            sonuc.save(str(yol))
        print(f"Yazildi: {yol} ({time.time() - t:.0f} sn)", flush=True)
