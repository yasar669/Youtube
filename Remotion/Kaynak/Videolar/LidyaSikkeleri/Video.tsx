// Lidya sikkeleri uzun videosu (16:9, 1920x1080, 30 fps). Sahne sureleri ve cumle baslangiclari anlatimdan
// (Araclar/Seslendir.py -> Ses/Zamanlama.json) gelir; sahneler ust uste 12 karelik yumusak gecisle akar.
import React from 'react';
import {AbsoluteFill, Audio, Composition, Img, Sequence, staticFile, Still, useCurrentFrame} from 'remotion';
import {LidyaKapak} from './Kapak';
import {VIDEO} from '../../Ortak/Video/Kimlik';
import {ilerleme} from '../../Ortak/Video/Anim';
import zamanlama from '../../../../Videolar/Uzun/LidyaSikkeleri/Ses/Zamanlama.json';
import {SAHNELER} from './Sahneler';

const FPS = VIDEO.fps;
const GECIS = 12;
const kareYap = (sn: number) => Math.round(sn * FPS);
export const TOPLAM_KARE = kareYap(zamanlama.toplam) + 1;

const Gecis: React.FC<{children: React.ReactNode; ilk: boolean}> = ({children, ilk}) => {
	const kare = useCurrentFrame();
	return <AbsoluteFill style={{opacity: ilk ? 1 : ilerleme(kare, 0, GECIS)}}>{children}</AbsoluteFill>;
};

export const LidyaVideo: React.FC<{sesli?: boolean}> = ({sesli = true}) => (
	<AbsoluteFill>
		<Img src={staticFile('Ortak/KagitDoku.png')} style={{position: 'absolute', width: '100%', height: '100%'}} />
		{zamanlama.sahneler.map((s, i) => {
			const Sahne = SAHNELER[s.id];
			if (!Sahne) return null;
			const bas = kareYap(s.bas);
			const sure = kareYap(s.son) - bas;
			const c = s.cumleler.map((q) => kareYap(q.bas) - bas);
			return (
				<Sequence key={s.id} from={bas} durationInFrames={sure + GECIS} name={s.id}>
					<Gecis ilk={i === 0}>
						<Sahne c={c} sure={sure} />
					</Gecis>
				</Sequence>
			);
		})}
		{sesli ? <Audio src={staticFile('Videolar/LidyaSikkeleri/Anlatim.wav')} /> : null}
	</AbsoluteFill>
);

export const LidyaKompozisyonlari: React.FC = () => (
	<>
		<Still id="LidyaKapak" component={LidyaKapak} width={1280} height={720} />
		<Composition id="LidyaSikkeleri" component={LidyaVideo} durationInFrames={TOPLAM_KARE} fps={FPS} width={VIDEO.genislik} height={VIDEO.yukseklik} defaultProps={{sesli: true}} />
	</>
);
