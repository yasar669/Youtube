# CekimPlakasi: cekilmis (kamera/telefon) goruntuden, konusan kisiye kilitli ve super cozunurluklu "plaka" uretir
# (ortak arac, Kural 9). Uzaktan cekilmis konusma, sahne veya roportaj goruntusunde kisiyi patlatmadan yakinlastirmak
# icin kullanilir. Remotion plakayi oynatir ve her karedeki pencereyi (kamera) plakanin icinden kirpar; boylece sallanma,
# vurus zumu ve gecisler Remotion'da serbestce eklenir, buyutme isi bir kez yapilir.
#
# Asamalar (her plaka icin):
#   1) Yuz yolu: Araclar/YuzTakip.py ciktisindan konusmaci izlenir (bir onceki konuma en yakin yuz), kareye aradegerlenir ve
#      Gauss ile yumusatilir (--yumusatma, sn). Kadraj yuze kilitlenir; elde cekimin titremesi buyuk olcude sonumlenir.
#   2) Pencere: her karede 9:16 pencere; yuksekligi plandaki anahtar degerler arasinda yumusak gecer (yavas itme), yuz
#      pencerenin yuzX/yuzY oranina yerlesir, pencere kaynak sinirlarinin icinde tutulur.
#   3) Bolge: tum pencerelerin birlesimi + kenar payi (Remotion'daki sallanma ve zum icin). Yalnizca bu bolge islenir.
#   4) Buyutme: hafif zamansal/uzamsal gurultu azaltma (sikistirma bloklarini yumusatir) -> Real-ESRGAN x4plus
#      (realesrgan-ncnn-vulkan, BSD-3) -> Lanczos kopyayla karisim (--karisim; uydurulmus doku ve yazi bozulmasini
#      yumusatir) -> zamansal sonumleme (ESRGAN titremesini bastirir). esrgan=false ise yalnizca Lanczos.
#   5) Koruma (yuz ve yazi): ESRGAN yuzde olmayan ayrinti uydurur (goz cevresi "boyanmis" gorunur) ve kucuk yazilari
#      bozar. Bu yuzden yuz bolgesinde (kare basina yuz yolundan, yumusak kenarli elips) ESRGAN payi --yuzPay'e iner;
#      plakadaki yesil kurum logosu (kursu amblemi gibi; renginden bulunur) Lanczos'a yakin kalir. Takim, eller, mikrofon
#      ve nesneler ESRGAN netliginde kalir. 2026-11-19 olcumu: tam ESRGAN'da gozler yapay, korumali harmanda dogal.
#   6) Kodlama: ProRes 422 HQ ara format (macOS'ta prores_videotoolbox, diger sistemlerde prores_ks; Ortak/Platform.py),
#      30 fps sabit kare hizi.
#   duragan=true plakalar (afis, bayrak gibi hareketsiz nesneler) tek kare PNG'dir: araliktaki karelerin zamansal medyani
#   (sikistirma gurultusu ortalamayla silinir) ESRGAN ile buyutulur; hareketi Remotion verir.
#
# Plan JSON: {"plakalar": [{"ad": "C2", "bas": 72.40, "son": 76.53, "pencere": [[0, 520], [1, 470]], "yuzX": 0.5,
#   "yuzY": 0.36, "kenar": 14, "esrgan": true}, {"ad": "Afis", "bas": 58, "son": 59, "duragan": true,
#   "bolge": [440, 470, 136, 250]}]}
#   pencere: [ilerleme 0-1, pencere yuksekligi (kaynak pikseli)] anahtar degerleri. bolge (istege bagli): sabit bolge.
# Cikti: <cikti>/<ad>.mov (veya .png) ve <ad>.json:
#   {"ad", "bas", "son", "fps", "kare", "bolge": [x, y, w, h] (kaynak pikseli), "olcek", "genislik", "yukseklik",
#    "pencere": [[cx, cy, h], ...] (plaka pikseli, kare basina), "yuzGenislik"}
# Kullanim (numpy ortami):
#   python -I Araclar/CekimPlakasi.py --video V.mp4 --yuz Yuzler.json \
#       --plan Plakalar.json --cikti Remotion/Public/Videolar/X/Plaka [--esrgan <RealEsrgan klasoru>] \
#       [--yalniz C2,C3] [--onizleme] [--kuru]
#   --yuz: python -I Araclar/YuzTakip.py V.mp4 Yuzler.json ile uretilir.
#   --onizleme: ESRGAN atlanir (hizli taslak; plaka boyutlari ayni kalir). --kuru: yalnizca bolge ve sure tahmini.
#   --koru: ESRGAN yeniden calistirilmaz; cikti klasorundeki mevcut ESRGAN plakalarina koruma (asama 5) uygulanir.
#   Plan alanlari: yuzPay (yuz icindeki ESRGAN orani carpani, varsayilan --yuzPay), logoKoru (varsayilan true).
import argparse
import json
import math
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent / 'Ortak'))
from Platform import data_dir, executable, prores_args  # noqa: E402

a = argparse.ArgumentParser()
a.add_argument('--video', required=True)
a.add_argument('--yuz', required=True)
a.add_argument('--plan', required=True)
a.add_argument('--cikti', required=True)
a.add_argument('--esrgan', default=str(data_dir('RealEsrgan', 'REAL_ESRGAN')),
	help='realesrgan-ncnn-vulkan ve models/ iceren klasor (Real-ESRGAN ncnn v0.2.5.0, BSD-3; varsayilan ~/.local/share/RealEsrgan, Windows\'ta %%LOCALAPPDATA%%\\RealEsrgan)')
a.add_argument('--yalniz', default='')
a.add_argument('--onizleme', action='store_true')
a.add_argument('--kuru', action='store_true')
a.add_argument('--fps', type=float, default=30.0)
a.add_argument('--yumusatma', type=float, default=0.35, help='yuz yolu Gauss sigmasi (sn)')
a.add_argument('--karisim', type=float, default=0.78, help='ESRGAN payi (kalan Lanczos)')
a.add_argument('--yuzPay', type=float, default=0.3, help='yuz icinde ESRGAN katkisinin carpani (1: koruma yok)')
a.add_argument('--logoPay', type=float, default=0.12, help='yesil logo icinde ESRGAN katkisinin carpani')
a.add_argument('--koru', action='store_true', help='mevcut ESRGAN plakalarina yalnizca koruma uygula')
g = a.parse_args()

plan = json.loads(Path(g.plan).read_text(encoding='utf-8'))
yuz = json.loads(Path(g.yuz).read_text(encoding='utf-8'))
W, H = yuz['genislik'], yuz['yukseklik']
cikti = Path(g.cikti)
cikti.mkdir(parents=True, exist_ok=True)
yalniz = set(filter(None, g.yalniz.split(',')))
OLCEK = 4
PRORES_PIX, PRORES = prores_args('hq')


def calistir(args, **kw):
	r = subprocess.run(args, capture_output=True, encoding='utf-8', errors='replace', **kw)
	if r.returncode != 0:
		raise SystemExit(f'{args[0]} basarisiz: {r.stderr[-800:]}')
	return r.stdout


def yuzYolu(bas, son):
	# Konusmaci izleme: aralik cevresindeki orneklerde bir onceki konuma en yakin yuz
	ornek = [o for o in yuz['ornekler'] if bas - 1.5 <= o['t'] <= son + 1.5]
	adaylar = [max(o['yuzler'], key=lambda f: f['w']) for o in ornek if o['yuzler']]
	if not adaylar:
		raise SystemExit(f'{bas}-{son}: yuz bulunamadi')
	onceki = (float(np.median([f['x'] + f['w'] / 2 for f in adaylar])), float(np.median([f['y'] + f['h'] / 2 for f in adaylar])))
	T, X, Y, G = [], [], [], []
	for o in ornek:
		if not o['yuzler']:
			continue
		f = min(o['yuzler'], key=lambda f: math.hypot(f['x'] + f['w'] / 2 - onceki[0], f['y'] + f['h'] / 2 - onceki[1]))
		c = (f['x'] + f['w'] / 2, f['y'] + f['h'] / 2)
		if math.hypot(c[0] - onceki[0], c[1] - onceki[1]) > 45:
			continue
		onceki = c
		T.append(o['t'])
		X.append(c[0])
		Y.append(c[1])
		G.append(f['w'])
	T, X, Y = np.array(T), np.array(X), np.array(Y)
	# yogun izgarada aradegerle, Gauss ile yumusat
	izgara = np.arange(bas - 1.5, son + 1.5, 1 / g.fps)
	xi, yi = np.interp(izgara, T, X), np.interp(izgara, T, Y)
	s = g.yumusatma * g.fps
	k = np.exp(-0.5 * (np.arange(-int(3 * s), int(3 * s) + 1) / s) ** 2)
	k /= k.sum()
	pad = len(k) // 2
	xs = np.convolve(np.pad(xi, pad, mode='edge'), k, mode='valid')
	ys = np.convolve(np.pad(yi, pad, mode='edge'), k, mode='valid')
	return izgara, xs, ys, float(np.median(G))


def yesilLogo(L, GW, GH, n):
	# Plakadaki yesil kurum logosunun elipsi (plaka pikseli): bas, orta ve son karelerdeki yesil piksellerin birlesimi.
	# Kursu amblemi soluk yesildir (ornek 132,145,120); turkuaz hali (83,158,168) mavi baskin oldugu icin disarida kalir.
	k = 4
	xs, ys = [], []
	for i in sorted({0, n // 2, max(0, n - 1)}):
		ham = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(L), '-vf', f'select=eq(n\\,{i}),scale={GW // k}:{GH // k}', '-frames:v', '1',
			'-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
		im = np.frombuffer(ham, np.uint8).reshape(GH // k, GW // k, 3).astype(np.int16)
		r, gg, b = im[..., 0], im[..., 1], im[..., 2]
		y, x = np.nonzero((gg > r + 8) & (gg > b + 14) & (gg > 60))
		xs.append(x * k)
		ys.append(y * k)
	x, y = np.concatenate(xs), np.concatenate(ys)
	if len(x) < 40:
		return None
	mx, my = np.median(x), np.median(y)
	sx, sy = 3 * np.median(np.abs(x - mx)) + 8, 3 * np.median(np.abs(y - my)) + 8
	sec = (np.abs(x - mx) < sx) & (np.abs(y - my) < sy)
	x, y = x[sec], y[sec]
	x0, x1, y0, y1 = np.percentile(x, 1), np.percentile(x, 99), np.percentile(y, 1), np.percentile(y, 99)
	return ((x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2 * 1.3 + 6, (y1 - y0) / 2 * 1.3 + 6)


def koru(p, bilgi, P, L, hedef):
	# hedef = L + (P - L) * m ; m: yuz ve logo disinda 1, iclerinde yuzPay / logoPay (yumusak gecisli)
	GW, GH, n = bilgi['genislik'], bilgi['yukseklik'], bilgi['kare']
	yy, xx = np.mgrid[0:GH, 0:GW].astype(np.float32)
	fw = bilgi['yuzGenislik'] * bilgi['olcek']
	yuzPay, yuzY = p.get('yuzPay', g.yuzPay), p.get('yuzY', 0.38)
	logo = yesilLogo(L, GW, GH, n) if p.get('logoKoru', True) else None
	taban = np.ones((GH, GW), np.float32)
	if logo:
		lx, ly, lrx, lry = logo
		d = np.sqrt(((xx - lx) / lrx) ** 2 + ((yy - ly) / lry) ** 2)
		ic = np.clip((1.35 - d) / 0.35, 0, 1)
		taban = np.minimum(taban, 1 - (1 - g.logoPay) * ic * ic * (3 - 2 * ic))

	def maske(i):
		cx, cy, h = bilgi['pencere'][min(i, len(bilgi['pencere']) - 1)]
		fy = cy - (0.5 - yuzY) * h - 0.12 * fw  # alin dahil
		d = np.sqrt(((xx - cx) / (0.95 * fw)) ** 2 + ((yy - fy) / (1.25 * fw)) ** 2)
		ic = np.clip((1.45 - d) / 0.45, 0, 1)
		m = np.minimum(taban, 1 - (1 - yuzPay) * ic * ic * (3 - 2 * ic))
		return (m * 255 + 0.5).astype(np.uint8)

	f = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-i', str(L), '-i', str(P), '-f', 'rawvideo', '-pix_fmt', 'gray', '-s', f'{GW}x{GH}',
		'-r', str(g.fps), '-i', '-', '-filter_complex', f'[0]format=gbrp[l];[1]format=gbrp[p];[2]format=gbrp[m];[l][p][m]maskedmerge,format={PRORES_PIX}',
		*PRORES, '-r', str(g.fps), str(hedef)], stdin=subprocess.PIPE)
	for i in range(n):
		f.stdin.write(maske(i).tobytes())
	f.stdin.close()
	if f.wait() != 0:
		raise SystemExit(f"{p['ad']}: koruma harmani basarisiz")
	return {'yuzPay': yuzPay, 'logo': [round(float(v), 1) for v in logo] if logo else None}


def yumusakAdim(u):
	return u * u * (3 - 2 * u)


def pencereYuksekligi(p, u):
	kd = p['pencere']
	if u <= kd[0][0]:
		return kd[0][1]
	for (u0, h0), (u1, h1) in zip(kd, kd[1:]):
		if u <= u1:
			return h0 + (h1 - h0) * yumusakAdim((u - u0) / max(1e-6, u1 - u0))
	return kd[-1][1]


def cift(v):
	return int(v) // 2 * 2


toplamTahmin = 0.0
for p in plan['plakalar']:
	if yalniz and p['ad'] not in yalniz:
		continue
	bas, son = p['bas'], p['son']
	n = max(1, int(round((son - bas) * g.fps)))
	tk = bas + np.arange(n) / g.fps
	esrgan = p.get('esrgan', True) and not g.onizleme
	olcek = OLCEK if p.get('esrgan', True) else p.get('olcek', 2)

	if p.get('duragan'):
		rx, ry, rw, rh = p['bolge']
		pencere = []
		yuzG = 0.0
	else:
		izgara, xs, ys, yuzG = yuzYolu(bas, son)
		fx, fy = np.interp(tk, izgara, xs), np.interp(tk, izgara, ys)
		ham = []
		for i in range(n):
			h = pencereYuksekligi(p, i / max(1, n - 1))
			w = h * 9 / 16
			cx = fx[i] + (0.5 - p.get('yuzX', 0.5)) * w
			cy = fy[i] + (0.5 - p.get('yuzY', 0.38)) * h
			cx = min(max(cx, w / 2), W - w / 2) if w < W else W / 2
			cy = min(max(cy, h / 2), H - h / 2) if h < H else H / 2
			ham.append((cx, cy, h))
		if 'bolge' in p:
			rx, ry, rw, rh = p['bolge']
		else:
			kenar = p.get('kenar', 14)
			x0 = max(0, min(cx - h * 9 / 32 for cx, cy, h in ham) - kenar)
			x1 = min(W, max(cx + h * 9 / 32 for cx, cy, h in ham) + kenar)
			y0 = max(0, min(cy - h / 2 for cx, cy, h in ham) - kenar)
			y1 = min(H, max(cy + h / 2 for cx, cy, h in ham) + kenar)
			rx, ry = cift(x0), cift(y0)
			rw, rh = cift(min(W - rx, x1 - rx + 1)), cift(min(H - ry, y1 - ry + 1))
		pencere = [[round((cx - rx) * olcek, 2), round((cy - ry) * olcek, 2), round(h * olcek, 2)] for cx, cy, h in ham]

	kareSayisi = 1 if p.get('duragan') else n
	tahmin = (rw * rh / 116000 * 2.8) * kareSayisi if p.get('esrgan', True) else 0.05 * kareSayisi
	if p.get('duragan'):
		tahmin *= 1.5
	toplamTahmin += tahmin
	print(f"{p['ad']:10s} {bas:7.2f}-{son:7.2f} {kareSayisi:4d} kare  bolge {rx},{ry} {rw}x{rh} -> {rw * olcek}x{rh * olcek}  "
		f"esrgan {'evet' if p.get('esrgan', True) else 'hayir'}  tahmin {tahmin / 60:.1f} dk", flush=True)
	if g.kuru:
		continue

	t0 = time.time()
	gecici = Path(tempfile.mkdtemp(prefix=f"Plaka{p['ad']}"))
	giris, buyuk = gecici / 'Giris', gecici / 'Buyuk'
	giris.mkdir()
	buyuk.mkdir()
	kirp = f'crop={rw}:{rh}:{rx}:{ry}'
	GW, GH = rw * olcek, rh * olcek
	if g.koru:
		# mevcut ESRGAN plakasina yalnizca koruma: Lanczos kopyasi yeniden uretilir, ESRGAN calismaz
		hedef = cikti / f"{p['ad']}.mov"
		eski = json.loads((cikti / f"{p['ad']}.json").read_text(encoding='utf-8'))
		if p.get('duragan') or not p.get('esrgan', True) or not eski.get('esrgan') or eski.get('koruma'):
			print('  koruma gerekmiyor', flush=True)
			shutil.rmtree(gecici)
			continue
		calistir(['ffmpeg', '-v', 'error', '-y', '-ss', f'{bas:.3f}', '-i', g.video, '-vf', f'fps={g.fps},{kirp},hqdn3d=1.5:1.5:3:3,'
			f'scale={GW}:{GH}:flags=lanczos,format={PRORES_PIX}', '-frames:v', str(n), *PRORES, '-r', str(g.fps),
			str(gecici / 'L.mov')])
		eski['koruma'] = koru(p, eski, hedef, gecici / 'L.mov', gecici / 'K.mov')
		shutil.move(str(gecici / 'K.mov'), str(hedef))
		(cikti / f"{p['ad']}.json").write_text(json.dumps(eski, ensure_ascii=False), encoding='utf-8')
		shutil.rmtree(gecici)
		print(f"  -> {hedef.name} korundu {eski['koruma']} ({(time.time() - t0) / 60:.1f} dk)", flush=True)
		continue
	if p.get('duragan'):
		# araliktaki karelerin zamansal medyani: ortadaki kare, yaricap 7
		calistir(['ffmpeg', '-v', 'error', '-y', '-ss', f'{bas:.3f}', '-i', g.video, '-t', f'{son - bas:.3f}', '-vf',
			f"fps={g.fps},{kirp},tmedian=radius=7,select='eq(n\\,{min(7, n - 1)})'", '-frames:v', '1', str(giris / '00001.png')])
	else:
		calistir(['ffmpeg', '-v', 'error', '-y', '-ss', f'{bas:.3f}', '-i', g.video, '-vf', f'fps={g.fps},{kirp},hqdn3d=1.5:1.5:3:3',
			'-frames:v', str(n), '-start_number', '1', str(giris / '%05d.png')])
	if esrgan:
		e = Path(g.esrgan)
		calistir([str(executable(e / 'realesrgan-ncnn-vulkan')), '-i', str(giris), '-o', str(buyuk), '-n', 'realesrgan-x4plus', '-s', '4',
			'-t', '512', '-m', str(e / 'models'), '-f', 'png'])
	if p.get('duragan'):
		hedef = cikti / f"{p['ad']}.png"
		if esrgan:
			calistir(['ffmpeg', '-v', 'error', '-y', '-i', str(buyuk / '00001.png'), '-i', str(giris / '00001.png'), '-filter_complex',
				f"[1]scale={GW}:{GH}:flags=lanczos[b];[0]scale={GW}:{GH}[a];[a][b]blend=all_expr='A*{g.karisim}+B*{1 - g.karisim:.2f}'",
				str(hedef)])
		else:
			calistir(['ffmpeg', '-v', 'error', '-y', '-i', str(giris / '00001.png'), '-vf', f'scale={GW}:{GH}:flags=lanczos', str(hedef)])
	else:
		hedef = cikti / f"{p['ad']}.mov"
		kod = lambda yol: [*PRORES, '-r', str(g.fps), str(yol)]
		if esrgan:
			calistir(['ffmpeg', '-v', 'error', '-y', '-framerate', str(g.fps), '-i', str(buyuk / '%05d.png'), '-framerate', str(g.fps),
				'-i', str(giris / '%05d.png'), '-filter_complex',
				f"[1]scale={GW}:{GH}:flags=lanczos[b];[0]scale={GW}:{GH}[a];[a][b]blend=all_expr='A*{g.karisim}+B*{1 - g.karisim:.2f}',"
				f'hqdn3d=0:0:3:3,format={PRORES_PIX}', *kod(gecici / 'P.mov')])
			calistir(['ffmpeg', '-v', 'error', '-y', '-framerate', str(g.fps), '-i', str(giris / '%05d.png'), '-vf',
				f'scale={GW}:{GH}:flags=lanczos,format={PRORES_PIX}', *kod(gecici / 'L.mov')])
		else:
			calistir(['ffmpeg', '-v', 'error', '-y', '-framerate', str(g.fps), '-i', str(giris / '%05d.png'), '-vf',
				f'scale={GW}:{GH}:flags=lanczos,format={PRORES_PIX}', *kod(hedef)])
	bilgi = {'ad': p['ad'], 'bas': bas, 'son': son, 'fps': g.fps, 'kare': kareSayisi, 'bolge': [rx, ry, rw, rh], 'olcek': olcek,
		'genislik': GW, 'yukseklik': GH, 'esrgan': esrgan, 'yuzGenislik': round(yuzG, 1), 'pencere': pencere}
	if esrgan and not p.get('duragan'):
		bilgi['koruma'] = koru(p, bilgi, gecici / 'P.mov', gecici / 'L.mov', hedef)
	(cikti / f"{p['ad']}.json").write_text(json.dumps(bilgi, ensure_ascii=False), encoding='utf-8')
	shutil.rmtree(gecici)
	print(f"  -> {hedef.name} ({(time.time() - t0) / 60:.1f} dk)", flush=True)

print(f'toplam tahmini sure: {toplamTahmin / 60:.0f} dk')
