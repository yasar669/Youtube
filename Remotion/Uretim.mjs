// Uretim: kanalin Remotion + FFmpeg uretim hattini tek komutla calistirir (ortak arac, Kural 9).
// Standart ayarlar burada sabittir; her videoda komutlar yeniden yazilmaz.
//   render    : sessiz goruntu, h264 donanim kodlamasi (Kural 3, 6), 20M, 6 paralel -> Cikti/Goruntu.mp4
//               macOS'ta Remotion dogrudan VideoToolbox ile kodlar; Windows ve Linux'ta Remotion ProRes 4444 ara dosyasi
//               uretir, FFmpeg onu sistemin donanim kodlayicisiyla (NVENC, QSV, AMF, VAAPI) kodlar (Platform.mjs)
//   birlestir : Goruntu.mp4 + Ses/Karisim.wav -> Cikti/<Video>.mp4 (goruntu yeniden kodlanmaz: -c:v copy, AAC 320k)
//   ses       : sesi Remotion'da kurulan sahnelerin (countryball) ses izi -> Ses/Karisim.wav, -14 LUFS
//   uret      : render + birlestir + olc (--remotionSes ile once ses)
//   olc       : sure, cozunurluk, ses yuksekligi (LUFS, true peak), parlaklik dagilimi, her 10 sn'den kare panosu
//   kare      : istenen anlardan kontrol karesi (tek paketleme; KareOrnekle.mjs)
//   kapak     : Still kompozisyonunu PNG olarak Cikti klasorune yazar
// Kullanim (repo kokunden veya Remotion klasorunden):
//   npm run uret -- NormandiyaCikarmasi
//   npm run kare -- NormandiyaCikarmasi 27s 4:29 12060
//   npm run kapak -- NormandiyaCikarmasi NormandiyaKapakB KapakDDay.png
//   npm run olc -- NormandiyaCikarmasi
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {FFMPEG, FFPROBE, IS_MAC, capture, fail, remotion, run, tempEnv, videoEncoder} from './Platform.mjs';

const REMOTION = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(REMOTION, '..');
// Klasor adi ile kompozisyon kimligi farkli olan videolar
const KOMPOZISYON = {AfrikaCizgiler: 'AfrikaShorts'};
// Ses ve parlaklik esikleri (YouTube ve kanal kurallari)
const HEDEF_LUFS = -14;
// Kural 14: videolar karanlik tasarlanmaz. 0-255 olceginde ortalama en az 80, ilk kare en az 90; altindaysa uyarilir.
// (2026-11-22 olcumu: eski videolarin cogu 40-70 arasindaydi ve eski esik, medyan 45, hicbirini yakalamiyordu.)
const PARLAKLIK_ORTALAMA = 80;
const PARLAKLIK_ILK_KARE = 90;

const [komut, ...arglar] = process.argv.slice(2);
const secenek = (ad, varsayilan) => {
	const i = arglar.indexOf(`--${ad}`);
	if (i < 0) return varsayilan;
	const v = arglar[i + 1];
	arglar.splice(i, 2);
	return v;
};

const dur = fail;
// Remotion her calistirmada (render, still, kare) Public klasorunun tam kopyasini (~2 GB) gecici klasore paketler ve silmez;
// macOS gecici klasoru yalnizca yeniden baslatmada bosaltir (Windows'ta hic bosaltmaz). 2026-11-30: bir ay acik kalan bilgisayarda 213 kopya (234 GB)
// birikti, disk doldu ve render "Page crashed" ile coktu. Bu yuzden alt surecler bu calistirmaya ozel bir gecici klasorde
// (TMPDIR, Windows'ta TEMP ve TMP) calisir ve klasor cikista (hata ve Ctrl+C dahil) silinir; ayni anda calisan iki komut birbirinin paketine dokunmaz.
const PAKET_KLASORU = path.join(os.tmpdir(), 'YasarNigizUretim', `paket-${process.pid}`);
fs.mkdirSync(PAKET_KLASORU, {recursive: true});
process.on('exit', () => fs.rmSync(PAKET_KLASORU, {recursive: true, force: true}));
for (const sinyal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(sinyal, () => process.exit(130));
const ortam = tempEnv(PAKET_KLASORU);
const calistir = (program, args, cwd = REMOTION) => run(program, args, {cwd, env: ortam});
const remotionCalistir = (args) => remotion(args, {env: ortam});
const yakala = capture;
const sureYaz = (sn) => `${Math.floor(sn / 60)}:${String(Math.floor(sn % 60)).padStart(2, '0')}`;

const videoBul = (ad) => {
	if (!ad) dur('video adi verilmedi (ornek: NormandiyaCikarmasi)');
	for (const tur of ['Uzun', 'Shorts', 'Reels']) {
		const k = path.join(REPO, 'Videolar', tur, ad);
		if (fs.existsSync(k)) return {ad, tur, klasor: k, cikti: path.join(k, 'Cikti'), kompozisyon: secenek('kompozisyon', KOMPOZISYON[ad] ?? ad)};
	}
	dur(`Videolar/Uzun/${ad}, Videolar/Shorts/${ad} veya Videolar/Reels/${ad} bulunamadi`);
};
const geciciKlasor = (ad) => {
	const k = path.join(os.tmpdir(), 'YasarNigizUretim', ad);
	fs.mkdirSync(k, {recursive: true});
	return k;
};

// ---------- komutlar ----------
// macOS: Remotion encodes H.264 itself with VideoToolbox. Windows and Linux (or --araFormat anywhere): Remotion writes an
// intermediate ProRes 4444 file next to the output and FFmpeg encodes it with the machine's hardware encoder (Rule 3, 6).
// The encoder is tested before the render starts, so a machine without one fails in seconds, not after a long render.
// Colour: both paths convert with the BT.709 matrix and tag the file BT.709. Remotion 4's default converts with BT.601 and
// leaves the matrix untagged; players assume BT.709 for HD, so reds drifted towards orange (measured 2026-12-16: German
// red 221 played back as 240). The intermediate is software ProRes (prores_ks) on every system, so the colour path tested
// on a Mac is the one Windows and Linux run; VideoToolbox ProRes converts colour once more on its own.
const render = (v) => {
	fs.mkdirSync(v.cikti, {recursive: true});
	const hedef = path.join(v.cikti, 'Goruntu.mp4');
	const bitrate = secenek('bitrate', '20M');
	const paralel = secenek('paralel', '6');
	const kareler = secenek('kareler'); // e.g. 0-89, for quick checks
	const araZorla = arglar.includes('--araFormat');
	if (araZorla) arglar.splice(arglar.indexOf('--araFormat'), 1);
	const aralik = kareler ? ['--frames', kareler] : [];
	const dogrudan = IS_MAC && !araZorla;
	const kodlayici = dogrudan ? 'h264_videotoolbox (Remotion)' : videoEncoder().name;
	console.log(`render: ${v.kompozisyon} -> ${path.relative(REPO, hedef)} (${kodlayici}, ${bitrate}, ${paralel} paralel)`);
	const bas = Date.now();
	if (dogrudan) {
		remotionCalistir(['render', v.kompozisyon, hedef, '--codec', 'h264', '--hardware-acceleration', 'required', '--color-space', 'bt709', '--video-bitrate', bitrate, '--concurrency', paralel, ...aralik, '--log', 'error']);
	} else {
		// a failed step ends the process (fail -> process.exit skips finally), so the large file is removed on exit
		const ara = path.join(v.cikti, 'Goruntu.ara.mov');
		const {input, output} = videoEncoder().args(bitrate); // checks the bitrate before the long render
		process.on('exit', () => fs.rmSync(ara, {force: true}));
		remotionCalistir(['render', v.kompozisyon, ara, '--codec', 'prores', '--prores-profile', '4444', '--color-space', 'bt709', '--muted', '--concurrency', paralel, ...aralik, '--log', 'error']);
		const renk = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv'];
		calistir(FFMPEG, ['-hide_banner', '-v', 'error', '-y', ...input, '-i', ara, '-map', '0:v:0', ...output, ...renk, '-an', '-movflags', '+faststart', hedef], REPO);
		fs.rmSync(ara, {force: true});
	}
	const dk = ((Date.now() - bas) / 60000).toFixed(1);
	fs.writeFileSync(path.join(v.cikti, 'RenderGunlugu.txt'), `${new Date().toISOString()} render ${v.kompozisyon} ${kodlayici} ${bitrate} ${paralel} paralel: ${dk} dk\n`);
	console.log(`render bitti: ${dk} dk`);
};

// Scenes that build their own sound inside Remotion (countryball lines and effects): render the audio track alone,
// then normalise it with two-pass loudnorm (measure, then one linear gain) so the mix keeps its dynamics.
const renderAudio = (v) => {
	const raw = path.join(v.klasor, 'Ses', 'RemotionSes.wav');
	const target = path.join(v.klasor, 'Ses', 'Karisim.wav');
	fs.mkdirSync(path.dirname(target), {recursive: true});
	console.log(`ses: ${v.kompozisyon} -> ${path.relative(REPO, target)} (Remotion audio track, ${HEDEF_LUFS} LUFS)`);
	remotionCalistir(['render', v.kompozisyon, raw, '--codec', 'wav', '--log', 'error']);
	const norm = `loudnorm=I=${HEDEF_LUFS}:TP=-1.5:LRA=11`;
	const report = yakala(FFMPEG, ['-hide_banner', '-nostats', '-i', raw, '-af', `${norm}:print_format=json`, '-f', 'null', '-']);
	const m = JSON.parse(report.slice(report.lastIndexOf('{'), report.lastIndexOf('}') + 1));
	const second = `${norm}:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`;
	calistir(FFMPEG, ['-v', 'error', '-y', '-i', raw, '-af', second, '-ar', '48000', '-c:a', 'pcm_s24le', target], REPO);
};

const birlestir = (v) => {
	const goruntu = path.join(v.cikti, 'Goruntu.mp4');
	const ses = secenek('ses', path.join(v.klasor, 'Ses', 'Karisim.wav'));
	const hedef = path.join(v.cikti, `${v.ad}.mp4`);
	if (!fs.existsSync(goruntu)) dur(`${path.relative(REPO, goruntu)} yok; once: npm run render -- ${v.ad}`);
	if (!fs.existsSync(ses)) dur(`${path.relative(REPO, ses)} yok; ses dosyasini --ses ile verin`);
	console.log(`birlestir: Goruntu.mp4 + ${path.basename(ses)} -> ${path.relative(REPO, hedef)} (goruntu kopyalanir, yeniden kodlanmaz)`);
	calistir(FFMPEG, ['-v', 'error', '-y', '-i', goruntu, '-i', ses, '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-shortest', '-movflags', '+faststart', hedef], REPO);
	return hedef;
};

const olc = (v, dosya) => {
	dosya = dosya ?? path.join(v.cikti, `${v.ad}.mp4`);
	if (!fs.existsSync(dosya)) dur(`${path.relative(REPO, dosya)} yok`);
	const bilgi = JSON.parse(yakala(FFPROBE, ['-v', 'error', '-show_entries', 'format=duration:stream=codec_type,codec_name,width,height,pix_fmt,color_space', '-of', 'json', dosya]).trim());
	const vid = bilgi.streams.find((s) => s.codec_type === 'video');
	const aud = bilgi.streams.find((s) => s.codec_type === 'audio');
	const sure = Number(bilgi.format.duration);
	const uyarilar = [];
	console.log(`\n${path.relative(REPO, dosya)}`);
	console.log(`  sure        ${sureYaz(sure)} (${sure.toFixed(2)} sn)`);
	console.log(`  goruntu     ${vid.codec_name} ${vid.width}x${vid.height} ${vid.pix_fmt} ${vid.color_space ?? 'renk etiketi yok'}`);
	if (vid.pix_fmt !== 'yuv420p') uyarilar.push('pix_fmt yuv420p degil (Kural 6)');
	if (vid.color_space !== 'bt709') uyarilar.push('renk matrisi BT.709 olarak etiketli degil; oynaticilarda kirmizilar turuncuya kayabilir (npm run render ile yeniden uretin)');
	if (aud) {
		const l = yakala(FFMPEG, ['-hide_banner', '-i', dosya, '-vn', '-af', 'loudnorm=print_format=json', '-f', 'null', '-']);
		const i = Number((l.match(/"input_i"\s*:\s*"([-\d.]+)"/) || [])[1]);
		const tp = Number((l.match(/"input_tp"\s*:\s*"([-\d.]+)"/) || [])[1]);
		console.log(`  ses         ${aud.codec_name}, ${i} LUFS, true peak ${tp} dBTP`);
		if (Math.abs(i - HEDEF_LUFS) > 1) uyarilar.push(`ses yuksekligi ${i} LUFS, hedef ${HEDEF_LUFS}`);
		if (tp > -1) uyarilar.push(`true peak ${tp} dBTP, -1 ustu`);
	} else console.log('  ses         yok');
	// Shorts'ta saniyede bir, uzun videoda 5 sn'de bir kare olculur
	const ornek = sure < 180 ? 'fps=1' : 'fps=1/5';
	const p = yakala(FFMPEG, ['-hide_banner', '-nostats', '-i', dosya, '-an', '-vf', `${ornek},scale=480:-2,signalstats,metadata=print:key=lavfi.signalstats.YAVG`, '-f', 'null', '-']);
	const y = [...p.matchAll(/YAVG=([\d.]+)/g)].map((m) => Number(m[1])).sort((a, b) => a - b);
	const ilk = Number((yakala(FFMPEG, ['-hide_banner', '-nostats', '-i', dosya, '-an', '-frames:v', '1', '-vf', 'scale=480:-2,signalstats,metadata=print:key=lavfi.signalstats.YAVG', '-f', 'null', '-']).match(/YAVG=([\d.]+)/) || [])[1]);
	if (y.length) {
		const ort = y.reduce((a, b) => a + b, 0) / y.length;
		const med = y[Math.floor(y.length / 2)];
		const karanlik = Math.round((100 * y.filter((x) => x < 40).length) / y.length);
		console.log(`  parlaklik   ortalama ${ort.toFixed(1)}, medyan ${med.toFixed(1)}, ilk kare ${ilk.toFixed(1)} (0-255), 40 alti kare %${karanlik}`);
		if (ort < PARLAKLIK_ORTALAMA) uyarilar.push(`video karanlik (ortalama parlaklik ${ort.toFixed(1)} < ${PARLAKLIK_ORTALAMA}, Kural 14)`);
		if (ilk < PARLAKLIK_ILK_KARE) uyarilar.push(`ilk kare karanlik (${ilk.toFixed(1)} < ${PARLAKLIK_ILK_KARE}, Kural 13 ve 14)`);
	}
	const dikey = vid.height > vid.width;
	const sutun = 10;
	const satir = Math.ceil(sure / 10 / sutun);
	const pano = path.join(geciciKlasor(v.ad), 'Pano10sn.jpg');
	yakala(FFMPEG, ['-hide_banner', '-v', 'error', '-y', '-i', dosya, '-vf', `fps=1/10,scale=${dikey ? '108:192' : '192:108'},tile=${sutun}x${satir}`, '-frames:v', '1', pano]);
	console.log(`  pano        ${pano} (her 10 sn'den bir kare)`);
	console.log(uyarilar.length ? `\nUYARI:\n  - ${uyarilar.join('\n  - ')}` : '\nUyari yok.');
};

const kare = (v) => {
	const olcek = secenek('olcek', '0.5');
	const klasor = secenek('klasor', geciciKlasor(v.ad));
	const zamanlar = arglar.slice(1);
	if (!zamanlar.length) dur('zaman verilmedi (ornek: 27s 4:29 12060)');
	// "27s" saniye, "4:29" dakika:saniye, duz sayi kare numarasidir. Saniyeler "s<saniye>" olarak KareOrnekle'ye gecer ve
	// orada kompozisyonun kendi kare hizina gore kareye cevrilir (30 ve 60 fps videolar ayni komutla calisir).
	const kareler = zamanlar.map((z) => (z.includes(':') ? `s${Number(z.split(':')[0]) * 60 + Number(z.split(':')[1])}` : z.endsWith('s') ? `s${Number(z.slice(0, -1))}` : z));
	if (kareler.some((k) => !Number.isFinite(Number(k.startsWith('s') ? k.slice(1) : k)))) dur(`gecersiz zaman: ${zamanlar.join(' ')}`);
	calistir(process.execPath, ['KareOrnekle.mjs', v.kompozisyon, klasor, olcek, ...kareler.map(String)]);
	console.log(`kareler: ${klasor} (K<kare>.png; ${kareler.join(', ')})`);
};

const kapak = (v) => {
	const uzerine = arglar.includes('--uzerine');
	if (uzerine) arglar.splice(arglar.indexOf('--uzerine'), 1);
	const still = arglar[1];
	if (!still) dur('Still kimligi verilmedi (ornek: NormandiyaKapakB)');
	const ad = arglar[2] ?? `${still}.png`;
	const hedef = path.join(v.cikti, ad);
	if (fs.existsSync(hedef) && !uzerine) dur(`${path.relative(REPO, hedef)} zaten var; uzerine yazmak icin --uzerine ekleyin`);
	remotionCalistir(['still', still, hedef, '--log', 'error']);
	console.log(`kapak: ${path.relative(REPO, hedef)}`);
};

const YARDIM = `Kullanim: npm run <komut> -- <Video> [secenekler]
  render <Video>        sessiz goruntu -> Cikti/Goruntu.mp4   [--bitrate 20M] [--paralel 6] [--kompozisyon Id]
                        [--kareler 0-89] [--araFormat: macOS'ta da ProRes ara dosya + FFmpeg donanim kodlamasi]
  kodlayici             bu bilgisayarin H.264 donanim kodlayicisini bulur ve dener
  birlestir <Video>     Goruntu.mp4 + Ses/Karisim.wav -> Cikti/<Video>.mp4, sonra olc   [--ses yol]
  ses <Video>           Remotion'da kurulan ses izi (countryball) -> Ses/Karisim.wav, -14 LUFS
  uret <Video>          render + birlestir + olc   [--remotionSes: once ses]
  olc <Video> [dosya]   sure, ses (LUFS), parlaklik, 10 sn kare panosu
  kare <Video> <zaman..> kontrol kareleri: 27s | 4:29 | kare no   [--olcek 0.5] [--klasor yol]
  kapak <Video> <StillId> [dosyaAdi.png]   Cikti klasorune PNG   [--uzerine]
  studio                Remotion Studio`;

switch (komut) {
	case 'kodlayici':
		console.log(`kodlayici: ${videoEncoder().name} (${process.platform}; deneme kodlamasi basarili)`);
		break;
	case 'render':
		render(videoBul(arglar[0]));
		break;
	case 'birlestir': {
		const v = videoBul(arglar[0]);
		olc(v, birlestir(v));
		break;
	}
	case 'ses':
		renderAudio(videoBul(arglar[0]));
		break;
	case 'uret': {
		const remotionAudio = arglar.includes('--remotionSes');
		if (remotionAudio) arglar.splice(arglar.indexOf('--remotionSes'), 1);
		const v = videoBul(arglar[0]);
		if (remotionAudio) renderAudio(v);
		render(v);
		olc(v, birlestir(v));
		break;
	}
	case 'olc': {
		const v = videoBul(arglar[0]);
		// npm, betigi paket klasorunde calistirir; goreli yol komutun yazildigi klasore (INIT_CWD) gore cozulur
		olc(v, arglar[1] ? path.resolve(process.env.INIT_CWD ?? process.cwd(), arglar[1]) : undefined);
		break;
	}
	case 'kare':
		kare(videoBul(arglar[0]));
		break;
	case 'kapak':
		kapak(videoBul(arglar[0]));
		break;
	default:
		console.log(YARDIM);
		if (komut && komut !== 'yardim') process.exit(1);
}
