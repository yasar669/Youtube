// Countryball motion engine (shared infrastructure, Rule 9): compiles a script (Script.ts) into a pose for every frame.
// Every motion is parameterised (height, speed, direction, amount) and carries small seeded variation, so the same
// action never plays twice identically while renders stay reproducible. Comic timing is built in: anticipation before
// a move, squash and stretch on take-off and landing, overshoot and settle at the end.
import {random} from 'remotion';
import type {GozIfadesi} from '../Video/UlkeTopu';
import {CastEntry, Params, ScriptEvent, parseScript, scriptError} from './Script';

export type Vec = [number, number];
export type Brow = 'none' | 'angry' | 'sad' | 'worried' | 'raised';
export type MarkKind = '!' | '?' | 'zzz' | 'anger' | '...';
export type BubbleKind = 'say' | 'shout' | 'think' | 'whisper';

// One voiced line: audio file (under Public) and its loudness envelope (0-1) sampled at `fps` (Araclar/CountryballVoices.py)
export type LineAudio = {file: string; duration: number; fps: number; envelope: number[]};
export type VoiceManifest = {lines: Record<string, LineAudio>};

// drift: the routine camera life the engine adds on its own (a slow seeded breathing zoom and sway), so a frame never
// stands still while characters talk; zoom is the extra zoom at its peak, pan in screen pixels, period in seconds
export type CameraDrift = {zoom: number; pan: number; period: number};
export type EngineOptions = {width: number; height: number; seed?: string; voices?: VoiceManifest; tail?: number; drift?: CameraDrift | null};

export type ActorPose = {
	id: string;
	flag: string;
	visible: boolean;
	opacity: number;
	x: number;
	y: number; // bottom of the ball, including jumps
	groundY: number; // where the shadow lies
	size: number;
	tilt: number; // degrees, around the ground contact point
	spin: number; // degrees, around the centre (rolling)
	squash: number; // + wide, - tall
	eyes: GozIfadesi;
	gaze: Vec;
	blink: number;
	sweat: number;
	brow: Brow;
	tears: number;
	blush: number;
	rage: number;
	mark: {kind: MarkKind; amount: number} | null;
	stars: number;
	steam: number;
	cast: CastEntry;
};
export type BubblePose = {key: string; actor: string; kind: BubbleKind; text: string; amount: number; x: number; headY: number; size: number; offset: Vec};
export type CameraPose = {x: number; y: number; zoom: number};
export type ImpactPose = {key: string; x: number; y: number; amount: number; size: number};
// previous/blend: a same-name stage cue changes parameters in place (no cross-fade); blend runs 0-1 over its duration
export type StageLayer = {name: string; params: Params; previous: Params | null; blend: number; opacity: number};
// variant: 0-1 seeded pick among the recorded variants of an effect, so repeated effects do not sound identical
export type SoundCue = {time: number; name: string; file?: string; volume: number; rate: number; variant: number};
export type ScenePose = {actors: ActorPose[]; bubbles: BubblePose[]; camera: CameraPose; impacts: ImpactPose[]; stages: StageLayer[]};
export type CompiledScene = {duration: number; cast: CastEntry[]; events: ScriptEvent[]; sounds: SoundCue[]; poseAt: (t: number) => ScenePose};

// ---------- helpers ----------
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerpVec = (a: Vec, b: Vec, k: number): Vec => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const smooth = (k: number) => k * k * (3 - 2 * k);
const easeInOut = (k: number) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);
const easeOut = (k: number) => 1 - (1 - k) ** 3;
const easeIn = (k: number) => k * k;
const backOut = (k: number, s = 1.4) => 1 + (s + 1) * (k - 1) ** 3 + s * (k - 1) ** 2;
const envelope = (t: number, t0: number, t1: number, fadeIn = 0.15, fadeOut = 0.2) =>
	t < t0 || t > t1 ? 0 : clamp01(Math.min((t - t0) / fadeIn, (t1 - t) / fadeOut));
const vary = (seed: string, base: number, amount = 0.12) => base * (1 + (random(seed) * 2 - 1) * amount);
const num = (value: string | undefined, fallback: number) => (value === undefined || value === '' ? fallback : Number(value));
const parseVec = (value: string | undefined): Vec | null => {
	if (!value || !value.includes(',')) return null;
	const [a, b] = value.split(',').map(Number);
	return Number.isFinite(a) && Number.isFinite(b) ? [a, b] : null;
};

const EYES: Record<string, GozIfadesi> = {normal: 'normal', squint: 'kisik', wide: 'iri', happy: 'mutlu', closed: 'kapali'};

type MoveStyle = 'roll' | 'hop' | 'slide' | 'drop' | 'pop' | 'unpop' | 'flee' | 'charge' | 'knock' | 'place';
const STYLE_DURATION: Record<string, number> = {roll: 1.0, hop: 1.1, slide: 0.75, drop: 0.7, pop: 0.35, flee: 1.0};
const DEFAULT_DURATION: Record<string, number> = {
	move: 1.0, flee: 1.1, shake: 1.0, bump: 1.1, fall: 2.2, celebrate: 1.8, cry: 2.4, angry: 2.0, sweat: 1.6,
	blush: 1.6, dizzy: 1.8, mark: 1.2, spin: 0.6, size: 0.5, show: 0.25, hide: 0.25, place: 0, look: 0, face: 0, brow: 0,
};
const VOICED: Record<string, number> = {say: 1, shout: 1.7, whisper: 0.5};
const BUBBLE_HOLD = 0.4;

export const estimateSpeech = (text: string) => 0.35 + text.trim().split(/\s+/).length * 0.32;
// a bubble stays at least this long so it can be read, even when the voiced line is shorter
export const readingTime = (text: string) => 0.9 + text.trim().split(/\s+/).length * 0.24;

// ---------- tracks ----------
type Segment = {t0: number; t1: number; from: Vec; to: Vec; style: MoveStyle; seed: string; hops: number; height: number; cutAt?: number; cutPos?: Vec};
type Effect = {kind: string; t0: number; t1: number; seed: string; params: Params; args: string[]};
type Change<T> = {t: number; value: T; dur: number};
type Speech = {t0: number; t1: number; kind: BubbleKind; text: string; audio?: LineAudio; key: string; offset: Vec};
type Track = {
	cast: CastEntry;
	segments: Segment[];
	effects: Effect[];
	eyes: Change<GozIfadesi>[];
	brows: Change<Brow>[];
	looks: Change<string>[];
	visibility: Change<boolean>[];
	sizes: Change<number>[];
	speeches: Speech[];
	blinks: number[];
	breath: {period: number; phase: number};
};

const lastChange = <T>(list: Change<T>[], t: number) => {
	let found: Change<T> | null = null;
	let previous: Change<T> | null = null;
	for (const c of list) {
		if (c.t > t) break;
		previous = found;
		found = c;
	}
	return {found, previous};
};

const segmentProgress = (s: Segment, k: number) => {
	switch (s.style) {
		case 'roll':
			return easeInOut(k);
		case 'slide':
			return k < 0.2 ? 0 : backOut((k - 0.2) / 0.8, 1.1);
		case 'hop':
		case 'flee': {
			const i = Math.min(s.hops - 1, Math.floor(k * s.hops));
			return (i + smooth(k * s.hops - i)) / s.hops;
		}
		case 'drop':
			return k < 0.72 ? easeIn(k / 0.72) : 1;
		case 'charge':
			return easeIn(k);
		case 'knock':
			return easeOut(k);
		case 'unpop':
			return 0;
		default:
			return 1;
	}
};

const basePosition = (track: Track, t: number): Vec => {
	let p: Vec = [track.cast.x, track.cast.y];
	for (const s of track.segments) {
		if (t < s.t0) break;
		const end = s.cutAt ?? s.t1;
		if (t >= end) {
			p = s.cutAt !== undefined && s.cutPos ? s.cutPos : s.to;
			continue;
		}
		return lerpVec(s.from, s.to, segmentProgress(s, (t - s.t0) / Math.max(1e-6, s.t1 - s.t0)));
	}
	return p;
};

const activeSegment = (track: Track, t: number) => track.segments.find((s) => t >= s.t0 && t < (s.cutAt ?? s.t1) && s.t1 > s.t0) ?? null;

const sizeAt = (track: Track, t: number) => {
	const {found, previous} = lastChange(track.sizes, t);
	if (!found) return track.cast.size;
	const before = previous ? previous.value : track.cast.size;
	return lerp(before, found.value, found.dur > 0 ? easeInOut(clamp01((t - found.t) / found.dur)) : 1);
};

const opacityAt = (track: Track, t: number, initial: boolean) => {
	const {found, previous} = lastChange(track.visibility, t);
	if (!found) return initial ? 1 : 0;
	const before = previous ? (previous.value ? 1 : 0) : initial ? 1 : 0;
	return lerp(before, found.value ? 1 : 0, found.dur > 0 ? clamp01((t - found.t) / found.dur) : 1);
};

// ---------- compile ----------
export const compileScene = (source: string, options: EngineOptions): CompiledScene => {
	const {width: W, height: H, voices} = options;
	const prefix = options.seed ?? 'countryball';
	// voiced lines are keyed "<actor>|<text>" (the same words can be said by two actors), plain text as a fallback
	const voiceFor = (actor: string, text: string | undefined) => (text ? voices?.lines[`${actor}|${text}`] ?? voices?.lines[text] : undefined);

	const durationOf = (e: Omit<ScriptEvent, 'duration'>) => {
		if (e.params.dur !== undefined) return Number(e.params.dur);
		if (e.target === 'camera') return e.action === 'shake' ? 0.5 : 0.8;
		if (e.target === 'stage') return 0.8;
		if (e.target === 'sfx') return 0;
		if (e.action in VOICED) {
			if (!e.text) throw scriptError(e.line, `${e.action} needs a quoted text`);
			return Math.max((voiceFor(e.target, e.text)?.duration ?? estimateSpeech(e.text)) + BUBBLE_HOLD, readingTime(e.text));
		}
		if (e.action === 'think') return estimateSpeech(e.text ?? '') + 0.8;
		if (e.action === 'hop') return num(e.params.n, 2) * 0.42;
		if (e.action === 'enter' || e.action === 'exit') return STYLE_DURATION[e.params.style ?? 'slide'] ?? 0.9;
		const d = DEFAULT_DURATION[e.action];
		if (d === undefined) throw scriptError(e.line, `unknown action "${e.action}"`);
		return d;
	};

	const parsed = parseScript(source, durationOf);
	const tracks = new Map<string, Track>();
	for (const cast of parsed.cast) {
		const seed = `${prefix}:${cast.id}`;
		const blinks: number[] = [];
		for (let t = 0.6 + random(`${seed}:blink0`) * 1.8, i = 0; t < 3600 && i < 2000; i++) {
			blinks.push(t);
			t += vary(`${seed}:blink${i}`, 3.4, 0.4);
		}
		tracks.set(cast.id, {
			cast,
			segments: [],
			effects: [],
			eyes: [],
			brows: [],
			looks: [],
			visibility: [],
			sizes: [],
			speeches: [],
			blinks,
			breath: {period: vary(`${seed}:breath`, 2.8, 0.18), phase: random(`${seed}:phase`) * Math.PI * 2},
		});
	}
	// an actor whose first event is an entrance (enter or show) starts off screen
	const initiallyVisible = new Map<string, boolean>();
	for (const cast of parsed.cast) {
		const first = parsed.events.find((e) => e.target === cast.id);
		initiallyVisible.set(cast.id, !cast.hidden && !(first && (first.action === 'enter' || first.action === 'show')));
	}

	const sounds: SoundCue[] = [];
	const cue = (time: number, name: string, seed: string, volume = -12, params?: Params) => {
		if (params?.sfx === 'off') return;
		sounds.push({time, name, volume, rate: 1, variant: random(`${seed}:variant`)});
	};

	const addSegment = (track: Track, segment: Segment) => {
		for (const s of track.segments) {
			if (s.t0 < segment.t0 && (s.cutAt ?? s.t1) > segment.t0) {
				s.cutPos = basePosition(track, segment.t0);
				s.cutAt = segment.t0;
			}
		}
		track.segments.push(segment);
		track.segments.sort((a, b) => a.t0 - b.t0);
	};

	const offscreen = (side: string, from: Vec, D: number): Vec => {
		switch (side) {
			case 'left':
				return [-D * 0.7, from[1]];
			case 'right':
				return [W + D * 0.7, from[1]];
			case 'top':
				return [from[0], -D * 0.15];
			case 'bottom':
				return [from[0], H + D * 1.1];
			default:
				throw new Error(`unknown side "${side}" (left, right, top, bottom)`);
		}
	};

	const cameraKeys: {t0: number; t1: number; from: CameraPose; to: CameraPose}[] = [];
	const cameraShakes: {t0: number; t1: number; amount: number}[] = [];
	const impacts: {t: number; x: number; y: number; size: number; key: string}[] = [];
	const stageCues: {t: number; name: string; params: Params; dur: number}[] = [];
	const homeCamera: CameraPose = {x: W / 2, y: H / 2, zoom: 1};
	const drift = options.drift === null ? null : options.drift ?? {zoom: 0.045, pan: 16, period: 12};
	const driftPhase = random(`${prefix}:drift`) * Math.PI * 2;
	const clampCamera = (c: CameraPose): CameraPose => {
		const zoom = Math.max(1, c.zoom);
		const hw = W / (2 * zoom);
		const hh = H / (2 * zoom);
		return {zoom, x: Math.max(hw, Math.min(W - hw, c.x)), y: Math.max(hh, Math.min(H - hh, c.y))};
	};
	const cameraAt = (t: number): CameraPose => {
		let c = homeCamera;
		for (const k of cameraKeys) {
			if (t < k.t0) break;
			if (t >= k.t1) {
				c = k.to;
				continue;
			}
			const e = easeInOut(clamp01((t - k.t0) / Math.max(1e-6, k.t1 - k.t0)));
			return {x: lerp(k.from.x, k.to.x, e), y: lerp(k.from.y, k.to.y, e), zoom: lerp(k.from.zoom, k.to.zoom, e)};
		}
		return c;
	};
	const actorCentre = (id: string, t: number, line: number): Vec => {
		const track = tracks.get(id);
		if (!track) throw scriptError(line, `unknown actor "${id}"`);
		const [x, y] = basePosition(track, t);
		return [x, y - sizeAt(track, t) / 2];
	};

	for (const e of parsed.events) {
		const t0 = e.time;
		const t1 = e.time + e.duration;
		const seed = `${prefix}:${e.target}:${e.index}`;

		if (e.target === 'camera') {
			const from = cameraAt(t0);
			if (e.action === 'shake') {
				cameraShakes.push({t0, t1, amount: num(e.args[0] ?? e.params.amt, 1)});
				continue;
			}
			let to: CameraPose = {...from};
			if (e.action === 'reset') to = homeCamera;
			else if (e.action === 'zoom' || e.action === 'pan') {
				const zoom = e.action === 'zoom' ? num(e.args[0] ?? e.params.z, 1.3) : from.zoom;
				const at = parseVec(e.params.at ?? e.params.to);
				const on = e.params.on?.split(',').filter(Boolean);
				let centre: Vec = [from.x, from.y];
				if (at) centre = at;
				else if (on?.length) {
					const points = on.map((id) => actorCentre(id, t1, e.line));
					centre = [points.reduce((s, p) => s + p[0], 0) / points.length, points.reduce((s, p) => s + p[1], 0) / points.length];
				}
				to = {x: centre[0], y: centre[1], zoom};
			} else throw scriptError(e.line, `unknown camera action "${e.action}" (zoom, pan, reset, shake)`);
			cameraKeys.push({t0, t1, from, to: clampCamera(to)});
			continue;
		}
		if (e.target === 'stage') {
			stageCues.push({t: t0, name: e.args[0], params: e.params, dur: e.duration});
			continue;
		}
		if (e.target === 'sfx') {
			if (!e.args[0]) throw scriptError(e.line, 'sfx needs a name');
			sounds.push({time: t0, name: e.args[0], volume: num(e.params.vol, -8), rate: num(e.params.rate, 1), variant: random(`${seed}:variant`)});
			continue;
		}

		const track = tracks.get(e.target)!;
		const D = sizeAt(track, t0);
		const here = basePosition(track, t0);
		const effect = (kind = e.action, from = t0, to = t1, params = e.params, args = e.args) =>
			track.effects.push({kind, t0: from, t1: to, seed, params, args});
		switch (e.action) {
			case 'enter': {
				const style = (e.params.style ?? 'slide') as MoveStyle;
				const target = parseVec(e.params.to) ?? [num(e.params.x, track.cast.x), num(e.params.y, track.cast.y)];
				const side = style === 'drop' ? 'top' : e.params.from ?? 'left';
				const start = style === 'pop' ? target : offscreen(side, target, D);
				const hops = Math.max(1, Math.round(Math.abs(target[0] - start[0]) / (D * 1.15)));
				addSegment(track, {t0, t1, from: start, to: target, style, seed, hops, height: num(e.params.h, 0.45)});
				track.visibility.push({t: t0, value: true, dur: 0});
				if (style === 'pop') cue(t0, 'pop', seed, -10, e.params);
				else if (style === 'drop') {
					cue(t0 + e.duration * 0.72, 'thud', seed, -6, e.params);
					cue(t0 + e.duration * 0.74, 'boing', `${seed}:b`, -16, e.params);
				} else if (style === 'hop') for (let i = 0; i < hops; i++) cue(t0 + (e.duration * i) / hops, 'boing', `${seed}:${i}`, -14, e.params);
				else cue(t0, 'whoosh', seed, -12, e.params);
				break;
			}
			case 'exit':
			case 'flee': {
				const style = (e.action === 'flee' ? 'flee' : e.params.style ?? 'slide') as MoveStyle;
				const side = e.args[0] ?? e.params.to ?? 'right';
				const end = style === 'pop' ? here : offscreen(side, here, D);
				const hops = Math.max(1, Math.round(Math.abs(end[0] - here[0]) / (D * (style === 'flee' ? 0.8 : 1.15))));
				addSegment(track, {t0, t1, from: here, to: end, style: style === 'pop' ? 'unpop' : style, seed, hops, height: num(e.params.h, style === 'flee' ? 0.22 : 0.45)});
				track.visibility.push({t: t1, value: false, dur: 0});
				if (style === 'flee') {
					effect('flee');
				}
				cue(t0, style === 'pop' ? 'pop' : 'whoosh', seed, -11, e.params);
				break;
			}
			case 'move': {
				const style = (e.params.style ?? 'hop') as MoveStyle;
				let target = parseVec(e.params.to);
				if (!target && e.params.to) {
					const other = tracks.get(e.params.to);
					if (!other) throw scriptError(e.line, `move to=${e.params.to}: not a point (x,y) or an actor`);
					const [ox, oy] = basePosition(other, t1);
					const dir = Math.sign(ox - here[0]) || 1;
					target = [ox - dir * (D + sizeAt(other, t1)) * 0.55 * num(e.params.gap, 1), oy];
				}
				if (!target) throw scriptError(e.line, 'move needs to=x,y or to=<actor>');
				const hops = Math.max(1, Math.round(Math.abs(target[0] - here[0]) / (D * 1.15)));
				addSegment(track, {t0, t1, from: here, to: target, style, seed, hops, height: num(e.params.h, 0.4)});
				if (style === 'hop') for (let i = 0; i < hops; i++) cue(t0 + (e.duration * i) / hops, 'boing', `${seed}:${i}`, -15, e.params);
				else cue(t0, 'whoosh', seed, -13, e.params);
				break;
			}
			case 'place': {
				const target = parseVec(e.params.at) ?? [num(e.params.x, here[0]), num(e.params.y, here[1])];
				addSegment(track, {t0, t1: t0, from: target, to: target, style: 'place', seed, hops: 1, height: 0});
				if (e.args.includes('show')) track.visibility.push({t: t0, value: true, dur: 0});
				break;
			}
			case 'bump': {
				const otherId = e.args[0];
				const other = otherId ? tracks.get(otherId) : undefined;
				if (!other) throw scriptError(e.line, 'bump needs another actor: bump <actor>');
				const there = basePosition(other, t0);
				const OD = sizeAt(other, t0);
				const dir = Math.sign(there[0] - here[0]) || 1;
				const ti = t0 + e.duration * 0.35;
				const contact: Vec = [there[0] - dir * (D + OD) * 0.46, here[1]];
				addSegment(track, {t0, t1: ti, from: here, to: contact, style: 'charge', seed, hops: 1, height: 0});
				const back = e.duration * 0.45;
				addSegment(track, {t0: ti, t1: ti + back, from: contact, to: [contact[0] - dir * D * vary(`${seed}:ka`, 0.6), contact[1]], style: 'knock', seed: `${seed}:a`, hops: 1, height: 0.25});
				addSegment(other, {t0: ti, t1: ti + back, from: there, to: [there[0] + dir * OD * vary(`${seed}:kb`, 0.5), there[1]], style: 'knock', seed: `${seed}:b`, hops: 1, height: 0.2});
				track.effects.push({kind: 'impact', t0: ti, t1: ti + 0.5, seed, params: {}, args: []});
				other.effects.push({kind: 'impact', t0: ti, t1: ti + 0.5, seed: `${seed}:o`, params: {}, args: []});
				impacts.push({t: ti, x: contact[0] + dir * D * 0.5, y: here[1] - D * 0.55, size: (D + OD) / 2, key: seed});
				cue(t0, 'whoosh', seed, -14, e.params);
				cue(ti, 'bonk', seed, -4, e.params);
				break;
			}
			case 'hop':
				effect();
				for (let i = 0; i < num(e.params.n, 2); i++) cue(t0 + i * 0.42, 'boing', `${seed}:${i}`, -14, e.params);
				break;
			case 'celebrate': {
				effect();
				const n = Math.max(2, Math.round(e.duration / 0.42));
				for (let i = 0; i < n; i++) cue(t0 + (e.duration * i) / n, 'boing', `${seed}:${i}`, -16, e.params);
				break;
			}
			case 'fall':
				effect();
				cue(t0 + 0.3, 'thud', seed, -6, e.params);
				break;
			case 'mark':
				// a new mark replaces the one still showing (one mark above a head at a time)
				for (const f of track.effects) if (f.kind === 'mark' && f.t1 > t0) f.t1 = t0;
				effect();
				break;
			case 'shake':
			case 'cry':
			case 'angry':
			case 'sweat':
			case 'blush':
			case 'dizzy':
			case 'spin':
				effect();
				break;
			case 'look':
				track.looks.push({t: t0, value: e.args[0] ?? e.params.at ?? 'front', dur: 0.18});
				break;
			case 'face':
				if (!EYES[e.args[0]]) throw scriptError(e.line, `face: unknown expression "${e.args[0]}" (${Object.keys(EYES).join(', ')})`);
				track.eyes.push({t: t0, value: EYES[e.args[0]], dur: 0});
				break;
			case 'brow':
				track.brows.push({t: t0, value: (e.args[0] ?? 'none') as Brow, dur: 0});
				break;
			case 'show':
			case 'hide':
				track.visibility.push({t: t0, value: e.action === 'show', dur: e.duration});
				break;
			case 'size':
				track.sizes.push({t: t0, value: num(e.args[0], D), dur: e.duration});
				break;
			case 'say':
			case 'shout':
			case 'whisper':
			case 'think': {
				const audio = e.action === 'think' ? undefined : voiceFor(e.target, e.text);
				track.speeches.push({t0, t1: t1 - BUBBLE_HOLD * 0.5, kind: e.action as BubbleKind, text: e.text ?? '', audio, key: seed, offset: [num(e.params.bx, 0), num(e.params.by, 0)]});
				if (audio) sounds.push({time: t0, name: 'voice', file: audio.file, volume: e.action === 'whisper' ? -4 : 0, rate: 1, variant: 0});
				break;
			}
			default:
				throw scriptError(e.line, `unknown action "${e.action}"`);
		}
	}
	for (const track of tracks.values()) {
		for (const list of [track.eyes, track.brows, track.looks, track.visibility, track.sizes]) list.sort((a, b) => a.t - b.t);
		track.effects.sort((a, b) => a.t0 - b.t0);
	}
	stageCues.sort((a, b) => a.t - b.t);
	const duration = parsed.events.reduce((m, e) => Math.max(m, e.time + e.duration), 0) + (options.tail ?? 1.0);

	// ---------- per-frame pose ----------
	const gazeFor = (track: Track, value: string, x: number, y: number, D: number, t: number): Vec => {
		const fixed: Record<string, Vec> = {left: [-0.95, 0.05], right: [0.95, 0.05], up: [0, -0.85], down: [0, 0.7], front: [0, 0]};
		if (fixed[value]) return fixed[value];
		const other = tracks.get(value);
		if (!other || other === track) return [0, 0];
		const [ox, oy] = basePosition(other, t);
		const od = sizeAt(other, t);
		return [Math.max(-1, Math.min(1, (ox - x) / (D * 2.2))) * 0.95, Math.max(-0.8, Math.min(0.8, (oy - od / 2 - (y - D / 2)) / (D * 3)))];
	};

	const speechTimeline = [...tracks.values()].flatMap((tr) => tr.speeches.map((s) => ({id: tr.cast.id, t0: s.t0, t1: s.t1}))).sort((a, b) => a.t0 - b.t0);
	const visibleAt = (id: string, t: number) => opacityAt(tracks.get(id)!, t, initiallyVisible.get(id) ?? true) > 0.5;
	const nearestOther = (track: Track, t: number) => {
		const [x] = basePosition(track, t);
		let best: string | null = null;
		let bestDistance = Infinity;
		for (const other of tracks.values()) {
			if (other === track || !visibleAt(other.cast.id, t)) continue;
			const d = Math.abs(basePosition(other, t)[0] - x);
			if (d < bestDistance) {
				bestDistance = d;
				best = other.cast.id;
			}
		}
		return best;
	};

	const actorPose = (track: Track, t: number): ActorPose => {
		const D = sizeAt(track, t);
		const [bx, by] = basePosition(track, t);
		let dx = 0;
		let dy = 0;
		let tilt = 0;
		let spin = 0;
		let squash = 0;
		let scale = 1;
		let groundY = by;
		let eyes: GozIfadesi = lastChange(track.eyes, t).found?.value ?? 'normal';
		let brow: Brow = lastChange(track.brows, t).found?.value ?? 'none';
		let sweat = 0;
		let tears = 0;
		let blush = 0;
		let rage = 0;
		let stars = 0;
		let steam = 0;
		let mark: ActorPose['mark'] = null;

		const seg = activeSegment(track, t);
		if (seg) {
			const k = clamp01((t - seg.t0) / (seg.t1 - seg.t0));
			const dir = Math.sign(seg.to[0] - seg.from[0]) || 1;
			switch (seg.style) {
				case 'slide': {
					if (k < 0.2) {
						const a = Math.sin((Math.PI * k) / 0.2);
						dx -= dir * D * 0.07 * a;
						squash += 0.1 * a;
					} else {
						const m = (k - 0.2) / 0.8;
						tilt += dir * vary(`${seg.seed}:lean`, 9) * Math.sin(Math.PI * m);
					}
					break;
				}
				case 'roll': {
					const turns = Math.max(1, Math.round(Math.abs(seg.to[0] - seg.from[0]) / (Math.PI * D)));
					spin += dir * 360 * turns * easeInOut(k);
					break;
				}
				case 'hop':
				case 'flee': {
					const q = k * seg.hops - Math.min(seg.hops - 1, Math.floor(k * seg.hops));
					const h = D * vary(`${seg.seed}:h`, seg.height, 0.15);
					dy -= 4 * q * (1 - q) * h;
					squash += q < 0.15 ? 0.16 * (1 - q / 0.15) : q > 0.85 ? 0.2 * ((q - 0.85) / 0.15) : -0.1 * Math.sin((Math.PI * (q - 0.15)) / 0.7);
					tilt += dir * (seg.style === 'flee' ? 15 : vary(`${seg.seed}:lean`, 7)) * (seg.style === 'flee' ? 1 : Math.sin(Math.PI * q));
					break;
				}
				case 'drop': {
					groundY = seg.to[1];
					if (k < 0.72) squash -= 0.12 * (k / 0.72);
					else {
						const q = (k - 0.72) / 0.28;
						dy -= 4 * q * (1 - q) * D * 0.2;
						squash += q < 0.3 ? 0.34 * (1 - q / 0.3) : -0.05 * Math.sin((Math.PI * (q - 0.3)) / 0.7);
					}
					break;
				}
				case 'pop':
					scale *= k < 0.65 ? easeOut(k / 0.65) * 1.15 : 1.15 - 0.15 * smooth((k - 0.65) / 0.35);
					break;
				case 'unpop':
					scale *= k < 0.3 ? 1 + 0.12 * (k / 0.3) : 1.12 * (1 - easeIn((k - 0.3) / 0.7));
					break;
				case 'charge':
					tilt += dir * 14 * easeIn(k);
					squash += 0.08 * k;
					break;
				case 'knock':
					dy -= 4 * k * (1 - k) * D * seg.height;
					tilt += dir * 16 * Math.sin(Math.PI * k);
					break;
			}
		} else {
			// when not moving the actor faces the way it last travelled: no tilt
		}

		let eyesFrom = -1;
		const overrideEyes = (value: GozIfadesi, since: number) => {
			if (since >= eyesFrom) {
				eyes = value;
				eyesFrom = since;
			}
		};
		let browFrom = -1;
		const overrideBrow = (value: Brow, since: number) => {
			if (since >= browFrom) {
				brow = value;
				browFrom = since;
			}
		};
		for (const f of track.effects) {
			if (t < f.t0) break;
			if (t > f.t1 + 0.3) continue;
			const d = Math.max(1e-6, f.t1 - f.t0);
			const k = clamp01((t - f.t0) / d);
			const env = envelope(t, f.t0, f.t1);
			const amt = num(f.params.amt ?? f.args[0], 1);
			switch (f.kind) {
				case 'hop':
				case 'celebrate': {
					if (t > f.t1) break;
					const n = f.kind === 'hop' ? num(f.params.n, 2) : Math.max(2, Math.round(d / 0.42));
					const i = Math.min(n - 1, Math.floor(k * n));
					const q = k * n - i;
					const h = D * vary(`${f.seed}:h${i}`, num(f.params.h, f.kind === 'hop' ? 0.45 : 0.38), 0.18);
					dy -= 4 * q * (1 - q) * h;
					squash += q < 0.15 ? 0.16 * (1 - q / 0.15) : q > 0.85 ? 0.2 * ((q - 0.85) / 0.15) : -0.1 * Math.sin((Math.PI * (q - 0.15)) / 0.7);
					if (f.kind === 'celebrate') {
						tilt += (i % 2 === 0 ? 1 : -1) * vary(`${f.seed}:w${i}`, 9) * Math.sin(Math.PI * q);
						overrideEyes('mutlu', f.t0);
					}
					break;
				}
				case 'shake': {
					const fr = vary(`${f.seed}:f`, 16, 0.15);
					dx += Math.sin(2 * Math.PI * fr * (t - f.t0)) * amt * D * 0.035 * env;
					tilt += Math.sin(2 * Math.PI * fr * 0.73 * (t - f.t0) + 1.3) * 2.5 * amt * env;
					break;
				}
				case 'cry':
					if (env > 0) {
						overrideEyes('kapali', f.t0);
						overrideBrow('sad', f.t0);
					}
					tears = Math.max(tears, env);
					squash += 0.03 * Math.sin(2 * Math.PI * vary(`${f.seed}:sob`, 2.3) * (t - f.t0)) * env;
					break;
				case 'angry': {
					const e = envelope(t, f.t0, f.t1, 0.5, 0.35);
					rage = Math.max(rage, e);
					steam = Math.max(steam, t - f.t0 > 0.35 ? e : 0);
					if (e > 0) {
						overrideEyes('kisik', f.t0);
						overrideBrow('angry', f.t0);
						mark = {kind: 'anger', amount: e};
					}
					const fr = vary(`${f.seed}:f`, 13, 0.15);
					dx += Math.sin(2 * Math.PI * fr * (t - f.t0)) * D * 0.015 * e;
					break;
				}
				case 'sweat':
					sweat = Math.max(sweat, env);
					break;
				case 'flee':
					sweat = Math.max(sweat, env);
					if (env > 0) overrideEyes('iri', f.t0);
					break;
				case 'blush':
					blush = Math.max(blush, env);
					break;
				case 'dizzy':
					stars = Math.max(stars, env);
					if (env > 0) overrideEyes('kapali', f.t0);
					tilt += Math.sin(2 * Math.PI * 0.9 * (t - f.t0)) * 7 * env;
					break;
				case 'mark': {
					const pop = k < 0.18 ? backOut(k / 0.18, 2) : k > 0.85 ? 1 - (k - 0.85) / 0.15 : 1;
					if (t <= f.t1) mark = {kind: (f.args[0] ?? '!') as MarkKind, amount: clamp01(pop) * Math.min(1.25, pop)};
					break;
				}
				case 'spin':
					if (t <= f.t1) spin += (f.params.dir === 'left' ? -1 : 1) * 360 * easeInOut(k);
					break;
				case 'fall': {
					if (t > f.t1) break;
					const dir = f.args[0] === 'right' || f.params.dir === 'right' ? 1 : -1;
					const s = t - f.t0;
					const up = 0.45;
					const angle = vary(`${f.seed}:a`, 84, 0.06);
					if (s < 0.3) tilt += dir * angle * easeIn(s / 0.3);
					else if (s < d - up) {
						const q = clamp01((s - 0.3) / 0.25);
						tilt += dir * (angle - 12 * Math.sin(Math.PI * q));
						squash += 0.14 * Math.max(0, 1 - (s - 0.3) / 0.2);
						overrideEyes('kapali', f.t0);
						if (f.params.dizzy !== 'off') stars = Math.max(stars, clamp01((s - 0.4) / 0.3));
					} else {
						const q = clamp01((s - (d - up)) / up);
						tilt += dir * angle * (1 - easeOut(q));
						dy -= 4 * q * (1 - q) * D * 0.3;
					}
					break;
				}
				case 'impact': {
					squash -= 0.24 * (1 - k) ** 2;
					if (k < 0.6) overrideEyes('iri', f.t0);
					break;
				}
			}
		}

		// speech: the speaker bobs with the loudness of its own voice
		for (const s of track.speeches) {
			if (t < s.t0 || t > s.t1) continue;
			const amp = VOICED[s.kind] ?? 0;
			let level = 0;
			if (s.audio) level = s.audio.envelope[Math.floor((t - s.t0) * s.audio.fps)] ?? 0;
			else if (amp > 0 && t < s.t1 - BUBBLE_HOLD) level = 0.5 + 0.5 * Math.sin(2 * Math.PI * 4.2 * (t - s.t0));
			squash += level * 0.1 * amp;
			dy -= level * 0.045 * D * amp;
			tilt += Math.sin(2 * Math.PI * 1.7 * (t - s.t0)) * 3.5 * level * amp;
			if (s.kind === 'shout') dx += Math.sin(2 * Math.PI * 15 * (t - s.t0)) * D * 0.012 * level;
		}

		// idle life: breathing and blinking
		squash += 0.016 * Math.sin((2 * Math.PI * t) / track.breath.period + track.breath.phase);
		let blink = 0;
		for (const b of track.blinks) {
			if (b > t + 0.1) break;
			if (Math.abs(t - b) < 0.07) blink = 1 - Math.abs(t - b) / 0.07;
		}

		// gaze, blended over the change time
		const {found: look, previous: lookBefore} = lastChange(track.looks, t);
		let gaze: Vec = [0, 0];
		if (!look || look.value === 'auto') {
			// routine attention: while someone speaks, the others turn to the speaker and the speaker to the nearest listener
			for (const s of speechTimeline) {
				if (t < s.t0 - 0.1 || t > s.t1 + 0.35) continue;
				const target = s.id !== track.cast.id ? s.id : nearestOther(track, t);
				if (!target || !visibleAt(target, t)) continue;
				const w = smooth(clamp01((t - s.t0 + 0.1) / 0.25)) * (1 - smooth(clamp01((t - s.t1) / 0.35)));
				gaze = lerpVec([0, 0], gazeFor(track, target, bx, by, D, t), w);
				break;
			}
		} else if (look) {
			const now = gazeFor(track, look.value, bx, by, D, t);
			const before = lookBefore ? gazeFor(track, lookBefore.value, bx, by, D, t) : ([0, 0] as Vec);
			gaze = lerpVec(before, now, smooth(clamp01((t - look.t) / look.dur)));
		}

		// rolling and spinning turn around the centre: move the contact point to compensate
		const r = (D * scale) / 2;
		const a = (spin * Math.PI) / 180;
		dx -= r * Math.sin(a);
		dy -= r * (1 - Math.cos(a));

		const opacity = opacityAt(track, t, initiallyVisible.get(track.cast.id) ?? true);
		return {
			id: track.cast.id,
			flag: track.cast.flag,
			visible: opacity > 0.001,
			opacity,
			x: bx + dx,
			y: by + dy,
			groundY,
			size: D * scale,
			tilt,
			spin,
			squash: Math.max(-0.4, Math.min(0.45, squash)),
			eyes,
			gaze,
			blink,
			sweat,
			brow,
			tears,
			blush,
			rage,
			mark,
			stars,
			steam,
			cast: track.cast,
		};
	};

	const poseAt = (t: number): ScenePose => {
		const actors = [...tracks.values()].map((track) => actorPose(track, t));
		const byId = new Map(actors.map((a) => [a.id, a]));
		const bubbles: BubblePose[] = [];
		for (const track of tracks.values()) {
			for (const s of track.speeches) {
				if (t < s.t0 || t > s.t1 + 0.2) continue;
				const amount = Math.min(clamp01((t - s.t0) / 0.22), 1 - clamp01((t - s.t1) / 0.18));
				const a = byId.get(track.cast.id)!;
				if (!a.visible) continue;
				bubbles.push({key: s.key, actor: a.id, kind: s.kind, text: s.text, amount, x: a.x, headY: a.y - a.size, size: a.size, offset: s.offset});
			}
		}
		let camera = cameraAt(t);
		if (drift) {
			const w = (2 * Math.PI * t) / drift.period + driftPhase;
			const zoom = camera.zoom * (1 + drift.zoom * (0.5 - 0.5 * Math.cos(w)));
			camera = clampCamera({zoom, x: camera.x + (Math.sin(w * 0.77) * drift.pan) / zoom, y: camera.y + (Math.sin(w * 0.53 + 1.1) * drift.pan * 0.6) / zoom});
		}
		for (const s of cameraShakes) {
			const env = envelope(t, s.t0, s.t1, 0.05, 0.25);
			if (env <= 0) continue;
			camera = {...camera, x: camera.x + (Math.sin(2 * Math.PI * 13 * t) * 9 * s.amount * env) / camera.zoom, y: camera.y + (Math.sin(2 * Math.PI * 17 * t + 0.7) * 7 * s.amount * env) / camera.zoom};
		}
		const impactPoses: ImpactPose[] = [];
		for (const i of impacts) {
			const k = (t - i.t) / 0.45;
			if (k < 0 || k > 1) continue;
			impactPoses.push({key: i.key, x: i.x, y: i.y, size: i.size, amount: k < 0.2 ? k / 0.2 : 1 - (k - 0.2) / 0.8});
		}
		const stages: StageLayer[] = [{name: parsed.stage.name, params: parsed.stage.params, previous: null, blend: 1, opacity: 1}];
		for (const c of stageCues) {
			if (t < c.t) break;
			const k = c.dur > 0 ? clamp01((t - c.t) / c.dur) : 1;
			const top = stages[stages.length - 1];
			if (top.name === c.name) {
				// same stage: change its parameters in place
				stages[stages.length - 1] = {...top, previous: top.params, params: {...top.params, ...c.params}, blend: k};
				continue;
			}
			if (k >= 1) stages.splice(0, stages.length);
			stages.push({name: c.name, params: c.params, previous: null, blend: 1, opacity: k});
		}
		return {actors, bubbles, camera, impacts: impactPoses, stages};
	};

	return {duration, cast: parsed.cast, events: parsed.events, sounds: sounds.sort((a, b) => a.time - b.time), poseAt};
};

// A still pose for hand-built frames (option sheets, thumbnails): an actor standing at rest
export const restPose = (actor: {id: string; flag: string; x: number; y: number; size: number}, overrides: Partial<ActorPose> = {}): ActorPose => ({
	id: actor.id,
	flag: actor.flag,
	visible: true,
	opacity: 1,
	x: actor.x,
	y: actor.y,
	groundY: actor.y,
	size: actor.size,
	tilt: 0,
	spin: 0,
	squash: 0,
	eyes: 'normal',
	gaze: [0, 0],
	blink: 0,
	sweat: 0,
	brow: 'none',
	tears: 0,
	blush: 0,
	rage: 0,
	mark: null,
	stars: 0,
	steam: 0,
	cast: {...actor, hidden: false, params: {}, line: 0},
	...overrides,
});
