// Option sheets for the owner (Rule 12): new elements shown side by side on one frame so the owner picks.
//   BubbleOptions: the three bubble looks (A round, B ink, C tag) with all four kinds
//   FaceSheet:     the expressions the engine draws (labels in Turkish: the sheet is for the owner, not for a video)
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ActorPose, Ball, BubbleStyle, HeadMarks, SpeechBubble, createMeadow, resolveSurface, restPose} from '../../Ortak/Countryball/Index';
import {yaziTipleri} from '../../Ortak/Video/Kimlik';

const W = 1920;
const H = 1080;
const Meadow = createMeadow();
const TIME = 0.6;

const Badge: React.FC<{x: number; y: number; text: string}> = ({x, y, text}) => (
	<div style={{position: 'absolute', left: x, top: y, width: 64, height: 64, borderRadius: 32, background: '#18202C', border: '4px solid #FFFFFF', color: '#FFFFFF', fontFamily: yaziTipleri.metin, fontWeight: 700, fontSize: 38, lineHeight: '56px', textAlign: 'center'}}>{text}</div>
);

export const BubbleOptions: React.FC = () => {
	const styles: BubbleStyle[] = ['round', 'ink', 'tag'];
	const rows = [
		{ground: 500, cells: [{flag: 'fransa', kind: 'say', text: 'Is mine.'}, {flag: 'almanya', kind: 'think', text: 'Hmm...'}]},
		{ground: 1010, cells: [{flag: 'almanya', kind: 'shout', text: 'NEIN!'}, {flag: 'isvicre', kind: 'whisper', text: 'Neutral.'}]},
	] as const;
	return (
		<AbsoluteFill>
			<Meadow params={{}} previous={null} blend={1} time={TIME} width={W} height={H} seed="options" />
			{styles.map((style, c) => {
				const left = c * 640;
				return (
					<React.Fragment key={style}>
						{c > 0 ? <div style={{position: 'absolute', left: left - 2, top: 30, width: 4, height: H - 60, background: 'rgba(255,255,255,0.7)'}} /> : null}
						<Badge x={left + 24} y={24} text={'ABC'[c]} />
						{rows.map((row, r) =>
							row.cells.map((cell, i) => {
								const x = left + 160 + i * 320;
								const pose = restPose({id: `${style}${r}${i}`, flag: cell.flag, x, y: row.ground, size: 120}, {gaze: [i === 0 ? 0.5 : -0.5, 0]});
								return (
									<React.Fragment key={`${r}${i}`}>
										<Ball pose={pose} surface={resolveSurface(cell.flag)} time={TIME} />
										<SpeechBubble bubble={{key: `${style}${r}${i}`, kind: cell.kind, text: cell.text, amount: 1, x, headY: row.ground - 120, size: 120, offset: [0, 0]}} look={{style, lean: 0}} width={W} height={H} time={TIME} />
									</React.Fragment>
								);
							}),
						)}
					</React.Fragment>
				);
			})}
		</AbsoluteFill>
	);
};

export const FaceSheet: React.FC = () => {
	const faces: {label: string; flag: string; pose: Partial<ActorPose>}[] = [
		{label: 'Normal', flag: 'fransa', pose: {}},
		{label: 'Öfkeli', flag: 'almanya', pose: {eyes: 'kisik', brow: 'angry', rage: 0.9, steam: 1, mark: {kind: 'anger', amount: 1}}},
		{label: 'Ağlıyor', flag: 'fransa', pose: {eyes: 'kapali', brow: 'sad', tears: 1}},
		{label: 'Sersem', flag: 'almanya', pose: {eyes: 'kapali', stars: 1, tilt: -8}},
		{label: 'Utangaç', flag: 'isvicre', pose: {blush: 1, gaze: [0.4, 0.5], eyes: 'mutlu'}},
		{label: 'Korkmuş', flag: 'isvicre', pose: {eyes: 'iri', brow: 'worried', sweat: 1}},
		{label: 'Mutlu', flag: 'fransa', pose: {eyes: 'mutlu', squash: 0.05}},
		{label: 'Şaşkın', flag: 'almanya', pose: {eyes: 'iri', brow: 'raised', mark: {kind: '!', amount: 1}}},
		{label: 'Kuşkulu', flag: 'fransa', pose: {eyes: 'kisik', gaze: [0.8, 0], mark: {kind: '?', amount: 1}}},
		{label: 'Uykulu', flag: 'isvicre', pose: {eyes: 'kapali', mark: {kind: 'zzz', amount: 1}}},
	];
	const poses = faces.map((f, i) => {
		const col = i % 5;
		const row = Math.floor(i / 5);
		return restPose({id: `face${i}`, flag: f.flag, x: 220 + col * 370, y: row === 0 ? 470 : 960, size: 190}, f.pose);
	});
	return (
		<AbsoluteFill>
			<Meadow params={{}} previous={null} blend={1} time={TIME} width={W} height={H} seed="faces" />
			{poses.map((pose, i) => (
				<React.Fragment key={pose.id}>
					<Ball pose={pose} surface={resolveSurface(faces[i].flag)} time={TIME} />
					<div style={{position: 'absolute', left: pose.x - 150, top: pose.y + 12, width: 300, textAlign: 'center', fontFamily: yaziTipleri.metin, fontWeight: 700, fontSize: 36, color: '#FFFFFF', textShadow: '0 0 4px rgba(0,0,0,0.85), 0 2px 8px rgba(0,0,0,0.6)'}}>{faces[i].label}</div>
				</React.Fragment>
			))}
			<HeadMarks actors={poses} time={TIME} width={W} height={H} seed="faces" />
		</AbsoluteFill>
	);
};
