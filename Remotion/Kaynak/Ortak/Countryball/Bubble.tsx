// Speech bubbles (shared infrastructure, Rule 9). Four kinds carry the delivery of a line:
//   say (rounded box), shout (jagged burst), think (cloud with trailing puffs), whisper (dashed box, smaller text)
// and three looks a video can choose from: 'round' (the channel's existing bubble: white, dark outline, soft shadow),
// 'ink' (hand-drawn double line, hard offset shadow, slight tilt) and 'tag' (dark label with white text).
// Bubbles live in screen space: they keep their size under camera zoom, stay inside the frame and point their tail at
// the speaker. Shapes are built as point lists so every look can be drawn from the same geometry.
import React from 'react';
import {random} from 'remotion';
import {yaziTipleri} from '../Video/Kimlik';
import type {BubbleKind, Vec} from './Motion';

export type BubbleStyle = 'round' | 'ink' | 'tag';
export type BubbleLook = {
	style?: BubbleStyle;
	fontSize?: number;
	maxWidth?: number; // text width before wrapping
	fontFamily?: string;
	fontWeight?: number;
	fill?: string;
	ink?: string;
	text?: string;
	margin?: number; // distance kept from the frame edge
	lean?: number; // 0-1, how far the box slides from the speaker towards the frame centre (default 0.28 of its width)
};

export type ScreenBubble = {key: string; kind: BubbleKind; text: string; amount: number; x: number; headY: number; size: number; offset: Vec};

const INK = '#141414';
const fmt = (v: number) => v.toFixed(1);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

// ---------- text measuring (estimate for Alegreya Sans bold; padding absorbs the error) ----------
const charWidth = (c: string) => {
	if (c === ' ') return 0.22;
	if ('MW'.includes(c)) return 0.84;
	if ('mw'.includes(c)) return 0.76;
	if ('Iijlft!.,:;\'|'.includes(c)) return 0.28;
	if (/[A-Z]/.test(c)) return 0.6;
	if (/[a-z0-9]/.test(c)) return 0.5;
	return 0.36;
};
export const textWidth = (text: string, fontSize: number) => [...text].reduce((s, c) => s + charWidth(c), 0) * fontSize;

export const wrapText = (text: string, fontSize: number, maxWidth: number) => {
	const lines: string[] = [];
	let line = '';
	for (const word of text.split(/\s+/).filter(Boolean)) {
		const next = line ? `${line} ${word}` : word;
		if (line && textWidth(next, fontSize) > maxWidth) {
			lines.push(line);
			line = word;
		} else line = next;
	}
	if (line) lines.push(line);
	return lines;
};

// ---------- geometry ----------
const arc = (out: Vec[], cx: number, cy: number, r: number, a0: number, a1: number, n: number) => {
	for (let i = 0; i <= n; i++) {
		const a = a0 + ((a1 - a0) * i) / n;
		out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
	}
};
const edge = (out: Vec[], a: Vec, b: Vec, step: number) => {
	const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
	for (let i = 1; i < n; i++) out.push([a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]);
};
const quad = (out: Vec[], a: Vec, c: Vec, b: Vec, n: number) => {
	for (let i = 1; i <= n; i++) {
		const k = i / n;
		out.push([(1 - k) ** 2 * a[0] + 2 * (1 - k) * k * c[0] + k * k * b[0], (1 - k) ** 2 * a[1] + 2 * (1 - k) * k * c[1] + k * k * b[1]]);
	}
};

// Rounded box with a tail leaving its bottom edge towards `tip` (clockwise, screen coordinates)
export const boxWithTail = (L: number, T: number, R: number, B: number, rr: number, tip: Vec | null, tailWidth: number, curve: number): Vec[] => {
	const p: Vec[] = [];
	const step = 34;
	const hp = Math.PI / 2;
	arc(p, L + rr, T + rr, rr, Math.PI, Math.PI * 1.5, 6);
	edge(p, [L + rr, T], [R - rr, T], step);
	arc(p, R - rr, T + rr, rr, -hp, 0, 6);
	edge(p, [R, T + rr], [R, B - rr], step);
	arc(p, R - rr, B - rr, rr, 0, hp, 6);
	if (tip && tip[1] > B + 8) {
		const cx = (L + R) / 2;
		const c = clamp(tip[0] * 0.55 + cx * 0.45, L + rr + tailWidth / 2, R - rr - tailWidth / 2);
		const right: Vec = [c + tailWidth / 2, B];
		const left: Vec = [c - tailWidth / 2, B];
		edge(p, [R - rr, B], right, step);
		p.push(right);
		quad(p, right, [c + tailWidth * 0.2 * curve + (tip[0] - c) * 0.25, B + (tip[1] - B) * 0.5], tip, 6);
		quad(p, tip, [c - tailWidth * 0.25 * curve + (tip[0] - c) * 0.55, B + (tip[1] - B) * 0.38], left, 6);
		edge(p, left, [L + rr, B], step);
	} else edge(p, [R - rr, B], [L + rr, B], step);
	arc(p, L + rr, B - rr, rr, hp, Math.PI, 6);
	edge(p, [L, B - rr], [L, T + rr], step);
	return p;
};

// Jagged burst around an ellipse; the spike nearest to `tip` is pulled out to it
export const burstPoints = (cx: number, cy: number, ax: number, ay: number, seed: string, tip: Vec | null, spikes = 16, inner = 0.8): Vec[] => {
	const n = spikes + Math.floor(random(`${seed}:n`) * 4);
	const p: Vec[] = [];
	let nearest = -1;
	let nearestDistance = Infinity;
	for (let i = 0; i < n * 2; i++) {
		const a = ((i + (random(`${seed}:a${i}`) - 0.5) * 0.5) / (n * 2)) * Math.PI * 2 - Math.PI / 2;
		const r = i % 2 === 0 ? 1 + random(`${seed}:r${i}`) * 0.2 : inner + random(`${seed}:r${i}`) * 0.06;
		const q: Vec = [cx + ax * r * Math.cos(a), cy + ay * r * Math.sin(a)];
		if (tip && i % 2 === 0) {
			const d = Math.hypot(q[0] - tip[0], q[1] - tip[1]);
			if (d < nearestDistance) {
				nearestDistance = d;
				nearest = i;
			}
		}
		p.push(q);
	}
	if (tip && nearest >= 0) p[nearest] = tip;
	return p;
};

const polygonPath = (p: Vec[]) => `M${p.map((q) => `${fmt(q[0])},${fmt(q[1])}`).join('L')}Z`;

// Closed Catmull-Rom curve through the points (hand-drawn look)
const smoothPath = (p: Vec[]) => {
	const n = p.length;
	let d = `M${fmt(p[0][0])},${fmt(p[0][1])}`;
	for (let i = 0; i < n; i++) {
		const p0 = p[(i - 1 + n) % n];
		const p1 = p[i];
		const p2 = p[(i + 1) % n];
		const p3 = p[(i + 2) % n];
		d += `C${fmt(p1[0] + (p2[0] - p0[0]) / 6)},${fmt(p1[1] + (p2[1] - p0[1]) / 6)} ${fmt(p2[0] - (p3[0] - p1[0]) / 6)},${fmt(p2[1] - (p3[1] - p1[1]) / 6)} ${fmt(p2[0])},${fmt(p2[1])}`;
	}
	return d + 'Z';
};

const jitter = (p: Vec[], seed: string, amount: number): Vec[] => p.map((q, i) => [q[0] + (random(`${seed}:x${i}`) - 0.5) * 2 * amount, q[1] + (random(`${seed}:y${i}`) - 0.5) * 2 * amount]);

// Cloud outline: bumps along an ellipse
const cloudPath = (cx: number, cy: number, ax: number, ay: number, seed: string, wobble = 0) => {
	const n = 9 + Math.floor(random(`${seed}:n`) * 3);
	const pts: Vec[] = Array.from({length: n}, (_, i) => {
		const a = ((i + (random(`${seed}:a${i}`) - 0.5) * 0.35) / n) * Math.PI * 2;
		return [cx + ax * Math.cos(a) + (random(`${seed}:w${i}`) - 0.5) * wobble, cy + ay * Math.sin(a) + (random(`${seed}:v${i}`) - 0.5) * wobble];
	});
	let d = `M${fmt(pts[0][0])},${fmt(pts[0][1])}`;
	for (let i = 0; i < n; i++) {
		const a = pts[i];
		const b = pts[(i + 1) % n];
		const mx = (a[0] + b[0]) / 2;
		const my = (a[1] + b[1]) / 2;
		const nx = mx - cx;
		const ny = my - cy;
		const len = Math.hypot(nx, ny) || 1;
		const bulge = Math.hypot(b[0] - a[0], b[1] - a[1]) * (0.42 + random(`${seed}:b${i}`) * 0.12);
		d += `Q${fmt(mx + (nx / len) * bulge)},${fmt(my + (ny / len) * bulge)} ${fmt(b[0])},${fmt(b[1])}`;
	}
	return d + 'Z';
};

// ---------- component ----------
export const SpeechBubble: React.FC<{bubble: ScreenBubble; look?: BubbleLook; width: number; height: number; time: number}> = ({bubble, look = {}, width: W, height: H, time}) => {
	const style = look.style ?? 'round';
	const {kind, text, amount, key} = bubble;
	if (amount <= 0.001 || !text) return null;
	const base = look.fontSize ?? 46;
	const fs = kind === 'shout' ? base * 1.12 : kind === 'whisper' ? base * 0.8 : base;
	const lines = wrapText(text, fs, look.maxWidth ?? 640);
	const lineHeight = fs * 1.14;
	const textW = Math.max(...lines.map((l) => textWidth(l, fs)), fs * 1.2);
	const textH = lines.length * lineHeight;
	const padX = fs * 0.62;
	const padY = fs * 0.42;
	const boxW = textW + padX * 2;
	const boxH = textH + padY * 2;
	// the outer shape is larger than the text box for bursts and clouds
	const grow: Record<BubbleKind, [number, number]> = {say: [1, 1], whisper: [1, 1], shout: [1.3, 1.62], think: [1.2, 1.5]};
	const [gx, gy] = grow[kind];
	const outerW = boxW * gx;
	const outerH = boxH * gy;
	const margin = look.margin ?? 36;

	// placement: above the speaker, nudged towards the frame centre, kept inside the frame
	const tip: Vec = [bubble.x, bubble.headY - (bubble.size * 0.08 + 10)];
	const side = bubble.x < W / 2 ? 1 : -1;
	const tail = kind === 'think' ? 70 : 52;
	let cx = bubble.x + side * Math.min(outerW * (look.lean ?? 0.28), 120) + bubble.offset[0];
	let bottom = tip[1] - tail + bubble.offset[1];
	if (bottom - outerH < margin) {
		// no room above the head: the bubble moves beside the speaker and the tail points down at the side of the head
		tip[0] = bubble.x + side * bubble.size * 0.42;
		tip[1] = bubble.headY + bubble.size * 0.3;
		cx = bubble.x + side * (bubble.size * 0.55 + outerW / 2 + 14);
		bottom = Math.max(margin + outerH, tip[1] - tail * 0.6);
	}
	cx = clamp(cx, margin + outerW / 2, W - margin - outerW / 2);
	const cy = bottom - outerH / 2;
	const L = cx - boxW / 2;
	const R = cx + boxW / 2;
	const T = cy - boxH / 2;
	const B = cy + boxH / 2;

	const ink = look.ink ?? INK;
	const dark = style === 'tag';
	let fill = look.fill ?? (dark ? (kind === 'shout' ? '#D9232D' : '#18202C') : '#FFFFFF');
	if (dark && kind === 'whisper') fill = 'rgba(24,32,44,0.8)';
	const stroke = dark ? '#FFFFFF' : ink;
	const strokeWidth = style === 'ink' ? fs * 0.14 : style === 'tag' ? fs * 0.065 : fs * 0.11;
	const textColor = look.text ?? (dark ? '#FFFFFF' : kind === 'whisper' ? '#4A4F57' : INK);
	const dash = kind === 'whisper' ? `${fmt(fs * 0.32)} ${fmt(fs * 0.22)}` : undefined;

	// outline geometry
	let outline = '';
	let echo = '';
	const puffs: React.ReactNode[] = [];
	if (kind === 'think') {
		outline = cloudPath(cx, cy, outerW / 2, outerH / 2, key, style === 'ink' ? fs * 0.08 : 0);
		const edgeY = cy + outerH / 2 - fs * 0.1;
		const from: Vec = [cx + (tip[0] - cx) * 0.25, edgeY];
		[0.4, 0.68, 0.9].forEach((k, i) => {
			const r = fs * (0.3 - i * 0.08);
			puffs.push(<circle key={i} cx={from[0] + (tip[0] - from[0]) * k} cy={from[1] + (tip[1] - from[1]) * k} r={r} fill={fill} stroke={stroke} strokeWidth={strokeWidth * 0.85} />);
		});
	} else {
		let points: Vec[];
		if (kind === 'shout') points = burstPoints(cx, cy, outerW / 2, outerH / 2, key, tip[1] > B ? tip : null, 15, 0.8);
		else points = boxWithTail(L, T, R, B, style === 'tag' ? fs * 0.22 : fs * 0.72, tip, fs * 0.85, style === 'tag' ? 0 : 1);
		if (style === 'ink') {
			outline = smoothPath(jitter(points, `${key}:a`, fs * 0.05));
			echo = smoothPath(jitter(points, `${key}:b`, fs * 0.07));
		} else outline = polygonPath(points);
	}

	// pop-in: overshoot then settle, scaled around the tail tip
	const k = clamp(amount, 0, 1);
	const scale = k < 0.7 ? 0.2 + (1.08 - 0.2) * (k / 0.7) : 1.08 - 0.08 * ((k - 0.7) / 0.3);
	const opacity = clamp(k * 3, 0, 1);
	const tilt = style === 'ink' ? (random(`${key}:tilt`) - 0.5) * 4 : kind === 'shout' ? (random(`${key}:tilt`) - 0.5) * 5 : 0;
	const shake = kind === 'shout' ? Math.sin(time * 2 * Math.PI * 14) * fs * 0.03 : 0;
	const shadow = style === 'round' ? 'drop-shadow(0 8px 18px rgba(0,0,0,0.35))' : style === 'ink' ? 'drop-shadow(6px 7px 0 rgba(0,0,0,0.28))' : 'drop-shadow(0 6px 14px rgba(0,0,0,0.35))';

	return (
		<div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: `${fmt(tip[0])}px ${fmt(tip[1])}px`, transform: `scale(${scale.toFixed(4)})`, opacity, pointerEvents: 'none'}}>
			<div style={{position: 'absolute', inset: 0, transformOrigin: `${fmt(cx)}px ${fmt(cy)}px`, transform: `rotate(${tilt.toFixed(2)}deg) translateX(${shake.toFixed(2)}px)`}}>
				<svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', filter: shadow}}>
					{puffs}
					<path d={outline} fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round" strokeDasharray={dash} />
					{echo ? <path d={echo} fill="none" stroke={ink} strokeWidth={fs * 0.045} strokeLinejoin="round" opacity={0.55} /> : null}
				</svg>
				<div
					style={{
						position: 'absolute',
						left: cx - textW / 2 - fs,
						top: cy - textH / 2,
						width: textW + fs * 2,
						fontFamily: look.fontFamily ?? yaziTipleri.metin,
						fontWeight: look.fontWeight ?? 700,
						fontSize: fs,
						color: textColor,
						letterSpacing: kind === 'shout' ? '0.01em' : 0,
						textAlign: 'center',
					}}
				>
					{lines.map((line, i) => (
						<div key={i} style={{height: lineHeight, lineHeight: `${lineHeight}px`, whiteSpace: 'nowrap'}}>
							{line}
						</div>
					))}
				</div>
			</div>
		</div>
	);
};
