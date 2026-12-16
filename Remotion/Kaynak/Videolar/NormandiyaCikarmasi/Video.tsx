// Normandiya Cikarmasi uzun videosu (16:9, 1920x1080, 30 fps). Ses Remotion'a girmez: video sessiz ara format olarak
// alinir, anlatim ve muzik FFmpeg ile birlestirilir (Kural 3, Kural 6).
import React, {useMemo} from 'react';
import {AbsoluteFill, Composition, Still, useCurrentFrame} from 'remotion';
import {yumusak} from '../../Ortak/Video/Anim';
import {FilmGreni} from '../../Ortak/Video/FilmGreni';
import {cekimler} from './Plan';
import {SAAT} from './HaritaPlani';
import {SaatGostergesi} from './Kartlar';
import {NormandiyaKapak, NormandiyaKapakB, NormandiyaKapakC} from './Kapak';
import {FPS, H, TOPLAM_SN, W} from './Veri';
import {R} from './Stil';

export const TOPLAM_KARE = Math.ceil(TOPLAM_SN * FPS);

const k01 = (v: number) => Math.max(0, Math.min(1, v));

export const NormandiyaVideo: React.FC = () => {
	const kare = useCurrentFrame();
	const t = kare / FPS;
	const L = useMemo(() => cekimler(), []);
	const aktif = L.map((c) => {
		const giris = c.giris ?? 0.6;
		const cikis = c.cikis ?? 0.6;
		const o = yumusak(k01((t - c.bas) / giris)) * (t <= c.son ? 1 : 1 - yumusak(k01((t - c.son) / cikis)));
		return {c, o};
	}).filter((x) => x.o > 0.001 && t >= x.c.bas && t <= x.c.son + (x.c.cikis ?? 0.6));
	return (
		<AbsoluteFill style={{backgroundColor: R.zemin}}>
			{aktif.map(({c, o}, i) => (
				<AbsoluteFill key={`${c.bas}-${i}`} style={{opacity: o}}>
					{c.ciz(t)}
				</AbsoluteFill>
			))}
			{SAAT.filter((s) => t >= s.bas && t <= s.son).map((s, i) => (
				<SaatGostergesi
					key={`saat${i}`}
					tarih={s.tarih}
					etiket={s.etiket}
					dakika={s.dakikaBas === undefined ? null : s.dakikaBas + (s.dakikaSon === undefined ? 0 : (s.dakikaSon - s.dakikaBas) * yumusak(k01((t - s.bas - 0.5) / Math.max(1, s.son - s.bas - 1.5))))}
					opaklik={Math.min(yumusak(k01((t - s.bas) / 0.6)), yumusak(k01((s.son - t) / 0.6)))}
				/>
			))}
			<FilmGreni yogunluk={0.1} tohum={3} />
		</AbsoluteFill>
	);
};

export const NormandiyaKompozisyonlari: React.FC = () => (
	<>
		<Composition id="NormandiyaCikarmasi" component={NormandiyaVideo} durationInFrames={TOPLAM_KARE} fps={FPS} width={W} height={H} />
		<Still id="NormandiyaKapak" component={NormandiyaKapak} width={1280} height={720} />
		<Still id="NormandiyaKapakB" component={NormandiyaKapakB} width={1280} height={720} />
		<Still id="NormandiyaKapakC" component={NormandiyaKapakC} width={1280} height={720} defaultProps={{ust: 'D-DAY · 6 JUNE 1944', satirlar: ['IT IS', 'MINE', 'ALONE'], vurgu: 1, tirnak: true}} />
	</>
);
