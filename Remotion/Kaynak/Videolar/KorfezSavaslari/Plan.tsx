// Korfez videosunun cekim plani: her cekim bir zaman araligi ve o aralikta cizilecek gorsel. Cekimler capraz gecisle
// baglanir; tum zamanlar anlatim cumlelerine baglidir (Zaman.ts). Olgusal dayanaklar Senaryo.json'daki 'dayanak'
// alanlarinda, gorsel kunyeleri Gorsel/Lisanslar.json ve Arastirma/GorselKaynaklar.md'dedir.
// Kurgu kurali: haritalar ve gercek savas goruntuleri donusumlu akar (kanal sahibinin istegi); kartlar aydinliktir.
import React from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence} from 'remotion';
import {ArsivFotografi} from '../../Ortak/Video/ArsivFotografi';
import {yumusak} from '../../Ortak/Video/Anim';
import {k01} from '../../Ortak/Video/Zamanlama';
import {kameraYorumla} from '../../Ortak/Video/UyduHarita';
import {HaritaDurumu, KorfezHaritasi, KUZEY_CEPHESI, LL, OK_1991, OK_2003, ROTA_4ID, SOL_KROSE, YER, kameraKutu} from './Harita';
import {AlintiKarti, BelgeKarti, BelgeSatiri, BolumMetni, Kunye, OyKarti, SayiKarti, TarihKarti, pen} from './Kartlar';
import {FPS} from './Veri';
import {SB, SS, T, TK, TS, foto, klip} from './Zaman';
import {R, Y} from './Stil';

export type Cekim = {bas: number; son: number; giris?: number; cikis?: number; ciz: (t: number) => React.ReactNode};

const yum = (v: number) => yumusak(k01(v));
const ar = (t: number, a: number, b: number) => yum((t - a) / Math.max(0.01, b - a));

// ---------------------------------------------------------------- kutular
type Kutu = [number, number, number, number];
const K_IRAK: Kutu = [38.6, 27.4, 49.6, 37.6];
const K_GUNEY: Kutu = [42.4, 28.0, 49.6, 32.6];
const K_KUVEYT: Kutu = [45.7, 28.3, 49.1, 30.7];
const K_BOLGE: Kutu = [29.5, 13.0, 60.5, 41.4];
const K_SCUD: Kutu = [32.5, 22.0, 52.5, 35.5];
const K_IRAN: Kutu = [39.0, 28.5, 53.0, 37.6];
const K_KUZEY: Kutu = [41.2, 33.9, 47.6, 37.6];
const K_TURKIYE: Kutu = [32.0, 30.5, 48.5, 41.5];
const kam = (a: Kutu, b: Kutu, r: number) => kameraYorumla(kameraKutu(a), kameraKutu(b), r);

// Irak ve Kuveyt kendi bayraklariyla, neon konturla (kapak dili)
const temel = (k: Kutu | ReturnType<typeof kameraKutu>): HaritaDurumu => ({
	kamera: Array.isArray(k) ? kameraKutu(k) : k,
	dolgular: {IRQ: 1, KWT: 1},
	neon: {IRQ: 1, KWT: 1},
});
const BEYAZ = '#FFFFFF';
// Yakin planlar (Kuveyt ve guney Irak): Irak bayragi soluk kalir, uydu gorunur; siyah bant ekrani kaplamaz (Kural 14)
const yakin = (k: Kutu | ReturnType<typeof kameraKutu>): HaritaDurumu => ({...temel(k), dolgular: {IRQ: 0, KWT: 1}});
// Bolum kartlari: metin solda, Irak sagda (kapaktaki yerlesim)
const K_BOLUM: Kutu = [28.4, 26.8, 50.6, 38.2];

// ---------------------------------------------------------------- cekim turleri
const YilRozeti: React.FC<{yil: string; o: number}> = ({yil, o}) => (
	<div
		style={{
			position: 'absolute',
			right: 70,
			top: 60,
			opacity: o,
			padding: '4px 20px 6px',
			borderRadius: 10,
			background: yil.startsWith('2') ? R.altin : BEYAZ,
			color: R.kontur,
			fontFamily: Y.etiket,
			fontWeight: 800,
			fontSize: 40,
			letterSpacing: 2,
			boxShadow: `0 4px 14px rgba(0,0,0,0.5), 0 0 0 3px ${R.kontur}`,
		}}
	>
		{yil}
	</div>
);

const H = (bas: number, son: number, durum: (t: number) => HaritaDurumu, yil?: string, giris = 0.6): Cekim => ({
	bas,
	son,
	giris,
	ciz: (t) => (
		<AbsoluteFill>
			<KorfezHaritasi d={durum(t)} />
			{yil ? <YilRozeti yil={yil} o={pen(t, bas + 0.3, son + 0.6, 0.5)} /> : null}
		</AbsoluteFill>
	),
});

type FotoAyar = {olcekBas?: number; olcekSon?: number; kayma?: [number, number]; odak?: [number, number]; cerceveli?: boolean};
const F = (ad: string, bas: number, son: number, kunye: string, ayar: FotoAyar = {}): Cekim => ({
	bas,
	son,
	ciz: (t) => {
		const f = foto(ad);
		const il = k01((t - bas) / Math.max(1, son - bas));
		if (ayar.cerceveli) {
			// dusuk cozunurluklu kareler (gomulu MiG) tam ekrana buyutulmez: aydinlik zeminde cerceveli fotograf
			const gen = Math.min(1500, (860 * f.g) / f.y);
			const yuk = (gen * f.y) / f.g;
			return (
				<AbsoluteFill style={{backgroundColor: R.zeminAcik}}>
					<div style={{position: 'absolute', left: 960 - gen / 2 - 12, top: 520 - yuk / 2 - 12}}>
						<ArsivFotografi kaynak={f.src} genislik={gen} yukseklik={yuk} resimGenislik={f.g} resimYukseklik={f.y} odak={ayar.odak ?? f.odak} ilerleme={il} olcekBas={1.0} olcekSon={1.06} renk={{gri: 0, parlaklik: 1.06, kontrast: 1.05}} cerceve={{kalinlik: 12, renk: BEYAZ, golge: '0 26px 70px rgba(20,32,48,0.35)'}} />
					</div>
					<div style={{position: 'absolute', left: 0, right: 0, bottom: 34, textAlign: 'center', fontFamily: Y.etiket, fontWeight: 700, fontSize: 21, letterSpacing: 3, color: R.belgeSoluk, opacity: pen(t, bas + 0.4, son, 0.6)}}>{kunye}</div>
				</AbsoluteFill>
			);
		}
		return (
			<AbsoluteFill style={{backgroundColor: R.zemin}}>
				<ArsivFotografi
					kaynak={f.src}
					genislik={1920}
					yukseklik={1080}
					resimGenislik={f.g}
					resimYukseklik={f.y}
					odak={ayar.odak ?? f.odak}
					ilerleme={il}
					olcekBas={ayar.olcekBas ?? 1.03}
					olcekSon={ayar.olcekSon ?? 1.12}
					kayma={ayar.kayma ?? [0, -0.012]}
					renk={{gri: 0, parlaklik: 1.05, kontrast: 1.04}}
				/>
				<AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(6,10,18,0.45) 0%, rgba(6,10,18,0) 22%)'}} />
				<Kunye metin={kunye} opaklik={pen(t, bas + 0.4, son - 0.2, 0.6)} />
			</AbsoluteFill>
		);
	},
});

// Gercek savas goruntusu: klip kendi saatinde oynar (Sequence ile video zamanina baglanir), sessizdir; anlatim ve muzik
// FFmpeg'de eklenir. Dikey kliplerde arka plan ayni goruntunun bulanik buyutulmus halidir.
const V = (ad: string, kaynakBas: number, bas: number, son: number, kunye: string, dikey = false): Cekim => ({
	bas,
	son,
	ciz: (t) => {
		const bk = Math.round(bas * FPS);
		const sure = Math.max(1, Math.round((son - bas + 1.0) * FPS));
		const il = k01((t - bas) / Math.max(1, son - bas));
		const s = 1.02 + 0.05 * il;
		const src = klip(ad);
		const bir = Math.round(kaynakBas * FPS);
		return (
			<AbsoluteFill style={{backgroundColor: R.zemin}}>
				<Sequence from={bk} durationInFrames={sure} layout="none">
					{dikey ? (
						<>
							<OffthreadVideo src={src} startFrom={bir} muted style={{position: 'absolute', width: 1920, height: 1080, objectFit: 'cover', filter: 'blur(28px) brightness(0.92)', transform: 'scale(1.15)'}} />
							<OffthreadVideo src={src} startFrom={bir} muted style={{position: 'absolute', left: 960 - 304, top: 0, width: 608, height: 1080, objectFit: 'cover', filter: 'brightness(1.05) contrast(1.04)', boxShadow: '0 0 60px rgba(0,0,0,0.5)'}} />
						</>
					) : (
						<OffthreadVideo src={src} startFrom={bir} muted style={{position: 'absolute', width: 1920, height: 1080, objectFit: 'cover', transform: `scale(${s})`, filter: 'brightness(1.06) contrast(1.04)'}} />
					)}
				</Sequence>
				<AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(6,10,18,0.45) 0%, rgba(6,10,18,0) 22%)'}} />
				<Kunye metin={kunye} opaklik={pen(t, bas + 0.4, son - 0.2, 0.6)} />
			</AbsoluteFill>
		);
	},
});

const A = (bas: number, son: number, alinti: string, isim: string, alt: string, portre?: string, vurgu?: string, boyut?: number): Cekim => ({
	bas,
	son,
	ciz: (t) => <AlintiKarti t={t} bas={bas} son={son} alinti={alinti} isim={isim} alt={alt} portre={portre ? foto(portre) : undefined} vurgu={vurgu} boyut={boyut} />,
});

const BK = (id: string, ust: string, satir: string, yil: string, durum: (t: number) => HaritaDurumu): Cekim => {
	const bas = SB(id);
	const son = SS(id, 0.2);
	return {bas, son, ciz: (t) => (
		<AbsoluteFill>
			<KorfezHaritasi d={durum(t)} />
			<BolumMetni t={t} bas={bas} son={son + 0.6} ust={ust} satir={satir} yil={yil} />
		</AbsoluteFill>
	)};
};

const US = (s: string) => `${s} · public domain`;

// ---------------------------------------------------------------- BM belgeleri (birebir metin, Arastirma/Parcalar/BulgularA ve B)
const R678 = (vurguBas: number, satirBas: number): BelgeSatiri[] => [
	{no: '1.', metin: 'Demands that Iraq comply fully with resolution 660 (1990) and all subsequent relevant resolutions, and decides ... to allow Iraq one final opportunity, as a pause of goodwill, to do so;', bas: satirBas},
	{no: '2.', metin: 'Authorizes Member States co-operating with the Government of Kuwait, unless Iraq on or before 15 January 1991 fully implements ... the above-mentioned resolutions, to use all necessary means to uphold and implement resolution 660 (1990) and all subsequent relevant resolutions and to restore international peace and security in the area;', bas: satirBas + 0.8, vurgu: {ifade: 'all necessary means', bas: vurguBas}},
];

// ---------------------------------------------------------------- plan
export const cekimler = (): Cekim[] => {
	const L: Cekim[] = [];

	// ============ GIRIS ============
	// S01: ilk kare parlak harita (Kural 14), beyaz 1991 oku ilerler; araya 73 Easting; mesafe; dur cubugu
	{
		const bas = -1; // ilk kare tam gorunur (Kural 13 ve 14)
		const son = SS('S02', 0.3);
		L.push(
			H(bas, son, (t) => ({
				...temel(kam(K_IRAK, [40.5, 27.6, 48.8, 35.6], ar(t, 0, SS('S01')))),
				oklar: [
					{noktalar: OK_1991, renk: BEYAZ, kalinlik: 15, ilerleme: ar(t, 0.4, T('S01', 1)), dur: ar(t, TK('S01', 2, 'stop'), TK('S01', 2, 'stop', 0.5))},
					{noktalar: OK_2003, renk: R.altin, kalinlik: 18, ilerleme: ar(t, T('S02', 0, 0.3), TS('S02', 0, 0.4))},
				],
				mesafe: {a: OK_1991[2], b: YER.bagdat, ilerleme: ar(t, T('S01', 1, 0.6), T('S01', 1, 2.2)), metin: '150 MILES', o: 1 - ar(t, T('S02', 0, 0), T('S02', 0, 0.6))},
				halkalar: [{yer: YER.bagdat, g: ar(t, T('S01', 1), T('S01', 1, 0.6))}],
				isaretler: [{yer: YER.bagdat, etiket: 'BAGHDAD', g: ar(t, T('S01', 1), T('S01', 1, 0.6)), yon: 'ust'}],
			}), undefined, 0.01),
		);
		L.push(V('YetmisUcEastingTankSavasi1991', 40, T('S01', 0, 2.0), T('S01', 1, -0.1), US('U.S. Army Center of Military History, 1991')));
		L.push(V('ThunderRunZaferTakiBagdat2003', 7, T('S02', 0, 1.2), T('S02', 1, 0.2), US('U.S. Army footage, Baghdad, April 2003')));
		const b = T('S02', 1, 0.3);
		L.push({bas: b, son: SS('S02', 0.4), ciz: (t) => <BelgeKarti t={t} bas={b} son={SS('S02', 0.4)} kod="S/RES/678 (1990)" baslik="Resolution 678 (1990)" tarih="Adopted by the Security Council on 29 November 1990" satirlar={R678(T('S02', 1, 1.6), b + 0.2)} />});
	}

	// ============ BOLUM 1 ============
	L.push(BK('B1', 'PART ONE', 'The Nineteenth Province', '1990', (t) => ({...temel(kameraKutu(K_BOLUM)), etiketler: [{yer: [47.65, 28.9], metin: 'KUWAIT', o: 1, boyut: 30}]})));
	// S03: borc karti, sonra harita (Rumeyla, eski iddia)
	L.push({bas: SB('S03'), son: TS('S03', 0, 0.3), ciz: (t) => <SayiKarti t={t} bas={SB('S03')} son={TS('S03', 0, 0.3)} ust="IRAQ AFTER THE IRAN-IRAQ WAR, 1988" ogeler={[{bas: T('S03', 0, 0.6), deger: 37, baslangic: 37, onEk: '$', sonEk: ' BILLION+', satir: 'OWED TO ARAB NEIGHBOURS (ESTIMATE)', sure: 0.1}]} />});
	L.push(
		H(TS('S03', 0, 0.3), SS('S03', 0.3), (t) => ({
			...yakin(kam(K_GUNEY, K_KUVEYT, ar(t, T('S03', 1), SS('S03')))),
			isaretler: [{yer: [47.2, 30.05], etiket: 'RUMAILA FIELD', alt: 'STRADDLES THE BORDER', g: ar(t, TK('S03', 1, 'stealing'), TK('S03', 1, 'stealing', 0.6)), yon: 'sol'}],
			etiketler: [
				{yer: [47.6, 29.25], metin: 'KUWAIT', o: 1, boyut: 34},
				{yer: [46.6, 30.75], metin: "IRAQ'S CLAIM: PART OF OTTOMAN BASRA", o: ar(t, T('S03', 2, 0.6), T('S03', 2, 1.2)), boyut: 30, renk: R.altin},
			],
			neon: {IRQ: 1, KWT: 1 + 0 * t},
		}), '1990'),
	);
	// S04: Muhafizlar sinirda; Glaspie tutanagi
	L.push(
		H(SB('S04'), T('S04', 1, 0.2), (t) => ({
			...yakin(kameraKutu(K_KUVEYT)),
			simgeler: [0, 1, 2, 3, 4, 5].map((i) => ({tur: 'tank' as const, yer: [46.75 + i * 0.32, 30.2 + (i % 2) * 0.12] as LL, boy: 52, renk: R.irakOk, o: ar(t, SB('S04', 0.3 + i * 0.25), SB('S04', 0.8 + i * 0.25))})),
			etiketler: [{yer: [47.6, 29.25], metin: 'KUWAIT', o: 1, boyut: 34}, {yer: [47.4, 30.55], metin: 'REPUBLICAN GUARD', o: ar(t, SB('S04', 1), SB('S04', 1.6)), boyut: 28, renk: BEYAZ}],
		}), '1990'),
	);
	{
		const b = T('S04', 1, 0.2);
		L.push({bas: b, son: SS('S04', 0.3), ciz: (t) => <BelgeKarti t={t} bas={b} son={SS('S04', 0.3)} kurum="IRAQI RECORD OF THE MEETING · BAGHDAD" kod="25 JULY 1990" baslik="Saddam Hussein and April Glaspie" tarih="As published by the Iraqi government; disputed by Glaspie as selectively edited" satirlar={[{metin: 'GLASPIE: We have no opinion on the Arab-Arab conflicts, like your border disagreement with Kuwait.', bas: b + 0.6, vurgu: {ifade: 'We have no opinion', bas: b + 1.6}}]} damga={{metin: 'DISPUTED', bas: T('S04', 2, 0.4)}} />});
	}
	// S05: isgal animasyonu
	L.push(
		H(SB('S05'), SS('S05', 0.3), (t) => {
			const isgal = ar(t, T('S05', 1, 0.3), T('S05', 1, 2.4));
			return {
				...temel(kam(K_KUVEYT, K_GUNEY, ar(t, T('S05', 2), SS('S05')))),
				dolgular: {IRQ: 0, KWT: 1 - isgal},
				ekDolgular: [{id: 'KWT', bayrak: 'IRQ', o: isgal}],
				oklar: [
					{noktalar: [[47.0, 30.35], [47.45, 29.9], [47.95, 29.42]], renk: R.irakOk, kalinlik: 14, ilerleme: ar(t, T('S05', 0, 0.6), TS('S05', 0))},
					{noktalar: [[47.75, 30.2], [47.95, 29.75], [48.0, 29.42]], renk: R.irakOk, kalinlik: 12, ilerleme: ar(t, T('S05', 0, 1.0), TS('S05', 0, 0.4))},
					{noktalar: [[47.95, 29.42], [47.75, 28.9], [47.65, 28.55]], renk: R.irakOk, kalinlik: 12, ilerleme: ar(t, T('S05', 1, 1.2), T('S05', 1, 3.2))},
				],
				isaretler: [{yer: YER.kuveyt, etiket: 'KUWAIT CITY', g: 1, yon: 'sag'}],
				etiketler: [{yer: [47.3, 29.15], metin: "IRAQ'S 19TH PROVINCE", o: ar(t, T('S05', 2, 0.5), T('S05', 2, 1.1)), boyut: 34, renk: R.altin}],
			};
		}, '1990'),
	);

	// ============ BOLUM 2 ============
	const isgalAltinda = (k: ReturnType<typeof kameraKutu>, irak = 1): HaritaDurumu => ({...temel(k), dolgular: {IRQ: irak, KWT: 0}, ekDolgular: [{id: 'KWT', bayrak: 'IRQ', o: 1}]});
	L.push(BK('B2', 'PART TWO', 'All Necessary Means', '1990', (t) => isgalAltinda(kameraKutu(K_BOLUM))));
	{
		const b = SB('S06');
		L.push({bas: b, son: T('S06', 0, 3.6), ciz: (t) => <BelgeKarti t={t} bas={b} son={T('S06', 0, 3.6)} kod="S/RES/660 (1990)" baslik="Resolution 660 (1990)" tarih="Adopted by the Security Council on 2 August 1990" satirlar={[{no: '1.', metin: 'Condemns the Iraqi invasion of Kuwait;', bas: b + 0.4}, {no: '2.', metin: 'Demands that Iraq withdraw immediately and unconditionally all its forces to the positions in which they were located on 1 August 1990;', bas: b + 1.0, vurgu: {ifade: 'immediately and unconditionally', bas: TK('S06', 0, 'immediately')}}]} oylama={{bas: b + 1.6, ogeler: [{etiket: 'YES', sayi: 14, renk: R.bmMavi}], not: 'Yemen did not vote.'}} />});
	}
	L.push(V('BushBabaKuveytIsgaliKonusmasi1990', 8, T('S06', 0, 3.6), TS('S06', 0, 0.2), US('President George H. W. Bush, Oval Office, August 1990 · White House')));
	L.push(V('ColKalkaniYigilmasi1990', 6, T('S06', 1), T('S06', 1, 3.2), US('Operation Desert Shield, 1990 · U.S. Army Center of Military History')));
	L.push(V('ColKalkaniYigilmasi1990', 47, T('S06', 1, 3.2), SS('S06', 0.3), US('Operation Desert Shield, 1990 · U.S. Army Center of Military History')));
	// S07: MOTIF - 678
	{
		const b = SB('S07');
		L.push({bas: b, son: SS('S07', 0.4), ciz: (t) => <BelgeKarti t={t} bas={b} son={SS('S07', 0.4)} kod="S/RES/678 (1990)" baslik="Resolution 678 (1990)" tarih="Adopted by the Security Council on 29 November 1990" satirlar={R678(TK('S07', 1, 'all'), b + 0.3)} oylama={{bas: T('S07', 2), ogeler: [{etiket: 'YES', sayi: 12, renk: R.bmMavi}, {etiket: 'NO', sayi: 2, renk: R.irak}, {etiket: 'ABSTAIN', sayi: 1, renk: '#8A94A3'}], not: 'No: Cuba, Yemen. Abstained: China.'}} />});
	}
	// S08: koalisyon bayraklari (Afrika kapagi dili), Schwarzkopf ve Powell
	L.push(
		H(SB('S08'), T('S08', 1, 0.2), (t) => {
			const sira = ['SAU', 'EGY', 'SYR', 'KWT', 'ARE', 'QAT', 'BHR'];
			const d: Record<string, number> = {IRQ: 1};
			sira.forEach((id, i) => (d[id] = ar(t, SB('S08', 0.3 + i * 0.45), SB('S08', 0.9 + i * 0.45))));
			return {
				kamera: kam(K_IRAK, K_BOLGE, ar(t, SB('S08'), SB('S08', 3))),
				dolgular: d,
				neon: {IRQ: 1, KWT: 1, SAU: d.SAU, EGY: d.EGY, SYR: d.SYR},
				etiketler: [{yer: [44, 20.5], metin: 'TO FREE KUWAIT', o: ar(t, T('S08', 0, 4), T('S08', 0, 4.8)), boyut: 44, renk: R.altin}],
			};
		}, '1990'),
	);
	L.push(F('SchwarzkopfResmiPortre1988', T('S08', 1, 0.2), TK('S08', 1, 'above', -0.2), US('Gen. H. Norman Schwarzkopf · DoD photo, 1988'), {odak: [0.5, 0.3], olcekBas: 1.05, olcekSon: 1.15}));
	L.push(F('PowellSchwarzkopfBasinToplantisi1991', TK('S08', 1, 'above', -0.2), SS('S08', 0.3), US('Powell and Schwarzkopf, 1991 · U.S. Navy photo')));

	// ============ BOLUM 3 ============
	L.push(BK('B3', 'PART THREE', 'One Hundred Hours', 'January – February 1991', (t) => isgalAltinda(kameraKutu(K_BOLUM))));
	L.push(F('TomahawkFirlatmaMissouri1991', SB('S09'), T('S09', 0, 2.6), US('USS Missouri fires a Tomahawk, January 1991 · U.S. Navy photo')));
	L.push(V('ColFirtinasiDikeyDerleme1991', 18.6, T('S09', 0, 2.6), T('S09', 0, 4.0), US('Desert Storm · U.S. Marine Corps footage'), true));
	L.push(F('TomahawkWisconsinHavalaniyor1991', T('S09', 0, 4.0), TS('S09', 0, 0.1), US('A Tomahawk leaves USS Wisconsin, January 1991 · DoD photo')));
	L.push(F('F117GorevKalkisi1991', TS('S09', 0, 0.1), TS('S09', 0, 1.5), US('F-117 Nighthawk · U.S. Air Force photo')));
	L.push(V('HavaHarekatiBasliyor1991', 17, TS('S09', 0, 1.5), SS('S09', 0.3), US('AH-64 Apaches, Desert Storm · U.S. Army Center of Military History')));
	// S10: ucaklar Iran'a (Bolum 8'deki gomulu MiG'lerin karsiligi)
	L.push(
		H(SB('S10'), SS('S10', 0.2), (t) => {
			const ucus = (i: number) => ar(t, SB('S10', 0.8 + i * 0.35), SB('S10', 3.6 + i * 0.35));
			const baslar: LL[] = [[44.2, 33.4], [44.4, 35.4], [46.3, 31.0], [47.7, 30.6], [43.5, 33.3], [45.4, 32.5]];
			return {
				...isgalAltinda(kameraKutu(K_IRAN)),
				neon: {IRQ: 1, KWT: 1, IRN: ar(t, SB('S10', 0.4), SB('S10', 1.2))},
				simgeler: baslar.map((p, i) => {
					const r = ucus(i);
					const hedef: LL = [p[0] + 4.6 + (i % 3) * 0.6, p[1] + 0.8 - (i % 2) * 0.6];
					return {tur: 'ucak' as const, yer: [p[0] + (hedef[0] - p[0]) * r, p[1] + (hedef[1] - p[1]) * r] as LL, boy: 64, aci: 80, renk: BEYAZ, o: Math.min(1, r * 6)};
				}),
				etiketler: [
					{yer: [50.6, 35.6], metin: 'IRAN', o: ar(t, SB('S10', 0.4), SB('S10', 1.2)), boyut: 46},
					{yer: [50.2, 32.4], metin: '121 AIRCRAFT', o: ar(t, T('S10', 1, 0.6), T('S10', 1, 1.2)), boyut: 44, renk: R.altin},
				],
			};
		}, '1991'),
	);
	// S11: kara savasi, sol kroşe
	L.push(
		H(SB('S11'), T('S11', 1, 4.0), (t) => ({
			...isgalAltinda(kam(K_GUNEY, K_GUNEY, 0), 0),
			oklar: [
				{noktalar: [[46.9, 28.3], [47.5, 28.95], [47.95, 29.38]], renk: R.koalisyon, kalinlik: 13, ilerleme: ar(t, T('S11', 0, 1.2), T('S11', 0, 3.2))},
				{noktalar: [[46.3, 28.6], [46.9, 29.3], [47.6, 29.6]], renk: R.koalisyon, kalinlik: 11, ilerleme: ar(t, T('S11', 0, 1.6), T('S11', 0, 3.6))},
				{noktalar: SOL_KROSE, renk: BEYAZ, kalinlik: 18, ilerleme: ar(t, T('S11', 1, 0.2), T('S11', 1, 3.6))},
			],
			simgeler: [0, 1, 2, 3].map((i) => ({tur: 'gemi' as const, yer: [48.65 + (i % 2) * 0.28, 29.0 + i * 0.16] as LL, boy: 46, aci: -20, renk: R.koalisyon, o: ar(t, T('S11', 0, 2.4 + i * 0.2), T('S11', 0, 3.0 + i * 0.2))})),
			etiketler: [
				{yer: [43.4, 31.65], metin: '"HAIL MARY"', o: ar(t, TK('S11', 1, 'hail'), TK('S11', 1, 'hail', 0.6)), boyut: 40, renk: R.altin},
			],
		}), '1991'),
	);
	L.push(V('YetmisUcEastingTankSavasi1991', 24.6, T('S11', 1, 4.0), T('S11', 1, 9.2), US('Battle of 73 Easting, 26 February 1991 · U.S. Army Center of Military History')));
	L.push(V('MlrsAtisVeIrakTankEnkazi1991', 5.6, T('S11', 1, 9.2), SS('S11', 2.2), US('Desert Storm, February 1991 · Army University Press')));
	// S12: kurtulus, yanginlar, Olum Otoyolu
	L.push(F('KuveytKurtulusKutlamasi1991', SB('S12'), TS('S12', 0, 0.3), US('Kuwait City, liberation, 1991 · U.S. Navy photo')));
	L.push(F('PetrolYanginlariKuveytSts37Genis1991', TS('S12', 0, 0.3), T('S12', 1, 3.0), US("Smoke from Kuwait's burning oil wells, seen from the Space Shuttle, April 1991 · NASA")));
	L.push(F('F14PetrolYanginlariUzerinde1991', T('S12', 1, 3.0), T('S12', 2), US('F-14 Tomcat over burning oil wells · U.S. Navy photo')));
	L.push(
		H(T('S12', 2), SS('S12', 0.3), (t) => ({
			...yakin(kameraKutu(K_KUVEYT)),
			oklar: [{noktalar: [[47.95, 29.38], [47.72, 29.62], [47.6, 30.0], [47.7, 30.4]], renk: R.irakOk, kalinlik: 10, ilerleme: ar(t, T('S12', 2, 0.2), T('S12', 2, 1.6))}],
			isaretler: [
				{yer: YER.kuveyt, etiket: 'KUWAIT CITY', g: 1, yon: 'sag'},
				{yer: YER.mutla, etiket: 'MUTLA RIDGE', alt: 'HIGHWAY OF DEATH', g: ar(t, T('S12', 2, 1.4), T('S12', 2, 2.0)), yon: 'sol'},
			],
			simgeler: [0, 1, 2].map((i) => ({tur: 'ucak' as const, yer: [47.2 + i * 0.25, 29.95 - i * 0.18] as LL, boy: 44, aci: 130, renk: R.koalisyon, o: ar(t, T('S12', 2, 1.8 + i * 0.2), T('S12', 2, 2.4 + i * 0.2))})),
		}), '1991'),
	);

	// ============ BOLUM 4 ============
	L.push(BK('B4', 'PART FOUR', '150 Miles', 'February – April 1991', (t) => ({...temel(kameraKutu(K_BOLUM)), oklar: [{noktalar: OK_1991, renk: BEYAZ, kalinlik: 15, ilerleme: 1}]})));
	// S13: kapak haritasi: mesafe, 'Why not end it now?', dur cubugu, 100 saat
	L.push(
		H(SB('S13'), SS('S13', 0.3), (t) => ({
			...temel(kam(K_IRAK, [41.0, 28.5, 48.6, 34.6], ar(t, SB('S13'), T('S13', 1)))),
			oklar: [{noktalar: OK_1991, renk: BEYAZ, kalinlik: 15, ilerleme: 1, dur: ar(t, TK('S13', 2, 'stopped'), TK('S13', 2, 'stopped', 0.5))}],
			mesafe: {a: OK_1991[2], b: YER.bagdat, ilerleme: ar(t, SB('S13', 0.4), SB('S13', 2.0)), metin: '150 MILES', o: 1},
			halkalar: [{yer: YER.bagdat, g: 1}],
			isaretler: [{yer: YER.bagdat, etiket: 'BAGHDAD', g: 1, yon: 'ust'}],
			etiketler: [
				{yer: [45.0, 29.0], metin: '"WHY NOT END IT NOW?"', o: pen(t, TK('S13', 1, 'why'), T('S13', 2, 0.4), 0.4), boyut: 42, renk: BEYAZ},
				{yer: [46.6, 30.25], metin: '100 HOURS', o: ar(t, TK('S13', 2, 'hundred'), TK('S13', 2, 'hundred', 0.6)), boyut: 50, renk: R.altin},
			],
		}), '1991'),
	);
	// S14: neden durdular
	L.push(A(SB('S14'), TS('S14', 0, 0.4), "You don't do unnecessary killing if it can be avoided.", 'GEN. COLIN POWELL', 'CHAIRMAN OF THE JOINT CHIEFS, 1991', 'PowellGenelkurmayPortre1989'));
	L.push(A(TS('S14', 0, 0.4), TS('S14', 1, 0.3), 'We did not want to look like butchers who were bent on revenge.', 'BRENT SCOWCROFT', 'NATIONAL SECURITY ADVISER, 1989–1993'));
	{
		const b = TS('S14', 1, 0.3);
		L.push({bas: b, son: SS('S14', 0.4), ciz: (t) => <BelgeKarti t={t} bas={b} son={SS('S14', 0.4)} kod="S/RES/678 (1990)" baslik="Resolution 678 (1990)" tarih="The mandate the coalition read as ending at Kuwait" satirlar={[R678(0, b)[1]].map((s) => ({...s, bas: b + 0.2, vurgu: {ifade: 'co-operating with the Government of Kuwait', bas: TK('S14', 2, 'international')}}))} />});
	}
	// S15: Muhafizlar kacar; Safwan
	L.push(
		H(SB('S15'), T('S15', 1, 0.2), (t) => ({
			...yakin(kameraKutu(K_GUNEY)),
			oklar: [{noktalar: OK_1991, renk: BEYAZ, kalinlik: 15, ilerleme: 1, dur: 1}],
			simgeler: [0, 1, 2, 3, 4].map((i) => {
				const r = ar(t, SB('S15', 0.2 + i * 0.2), SB('S15', 2.6 + i * 0.2));
				return {tur: 'tank' as const, yer: [47.3 - i * 0.25 - r * 1.2, 30.4 + i * 0.05 + r * 1.3] as LL, boy: 46, aci: -40, renk: R.irakOk, o: 1};
			}),
		}), '1991'),
	);
	L.push(V('KaraHarekatiVeSafwan1991', 40.0, T('S15', 1, 0.2), T('S15', 1, 3.2), US('Safwan, 3 March 1991 · U.S. Army Center of Military History')));
	L.push(F('SafwanGorusmeMasasi1991', T('S15', 1, 3.2), T('S15', 2), US('Ceasefire talks at Safwan, 3 March 1991 · U.S. Army photo')));
	L.push(A(T('S15', 2, -0.1), SS('S15', 0.6), 'Not fighters, not bombers.', 'GEN. NORMAN SCHWARZKOPF', 'SAFWAN, 3 MARCH 1991', 'SchwarzkopfResmiPortre1988', undefined, 72));
	// S16: ayaklanmalar
	L.push(
		H(SB('S16'), T('S16', 2), (t) => {
			const guney: LL[] = [YER.basra, YER.nasiriye, YER.amara, YER.necef, YER.kerbela];
			const kuzey: LL[] = [YER.erbil, YER.suleymaniye, YER.duhok, YER.kerkuk];
			const yan = (i: number, kz: boolean) => ar(t, TK('S16', 0, kz ? 'kurdish' : 'uprisings', i * 0.25), TK('S16', 0, kz ? 'kurdish' : 'uprisings', 0.5 + i * 0.25));
			const son = ar(t, T('S16', 1, 0.4), T('S16', 1, 3.0));
			return {
				...temel(kameraKutu(K_IRAK)),
				isaretler: [
					...guney.map((p, i) => ({yer: p, g: yan(i, false) * (1 - son * 0.85), renk: '#FFFFFF', nabiz: (t * 0.8 + i * 0.2) % 1})),
					...kuzey.map((p, i) => ({yer: p, g: yan(i, true) * (1 - son * 0.85), renk: '#FFFFFF', nabiz: (t * 0.8 + i * 0.3) % 1})),
				],
				simgeler: [0, 1, 2].map((i) => ({tur: 'ucak' as const, yer: [44.6 + i * 0.9, 33.0 - i * 0.6] as LL, boy: 40, aci: 150, renk: R.irakOk, o: ar(t, T('S16', 1, 0.2 + i * 0.2), T('S16', 1, 0.8 + i * 0.2))})),
				etiketler: [
					{yer: [46.4, 31.9], metin: 'SHIA SOUTH', o: yan(0, false) * (1 - son), boyut: 30},
					{yer: [44.5, 36.95], metin: 'KURDISH NORTH', o: yan(0, true) * (1 - son), boyut: 30},
				],
			};
		}, '1991'),
	);
	L.push(V('ProvideComfortKurtKamplari1991', 13, TK('S16', 1, 'estimated', -0.4), T('S16', 2), US('Refugee camp, northern Iraq, 1991 · U.S. Army Center of Military History')));
	L.push(A(T('S16', 2), SS('S16', 0.4), 'I think we can be criticized, though, for having encouraged such an uprising.', 'GEN. COLIN POWELL', 'IN A LATER INTERVIEW', 'PowellGenelkurmayPortre1989', 'criticized', 52));
	// S17: 687
	{
		const b = SB('S17');
		L.push({bas: b, son: SS('S17', 0.4), ciz: (t) => <BelgeKarti t={t} bas={b} son={SS('S17', 0.4)} kod="S/RES/687 (1991)" baslik="Resolution 687 (1991)" tarih="Adopted by the Security Council on 3 April 1991" satirlar={[
			{no: '8.', metin: 'Decides that Iraq shall unconditionally accept the destruction, removal, or rendering harmless, under international supervision, of: (a) All chemical and biological weapons ... (b) All ballistic missiles with a range greater than one hundred and fifty kilometres ...', bas: b + 0.3},
			{no: '33.', metin: '... a formal cease-fire is effective between Iraq and Kuwait and the Member States cooperating with Kuwait in accordance with resolution 678 (1990);', bas: T('S17', 1, -0.2), vurgu: {ifade: 'in accordance with resolution 678 (1990)', bas: T('S17', 1, 0.6)}},
		]} />});
	}

	// ============ BOLUM 5 ============
	const ucusaYasak = (t: number, bas: number): HaritaDurumu['seritler'] => [
		{lat0: 36, lat1: 37.6, renk: R.koalisyon, o: 0.38 * ar(t, bas, bas + 1)},
		{lat0: 28.8, lat1: 32, renk: R.koalisyon, o: 0.38 * ar(t, bas + 0.4, bas + 1.4)},
	];
	L.push(BK('B5', 'PART FIVE', 'Twelve Years', '1991 – 2002', (t) => ({...temel(kameraKutu(K_BOLUM)), seritler: ucusaYasak(t, SB('B5'))})));
	L.push(
		H(SB('S18'), SS('S18', 0.3), (t) => ({
			...temel(kameraKutu(K_IRAK)),
			seritler: ucusaYasak(t, SB('S18', -3)),
			simgeler: [0, 1, 2, 3].map((i) => {
				const r = ((t - SB('S18')) * 0.07 + i * 0.25) % 1;
				const kuzey = i % 2 === 0;
				return {tur: 'ucak' as const, yer: [39.5 + r * 8.5, kuzey ? 36.8 : 30.4] as LL, boy: 34, aci: 90, renk: BEYAZ, o: 0.9};
			}),
			etiketler: [
				{yer: [43.3, 36.85], metin: 'NO-FLY ZONE', o: ar(t, SB('S18', 0.5), SB('S18', 1.2)), boyut: 28},
				{yer: [44.6, 30.4], metin: 'NO-FLY ZONE', o: ar(t, SB('S18', 0.9), SB('S18', 1.6)), boyut: 28},
				{yer: [43.0, 33.9], metin: '1998: INSPECTORS LEAVE · 4 DAYS OF STRIKES', o: ar(t, T('S18', 1, 0.3), T('S18', 1, 0.9)), boyut: 28, renk: R.altin},
			],
		}), '1991–2002'),
	);
	L.push(A(SB('S19'), TS('S19', 1, 0.3), "It's a quagmire if you go that far and try to take over Iraq.", 'DICK CHENEY', 'DEFENSE SECRETARY IN 1991 · SPEAKING IN 1994', 'CheneySavunmaBakaniPortre', 'quagmire'));
	L.push(A(TS('S19', 1, 0.3), SS('S19', 0.4), 'Had we gone the invasion route, the United States could conceivably still be an occupying power in a bitterly hostile land.', 'GEORGE H. W. BUSH AND BRENT SCOWCROFT', 'A WORLD TRANSFORMED, 1998', 'BushBabaResmiPortre1989', 'an occupying power in a bitterly hostile land.', 50));
	L.push({bas: SB('S20'), son: T('S20', 0, 2.6), ciz: (t) => <TarihKarti t={t} bas={SB('S20')} son={T('S20', 0, 2.6)} metin="11 SEPTEMBER 2001" />});
	L.push(F('BushOgulResmiPortre2003', T('S20', 0, 2.6), TS('S20', 0, 0.3), US('President George W. Bush · White House photo'), {odak: [0.5, 0.22], olcekBas: 1.0, olcekSon: 1.06}));
	L.push(A(TS('S20', 0, 0.3), SS('S20', 0.4), 'A military campaign very likely would have to be followed by a large-scale, long-term military occupation.', 'BRENT SCOWCROFT', 'AUGUST 2002', undefined, 'large-scale, long-term military occupation.', 54));

	// ============ BOLUM 6 ============
	L.push(BK('B6', 'PART SIX', 'No Automaticity', '2002 – 2003', (t) => ({...temel(kameraKutu(K_BOLUM)), halkalar: [{yer: YER.bagdat, g: 1}]})));
	{
		const b = SB('S21');
		L.push({bas: b, son: SS('S21', 0.4), ciz: (t) => <BelgeKarti t={t} bas={b} son={SS('S21', 0.4)} kod="S/RES/1441 (2002)" baslik="Resolution 1441 (2002)" tarih="Adopted by the Security Council on 8 November 2002" satirlar={[
			{no: '1.', metin: 'Decides that Iraq has been and remains in material breach of its obligations under relevant resolutions, including resolution 687 (1991);', bas: b + 0.4, vurgu: {ifade: 'material breach', bas: TK('S21', 0, 'material')}},
			{no: '2.', metin: 'Decides ... to afford Iraq, by this resolution, a final opportunity to comply with its disarmament obligations;', bas: b + 1.0, vurgu: {ifade: 'a final opportunity', bas: TK('S21', 0, 'final')}},
			{no: '13.', metin: 'Recalls ... that the Council has repeatedly warned Iraq that it will face serious consequences as a result of its continued violations of its obligations;', bas: b + 1.6, vurgu: {ifade: 'serious consequences', bas: TK('S21', 0, 'serious')}},
			{metin: 'No authorization to use [ ] appears in the resolution.', bas: T('S21', 1, 0.2), bos: true},
		]} oylama={{bas: b + 2.2, ogeler: [{etiket: 'YES', sayi: 15, renk: R.bmMavi}]}} />});
	}
	L.push(F('PowellBmSunumuMobilLaboratuvar2003', SB('S22'), TK('S22', 0, 'nine'), US('Slide from Colin Powell’s presentation to the UN, 5 February 2003 · U.S. State Department')));
	L.push(A(TK('S22', 0, 'nine'), T('S22', 1), 'So far, UNMOVIC has found no such weapons.', 'HANS BLIX', 'CHIEF UN WEAPONS INSPECTOR · 14 FEBRUARY 2003'));
	{
		const b = T('S22', 1);
		L.push({bas: b, son: SS('S22', 0.4), ciz: (t) => <BelgeKarti t={t} bas={b} son={SS('S22', 0.4)} kod="DRAFT · 7 MARCH 2003" baslik="Second draft resolution on Iraq" tarih="Sponsored by the United States, the United Kingdom and Spain" satirlar={[{metin: 'Decides that Iraq will have failed to take the final opportunity afforded by resolution 1441 (2002) unless, on or before 17 March 2003, the Council concludes that Iraq has demonstrated full, unconditional, immediate and active cooperation ...', bas: b + 0.4}]} damga={{metin: 'WITHDRAWN · 17 MARCH 2003', bas: TK('S22', 1, 'withdrawn')}} />});
	}
	// S23: ANA FIKIR ANI
	{
		const b = SB('S23');
		const sonBelge = T('S23', 2, 4.0);
		L.push({bas: b, son: sonBelge, ciz: (t) => (
			<AbsoluteFill>
				<BelgeKarti t={t} bas={b} son={sonBelge} kod="S/RES/678 (1990)" baslik="Resolution 678 (1990)" tarih="Adopted by the Security Council on 29 November 1990" satirlar={R678(T('S23', 1, 1.0), b + 0.2)} tarihDamgasi={{metin: 'CITED · MARCH 2003', bas: TK('S23', 1, 'revives')}} x={960} y={560} />
				<BelgeKarti t={t} bas={TK('S23', 1, 'combined')} son={sonBelge} kod="S/RES/687 (1991)" baslik="Resolution 687 (1991)" tarih="3 April 1991" satirlar={[]} x={1320} y={700} olcek={0.5} donus={4} zeminYok />
				<BelgeKarti t={t} bas={TK('S23', 1, 'combined', 0.5)} son={sonBelge} kod="S/RES/1441 (2002)" baslik="Resolution 1441 (2002)" tarih="8 November 2002" satirlar={[]} x={1460} y={820} olcek={0.5} donus={-3} zeminYok />
			</AbsoluteFill>
		)});
		L.push(
			H(sonBelge, SS('S23', 0.3), (t) => ({
				...temel(kameraKutu(K_IRAK)),
				oklar: [
					{noktalar: OK_1991, renk: BEYAZ, kalinlik: 15, ilerleme: 1, dur: 1},
					{noktalar: OK_2003, renk: R.altin, kalinlik: 18, ilerleme: 0.18 + 0.12 * ar(t, sonBelge, SS('S23'))},
				],
				mesafe: {a: OK_1991[2], b: YER.bagdat, ilerleme: 1, metin: '150 MILES', o: 0.85},
				halkalar: [{yer: YER.bagdat, g: 1}],
				etiketler: [{yer: [44.0, 29.0], metin: '"A QUESTION OF WILL"', o: ar(t, TK('S23', 2, 'will', -0.6), TK('S23', 2, 'will')), boyut: 40, renk: R.altin}],
			}), '2003'),
		);
	}

	// ============ BOLUM 7: TURKIYE ============
	const turkiyeTemel = (k: ReturnType<typeof kameraKutu>): HaritaDurumu => ({kamera: k, dolgular: {IRQ: 1, KWT: 1, TUR: 1}, neon: {IRQ: 1, KWT: 1, TUR: 1}});
	L.push(BK('B7', 'PART SEVEN', 'Three Votes', 'Ankara, 1 March 2003', (t) => turkiyeTemel(kameraKutu([28.0, 29.0, 49.0, 42.6]))));
	L.push(
		H(SB('S24'), T('S24', 1, 0.2), (t) => ({
			...turkiyeTemel(kameraKutu(K_TURKIYE)),
			oklar: [{noktalar: KUZEY_CEPHESI, renk: BEYAZ, kalinlik: 14, ilerleme: ar(t, SB('S24', 0.6), SB('S24', 2.8)), kesikli: [26, 18]}],
			isaretler: [{yer: YER.ankara, etiket: 'ANKARA', g: 1, yon: 'sag'}],
			etiketler: [
				{yer: [40.0, 38.2], metin: 'PLANNED NORTHERN FRONT', o: ar(t, SB('S24', 1.6), SB('S24', 2.4)), boyut: 30, renk: BEYAZ},
				{yer: [36.6, 33.6], metin: '83% OF TURKS OPPOSED', o: ar(t, TK('S24', 0, 'eighty'), TK('S24', 0, 'eighty', 0.6)), boyut: 40, renk: R.altin},
			],
		}), '2003'),
	);
	L.push({bas: T('S24', 1, 0.2), son: SS('S24', 0.4), ciz: (t) => <SayiKarti t={t} bas={T('S24', 1, 0.2)} son={SS('S24', 0.4)} ust="THE MOTION SENT TO PARLIAMENT · 25 FEBRUARY 2003" ogeler={[
		{bas: TK('S24', 1, 'sixty'), deger: 62000, satir: 'FOREIGN TROOPS (MAXIMUM)', sure: 1.2},
		{bas: TK('S24', 1, 'fiftyfive'), deger: 255, satir: 'AIRCRAFT', sure: 0.9},
		{bas: TK('S24', 1, 'helicopters', -0.4), deger: 65, satir: 'HELICOPTERS', sure: 0.7},
	]} not="For six months. Washington's offer: a six-billion-dollar package." />});
	L.push({bas: SB('S25'), son: SS('S25', 0.5), ciz: (t) => <OyKarti t={t} bas={SB('S25')} son={SS('S25', 0.5)} cubukBas={TK('S25', 0, 'two')} esikBas={TK('S25', 1, 'threshold')} sonucBas={TK('S25', 1, 'three')} />});
	L.push(
		H(SB('S26'), TK('S26', 1, 'paratroopers', -1.0), (t) => {
			const r = ar(t, TK('S26', 0, 'long', -0.4), TS('S26', 0, -0.4));
			return {
				kamera: kameraKutu(K_BOLGE),
				dolgular: {IRQ: 1, KWT: 1, TUR: 1},
				neon: {IRQ: 1, KWT: 1, TUR: 1},
				oklar: [{noktalar: ROTA_4ID, renk: R.koalisyon, kalinlik: 11, ilerleme: r}],
				simgeler: [0, 1, 2, 3, 4, 5].map((i) => ({tur: 'gemi' as const, yer: [34.6 + (i % 3) * 0.7, 35.4 - Math.floor(i / 3) * 0.7] as LL, boy: 40, aci: 0, renk: BEYAZ, o: ar(t, SB('S26', 0.4 + i * 0.15), SB('S26', 1.0 + i * 0.15)) * (1 - r)})),
				etiketler: [
					{yer: [33.2, 34.0], metin: '~40 SHIPS · 4TH INFANTRY DIVISION', o: ar(t, SB('S26', 1.2), SB('S26', 1.8)) * (1 - r * 0.6), boyut: 26, renk: BEYAZ},
					{yer: [36.2, 29.4], metin: 'SUEZ CANAL', o: ar(t, TK('S26', 0, 'suez'), TK('S26', 0, 'suez', 0.6)), boyut: 26, renk: R.altin},
				],
			};
		}, '2003'),
	);
	L.push(F('C17FilosuHavaIndirmeOncesi2003', TK('S26', 1, 'paratroopers', -1.0), TK('S26', 1, 'turkey', -0.6), US('C-17s before the airborne drop into northern Iraq, March 2003 · U.S. Air Force photo')));
	L.push(
		H(TK('S26', 1, 'turkey', -0.6), SS('S26', 0.3), (t) => ({
			...turkiyeTemel(kameraKutu(K_TURKIYE)),
			dolgular: {IRQ: 1, KWT: 1, TUR: 1 - 0.35 * ar(t, TK('S26', 1, 'cooled'), SS('S26'))},
			etiketler: [{yer: [36.0, 33.6], metin: 'AID PACKAGE WITHDRAWN', o: ar(t, TK('S26', 1, 'aid'), TK('S26', 1, 'aid', 0.6)), boyut: 34, renk: R.altin}],
		}), '2003'),
	);

	// ============ BOLUM 8: BAGDAT ============
	L.push(BK('B8', 'PART EIGHT', 'Baghdad', 'March – May 2003', (t) => ({...temel(kameraKutu(K_BOLUM)), oklar: [{noktalar: OK_1991, renk: BEYAZ, kalinlik: 15, ilerleme: 1, dur: 1, opaklik: 0.6}], halkalar: [{yer: YER.bagdat, g: 1}]})));
	L.push(F('FranksResmiPortre', SB('S27'), TK('S27', 0, 'twelve', -0.2), US('Gen. Tommy Franks · DoD photo'), {odak: [0.5, 0.3], olcekBas: 1.04, olcekSon: 1.14}));
	L.push(F('FranksBagdatHavalimani2003', TK('S27', 0, 'twelve', -0.2), T('S27', 1), US('Franks in Baghdad, April 2003 · U.S. Air Force photo')));
	L.push(F('RumsfeldFranksPentagon2003', T('S27', 1), TK('S27', 1, 'ground', -0.2), US('Rumsfeld and Franks at the Pentagon, 5 March 2003 · DoD photo')));
	L.push({bas: TK('S27', 1, 'ground', -0.2), son: SS('S27', 0.4), ciz: (t) => <SayiKarti t={t} bas={TK('S27', 1, 'ground', -0.2)} son={SS('S27', 0.4)} ust="THE INVADING GROUND FORCE" ogeler={[{bas: TK('S27', 1, 'roughly'), deger: 50, sonEk: '%', satir: 'ROUGHLY HALF THE SIZE OF THE 1991 FORCE', sure: 1.0}]} />});
	L.push(
		H(SB('S28'), TK('S28', 1, 'fifth', -0.3), (t) => ({
			...temel(kameraKutu(K_IRAK)),
			oklar: [
				{noktalar: OK_1991, renk: BEYAZ, kalinlik: 15, ilerleme: 1, dur: 1, opaklik: 0.55},
				{noktalar: OK_2003, renk: R.altin, kalinlik: 18, ilerleme: ar(t, T('S28', 1, 0.2), TK('S28', 1, 'fifth', -0.4))},
			],
			isaretler: [{yer: YER.bagdat, etiket: 'BAGHDAD', g: 1, yon: 'ust'}, {yer: YER.kuveyt, etiket: 'KUWAIT', g: ar(t, T('S28', 1), T('S28', 1, 0.6)), yon: 'sag'}],
			halkalar: [{yer: YER.bagdat, g: ar(t, SB('S28'), SB('S28', 0.6))}],
		}), '2003'),
	);
	L.push(V('ThunderRunZaferTakiBagdat2003', 14, TK('S28', 1, 'fifth', -0.3), TK('S28', 1, 'ninth', -0.2), US("'Thunder run', Baghdad, April 2003 · U.S. Army footage")));
	L.push(F('DenizPiyadeTankiBagdatSokagi2003', TK('S28', 1, 'ninth', -0.2), SS('S28', 1.2), US('U.S. Marines in Baghdad, April 2003 · U.S. Marine Corps photo')));
	// S29: gomulu MiG-25'ler (kanal sahibinin istedigi sahne)
	L.push(
		H(SB('S29'), TS('S29', 0, 0.4), (t) => ({
			...temel(kameraKutu(K_IRAN)),
			neon: {IRQ: 1, KWT: 1, IRN: 1},
			simgeler: [0, 1, 2, 3].map((i) => {
				const r = ar(t, SB('S29', 0.2 + i * 0.2), SB('S29', 2.0 + i * 0.2));
				return {tur: 'ucak' as const, yer: [44.0 + i * 0.4 + r * 4.8, 33.4 - i * 0.5 + r * 0.4] as LL, boy: 40, aci: 80, renk: BEYAZ, o: (1 - ar(t, T('S29', 0, 2.2), T('S29', 0, 2.8))) * Math.min(1, r * 6)};
			}),
			isaretler: [{yer: YER.takaddum, etiket: 'AL TAQADDUM', g: ar(t, T('S29', 0, 2.4), T('S29', 0, 3.0)), yon: 'sol'}],
			etiketler: [{yer: [49.6, 34.2], metin: '1991: TO IRAN', o: pen(t, SB('S29', 0.6), T('S29', 0, 2.4), 0.4), boyut: 32}, {yer: [50.6, 35.8], metin: 'IRAN', o: 1, boyut: 40}],
		}), '2003'),
	);
	L.push(F('GomuluMig25KaziCalismasi2003', TS('S29', 0, 0.4), TK('S29', 1, 'least'), 'A buried Iraqi MiG-25 at Al Taqaddum, July 2003 · U.S. Air Force photo by MSgt T. Collins · public domain', {cerceveli: true}));
	L.push(F('GomuluMig25KumdanCikariliyor2003', TK('S29', 1, 'least'), T('S29', 2), 'Pulled from the sand, July 2003 · U.S. Air Force photo by MSgt T. Collins · public domain', {cerceveli: true}));
	L.push(F('GomuluMig25TirlaTasiniyor2003', T('S29', 2), TK('S29', 2, 'absence', -0.3), 'A recovered MiG-25 is hauled away, 2003 · U.S. Air Force photo by MSgt T. Collins · public domain', {cerceveli: true}));
	L.push(A(TK('S29', 2, 'absence', -0.3), SS('S29', 1.4), 'The absence of evidence is not evidence of absence.', 'DONALD RUMSFELD', 'U.S. DEFENSE SECRETARY, 2003', 'RumsfeldResmiPortre', undefined, 62));
	L.push(F('BushOgulAbrahamLincolnKonusma2003', SB('S30'), TK('S30', 0, 'behind', -0.2), US('President Bush aboard USS Abraham Lincoln, 1 May 2003 · U.S. Navy photo')));
	L.push(F('MissionAccomplishedPankarti2003', TK('S30', 0, 'behind', -0.2), T('S30', 1), US('The banner, USS Abraham Lincoln, May 2003 · U.S. Navy photo')));
	L.push({bas: T('S30', 1), son: SS('S30', 1.4), ciz: (t) => <SayiKarti t={t} bas={T('S30', 1)} son={SS('S30', 1.4)} ust="AMERICAN MILITARY DEATHS IN IRAQ" ogeler={[
		{bas: T('S30', 1, 0.2), deger: 139, satir: 'ON 1 MAY 2003', sure: 1.0},
		{bas: TK('S30', 1, '4493', -0.4), deger: 4493, baslangic: 139, satir: 'BY DECEMBER 2011', renk: R.irak, sure: 2.4},
	]} not="Source: U.S. Department of Defense" />});

	// ============ BOLUM 9: SULEYMANIYE ============
	const kuzeyTemel = (t: number): HaritaDurumu => ({
		kamera: kameraKutu(K_KUZEY),
		dolgular: {IRQ: 1, TUR: 1},
		neon: {IRQ: 1, TUR: 1},
		isaretler: [
			{yer: YER.suleymaniye, etiket: 'SULAYMANIYAH', g: 1, yon: 'sag', nabiz: (t * 0.7) % 1},
			{yer: YER.kerkuk, etiket: 'KIRKUK', g: 1, yon: 'sol'},
		],
	});
	L.push(BK('B9', 'PART NINE', 'Sulaymaniyah', '4 July 2003', (t) => ({...kuzeyTemel(t), kamera: kameraKutu([35.6, 33.6, 47.8, 38.2])})));
	L.push(H(SB('S31'), TK('S31', 0, 'eleven', -0.2), (t) => kuzeyTemel(t), '2003'));
	L.push({bas: TK('S31', 0, 'eleven', -0.2), son: T('S31', 1), ciz: (t) => <SayiKarti t={t} bas={TK('S31', 0, 'eleven', -0.2)} son={T('S31', 1)} ust="SULAYMANIYAH · 4 JULY 2003" ogeler={[
		{bas: TK('S31', 0, 'eleven'), deger: 11, satir: 'TURKISH SOLDIERS DETAINED AND HOODED', sure: 0.8},
		{bas: TK('S31', 0, 'sixty', -0.3), deger: 60, sonEk: ' HOURS', satir: 'UNTIL THEIR RELEASE (ABOUT)', sure: 1.0},
	]} />});
	L.push(A(T('S31', 1), TK('S31', 1, 'turkey', -0.2), 'The military acted on reports of disturbing activities.', 'U.S. STATE DEPARTMENT', 'JULY 2003 · NO EVIDENCE WAS EVER MADE PUBLIC', undefined, undefined, 60));
	L.push(A(TK('S31', 1, 'turkey', -0.2), T('S31', 2), 'The biggest crisis of confidence between Turkish and American forces.', "TURKEY'S CHIEF OF THE GENERAL STAFF", 'GEN. HILMI ÖZKÖK · JULY 2003', undefined, undefined, 60));
	{
		const b = T('S31', 2);
		L.push({bas: b, son: SS('S31', 0.4), ciz: (t) => <BelgeKarti t={t} bas={b} son={SS('S31', 0.4)} kurum="JOINT U.S.-TURKISH STATEMENT" kod="15 JULY 2003" baslik="The Sulaymaniyah incident" tarih="Issued after a joint inquiry" satirlar={[
			{metin: 'The US side noted the Turkish concerns related to the kind of treatment its military personnel were subjected to during the unfortunate incident.', bas: b + 0.4},
			{metin: 'The Turkish side noted the US expressions of concern about reported activities of Turkish personnel in northern Iraq.', bas: b + 1.0},
			{metin: 'Both sides expressed regret that this incident occurred between allied troops and the custodial treatment of the Turkish soldiers.', bas: b + 1.6, vurgu: {ifade: 'expressed regret', bas: TK('S31', 2, 'expressed')}},
		]} damga={{metin: 'NO FORMAL APOLOGY', bas: TK('S31', 2, 'apology'), renk: R.bmMaviKoyu}} />});
	}

	// ============ BOLUM 10: ISGALCI GUC ============
	L.push(BK('B10', 'PART TEN', 'Occupying Power', '2003 – 2011', (t) => ({...temel(kameraKutu(K_BOLUM)), oklar: [{noktalar: OK_2003, renk: R.altin, kalinlik: 18, ilerleme: 1}], halkalar: [{yer: YER.bagdat, g: 1}]})));
	L.push(
		H(SB('S32'), T('S32', 1), (t) => ({
			...temel(kameraKutu(K_IRAK)),
			isaretler: ([[43.6, 33.34], [44.2, 34.6], [42.4, 34.1], [45.1, 32.4], [43.4, 35.9], [46.4, 31.4], [41.9, 32.6]] as LL[]).map((p, i) => ({yer: p, g: ar(t, SB('S32', 0.4 + i * 0.4), SB('S32', 0.9 + i * 0.4)) * (1 - 0.6 * ar(t, T('S32', 0, 4.0), T('S32', 0, 5.0))), renk: '#C9D2DC', nabiz: 0})),
			etiketler: [{yer: [43.8, 30.3], metin: 'WEAPONS OF MASS DESTRUCTION: NONE FOUND', o: ar(t, SB('S32', 3.6), SB('S32', 4.3)), boyut: 32, renk: R.altin}],
		}), '2003–2004'),
	);
	L.push(A(T('S32', 1), SS('S32', 0.4), 'We were almost all wrong.', 'DAVID KAY', 'HEAD OF THE U.S. WEAPONS SEARCH · SENATE, JANUARY 2004', undefined, undefined, 74));
	{
		const b = SB('S33');
		const s = TS('S33', 0, 0.4);
		L.push({bas: b, son: s, ciz: (t) => <BelgeKarti t={t} bas={b} son={s} kod="S/RES/1483 (2003)" baslik="Resolution 1483 (2003)" tarih="Adopted by the Security Council on 22 May 2003" satirlar={[{metin: 'Recognizing the specific authorities, responsibilities, and obligations under applicable international law of these states as occupying powers under unified command ...', bas: b + 0.3, vurgu: {ifade: 'occupying powers', bas: TK('S33', 0, 'occupying')}}, {metin: 'Bush and Scowcroft, 1998: "... still be an occupying power in a bitterly hostile land."', bas: TK('S33', 0, '1998', -0.3), vurgu: {ifade: 'an occupying power', bas: TK('S33', 0, 'same')}}]} />});
	}
	L.push(V('BagdatSokaktaBradley2003', 2, TS('S33', 0, 0.4), TK('S33', 1, 'britain', -0.2), US('Baghdad, 2003 · U.S. Army footage')));
	L.push(A(TK('S33', 1, 'britain', -0.2), TS('S33', 1, 0.4), 'A significant effect on the alienation of the Sunni community and the development of an insurgency.', 'THE IRAQ INQUIRY', 'UNITED KINGDOM, 2016 · ON DISSOLVING THE IRAQI ARMY', undefined, undefined, 54));
	L.push(
		H(TS('S33', 1, 0.4), SS('S33', 0.3), (t) => ({
			...temel(kameraKutu(K_IRAK)),
			oklar: [{noktalar: [[44.38, 33.13], [45.0, 31.95], [46.45, 31.0], [47.75, 29.95]], renk: R.koalisyon, kalinlik: 13, ilerleme: ar(t, TK('S33', 2, 'december', -0.3), SS('S33', -0.2))}],
			etiketler: [
				{yer: [43.2, 34.9], metin: '~120,000 CIVILIANS KILLED BY VIOLENCE (IRAQ BODY COUNT)', o: ar(t, TK('S33', 2, 'iraq'), TK('S33', 2, 'iraq', 0.6)), boyut: 26, renk: BEYAZ},
				{yer: [43.2, 35.5], metin: 'SURVEYS: HUNDREDS OF THOUSANDS OF DEATHS', o: ar(t, TK('S33', 2, 'household'), TK('S33', 2, 'household', 0.6)), boyut: 26, renk: BEYAZ},
				{yer: [46.6, 29.3], metin: 'DECEMBER 2011', o: ar(t, TK('S33', 2, 'december'), TK('S33', 2, 'december', 0.6)), boyut: 32, renk: R.altin},
			],
		}), '2003–2011'),
	);
	L.push(A(SB('S34'), TS('S34', 0, 0.2), 'From the charter point of view, it was illegal.', 'KOFI ANNAN', 'UN SECRETARY-GENERAL · BBC, SEPTEMBER 2004', undefined, 'illegal.', 70));
	L.push(A(TS('S34', 0, 0.2), T('S34', 1, 3.4), 'Military action at that time was not a last resort.', 'THE IRAQ INQUIRY (CHILCOT)', 'UNITED KINGDOM, 6 JULY 2016 · IT DID NOT RULE ON LEGALITY', undefined, 'not a last resort.', 66));
	L.push(A(T('S34', 1, 3.4), SS('S34', 0.4), "It's a blot.", 'COLIN POWELL', 'ON HIS UN SPEECH · ABC NEWS, SEPTEMBER 2005 · PICTURED IN 1989', 'PowellGenelkurmayPortre1989', undefined, 96));
	L.push(A(SB('S35'), SS('S35', 1.0), 'After 2003, I never heard that criticism again.', 'ROBERT GATES', 'DEPUTY NATIONAL SECURITY ADVISER IN 1991', undefined, undefined, 74));
	// S36: kapanis (Kural 17: kapak haritasi)
	{
		const b = SB('S36');
		const s = SS('S36', 0);
		L.push(
			H(b, s + 12, (t) => ({
				...temel(kam(K_IRAK, [40.0, 27.6, 49.4, 36.4], ar(t, b, s))),
				oklar: [
					{noktalar: OK_1991, renk: BEYAZ, kalinlik: 15, ilerleme: ar(t, b, b + 1.6), dur: ar(t, TK('S36', 0, 'stopped'), TK('S36', 0, 'stopped', 0.5))},
					{noktalar: OK_2003, renk: R.altin, kalinlik: 18, ilerleme: ar(t, T('S36', 1, 0.2), TS('S36', 1, 0.2))},
				],
				halkalar: [{yer: YER.bagdat, g: 1}],
				isaretler: [{yer: YER.bagdat, etiket: 'BAGHDAD', g: 1, yon: 'ust'}],
			}), undefined),
		);
		// 'all necessary means' son kez belirir ve soner
		L.push({bas: T('S36', 0, 0.2), son: TS('S36', 0, 0.4), giris: 0.8, cikis: 0.8, ciz: (t) => (
			<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
				<div style={{marginTop: 640, fontFamily: Y.baslik, fontWeight: 800, fontSize: 64, color: R.kontur, background: R.altin, padding: '6px 26px', borderRadius: 8, boxShadow: '0 10px 30px rgba(0,0,0,0.5)'}}>all necessary means</div>
			</AbsoluteFill>
		)});
	}
	return L;
};
