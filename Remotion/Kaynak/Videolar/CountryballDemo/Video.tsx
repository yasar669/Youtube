// Countryball demo: one-minute test of the shared countryball toolkit (Ortak/Countryball). Long-video format.
// The voice is temporary (channel voice V07, one voice pitched per character) until the owner's own AI voice is ready.
import React from 'react';
import {AbsoluteFill, Composition, Still} from 'remotion';
import {CountryballScene, SinirKartlari, VoiceManifest, createMapStage, createMeadow, prepareScene, sceneFrames} from '../../Ortak/Countryball/Index';
import {LandscapeWatermark} from '../../Ortak/Video/Filigran';
import {VIDEO} from '../../Ortak/Video/Kimlik';
import {Kutu, ekranDonusumu, kutuyaSigdir, lonLatDunya} from '../../Ortak/Video/UyduHarita';
import AvrupaZ7 from '../../../Public/Ortak/Uydu/AvrupaZ7.json';
import Lines from '../../../Public/Videolar/CountryballDemo/Lines.json';
import Sinirlar from '../../../Public/Videolar/CountryballDemo/Sinirlar.json';
import {BubbleOptions, FaceSheet} from './Options';
import {demoScript} from './Script';

const W = VIDEO.genislik;
const H = VIDEO.yukseklik;
const FPS = VIDEO.fps;

// Map view: Alsace near the centre, most of France and Germany, the Channel and North Sea coasts in frame (Rule 25)
const corner = (lon: number, lat: number) => lonLatDunya(lon, lat);
const VIEW: Kutu = [...corner(-3, 53.8), ...corner(17, 44)] as Kutu;
const toScreen = ekranDonusumu(kutuyaSigdir(VIEW, W, H), [W / 2, H / 2]);
// ground point of a ball whose centre sits on lon/lat
const stand = (lon: number, lat: number, size: number) => {
	const [x, y] = toScreen(...lonLatDunya(lon, lat));
	return {x: Math.round(x), y: Math.round(y + size / 2)};
};

const effect = (name: string, n: number) => Array.from({length: n}, (_, i) => `Ortak/Ses/Countryball/${name}${i + 1}.wav`);

export const DEMO = prepareScene({
	script: demoScript({
		fr: stand(1.6, 47.4, 200),
		de: stand(10.6, 50.9, 200),
		ch: stand(8.2, 46.85, 130),
		frFront: stand(5.3, 48.45, 200),
		deFront: stand(9.7, 48.55, 200),
		alsace: stand(7.5, 48.6, 0),
	}),
	width: W,
	height: H,
	seed: 'CountryballDemo',
	voices: Lines as unknown as VoiceManifest,
	stages: {
		map: createMapStage({
			mosaics: [{dosya: 'Ortak/Uydu/AvrupaZ7.jpg', ...AvrupaZ7}],
			borders: Sinirlar as unknown as SinirKartlari,
			card: 'K2026',
			view: VIEW,
			regions: [
				{id: 'france', flag: 'fransa', label: 'FRANCE', labelAt: corner(0.4, 45.2)},
				{id: 'alsace', flag: 'fransa', label: 'ALSACE', labelAt: corner(7.6, 50.0)},
				{id: 'germany', flag: 'almanya', label: 'GERMANY', labelAt: corner(10.4, 53.25)},
				{id: 'switzerland', flag: 'isvicre'},
			],
			look: {parlaklik: 1.3, kontrast: 1.05, doygunluk: 1.25, golgeKaldirma: 'rgb(34, 70, 112)'},
			fill: {kenarRenk: '#FFFFFF', kenarKalinlik: 2.5, golge: {renk: 'rgba(0,0,0,0.35)', bulaniklik: 12, kayma: 6}},
		}),
		meadow: createMeadow(),
	},
	sounds: {boing: effect('Boing', 4), bonk: effect('Bonk', 3), pop: effect('Pop', 3), whoosh: effect('Whoosh', 3), thud: effect('Thud', 3)},
	effectsGain: 0,
	bubbleLook: {style: 'round'},
	tail: 1.2,
});

export const CountryballDemo: React.FC = () => (
	<AbsoluteFill>
		<CountryballScene scene={DEMO} />
		<LandscapeWatermark />
	</AbsoluteFill>
);

export const CountryballDemoKompozisyonlari = () => (
	<>
		<Composition id="CountryballDemo" component={CountryballDemo} durationInFrames={sceneFrames(DEMO, FPS)} fps={FPS} width={W} height={H} />
		<Still id="CountryballDemoBubbles" component={BubbleOptions} width={W} height={H} />
		<Still id="CountryballDemoFaces" component={FaceSheet} width={W} height={H} />
	</>
);
