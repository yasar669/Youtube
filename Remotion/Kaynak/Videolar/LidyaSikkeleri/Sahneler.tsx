// Lidya sikkeleri videosunun sahneleri. Her sahne, anlatimdaki cumle baslangic karelerini (c) alir;
// boylece gorseller anlatimla eszamanli ilerler. Sahne kimlikleri Senaryo.json ile aynidir.
import React from 'react';
import {AbsoluteFill, Img, useCurrentFrame} from 'remotion';
import {renkler, yaziTipleri} from '../../Ortak/Video/Kimlik';
import {gorunurluk, ilerleme} from '../../Ortak/Video/Anim';
import {Harita, HaritaVerisi} from '../../Ortak/Video/Harita';
import {MetinKarti} from '../../Ortak/Video/MetinKarti';
import {SayiKarti} from '../../Ortak/Video/SayiKarti';
import {ZamanCizelgesi} from '../../Ortak/Video/ZamanCizelgesi';
import {Damga} from '../../Ortak/Video/Damga';
import {EserSahnesi} from '../../Ortak/Video/EserSahnesi';
import DoguAkdeniz from '../../../Public/Ortak/Harita/DoguAkdeniz.json';
import {Aritma, gorsel, KralSirasi, KulceYigini, KuramKartlari, Ok, OranCubugu, Sikke, SikkeIzgarasi, StaterBolunmesi, Tutulma, UstuCizili, Yazi} from './Parcalar';

const veri = DoguAkdeniz as unknown as HaritaVerisi;
export type SahneProps = {c: number[]; sure: number};
type Sahne = React.FC<SahneProps>;

const KUNYE = {
	bm: 'Photo: ArchaiOptix, CC BY-SA 4.0 · British Museum',
	cng: 'Photo: Classical Numismatic Group, CC BY-SA 3.0',
	jastrow: 'Photo: Jastrow, CC BY 2.5',
	cleveland: 'Cleveland Museum of Art, CC0',
	darik: 'Photo: Deflim, public domain',
	landon: 'Photo: Mark Landon, CC BY 4.0',
	efes: 'Library of Congress, Matson Collection, public domain',
	myson: 'Amphora by Myson, Louvre G 197 · photo public domain',
	harita: 'Map data: Natural Earth · places: Pleiades, CC BY 3.0',
};

const Kunye: React.FC<{metin: string}> = ({metin}) => {
	const kare = useCurrentFrame();
	return (
		<div style={{position: 'absolute', left: 48, bottom: 30, fontFamily: yaziTipleri.metin, fontSize: 22, color: renkler.murekkepYumusak, opacity: 0.85 * gorunurluk(kare, 6, 12), textShadow: `0 0 6px ${renkler.kagit}`}}>
			{metin}
		</div>
	);
};

// Haritanin ustundeki yari saydam kagit panel (sayi ve metin icin)
const Panel: React.FC<{bas: number; children: React.ReactNode; bitis?: number}> = ({bas, children, bitis}) => {
	const kare = useCurrentFrame();
	const g = gorunurluk(kare, bas, 14, bitis);
	if (g <= 0) return null;
	return <AbsoluteFill style={{background: `rgba(242, 234, 214, ${0.95 * g})`, opacity: g}}>{children}</AbsoluteFill>;
};

const S = (c: number[], i: number) => c[i] ?? 0;

// Bir yazinin ustune cekilen kirmizi cizgi (curutulen tarih)
const CizgiCek: React.FC<{x: number; y: number; genislik: number; bas: number}> = ({x, y, genislik, bas}) => {
	const kare = useCurrentFrame();
	const t = ilerleme(kare, bas, 14);
	if (t <= 0) return null;
	return <div style={{position: 'absolute', left: x, top: y, width: genislik * t, height: 7, background: renkler.crimson, transform: 'rotate(-4deg)'}} />;
};

// Ortak harita kurulumu: bu videonun haritalari ayni renk duzenini kullanir
const HaritaV: React.FC<React.ComponentProps<typeof Harita>> = (p) => <Harita nehirler={['Kiz?lirmak', 'Byk Menderes']} {...p} />;

const LIDYA_CEKIRDEK = [[27.2, 38.9], [28.3, 39.2], [29.3, 39.0], [29.5, 38.4], [28.9, 37.9], [28.0, 37.9], [27.4, 38.1], [27.1, 38.5]];
// Kroisos'un ulkesi (Herodot 1.28: Halys'in batisindaki halklar; Kilikya ve Likya haric). Dogu siniri Halys'in
// agzindan Kirikkale dirsegine kadar nehir verisinin kendisini izler; bati ve kuzey sinirlari denizde kalir ve
// Canakkale ile Istanbul bogazlarinin orta hattindan gecer (Trakya disarida). Adalar 'anakara' kirpmasiyla disarida kalir.
const HALYS = veri.nehirler.find((n) => n.ad.startsWith('Kiz'))!.cizgiler[0];
const HALYS_DIRSEK = HALYS.findIndex((p) => Math.abs(p[0] - 33.45) < 0.006 && Math.abs(p[1] - 39.33) < 0.006);
const KROISOS_ULKESI = [
	// Ege, Canakkale Bogazi, Marmara, Istanbul Bogazi ve Karadeniz (deniz uzerinde, gorunmez)
	[27.0, 36.45], [26.2, 37.2], [25.7, 38.4], [25.6, 39.6], [26.0, 39.97], [26.25, 40.04], [26.3, 40.07], [26.328, 40.1], [26.372, 40.13],
	[26.383, 40.16], [26.377, 40.19], [26.455, 40.22], [26.496, 40.25], [26.536, 40.28], [26.589, 40.31], [26.627, 40.34], [26.657, 40.37],
	[26.68, 40.4], [26.85, 40.46], [27.4, 40.68], [28.3, 40.78], [28.85, 40.9], [28.966, 40.985], [29.004, 41.01], [29.006, 41.035],
	[29.042, 41.06], [29.058, 41.085], [29.07, 41.11], [29.078, 41.135], [29.06, 41.16], [29.091, 41.185], [29.112, 41.21], [29.16, 41.235],
	[29.25, 41.3], [30.2, 41.45], [31.5, 41.55], [32.5, 41.95], [33.8, 42.2], [35.1, 42.25], [35.95, 41.95], [35.92, 41.8],
	// Halys: agizdan dirsege
	...HALYS.slice(HALYS_DIRSEK).reverse(),
	// Dirsekten Toroslara, Pamfilya ve Karya kiyilari icerde, Likya disarida
	[33.3, 38.8], [33.15, 38.2], [33.0, 37.6], [31.8, 37.1], [30.3, 37.0], [29.4, 37.0], [28.75, 36.72], [28.2, 36.45],
];

// ---------------------------------------------------------------- Giris
const S01: Sahne = ({c, sure}) => {
	const kare = useCurrentFrame();
	const isik = -400 + ((kare % 240) / 240) * 2700;
	return (
		<AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 30%, rgba(30,18,4,${0.55 * gorunurluk(kare, 0, 30)}) 100%)`}}>
			<div style={{position: 'absolute', inset: 0, transform: `scale(${1 + 0.08 * ilerleme(kare, 0, sure, (v) => v)})`}}>
				<Sikke ad="LidyaAslanOnYuz" genislik={760} x={960} y={500} bas={4} donus={-4} />
				<div style={{position: 'absolute', left: isik, top: 0, width: 260, height: 1080, background: 'linear-gradient(90deg, rgba(255,240,200,0), rgba(255,240,200,0.16), rgba(255,240,200,0))', transform: 'skewX(-18deg)', mixBlendMode: 'screen'}} />
			</div>
			<Yazi metin="≈ 4.7 g" x={1480} y={330} bas={S(c, 1)} tur="baslik" boyut={64} />
			<Yazi metin="2,500+ years old" x={1480} y={410} bas={S(c, 1) + 20} tur="metin" boyut={40} renk={renkler.murekkepYumusak} />
			<Yazi metin="the lion of the Lydian kings" x={960} y={920} bas={S(c, 2)} tur="italik" boyut={46} />
			<Kunye metin={KUNYE.bm} />
		</AbsoluteFill>
	);
};

const S02: Sahne = ({c, sure}) => (
	<AbsoluteFill>
		<HaritaV
			veri={veri}
			kamera={[
				{kare: 0, deger: [30, 37.5, 1.45]},
				{kare: Math.round(sure * 0.45), deger: [29.0, 38.6, 5.2]},
			]}
			yazilar={[
				{metin: 'Mediterranean Sea', lon: 23.5, lat: 34.5, bas: 8, italik: true, boyut: 40, renk: renkler.petrol, aralik: 0.2},
				{metin: 'TURKEY TODAY', lon: 32.5, lat: 39.2, bas: 30, boyut: 44, renk: renkler.murekkepYumusak, bitis: S(c, 2)},
				{metin: 'LYDIA', lon: 28.4, lat: 38.7, bas: S(c, 0) + 60, boyut: 70},
			]}
			bolgeler={[{poligon: LIDYA_CEKIRDEK, bas: S(c, 0) + 50, sure: 30, desen: 'tarama'}]}
		/>
		<Panel bas={S(c, 2)}>
			<MetinKarti ust="YASAR NIGIZ" satirlar={['The Lost Kingdom', 'Where Coins Were Born']} bas={S(c, 2) + 6} boyut={104} aralik={12} />
		</Panel>
		<Kunye metin={KUNYE.harita} />
	</AbsoluteFill>
);

// ---------------------------------------------------------------- Bolum kartlari
const bolumKarti = (ust: string, satir: string): Sahne =>
	function BolumKarti() {
		return <MetinKarti ust={ust} satirlar={[satir]} bas={2} boyut={110} />;
	};

// ---------------------------------------------------------------- Bolum 1
const S03: Sahne = ({c, sure}) => (
	<AbsoluteFill>
		<HaritaV
			veri={veri}
			kamera={[
				{kare: 0, deger: [28.4, 38.5, 11]},
				{kare: sure, deger: [27.95, 38.48, 14]},
			]}
			bolgeler={[{poligon: LIDYA_CEKIRDEK, bas: 0, sure: 20, desen: 'tarama'}]}
			rotalar={[{noktalar: [[27.15, 38.46], [27.6, 38.5], [28.02, 38.49]], bas: S(c, 1) + 30, sure: 30, kesikli: true, ok: false, renk: renkler.murekkep, kalinlik: 4}]}
			yerler={[{ad: 'Sardis', tur: 'baskent', bas: S(c, 1), vurgu: true}]}
			yazilar={[
				{metin: 'LYDIA', lon: 28.75, lat: 38.85, bas: 0, boyut: 70},
				{metin: 'Aegean Sea', lon: 26.45, lat: 38.0, bas: 10, italik: true, boyut: 38, renk: renkler.petrol, aralik: 0.2},
				{metin: '≈ 75 km', lon: 27.58, lat: 38.6, bas: S(c, 1) + 50, boyut: 40, renk: renkler.murekkep},
				{metin: 'Mount Tmolus', lon: 28.12, lat: 38.27, bas: S(c, 2), boyut: 34, italik: true, renk: renkler.murekkepYumusak, aralik: 0.08},
				{metin: 'plain of the Hermus', lon: 28.35, lat: 38.66, bas: S(c, 2) + 25, boyut: 34, italik: true, renk: renkler.petrol, aralik: 0.08},
			]}
		/>
		<Yazi metin="approximate core of Lydia" x={1872} y={1040} bas={20} hiza="sag" boyut={24} renk={renkler.murekkepYumusak} />
		<Kunye metin={KUNYE.harita} />
	</AbsoluteFill>
);

const S04: Sahne = ({c, sure}) => {
	const kare = useCurrentFrame();
	return (
		<AbsoluteFill>
			<EserSahnesi sure={sure} olcek={[1.05, 1.16]} kayma={[0, 0, -60, -20]} gorseller={[{kaynak: gorsel('SardesArtemisTapinagi.jpg'), genislik: 1920, x: 0.5, y: 0.5}]} />
			<div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(20,14,6,0.75) 100%)'}} />
			<div style={{position: 'absolute', left: 150, right: 150, bottom: 120, opacity: gorunurluk(kare, 12, 18), fontFamily: yaziTipleri.baslikItalik, fontStyle: 'italic', fontSize: 52, lineHeight: 1.25, color: '#F7EFDC', textAlign: 'center'}}>
				&ldquo;the river Pactolus, which flows through the marketplace carrying down gold dust from Tmolus&rdquo;
				<div style={{fontFamily: yaziTipleri.metin, fontStyle: 'normal', fontSize: 30, marginTop: 18, opacity: 0.85}}>Herodotus, Histories 5.101 (trans. A. D. Godley)</div>
			</div>
			<Yazi metin="Sardis today: the Temple of Artemis below Mount Tmolus" x={960} y={70} bas={4} bitis={S(c, 1)} boyut={30} renk="#F7EFDC" tur="metin" />
			<div style={{position: 'absolute', left: 48, bottom: 30, fontFamily: yaziTipleri.metin, fontSize: 22, color: '#F7EFDC', opacity: 0.8}}>{KUNYE.landon}</div>
		</AbsoluteFill>
	);
};

const S05: Sahne = ({c}) => (
	<AbsoluteFill>
		<ZamanCizelgesi
			baslik="THE MERMNAD DYNASTY"
			aralik={[{kare: 0, deger: [-720, -500]}]}
			adim={50}
			eksenY={0.4}
			cizimBas={0}
			cizimSure={30}
			donemler={[{bas: -680, son: -546, etiket: 'Mermnads', renk: renkler.kum, gorunmeBas: 20}]}
			olaylar={[
				{yil: -680, etiket: 'c. 680 BC', bas: 24, konum: 'ust', yukseklik: 70},
				{yil: -546, etiket: '540s BC', bas: 34, konum: 'ust', yukseklik: 70},
			]}
		/>
		<KralSirasi bas={S(c, 1) + 20} aralik={22} vurguGyges={S(c, 2)} />
		<Yazi metin="named in the inscriptions of Ashurbanipal of Assyria" x={960} y={890} bas={S(c, 2) + 40} tur="italik" boyut={42} renk={renkler.crimson} />
	</AbsoluteFill>
);

const S06: Sahne = ({c, sure}) => (
	<AbsoluteFill>
		<HaritaV
			veri={veri}
			kamera={[
				{kare: 0, deger: [30.0, 38.8, 4.4]},
				{kare: S(c, 1), deger: [33.5, 39.3, 3.4]},
			]}
			bolgeler={[{poligon: KROISOS_ULKESI, bas: 0, sure: 40, desen: 'tarama', anakara: true}]}
			yerler={[{ad: 'Sardis', tur: 'baskent', bas: 0}]}
			yazilar={[
				{metin: 'LYDIA', lon: 30.5, lat: 39.4, bas: 10, boyut: 64},
				{metin: 'MEDES', lon: 39.5, lat: 39.0, bas: S(c, 1), boyut: 64, renk: renkler.murekkepYumusak},
				{metin: 'Halys River', lon: 35.6, lat: 39.4, bas: S(c, 1) + 20, boyut: 32, italik: true, renk: renkler.petrol, aralik: 0.08},
			]}
		/>
		<Tutulma bas={S(c, 1) + 90} sure={Math.max(180, sure - S(c, 1) - 90)} />
		<Yazi metin="28 May 585 BC" x={960} y={760} bas={S(c, 1) + 100 + Math.round(0.6 * Math.max(180, sure - S(c, 1) - 90)) + 10} tur="baslik" boyut={84} renk="#F7EFDC" />
		<Yazi metin="date of the eclipse, by modern astronomy" x={960} y={840} bas={S(c, 1) + 130 + Math.round(0.6 * Math.max(180, sure - S(c, 1) - 90))} tur="metin" boyut={34} renk="#E6DABD" />
	</AbsoluteFill>
);

// ---------------------------------------------------------------- Bolum 2
const S07: Sahne = ({c, sure}) => {
	const kare = useCurrentFrame();
	const fotoGor = gorunurluk(kare, 0, 16, S(c, 1));
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{opacity: fotoGor}}>
				<EserSahnesi sure={S(c, 1)} olcek={[1.02, 1.1]} gorseller={[{kaynak: gorsel('EfesArtemision.jpg'), genislik: 1920, x: 0.5, y: 0.5}]} />
				<div style={{position: 'absolute', inset: 0, background: 'rgba(60, 45, 20, 0.25)', mixBlendMode: 'multiply'}} />
				<Yazi metin="The site of the Temple of Artemis, Ephesus" x={960} y={980} bas={8} tur="italik" boyut={40} renk="#F7EFDC" />
				<Yazi metin="1904–1905 · excavations led by David Hogarth" x={960} y={110} bas={20} tur="etiket" boyut={36} renk="#F7EFDC" />
				<div style={{position: 'absolute', left: 48, bottom: 30, fontFamily: yaziTipleri.metin, fontSize: 22, color: '#F7EFDC', opacity: 0.8}}>{KUNYE.efes}</div>
			</AbsoluteFill>
			<SikkeIzgarasi bas={S(c, 1)} testiBas={S(c, 2)} />
			<Yazi metin="93 electrum coins" x={960} y={200} bas={S(c, 1) + 20} tur="baslik" boyut={66} />
			<Yazi metin="19 together in a small jar" x={1560} y={940} bas={S(c, 2) + 30} tur="italik" boyut={40} />
		</AbsoluteFill>
	);
};

const S08: Sahne = ({c}) => (
	<AbsoluteFill>
		<div style={{position: 'absolute', left: 0, width: 960, top: 0, bottom: 0}}>
			<SayiKarti sayi={150} onEk="< " sonEk=" g" etiket="all 93 coins together" bas={6} />
		</div>
		<div style={{position: 'absolute', left: 960, width: 960, top: 0, bottom: 0}}>
			<SayiKarti sayi={0} etiket="full staters among them" bas={S(c, 1)} sayimSure={1} renk={renkler.crimson} />
		</div>
		<Yazi metin="+ at least 2 more, secretly sold by the workmen (Hogarth)" x={960} y={930} bas={S(c, 2)} tur="italik" boyut={40} renk={renkler.murekkepYumusak} />
	</AbsoluteFill>
);

const S09: Sahne = ({c}) => {
	const kare = useCurrentFrame();
	const yuzde = ilerleme(kare, S(c, 2), 40);
	return (
		<AbsoluteFill>
			<Sikke ad="LidyaAslanTrite" genislik={520} x={560} y={460} bas={4} soluk={kare > S(c, 1) ? 0.35 : 0} />
			<Yazi metin="punch marks" x={560} y={790} bas={30} tur="etiket" boyut={34} />
			<Sikke ad="LidyaAslanOnYuz" genislik={560} x={1340} y={460} bas={S(c, 1) - 10} />
			<Yazi metin="roaring lion" x={1340} y={790} bas={S(c, 1) + 10} tur="etiket" boyut={34} />
			<Ok x1={1660} y1={250} x2={1530} y2={390} bas={S(c, 1) + 40} />
			<Yazi metin="the 'wart'" x={1690} y={220} bas={S(c, 1) + 50} tur="italik" boyut={38} renk={renkler.crimson} />
			<Panel bas={S(c, 2)}>
				<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
					<circle cx={960} cy={480} r={190} fill="none" stroke={renkler.kumKoyu} strokeWidth={70} />
					<circle cx={960} cy={480} r={190} fill="none" stroke={renkler.elektron} strokeWidth={70} pathLength={1} strokeDasharray={`${0.48 * yuzde} 1`} transform="rotate(-90 960 480)" />
				</svg>
				<Yazi metin="almost half" x={960} y={480} bas={S(c, 2) + 10} tur="baslik" boyut={60} />
				<Yazi metin="of the coins from the temple were Lydian" x={960} y={790} bas={S(c, 2) + 25} tur="metin" boyut={44} />
			</Panel>
			<Kunye metin={KUNYE.bm} />
		</AbsoluteFill>
	);
};

const S10: Sahne = ({c}) => (
	<AbsoluteFill>
		<Sikke ad="AlyattesWalwetTriteOn" genislik={430} x={420} y={430} bas={S(c, 1) - 15} />
		<Yazi metin="WALWET" x={420} y={720} bas={S(c, 1) + 20} tur="etiket" boyut={44} renk={renkler.crimson} />
		<Yazi metin="Alyattes?" x={420} y={780} bas={S(c, 1) + 50} tur="italik" boyut={40} />
		<Sikke ad="KukalimTriteOn" genislik={430} x={960} y={430} bas={S(c, 2) - 15} />
		<Yazi metin="'I am of Kukas'" x={960} y={720} bas={S(c, 2) + 20} tur="etiket" boyut={40} renk={renkler.crimson} />
		<Yazi metin="a Gyges, but which one?" x={960} y={780} bas={S(c, 2) + 70} tur="italik" boyut={40} />
		<Sikke ad="PhanesHemihekteOn" genislik={400} x={1500} y={430} bas={S(c, 3) - 15} />
		<Yazi metin="'I am the badge of Phanes'" x={1500} y={720} bas={S(c, 3) + 20} tur="etiket" boyut={38} renk={renkler.crimson} />
		<Yazi metin="in Greek" x={1500} y={780} bas={S(c, 3) + 40} tur="italik" boyut={40} />
		<Damga metin="DEBATED" bas={S(c, 2) + 90} x={690} y={200} />
		<Kunye metin={KUNYE.cng} />
	</AbsoluteFill>
);

const S11: Sahne = ({c}) => (
	<AbsoluteFill>
		<ZamanCizelgesi
			baslik="WHEN WERE THE FIRST COINS MADE?"
			aralik={[{kare: 0, deger: [-760, -560]}]}
			adim={50}
			cizimBas={0}
			olaylar={[{yil: -700, etiket: 'Hogarth', alt: 'c. 700 BC', bas: S(c, 1), konum: 'ust', yukseklik: 150}]}
			donemler={[
				{bas: -640, son: -620, etiket: 'in use by', renk: renkler.elektron, gorunmeBas: S(c, 2) + 40},
				{bas: -670, son: -630, etiket: 'mid-7th century', renk: renkler.kumKoyu, gorunmeBas: S(c, 2) + 140},
			]}
		/>
		<CizgiCek x={540} y={404} genislik={190} bas={S(c, 2) + 20} />
		<Yazi metin="coins in use at the temple by c. 640–620 BC" x={1240} y={760} bas={S(c, 2) + 50} tur="baslik" boyut={42} renk={renkler.crimson} />
		<Yazi metin="invention around the middle of the 7th century BC?" x={960} y={860} bas={S(c, 2) + 150} tur="italik" boyut={42} />
		<Damga metin="DEBATED" bas={S(c, 3)} x={1500} y={300} boyut={40} />
	</AbsoluteFill>
);

const S12: Sahne = ({c, sure}) => (
	<AbsoluteFill>
		<HaritaV
			veri={veri}
			kamera={[
				{kare: 0, deger: [27.6, 38.1, 12]},
				{kare: sure, deger: [27.45, 38.1, 13.5]},
			]}
			yerler={[
				{ad: 'Sardis', tur: 'baskent', bas: 0},
				{ad: 'Phocaea', bas: S(c, 1) + 40, yon: 'sol', vurgu: true},
				{ad: 'Ephesus', bas: S(c, 1) + 80, yon: 'sol', vurgu: true},
				{ad: 'Miletus', bas: S(c, 1) + 60, yon: 'sol', vurgu: true},
			]}
			yazilar={[{metin: 'Aegean Sea', lon: 26.0, lat: 37.95, bas: 0, italik: true, boyut: 38, renk: renkler.petrol, aralik: 0.2}]}
		/>
		<Panel bas={S(c, 2)}>
			<SayiKarti sayi={300} onEk="~ " etiket="different early electrum coinages" bas={S(c, 2) + 8} not="ESTIMATE" />
		</Panel>
		<Kunye metin={KUNYE.harita} />
	</AbsoluteFill>
);

// ---------------------------------------------------------------- Bolum 3
const S13: Sahne = ({c}) => {
	const kare = useCurrentFrame();
	const t = ilerleme(kare, 10, 50);
	return (
		<AbsoluteFill>
			<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
				<circle cx={960 - 330 * (1 - t)} cy={470} r={120} fill={renkler.elektron} stroke={renkler.murekkep} strokeWidth={5} opacity={1 - t * 0.999} />
				<circle cx={960 + 330 * (1 - t)} cy={470} r={120} fill={renkler.gumus} stroke={renkler.murekkep} strokeWidth={5} opacity={1 - t * 0.999} />
				<circle cx={960} cy={470} r={170 * t} fill="#D6C27A" stroke={renkler.murekkep} strokeWidth={6} opacity={t} />
			</svg>
			<Yazi metin="gold" x={630} y={650} bas={4} bitis={40} tur="etiket" boyut={40} />
			<Yazi metin="silver" x={1290} y={650} bas={4} bitis={40} tur="etiket" boyut={40} />
			<Yazi metin="ELECTRUM" x={960} y={720} bas={50} tur="etiket" boyut={64} />
			<Yazi metin="'white gold'" x={960} y={800} bas={S(c, 1) + 30} tur="italik" boyut={52} renk={renkler.crimson} />
			<Yazi metin="and the gold dust of the Pactolus?" x={960} y={930} bas={S(c, 2) + 10} tur="italik" boyut={42} renk={renkler.murekkepYumusak} />
		</AbsoluteFill>
	);
};

const S14: Sahne = ({c}) => (
	<AbsoluteFill>
		<Yazi metin="HOW MUCH GOLD?" x={960} y={140} bas={0} tur="etiket" boyut={40} renk={renkler.murekkepYumusak} />
		<OranCubugu etiket="Gold flakes from the Pactolus" altEtiket="laboratory analysis" deger={[97, 99]} x={260} y={300} genislik={1400} bas={S(c, 1) + 20} />
		<OranCubugu etiket="Lydia's lion coins" altEtiket="the rest: mostly silver" deger={[54, 55]} x={260} y={620} genislik={1400} bas={S(c, 2)} />
	</AbsoluteFill>
);

const S15: Sahne = ({c}) => {
	const kare = useCurrentFrame();
	return (
		<AbsoluteFill>
			{Array.from({length: 7}, (_, i) => (
				<Sikke key={i} ad="LidyaAslanOnYuz" genislik={180} x={330 + i * 210} y={380} bas={4 + i * 6} suzulme={false} donus={(i % 3) * 7 - 7} />
			))}
			<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
				<line x1={220} x2={220 + 1480 * ilerleme(kare, 50, 40)} y1={520} y2={520} stroke={renkler.crimson} strokeWidth={6} strokeDasharray="18 10" />
			</svg>
			<Yazi metin="≈ 54–55% gold, coin after coin" x={960} y={580} bas={60} tur="baslik" boyut={48} renk={renkler.crimson} />
			<Yazi metin="deliberately mixed" x={960} y={690} bas={S(c, 1) + 40} tur="italik" boyut={64} />
			<Yazi metin="Greek coastal cities: usually more silver than gold" x={960} y={850} bas={S(c, 2)} tur="metin" boyut={44} renk={renkler.murekkepYumusak} />
			<Kunye metin={KUNYE.bm} />
		</AbsoluteFill>
	);
};

const S16: Sahne = ({c}) => (
	<AbsoluteFill>
		<SayiKarti sayi={20} onEk="15–" sonEk="%" etiket="possible profit for the Lydian state" bas={S(c, 1)} not="ESTIMATE" sayimSure={30} />
	</AbsoluteFill>
);

const S17: Sahne = ({c}) => (
	<AbsoluteFill>
		<Yazi metin="1 stater ≈ 14 g of electrum" x={960} y={150} bas={4} tur="baslik" boyut={60} />
		<StaterBolunmesi bas={S(c, 1)} aralik={18} vurgu3={S(c, 2)} vurgu96={S(c, 3)} />
		<Yazi metin="4.7 g" x={818} y={384} bas={S(c, 2) + 10} tur="baslik" boyut={48} renk={renkler.crimson} />
		<Yazi metin="0.15 g · 4 mm" x={1533} y={445} bas={S(c, 3) + 30} tur="baslik" boyut={48} renk={renkler.crimson} />
		<Yazi metin="circle areas proportional to weight" x={1872} y={1040} bas={S(c, 1)} hiza="sag" boyut={24} renk={renkler.murekkepYumusak} />
	</AbsoluteFill>
);

const S18: Sahne = ({c}) => (
	<AbsoluteFill>
		<Yazi metin="1/24 of a stater" x={960} y={330} bas={S(c, 1)} tur="baslik" boyut={72} />
		<Yazi metin="≈" x={960} y={450} bas={S(c, 1) + 20} tur="baslik" boyut={80} renk={renkler.crimson} />
		<Yazi metin="a soldier's daily pay, or a sheep" x={960} y={580} bas={S(c, 1) + 40} tur="italik" boyut={66} />
		<Damga metin="ESTIMATE" bas={S(c, 1) + 70} x={1460} y={260} boyut={36} />
	</AbsoluteFill>
);

// ---------------------------------------------------------------- Bolum 4
const KURAMLAR = (c19: number[], c20: number[] | null, c21: number[] | null, s20 = 0, s21 = 0) => {
	const k = [{baslik: 'Paying soldiers', alt: 'R. M. Cook, 1958: especially foreign mercenaries', bas: S(c19, 2)}];
	if (c20) {
		k.push({baslik: "The state's payments", alt: 'Colin Kraay, 1964: dues, fines, building works, hired soldiers', bas: s20 + S(c20, 0)});
		k.push({baslik: 'A guaranteed value', alt: 'a stamped coin of fixed weight: no need to test every piece', bas: s20 + S(c20, 1)});
	}
	if (c21) {
		k.push({baslik: 'Profit', alt: 'the issuer gains on every payment it makes', bas: s21 + S(c21, 0)});
		k.push({baslik: 'Trade?', alt: 'high value of early coins: an unlikely first motive for many scholars', bas: s21 + S(c21, 1)});
	}
	return k;
};

const S19: Sahne = ({c}) => (
	<AbsoluteFill>
		<MetinKarti satirlar={['Why invent coins?']} bas={4} boyut={110} bitis={S(c, 2)} />
		<KuramKartlari kuramlar={KURAMLAR(c, null, null)} />
	</AbsoluteFill>
);

// S20 ve S21 onceki kartlari ekranda tutar: kartlarin baslangic karesi sahne basina gore geriye kaydirilir
const S20: Sahne = ({c}) => (
	<AbsoluteFill>
		<KuramKartlari kuramlar={[{baslik: 'Paying soldiers', alt: 'R. M. Cook, 1958: especially foreign mercenaries', bas: -100}, ...KURAMLAR([0, 0, 0], c, null).slice(1)]} />
	</AbsoluteFill>
);

const S21: Sahne = ({c}) => (
	<AbsoluteFill>
		<KuramKartlari
			kuramlar={[
				{baslik: 'Paying soldiers', alt: 'R. M. Cook, 1958: especially foreign mercenaries', bas: -100},
				{baslik: "The state's payments", alt: 'Colin Kraay, 1964: dues, fines, building works, hired soldiers', bas: -100},
				{baslik: 'A guaranteed value', alt: 'a stamped coin of fixed weight: no need to test every piece', bas: -100},
				{baslik: 'Profit', alt: 'the issuer gains on every payment it makes', bas: S(c, 0)},
				{baslik: 'Trade?', alt: 'high value of early coins: an unlikely first motive for many scholars', bas: S(c, 1), soluk: S(c, 1) + 120},
			]}
		/>
	</AbsoluteFill>
);

const S22: Sahne = ({c}) => (
	<AbsoluteFill>
		<Yazi metin="Alcaeus of Lesbos · c. 600 BC" x={960} y={220} bas={S(c, 1)} tur="etiket" boyut={44} renk={renkler.murekkepYumusak} />
		<div style={{position: 'absolute', left: 0, right: 0, top: 120, bottom: 0}}>
			<SayiKarti sayi={2000} sonEk=" staters" etiket="offered by the Lydians to the poet's side" bas={S(c, 1) + 30} not="DEBATED" />
		</div>
		<Yazi metin="perhaps the earliest mention of coins in literature" x={960} y={930} bas={S(c, 2)} tur="italik" boyut={44} />
	</AbsoluteFill>
);

// ---------------------------------------------------------------- Bolum 5
const S23: Sahne = ({c, sure}) => (
	<AbsoluteFill>
		<HaritaV
			veri={veri}
			kamera={[
				{kare: 0, deger: [29.0, 38.6, 6.5]},
				{kare: Math.round(sure * 0.5), deger: [31.0, 39.2, 4.6]},
			]}
			bolgeler={[{poligon: KROISOS_ULKESI, bas: S(c, 1), sure: 50, desen: 'tarama', anakara: true}]}
			yerler={[
				{ad: 'Sardis', tur: 'baskent', bas: 0, vurgu: true},
				{ad: 'Ephesus', bas: S(c, 1) + 90, yon: 'sol'},
				{ad: 'Miletus', bas: S(c, 1) + 100, yon: 'sol'},
				{ad: 'Smyrna', bas: S(c, 1) + 95, yon: 'sol'},
			]}
			rotalar={[
				{noktalar: [[27.34, 37.94], [27.7, 38.2], [28.0, 38.45]], bas: S(c, 1) + 120, sure: 30, renk: renkler.elektron, kalinlik: 5},
				{noktalar: [[27.28, 37.53], [27.7, 37.9], [28.0, 38.44]], bas: S(c, 1) + 135, sure: 30, renk: renkler.elektron, kalinlik: 5},
				{noktalar: [[27.14, 38.42], [27.6, 38.5], [27.98, 38.49]], bas: S(c, 1) + 150, sure: 30, renk: renkler.elektron, kalinlik: 5},
			]}
			yazilar={[
				{metin: 'CROESUS', lon: 30.8, lat: 39.9, bas: 10, boyut: 60},
				{metin: 'Halys River', lon: 34.25, lat: 39.75, bas: S(c, 1) + 40, boyut: 32, italik: true, renk: renkler.petrol, aralik: 0.08},
				{metin: 'tribute', lon: 26.9, lat: 38.15, bas: S(c, 1) + 170, boyut: 34, italik: true, renk: renkler.crimson, aralik: 0.06},
			]}
		/>
		<Yazi metin="c. 560–546 BC (traditional dates)" x={960} y={90} bas={20} tur="etiket" boyut={36} />
		<Damga metin="DEBATED" bas={S(c, 0) + 160} x={1500} y={90} boyut={30} />
		<Yazi metin="approximate extent, after Herodotus" x={1872} y={1040} bas={S(c, 1)} hiza="sag" boyut={24} renk={renkler.murekkepYumusak} />
		<Kunye metin={KUNYE.harita} />
	</AbsoluteFill>
);

const S24: Sahne = ({c}) => (
	<AbsoluteFill>
		<Yazi metin="The gold refinery at Sardis · first half of the 6th century BC" x={960} y={130} bas={4} tur="etiket" boyut={36} />
		<Aritma bas={S(c, 1) - 10} atesBas={S(c, 1) + 90} ocakBas={S(c, 2) + 20} />
	</AbsoluteFill>
);

const S25: Sahne = ({c}) => (
	<AbsoluteFill>
		<div style={{position: 'absolute', left: 200, width: 700, top: 430}}>
			<Yazi metin="Mesopotamia" x={350} y={0} bas={4} tur="baslik" boyut={66} />
			<Yazi metin="technique known from texts" x={350} y={90} bas={14} tur="metin" boyut={40} />
			<Yazi metin="a thousand years earlier" x={350} y={150} bas={24} tur="italik" boyut={44} renk={renkler.crimson} />
		</div>
		<div style={{position: 'absolute', left: 1020, width: 700, top: 430}}>
			<Yazi metin="Sardis" x={350} y={0} bas={S(c, 1)} tur="baslik" boyut={66} />
			<Yazi metin="earliest archaeological evidence" x={350} y={90} bas={S(c, 1) + 10} tur="metin" boyut={40} />
			<Yazi metin="found anywhere" x={350} y={150} bas={S(c, 1) + 20} tur="italik" boyut={44} renk={renkler.crimson} />
		</div>
	</AbsoluteFill>
);

const S26: Sahne = ({c}) => (
	<AbsoluteFill>
		<Sikke ad="KroiseidAltinOn" genislik={620} x={560} y={460} bas={S(c, 1) - 10} />
		<Yazi metin="pure gold" x={560} y={760} bas={S(c, 1) + 20} tur="etiket" boyut={40} />
		<Sikke ad="KroiseidGumus" genislik={600} x={1360} y={460} bas={S(c, 1) + 20} />
		<Yazi metin="pure silver" x={1360} y={760} bas={S(c, 1) + 40} tur="etiket" boyut={40} />
		<Yazi metin="CROESEIDS" x={960} y={140} bas={S(c, 2) + 30} tur="etiket" boyut={60} renk={renkler.crimson} />
		<Yazi metin="lion and bull, face to face" x={960} y={880} bas={S(c, 3)} tur="italik" boyut={48} />
		<Yazi metin="linked to the refinery? a hypothesis" x={960} y={960} bas={S(c, 4)} tur="metin" boyut={36} renk={renkler.murekkepYumusak} />
		<Kunye metin={`${KUNYE.cng} · ${KUNYE.jastrow}`} />
	</AbsoluteFill>
);

const S27: Sahne = ({c, sure}) => (
	<AbsoluteFill>
		<HaritaV
			veri={veri}
			kamera={[
				{kare: 0, deger: [25.6, 38.4, 5.0]},
				{kare: 120, deger: [23.0, 38.4, 9.0]},
			]}
			yerler={[
				{ad: 'Delphi', bas: 30, tur: 'kent', yon: 'ust', vurgu: true},
				{ad: 'Sardis', tur: 'baskent', bas: 0},
			]}
			rotalar={[{noktalar: [[28.04, 38.49], [26, 38.9], [24, 38.8], [22.6, 38.5]], bas: 10, sure: 50, renk: renkler.elektron, kalinlik: 5}]}
		/>
		<Panel bas={S(c, 0) + 60} bitis={S(c, 2)}>
			<KulceYigini bas={S(c, 0) + 70} x={960} y={640} saf={4} />
			<Yazi metin="117 ingots" x={960} y={740} bas={S(c, 0) + 90} tur="baslik" boyut={60} />
			<Yazi metin="4 of refined gold · 113 of white gold" x={960} y={808} bas={S(c, 0) + 110} tur="metin" boyut={40} />
			<Yazi metin="according to Herodotus" x={960} y={862} bas={S(c, 0) + 120} tur="italik" boyut={34} renk={renkler.murekkepYumusak} />
			<Yazi metin="+ two gold staters for every citizen of Delphi" x={960} y={935} bas={S(c, 1)} tur="metin" boyut={40} />
		</Panel>
		<Panel bas={S(c, 2)}>
			<MetinKarti satirlar={['"as rich as Croesus"']} bas={S(c, 2) + 30} boyut={120} italik vurguKelimeler={['Croesus']} />
		</Panel>
		<Kunye metin={KUNYE.harita} />
	</AbsoluteFill>
);

// ---------------------------------------------------------------- Bolum 6
const S28: Sahne = ({c}) => (
	<AbsoluteFill>
		<MetinKarti ust="THE ORACLE, ACCORDING TO HERODOTUS" satirlar={['If Croesus attacks Persia,', 'he will destroy a great empire.']} bas={S(c, 1)} boyut={84} italik />
		<Yazi metin="It was his own." x={960} y={820} bas={S(c, 2) + 20} tur="baslik" boyut={66} renk={renkler.crimson} />
		<Damga metin="LEGEND" bas={S(c, 1) + 60} x={1560} y={260} boyut={36} />
	</AbsoluteFill>
);

const S29: Sahne = ({c, sure}) => (
	<AbsoluteFill>
		<HaritaV
			veri={veri}
			kamera={[
				{kare: 0, deger: [33.5, 39.2, 3.2]},
				{kare: sure, deger: [29.2, 38.7, 6.5]},
			]}
			yerler={[{ad: 'Sardis', tur: 'baskent', bas: 0, vurgu: true}]}
			rotalar={[{noktalar: [[40, 39.5], [35.2, 39.6], [31.5, 39.2], [28.3, 38.6]], bas: 10, sure: 120, renk: renkler.crimson, kalinlik: 7}]}
			yazilar={[{metin: 'CYRUS THE GREAT', lon: 36.4, lat: 40.5, bas: 20, boyut: 46, renk: renkler.crimson}]}
		/>
		<Yazi metin="547 or 546 BC" x={960} y={110} bas={S(c, 0) + 60} tur="baslik" boyut={64} />
		<Damga metin="DEBATED" bas={S(c, 0) + 100} x={1390} y={110} boyut={30} />
		<Yazi metin="a siege of 14 days, says Herodotus" x={960} y={980} bas={S(c, 1) + 120} tur="italik" boyut={44} />
		<Kunye metin={KUNYE.harita} />
	</AbsoluteFill>
);

const S30: Sahne = ({c}) => {
	const kare = useCurrentFrame();
	const oklar = Array.from({length: 136}, (_, i) => {
		const a = (i * 137.5 * Math.PI) / 180;
		const r = 40 + ((i * 53) % 220);
		return [960 + Math.cos(a) * r * 1.7, 470 + Math.sin(a) * r * 0.75];
	});
	// Kapi semasi, ok uclari ve yazisi, sikke paneli gelirken tamamen kaybolur (panelin altindan sizmasin)
	const semaGor = gorunurluk(kare, -1, 1, S(c, 2) + 14, 14);
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{opacity: semaGor}}>
			<Yazi metin="THE WESTERN GATE OF SARDIS" x={960} y={110} bas={4} tur="etiket" boyut={40} />
			<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
				<path d="M300,700 L760,640 L760,560 L1160,560 L1160,640 L1620,700" fill="none" stroke={renkler.murekkep} strokeWidth={22} opacity={gorunurluk(kare, 8, 20)} />
				<rect x={700} y={560} width={520} height={160} fill={renkler.crimson} opacity={0.22 * ilerleme(kare, S(c, 1), 30)} />
				{oklar.map((p, i) => {
					const g = ilerleme(kare, S(c, 1) + 60 + i * 0.6, 6);
					if (g <= 0) return null;
					return <path key={i} d={`M${p[0]},${p[1]} l14,-6 l-4,6 l4,6 z`} fill={renkler.murekkep} opacity={g} transform={`rotate(${(i * 47) % 360} ${p[0]} ${p[1]})`} />;
				})}
			</svg>
			<Yazi metin="136 bronze and iron arrowheads" x={960} y={800} bas={S(c, 1) + 90} tur="baslik" boyut={52} />
			</AbsoluteFill>
			<Panel bas={S(c, 2)}>
				{Array.from({length: 9}, (_, i) => (
					<Sikke key={i} ad="KroiseidGumus" genislik={190} x={330 + i * 158} y={480} bas={S(c, 3) + i * 6} suzulme={false} donus={(i * 23) % 40 - 20} />
				))}
				<Yazi metin="nine worn silver Croeseids" x={960} y={700} bas={S(c, 3) + 50} tur="baslik" boyut={56} />
				<Yazi metin="found with their owner in the destruction layer" x={960} y={780} bas={S(c, 3) + 70} tur="italik" boyut={40} />
			</Panel>
			<Kunye metin="Schematic, after the Sardis Expedition reports" />
		</AbsoluteFill>
	);
};

const S31: Sahne = ({c}) => (
	<AbsoluteFill>
		<UstuCizili metin="All Croeseids were struck by the Persians" x={960} y={420} bas={S(c, 1)} cizim={S(c, 2)} boyut={60} />
		<Yazi metin="At least some were Lydian" x={960} y={620} bas={S(c, 2) + 20} tur="baslik" boyut={80} renk={renkler.crimson} />
		<Yazi metin="coins sealed beneath the debris of the Persian attack" x={960} y={720} bas={S(c, 2) + 50} tur="italik" boyut={40} />
	</AbsoluteFill>
);

const S32: Sahne = ({c, sure}) => {
	const kare = useCurrentFrame();
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{opacity: gorunurluk(kare, 0, 16, S(c, 3) + 10)}}>
				<EserSahnesi sure={sure} olcek={[1, 1.05]} gorseller={[{kaynak: gorsel('KroisosOdunYigini.jpg'), genislik: 1000, x: 0.5, y: 0.45, cerceve: true}]} />
				<Yazi metin="Croesus on the pyre · Athenian amphora by Myson, early 5th century BC" x={960} y={985} bas={10} tur="italik" boyut={34} />
				<Damga metin="LEGEND" bas={S(c, 1) + 30} x={1640} y={300} boyut={40} />
			</AbsoluteFill>
			<Yazi metin="Babylonian chronicle: a king killed?" x={960} y={460} bas={S(c, 3) + 20} tur="baslik" boyut={58} />
			<Yazi metin="the name of the land is damaged" x={960} y={550} bas={S(c, 3) + 40} tur="italik" boyut={42} renk={renkler.murekkepYumusak} />
			<Yazi metin="We simply do not know." x={960} y={700} bas={S(c, 3) + 110} tur="baslik" boyut={64} renk={renkler.crimson} />
			<Kunye metin={KUNYE.myson} />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- Bolum 7
const S33: Sahne = ({c}) => (
	<AbsoluteFill>
		<Sikke ad="KroiseidAltinOn" genislik={560} x={960} y={460} bas={0} bitis={S(c, 2) + 10} />
		<Yazi metin="Persian Sardis · lion and bull for about 30 more years" x={960} y={820} bas={S(c, 1)} bitis={S(c, 2) + 10} tur="italik" boyut={42} />
		<Sikke ad="PersDarikos" genislik={480} x={960} y={460} bas={S(c, 2) + 10} />
		<Yazi metin="c. 515 BC · Darius I · the Great King as an archer" x={960} y={820} bas={S(c, 2) + 30} tur="italik" boyut={42} />
		<Kunye metin={`${KUNYE.cng} · ${KUNYE.darik}`} />
	</AbsoluteFill>
);

const S34: Sahne = ({c}) => (
	<AbsoluteFill>
		<Sikke ad="PersDarikos" genislik={360} x={560} y={400} bas={0} />
		<Yazi metin="DARIC · gold · ≈ 8.4 g" x={560} y={640} bas={10} tur="etiket" boyut={36} />
		<Sikke ad="PersSiglos" genislik={320} x={1360} y={400} bas={20} />
		<Yazi metin="SIGLOS · silver · ≈ 5.4 g" x={1360} y={640} bas={30} tur="etiket" boyut={36} />
		<Yazi metin="20 sigloi = 1 daric" x={960} y={760} bas={S(c, 0) + 120} tur="baslik" boyut={60} renk={renkler.crimson} />
		<Yazi metin="Persepolis, 500 BC: a clay tablet sealed with archer coins" x={960} y={880} bas={S(c, 1)} tur="italik" boyut={40} />
		<Yazi metin="a favourite coin for hiring mercenaries" x={960} y={960} bas={S(c, 2)} tur="metin" boyut={40} renk={renkler.murekkepYumusak} />
		<Kunye metin={`${KUNYE.darik} · ${KUNYE.bm}`} />
	</AbsoluteFill>
);

const S35: Sahne = ({c, sure}) => (
	<AbsoluteFill>
		<HaritaV
			veri={veri}
			kamera={[
				{kare: 0, deger: [23.7, 37.85, 11]},
				{kare: sure, deger: [23.6, 37.85, 13]},
			]}
			yerler={[
				{ad: 'Aegina', bas: 10, yon: 'alt'},
				{ad: 'Athens', bas: S(c, 2), yon: 'ust'},
			]}
		/>
		<Sikke ad="AeginaKaplumbagaOn" genislik={280} x={330} y={600} bas={20} />
		<Yazi metin="Aegina · by c. 550 BC" x={330} y={790} bas={40} tur="etiket" boyut={34} />
		<Yazi metin="the 'turtles' of southern Greece" x={330} y={845} bas={S(c, 1)} tur="italik" boyut={34} />
		<Sikke ad="AtinaBaykus" genislik={300} x={1600} y={420} bas={S(c, 2) + 30} />
		<Yazi metin="Athens · coins from c. 545 BC" x={1600} y={630} bas={S(c, 2) + 50} tur="etiket" boyut={30} />
		<Kunye metin={`${KUNYE.cng} · ${KUNYE.cleveland} · ${KUNYE.harita}`} />
	</AbsoluteFill>
);

const S36: Sahne = ({c}) => (
	<AbsoluteFill>
		<Sikke ad="KroiseidAltinOn" genislik={360} x={960} y={360} bas={0} />
		<Yazi metin="Athenian account, 440 BC" x={960} y={620} bas={S(c, 1)} tur="baslik" boyut={60} />
		<Yazi metin="still recording Croeseids, a century after Croesus" x={960} y={700} bas={S(c, 1) + 20} tur="italik" boyut={42} />
		<Kunye metin={KUNYE.cng} />
	</AbsoluteFill>
);

// ---------------------------------------------------------------- Kapanis
const S37: Sahne = ({c, sure}) => {
	const adaylar = ['Lydians', 'Pheidon of Argos', 'Naxos', 'Athenians', 'Phoenicians'];
	return (
		<AbsoluteFill>
			<div style={{position: 'absolute', inset: 0}}>
				<HaritaV
					veri={veri}
					kamera={[
						{kare: 0, deger: [27.9, 38.4, 9.5]},
						{kare: sure, deger: [27.85, 38.35, 11]},
					]}
					bolgeler={[{poligon: LIDYA_CEKIRDEK, bas: S(c, 2), sure: 30, desen: 'tarama'}]}
					yerler={[
						{ad: 'Sardis', tur: 'baskent', bas: S(c, 2)},
						{ad: 'Ephesus', bas: S(c, 2) + 20, yon: 'sol'},
						{ad: 'Miletus', bas: S(c, 2) + 25, yon: 'sol'},
						{ad: 'Phocaea', bas: S(c, 2) + 30, yon: 'sol'},
					]}
					
				/>
			</div>
			<Yazi metin="the world of the Lydian kings and their Greek neighbours" x={960} y={110} bas={S(c, 2) + 40} tur="italik" boyut={46} />
			<Panel bas={0} bitis={S(c, 2)}>
				<Yazi metin="Who invented coins?" x={960} y={280} bas={4} tur="baslik" boyut={100} />
				{adaylar.map((a, i) => (
					<Yazi key={a} metin={a} x={260 + i * 350} y={520} bas={S(c, 1) + 10 + i * 14} tur="etiket" boyut={38} renk={i === 0 ? renkler.crimson : renkler.murekkep} />
				))}
				<Yazi metin="candidates named by ancient writers" x={960} y={620} bas={S(c, 1) + 90} tur="italik" boyut={38} renk={renkler.murekkepYumusak} />
			</Panel>
		</AbsoluteFill>
	);
};

const S38: Sahne = ({c, sure}) => {
	const kare = useCurrentFrame();
	const karar = ilerleme(kare, sure - 75, 60);
	return (
		<AbsoluteFill>
			<Sikke ad="LidyaAslanOnYuz" genislik={640} x={960} y={470} bas={0} />
			<Yazi metin="a piece of metal, stamped by an authority, trusted to be worth what it says" x={960} y={900} bas={S(c, 2) + 60} tur="italik" boyut={42} genislik={1500} />
			<Panel bas={S(c, 3)}>
				<MetinKarti ust="YASAR NIGIZ" satirlar={['Sources and image credits', 'are in the description']} bas={S(c, 3) + 10} boyut={70} />
			</Panel>
			<AbsoluteFill style={{background: '#000', opacity: karar}} />
			<Kunye metin={KUNYE.bm} />
		</AbsoluteFill>
	);
};

export const SAHNELER: Record<string, Sahne> = {
	S01, S02, S03, S04, S05, S06, S07, S08, S09, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20, S21, S22,
	S23, S24, S25, S26, S27, S28, S29, S30, S31, S32, S33, S34, S35, S36, S37, S38,
	B1: bolumKarti('CHAPTER ONE', 'The Kingdom of Gold'),
	B2: bolumKarti('CHAPTER TWO', 'Treasure in the Temple'),
	B3: bolumKarti('CHAPTER THREE', 'White Gold'),
	B4: bolumKarti('CHAPTER FOUR', 'Why Coins?'),
	B5: bolumKarti('CHAPTER FIVE', 'As Rich as Croesus'),
	B6: bolumKarti('CHAPTER SIX', 'The Fall of Sardis'),
	B7: bolumKarti('CHAPTER SEVEN', 'The Idea Spreads'),
};

export {Img};
