# TurkceMetin: bir videonun Ingilizce metninin Turkce cevirisini zaman damgali PDF olarak uretir (Kural 11, ortak arac, Kural 9).
# Kanal sahibi videoyu izlerken Turkce metni takip edebilsin diye her cumle videodaki baslangic zamaniyla, Turkcesi buyuk ve
# Ingilizce ozgunu yaninda kucuk olarak verilir. Ekran yazilari (bolum kartlari, harita etiketleri, alintilar) ile YouTube
# basligi ve aciklamasinin Turkcesi eklere yazilir. Sayfa HTML olarak kurulur ve Google Chrome (headless) ile PDF'e basilir;
# yazi tipleri kanal kimligiyle aynidir (Alegreya ailesi, Google Fonts, SIL OFL).
#
# Kullanim:
#   python3 -I Araclar/TurkceMetin.py --senaryo Senaryo/Senaryo.json --zamanlama Ses/Zamanlama.json \
#       --ekler Senaryo/TurkceEkler.json --cikti Cikti/<Video>TurkceMetin.pdf [--ofset 0] [--html <ara.html>]
# Senaryo.json: her sahnede "cumleler" (Ingilizce) ve ayni sirada "tr" (Turkce) dizisi; bolum kartlarinda "kart" ve "kartTr"
#   ({"ust","satir","yil"} alanlari serbest). "bolum" alani sahneleri gruplar; "bolumAdlari" sozlugu {"Giris": "Giris"} gibi
#   bolum basliklarini verir (yoksa bolum kimligi yazilir).
# Zamanlama.json: Araclar/Seslendir.py ciktisi (sahne ve cumle baslangiclari, saniye). --ofset videodaki anlatim gecikmesidir.
# TurkceEkler.json: {"baslikEn", "baslikTr", "altBaslikTr", "aciklamaEn", "aciklamaTr", "okumaNotu",
#   "ekran": [{"sahne": "S03", "en": "...", "tr": "..."}]}  (tum alanlar istege bagli)
import argparse
import html
import json
import shutil
import subprocess
import tempfile
from pathlib import Path

CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

a = argparse.ArgumentParser()
a.add_argument("--senaryo", required=True)
a.add_argument("--zamanlama", required=True)
a.add_argument("--ekler", default=None)
a.add_argument("--cikti", required=True)
a.add_argument("--ofset", type=float, default=0.0)
a.add_argument("--html", default=None, help="ara HTML dosyasini da buraya yaz (kontrol icin)")
g = a.parse_args()

senaryo = json.loads(Path(g.senaryo).read_text(encoding="utf-8"))
zaman = json.loads(Path(g.zamanlama).read_text(encoding="utf-8"))
ekler = json.loads(Path(g.ekler).read_text(encoding="utf-8")) if g.ekler else {}
zSahne = {s["id"]: s for s in zaman["sahneler"]}
e = html.escape


def sure(sn: float) -> str:
	sn = max(0, int(round(sn + g.ofset)))
	return f"{sn // 60:02d}:{sn % 60:02d}"


eksik = []
govde = []
sonBolum = None
bolumAdlari = senaryo.get("bolumAdlari", {})
for s in senaryo["sahneler"]:
	z = zSahne.get(s["id"])
	if s.get("bolum") != sonBolum:
		sonBolum = s.get("bolum")
		if sonBolum and sonBolum in bolumAdlari:
			govde.append(f'<h2>{e(bolumAdlari[sonBolum])}</h2>')
	if "kart" in s:
		k, kt = s["kart"], s.get("kartTr", {})
		bas = sure(z["bas"]) if z else ""
		ust = " / ".join(x for x in [kt.get("ust"), kt.get("yil")] if x)
		govde.append(
			f'<div class="kart"><span class="zaman">{bas}</span><div><div class="kartUst">{e(ust)}</div>'
			f'<div class="kartSatir">{e(kt.get("satir", ""))}</div>'
			f'<div class="en">{e(" / ".join(x for x in [k.get("ust"), k.get("satir"), k.get("yil")] if x))}</div></div></div>'
		)
		continue
	en = s.get("cumleler", [])
	tr = s.get("tr", [])
	if len(tr) != len(en):
		eksik.append(f'{s["id"]}: {len(en)} Ingilizce, {len(tr)} Turkce cumle')
	satirlar = []
	for i, c in enumerate(en):
		t = tr[i] if i < len(tr) else "(ceviri eksik)"
		bas = sure(z["cumleler"][i]["bas"]) if z and i < len(z["cumleler"]) else ""
		satirlar.append(f'<div class="satir"><span class="zaman">{bas}</span><div><div class="tr">{e(t)}</div><div class="en">{e(c)}</div></div></div>')
	govde.append(f'<section class="sahne">{"".join(satirlar)}</section>')

if eksik:
	raise SystemExit("Ceviri eksik veya cumle sayisi uyusmuyor:\n  " + "\n  ".join(eksik))

ekBolumleri = []
if ekler.get("ekran"):
	satir = "".join(
		f'<tr><td class="zaman">{sure(zSahne[x["sahne"]]["bas"]) if x.get("sahne") in zSahne else ""}</td><td>{e(x["tr"])}</td><td class="enHucre">{e(x["en"])}</td></tr>'
		for x in ekler["ekran"]
	)
	ekBolumleri.append(f'<h2>Ekrandaki yazılar</h2><table class="ekran"><thead><tr><th>Zaman</th><th>Türkçe</th><th>Ekrandaki İngilizce</th></tr></thead><tbody>{satir}</tbody></table>')
if ekler.get("baslikTr") or ekler.get("aciklamaTr"):
	parca = ['<h2>YouTube başlığı ve açıklaması</h2>']
	if ekler.get("baslikTr"):
		parca.append(f'<h3>Başlık</h3><p class="tr">{e(ekler["baslikTr"])}</p><p class="en">{e(ekler.get("baslikEn", ""))}</p>')
	if ekler.get("aciklamaTr"):
		paragraflar = "".join(f"<p>{e(p)}</p>" for p in ekler["aciklamaTr"].split("\n") if p.strip())
		parca.append(f'<h3>Açıklama (Türkçesi)</h3><div class="aciklama">{paragraflar}</div>')
	ekBolumleri.append("".join(parca))

toplam = sure(zaman["toplam"])
okumaNotu = ekler.get(
	"okumaNotu",
	"Her satırın solundaki zaman, o cümlenin videoda başladığı andır (dakika:saniye). Büyük yazı Türkçe çeviri, altındaki küçük ve gri yazı videoda duyulan İngilizce özgün metindir.",
)
sayfa = f"""<!doctype html><html lang="tr"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Alegreya:ital,wght@0,500;0,700;1,500&family=Alegreya+Sans:wght@400;500;700&family=Alegreya+Sans+SC:wght@500;700&display=block" rel="stylesheet">
<style>
@page {{ size: A4; margin: 18mm 16mm 18mm 16mm; }}
body {{ font-family: 'Alegreya Sans', sans-serif; color: #1E1C19; font-size: 11.5pt; line-height: 1.42; }}
.kapak {{ border-bottom: 2px solid #33697B; padding-bottom: 10mm; margin-bottom: 8mm; }}
.kapak .kanal {{ font-family: 'Alegreya Sans SC'; letter-spacing: 0.12em; color: #33697B; font-size: 10pt; }}
.kapak h1 {{ font-family: 'Alegreya'; font-weight: 800; font-size: 26pt; line-height: 1.1; margin: 3mm 0 2mm; }}
.kapak .altBaslik {{ font-family: 'Alegreya'; font-style: italic; font-size: 14pt; color: #3A3530; }}
.kapak .bilgi {{ margin-top: 5mm; font-size: 10pt; color: #3A3530; }}
.okuma {{ background: #F2EAD6; border-left: 3px solid #C9A23A; padding: 3mm 4mm; font-size: 10pt; margin-bottom: 6mm; }}
h2 {{ font-family: 'Alegreya'; font-weight: 700; font-size: 16pt; color: #33697B; margin: 8mm 0 3mm; break-after: avoid; }}
h3 {{ font-family: 'Alegreya Sans SC'; font-size: 11pt; letter-spacing: 0.06em; margin: 4mm 0 1mm; }}
.sahne {{ margin: 0 0 3.2mm; }}
.satir, .kart {{ display: grid; grid-template-columns: 15mm 1fr; column-gap: 3mm; margin-bottom: 1.6mm; break-inside: avoid; }}
.zaman {{ font-family: 'Alegreya Sans SC'; font-weight: 700; color: #33697B; font-size: 10pt; padding-top: 0.6mm; }}
.tr {{ font-size: 12pt; }}
.en {{ font-size: 9pt; color: #6B655C; font-style: italic; margin-top: 0.3mm; }}
.kart {{ margin: 5mm 0 4mm; padding: 2.5mm 0; border-top: 1px solid #DFC89C; border-bottom: 1px solid #DFC89C; }}
.kartUst {{ font-family: 'Alegreya Sans SC'; letter-spacing: 0.1em; font-size: 9.5pt; color: #8E1B2B; }}
.kartSatir {{ font-family: 'Alegreya'; font-weight: 700; font-size: 14pt; }}
table.ekran {{ width: 100%; border-collapse: collapse; font-size: 10pt; }}
table.ekran th {{ text-align: left; font-family: 'Alegreya Sans SC'; color: #33697B; border-bottom: 1px solid #33697B; padding: 1mm; }}
table.ekran td {{ border-bottom: 1px solid #E6DABD; padding: 1.2mm 1mm; vertical-align: top; }}
table.ekran tr {{ break-inside: avoid; }}
td.enHucre {{ color: #6B655C; font-style: italic; }}
.aciklama p {{ margin: 0 0 2mm; }}
.ekler {{ break-before: page; }}
</style></head><body>
<div class="kapak">
<div class="kanal">Yasar Nigiz / Türkçe metin</div>
<h1>{e(ekler.get("baslikTr", senaryo.get("baslik", "")))}</h1>
<div class="altBaslik">{e(ekler.get("altBaslikTr", senaryo.get("baslik", "")))}</div>
<div class="bilgi">Video süresi: {toplam} &nbsp;/&nbsp; Videodaki dil: İngilizce &nbsp;/&nbsp; Bu belge: Türkçe çeviri ve zaman damgaları</div>
</div>
<div class="okuma">{e(okumaNotu)}</div>
{"".join(govde)}
<div class="ekler">{"".join(ekBolumleri)}</div>
</body></html>"""

cikti = Path(g.cikti).resolve()
cikti.parent.mkdir(parents=True, exist_ok=True)
with tempfile.TemporaryDirectory() as d:
	h = Path(d) / "Metin.html"
	h.write_text(sayfa, encoding="utf-8")
	if g.html:
		shutil.copy(h, g.html)
	subprocess.run(
		[CHROME, "--headless=new", "--disable-gpu", "--no-pdf-header-footer", "--virtual-time-budget=15000", f"--print-to-pdf={cikti}", h.as_uri()],
		check=True,
		capture_output=True,
	)
print(f"yazildi: {cikti} ({cikti.stat().st_size // 1024} KB)")
