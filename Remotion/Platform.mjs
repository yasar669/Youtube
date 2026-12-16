// Platform: everything in the production pipeline that differs between macOS, Windows and Linux (shared, Rule 9).
//   remotion(args)   runs the Remotion CLI through Node itself (node_modules/.bin/remotion is a shell script, and on
//                    Windows a .cmd file that Node will not start without a shell)
//   tempEnv(dir)     points every temp-folder variable of a child process at one folder (TMPDIR on macOS and Linux,
//                    TEMP and TMP on Windows)
//   videoEncoder()   picks this machine's H.264 hardware encoder and proves it with a short test encode (Rule 6)
//   h264Encode(...)  the FFmpeg arguments that turn an intermediate file into the final H.264 video (yuv420p, BT.709)
//   run / capture    start a program and stop with a readable message when it is missing or fails
// Remotion encodes H.264 in hardware only on macOS (VideoToolbox) and on NVIDIA cards. Everywhere else the pipeline renders
// an intermediate ProRes 4444 file and FFmpeg encodes it with the machine's own hardware encoder (Rule 3). Software
// libx264 / libx265 is never used: with no working hardware encoder the pipeline stops and names what it tried.
// FFmpeg and FFprobe come from PATH. Overrides: VIDEO_ENCODER (force one encoder), VAAPI_DEVICE (Linux render node).
import {spawnSync} from 'node:child_process';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const REMOTION = path.dirname(fileURLToPath(import.meta.url));
export const IS_MAC = process.platform === 'darwin';
export const FFMPEG = 'ffmpeg';
export const FFPROBE = 'ffprobe';
export const REMOTION_CLI = path.join(REMOTION, 'node_modules', '@remotion', 'cli', 'remotion-cli.js');

export const fail = (message) => {
	console.error(`HATA: ${message}`);
	process.exit(1);
};

const missing = (program, error) =>
	error.code === 'ENOENT'
		? `${path.basename(program)} bulunamadi; kurulu ve PATH'te olmali`
		: `${path.basename(program)} calistirilamadi: ${error.message}`;

export const tempEnv = (dir) => ({TMPDIR: dir, TEMP: dir, TMP: dir});

// Runs a program with its output on the console; stops the pipeline when it fails
export const run = (program, args, {cwd = REMOTION, env = {}} = {}) => {
	const r = spawnSync(program, args, {cwd, stdio: 'inherit', env: {...process.env, ...env}});
	if (r.error) fail(missing(program, r.error));
	if (r.status !== 0) fail(`${path.basename(program)} ${r.status ?? r.signal} koduyla bitti`);
};

// Runs a program and returns stdout + stderr (FFmpeg writes its reports to stderr)
export const capture = (program, args, {allowFailure = false} = {}) => {
	const r = spawnSync(program, args, {encoding: 'utf8', maxBuffer: 256 * 1024 * 1024});
	if (r.error) fail(missing(program, r.error));
	const out = (r.stdout || '') + (r.stderr || '');
	if (r.status !== 0 && !allowFailure) fail(`${path.basename(program)} basarisiz: ${(r.stderr || '').trim().split('\n').slice(-4).join(' ')}`);
	return allowFailure ? {ok: r.status === 0, out} : out;
};

export const remotion = (args, options) => run(process.execPath, [REMOTION_CLI, ...args], options);

// ---------- H.264 hardware encoder ----------
// Preference order per platform. NVENC first where it exists (fastest, best quality per bit), then Intel, then AMD / VAAPI.
const CANDIDATES = {
	darwin: ['h264_videotoolbox'],
	win32: ['h264_nvenc', 'h264_qsv', 'h264_amf'],
	linux: ['h264_nvenc', 'h264_qsv', 'h264_vaapi'],
};

const scaleRate = (rate, k) => {
	const m = /^([\d.]+)([kKmM]?)$/.exec(String(rate));
	if (!m) fail(`gecersiz bitrate: ${rate} (ornek: 20M)`);
	return `${Math.round(Number(m[1]) * k * 100) / 100}${m[2]}`;
};

// input: arguments before -i; output: codec, rate control and 4:2:0 8-bit pixel format (Rule 6). QSV and VAAPI take NV12,
// the same 4:2:0 8-bit layout, and the encoded stream reads as yuv420p like every other encoder's.
const encoderArgs = (encoder, bitrate) => {
	const peak = ['-maxrate', scaleRate(bitrate, 1.5), '-bufsize', scaleRate(bitrate, 2)];
	switch (encoder) {
		case 'h264_videotoolbox':
			return {input: ['-hwaccel', 'videotoolbox'], output: ['-c:v', encoder, '-b:v', bitrate, '-profile:v', 'high', '-pix_fmt', 'yuv420p']};
		case 'h264_nvenc':
			return {input: ['-hwaccel', 'auto'], output: ['-c:v', encoder, '-preset', 'p6', '-tune', 'hq', '-rc', 'vbr', '-b:v', bitrate, ...peak, '-profile:v', 'high', '-pix_fmt', 'yuv420p']};
		case 'h264_qsv':
			return {input: ['-hwaccel', 'auto'], output: ['-vf', 'format=nv12', '-c:v', encoder, '-preset', 'slower', '-b:v', bitrate, ...peak, '-profile:v', 'high']};
		case 'h264_amf':
			return {input: ['-hwaccel', 'auto'], output: ['-c:v', encoder, '-quality', 'quality', '-rc', 'vbr_peak', '-b:v', bitrate, ...peak, '-profile:v', 'high', '-pix_fmt', 'yuv420p']};
		case 'h264_vaapi':
			return {
				input: ['-vaapi_device', process.env.VAAPI_DEVICE || '/dev/dri/renderD128', '-hwaccel', 'auto'],
				output: ['-vf', 'format=nv12,hwupload', '-c:v', encoder, '-b:v', bitrate, ...peak, '-profile:v', 'high'],
			};
		default:
			fail(`${encoder} bir H.264 donanim kodlayicisi degil (Kural 6)`);
	}
};

// A listed encoder can still fail (no GPU, old driver, missing render node), so each candidate encodes a few frames first
const tryEncoder = (encoder) => {
	const {input, output} = encoderArgs(encoder, '8M');
	const globals = input.filter((_, i) => input[i] !== '-hwaccel' && input[i - 1] !== '-hwaccel'); // -hwaccel only decodes
	const r = capture(FFMPEG, ['-hide_banner', '-v', 'error', ...globals, '-f', 'lavfi', '-i', 'testsrc2=size=1280x720:rate=30:duration=0.2', ...output, '-frames:v', '6', '-f', 'null', '-'], {allowFailure: true});
	return r.ok ? null : r.out.trim().split('\n').slice(-1)[0] || 'deneme kodlamasi basarisiz';
};

// The colour tags match Remotion's --color-space bt709 conversion, so players read the colours as they were drawn
export const h264Encode = (input, output, bitrate) => {
	const args = videoEncoder().args(bitrate);
	const colour = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv'];
	return ['-hide_banner', '-v', 'error', '-y', ...args.input, '-i', input, '-map', '0:v:0', ...args.output, ...colour, '-an', '-movflags', '+faststart', output];
};

let chosen;
export const videoEncoder = () => {
	if (chosen) return chosen;
	const forced = process.env.VIDEO_ENCODER;
	if (forced && /^lib(x26[45]|openh264)/.test(forced)) fail(`VIDEO_ENCODER=${forced}: yazilimsal kodlayici kullanilmaz (Kural 6)`);
	const listed = capture(FFMPEG, ['-hide_banner', '-encoders']);
	const candidates = forced ? [forced] : CANDIDATES[process.platform] ?? [];
	const tried = [];
	for (const encoder of candidates) {
		if (!new RegExp(`\\s${encoder}\\s`).test(listed)) {
			tried.push(`${encoder}: bu FFmpeg surumunde yok`);
			continue;
		}
		const error = tryEncoder(encoder);
		if (!error) {
			chosen = {name: encoder, args: (bitrate) => encoderArgs(encoder, bitrate)};
			return chosen;
		}
		tried.push(`${encoder}: ${error}`);
	}
	fail(
		`calisan bir H.264 donanim kodlayicisi bulunamadi (${process.platform}).\n  ${tried.join('\n  ') || 'bu sistem icin aday yok'}\n` +
			'  Ekran karti surucusunu ve donanim kodlamali bir FFmpeg surumunu kurun (Windows: gyan.dev "full" surumu; Linux: dagitimin\n' +
			'  ffmpeg paketi, NVIDIA icin nvenc, Intel/AMD icin vaapi ya da qsv destekli). Yazilimsal libx264 kullanilmaz (Kural 6).',
	);
};
