# PlanOlustur: HabatRiyah ses planini (SesPlani.json) uretir. Plan hem Ses/Karistir.py'nin hem Remotion Video.tsx'in kaynagidir.
# Kanal sahibinin karari (2026-11-22): sarki atlanmaz, kendi hizinda ve kesintisiz calar; yalnizca bastaki ruzgar girisi
# kisaltilir. Video 0. saniyesi sarkinin 2.0. saniyesidir: ruzgarin son ~1 sn'si yumusak girisle duyulur, "هبت" 0.95 sn'de girer.
# Video bir dize yarisi sinirinda (vurus 90) biter; sonda 0.8 sn kararma Shorts dongusunu basa baglar.
# Kuveyt dizeleri (sarkinin 2:16 ve 2:23'u) videoda calmaz; ekranda alinti olarak durur ve anlatici okur.
# Kullanim: python3 -I Ses/PlanOlustur.py  (video klasorunden)
import glob
import json
import os
import subprocess
from pathlib import Path

V, F = 0.4288, 0.105
KLASOR = Path(__file__).resolve().parent
CIKTI = KLASOR.parents[3] / 'Remotion/Kaynak/Videolar/HabatRiyah/SesPlani.json'
BAS = 2.0
vurusV = lambda n: F + n * V - BAS
SON = round(vurusV(90), 3)

muzik = [{'sarkiBas': BAS, 'sarkiSon': round(BAS + SON, 3), 'videoBas': 0.0, 'videoSon': SON, 'giris': 0.35, 'sonum': 0.8}]

s = json.loads((KLASOR.parent / 'Senaryo/Seslendirme.json').read_text(encoding='utf-8'))
metin = {f"{sh['id']}_{i + 1:02d}": c for sh in s['sahneler'] for i, c in enumerate(sh['cumleler'])}
sureler = {}
for k in metin:
	d = glob.glob(str(KLASOR / 'Cumleler' / f'{k}_*.wav'))
	d = sorted(d, key=os.path.getmtime)[-1]
	sureler[k] = (os.path.basename(d), float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', d], capture_output=True, encoding='utf-8', errors='replace').stdout))

# Cumle baslangiclari (video sn). Zincir: onceki cumlenin bitisi + bosluk. Capalar sahne basina baglidir.
yer = {}


def zincir(anahtar, bas):
	yer[anahtar] = round(bas, 2)
	return bas + sureler[anahtar][1]


z = zincir('A1_01', 0.15)
zincir('A1_02', max(z + 0.2, 1.55))
z = zincir('A2_01', 6.10)  # "riyah al-asifa" (sarki 6.45-8.0) temiz duyulduktan sonra
zincir('A2_02', max(z + 0.15, vurusV(22) + 0.1))  # firtina sahnesi acilirken "Desert Storm"
z = zincir('A3_01', vurusV(30) + 0.08)
zincir('A3_02', z + 0.2)
z = zincir('A4_01', vurusV(38) + 0.1)
z = zincir('A4_02', z + 0.2)
zincir('A5_01', z + 0.2)
z = zincir('A5_02', vurusV(54) + 0.14)  # Kuveyt sahnesi: alintiyi anlatici okur
zincir('A5_03', z + 0.3)
z = zincir('A6_01', vurusV(66) + 0.1)
z = zincir('A7_01', z + 0.23)
zincir('A7_02', z + 0.22)

anlatim = [{'id': k, 'dosya': sureler[k][0], 'bas': b, 'son': round(b + sureler[k][1], 3), 'metin': metin[k]} for k, b in yer.items()]
plan = {
	'aciklama': 'HabatRiyah ses plani (Ses/PlanOlustur.py ile uretilir; elle duzenlemeyin): nasheed tek parca ve kesintisiz (sarki 2.0 sn\'den), anlatim cumlelerinin video zamanlari.',
	'sure': SON,
	'basKayma': BAS,
	'muzik': muzik,
	'anlatim': anlatim,
}
CIKTI.write_text(json.dumps(plan, ensure_ascii=False, indent=1), encoding='utf-8')
print(json.dumps(muzik), 'sure', SON)
for c in anlatim:
	print(c['id'], c['bas'], c['son'], c['metin'])
