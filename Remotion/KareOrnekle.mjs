// KareOrnekle: bir kompozisyondan istenen kareleri tek paketlemeyle hizlica PNG olarak cikarir (kontrol ve onizleme icin).
// Kullanim (Remotion klasorunde): node KareOrnekle.mjs <KompozisyonId> <cikti_klasoru> <olcek> <kare> [kare ...]
// <kare>: kare numarasi ya da "s<saniye>" (ornek s27.5; kompozisyonun kare hizina gore kareye cevrilir)
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';

const [, , kimlik, cikti, olcek, ...kareler] = process.argv;
if (!kimlik || !cikti || !kareler.length) {
	console.error('Kullanim: node KareOrnekle.mjs <KompozisyonId> <cikti_klasoru> <olcek> <kare> [kare ...]');
	process.exit(2);
}
fs.mkdirSync(cikti, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('Kaynak/Index.ts'), publicDir: path.resolve('Public')});
const girdi = {sesli: false};
const kompozisyon = await selectComposition({serveUrl, id: kimlik, inputProps: girdi});
for (const z of kareler) {
	const k = z.startsWith('s') ? Math.round(Number(z.slice(1)) * kompozisyon.fps) : Number(z);
	const dosya = path.join(cikti, `K${String(k).padStart(5, '0')}.png`);
	await renderStill({composition: kompozisyon, serveUrl, output: dosya, frame: k, scale: Number(olcek), inputProps: girdi, imageFormat: 'png'});
	process.stdout.write(`${k} `);
}
console.log('\nbitti');
