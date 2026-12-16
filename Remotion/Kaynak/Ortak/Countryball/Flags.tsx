// Ball surfaces (shared infrastructure, Rule 9): turns a flag definition from the shared flag library (Bayraklar.ts)
// into what a countryball wears. Stripes are drawn as layers, pictures fill the whole ball, emblems sit below the eyes.
// A video can pass its own surfaces (for example a period flag) next to the library keys.
import React from 'react';
import {Img, staticFile} from 'remotion';
import {BAYRAKLAR, BayrakTanimi} from '../Video/Bayraklar';
import type {TopZemini} from '../Video/UlkeTopu';

export type BallSurface = {
	base: TopZemini;
	// drawn on top of the base and clipped to the ball; receives the ball diameter in pixels
	overlay?: (size: number) => React.ReactNode;
};

export type SurfaceSource = BallSurface | BayrakTanimi;

const isSurface = (s: SurfaceSource): s is BallSurface => 'base' in s;

const stripes = (colors: string[], vertical: boolean) => (size: number) => (
	<>
		{colors.map((color, i) => {
			// a hairline overlap hides the anti-aliasing seam between stripes
			const a = (size * i) / colors.length;
			const b = (size * (i + 1)) / colors.length + (i < colors.length - 1 ? 0.6 : 0);
			const box = vertical ? {left: a, top: 0, width: b - a, height: size} : {left: 0, top: a, width: size, height: b - a};
			return <div key={i} style={{position: 'absolute', ...box, background: color}} />;
		})}
	</>
);

export const surfaceFromFlag = (flag: BayrakTanimi): BallSurface => {
	const z = flag.zemin;
	let surface: BallSurface;
	if (z.tur === 'yatay' || z.tur === 'dikey') surface = {base: {tur: 'duz', renk: z.renkler[0]}, overlay: stripes(z.renkler, z.tur === 'dikey')};
	else if (z.tur === 'duz') surface = {base: {tur: 'duz', renk: z.renk}};
	// the picture must cover the ball in both directions: height >= size and width (= height * ratio) >= size
	else surface = {base: {tur: 'resim', dosya: z.dosya, oran: z.oran, olcek: Math.max(1, 1 / z.oran), odak: z.odak, renk: z.renk}};
	const emblem = flag.amblem;
	if (!emblem) return surface;
	const under = surface.overlay;
	return {
		...surface,
		overlay: (size) => {
			const h = size * 0.36;
			const w = h * emblem.oran;
			return (
				<>
					{under?.(size)}
					<Img src={staticFile(emblem.dosya)} style={{position: 'absolute', left: size / 2 - w / 2, top: size * 0.62 - h / 2, width: w, height: h, maxWidth: 'none'}} />
				</>
			);
		},
	};
};

// Resolves a script flag name: the video's own surfaces first, then the shared flag library keys (fransa, almanya, ...)
export const resolveSurface = (name: string, custom: Record<string, SurfaceSource> = {}): BallSurface => {
	const own = custom[name];
	if (own) return isSurface(own) ? own : surfaceFromFlag(own);
	const library = (BAYRAKLAR as Record<string, BayrakTanimi>)[name];
	if (!library) throw new Error(`Countryball: unknown flag "${name}" (add it to the video's flags or to Bayraklar.ts)`);
	return surfaceFromFlag(library);
};
