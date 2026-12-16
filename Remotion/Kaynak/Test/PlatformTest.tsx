// Platform test scene: a short countryball exchange on the meadow stage, the watermark and four colour patches of known
// value. Everything here is drawn in code (no files from Public), so it renders on a fresh checkout on any system.
// Tests/PipelineTests.mjs reads the patches back after encoding to check the BT.709 colour path.
import React from 'react';
import {AbsoluteFill, Composition} from 'remotion';
import {CountryballScene, createMeadow, prepareScene, sceneFrames} from '../Ortak/Countryball/Index';
import {LandscapeWatermark} from '../Ortak/Video/Filigran';
import PATCH_LIST from './Patches.json';

const W = 1920;
const H = 1080;
const FPS = 30;

// Patch centres and colours (Patches.json, shared with the test that reads the pixel at each centre)
const PATCHES = PATCH_LIST as {x: number; y: number; rgb: [number, number, number]}[];

const SCENE = prepareScene({
	script: `
stage meadow
cast fr fransa x=700 y=880 size=230
cast de almanya x=1220 y=880 size=230
0.1 fr enter from=left style=roll
0.3 de enter from=right style=hop
A: >0.1 de say "Testing."
A>0.1 fr hop n=1
`,
	width: W,
	height: H,
	seed: 'PlatformTest',
	stages: {meadow: createMeadow()},
	tail: 0.5,
});

const PlatformTest: React.FC = () => (
	<AbsoluteFill>
		<CountryballScene scene={SCENE} />
		{PATCHES.map(({x, y, rgb}) => (
			<div key={x} style={{position: 'absolute', left: x - 60, top: y - 60, width: 120, height: 120, background: `rgb(${rgb.join(',')})`}} />
		))}
		<LandscapeWatermark />
	</AbsoluteFill>
);

export const PlatformTestRoot: React.FC = () => (
	<Composition id="PlatformTest" component={PlatformTest} durationInFrames={sceneFrames(SCENE, FPS)} fps={FPS} width={W} height={H} />
);
