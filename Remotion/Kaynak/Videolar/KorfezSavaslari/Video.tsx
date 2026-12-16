// Korfez Savaslari uzun videosu (16:9, 1920x1080, 30 fps). Ses Remotion'a girmez: video sessiz ara format olarak alinir,
// anlatim ve muzik FFmpeg ile birlestirilir (Kural 3, Kural 6).
import React, {useMemo} from 'react';
import {AbsoluteFill, Composition, Still, useCurrentFrame} from 'remotion';
import {yumusak} from '../../Ortak/Video/Anim';
import {k01} from '../../Ortak/Video/Zamanlama';
import {KorfezKapak} from './Kapak';
import {cekimler} from './Plan';
import {FPS, H, W} from './Veri';
import {TOPLAM_SN} from './Zaman';
import {R} from './Stil';

export const TOPLAM_KARE = Math.ceil(TOPLAM_SN * FPS);

export const KorfezVideo: React.FC = () => {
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
		<AbsoluteFill style={{backgroundColor: R.zeminAcik}}>
			{aktif.map(({c, o}, i) => (
				<AbsoluteFill key={`${c.bas}-${i}`} style={{opacity: o}}>
					{c.ciz(t)}
				</AbsoluteFill>
			))}
		</AbsoluteFill>
	);
};

export const KorfezKompozisyonlari: React.FC = () => (
	<>
		<Composition id="KorfezSavaslari" component={KorfezVideo} durationInFrames={TOPLAM_KARE} fps={FPS} width={W} height={H} />
		<Still
			id="KorfezKapak"
			component={KorfezKapak}
			width={1280}
			height={720}
			defaultProps={{metin: {ust: 'THE GULF WARS · 1991 · 2003', satirlar: ['12 YEARS', 'LATER'], vurgu: 1, boyut: 118, genislik: 640, y: 196, ustBoyut: 34}}}
		/>
	</>
);
