# MuzikMontaj: birden cok muzik parcasini zaman cizelgesine gore tek bir muzik izine dizer (ortak altyapi, Kural 9).
# Her parca kaynagin belli bir noktasindan baslar, hedefte belli bir anda girer, yumusak giris/cikis ve kazancla yerlesir;
# parcalar ust uste binerek capraz gecis yapar. Cikti, Araclar/SesKarisimi.py'ye muzik olarak verilir (anlatim sirasinda
# otomatik kisma ve loudnorm orada yapilir). Video akisina dokunmaz.
#
# Zamanlar saniye olarak veya anlatimin Zamanlama.json'undaki bir sahneye bagli verilebilir; boylece anlatim yeniden
# uretildiginde (ses degisimi, senaryo duzeltmesi) muzik kendiliginden yeni sahne baslarina oturur.
# Tanim JSON:
#   {"zamanlama": "Zamanlama.json", "sure": "toplam", "ornekleme": 48000,
#    "parcalar": [
#      {"dosya": "Aday/Risen.mp3", "kaynakBas": 0, "hedefBas": 0, "bitis": {"sahne": "B1", "ofset": 1.6}, "kazancDb": 4},
#      {"dosya": "Aday/Melding.mp3", "hedefBas": {"sahne": "B1", "ofset": -0.5}, "bitis": {"sahne": "B2", "ofset": 4.5}},
#      {"dosya": "Aday/Son.mp3", "hedefBas": {"sahne": "S27", "ofset": -1}, "bitis": "toplam", "giris": 1.5, "cikis": 4}]}
#   hedefBas / bitis: saniye, {"sahne": id, "ofset": sn, "uc": "bas"|"son"} veya "toplam". "sure" verilirse bitis yerine
#   kullanilir. Ust duzey "sure": saniye veya "toplam". dosya ve zamanlama yollari tanim dosyasina goredir.
# Kullanim: python3 -I Araclar/MuzikMontaj.py <tanim.json> <cikti.wav> [--yalniz-plan]
#   --yalniz-plan: ses uretmeden cozulmus zamanlari yazar (kaynak parca suresi yetmiyorsa uyarir).
import json
import subprocess
import sys
from pathlib import Path

tanimYolu, cikti = Path(sys.argv[1]), sys.argv[2]
yalnizPlan = '--yalniz-plan' in sys.argv
t = json.load(open(tanimYolu, encoding='utf-8'))
sr = t.get('ornekleme', 48000)
zaman = json.load(open(tanimYolu.parent / t['zamanlama'], encoding='utf-8')) if 'zamanlama' in t else None
sahneler = {s['id']: s for s in zaman['sahneler']} if zaman else {}


def coz(deger) -> float:
	if isinstance(deger, (int, float)):
		return float(deger)
	if deger == 'toplam':
		return float(zaman['toplam'])
	return float(sahneler[deger['sahne']][deger.get('uc', 'bas')]) + float(deger.get('ofset', 0))


toplamSure = coz(t['sure'])


def kaynakSuresi(dosya: Path) -> float:
	r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(dosya)], capture_output=True, encoding='utf-8', errors='replace')
	return float(r.stdout.strip())


girdiler = []
filtreler = []
for i, p in enumerate(t['parcalar']):
	dosya = (tanimYolu.parent / p['dosya']).resolve()
	hedef = coz(p['hedefBas'])
	sure = float(p['sure']) if 'sure' in p else coz(p['bitis']) - hedef
	kaynakBas = float(p.get('kaynakBas', 0))
	eldeki = kaynakSuresi(dosya) - kaynakBas
	uyari = f'  UYARI: kaynakta yalnizca {eldeki:.1f} sn var' if eldeki < sure - 0.05 else ''
	print(f'{i + 1}. {p["dosya"]}: hedef {hedef:.2f} sn, sure {sure:.2f} sn (kaynak {kaynakBas:.0f} sn den){uyari}')
	girdiler += ['-i', str(dosya)]
	giris, cikis = p.get('giris', 1.0), p.get('cikis', 2.0)
	filtreler.append(
		f"[{i}:a]aresample={sr},aformat=channel_layouts=stereo,atrim=start={kaynakBas}:duration={sure},asetpts=PTS-STARTPTS,"
		f"afade=t=in:d={giris},afade=t=out:st={max(0, sure - cikis)}:d={cikis},"
		f"volume={p.get('kazancDb', 0)}dB,adelay={int(round(hedef * 1000))}:all=1[p{i}]"
	)
if yalnizPlan:
	print(f'toplam {toplamSure:.2f} sn')
	raise SystemExit(0)
karisim = ''.join(f'[p{i}]' for i in range(len(t['parcalar'])))
filtreler.append(f"{karisim}amix=inputs={len(t['parcalar'])}:duration=longest:normalize=0,apad=whole_dur={toplamSure},atrim=0:{toplamSure}[o]")
komut = ['ffmpeg', '-v', 'error', '-y', *girdiler, '-filter_complex', ';'.join(filtreler), '-map', '[o]', '-c:a', 'pcm_s24le', cikti]
subprocess.run(komut, check=True)
print(f'yazildi: {cikti} ({len(t["parcalar"])} parca, {toplamSure:.2f} sn)')
