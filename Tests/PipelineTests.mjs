// PipelineTests: checks the production pipeline on the machine it runs on (macOS, Windows, Linux; in CI on all three
// through .github/workflows/Platforms.yml). It renders the media-free entry Remotion/Kaynak/Test, because the video
// compositions import media that is not in the repo.
//   help      Uretim.mjs starts and prints its usage
//   encoder   a hardware H.264 encoder is found and test-encoded, or the documented error comes back (CI has no GPU)
//   still     Remotion renders one PNG frame; the colour patches are exact
//   prores    the ProRes 4444 intermediate the pipeline renders on Windows and Linux: frame count, codec, BT.709 tag
//   colour    the patches read back from the intermediate as BT.709 match the drawing within 3 levels
//   h264      with an encoder: the pipeline's final encode (Platform.mjs h264Encode) gives yuv420p, BT.709, same colours
//   olc       Uretim.mjs measures a video, through a temporary video folder
// Usage: node Tests/PipelineTests.mjs   (needs npm install --prefix Remotion, and ffmpeg + ffprobe on PATH)
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REMOTION = path.join(REPO, 'Remotion');
const CLI = path.join(REMOTION, 'node_modules', '@remotion', 'cli', 'remotion-cli.js');
const ENTRY = path.join('Kaynak', 'Test', 'Index.ts');
const PATCHES = JSON.parse(fs.readFileSync(path.join(REMOTION, 'Kaynak', 'Test', 'Patches.json'), 'utf8'));
const WORK = fs.mkdtempSync(path.join(os.tmpdir(), 'PipelineTests-'));
const PUBLIC = path.join(WORK, 'Public'); // empty: the test scene draws everything in code, and bundling stays fast
fs.mkdirSync(PUBLIC);
// Remotion bundles into the temp folder; pointing every temp variable here keeps the cleanup in one place
const env = {...process.env, TMPDIR: WORK, TEMP: WORK, TMP: WORK};

const results = [];
const step = async (name, fn) => {
	const started = Date.now();
	try {
		const note = await fn();
		results.push({name, ok: true, note: note ?? '', s: (Date.now() - started) / 1000});
	} catch (e) {
		results.push({name, ok: false, note: e.message, s: (Date.now() - started) / 1000});
	}
};
const exec = (program, args, options = {}) => spawnSync(program, args, {cwd: REMOTION, env, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, ...options});
const must = (r, what) => {
	if (r.error) throw new Error(`${what}: ${r.error.message}`);
	if (r.status !== 0) throw new Error(`${what}: exit ${r.status}\n${`${r.stderr ?? ''}${r.stdout ?? ''}`.trim().slice(-1500)}`);
	return r;
};
const expect = (condition, message) => {
	if (!condition) throw new Error(message);
};
const remotion = (args, what) => must(exec(process.execPath, [CLI, ...args, '--public-dir', PUBLIC, '--log', 'error']), what);
const probe = (file) =>
	JSON.parse(must(exec('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-count_frames', '-show_entries', 'stream=codec_name,profile,pix_fmt,width,height,color_space,nb_read_frames', '-of', 'json', file]), 'ffprobe').stdout).streams[0];
// RGB at (x, y) of one frame; YUV sources are read with the BT.709 matrix, as players read a BT.709-tagged file
const pixel = (file, frame, x, y) => {
	const scale = file.endsWith('.png') ? 'format=rgb24' : 'scale=in_color_matrix=bt709:out_range=full,format=rgb24';
	const r = must(exec('ffmpeg', ['-v', 'error', '-i', file, '-vf', `select=eq(n\\,${frame}),${scale},crop=1:1:${x}:${y}`, '-frames:v', '1', '-f', 'rawvideo', '-'], {encoding: 'buffer'}), 'ffmpeg pixel');
	return [...r.stdout];
};
const patchesMatch = (file, frame, tolerance) => {
	const worst = Math.max(...PATCHES.map((p) => Math.max(...pixel(file, frame, p.x, p.y).map((v, i) => Math.abs(v - p.rgb[i])))));
	expect(worst <= tolerance, `colour patches differ by ${worst} levels (allowed ${tolerance})`);
	return `largest patch difference ${worst}`;
};

const still = path.join(WORK, 'Still.png');
const prores = path.join(WORK, 'Intermediate.mov');
const h264 = path.join(WORK, 'Final.mp4');
let encoder = null;

await step('help', () => {
	const r = must(exec(process.execPath, [path.join(REMOTION, 'Uretim.mjs'), 'yardim']), 'Uretim.mjs yardim');
	expect(r.stdout.includes('Kullanim'), 'usage text missing');
});

await step('encoder', () => {
	const r = exec(process.execPath, [path.join(REMOTION, 'Uretim.mjs'), 'kodlayici']);
	const out = `${r.stdout}${r.stderr}`;
	if (r.status === 0) {
		encoder = out.match(/kodlayici: (\S+)/)?.[1];
		expect(/^h264_(videotoolbox|nvenc|qsv|amf|vaapi)$/.test(encoder ?? ''), `unexpected encoder: ${out.trim()}`);
		return encoder;
	}
	expect(out.includes('donanim kodlayicisi bulunamadi'), `unexpected failure:\n${out.trim()}`);
	return 'none on this machine (documented error returned)';
});

await step('still', () => {
	remotion(['still', ENTRY, 'PlatformTest', still, '--frame', '45'], 'remotion still');
	const s = probe(still);
	expect(s.width === 1920 && s.height === 1080, `still is ${s.width}x${s.height}`);
	return patchesMatch(still, 0, 0);
});

await step('prores', () => {
	remotion(['render', ENTRY, 'PlatformTest', prores, '--codec', 'prores', '--prores-profile', '4444', '--color-space', 'bt709', '--muted', '--frames', '0-29', '--concurrency', '2'], 'remotion render prores');
	const s = probe(prores);
	expect(s.codec_name === 'prores', `codec ${s.codec_name}`);
	expect(Number(s.nb_read_frames) === 30, `${s.nb_read_frames} frames, expected 30`);
	expect(s.color_space === 'bt709', `colour tag ${s.color_space}`);
	return `${s.profile}, ${s.pix_fmt}, 30 frames`;
});

await step('colour', () => patchesMatch(prores, 15, 3));

await step('h264', async () => {
	if (!encoder) return 'skipped: no hardware encoder';
	const {FFMPEG, h264Encode} = await import('../Remotion/Platform.mjs');
	must(exec(FFMPEG, h264Encode(prores, h264, '8M')), 'final encode');
	const s = probe(h264);
	expect(s.codec_name === 'h264' && s.pix_fmt === 'yuv420p' && s.color_space === 'bt709', `got ${s.codec_name} ${s.pix_fmt} ${s.color_space}`);
	expect(Number(s.nb_read_frames) === 30, `${s.nb_read_frames} frames, expected 30`);
	return `${encoder}; ${patchesMatch(h264, 15, 4)}`;
});

await step('olc', () => {
	const parent = path.join(REPO, 'Videolar', 'Uzun');
	const folder = path.join(parent, 'PlatformTest');
	expect(!fs.existsSync(folder), `${folder} already exists; the test will not touch it`);
	const madeParent = !fs.existsSync(parent); // a fresh checkout has no video folders (media is not in the repo)
	fs.mkdirSync(folder, {recursive: true});
	try {
		const file = fs.existsSync(h264) ? h264 : prores;
		const r = must(exec(process.execPath, [path.join(REMOTION, 'Uretim.mjs'), 'olc', 'PlatformTest', file]), 'Uretim.mjs olc');
		expect(r.stdout.includes('parlaklik'), 'brightness line missing');
		return path.basename(file);
	} finally {
		fs.rmSync(madeParent ? parent : folder, {recursive: true, force: true});
	}
});

fs.rmSync(WORK, {recursive: true, force: true});
for (const r of results) console.log(`${r.ok ? 'ok  ' : 'FAIL'}  ${r.name.padEnd(8)} ${r.s.toFixed(1).padStart(5)} s  ${r.note.split('\n').join('\n                      ')}`);
const failed = results.filter((r) => !r.ok).length;
console.log(failed ? `\n${failed} of ${results.length} checks failed (${process.platform})` : `\nall ${results.length} checks passed (${process.platform})`);
process.exit(failed ? 1 : 0);
