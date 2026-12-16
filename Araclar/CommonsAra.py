# CommonsAra: Wikimedia Commons'ta dosya arar ve lisans bilgisini yazar (Kural 10). Indirme modunda dosyayi indirir ve
# kunyesini (eser, yazar, lisans, kaynak adresi) bir JSON kayit dosyasina ekler. NC lisansli dosya Commons'ta bulunmaz;
# yine de lisans adi "NC" iceren bir sonuc gelirse elenir.
# Kullanim:
#   python3 -I Araclar/CommonsAra.py ara "Lydia electrum coin" [--adet 15]
#   python3 -I Araclar/CommonsAra.py indir "File:Ornek.jpg" <klasor> <YeniAd> [--kayit Lisanslar.json] [--genislik 2400]
#   --ozgun: kucuk resim yerine ozgun dosyayi indirir (SVG bayrak gibi vektor dosyalar SVG olarak kalir)
import argparse
import html
import json
import re
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

API = "https://commons.wikimedia.org/w/api.php"
UA = {"User-Agent": "HistoryVideoAssetResearch/1.0 (educational video research; python-urllib)"}


def istek(params: dict) -> dict:
    params = {**params, "format": "json", "formatversion": "2"}
    url = API + "?" + urllib.parse.urlencode(params)
    for deneme in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as r:
                return json.load(r)
        except Exception as e:  # 429 ve gecici hatalarda bekleyip yeniden dene
            time.sleep(3 + deneme * 4)
            if deneme == 3:
                raise e
    return {}


def temiz(s: str) -> str:
    return html.unescape(re.sub(r"<[^>]+>", "", s or "")).strip()


def bilgi(sayfalar):
    sonuc = []
    for p in sayfalar:
        ii = (p.get("imageinfo") or [{}])[0]
        m = ii.get("extmetadata", {})
        lisans = temiz(m.get("LicenseShortName", {}).get("value", ""))
        if "NC" in lisans.upper().replace("NONCOMMERCIAL", "NC"):
            continue
        sonuc.append({
            "baslik": p["title"],
            "lisans": lisans,
            "yazar": temiz(m.get("Artist", {}).get("value", ""))[:120],
            "aciklama": temiz(m.get("ImageDescription", {}).get("value", ""))[:220],
            "kaynakSayfa": ii.get("descriptionurl", ""),
            "url": ii.get("url", ""),
            "boyut": f"{ii.get('width')}x{ii.get('height')}",
            "atifGerekli": temiz(m.get("AttributionRequired", {}).get("value", "")),
        })
    return sonuc


a = argparse.ArgumentParser()
alt = a.add_subparsers(dest="komut", required=True)
ara = alt.add_parser("ara")
ara.add_argument("sorgu")
ara.add_argument("--adet", type=int, default=15)
ind = alt.add_parser("indir")
ind.add_argument("baslik")
ind.add_argument("klasor")
ind.add_argument("ad")
ind.add_argument("--kayit")
ind.add_argument("--genislik", type=int, default=1920)  # Wikimedia'nin standart kucuk resim genisliklerinden biri
ind.add_argument("--ozgun", action="store_true")  # ozgun dosya (SVG ise SVG) indirilir
g = a.parse_args()

ozellik = "url|extmetadata|size"
if g.komut == "ara":
    v = istek({"action": "query", "generator": "search", "gsrsearch": g.sorgu, "gsrnamespace": 6, "gsrlimit": g.adet,
               "prop": "imageinfo", "iiprop": ozellik})
    for b in bilgi(sorted(v.get("query", {}).get("pages", []), key=lambda p: p.get("index", 0))):
        print(f"{b['baslik']}\n   {b['boyut']} | {b['lisans']} | {b['yazar'][:60]}\n   {b['aciklama'][:160]}")
else:
    v = istek({"action": "query", "titles": g.baslik, "prop": "imageinfo", "iiprop": ozellik, "iiurlwidth": g.genislik})
    sayfa = v["query"]["pages"][0]
    b = bilgi([sayfa])
    if not b:
        sys.exit(f"Lisans uygun degil veya dosya yok: {g.baslik}")
    b = b[0]
    ii = sayfa["imageinfo"][0]
    # standart kucuk resim boyutu tercih edilir (Wikimedia hiz politikasi); --ozgun verilirse ozgun dosya indirilir
    indirUrl = ii["url"] if g.ozgun else (ii.get("thumburl") or ii["url"])
    uzanti = Path(urllib.parse.urlparse(indirUrl).path).suffix.lower() or ".jpg"
    hedef = Path(g.klasor) / f"{g.ad}{uzanti}"
    hedef.parent.mkdir(parents=True, exist_ok=True)
    for deneme in range(5):  # 429 (hiz siniri) gelirse artan beklemeyle yeniden dene (Kural 8)
        try:
            with urllib.request.urlopen(urllib.request.Request(indirUrl, headers=UA), timeout=60) as r:
                hedef.write_bytes(r.read())
            break
        except urllib.error.HTTPError as e:
            if e.code != 429 or deneme == 4:
                raise
            # sunucu Retry-After verirse ona uyulur (ozgun dosya sinirinda 600 sn olabilir)
            bekle = e.headers.get("Retry-After", "") if e.headers else ""
            time.sleep(max(20 + deneme * 25, int(bekle) + 5 if bekle.isdigit() else 0))
    if g.kayit:
        kayitYolu = Path(g.kayit)
        kayit = json.loads(kayitYolu.read_text(encoding="utf-8")) if kayitYolu.exists() else []
        kayit = [k for k in kayit if k.get("dosya") != hedef.name] + [{"dosya": hedef.name, **b}]
        kayitYolu.write_text(json.dumps(kayit, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"Indirildi: {hedef} | {b['lisans']} | {b['yazar'][:60]}")
    time.sleep(2)
