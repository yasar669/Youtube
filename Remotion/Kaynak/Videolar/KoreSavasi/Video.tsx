// Kore Savasi uzun videosu (16:9, 1920x1080, 30 fps). Ses Remotion'a girmez: video sessiz ara format olarak alinir,
// anlatim ve muzik FFmpeg ile birlestirilir (Kural 3, Kural 6).
import React, {useMemo} from 'react';
import {AbsoluteFill, Composition, Still, useCurrentFrame} from 'remotion';
import {yumusak} from '../../Ortak/Video/Anim';
import {FilmGreni} from '../../Ortak/Video/FilmGreni';
import {cekimler} from './Plan';
import {tarihleriKur} from './HaritaPlani';
import {SeulSayaci, TarihGostergesi} from './Kartlar';
import {KoreKapak} from './Kapak';
import {FPS, H, SB, SS, TK, TOPLAM_SN, W, k01} from './Veri';
import {R} from './Stil';

export const TOPLAM_KARE = Math.ceil(TOPLAM_SN * FPS);

export const KoreVideo: React.FC = () => {
	const kare = useCurrentFrame();
	const t = kare / FPS;
	const L = useMemo(() => cekimler(), []);
	const tarihler = useMemo(() => tarihleriKur(), []);
	const seulGecisleri = useMemo(
		() => [
			{t: TK('S16', 0, 'seoul', 0), taraf: 'kuzey' as const},
			{t: TK('S20', 1, 'seoul', 0), taraf: 'guney' as const},
			{t: TK('S27', 0, 'abandoned', 0.3), taraf: 'kuzey' as const},
			{t: TK('S28', 1, 'raised', 0), taraf: 'guney' as const},
		],
		[],
	);
	const aktif = L.map((c) => {
		const giris = c.giris ?? 0.6;
		const cikis = c.cikis ?? 0.6;
		const o = yumusak(k01((t - c.bas) / giris)) * (t <= c.son ? 1 : 1 - yumusak(k01((t - c.son) / cikis)));
		return {c, o};
	}).filter((x) => x.o > 0.001 && t >= x.c.bas && t <= x.c.son + (x.c.cikis ?? 0.6));
	// harita gorunurlugu: en ustteki cekim harita ise tarih ve Seul sayaci gorunur
	const ust = aktif.length ? aktif[aktif.length - 1] : null;
	const haritaO = ust && ust.c.harita ? ust.o : 0;
	const tarih = tarihler.find((x) => t >= x.bas && t <= x.son);
	const tarihO = tarih ? haritaO * Math.min(yumusak(k01((t - tarih.bas) / 0.5)), yumusak(k01((tarih.son - t) / 0.4))) : 0;
	const seulO = haritaO * Math.min(yumusak(k01((t - SB('S16')) / 0.6)), yumusak(k01((SS('S29') - t) / 0.6)));
	return (
		<AbsoluteFill style={{backgroundColor: R.zemin}}>
			{aktif.map(({c, o}, i) => (
				<AbsoluteFill key={`${c.bas}-${i}`} style={{opacity: o}}>
					{c.ciz(t)}
				</AbsoluteFill>
			))}
			{tarih ? <TarihGostergesi metin={tarih.metin} opaklik={tarihO} /> : null}
			<SeulSayaci t={t} opaklik={seulO} gecisler={seulGecisleri} />
			<FilmGreni yogunluk={0.08} tohum={5} />
		</AbsoluteFill>
	);
};

export const KoreKompozisyonlari: React.FC = () => (
	<>
		<Composition id="KoreSavasi" component={KoreVideo} durationInFrames={TOPLAM_KARE} fps={FPS} width={W} height={H} />
		<Still id="KoreKapak" component={KoreKapak} width={1280} height={720} defaultProps={{metin: {ust: 'THE KOREAN WAR · 1950–53', satirlar: ['MEANT', 'TO BE', 'TEMPORARY'], vurgu: 2, boyut: 106, genislik: 560, y: 180, ustBoyut: 36}}} />
		<Still id="KoreKapakB" component={KoreKapak} width={1280} height={720} defaultProps={{metin: {ust: 'THE KOREAN WAR · 1945', satirlar: ['DRAWN IN', 'ONE', 'NIGHT'], vurgu: 2, boyut: 112, genislik: 560, y: 180, ustBoyut: 36}, cizgi: 'paralel'}} />
	</>
);
