// Berlin'de bir kilo ekmek, 1914-1945. Belgesel tonunda koyu tasarim: ortada cerceveli siyah-beyaz arsiv baskisi,
// arkasinda ayni fotografin karartilmis ve bulaniklastirilmis hali, film greni; ustte tarih ve dev fiyat sayaci,
// altta 1914-1945 zaman cizelgesi. Butun kesimler ve darbeler sarkinin vurus izgarasina ve gercek davul vurgularina baglidir (Veri.ts).
// Ses dosyaya gomulmez (Kural 7): Shorts'ta "all i want is you" 1:25'ten baslatilir.
import React from 'react';
import {AbsoluteFill, Composition, Easing, staticFile, useCurrentFrame} from 'remotion';
import {loadFont} from '@remotion/google-fonts/AlegreyaSans';
import {renkler, yaziTipleri} from '../../Ortak/Video/Kimlik';
import {RakamSayaci, RakamSayaciAyari, sayacGenisligi} from '../../Ortak/Video/RakamSayaci';
import {YilSayaci} from '../../Ortak/Video/YilSayaci';
import {ArsivFotografi} from '../../Ortak/Video/ArsivFotografi';
import {FilmGreni} from '../../Ortak/Video/FilmGreni';
import {CIKIS_ILK, DONMA, DUSUS, FOTOLAR, IZGARA, Kart, KARTLAR, REFORM, REFORM_METNI, RENKLI_FOTOLAR, SIFIR_ILK, SON} from './Veri';
import {KuponKarti} from './KuponKarti';

// Kanal yazi tipi ailesinin (Alegreya Sans) kalin agirliklari: dev rakamlar ve tarih
const kalin = loadFont('normal', {weights: ['800', '900'], subsets: ['latin']});
const SANS = kalin.fontFamily;

export const FPS = 60;
const W = 1080;
const H = 1920;
export const TOPLAM_KARE = Math.round(IZGARA.vurusSn(SON) * FPS);

const SIYAH = '#0B0A09';
const KREM = '#EDE6D6';
const KIRMIZI = '#C8402B';
const SOLUK = 'rgba(237,230,214,0.62)';
void renkler;

const yumusak = Easing.bezier(0.45, 0, 0.2, 1);
const ilerle = (x: number, sure: number, e: (t: number) => number = yumusak) => e(Math.max(0, Math.min(1, x / sure)));
const vs = IZGARA.vurusSn;

// ---------------------------------------------------------------------------------------------
// Zaman cizgisi yardimcilari
const KART_SN = KARTLAR.map((k) => vs(k.vurus));
const kartBitisSn = (i: number) => {
	if (i + 1 < KARTLAR.length) {
		const sonraki = KARTLAR[i + 1].vurus;
		if (KARTLAR[i].vurus < REFORM && sonraki >= REFORM) return vs(DONMA); // reform sahnesi araya girer
		return vs(sonraki);
	}
	return vs(SON);
};

type Bolum = 'kopru' | 'nakarat' | 'donma' | 'reform' | 'cikis';
const bolumBul = (n: number): Bolum => {
	if (n < DUSUS) return 'kopru';
	if (n < DONMA) return 'nakarat';
	if (n < REFORM) return 'donma';
	if (n < CIKIS_ILK) return 'reform';
	return 'cikis';
};

const aktifKart = (t: number) => {
	let i = 0;
	for (let k = 0; k < KARTLAR.length; k++) if (t >= KART_SN[k]) i = k;
	return i;
};

// Fiyat: her kesimde onceki degerden yeni degere logaritmik donus; kisa kartlarda donus da kisalir
const donusSuresi = (i: number) => Math.max(0.12, Math.min(0.42, 0.55 * (kartBitisSn(i) - KART_SN[i])));
const oncekiFiyat = (i: number) => (i === 0 ? KARTLAR[0].fiyat : KARTLAR[i].vurus === CIKIS_ILK ? 1 : KARTLAR[i - 1].fiyat);

const fiyatHesapla = (t: number) => {
	const i = aktifKart(t);
	const k = KARTLAR[i];
	const a = k.tayin ? k.fiyat : oncekiFiyat(i);
	const b = k.fiyat;
	const bas = KART_SN[i];
	const sure = donusSuresi(i);
	const u = i === 0 || k.tayin ? 1 : ilerle(t - bas, sure, Easing.bezier(0.5, 0, 0.25, 1));
	return {deger: Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * u), varis: bas + (k.tayin ? 0 : sure)};
};

// Not: kartin kendi notu yoksa ayni bolumdeki son not ekranda kalir (okuma suresi)
const notBul = (i: number) => {
	const cikis = KARTLAR[i].vurus >= CIKIS_ILK;
	for (let j = i; j >= 0; j--) {
		if (KARTLAR[j].vurus >= CIKIS_ILK !== cikis) break;
		if (KARTLAR[j].not) return {metin: KARTLAR[j].not, bas: KART_SN[j]};
	}
	return undefined;
};

// Tarih -> zaman cizelgesindeki yil (kesirli)
const AYLAR = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];
const kesirliYil = (k: {yil: number; ay?: string; gun?: number}) => k.yil + (k.ay ? AYLAR.indexOf(k.ay) / 12 : 0.5) + (k.gun ? k.gun / 365 : k.ay ? 0.04 : 0);

// Ayni fotografin ardisik kartlardaki toplam suresi (Ken Burns kesintisiz surer)
const ayniBolum = (a: number, b: number) => KARTLAR[a].vurus < REFORM === KARTLAR[b].vurus < REFORM;
const fotoAraligi = (i: number) => {
	let a = i;
	while (a > 0 && KARTLAR[a - 1].foto === KARTLAR[i].foto && ayniBolum(a - 1, i)) a--;
	let b = i;
	while (b + 1 < KARTLAR.length && KARTLAR[b + 1].foto === KARTLAR[i].foto && ayniBolum(b + 1, i)) b++;
	// kacinci fotograf degisimi (donus yonu icin)
	let sira = 0;
	for (let k = 1; k <= a; k++) if (KARTLAR[k].foto !== KARTLAR[k - 1].foto) sira++;
	return {bas: KART_SN[a], bitis: kartBitisSn(b), sira};
};

// ---------------------------------------------------------------------------------------------
// Yerlesim
const FOTO_G = 900;
const FOTO_Y = 560;
const FOTO_UST = 700;
const CERCEVE = 10;

const Zemin: React.FC<{foto?: string; olcek: number}> = ({foto, olcek}) => {
	const f = foto ? FOTOLAR[foto] : undefined;
	return (
		<AbsoluteFill style={{backgroundColor: SIYAH}}>
			{f ? (
				<div style={{position: 'absolute', left: -60, top: -60, transform: `scale(${olcek})`}}>
					<ArsivFotografi
						kaynak={staticFile(f.dosya)}
						genislik={W + 120}
						yukseklik={H + 120}
						resimGenislik={f.g}
						resimYukseklik={f.y}
						odak={f.odak}
						ilerleme={0}
						olcekBas={1.15}
						olcekSon={1.15}
						renk={{gri: 1, parlaklik: 0.3, kontrast: 1.2, bulaniklik: 26}}
					/>
				</div>
			) : null}
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(11,10,9,0.15) 30%, rgba(11,10,9,0.92) 100%)'}} />
			<AbsoluteFill style={{background: `linear-gradient(180deg, ${SIYAH}E6 0%, ${SIYAH}66 22%, ${SIYAH}00 34%, ${SIYAH}00 66%, ${SIYAH}CC 78%, ${SIYAH} 100%)`}} />
		</AbsoluteFill>
	);
};

const Baski: React.FC<{foto?: string; ilerleme: number; giris: number; donus: number; renk?: {parlaklik?: number; kontrast?: number}; olcek: number}> = ({
	foto,
	ilerleme,
	giris,
	donus,
	renk,
	olcek,
}) => {
	const f = foto && foto !== 'Kupon' ? FOTOLAR[foto] : undefined;
	const style: React.CSSProperties = {
		position: 'absolute',
		left: W / 2 - FOTO_G / 2 - CERCEVE,
		top: FOTO_UST - CERCEVE,
		transform: `translateY(${(1 - giris) * 46}px) scale(${olcek}) rotate(${donus * (1 + (1 - giris) * 2.2)}deg)`,
		opacity: 0.35 + 0.65 * giris,
	};
	if (foto === 'Kupon') {
		return (
			<div style={{...style, width: FOTO_G + 2 * CERCEVE, height: FOTO_Y + 2 * CERCEVE}}>
				<KuponKarti genislik={FOTO_G + 2 * CERCEVE} yukseklik={FOTO_Y + 2 * CERCEVE} ilerleme={ilerleme} />
			</div>
		);
	}
	if (!f) {
		return (
			<div style={{...style, width: FOTO_G + 2 * CERCEVE, height: FOTO_Y + 2 * CERCEVE, background: '#D9D2C2', padding: CERCEVE, boxSizing: 'border-box', boxShadow: '0 30px 60px rgba(0,0,0,0.75)'}}>
				<div style={{width: '100%', height: '100%', background: 'repeating-linear-gradient(135deg, #2A2724 0 14px, #24211F 14px 28px)'}} />
			</div>
		);
	}
	return (
		<div style={style}>
			<ArsivFotografi
				kaynak={staticFile(f.dosya)}
				genislik={FOTO_G}
				yukseklik={FOTO_Y}
				resimGenislik={f.g}
				resimYukseklik={f.y}
				odak={f.odak}
				ilerleme={Math.max(0, Math.min(1, ilerleme))}
				olcekBas={1.02}
				olcekSon={1.14}
				renk={{gri: RENKLI_FOTOLAR.has(foto ?? '') ? 0.4 : 1, sepya: 0.08, parlaklik: renk?.parlaklik ?? 0.92, kontrast: renk?.kontrast ?? 1.16}}
				cerceve={{kalinlik: CERCEVE, renk: '#E4DDCC', golge: '0 30px 60px rgba(0,0,0,0.75), 0 0 0 1px rgba(0,0,0,0.4)'}}
			/>
		</div>
	);
};

const UstEtiket: React.FC<{metin?: string}> = ({metin = '1 KG OF RYE BREAD · BERLIN'}) => (
	<div style={{position: 'absolute', top: 150, left: 0, right: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22}}>
		<div style={{width: 46, height: 3, background: KIRMIZI}} />
		<div style={{fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 34, letterSpacing: '0.22em', color: SOLUK}}>{metin}</div>
		<div style={{width: 46, height: 3, background: KIRMIZI}} />
	</div>
);

const TarihSatiri: React.FC<{gun?: number; ay?: string; yilGoster: number; giris: number}> = ({gun, ay, yilGoster, giris}) => (
	<div style={{position: 'absolute', top: 206, left: 0, right: 0, height: 130, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 26}}>
		{ay ? (
			<div
				style={{
					fontFamily: yaziTipleri.etiket,
					fontWeight: 700,
					fontSize: 58,
					letterSpacing: '0.06em',
					color: KIRMIZI,
					lineHeight: '100px',
					whiteSpace: 'nowrap',
					opacity: 0.4 + 0.6 * giris,
					transform: `translateY(${(1 - giris) * 16}px)`,
				}}
			>
				{gun ? `${gun} ` : ''}
				{ay}
			</div>
		) : null}
		<YilSayaci deger={yilGoster} basamak={4} boyut={124} stil={{fontFamily: SANS, fontWeight: 900, color: KREM}} />
	</div>
);

const SAYAC: RakamSayaciAyari = {basamak: 13, ondalik: 2, ayirac: ',', genislikOrani: 0.58, ayiracOrani: 0.22};
const SAYAC_EN_GENIS = 940;
const SAYAC_EN_BUYUK = 250;
const SAYAC_MERKEZ = 492;

const fiyatStili = (renk: string): React.CSSProperties => ({
	fontFamily: SANS,
	fontWeight: 900,
	color: renk,
	filter: 'drop-shadow(0 8px 18px rgba(0,0,0,0.65))',
});

const BirimSatiri: React.FC<{metin: string; renk?: string; u?: number}> = ({metin, renk = KREM, u = 1}) => (
	<div
		style={{
			position: 'absolute',
			top: 612,
			left: 0,
			right: 0,
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'center',
			gap: 20,
			opacity: u,
			transform: `translateY(${(1 - u) * 12}px)`,
		}}
	>
		<div style={{width: 30, height: 2, background: KIRMIZI}} />
		<div style={{fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 42, letterSpacing: '0.32em', color: renk, paddingLeft: '0.32em'}}>{metin}</div>
		<div style={{width: 30, height: 2, background: KIRMIZI}} />
	</div>
);

const NotSatiri: React.FC<{metin?: string; u: number}> = ({metin, u}) =>
	metin ? (
		<div
			style={{
				position: 'absolute',
				top: FOTO_UST + FOTO_Y + 2 * CERCEVE + 34,
				left: 90,
				right: 90,
				textAlign: 'center',
				fontFamily: yaziTipleri.baslikItalik,
				fontStyle: 'italic',
				fontWeight: 500,
				fontSize: 46,
				lineHeight: 1.15,
				color: KREM,
				opacity: u,
				transform: `translateY(${(1 - u) * 14}px)`,
				textShadow: '0 2px 12px rgba(0,0,0,0.9)',
			}}
		>
			{metin}
		</div>
	) : null;

// Zaman cizelgesi: 1914-1945, kirmizi ilerleme ve imlec
const CIZELGE_Y = 1452;
const CIZ_X0 = 120;
const CIZ_X1 = 960;
const YIL0 = 1914;
const YIL1 = 1946;
const ISARETLER = [1914, 1918, 1923, 1929, 1933, 1939, 1945];
const Cizelge: React.FC<{yil: number; parlak: number}> = ({yil, parlak}) => {
	const x = (y: number) => CIZ_X0 + ((y - YIL0) / (YIL1 - YIL0)) * (CIZ_X1 - CIZ_X0);
	const xs = x(Math.max(YIL0, Math.min(YIL1, yil)));
	return (
		<svg width={W} height={90} style={{position: 'absolute', left: 0, top: CIZELGE_Y - 30}}>
			<line x1={CIZ_X0} y1={30} x2={CIZ_X1} y2={30} stroke={KREM} strokeOpacity={0.28} strokeWidth={2} />
			<line x1={CIZ_X0} y1={30} x2={xs} y2={30} stroke={KIRMIZI} strokeWidth={4} />
			{ISARETLER.map((y) => (
				<g key={y}>
					<line x1={x(y)} y1={22} x2={x(y)} y2={38} stroke={KREM} strokeOpacity={y <= yil ? 0.85 : 0.35} strokeWidth={2} />
					<text x={x(y)} y={70} textAnchor="middle" fontFamily={yaziTipleri.etiket} fontWeight={700} fontSize={24} fill={KREM} fillOpacity={y <= yil ? 0.8 : 0.35} letterSpacing="1">
						{y}
					</text>
				</g>
			))}
			<circle cx={xs} cy={30} r={9 + 4 * parlak} fill={KIRMIZI} />
			<circle cx={xs} cy={30} r={16 + 10 * parlak} fill={KIRMIZI} fillOpacity={0.25} />
		</svg>
	);
};

// ---------------------------------------------------------------------------------------------
// Reform sahnesi: "1,000,000,000,000" yazilir; sifirlar cikis bolumunun sekizlik vurgularinda sagdan sola duser
const REFORM_DIZI = '1,000,000,000,000'.split('');
const dususSn = (() => {
	const out: (number | null)[] = REFORM_DIZI.map(() => null);
	let k = 0;
	for (let j = REFORM_DIZI.length - 1; j >= 1; j--) {
		if (REFORM_DIZI[j] === '0') {
			out[j] = vs(SIFIR_ILK + k * 0.5);
			if (REFORM_DIZI[j - 1] === ',') out[j - 1] = out[j];
			k++;
		}
	}
	return out;
})();
const SON_DUSUS = Math.max(...(dususSn.filter((x) => x !== null) as number[]));

const ReformSayaci: React.FC<{t: number}> = ({t}) => {
	const giris = ilerle(t - vs(REFORM), 0.18);
	const gen = REFORM_DIZI.map((c, j) => {
		const tb = dususSn[j];
		const g = c === ',' ? 0.22 : 0.58;
		return tb === null ? g : g * (1 - ilerle(t - tb - 0.1, 0.28));
	});
	const toplam = gen.reduce((a, b) => a + b, 0);
	const boyut = Math.min(300, SAYAC_EN_GENIS / toplam);
	return (
		<div style={{position: 'absolute', top: SAYAC_MERKEZ - 160, left: 0, right: 0, height: 320, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
			<div style={{display: 'flex', fontSize: boyut, lineHeight: 1, fontVariantNumeric: 'lining-nums tabular-nums', transform: `scale(${1.25 - 0.25 * giris})`, ...fiyatStili(KREM)}}>
				{REFORM_DIZI.map((c, j) => {
					const tb = dususSn[j];
					const d = tb === null ? 0 : Math.max(0, t - tb);
					return (
						<div
							key={j}
							style={{
								width: gen[j] * boyut,
								textAlign: 'center',
								transform: `translateY(${1500 * d * d + 80 * d}px) rotate(${(j % 2 ? -1 : 1) * 150 * d}deg)`,
								opacity: tb === null ? 1 : 1 - ilerle(d, 0.4),
								color: tb !== null && d > 0 ? KIRMIZI : undefined,
							}}
						>
							{c}
						</div>
					);
				})}
			</div>
		</div>
	);
};

// ---------------------------------------------------------------------------------------------
export const EkmekVideo: React.FC = () => {
	const fr = useCurrentFrame();
	const t = fr / FPS;
	const n = IZGARA.vurusNo(t);
	const bolum = bolumBul(n);
	const i = aktifKart(t);
	const k: Kart = KARTLAR[i];
	const yerel = t - KART_SN[i];

	// muzik darbeleri (gercek bas vurgulari) ve vurus nabzi
	const enerji = bolum === 'nakarat' ? 1 : bolum === 'kopru' ? 0.35 : bolum === 'cikis' ? 0.45 : bolum === 'reform' ? 0.7 : 0;
	const darbe = bolum === 'donma' ? 0 : IZGARA.vurgu(t, 'bas', 0.24, 0.3);
	const nab = bolum === 'donma' ? 0 : IZGARA.nabiz(t, 0.28);
	const titre = enerji * Math.min(1.4, darbe) * 9;
	const sx = Math.sin(t * 97.3) * titre;
	const sy = Math.cos(t * 83.1) * titre;

	// kesim flasi: nakarat ve cikista her kesimde; dusus ve reformda guclu
	const kesimFlasi = bolum === 'kopru' ? 0 : bolum === 'nakarat' ? 0.18 : 0.12;
	let flas = yerel >= 0 && yerel < 0.1 && i > 0 && bolum !== 'reform' ? kesimFlasi * (1 - yerel / 0.1) : 0;
	const dususFlas = t >= vs(DUSUS) ? 0.85 * (1 - ilerle(t - vs(DUSUS), 0.3)) : 0;
	const reformFlas = t >= vs(REFORM) ? 0.9 * (1 - ilerle(t - vs(REFORM), 0.35)) : 0;
	flas = Math.max(flas, dususFlas, reformFlas);

	// fiyat
	const tf = Math.min(t, vs(DONMA)) === t || bolum === 'cikis' ? t : vs(DONMA);
	const {deger: fiyat, varis} = fiyatHesapla(tf);
	const kirmizi = (k.yil === 1923 && k.birim === 'MARK') || (k.yil === 1922 && k.fiyat > 15) || !!k.tayin;
	const fiyatRengi = kirmizi ? KIRMIZI : KREM;
	const ondalikGorunur = Math.max(0, Math.min(1, (12 - fiyat) / 8));
	const ayar = {...SAYAC, ondalikGorunur};
	const boyut = Math.min(SAYAC_EN_BUYUK, SAYAC_EN_GENIS / sayacGenisligi(fiyat, ayar));
	const hiz = bolum === 'donma' ? 0 : (fiyatHesapla(tf + 1 / 120).deger - fiyatHesapla(tf - 1 / 120).deger) * 60;
	const slam = tf >= varis ? 1 - ilerle(tf - varis, 0.22) : 0;
	const fiyatOlcek = 1 + 0.08 * slam * (enerji + 0.3) + 0.035 * enerji * Math.min(1, darbe);

	// fotograf
	const fa = fotoAraligi(i);
	const fotoIlerleme = (t - fa.bas) / Math.max(0.5, fa.bitis - fa.bas);
	const fotoGiris = ilerle(t - fa.bas, bolum === 'kopru' ? 0.3 : 0.16);
	const fotoDonus = (fa.sira % 2 === 0 ? -1 : 1) * 1.3;
	const donma = bolum === 'donma' ? ilerle(t - vs(DONMA), vs(REFORM) - vs(DONMA), Easing.in(Easing.quad)) : 0;
	const baskiOlcek = 1 + 0.012 * enerji * nab + 0.04 * donma;

	// tarih
	const oncekiYil = i > 0 ? KARTLAR[i - 1].yil : k.yil;
	const yilGoster = oncekiYil + (k.yil - oncekiYil) * ilerle(yerel, Math.min(0.4, donusSuresi(i)));
	const tarihGiris = ilerle(yerel, 0.16);
	// not en fazla bir olcu (8 vurus) ekranda kalir, sonra soner; boylece eski not sonraki yillarin kartina tasinmaz
	const not = notBul(i);
	const OLCU = 8 * (vs(1) - vs(0));
	const notU = not ? ilerle(t - not.bas - 0.04, 0.22) * (1 - ilerle(t - not.bas - OLCU, 0.25)) : 0;
	const cizelgeYil = bolum === 'reform' ? 1923.9 : kesirliYil(k);

	const kararma = ilerle(t - (vs(SON) - 1.3), 1.3, Easing.in(Easing.quad));
	const reformT = t - vs(REFORM);
	const sifirlarBitti = t >= SON_DUSUS + 0.25;

	return (
		<AbsoluteFill style={{backgroundColor: SIYAH, overflow: 'hidden'}}>
			<AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px) scale(${1 + 0.03 * donma})`}}>
				<Zemin foto={bolum === 'reform' ? 'BinRentenmark1923' : k.foto} olcek={1 + 0.02 * enerji * nab} />
				{bolum === 'reform' ? (
					<Baski foto="BinRentenmark1923" ilerleme={reformT / 4} giris={ilerle(reformT, 0.2)} donus={1.1} olcek={1 + 0.012 * nab} />
				) : (
					<Baski
						foto={k.foto}
						ilerleme={fotoIlerleme}
						giris={fotoGiris}
						donus={fotoDonus}
						olcek={baskiOlcek}
						renk={donma > 0 ? {parlaklik: 0.92 - 0.5 * donma, kontrast: 1.16 + 0.6 * donma} : undefined}
					/>
				)}
				<UstEtiket metin={bolum === 'reform' ? undefined : k.tayin?.baslik} />
				{bolum === 'reform' ? (
					<>
						<TarihSatiri ay={REFORM_METNI.ay} yilGoster={REFORM_METNI.yil} giris={1} />
						<ReformSayaci t={t} />
						<BirimSatiri metin={sifirlarBitti ? 'RENTENMARK' : 'MARK'} renk={sifirlarBitti ? KIRMIZI : KREM} u={sifirlarBitti ? ilerle(t - SON_DUSUS - 0.25, 0.2) : 1} />
						<NotSatiri
							metin={sifirlarBitti ? REFORM_METNI.sonNot : REFORM_METNI.not}
							u={sifirlarBitti ? ilerle(t - SON_DUSUS - 0.3, 0.25) : ilerle(reformT - 0.1, 0.25)}
						/>
					</>
				) : (
					<>
						<TarihSatiri gun={k.gun} ay={k.ay} yilGoster={yilGoster} giris={tarihGiris} />
						<div style={{position: 'absolute', top: SAYAC_MERKEZ - 150, left: 0, right: 0, height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
							<div style={{transform: `scale(${fiyatOlcek})`}}>
								<RakamSayaci {...ayar} deger={fiyat} boyut={boyut} hiz={hiz} stil={fiyatStili(fiyatRengi)} ayiracStili={{opacity: 0.7}} enCokBulaniklik={10} />
							</div>
						</div>
						<BirimSatiri metin={k.tayin ? k.tayin.birim : k.birim} renk={k.tayin ? KIRMIZI : KREM} />
						<NotSatiri metin={not?.metin} u={notU} />
					</>
				)}
				<Cizelge yil={cizelgeYil} parlak={Math.min(1, darbe) * enerji} />
			</AbsoluteFill>
			<FilmGreni yogunluk={0.32} olcek={0.85} donmus={bolum === 'donma'} cizik={bolum === 'nakarat' ? 0.15 : 0.45} tohum={19} />
			{/* Kanal filigrani: soluk ve sabit; sondaki kararmayla kaybolur */}
			<div
				style={{
					position: 'absolute',
					left: 0,
					right: 0,
					top: 1592,
					textAlign: 'center',
					fontFamily: yaziTipleri.etiket,
					fontWeight: 700,
					fontSize: 26,
					letterSpacing: '0.42em',
					color: KREM,
					opacity: 0.42,
					textShadow: '0 2px 8px rgba(0,0,0,0.8)',
				}}
			>
				YASAR NIGIZ
			</div>
			{flas > 0 ? <AbsoluteFill style={{backgroundColor: '#FFF4E0', opacity: flas}} /> : null}
			{kararma > 0 ? <AbsoluteFill style={{backgroundColor: '#000', opacity: kararma}} /> : null}
		</AbsoluteFill>
	);
};

export const EkmekKompozisyonlari: React.FC = () => (
	<Composition id="Hiperenflasyon1923" component={EkmekVideo} durationInFrames={TOPLAM_KARE} fps={FPS} width={W} height={H} />
);
