# KareAtlama: videodaki ani sicramalari (kare atlamasi, donup ziplama, bozuk kamera gecisi) bulur (ortak arac, Kural 9).
# Ardisik kareler arasi ortalama mutlak farki (gri, 270x480) olcer; yerel medyanin `kat` katini asan sicramalari listeler ve
# her sicramanin onceki ve sonraki karesini bir panoya koyar. Vurusa kesilen bilincli kesmeler ve parlamalar da listede
# cikar: liste kurgu planiyla karsilastirilir, pano goz ile incelenir. Sabit saniyelerdeki tek kareler bu hatalari kacirir
# (2026-11-24, IkinciDunyaSavasi 20. sn: kamera gecisi 0.4 sn donup tek karede zipliyordu).
# Durgunluk da raporlanir: 0.5 sn hareket ortalamasi esigin altinda 1 sn'den uzun kalan araliklar (Shorts'ta izleyici kaydirir).
# Kullanim: python -I Araclar/KareAtlama.py video.mp4 [--bas 0] [--son 1e9] [--kat 4] [--esik 6] [--pano pano.png] [--durgun 1.3]
import argparse
import subprocess

import numpy as np

FFMPEG = 'ffmpeg'
G, Y = 270, 480


def kareler(video, bas, son):
	k = [FFMPEG, '-v', 'error', '-ss', str(bas), '-i', video]
	if son < 1e8:
		k += ['-t', str(son - bas)]
	k += ['-vf', f'scale={G}:{Y},format=gray', '-f', 'rawvideo', '-']
	p = subprocess.Popen(k, stdout=subprocess.PIPE)
	boy = G * Y
	while True:
		ham = p.stdout.read(boy)
		if len(ham) < boy:
			break
		yield np.frombuffer(ham, np.uint8).astype(np.int16)
	p.wait()


def fps_al(video):
	r = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=r_frame_rate', '-of', 'default=nw=1:nk=1', video],
					   capture_output=True, encoding='utf-8', errors='replace', check=True).stdout.strip()
	a, _, b = r.partition('/')
	return float(a) / float(b or 1)


def ana():
	a = argparse.ArgumentParser()
	a.add_argument('video')
	a.add_argument('--bas', type=float, default=0.0)
	a.add_argument('--son', type=float, default=1e9)
	a.add_argument('--kat', type=float, default=4.0, help='yerel medyanin kac kati sicrama sayilir')
	a.add_argument('--esik', type=float, default=6.0, help='en kucuk mutlak fark (0-255)')
	a.add_argument('--pano', default=None)
	a.add_argument('--durgun', type=float, default=1.3, help='durgunluk esigi: 0.5 sn ortalama fark (0-255)')
	a.add_argument('--durgunSure', type=float, default=1.0, help='bu kadar saniyeden uzun durgunluk raporlanir')
	g = a.parse_args()
	fps = fps_al(g.video)
	fark = []
	onceki = None
	for k in kareler(g.video, g.bas, g.son):
		if onceki is not None:
			fark.append(float(np.mean(np.abs(k - onceki))))
		onceki = k
	f = np.array(fark)
	if len(f) == 0:
		raise SystemExit('kare okunamadi')
	# yerel medyan (1 sn pencere): hareketli sahnelerde esik buyur, durgun sahnelerde kuculur
	w = int(fps)
	yerel = np.array([np.median(f[max(0, i - w):i + w + 1]) for i in range(len(f))])
	isaret = [i for i in range(len(f)) if f[i] > max(g.esik, g.kat * yerel[i])]
	ilk = int(round(g.bas * fps))
	# ardisik isaretli kareler tek olay: 1-2 kare "ani" (kesme, parlama veya hata; goz ile bak), daha uzunu "hizli hareket"
	olaylar = []
	for i in isaret:
		if olaylar and i - olaylar[-1][-1] <= 1:
			olaylar[-1].append(i)
		else:
			olaylar.append([i])
	sicrama = [max(o, key=lambda i: f[i]) for o in olaylar]
	print(f'{len(f) + 1} kare, {fps:g} fps; medyan fark {np.median(f):.2f}; {len(olaylar)} olay (kat {g.kat}, esik {g.esik})')
	for o, i in zip(olaylar, sicrama):
		n = ilk + i + 1
		tur = 'ANI SICRAMA' if len(o) <= 2 else f'hizli hareket ({len(o)} kare)'
		print(f'  {n / fps:7.3f} sn  kare {n:5d}  fark {f[i]:6.2f}  (yerel medyan {yerel[i]:.2f})  {tur}')
	# durgunluk: 0.5 sn kayan ortalama `--durgun` altinda `--durgunSure` sn'den uzun kalirsa (Shorts'ta goruntu duruyor
	# gibi gelir, izleyici kaydirir; 2026-11-24 WW2 8-10 sn: ortalama 0.56-1.22)
	p = max(1, int(fps / 2))
	ort = np.convolve(f, np.ones(p) / p, mode='same')
	dusuk = ort < g.durgun
	i = 0
	durgunlar = []
	while i < len(dusuk):
		if dusuk[i]:
			j = i
			while j < len(dusuk) and dusuk[j]:
				j += 1
			if (j - i) / fps >= g.durgunSure:
				durgunlar.append((ilk + i + 1, ilk + j))
			i = j
		else:
			i += 1
	print(f'durgun araliklar (0.5 sn ortalama < {g.durgun}, en az {g.durgunSure} sn): {len(durgunlar)}')
	for a_, b_ in durgunlar:
		print(f'  {a_ / fps:7.3f} - {b_ / fps:7.3f} sn  ({(b_ - a_) / fps:.2f} sn)  DURGUN')
	if g.pano and sicrama:
		from PIL import Image, ImageDraw
		sec = sicrama[:24]
		gen, yuk = 216, 384
		P = Image.new('RGB', (gen * 2 * 4, (yuk + 22) * ((len(sec) + 3) // 4)), (25, 25, 25))
		d = ImageDraw.Draw(P)
		for j, i in enumerate(sec):
			n = ilk + i + 1
			for m, kn in enumerate((n - 1, n)):
				ham = subprocess.run([FFMPEG, '-v', 'error', '-i', g.video, '-vf', f'select=eq(n\\,{kn}),scale={gen}:{yuk}', '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
									 capture_output=True, check=True).stdout
				if len(ham) == gen * yuk * 3:
					x, y = ((j % 4) * 2 + m) * gen, (j // 4) * (yuk + 22)
					P.paste(Image.frombytes('RGB', (gen, yuk), ham), (x, y + 22))
					d.text((x + 4, y + 5), f'{kn / fps:.3f} sn' + ('  <- sicrama' if m else ''), fill=(255, 255, 255))
		P.save(g.pano)
		print('pano:', g.pano)


if __name__ == '__main__':
	ana()
