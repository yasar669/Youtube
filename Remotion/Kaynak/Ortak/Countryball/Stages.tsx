// Countryball stages (shared infrastructure, Rule 9). A stage is the world behind the actors, drawn in world pixels
// (the scene camera moves and zooms it together with the actors). Every stage is parameterised so each video can give it
// its own look; the script switches stages with "<time> stage <name> key=value" (cross-fade) and changes parameters of the
// current stage in place with the same line.
//   meadow: bright sky, seeded rolling hills, grass tufts and drifting clouds (Rule 14: bright, no darkening)
//   map:    satellite base with flag-filled regions (Rule 25), built per video with createMapStage
import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {BayrakDolgu, SinirBolgesi, SinirKarti} from '../Video/BayrakDolgu';
import {BAYRAKLAR, BayrakTanimi} from '../Video/Bayraklar';
import {yaziTipleri} from '../Video/Kimlik';
import {Kutu, UyduGorunumu, UyduMozaigi, UyduTaban, ekranDonusumu, kutuyaSigdir} from '../Video/UyduHarita';
import type {Params} from './Script';

export type StageProps = {params: Params; previous: Params | null; blend: number; time: number; width: number; height: number; seed: string};
export type StageComponent = React.FC<StageProps>;

const fmt = (v: number) => v.toFixed(1);
const num = (v: string | undefined, fallback: number) => (v === undefined ? fallback : Number(v));

// ---------- meadow ----------
export type MeadowLook = {
	sky?: [string, string]; // top, horizon
	hills?: string[]; // far to near
	ground?: [string, string]; // top, bottom
	tuft?: string;
	flowers?: string[];
	cloud?: string;
	cloudShade?: string;
	groundY?: number; // top of the walkable ground, px
	clouds?: number;
};

const ridge = (seed: string, width: number, base: number, amplitude: number, waves: number) => {
	const phases = [0, 1, 2].map((i) => random(`${seed}:p${i}`) * Math.PI * 2);
	const scales = [1, 2.3, 4.1].map((f, i) => f * (0.8 + random(`${seed}:f${i}`) * 0.4));
	const points: string[] = [];
	for (let x = -40; x <= width + 40; x += 24) {
		const u = (x / width) * Math.PI * waves;
		const y = base - amplitude * (0.62 * Math.sin(u * scales[0] + phases[0]) + 0.26 * Math.sin(u * scales[1] + phases[1]) + 0.12 * Math.sin(u * scales[2] + phases[2]));
		points.push(`${fmt(x)},${fmt(y)}`);
	}
	return points;
};

// A cloud of overlapping puffs: a soft shade on the underside, light on top (no flat base)
const Cloud: React.FC<{x: number; y: number; s: number; color: string; shade: string; seed: string}> = ({x, y, s, color, shade, seed}) => {
	const n = 5 + Math.floor(random(`${seed}:n`) * 3);
	const puffs = Array.from({length: n}, (_, i) => {
		const u = i / (n - 1) - 0.5;
		const r = s * (0.3 + random(`${seed}:r${i}`) * 0.24) * (1 - Math.abs(u) * 0.55);
		return {cx: u * s * 2.1, cy: -r * 0.45 + random(`${seed}:y${i}`) * s * 0.12, r};
	});
	const under = Array.from({length: n + 1}, (_, i) => ({cx: (i / n - 0.5) * s * 2.0, cy: s * 0.1, r: s * (0.2 + random(`${seed}:u${i}`) * 0.08)}));
	return (
		<g transform={`translate(${fmt(x)} ${fmt(y)})`}>
			{[...puffs, ...under].map((p, i) => (
				<circle key={`s${i}`} cx={p.cx} cy={p.cy + s * 0.06} r={p.r} fill={shade} />
			))}
			{[...puffs, ...under].map((p, i) => (
				<circle key={`c${i}`} cx={p.cx} cy={p.cy} r={p.r * 0.97} fill={color} />
			))}
		</g>
	);
};

export const createMeadow = (look: MeadowLook = {}): StageComponent => {
	const Meadow: StageComponent = ({params, time, width: W, height: H, seed: sceneSeed}) => {
		const seed = params.seed ?? sceneSeed;
		const [skyTop, skyLow] = look.sky ?? ['#46B4F0', '#C9EEFF'];
		const hills = look.hills ?? ['#9CD6A4', '#74C267', '#5AAE4A'];
		const [groundTop, groundLow] = look.ground ?? ['#58B144', '#3F9435'];
		const groundY = num(params.ground, look.groundY ?? H * 0.74);
		const cloudColor = look.cloud ?? '#FFFFFF';
		const cloudShade = look.cloudShade ?? '#D6EAF7';
		const tuft = look.tuft ?? '#2F7D2B';
		const flowers = look.flowers ?? ['#FFFFFF', '#FFE45C', '#FF8FB6'];
		const cloudCount = num(params.clouds, look.clouds ?? 4);
		const drift = num(params.wind, 1);
		const hillLayers = hills.map((color, i) => {
			const base = groundY - (hills.length - i) * H * 0.07;
			const pts = ridge(`${seed}:hill${i}`, W, base, H * (0.05 + i * 0.015), 1.2 + i * 0.5);
			return <polygon key={i} points={`${pts.join(' ')} ${W + 40},${H} -40,${H}`} fill={color} />;
		});
		const tufts: React.ReactNode[] = [];
		const gust = num(params.wind, 1);
		for (let i = 0; i < 70; i++) {
			const x = random(`${seed}:tx${i}`) * W;
			const y = groundY + 14 + random(`${seed}:ty${i}`) ** 1.6 * (H - groundY - 20);
			const s = 12 + ((y - groundY) / (H - groundY)) * 26;
			// the blade tips sway in a wind wave that travels across the field
			const sway = Math.sin(time * 2 * Math.PI * 0.55 - x * 0.006 + random(`${seed}:tp${i}`) * 0.8) * s * 0.28 * gust;
			tufts.push(
				<path key={`t${i}`} d={`M${fmt(x - s * 0.6)},${fmt(y)} L${fmt(x - s * 0.3 + sway * 0.8)},${fmt(y - s)} L${fmt(x)},${fmt(y)} L${fmt(x + s * 0.15 + sway)},${fmt(y - s * 1.25)} L${fmt(x + s * 0.4)},${fmt(y)} L${fmt(x + s * 0.75 + sway * 0.7)},${fmt(y - s * 0.8)} L${fmt(x + s * 0.9)},${fmt(y)} Z`} fill={tuft} opacity={0.55 + random(`${seed}:to${i}`) * 0.3} />,
			);
			if (random(`${seed}:fl${i}`) < 0.35) {
				const fx = x + s * 1.4;
				tufts.push(<circle key={`f${i}`} cx={fx} cy={y - s * 0.25} r={s * 0.16} fill={flowers[Math.floor(random(`${seed}:fc${i}`) * flowers.length)]} />);
			}
		}
		const clouds = Array.from({length: cloudCount}, (_, i) => {
			const speed = (16 + random(`${seed}:cs${i}`) * 18) * drift;
			const span = W + 600;
			const x = ((random(`${seed}:cx${i}`) * span + time * speed) % span) - 300;
			const y = H * (0.08 + random(`${seed}:cy${i}`) * 0.28);
			return <Cloud key={i} x={x} y={y} s={70 + random(`${seed}:cz${i}`) * 70} color={cloudColor} shade={cloudShade} seed={`${seed}:cl${i}`} />;
		});
		return (
			<AbsoluteFill style={{background: `linear-gradient(180deg, ${skyTop} 0%, ${skyLow} ${((groundY / H) * 100 - 8).toFixed(1)}%)`}}>
				<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
					<defs>
						<linearGradient id={`${seed}-ground`} x1="0" y1="0" x2="0" y2="1">
							<stop offset={0} stopColor={groundTop} />
							<stop offset={1} stopColor={groundLow} />
						</linearGradient>
					</defs>
					{clouds}
					{hillLayers}
					<polygon points={`${ridge(`${seed}:ground`, W, groundY, H * 0.012, 2).join(' ')} ${W + 40},${H} -40,${H}`} fill={`url(#${seed}-ground)`} />
					{tufts}
				</svg>
			</AbsoluteFill>
		);
	};
	return Meadow;
};

// ---------- map ----------
export type MapRegion = {id: string; flag: string | BayrakTanimi; label?: string; labelAt?: [number, number]};
export type SinirKartlari = {kartlar: SinirKarti[]}; // Araclar/TarihiSinirlar.py output
export type MapStageConfig = {
	mosaics: UyduMozaigi[];
	borders: SinirKartlari;
	card: string; // card id in the borders file
	regions: MapRegion[];
	view: Kutu; // world-unit box the map shows (lon/lat converted with lonLatDunya)
	look?: UyduGorunumu;
	fill?: React.ComponentProps<typeof BayrakDolgu>['gorunum'];
	labelSize?: number; // px, at least 30 at 1080p (Rule 25)
	pulse?: string; // outline colour of a pulsing region, over a darker rim
	pulseRim?: string;
};

const flagOf = (f: string | BayrakTanimi): BayrakTanimi => {
	if (typeof f !== 'string') return f;
	const flag = (BAYRAKLAR as Record<string, BayrakTanimi>)[f];
	if (!flag) throw new Error(`Countryball map: unknown flag "${f}"`);
	return flag;
};

// Map stage parameters (all optional, set from the script):
//   <region>=<flag>   repaint a region with another flag (a same-name stage line flips it in place)
//   labels=off        hide country names
//   pulse=<region>    draw a white pulsing outline around a region
export const createMapStage = (config: MapStageConfig): StageComponent => {
	const card = config.borders.kartlar.find((k) => k.id === config.card);
	if (!card) throw new Error(`Countryball map: card "${config.card}" not found`);
	const byId = new Map<string, SinirBolgesi>(card.bolgeler.map((b) => [b.id, b]));
	const MapStage: StageComponent = ({params, previous, blend, time, width: W, height: H}) => {
		const camera = kutuyaSigdir(config.view, W, H);
		const toScreen = ekranDonusumu(camera, [W / 2, H / 2]);
		const flagFor = (p: Params | null, r: MapRegion) => flagOf(p?.[r.id] ?? r.flag);
		const fills: React.ReactNode[] = [];
		for (const r of config.regions) {
			const region = byId.get(r.id);
			if (!region) throw new Error(`Countryball map: region "${r.id}" not in card ${config.card}`);
			const now = flagFor(params, r);
			const before = previous ? flagFor(previous, r) : now;
			if (before !== now && blend < 1)
				fills.push(<BayrakDolgu key={`${r.id}-before`} bolge={region} bayrak={before} donustur={toScreen} olcek={camera.olcek} gorunum={config.fill} />);
			fills.push(<BayrakDolgu key={`${r.id}-${now.ad}`} bolge={region} bayrak={now} donustur={toScreen} olcek={camera.olcek} opaklik={before !== now ? blend : 1} beyazlama={before !== now ? (1 - blend) * 0.6 : 0} gorunum={config.fill} />);
		}
		const pulse = params.pulse ? byId.get(params.pulse) : undefined;
		const size = config.labelSize ?? 44;
		return (
			<AbsoluteFill>
				<UyduTaban mozaikler={config.mosaics} kamera={camera} odak={[W / 2, H / 2]} gorunum={config.look} />
				{fills}
				{pulse ? (
					<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
						{[config.pulseRim ?? '#1B1F2A', config.pulse ?? '#FFD23A'].map((color, i) => (
							<path
								key={color}
								d={pulse.p.flatMap((poly) => poly).map((ring) => 'M' + ring.map((q) => toScreen(q[0], q[1]).map(fmt).join(',')).join('L') + 'Z').join('')}
								fill="none"
								stroke={color}
								strokeWidth={(i === 0 ? 9 : 5) + 2.5 * Math.sin(time * 2 * Math.PI * 1.6)}
								strokeLinejoin="round"
								opacity={0.7 + 0.3 * Math.sin(time * 2 * Math.PI * 1.6)}
							/>
						))}
					</svg>
				) : null}
				{params.labels === 'off'
					? null
					: config.regions
							.filter((r) => r.label)
							.map((r) => {
								const region = byId.get(r.id)!;
								const [x, y] = toScreen(...(r.labelAt ?? region.merkez));
								return (
									<div
										key={`label-${r.id}`}
										style={{position: 'absolute', left: x - 300, top: y - size * 0.6, width: 600, textAlign: 'center', fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: size, letterSpacing: '0.08em', color: '#FFFFFF', textShadow: '0 0 3px rgba(0,0,0,0.9), 0 2px 10px rgba(0,0,0,0.7)'}}
									>
										{r.label}
									</div>
								);
							})}
			</AbsoluteFill>
		);
	};
	return MapStage;
};
