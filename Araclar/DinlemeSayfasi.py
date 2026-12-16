# DinlemeSayfasi: ses adaylarini yan yana dinlemek icin yerel bir HTML sayfasi uretir (ortak arac, Kural 9).
# Adaylar once ayni ses zincirinden gecirilip ayni yukluluge getirilmis olmalidir (adil karsilastirma).
# Kullanim: python3 -I Araclar/DinlemeSayfasi.py <liste.json> <cikti.html>
# liste.json: {"baslik": "...", "aciklama": "...", "gruplar": [{"ad": "...", "adaylar": [{"id": "Q01", "dosya": "Dinleme/Q01.wav", "not": "..."}]}]}
import html
import json
import sys
from pathlib import Path

t = json.loads(Path(sys.argv[1]).read_text(encoding='utf-8'))
e = html.escape
bloklar = []
for g in t['gruplar']:
	satirlar = ''.join(
		f'<div class="aday"><div class="kimlik">{e(a["id"])}</div><div class="govde"><div class="not">{e(a.get("not", ""))}</div>'
		f'<audio controls preload="metadata" src="{e(a["dosya"])}"></audio></div></div>'
		for a in g['adaylar']
	)
	bloklar.append(f'<section><h2>{e(g["ad"])}</h2>{satirlar}</section>')
sayfa = f'''<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(t["baslik"])}</title><style>
:root{{--zemin:#f6f4ef;--yazi:#1c1c1c;--soluk:#5c5c5c;--kart:#fff;--cizgi:#ddd8cc;--vurgu:#8E1B2B}}
@media (prefers-color-scheme:dark){{:root{{--zemin:#121417;--yazi:#ecebe7;--soluk:#a3a3a3;--kart:#1b1e22;--cizgi:#2c3036;--vurgu:#e9c46a}}}}
body{{margin:0;background:var(--zemin);color:var(--yazi);font:16px/1.5 -apple-system,system-ui,sans-serif}}
main{{max-width:860px;margin:0 auto;padding:32px 16px 64px}}
h1{{font-size:26px;margin:0 0 8px}} p.aciklama{{color:var(--soluk);margin:0 0 28px;white-space:pre-line}}
h2{{font-size:15px;letter-spacing:.06em;text-transform:uppercase;color:var(--vurgu);margin:28px 0 10px}}
.aday{{display:flex;gap:16px;align-items:center;background:var(--kart);border:1px solid var(--cizgi);border-radius:10px;padding:12px 14px;margin:8px 0}}
.kimlik{{font-weight:700;font-size:20px;min-width:52px}} .govde{{flex:1;min-width:0}} .not{{color:var(--soluk);font-size:14px;margin-bottom:6px}}
audio{{width:100%}}
</style></head><body><main><h1>{e(t["baslik"])}</h1><p class="aciklama">{e(t.get("aciklama", ""))}</p>{"".join(bloklar)}
<script>document.querySelectorAll('audio').forEach(a=>a.addEventListener('play',()=>document.querySelectorAll('audio').forEach(b=>{{if(b!==a)b.pause()}})));</script>
</main></body></html>'''
Path(sys.argv[2]).write_text(sayfa, encoding='utf-8')
print('yazildi:', sys.argv[2])
