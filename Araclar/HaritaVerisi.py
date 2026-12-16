# HaritaVerisi: Natural Earth (kamu mali) kara ve nehir verisini bir bolgeye kirpar, sadelestirir ve Remotion'daki
# ortak Harita bilesenine uygun tek bir JSON'a yazar. Antik yer koordinatlari Pleiades CSV dokumunden (CC BY) eklenir.
# Kullanim:
#   python3 -I Araclar/HaritaVerisi.py --kara ne_10m_land.geojson --cikti Bolge.json --kutu 18 26 58 45 \
#       [--nehir ne_10m_rivers.geojson --nehirler "Euphrates,Tigris"] [--tolerans 0.004] \
#       [--pleiades pleiades-places.csv --yerler "Sardis=550867,Ephesus=599612"] \
#       [--ulke ne_10m_admin_0_countries.geojson --ulkeler "AFG,PAK,IRN"]
# Cikti: {"kutu": [...], "kara": [[[lon, lat], ...], ...], "nehirler": [{"ad", "cizgiler"}], "yerler": [{"ad", "lon", "lat", "pleiades"}],
#         "ulkeler": [{"ad", "halkalar"}], "kaynaklar": [...]}  (koordinatlar derece, 3 ondalik)
# Ulkeler: yalnizca istenen ulkelerin (ADM0_A3 kodu) dis halkalari yazilir; boylece donemine uymayan modern sinirlar cizilmeden
# tek tek ulkeler vurgulanabilir. Sinirlarin o donemde ayni olup olmadigi video arastirmasinda ayrica kontrol edilir.
import argparse
import csv
import json


def kirpPoligon(halka, x0, y0, x1, y1):
    # Sutherland-Hodgman: halkayi dikdortgene kirpar (bolge kucuk oldugu icin duzlemsel yaklasim yeterli)
    def kenar(noktalar, icinde, kesisim):
        sonuc = []
        for i, p in enumerate(noktalar):
            q = noktalar[i - 1]
            if icinde(p):
                if not icinde(q):
                    sonuc.append(kesisim(q, p))
                sonuc.append(p)
            elif icinde(q):
                sonuc.append(kesisim(q, p))
        return sonuc

    def kesX(q, p, x):
        t = (x - q[0]) / (p[0] - q[0])
        return (x, q[1] + t * (p[1] - q[1]))

    def kesY(q, p, y):
        t = (y - q[1]) / (p[1] - q[1])
        return (q[0] + t * (p[0] - q[0]), y)

    n = [tuple(p[:2]) for p in halka]
    for icinde, kesisim in (
        (lambda p: p[0] >= x0, lambda q, p: kesX(q, p, x0)),
        (lambda p: p[0] <= x1, lambda q, p: kesX(q, p, x1)),
        (lambda p: p[1] >= y0, lambda q, p: kesY(q, p, y0)),
        (lambda p: p[1] <= y1, lambda q, p: kesY(q, p, y1)),
    ):
        if not n:
            break
        n = kenar(n, icinde, kesisim)
    return n


def sadelestir(noktalar, tolerans):
    # Douglas-Peucker (yinelemeli)
    if len(noktalar) < 4 or tolerans <= 0:
        return noktalar
    tut = [False] * len(noktalar)
    tut[0] = tut[-1] = True
    yigin = [(0, len(noktalar) - 1)]
    while yigin:
        a, b = yigin.pop()
        (ax, ay), (bx, by) = noktalar[a], noktalar[b]
        dx, dy = bx - ax, by - ay
        uz2 = dx * dx + dy * dy
        enUzak, enI = -1.0, -1
        for i in range(a + 1, b):
            px, py = noktalar[i]
            if uz2 == 0:
                d2 = (px - ax) ** 2 + (py - ay) ** 2
            else:
                t = max(0, min(1, ((px - ax) * dx + (py - ay) * dy) / uz2))
                d2 = (px - ax - t * dx) ** 2 + (py - ay - t * dy) ** 2
            if d2 > enUzak:
                enUzak, enI = d2, i
        if enI > 0 and enUzak > tolerans * tolerans:
            tut[enI] = True
            yigin += [(a, enI), (enI, b)]
    return [p for p, t in zip(noktalar, tut) if t]


def yuvarla(noktalar):
    return [[round(x, 3), round(y, 3)] for x, y in noktalar]


def kirpCizgi(cizgi, x0, y0, x1, y1):
    parcalar, simdiki = [], []
    for p in cizgi:
        x, y = p[0], p[1]
        if x0 <= x <= x1 and y0 <= y <= y1:
            simdiki.append((x, y))
        elif simdiki:
            parcalar.append(simdiki)
            simdiki = []
    if simdiki:
        parcalar.append(simdiki)
    return [c for c in parcalar if len(c) > 1]


a = argparse.ArgumentParser()
a.add_argument("--kara", required=True)
a.add_argument("--cikti", required=True)
a.add_argument("--kutu", type=float, nargs=4, required=True, metavar=("MINLON", "MINLAT", "MAXLON", "MAXLAT"))
a.add_argument("--tolerans", type=float, default=0.004)
a.add_argument("--nehir")
a.add_argument("--nehirler", default="")
a.add_argument("--pleiades")
a.add_argument("--yerler", default="")
a.add_argument("--ulke")
a.add_argument("--ulkeler", default="")
g = a.parse_args()
x0, y0, x1, y1 = g.kutu

kara = []
for f in json.load(open(g.kara, encoding="utf-8"))["features"]:
    geo = f["geometry"]
    poligonlar = geo["coordinates"] if geo["type"] == "MultiPolygon" else [geo["coordinates"]]
    for poligon in poligonlar:
        dis = poligon[0]  # Natural Earth kara poligonlarinda delikler (goller) bu olcekte onemsiz
        xs = [p[0] for p in dis]
        ys = [p[1] for p in dis]
        if max(xs) < x0 or min(xs) > x1 or max(ys) < y0 or min(ys) > y1:
            continue
        k = sadelestir(kirpPoligon(dis, x0, y0, x1, y1), g.tolerans)
        if len(k) >= 3:
            kara.append(yuvarla(k))

nehirler = []
if g.nehir and g.nehirler:
    istenen = {n.strip() for n in g.nehirler.split(",") if n.strip()}
    grup = {}
    for f in json.load(open(g.nehir, encoding="utf-8"))["features"]:
        p, geo = f["properties"], f["geometry"]
        ad = p.get("name_en") or p.get("name")
        if ad not in istenen or not geo:
            continue
        cizgiler = geo["coordinates"] if geo["type"] == "MultiLineString" else [geo["coordinates"]]
        for c in cizgiler:
            for parca in kirpCizgi(c, x0, y0, x1, y1):
                grup.setdefault(ad, []).append(yuvarla(sadelestir(parca, g.tolerans)))
    nehirler = [{"ad": ad, "cizgiler": c} for ad, c in grup.items()]

yerler = []
if g.pleiades and g.yerler:
    istek = dict(s.split("=") for s in g.yerler.split(",") if "=" in s)
    kimlikler = {v.strip(): k.strip() for k, v in istek.items()}
    for satir in csv.DictReader(open(g.pleiades, encoding="utf-8")):
        no = satir["path"].rsplit("/", 1)[-1]
        if no in kimlikler and satir["reprLat"]:
            yerler.append({"ad": kimlikler[no], "lon": round(float(satir["reprLong"]), 4), "lat": round(float(satir["reprLat"]), 4),
                           "pleiades": f"https://pleiades.stoa.org/places/{no}"})
    eksik = set(kimlikler.values()) - {y["ad"] for y in yerler}
    if eksik:
        print("Pleiades'te bulunamayan:", ", ".join(sorted(eksik)))

ulkeler = []
if g.ulke and g.ulkeler:
    istenen = [k.strip() for k in g.ulkeler.split(",") if k.strip()]
    bulunan = {}
    for f in json.load(open(g.ulke, encoding="utf-8"))["features"]:
        kod = f["properties"].get("ADM0_A3")
        geo = f["geometry"]
        if kod not in istenen or not geo:
            continue
        poligonlar = geo["coordinates"] if geo["type"] == "MultiPolygon" else [geo["coordinates"]]
        halkalar = []
        for poligon in poligonlar:
            k = sadelestir(kirpPoligon(poligon[0], x0, y0, x1, y1), g.tolerans)
            if len(k) >= 3:
                halkalar.append(yuvarla(k))
        if halkalar:
            bulunan[kod] = halkalar
    ulkeler = [{"ad": kod, "halkalar": bulunan[kod]} for kod in istenen if kod in bulunan]
    eksik = set(istenen) - set(bulunan)
    if eksik:
        print("Kutuda bulunamayan ulke:", ", ".join(sorted(eksik)))

kaynaklar = ["Natural Earth (naturalearthdata.com), kamu mali"]
if yerler:
    kaynaklar.append("Pleiades: A Gazetteer of Past Places (pleiades.stoa.org), CC BY 3.0")
cikti = {"kutu": g.kutu, "kara": kara, "nehirler": nehirler, "yerler": yerler, "kaynaklar": kaynaklar}
if ulkeler:
    cikti["ulkeler"] = ulkeler
json.dump(cikti, open(g.cikti, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
nokta = sum(len(k) for k in kara)
print(f"Yazildi: {g.cikti} | kara poligon {len(kara)}, nokta {nokta} | nehir {len(nehirler)} | yer {len(yerler)} | ulke {len(ulkeler)}")
