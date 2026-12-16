// Countryball actor (shared infrastructure, Rule 9): draws one ActorPose from Motion.ts on top of the shared UlkeTopu.
// UlkeTopu is used unchanged; this file adds three layers around it:
//   ground: a shadow that stays on the ground and shrinks while the ball is in the air
//   face:   brows, tears, blush and the rising red of anger, in the same transform box as the ball
//   head:   marks (! ? zzz anger ...), dizzy stars, steam and flying tears, upright above the head
// Everything is drawn as shapes (no emoji, no font glyphs except the Z of sleep). Look is adjustable from outside.
import React from 'react';
import {random} from 'remotion';
import {UlkeTopu} from '../Video/UlkeTopu';
import {yaziTipleri} from '../Video/Kimlik';
import type {BallSurface} from './Flags';
import type {ActorPose} from './Motion';

export type BallLook = {
	outline?: {renk?: string; kalinlik?: number; parlama?: number};
	eyeScale?: number;
	ink?: string; // line colour of brows and marks
	tear?: string;
	blush?: string; // "r,g,b"
	rage?: string; // "r,g,b"
	star?: string;
	markColors?: Partial<Record<'!' | '?' | 'zzz' | 'anger' | '...', string>>;
};

const INK = '#141414';
const fmt = (v: number) => v.toFixed(1);

// eye geometry of UlkeTopu (kept in step with UlkeTopu.tsx)
const eyeGeometry = (D: number, gaze: [number, number], eyeScale: number, wide: boolean) => {
	const r = D * 0.104 * eyeScale;
	const gy = D * 0.41 + gaze[1] * D * 0.1;
	const gx = gaze[0] * D * 0.14;
	return {r, gy, left: D * 0.35 + gx, right: D * 0.65 + gx, top: gy - r * (wide ? 1.42 : 1.17)};
};

// Same transform as UlkeTopu: rotation and squash around the bottom centre
const BallBox: React.FC<{pose: ActorPose; tilt: number; children: React.ReactNode}> = ({pose, tilt, children}) => (
	<div style={{position: 'absolute', left: pose.x - pose.size / 2, top: pose.y - pose.size, width: pose.size, height: pose.size, opacity: pose.opacity, pointerEvents: 'none'}}>
		<div style={{position: 'absolute', inset: 0, transformOrigin: '50% 100%', transform: `rotate(${tilt}deg) scale(${1 + pose.squash}, ${1 - pose.squash})`}}>{children}</div>
	</div>
);

const Brows: React.FC<{pose: ActorPose; look: BallLook}> = ({pose, look}) => {
	if (pose.brow === 'none' || pose.eyes === 'mutlu') return null;
	const D = pose.size;
	const e = eyeGeometry(D, pose.gaze, look.eyeScale ?? 1, pose.eyes === 'iri');
	const y = e.top - D * (pose.brow === 'angry' ? 0.03 : 0.022);
	const w = e.r * 1.05;
	const stroke = Math.max(2, D * 0.034);
	// inner end (towards the nose) and outer end heights, in eye radii; + is down
	const shape: Record<string, [number, number, number]> = {
		angry: [0.55, -0.35, 0.1], // inner, outer, bend
		sad: [-0.45, 0.35, -0.08],
		worried: [-0.5, 0.15, -0.25],
		raised: [-0.35, -0.2, -0.35],
	};
	const [inner, outer, bend] = shape[pose.brow] ?? [0, 0, 0];
	const brow = (cx: number, side: -1 | 1) => {
		const xo = cx + side * w;
		const xi = cx - side * w;
		const yo = y + outer * e.r;
		const yi = y + inner * e.r;
		return `M${fmt(xo)},${fmt(yo)} Q${fmt(cx)},${fmt((yo + yi) / 2 + bend * e.r * 2)} ${fmt(xi)},${fmt(yi)}`;
	};
	return (
		<svg width={D} height={D} viewBox={`0 0 ${D} ${D}`} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
			{/* a white rim keeps dark brows readable on dark stripes */}
			<path d={`${brow(e.left, -1)} ${brow(e.right, 1)}`} fill="none" stroke="#FFFFFF" strokeWidth={stroke * 1.9} strokeLinecap="round" opacity={0.9} />
			<path d={`${brow(e.left, -1)} ${brow(e.right, 1)}`} fill="none" stroke={look.ink ?? INK} strokeWidth={stroke} strokeLinecap="round" />
		</svg>
	);
};

// Drawn inside the ball (clipped): anger red rising from the bottom, blush, streaming tears
const FaceTint: React.FC<{pose: ActorPose; look: BallLook; time: number}> = ({pose, look, time}) => {
	const D = pose.size;
	const e = eyeGeometry(D, pose.gaze, look.eyeScale ?? 1, false);
	const parts: React.ReactNode[] = [];
	if (pose.rage > 0) {
		const level = 100 - pose.rage * 82;
		const red = look.rage ?? '232,36,36';
		parts.push(
			<div key="rage" style={{position: 'absolute', inset: 0, background: `linear-gradient(0deg, rgba(${red},0.6) 0%, rgba(${red},0.42) ${Math.max(0, level - 4)}%, rgba(${red},0) ${level + 18}%)`}} />,
		);
	}
	if (pose.blush > 0) {
		const pink = look.blush ?? '255,92,140';
		for (const cx of [e.left - e.r * 0.25, e.right + e.r * 0.25]) {
			parts.push(
				<div
					key={`blush${cx}`}
					style={{position: 'absolute', left: cx - D * 0.12, top: e.gy + D * 0.1, width: D * 0.24, height: D * 0.12, borderRadius: '50%', background: `radial-gradient(ellipse, rgba(${pink},${pose.blush}) 0%, rgba(${pink},${0.75 * pose.blush}) 35%, rgba(${pink},0) 72%)`}}
				/>,
			);
		}
	}
	if (pose.tears > 0) {
		const tear = look.tear ?? '#6CCBFF';
		const w = e.r * 0.82;
		const top = e.gy + e.r * 0.7;
		const length = (D - top) * Math.min(1, pose.tears * 1.4);
		for (const cx of [e.left, e.right]) {
			parts.push(
				<svg key={`tear${cx}`} width={D} height={D} viewBox={`0 0 ${D} ${D}`} style={{position: 'absolute', inset: 0}}>
					<path
						d={`M${fmt(cx - w / 2)},${fmt(top)} C${fmt(cx - w * 0.62)},${fmt(top + length * 0.4)} ${fmt(cx - w * 0.4)},${fmt(top + length * 0.7)} ${fmt(cx - w * 0.6)},${fmt(top + length)} L${fmt(cx + w * 0.6)},${fmt(top + length)} C${fmt(cx + w * 0.4)},${fmt(top + length * 0.7)} ${fmt(cx + w * 0.62)},${fmt(top + length * 0.4)} ${fmt(cx + w / 2)},${fmt(top)} Z`}
						fill={tear}
						stroke="#FFFFFF"
						strokeWidth={Math.max(1.2, D * 0.01)}
					/>
					{/* light streaks running down the stream */}
					{[0, 1, 2].map((i) => {
						const k = (time * 1.6 + i / 3) % 1;
						const y0 = top + k * length;
						return <line key={i} x1={cx - w * 0.12} y1={y0} x2={cx - w * 0.12} y2={Math.min(top + length, y0 + D * 0.06)} stroke="rgba(255,255,255,0.8)" strokeWidth={Math.max(1.2, D * 0.014)} strokeLinecap="round" />;
					})}
				</svg>,
			);
		}
	}
	return <>{parts}</>;
};

// ---------- head layer ----------
const Exclamation: React.FC<{s: number; color: string}> = ({s, color}) => (
	<g>
		<path d={`M${-s * 0.2},${-s} L${s * 0.2},${-s} L${s * 0.1},${-s * 0.3} L${-s * 0.1},${-s * 0.3} Z`} fill={color} stroke="#FFFFFF" strokeWidth={s * 0.08} strokeLinejoin="round" />
		<circle cx={0} cy={-s * 0.1} r={s * 0.12} fill={color} stroke="#FFFFFF" strokeWidth={s * 0.07} />
	</g>
);

const Question: React.FC<{s: number; color: string}> = ({s, color}) => (
	<g>
		<path d={`M${-s * 0.26},${-s * 0.74} C${-s * 0.26},${-s * 1.08} ${s * 0.3},${-s * 1.08} ${s * 0.3},${-s * 0.76} C${s * 0.3},${-s * 0.55} ${0},${-s * 0.54} ${0},${-s * 0.32}`} fill="none" stroke="#FFFFFF" strokeWidth={s * 0.26} strokeLinecap="round" />
		<path d={`M${-s * 0.26},${-s * 0.74} C${-s * 0.26},${-s * 1.08} ${s * 0.3},${-s * 1.08} ${s * 0.3},${-s * 0.76} C${s * 0.3},${-s * 0.55} ${0},${-s * 0.54} ${0},${-s * 0.32}`} fill="none" stroke={color} strokeWidth={s * 0.15} strokeLinecap="round" />
		<circle cx={0} cy={-s * 0.1} r={s * 0.11} fill={color} stroke="#FFFFFF" strokeWidth={s * 0.06} />
	</g>
);

// manga anger vein: four bent strokes around a centre
const AngerVein: React.FC<{s: number; color: string}> = ({s, color}) => {
	const q = (sx: number, sy: number) => `M${sx * s * 0.12},${sy * s * 0.42} Q${sx * s * 0.14},${sy * s * 0.14} ${sx * s * 0.42},${sy * s * 0.12}`;
	const d = [q(1, 1), q(-1, 1), q(1, -1), q(-1, -1)].join(' ');
	return (
		<g transform={`translate(0 ${-s * 0.5})`}>
			<path d={d} fill="none" stroke="#FFFFFF" strokeWidth={s * 0.22} strokeLinecap="round" />
			<path d={d} fill="none" stroke={color} strokeWidth={s * 0.13} strokeLinecap="round" />
		</g>
	);
};

const Star: React.FC<{x: number; y: number; r: number; color: string; rotation: number; opacity: number}> = ({x, y, r, color, rotation, opacity}) => {
	const points = Array.from({length: 10}, (_, i) => {
		const a = ((i * 36 - 90 + rotation) * Math.PI) / 180;
		const rr = i % 2 === 0 ? r : r * 0.45;
		return `${fmt(x + rr * Math.cos(a))},${fmt(y + rr * Math.sin(a))}`;
	}).join(' ');
	return <polygon points={points} fill={color} stroke="#FFFFFF" strokeWidth={r * 0.18} strokeLinejoin="round" opacity={opacity} />;
};

const HeadLayer: React.FC<{pose: ActorPose; look: BallLook; time: number; seed: string}> = ({pose, look, time, seed}) => {
	const D = pose.size;
	const r = D / 2;
	const angle = ((pose.tilt + pose.spin) * Math.PI) / 180;
	// centre of the ball after rotation around the bottom point
	const cx = pose.x + r * Math.sin(angle);
	const cy = pose.y - r * Math.cos(angle) * (1 - pose.squash);
	const top = cy - r * (1 - pose.squash);
	const nodes: React.ReactNode[] = [];
	const colors = {'!': '#E8262E', '?': '#2F7BEA', zzz: '#3D6FE0', anger: '#E8262E', '...': INK, ...look.markColors};
	if (pose.mark && pose.mark.amount > 0.01) {
		const {kind, amount} = pose.mark;
		const s = D * 0.42 * amount;
		const color = colors[kind];
		if (kind === '!') nodes.push(<g key="m" transform={`translate(${fmt(cx + D * 0.28)} ${fmt(top - D * 0.02)}) rotate(12)`}><Exclamation s={s} color={color} /></g>);
		if (kind === '?') nodes.push(<g key="m" transform={`translate(${fmt(cx + D * 0.3)} ${fmt(top)}) rotate(10)`}><Question s={s} color={color} /></g>);
		if (kind === 'anger') nodes.push(<g key="m" transform={`translate(${fmt(cx + D * 0.36)} ${fmt(top + D * 0.12)})`}><AngerVein s={s * 0.8} color={color} /></g>);
		if (kind === '...')
			nodes.push(
				<g key="m">
					{[0, 1, 2].map((i) => (
						<circle key={i} cx={cx - D * 0.16 + i * D * 0.16} cy={top - D * 0.16} r={D * 0.045 * Math.min(1, Math.max(0, amount * 3 - i))} fill={color} stroke="#FFFFFF" strokeWidth={D * 0.015} />
					))}
				</g>,
			);
		if (kind === 'zzz')
			nodes.push(
				<g key="m">
					{[0, 1, 2].map((i) => {
						const k = (time * 0.5 + i / 3) % 1;
						return (
							<text key={i} x={cx + D * (0.25 + k * 0.35)} y={top - D * (0.05 + k * 0.45)} fontFamily={yaziTipleri.baslik} fontWeight={800} fontSize={D * (0.2 + k * 0.16)} fill={color} stroke="#FFFFFF" strokeWidth={D * 0.02} paintOrder="stroke" opacity={amount * Math.min(1, (1 - k) * 2.2)}>
								Z
							</text>
						);
					})}
				</g>,
			);
	}
	if (pose.stars > 0.01) {
		for (let i = 0; i < 4; i++) {
			const a = time * 4.2 + (i * Math.PI) / 2;
			const front = Math.sin(a) > 0;
			nodes.push(
				<Star key={`s${i}`} x={cx + Math.cos(a) * D * 0.42} y={top + D * 0.02 + Math.sin(a) * D * 0.1} r={D * (front ? 0.1 : 0.072) * pose.stars} color={look.star ?? '#FFD23A'} rotation={time * 200 + i * 40} opacity={front ? 1 : 0.75} />,
			);
		}
	}
	if (pose.steam > 0.01) {
		for (const side of [-1, 1]) {
			for (let i = 0; i < 3; i++) {
				const k = (time * 1.3 + i / 3 + (side > 0 ? 0.17 : 0)) % 1;
				const wobble = Math.sin((k + i) * 6) * D * 0.03;
				nodes.push(
					<circle key={`st${side}${i}`} cx={cx + side * (D * 0.42 + k * D * 0.18) + wobble} cy={top + D * 0.12 - k * D * 0.42} r={D * (0.05 + k * 0.08)} fill="#FFFFFF" stroke="rgba(70,78,92,0.8)" strokeWidth={D * 0.014} opacity={pose.steam * Math.min(1, (1 - k) * 2)} />,
				);
			}
		}
	}
	if (pose.tears > 0.35) {
		// drops thrown off both sides of the face
		for (const side of [-1, 1]) {
			for (let i = 0; i < 3; i++) {
				const period = 0.55 + random(`${seed}:tp${side}${i}`) * 0.2;
				const k = ((time + random(`${seed}:to${side}${i}`)) / period) % 1;
				const x = cx + side * (D * 0.3 + k * D * 0.45);
				const y = cy + D * 0.05 - D * 0.35 * 4 * k * (1 - k) + k * k * D * 0.35;
				nodes.push(<ellipse key={`td${side}${i}`} cx={x} cy={y} rx={D * 0.03} ry={D * 0.045} fill={look.tear ?? '#6CCBFF'} stroke="#FFFFFF" strokeWidth={D * 0.008} opacity={(pose.tears - 0.35) * 1.5 * (1 - k)} />);
			}
		}
	}
	if (!nodes.length) return null;
	return <g opacity={pose.opacity}>{nodes}</g>;
};

// ---------- shadow ----------
export const BallShadow: React.FC<{pose: ActorPose}> = ({pose}) => {
	if (!pose.visible) return null;
	const D = pose.size;
	const air = Math.max(0, pose.groundY - pose.y) / D;
	const k = 1 / (1 + air * 1.6);
	const w = D * 0.82 * k * (1 + pose.squash * 0.6);
	// the shadow lies under the centre of the ball, which moves sideways when the ball tips over
	const cx = pose.x + (D / 2) * Math.sin(((pose.tilt + pose.spin) * Math.PI) / 180);
	return (
		<div
			style={{
				position: 'absolute',
				left: cx - w / 2,
				top: pose.groundY - D * 0.09,
				width: w,
				height: D * 0.17 * k,
				borderRadius: '50%',
				opacity: pose.opacity * (0.35 + 0.65 * k),
				background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.22) 55%, rgba(0,0,0,0) 72%)',
			}}
		/>
	);
};

export const Ball: React.FC<{pose: ActorPose; surface: BallSurface; look?: BallLook; time: number}> = ({pose, surface, look = {}, time}) => {
	if (!pose.visible) return null;
	const D = pose.size;
	const tilt = pose.tilt + pose.spin;
	return (
		<>
			<UlkeTopu
				x={pose.x}
				y={pose.y}
				cap={D}
				zemin={surface.base}
				ifade={pose.eyes}
				bakis={pose.gaze}
				kirpma={pose.blink}
				ezilme={pose.squash}
				egim={tilt}
				opaklik={pose.opacity}
				ter={pose.sweat}
				golge={false}
				kontur={look.outline}
				gozOlcegi={look.eyeScale ?? 1}
				icerik={
					<>
						{surface.overlay?.(D)}
						<FaceTint pose={pose} look={look} time={time} />
					</>
				}
			/>
			<BallBox pose={pose} tilt={tilt}>
				<Brows pose={pose} look={look} />
			</BallBox>
		</>
	);
};

// Head marks are drawn in one SVG over all actors so they are never hidden behind a neighbour
export const HeadMarks: React.FC<{actors: ActorPose[]; look?: BallLook; time: number; width: number; height: number; seed: string}> = ({actors, look = {}, time, width, height, seed}) => (
	<svg width={width} height={height} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none'}}>
		{actors.filter((a) => a.visible).map((a) => (
			<HeadLayer key={a.id} pose={a} look={look} time={time} seed={`${seed}:${a.id}`} />
		))}
	</svg>
);
