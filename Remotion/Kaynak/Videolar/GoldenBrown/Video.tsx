// Golden Brown Shorts'u: Ingiltere'nin 1982'de 2 numaraya cikardigi klavsen valsi ve ayni yillarda Iran ile Pakistan'dan gelen
// kahverengi eroin. Gorsel dil: koyu belgesel; is karasi zemin, altin kiyi cizgileri, siyah-beyaz arsiv fotograflari, film greni,
// dev rakamlar. Kurgu sarkinin olcu yapisina oturur (Veri.ts): giriste 13 dortlukluk klavsen donguleri sahneleri, 3/4 olcu
// baslari ic kesimleri tasir; vokal girdigi an (20.60 sn) baslik acilir. Parilti ve sallanmalar gercek bas vurgularindan gelir.
// Ses dosyaya gomulmez (Kural 7): Shorts'ta "Golden Brown" 0:00'dan eklenir. Tum olgular Arastirma/Kaynaklar.md'dedir.
import React from 'react';
import {AbsoluteFill, Composition, staticFile, useCurrentFrame} from 'remotion';
import {renkler, yaziTipleri} from '../../Ortak/Video/Kimlik';
import {ilerleme} from '../../Ortak/Video/Anim';
import {Harita, HaritaVerisi} from '../../Ortak/Video/Harita';
import {FilmGreni} from '../../Ortak/Video/FilmGreni';
import {ArsivFotografi} from '../../Ortak/Video/ArsivFotografi';
import {RakamSayaci} from '../../Ortak/Video/RakamSayaci';
import {MuzikVerisi, muzikIzgarasi} from '../../Ortak/Video/MuzikIzgarasi';
import HaritaJson from '../../../Public/Videolar/GoldenBrown/Harita.json';
import muzikJson from './Muzik.json';
import {Plak} from './Plak';
import {DONGU, EL_KOYMA, KAYNAK_PAYI, OLCU_BASLARI, RITIM, SATIR, VIDEO_SONU, YER, donguOlculeri, olcuSn} from './Veri';

export const FPS = 60;
const W = 1080;
const H = 1920;
const KARARMA_SN = 0.5;
export const TOPLAM_KARE = Math.round(VIDEO_SONU * FPS);

const veri = HaritaJson as unknown as HaritaVerisi & {ulkeler: {ad: string; halkalar: number[][][]}[]};
const IZGARA = muzikIzgarasi(muzikJson as unknown as MuzikVerisi);

// Renkler: kimlik paletinin koyu ve sicak tonlari; veri vurgusu crimson
const ZEMIN = '#0B0806';
const KARA = '#1E160E';
const KIYI = '#6B5326';
const ALTIN = renkler.elektron;
const ALTIN_ACIK = renkler.elektronAcik;
const KAHVE = '#8C5A2B';
const KUL = '#B8AE9C';
const FILDISI = '#EFE6D2';
const KIRMIZI = '#C4543A';

const kr = (s: number) => s * FPS;
const kenet = (v: number) => Math.max(0, Math.min(1, v));

// Sahne zamanlari (video saniyesi = sarki saniyesi)
const O1 = donguOlculeri(0); // 0.11 1.07 2.03 2.99
const O2 = donguOlculeri(1); // 4.27 5.23 6.19 7.15
const O3 = donguOlculeri(2); // 8.43 9.39 10.35 11.31
const O4 = donguOlculeri(3); // 12.59 13.55 14.51 15.47
const OG = [0, 1, 2, 3].map(olcuSn); // 16.76 17.72 18.68 19.64
const olcuSatir = (s: number) => [0, 1, 2, 3].map((n) => SATIR[s] + n * (olcuSn(1) - olcuSn(0)));
const OS = [0, 1, 2, 3].map(olcuSatir); // her soz satirinin dort olcusu
const SON_KART = olcuSn(21); // 36.92: ara bolumun ikinci olcusu

// Olcu basi darbesi (izgaradan): son olcu basindan beri gecen sureye gore sonumlenir
const olcuDarbesi = (t: number, sure = 0.32) => {
	let son = -10;
	for (const o of OLCU_BASLARI) if (o <= t + 1e-6) son = o;
	const d = t - son;
	return d < 0 || d > sure ? 0 : Math.pow(1 - d / sure, 2);
};
const basVurgu = (t: number) => Math.min(1.2, IZGARA.vurgu(t, 'bas', 0.26, 0.55));

// Ortalanmis gecisler: gecisin orta noktasi tam olcu basina duser (kesim sapmasi bir karenin altinda kalir)
const GECIS = 6; // kare
const girer = (kare: number, basSn: number, sure = GECIS) => ilerleme(kare, kr(basSn) - sure / 2, sure);
const gorunur = (kare: number, basSn: number, bitisSn?: number, sure = GECIS) =>
	girer(kare, basSn, sure) * (bitisSn === undefined ? 1 : 1 - girer(kare, bitisSn, sure));
const kesim = (t: number, basSn: number, bitisSn = 1e9) => t >= basSn - 0.5 / FPS && t < bitisSn - 0.5 / FPS;

// ---------------------------------------------------------------------------------------------
// Metin
type YaziTuru = 'baslik' | 'italik' | 'etiket' | 'metin';
const aileBul = (y: YaziTuru) =>
	y === 'italik' ? yaziTipleri.baslikItalik : y === 'etiket' ? yaziTipleri.etiket : y === 'metin' ? yaziTipleri.metin : yaziTipleri.baslik;

const Satir: React.FC<{
	metin: React.ReactNode;
	t: number;
	bas: number;
	bitis?: number;
	y: number;
	boyut?: number;
	renk?: string;
	yazi?: YaziTuru;
	aralik?: string;
	agirlik?: number;
	hizalama?: 'center' | 'left';
	kenar?: number;
	satirAraligi?: number;
}> = ({metin, t, bas, bitis, y, boyut = 64, renk = FILDISI, yazi = 'baslik', aralik = '0', agirlik = 700, hizalama = 'center', kenar = 70, satirAraligi = 1.12}) => {
	const g = gorunur(kr(t), bas, bitis);
	if (g <= 0) return null;
	const yuk = 1 - ilerleme(kr(t), kr(bas) - GECIS / 2, 12, (x) => 1 - (1 - x) * (1 - x) * (1 - x));
	return (
		<div
			style={{
				position: 'absolute',
				left: kenar,
				right: kenar,
				top: y,
				textAlign: hizalama,
				fontFamily: aileBul(yazi),
				fontStyle: yazi === 'italik' ? 'italic' : 'normal',
				fontWeight: agirlik,
				fontSize: boyut,
				lineHeight: satirAraligi,
				letterSpacing: aralik,
				color: renk,
				opacity: g,
				transform: `translateY(${yuk * 22}px)`,
				filter: yuk > 0.02 ? `blur(${yuk * 5}px)` : undefined,
				textShadow: '0 2px 18px rgba(0,0,0,0.9), 0 0 4px rgba(0,0,0,0.7)',
			}}
		>
			{metin}
		</div>
	);
};

// Ust kosede dev yil: olcu basinda degisir, eskisi yukari kayarak cikar
const DONEMLER: {bas: number; metin: string}[] = [
	{bas: O2[0], metin: '1970s'},
	{bas: O3[0], metin: '1977–78'},
	{bas: O4[0], metin: '1982'}, // yuzdeler Subat 1982'de Avam Kamarasinda verildi
	{bas: RITIM, metin: ''},
	{bas: SATIR[0], metin: '1982'},
];
const DONEM_SONU = OS[1][0]; // 24.44
const DevYil: React.FC<{t: number}> = ({t}) => {
	if (t < DONEMLER[0].bas - 0.05 || t > DONEM_SONU + 0.3) return null;
	const cikis = 1 - girer(kr(t), DONEM_SONU);
	return (
		<div style={{position: 'absolute', left: 64, top: 214, height: 150, width: 700, overflow: 'hidden', opacity: cikis}}>
			{DONEMLER.map((d, i) => {
				const sonraki = DONEMLER[i + 1]?.bas ?? 999;
				const giris = girer(kr(t), d.bas, 10);
				const gidis = girer(kr(t), sonraki, 10);
				if (giris <= 0 || gidis >= 1 || !d.metin) return null;
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: 0,
							top: 0,
							fontFamily: yaziTipleri.baslik,
							fontWeight: 800,
							fontSize: 132,
							lineHeight: '150px',
							color: ALTIN_ACIK,
							fontVariantNumeric: 'lining-nums',
							transform: `translateY(${(1 - giris) * 150 - gidis * 150}px)`,
							textShadow: '0 4px 24px rgba(0,0,0,0.9)',
						}}
					>
						{d.metin}
					</div>
				);
			})}
		</div>
	);
};

// ---------------------------------------------------------------------------------------------
// Sahne 1: plak (acilis ve baslik)
const DALIS_BAS = O1[3] + 0.68; // 4/4 olcusunun ortasinda etikete dalis baslar
const PlakSahnesi: React.FC<{t: number}> = ({t}) => {
	const kare = kr(t);
	const aci = t * 270; // 45 devir/dakika
	const darbe = olcuDarbesi(t, 0.5);
	// acilis: dalis ve donus
	const dalis = ilerleme(kare, kr(DALIS_BAS), kr(O2[0] - DALIS_BAS), (x) => x * x * x);
	const acilisG = kesim(t, 0, O2[0]) ? 1 : 0;
	// baslik: plak geri gelir
	const donus = ilerleme(kare, kr(SATIR[0]), 22);
	const baslikG = gorunur(kare, SATIR[0], OS[1][0]);
	let olcek: number;
	let y: number;
	let g: number;
	if (t < O2[0]) {
		olcek = 1 + dalis * 9;
		y = H * 0.42;
		g = acilisG;
	} else {
		olcek = 0.62 + 0.05 * donus;
		y = 610;
		g = baslikG * 0.95;
	}
	if (g <= 0) return null;
	return (
		<AbsoluteFill style={{opacity: g}}>
			<svg width={W} height={H}>
				<defs>
					<radialGradient id="plakHale" cx="50%" cy="50%" r="50%">
						<stop offset="0%" stopColor={ALTIN} stopOpacity={0.22} />
						<stop offset="100%" stopColor={ALTIN} stopOpacity={0} />
					</radialGradient>
				</defs>
				<circle cx={W / 2} cy={y} r={620 * olcek} fill="url(#plakHale)" opacity={0.6 + 0.4 * darbe} />
				<g transform={`translate(${W / 2} ${y}) scale(${olcek})`}>
					<Plak yaricap={420} aci={aci} parlaklik={0.25 + 0.6 * darbe} altYazi="" />
				</g>
			</svg>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------------------------------------
// Harita
type Halka = number[][];
const ulke = (kod: string): Halka[] => veri.ulkeler.find((u) => u.ad === kod)?.halkalar ?? [];
const HILAL = ['AFG', 'PAK', 'IRN'].flatMap(ulke);
const UCGEN = ['MMR', 'LAO', 'THA'].flatMap(ulke);
const yolYaz = (halkalar: Halka[], ekran: (lon: number, lat: number) => [number, number]) =>
	halkalar.map((h) => 'M' + h.map((p) => ekran(p[0], p[1]).map((v) => v.toFixed(1)).join(',')).join('L') + 'Z').join('');

const KAMERA = [
	{kare: kr(O2[0]), deger: [99.5, 19.5, 13]},
	{kare: kr(O2[0] + 0.75), deger: [99, 18.2, 7.4]},
	{kare: kr(O3[0]), deger: [98.5, 18.6, 6.9]},
	{kare: kr(O3[0] + 0.85), deger: [62, 33.5, 4.6]},
	{kare: kr(O4[0]), deger: [61.5, 33.5, 4.3]},
	{kare: kr(O4[0] + 0.8), deger: [50, 34, 1.45]},
	{kare: kr(RITIM), deger: [50, 34, 1.45]},
	{kare: kr(RITIM + 0.9), deger: [2, 50, 5.5]},
	{kare: kr(SATIR[0]), deger: [-0.13, 51.4, 7.5]},
];

// Rota: kaynaktan Londra'ya kuzeye bukulen ikinci derece egri (ekran uzayinda)
const egriNokta = (a: number[], c: number[], b: number[], u: number) => [
	(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * c[0] + u * u * b[0],
	(1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * c[1] + u * u * b[1],
];

const HaritaSahnesi: React.FC<{t: number}> = ({t}) => {
	const kare = kr(t);
	const g = (kesim(t, O2[0]) ? 1 : 0) * (1 - girer(kare, SATIR[0]));
	if (g <= 0) return null;
	const vurgu = basVurgu(t);
	const ucgen = (kesim(t, O2[0]) ? 1 : 0) * (1 - girer(kare, O3[0] + 0.5, 20));
	const hilal = girer(kare, O3[1], 8) * (1 - 0.65 * girer(kare, O4[0], 12));
	const kahverengi = girer(kare, O3[3], 8); // hilal 4/4 olcusunun basinda altindan kahverengiye doner
	const akisG = 1 - girer(kare, RITIM);
	const londraG = girer(kare, O4[0]);
	const karartma = 0.72 * girer(kare, RITIM); // dev rakamlarin altinda
	return (
		<AbsoluteFill style={{opacity: g}}>
			<Harita
				veri={veri}
				kamera={KAMERA}
				denizTarama={false}
				kiyiHaleKalinlik={7}
				kiyiHaleOpaklik={0.14}
				renk={{deniz: ZEMIN, kara: KARA, kiyi: KIYI, kiyiHale: ALTIN}}
				ustKatman={({ekran}) => {
					const londra = ekran(YER.londra[0], YER.londra[1]);
					return (
						<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
							<defs>
								<filter id="parilti" x="-50%" y="-50%" width="200%" height="200%">
									<feGaussianBlur stdDeviation={16} />
								</filter>
								<filter id="ince" x="-50%" y="-50%" width="200%" height="200%">
									<feGaussianBlur stdDeviation={5} />
								</filter>
							</defs>
							{ucgen > 0 ? (
								<g opacity={ucgen}>
									<path d={yolYaz(UCGEN, ekran)} fill={KUL} opacity={0.32 + 0.18 * vurgu} filter="url(#parilti)" />
									<path d={yolYaz(UCGEN, ekran)} fill={KUL} fillOpacity={0.2} stroke={FILDISI} strokeWidth={2} strokeOpacity={0.75} />
								</g>
							) : null}
							{hilal > 0 ? (
								<g opacity={hilal}>
									<path d={yolYaz(HILAL, ekran)} fill={kahverengi > 0.5 ? KAHVE : ALTIN} opacity={0.4 + 0.25 * vurgu} filter="url(#parilti)" />
									<path
										d={yolYaz(HILAL, ekran)}
										fill={KAHVE}
										fillOpacity={0.35 + 0.35 * kahverengi}
										stroke={ALTIN_ACIK}
										strokeWidth={2.2}
										strokeOpacity={0.9}
									/>
								</g>
							) : null}
							{/* 1981: kaynaklardan Londra'ya akis; kalinlik payla orantili */}
							{akisG > 0
								? KAYNAK_PAYI.map((k, i) => {
										const bas = O4[i];
										const p = ilerleme(kare, kr(bas) - 1, 26, (x) => 1 - (1 - x) * (1 - x));
										if (p <= 0) return null;
										const a = ekran(k.nokta[0], k.nokta[1]);
										const b = londra;
										const orta = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
										const uz = Math.hypot(b[0] - a[0], b[1] - a[1]);
										const c = [orta[0], orta[1] - uz * 0.32];
										const adim = 40;
										const noktalar: number[][] = [];
										for (let s = 0; s <= adim * p; s++) noktalar.push(egriNokta(a, c, b, s / adim));
										noktalar.push(egriNokta(a, c, b, p));
										const d = 'M' + noktalar.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join('L');
										const kalinlik = 3 + 34 * k.agirlik;
										const bas2 = noktalar[noktalar.length - 1];
										// akan zerreler
										const zerreler = [];
										const say = Math.round(4 + 14 * k.agirlik);
										for (let z = 0; z < say; z++) {
											const u = ((t - bas) * 0.45 + z / say) % 1;
											if (u > p) continue;
											const q = egriNokta(a, c, b, u);
											zerreler.push(<circle key={z} cx={q[0]} cy={q[1]} r={2 + kalinlik * 0.16} fill={ALTIN_ACIK} opacity={0.85} />);
										}
										return (
											<g key={k.ulke} opacity={akisG}>
												<path d={d} fill="none" stroke={KIRMIZI} strokeWidth={kalinlik + 10} strokeOpacity={0.35} filter="url(#ince)" strokeLinecap="round" />
												<path d={d} fill="none" stroke={KIRMIZI} strokeWidth={kalinlik} strokeOpacity={0.85} strokeLinecap="round" />
												{zerreler}
												<circle cx={bas2[0]} cy={bas2[1]} r={kalinlik * 0.5 + 4} fill={ALTIN_ACIK} opacity={p < 1 ? 1 : 0} />
												<circle cx={a[0]} cy={a[1]} r={7} fill={FILDISI} />
											</g>
										);
									})
								: null}
							{londraG > 0 ? (
								<g opacity={londraG}>
									<circle cx={londra[0]} cy={londra[1]} r={16 + 22 * olcuDarbesi(t, 0.6)} fill="none" stroke={ALTIN_ACIK} strokeWidth={2} opacity={0.7} />
									<circle cx={londra[0]} cy={londra[1]} r={9} fill={ALTIN_ACIK} />
								</g>
							) : null}
							{karartma > 0 ? <rect width={W} height={H} fill={ZEMIN} opacity={karartma} /> : null}
						</svg>
					);
				}}
			/>
			<HaritaYazilari t={t} />
		</AbsoluteFill>
	);
};

// Harita yazilari ekran sabit konumlarda (kamera hareketinden bagimsiz okunur)
const BolgeEtiketi: React.FC<{t: number; bas: number; bitis: number; ust: string; alt: string; renk: string; y: number}> = ({t, bas, bitis, ust, alt, renk, y}) => {
	const g = gorunur(kr(t), bas, bitis);
	if (g <= 0) return null;
	const aralik = 0.28 + 0.1 * (1 - ilerleme(kr(t), kr(bas), 40));
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', opacity: g}}>
			<div style={{fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 58, letterSpacing: `${aralik}em`, color: renk, textShadow: '0 2px 16px rgba(0,0,0,0.95)'}}>{ust}</div>
			<div style={{fontFamily: yaziTipleri.metin, fontWeight: 500, fontSize: 34, letterSpacing: '0.08em', color: FILDISI, opacity: 0.85, marginTop: 6, textShadow: '0 2px 12px rgba(0,0,0,0.95)'}}>{alt}</div>
		</div>
	);
};

const PAY_YERLESIMI: Record<string, {dx: number; dy: number; hiza: 'left' | 'right'}> = {
	Pakistan: {dx: 22, dy: 14, hiza: 'left'},
	Turkey: {dx: -20, dy: -62, hiza: 'right'},
	Lebanon: {dx: -20, dy: 18, hiza: 'right'},
	'Golden Triangle': {dx: -22, dy: 18, hiza: 'right'},
};

const HaritaYazilari: React.FC<{t: number}> = ({t}) => {
	// 1981 sahnesinde kamera durdugunda pay etiketleri; konumlar son kameradan hesaplanir
	const genel = {lon: 50, lat: 34, z: 1.45};
	const olcek = 6 * genel.z; // piksel/derece (kutu 180 derece = 1080 piksel)
	const merc = (lat: number) => (Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * 180) / Math.PI;
	const ekranGenel = (lon: number, lat: number) => [W / 2 + (lon - genel.lon) * olcek, H / 2 - (merc(lat) - merc(genel.lat)) * olcek];
	return (
		<>
			<BolgeEtiketi t={t} bas={O2[0]} bitis={O3[0]} ust="GOLDEN TRIANGLE" alt="Burma · Laos · Thailand" renk={KUL} y={1250} />
			<Satir t={t} bas={O2[1]} bitis={O3[0]} y={392} boyut={52} yazi="metin" agirlik={500} metin={<>Britain&rsquo;s illicit heroin came mostly<br />from Southeast Asia.</>} />

			<BolgeEtiketi t={t} bas={O3[1]} bitis={O3[2]} ust="GOLDEN CRESCENT" alt="Iran · Afghanistan · Pakistan" renk={ALTIN_ACIK} y={1250} />
			<Satir t={t} bas={O3[1]} bitis={O3[2]} y={392} boyut={52} yazi="metin" agirlik={500} metin={<>Then a new supply route opened<br />from Iran and Pakistan.</>} />
			<BolgeEtiketi t={t} bas={O3[3]} bitis={O4[0]} ust="GOLDEN CRESCENT" alt="Iran · Afghanistan · Pakistan" renk={ALTIN_ACIK} y={1250} />
			<Satir t={t} bas={O3[3]} bitis={O4[0]} y={392} boyut={60} metin={<>Its heroin was usually<br />a <span style={{color: '#C98A4E'}}>brown</span> powder.</>} />

			{/* 1981 akislari */}
			<Satir t={t} bas={O4[0]} bitis={RITIM} y={420} boyut={54} yazi="metin" agirlik={500} metin={<>Where Britain&rsquo;s seized heroin<br />was coming from</>} />
			{KAYNAK_PAYI.map((k, i) => {
				const [x, y] = ekranGenel(k.nokta[0], k.nokta[1]);
				const yer = PAY_YERLESIMI[k.ulke];
				const g = gorunur(kr(t), O4[i], RITIM);
				if (g <= 0) return null;
				return (
					<div
						key={k.ulke}
						style={{
							position: 'absolute',
							left: yer.hiza === 'left' ? x + yer.dx : undefined,
							right: yer.hiza === 'right' ? W - x - yer.dx : undefined,
							top: y + yer.dy,
							textAlign: yer.hiza,
							opacity: g,
							whiteSpace: 'nowrap',
							textShadow: '0 2px 12px rgba(0,0,0,0.95)',
						}}
					>
						<div style={{fontFamily: yaziTipleri.baslik, fontWeight: 800, fontSize: 52, lineHeight: 1, color: i === 0 ? ALTIN_ACIK : FILDISI}}>{k.pay}</div>
						<div style={{fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 26, letterSpacing: '0.16em', color: FILDISI, opacity: 0.85}}>{k.ulke.toUpperCase()}</div>
					</div>
				);
			})}
			<Satir t={t} bas={O4[3]} bitis={RITIM} y={1390} boyut={26} yazi="metin" agirlik={400} renk={KUL} metin="Estimates given in the House of Commons, February 1982" />
		</>
	);
};

// ---------------------------------------------------------------------------------------------
// Dev rakamlar: el koyma (her olcu bir yil)
// 1975: "just over 2 kilograms" (HC Deb 26 Subat 1982); ekranda tam kg gosterilir
const EL_KOYMA_GOSTER = [{yil: 1975, kg: 2}, ...EL_KOYMA.filter((e) => e.yil !== 1980).map((e) => ({yil: e.yil, kg: Math.round(e.kg)}))]; // 1975, 1979, 1981, 1982
const ElKoymaSahnesi: React.FC<{t: number}> = ({t}) => {
	const kare = kr(t);
	const g = gorunur(kare, OG[0], SATIR[0]);
	if (g <= 0) return null;
	let i = 0;
	for (let k = 0; k < OG.length; k++) if (t >= OG[k] - 3 / FPS) i = k;
	const onceki = i === 0 ? 0 : EL_KOYMA_GOSTER[i - 1].kg;
	const p = girer(kare, OG[i], 8);
	const deger = onceki + (EL_KOYMA_GOSTER[i].kg - onceki) * p;
	const hiz = p > 0 && p < 1 ? (EL_KOYMA_GOSTER[i].kg - onceki) * 3 : 0;
	const darbe = olcuDarbesi(t, 0.4);
	const sutunH = (kg: number) => 18 + (kg / 183) * 360;
	return (
		<AbsoluteFill style={{opacity: g}}>
			<Satir t={t} bas={OG[0]} y={430} boyut={54} yazi="metin" agirlik={500} metin="Heroin seized by UK Customs, per year" />
			<div style={{position: 'absolute', left: 0, right: 0, top: 560, display: 'flex', justifyContent: 'center', alignItems: 'baseline'}}>
				<RakamSayaci
					deger={deger}
					boyut={300}
					basamak={3}
					genislikOrani={0.56}
					hiz={hiz}
					stil={{fontFamily: yaziTipleri.baslik, fontWeight: 800, color: KIRMIZI, textShadow: `0 0 ${30 + 40 * darbe}px rgba(196,84,58,0.45), 0 6px 30px rgba(0,0,0,0.9)`}}
					ek={<span style={{fontFamily: yaziTipleri.metin, fontWeight: 700, fontSize: 96, color: FILDISI, marginLeft: 24}}>kg</span>}
				/>
			</div>
			{/* yillar ve sutunlar */}
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
				{EL_KOYMA_GOSTER.map((e, k) => {
					const x = 210 + k * 220;
					const gk = girer(kare, OG[k], 8);
					if (gk <= 0) return null;
					const h = sutunH(e.kg) * gk;
					const etkin = k === i;
					return (
						<g key={e.yil}>
							<rect x={x - 62} y={1340 - h} width={124} height={h} fill={etkin ? KIRMIZI : '#5A2C20'} opacity={0.95} />
							<text x={x} y={1400} textAnchor="middle" fontFamily={yaziTipleri.baslik} fontWeight={800} fontSize={50} fill={etkin ? ALTIN_ACIK : KUL}>
								{e.yil}
							</text>
						</g>
					);
				})}
			</svg>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------------------------------------
// Baslik ve sonrasi
const BaslikSahnesi: React.FC<{t: number}> = ({t}) => {
	const kare = kr(t);
	const g = gorunur(kare, SATIR[0], OS[1][0]);
	if (g <= 0) return null;
	const darbe = olcuDarbesi(t, 0.5);
	const kelime = (metin: string, y: number, gecikme: number) => (
		<div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', whiteSpace: 'nowrap'}}>
			{metin.split('').map((h, i) => {
				const p = ilerleme(kare, kr(SATIR[0] + gecikme + i * 0.04), 16);
				return (
					<span
						key={i}
						style={{
							display: 'inline-block',
							fontFamily: yaziTipleri.baslik,
							fontWeight: 800,
							fontSize: 196,
							lineHeight: 1,
							letterSpacing: '0.04em',
							color: ALTIN_ACIK,
							opacity: p,
							transform: `translateY(${(1 - p) * 40}px)`,
							filter: p < 0.98 ? `blur(${(1 - p) * 8}px)` : undefined,
							textShadow: `0 0 ${40 + 30 * darbe}px rgba(201,162,58,0.55), 0 6px 30px rgba(0,0,0,0.9)`,
						}}
					>
						{h}
					</span>
				);
			})}
		</div>
	);
	return (
		<AbsoluteFill style={{opacity: g}}>
			{kelime('GOLDEN', 990, 0)}
			{kelime('BROWN', 1180, 0.24)}
			<Satir t={t} bas={OS[0][1]} y={1400} boyut={40} yazi="etiket" aralik="0.14em" metin="THE STRANGLERS" renk={FILDISI} />
			<Satir t={t} bas={OS[0][2]} y={1456} boyut={38} yazi="metin" agirlik={500} metin={<>No. 2 in the UK, February 1982</>} renk={KUL} />
		</AbsoluteFill>
	);
};

const SaflikSahnesi: React.FC<{t: number}> = ({t}) => {
	const kare = kr(t);
	const g = gorunur(kare, OS[1][0], OS[2][0]);
	if (g <= 0) return null;
	const p = ilerleme(kare, kr(OS[1][0]), 30);
	return (
		<AbsoluteFill style={{opacity: g}}>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 42%, rgba(140,90,43,0.32) 0%, rgba(11,8,6,0) 60%)'}} />
			<Satir t={t} bas={OS[1][0]} y={420} boyut={46} yazi="metin" agirlik={500} metin={<>UK government chemists tested<br />seized Iranian heroin.</>} />
			<div style={{position: 'absolute', left: 0, right: 0, top: 600, display: 'flex', justifyContent: 'center', alignItems: 'baseline'}}>
				<RakamSayaci
					deger={70 * p}
					boyut={330}
					basamak={2}
					genislikOrani={0.56}
					hiz={p < 1 ? 70 : 0}
					stil={{fontFamily: yaziTipleri.baslik, fontWeight: 800, color: '#C98A4E', textShadow: '0 6px 30px rgba(0,0,0,0.9)'}}
					ek={<span style={{fontFamily: yaziTipleri.baslik, fontWeight: 800, fontSize: 200, color: '#C98A4E'}}>%</span>}
				/>
			</div>
			<Satir t={t} bas={OS[1][0] + 0.2} y={950} boyut={50} yazi="etiket" aralik="0.12em" satirAraligi={1.3} metin={<>ROUGHLY THIS PURE<br />A FINE BROWN POWDER</>} renk={FILDISI} />
			<Satir t={t} bas={OS[1][2]} y={1150} boyut={56} metin={<>And it could be smoked,<br />so needles were no longer<br />a barrier for new users.</>} />
		</AbsoluteFill>
	);
};

// Alinti sahnesi: siyah-beyaz arsiv fotografi ve alinti
const AlintiSahnesi: React.FC<{
	t: number;
	bas: number;
	bitis: number;
	foto: {dosya: string; g: number; y: number; odak: [number, number]; olcek?: number};
	kunye: string;
	ust: string;
	alinti: React.ReactNode;
	alintiBoyut: number;
	alintiBas: number;
}> = ({t, bas, bitis, foto, kunye, ust, alinti, alintiBoyut, alintiBas}) => {
	const kare = kr(t);
	const g = gorunur(kare, bas, bitis);
	if (g <= 0) return null;
	const p = kenet((t - bas) / (bitis - bas));
	return (
		<AbsoluteFill style={{opacity: g}}>
			<div style={{position: 'absolute', left: 140, top: 230}}>
				<ArsivFotografi
					kaynak={staticFile(`Videolar/GoldenBrown/Foto/${foto.dosya}`)}
					genislik={800}
					yukseklik={640}
					resimGenislik={foto.g}
					resimYukseklik={foto.y}
					odak={foto.odak}
					ilerleme={p}
					olcekBas={foto.olcek ?? 1.02}
					olcekSon={(foto.olcek ?? 1.02) * 1.08}
					renk={{gri: 1, kontrast: 1.15, parlaklik: 0.92}}
				/>
				<div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(11,8,6,0) 55%, rgba(11,8,6,0.85) 100%)'}} />
				<div style={{position: 'absolute', left: 18, bottom: 14, fontFamily: yaziTipleri.metin, fontSize: 22, color: KUL, opacity: 0.9}}>{kunye}</div>
			</div>
			<Satir t={t} bas={bas} y={930} boyut={44} yazi="etiket" aralik="0.1em" metin={ust} renk={ALTIN_ACIK} />
			<Satir t={t} bas={alintiBas} y={1010} boyut={alintiBoyut} yazi="italik" agirlik={500} satirAraligi={1.16} metin={alinti} />
		</AbsoluteFill>
	);
};

const KapanisSahnesi: React.FC<{t: number}> = ({t}) => {
	const kare = kr(t);
	const g = girer(kare, SON_KART);
	if (g <= 0) return null;
	return (
		<AbsoluteFill style={{opacity: g}}>
			<Satir t={t} bas={SON_KART} y={470} boyut={50} yazi="metin" agirlik={500} metin="By 1985, UK Customs were seizing" />
			<Satir t={t} bas={SON_KART + 0.15} y={560} boyut={300} yazi="baslik" agirlik={800} renk={KIRMIZI} metin={<>334<span style={{fontFamily: yaziTipleri.metin, fontWeight: 700, fontSize: 96, color: FILDISI, marginLeft: 24}}>kg</span></>} />
			<Satir t={t} bas={olcuSn(22)} y={960} boyut={50} yazi="metin" agirlik={500} metin={<>of heroin a year.<br />The epidemic ran into the 1990s.</>} />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------------------------------------
const GoldenBrownVideo: React.FC = () => {
	const kare = useCurrentFrame();
	const t = kare / FPS;
	const kararma = ilerleme(kare, kr(VIDEO_SONU - KARARMA_SN), kr(KARARMA_SN - 1 / FPS));
	const flas = Math.max(0, 1 - Math.abs(t - SATIR[0]) / 0.09) * 0.55;
	const salla = basVurgu(t) * 3;
	return (
		<AbsoluteFill style={{backgroundColor: ZEMIN}}>
			<AbsoluteFill style={{transform: `translate(${Math.sin(t * 41) * salla}px, ${Math.cos(t * 37) * salla}px)`}}>
				<HaritaSahnesi t={t} />
				<ElKoymaSahnesi t={t} />
				<PlakSahnesi t={t} />
				<BaslikSahnesi t={t} />
				<SaflikSahnesi t={t} />
				<AlintiSahnesi
					t={t}
					bas={OS[2][0]}
					bitis={OS[3][0]}
					foto={{dosya: 'Cornwell2006.jpg', g: 573, y: 684, odak: [0.28, 0.33], olcek: 1.3}}
					kunye="Hugh Cornwell, 2006 · Barbara Mürdter, CC BY-SA 3.0"
					ust="HUGH CORNWELL TO NME, 1982"
					alinti={<>&ldquo;It&rsquo;s not about heroin.&rdquo;</>}
					alintiBoyut={84}
					alintiBas={OS[2][1]}
				/>
				<AlintiSahnesi
					t={t}
					bas={OS[3][0]}
					bitis={SON_KART}
					foto={{dosya: 'Cornwell2011.jpg', g: 1920, y: 2560, odak: [0.475, 0.37], olcek: 2.1}}
					kunye="Hugh Cornwell, 2011 · Alex Marshall, CC BY-SA 3.0"
					ust="AND TO MUSIC WEEK, 2020"
					alinti={<>&ldquo;It was about her skin and, at the same time, it was about a dangerous drug.&rdquo;</>}
					alintiBoyut={62}
					alintiBas={OS[3][0] + 0.2}
				/>
				<KapanisSahnesi t={t} />
				<DevYil t={t} />
				{/* Acilis */}
				<Satir t={t} bas={O1[0]} bitis={DALIS_BAS + 0.25} y={250} boyut={84} metin="You know this waltz." />
				<Satir t={t} bas={O1[2]} bitis={DALIS_BAS + 0.25} y={1265} boyut={64} yazi="italik" agirlik={500} metin="But what was" />
				<Satir t={t} bas={O1[3]} bitis={DALIS_BAS + 0.25} y={1338} boyut={104} yazi="baslik" agirlik={800} renk={ALTIN_ACIK} metin="golden brown?" />
				{/* 1977-78: haşhaş fotografi bir olcu boyunca tum ekran */}
				<HashasKesiti t={t} />
			</AbsoluteFill>
			<FilmGreni yogunluk={0.34} olcek={0.85} />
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
					color: FILDISI,
					opacity: 0.4,
					textShadow: '0 0 10px rgba(0,0,0,0.9)',
				}}
			>
				YASAR NIGIZ
			</div>
			{flas > 0 ? <AbsoluteFill style={{backgroundColor: '#FFF1D6', opacity: flas}} /> : null}
			{kararma > 0 ? <AbsoluteFill style={{backgroundColor: '#000', opacity: kararma}} /> : null}
		</AbsoluteFill>
	);
};

const HashasKesiti: React.FC<{t: number}> = ({t}) => {
	const bas = O3[2];
	const bitis = O3[3];
	if (!kesim(t, bas, bitis)) return null;
	const p = kenet((t - bas) / (bitis - bas));
	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			<ArsivFotografi
				kaynak={staticFile('Videolar/GoldenBrown/Foto/HashasTarlasi.jpg')}
				genislik={W}
				yukseklik={H}
				resimGenislik={3840}
				resimYukseklik={2560}
				odak={[0.78, 0.5]}
				ilerleme={p}
				olcekBas={1.0}
				olcekSon={1.08}
				renk={{gri: 1, kontrast: 1.2, parlaklik: 0.85}}
			/>
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 65%, rgba(0,0,0,0.75) 100%)'}} />
			<Satir t={t} bas={bas} y={1290} boyut={52} yazi="metin" agirlik={500} metin={<>Opium poppies, the raw material</>} />
			<Satir t={t} bas={bas} y={1365} boyut={24} yazi="metin" agirlik={400} renk={KUL} metin="Afghanistan, 2013 · U.S. Marine Corps photo, public domain" />
		</AbsoluteFill>
	);
};

export const GoldenBrownKompozisyonlari: React.FC = () => (
	<>
		<Composition id="GoldenBrown" component={GoldenBrownVideo} durationInFrames={TOPLAM_KARE} fps={FPS} width={W} height={H} />
	</>
);

