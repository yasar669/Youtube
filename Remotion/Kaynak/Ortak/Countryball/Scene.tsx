// Countryball scene (shared infrastructure, Rule 9): compiles a script once and draws it frame by frame.
//   world layer (moved by the scene camera): stages, shadows, actors sorted by depth, head marks, impact bursts
//   screen layer (fixed size, kept inside the frame): speech bubbles
//   audio: voiced lines and effects as Remotion <Audio> in <Sequence>s, so a render carries the whole mix
// A video passes its script, flags, stages, effect files and looks; nothing here is specific to one video.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Ball, BallLook, BallShadow, HeadMarks} from './Ball';
import {BubbleLook, SpeechBubble, burstPoints} from './Bubble';
import {SurfaceSource, resolveSurface} from './Flags';
import {CameraDrift, CompiledScene, ImpactPose, VoiceManifest, compileScene} from './Motion';
import type {StageComponent} from './Stages';

export type SceneConfig = {
	script: string;
	width: number;
	height: number;
	seed?: string;
	voices?: VoiceManifest;
	flags?: Record<string, SurfaceSource>;
	stages: Record<string, StageComponent>;
	sounds?: Record<string, string[]>; // effect name -> recorded variants (files under Public)
	effectsGain?: number; // dB added to every effect
	ballLook?: BallLook;
	bubbleLook?: BubbleLook;
	tail?: number; // seconds after the last event
	drift?: CameraDrift | null; // routine camera sway; null turns it off
};

export type PreparedScene = {config: SceneConfig; compiled: CompiledScene};

// Compile at module load: the composition needs the duration before the first frame is drawn
export const prepareScene = (config: SceneConfig): PreparedScene => ({
	config,
	compiled: compileScene(config.script, {width: config.width, height: config.height, seed: config.seed, voices: config.voices, tail: config.tail, drift: config.drift}),
});

export const sceneFrames = (scene: PreparedScene, fps: number) => Math.ceil(scene.compiled.duration * fps);

const gain = (dB: number) => Math.min(1, 10 ** (dB / 20));

const ImpactBurst: React.FC<{impact: ImpactPose}> = ({impact}) => {
	const {x, y, size, amount, key} = impact;
	const s = size * (0.35 + amount * 0.25);
	const points = burstPoints(x, y, s, s * 0.85, key, null, 9, 0.5);
	const rays = Array.from({length: 8}, (_, i) => {
		const a = (i / 8) * Math.PI * 2 + 0.3;
		const r0 = s * (1.1 + (1 - amount) * 0.6);
		const r1 = r0 + s * 0.35 * amount;
		return <line key={i} x1={x + Math.cos(a) * r0} y1={y + Math.sin(a) * r0} x2={x + Math.cos(a) * r1} y2={y + Math.sin(a) * r1} stroke="#FFFFFF" strokeWidth={size * 0.035} strokeLinecap="round" />;
	});
	return (
		<g opacity={Math.min(1, amount * 1.6)}>
			<polygon points={points.map((q) => q.join(',')).join(' ')} fill="#FFE04A" stroke="#FFFFFF" strokeWidth={size * 0.03} strokeLinejoin="round" />
			<polygon points={burstPoints(x, y, s * 0.55, s * 0.45, `${key}:in`, null, 7, 0.55).map((q) => q.join(',')).join(' ')} fill="#FFFFFF" />
			{rays}
		</g>
	);
};

export const CountryballScene: React.FC<{scene: PreparedScene}> = ({scene}) => {
	const {config, compiled} = scene;
	const frame = useCurrentFrame();
	const {fps, width: W, height: H} = useVideoConfig();
	const t = frame / fps;
	const pose = compiled.poseAt(t);
	const seed = config.seed ?? 'countryball';
	const surfaces = React.useMemo(() => new Map(compiled.cast.map((c) => [c.id, resolveSurface(c.flag, config.flags)])), [compiled, config.flags]);
	const cam = pose.camera;
	const toScreen = (x: number, y: number): [number, number] => [(x - cam.x) * cam.zoom + W / 2, (y - cam.y) * cam.zoom + H / 2];
	const actors = [...pose.actors].sort((a, b) => a.groundY - b.groundY);

	return (
		<AbsoluteFill style={{overflow: 'hidden', backgroundColor: '#8FD3F5'}}>
			<AbsoluteFill style={{transformOrigin: '0 0', transform: `translate(${W / 2}px, ${H / 2}px) scale(${cam.zoom}) translate(${-cam.x}px, ${-cam.y}px)`}}>
				{pose.stages.map((layer, i) => {
					const Stage = config.stages[layer.name];
					if (!Stage) throw new Error(`Countryball: unknown stage "${layer.name}" (known: ${Object.keys(config.stages).join(', ')})`);
					return (
						<AbsoluteFill key={`${layer.name}-${i}`} style={{opacity: layer.opacity}}>
							<Stage params={layer.params} previous={layer.previous} blend={layer.blend} time={t} width={W} height={H} seed={`${seed}:${layer.name}`} />
						</AbsoluteFill>
					);
				})}
				{actors.map((a) => (
					<BallShadow key={`shadow-${a.id}`} pose={a} />
				))}
				{actors.map((a) => (
					<Ball key={a.id} pose={a} surface={surfaces.get(a.id)!} look={config.ballLook} time={t} />
				))}
				<HeadMarks actors={actors} look={config.ballLook} time={t} width={W} height={H} seed={seed} />
				{pose.impacts.length ? (
					<svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
						{pose.impacts.map((i) => (
							<ImpactBurst key={i.key} impact={i} />
						))}
					</svg>
				) : null}
			</AbsoluteFill>
			{pose.bubbles.map((b) => {
				const [x, headY] = toScreen(b.x, b.headY);
				return <SpeechBubble key={b.key} bubble={{...b, x, headY, size: b.size * cam.zoom}} look={config.bubbleLook} width={W} height={H} time={t} />;
			})}
			{compiled.sounds.map((cue, i) => {
				let file = cue.file;
				if (!file) {
					const variants = config.sounds?.[cue.name];
					if (!variants?.length) return null;
					file = variants[Math.min(variants.length - 1, Math.floor(cue.variant * variants.length))];
				}
				const volume = gain(cue.volume + (cue.file ? 0 : config.effectsGain ?? 0));
				return (
					<Sequence key={`${cue.name}-${i}`} from={Math.round(cue.time * fps)} layout="none">
						<Audio src={staticFile(file)} volume={volume} playbackRate={cue.rate} />
					</Sequence>
				);
			})}
		</AbsoluteFill>
	);
};
