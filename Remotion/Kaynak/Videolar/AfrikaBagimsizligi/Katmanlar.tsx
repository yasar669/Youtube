// Afrika videosunun harita ustu katmanlari: arsiv fotograflari, alintilar, sayi ve tarih kartlari, bolum kartlari,
// tarih/sayac gostergesi. Zamanlar anlatim cumlelerine baglidir (Veri.T). Alintilar Arastirma/Bulgular.md'deki
// dogrulanmis metinlerdir; fotograf kunyeleri Gorsel/Lisanslar.json ve Arastirma/GorselKaynaklar.md'den gelir.
import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {renkler, yaziTipleri} from '../../Ortak/Video/Kimlik';
import {ArsivFotografi} from '../../Ortak/Video/ArsivFotografi';
import {YilSayaci} from '../../Ortak/Video/YilSayaci';
import {FPS, T, TS, ZAMANLAMA, bagimsizSayisi} from './Veri';
import {SAYAC_ARALIKLARI, YIL_ARALIKLARI} from './Plan';
import {degerAl, tarihAl} from './Harita';
import FotoVerisi from './Fotolar.json';
import senaryo from '../../../../Videolar/Uzun/AfrikaBagimsizligi/Senaryo/Senaryo.json';

const FOTOLAR = FotoVerisi as unknown as Record<string, {dosya: string; g: number; y: number; odak?: [number, number]}>;
const kenet = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const yumusak = Easing.bezier(0.45, 0, 0.2, 1);
const ilerle = (x: number, sure: number) => interpolate(x, [0, sure], [0, 1], {...kenet, easing: yumusak});
const gorunur = (t: number, bas: number, bit: number, giris = 0.6, cikis = 0.6) => Math.min(ilerle(t - bas, giris), 1 - ilerle(t - (bit - cikis), cikis));

const KREM = renkler.kagit;
const ALTIN = '#E9C46A';
const GOLGE = '0 2px 14px rgba(0,0,0,0.85), 0 0 3px rgba(0,0,0,0.8)';

// Kunyeler (kisa)
const KUNYE: Record<string, string> = {
	BerlinKonferansi1884Roessler: 'Engraving: Adalbert von Roessler, 1884 · public domain',
	BerlinKonferansiKarikatur1885LIllustration: "L'Illustration, January 1885 · CC0",
	BerlinGenelSenediMuhurler1885: 'General Act of Berlin, 1885 · photo: Karmakolle, CC BY-SA 4.0',
	AfrikaHaritasi1887Stanford: 'Stanford, London, 1887 · public domain',
	MenelikTahtta: 'Emperor Menelik II · public domain',
	SenegalTirailleurSiperDonusu: 'Nationaal Archief · CC0',
	KingsAfricanRiflesBirmanya1944: 'No 9 Army Film & Photographic Unit · public domain',
	NkrumahVoltaSelamlama1962: 'Photo: L. A. van Es / ASC Leiden, CC BY-SA 4.0',
	AltinSahiliSomurgePulu1954: 'Gold Coast stamp, 1954 · public domain',
	GanaBagimsizlikSursarjliPul1957: 'Ghana overprint, 1957 · public domain',
	SekouToureCarter1979: 'Photo: M. S. Trikosko, Library of Congress · public domain',
	DakarSuvariGecidi1962: 'Photo: M. van Dis / ASC Leiden, CC BY-SA 4.0',
	LumumbaBrukselYuvarlakMasa1960: 'Photo: Harry Pot / Anefo, Nationaal Archief · CC0',
	BMKarar1514Belgesi1960: 'UN General Assembly Resolution 1514 (XV) · public domain',
	BenBellaBeyazSaray1962: 'Photo: Abbie Rowe, JFK Library · public domain',
	LizbonAskerlerPracaDoComercio1975: 'Photo: Rob Mieremet / Anefo, Nationaal Archief · CC0',
	AgostinhoNetoHollanda1975: 'Photo: Rob Mieremet / Anefo, Nationaal Archief · CC0',
	MugabeBagimsizlik1980: 'Archives New Zealand, CC BY-SA 2.0',
	NujomaSchiphol1980: 'Photo: Koen Suyk / Anefo, Nationaal Archief · CC0',
	HaileSelassieKennedy1963: 'JFK Library · public domain',
	HouphouetBoignyBeyazSaray1962: 'Photo: Robert L. Knudsen, JFK Library · public domain',
	GuneySudanBayrakJuba2011: 'Photo: Jenn Warren / USAID · public domain',
	DakarBayramKalabaligi1962: 'Photo: M. van Dis / ASC Leiden, CC BY-SA 4.0',
};

export type Katman =
	| {tur: 'foto'; bas: number; bit: number; foto: string; yer: 'sol' | 'orta'; aciklama?: string; yukseklik?: number}
	| {tur: 'tam'; bas: number; bit: number; foto: string; aciklama?: string; kayma?: [number, number]}
	| {tur: 'pul'; bas: number; bit: number; gecis: number}
	| {tur: 'alinti'; bas: number; bit: number; metin: string; kisi: string; alt?: string; boyut?: number}
	| {tur: 'vurgu'; bas: number; bit: number; metin: string}
	| {tur: 'sayi'; bas: number; bit: number; deger: string; etiket: string; not?: string}
	| {tur: 'tarih'; bas: number; bit: number; metin: string; alt?: string}
	| {tur: 'liste'; bas: number; bit: number; ust: string; satirlar: string[]; not?: string}
	| {tur: 'damga'; bas: number; bit: number; metin: string}
	| {tur: 'baslik'; bas: number; bit: number};

export const KATMANLAR: Katman[] = [
	// Giris
	{tur: 'baslik', bas: T('S03', 4, 0.3), bit: T('B1', 0, 0.2)},
	// Bolum 1
	{tur: 'foto', bas: T('S04', 0, 3.3), bit: TS('S04', 1, 0.4), foto: 'BerlinKonferansi1884Roessler', yer: 'sol', aciklama: 'The Berlin Conference, 1884'},
	{tur: 'vurgu', bas: T('S04', 2, 0.0), bit: TS('S04', 2, 1.0), metin: 'No African was at the table.'},
	{tur: 'foto', bas: T('S05', 0, 0.0), bit: TS('S05', 1, 0.6), foto: 'BerlinKonferansiKarikatur1885LIllustration', yer: 'orta', aciklama: 'A French cartoon of the conference, January 1885'},
	{tur: 'damga', bas: T('S05', 1, 0.0), bit: TS('S05', 1, 0.6), metin: 'MYTH'},
	{tur: 'foto', bas: T('S05', 2, 0.2), bit: T('S05', 3, 0.2), foto: 'BerlinGenelSenediMuhurler1885', yer: 'sol', aciklama: 'The General Act of Berlin, signed 26 February 1885'},
	{tur: 'foto', bas: T('S06', 0, 0.3), bit: TS('S06', 0, 0.3), foto: 'AfrikaHaritasi1887Stanford', yer: 'sol', aciklama: 'Africa, as mapped in London in 1887'},
	{tur: 'sayi', bas: T('S06', 1, 0.0), bit: TS('S06', 1, 0.6), deger: '1/5', etiket: "of Africa's eventual borders had been fixed by 1887", not: 'by length'},
	{tur: 'tarih', bas: T('S06', 2, 0.4), bit: TS('S06', 2, 0.6), metin: '1890', alt: 'ANGLO-GERMAN TREATY'},
	{tur: 'sayi', bas: T('S07', 1, 0.0), bit: TS('S07', 1, 0.6), deger: '1/3', etiket: 'of the 107 borders between African states are mainly straight lines', not: 'Paine et al., 2025'},
	{tur: 'sayi', bas: T('S07', 3, 0.0), bit: TS('S07', 3, 0.8), deger: '28%', etiket: 'of mapped ethnic groups have at least a tenth of their homeland in another country', not: 'Michalopoulos & Papaioannou, 2016'},
	{tur: 'foto', bas: T('S08', 1, 0.2), bit: TS('S08', 1, 0.4), foto: 'MenelikTahtta', yer: 'sol', aciklama: 'Emperor Menelik II of Ethiopia'},
	{tur: 'alinti', bas: T('S08', 4, 0.0), bit: TS('S08', 4, 1.4), metin: 'a very brief span indeed', kisi: 'Adu Boahen, Ghanaian historian', alt: 'on the length of colonial rule in most of Africa'},
	// Bolum 2
	{tur: 'tam', bas: T('S09', 0, 0.0), bit: T('S09', 1, 0.3), foto: 'SenegalTirailleurSiperDonusu', aciklama: 'Tirailleurs sénégalais returning from the front, c. 1917'},
	{tur: 'sayi', bas: T('S09', 1, 0.0), bit: TS('S09', 1, 0.5), deger: '1,000,000', etiket: "African carriers in Britain's First World War campaigns in Africa", not: 'estimate'},
	{tur: 'tam', bas: T('S10', 0, 0.0), bit: TS('S10', 0, 0.4), foto: 'KingsAfricanRiflesBirmanya1944', aciklama: "East African troops of the King's African Rifles, Burma, 1944"},
	{tur: 'sayi', bas: T('S10', 0, 1.4), bit: TS('S10', 0, 0.4), deger: '500,000+', etiket: 'Africans in British uniform by the end of the Second World War', not: 'estimate'},
	{tur: 'alinti', bas: T('S10', 1, 0.3), bit: TS('S10', 1, 0.6), metin: 'respect the right of all peoples to choose the form of government under which they will live', kisi: 'The Atlantic Charter', alt: 'Roosevelt and Churchill, August 1941'},
	{tur: 'alinti', bas: T('S10', 2, 0.3), bit: TS('S10', 2, 0.6), metin: '“primarily” the nations of Europe “now under the Nazi yoke” ... the British Empire: “quite a separate problem”', kisi: 'Winston Churchill', alt: 'House of Commons, 1941', boyut: 50},
	{tur: 'liste', bas: T('S11', 0, 0.0), bit: TS('S11', 0, 0.5), ust: 'MANCHESTER · OCTOBER 1945', satirlar: ['Fifth Pan-African Congress', 'W. E. B. Du Bois, president', 'Kwame Nkrumah, Gold Coast', 'Jomo Kenyatta, Kenya']},
	{tur: 'alinti', bas: T('S11', 1, 0.0), bit: TS('S11', 1, 0.6), metin: 'a sacred trust', kisi: 'Charter of the United Nations, 1945', alt: 'on the well-being of colonised peoples'},
	{tur: 'tarih', bas: T('S11', 2, 0.3), bit: TS('S11', 2, 0.5), metin: '1947', alt: 'INDIA · THEN CEYLON, BURMA, INDONESIA'},
	// Bolum 3
	{tur: 'pul', bas: T('S13', 0, 1.2), bit: TS('S13', 0, 0.8), gecis: 2.6},
	{tur: 'foto', bas: T('S13', 1, 0.0), bit: TS('S13', 1, 0.3), foto: 'NkrumahVoltaSelamlama1962', yer: 'sol', aciklama: 'Kwame Nkrumah, 1962'},
	{tur: 'alinti', bas: T('S13', 2, 0.0), bit: TS('S13', 2, 1.2), metin: 'At long last, the battle has ended! And thus Ghana, your beloved country, is free forever!', kisi: 'Kwame Nkrumah', alt: 'Accra, 6 March 1957'},
	{tur: 'foto', bas: T('S14', 1, 0.3), bit: TS('S14', 1, 0.3), foto: 'SekouToureCarter1979', yer: 'sol', aciklama: 'Sékou Touré (centre, in white), photographed in 1979'},
	{tur: 'alinti', bas: T('S14', 2, 0.0), bit: TS('S14', 2, 1.0), metin: 'We prefer poverty in freedom to riches in slavery.', kisi: 'Sékou Touré to Charles de Gaulle', alt: 'Conakry, 25 August 1958'},
	{tur: 'sayi', bas: T('S14', 3, 0.0), bit: TS('S14', 3, 0.4), deger: '95%', etiket: 'of valid votes in Guinea: “No”', not: '28 September 1958'},
	// Bolum 4
	{tur: 'alinti', bas: T('S15', 1, 0.0), bit: TS('S15', 1, 1.0), metin: 'The wind of change is blowing through this continent, and whether we like it or not, this growth of national consciousness is a political fact.', kisi: 'Harold Macmillan', alt: 'Cape Town, 3 February 1960', boyut: 50},
	{tur: 'tam', bas: T('S16', 0, 0.0), bit: TS('S16', 0, 0.3), foto: 'DakarSuvariGecidi1962', aciklama: 'Independence Day parade, Dakar, 1962'},
	{tur: 'sayi', bas: T('S16', 1, 0.0), bit: TS('S16', 1, 0.4), deger: '17', etiket: 'African states won independence in 1960', not: '14 of them from France'},
	{tur: 'foto', bas: T('S17', 1, 0.3), bit: TS('S17', 1, 0.4), foto: 'LumumbaBrukselYuvarlakMasa1960', yer: 'sol', aciklama: 'Patrice Lumumba in Brussels, January 1960'},
	{tur: 'alinti', bas: T('S17', 2, 0.0), bit: TS('S17', 2, 1.0), metin: 'We have been the victims of ironic taunts, of insults, of blows that we were forced to endure morning, noon, and night, because we were blacks.', kisi: 'Patrice Lumumba', alt: 'Léopoldville, 30 June 1960 · translation: Helen R. Lane', boyut: 48},
	{tur: 'tarih', bas: T('S17', 4, 0.0), bit: TS('S17', 4, 0.8), metin: '17 JANUARY 1961', alt: 'LUMUMBA KILLED IN KATANGA'},
	{tur: 'liste', bas: T('S17', 5, 0.0), bit: TS('S17', 5, 0.8), ust: 'BELGIUM', satirlar: ['2001 · parliamentary inquiry: “moral responsibility”', '2002 · formal apology']},
	{tur: 'foto', bas: T('S18', 0, 0.0), bit: TS('S18', 0, 0.0), foto: 'BMKarar1514Belgesi1960', yer: 'sol', aciklama: 'Resolution 1514 (XV), 14 December 1960', yukseklik: 760},
	{tur: 'sayi', bas: T('S18', 1, 0.0), bit: TS('S18', 1, 0.8), deger: '89 – 0', etiket: 'votes for and against', not: '9 abstentions: among them Britain, France, Belgium, Portugal, Spain, South Africa and the United States'},
	// Bolum 5
	{tur: 'tarih', bas: T('S19', 1, 0.0), bit: T('S19', 1, 2.8), metin: '1830', alt: 'FRANCE TAKES ALGIERS'},
	{tur: 'tarih', bas: T('S19', 1, 2.8), bit: TS('S19', 1, 0.5), metin: '1848', alt: 'COASTAL ALGERIA MADE PART OF FRANCE'},
	{tur: 'tarih', bas: T('S19', 2, 0.0), bit: TS('S19', 2, 0.3), metin: 'NOVEMBER 1954', alt: 'THE WAR BEGINS'},
	{tur: 'liste', bas: T('S19', 3, 0.0), bit: TS('S19', 3, 0.6), ust: 'ALGERIAN DEAD · STILL DISPUTED', satirlar: ['Official Algerian figure: over 1,000,000', "Most historians' estimates: c. 250,000 – 400,000", 'French soldiers: c. 25,000'], not: 'all figures are estimates'},
	{tur: 'foto', bas: T('S19', 4, 2.9), bit: TS('S19', 4, 0.6), foto: 'BenBellaBeyazSaray1962', yer: 'sol', aciklama: 'Ahmed Ben Bella at the White House, October 1962'},
	{tur: 'tarih', bas: T('S20', 0, 0.2), bit: TS('S20', 0, 0.3), metin: 'OCTOBER 1952', alt: 'STATE OF EMERGENCY IN KENYA'},
	{tur: 'liste', bas: T('S20', 1, 0.0), bit: TS('S20', 1, 0.5), ust: 'MAU MAU UPRISING · DEATHS DISPUTED', satirlar: ['Official British figures: c. 11,000 – 12,000 rebels killed', 'Some historians: much higher'], not: 'estimates'},
	{tur: 'tam', bas: T('S21', 1, 4.0), bit: TS('S21', 1, 0.3), foto: 'LizbonAskerlerPracaDoComercio1975', aciklama: 'Lisbon after the Carnation Revolution, February 1975'},
	{tur: 'foto', bas: T('S21', 3, 0.0), bit: TS('S21', 3, 0.5), foto: 'AgostinhoNetoHollanda1975', yer: 'sol', aciklama: 'Agostinho Neto of the MPLA, April 1975'},
	{tur: 'tarih', bas: T('S22', 1, 0.0), bit: TS('S22', 1, 0.5), metin: '11 NOVEMBER 1965', alt: "RHODESIA'S UNRECOGNISED DECLARATION"},
	{tur: 'foto', bas: T('S22', 2, 0.9), bit: TS('S22', 2, 0.6), foto: 'MugabeBagimsizlik1980', yer: 'sol', aciklama: 'Robert Mugabe, 1980'},
	{tur: 'foto', bas: T('S22', 3, 0.8), bit: TS('S22', 3, 0.5), foto: 'NujomaSchiphol1980', yer: 'sol', aciklama: 'Sam Nujoma of SWAPO, 1980'},
	// Bolum 6
	{tur: 'foto', bas: T('S23', 1, 0.6), bit: TS('S23', 2, 0.3), foto: 'HaileSelassieKennedy1963', yer: 'sol', aciklama: 'Haile Selassie in Washington, October 1963'},
	{tur: 'alinti', bas: T('S23', 3, 0.0), bit: TS('S23', 3, 0.8), metin: 'cross-hatched and checker-boarded by artificial and arbitrary boundaries', kisi: 'Emperor Haile Selassie', alt: 'Addis Ababa, May 1963'},
	{tur: 'alinti', bas: T('S23', 4, 0.0), bit: TS('S23', 4, 0.8), metin: 'the scars of history', kisi: 'Félix Houphouët-Boigny', alt: 'Ivory Coast, 1963'},
	{tur: 'alinti', bas: T('S24', 0, 0.0), bit: TS('S24', 0, 0.8), metin: 'We must take Africa as it is.', kisi: 'Modibo Keita, president of Mali', alt: 'Addis Ababa, May 1963'},
	{tur: 'alinti', bas: T('S24', 1, 0.0), bit: TS('S24', 1, 0.8), metin: 'It is in the interest of all Africans now to respect the frontiers drawn on the maps, whether they are good or bad, by the former colonizers.', kisi: 'Aklilu Habte-Wold, prime minister of Ethiopia', alt: 'Addis Ababa, May 1963', boyut: 48},
	{tur: 'alinti', bas: T('S24', 3, 0.0), bit: TS('S24', 3, 0.8), metin: 'to respect the borders existing on their achievement of national independence', kisi: 'Resolution of the OAU summit', alt: 'Cairo, July 1964'},
	{tur: 'tarih', bas: T('S25', 2, 0.0), bit: TS('S25', 2, 0.4), metin: '1967 – 1970', alt: 'THE NIGERIAN CIVIL WAR'},
	{tur: 'liste', bas: T('S25', 3, 0.0), bit: TS('S25', 3, 0.8), ust: 'DEATHS · ESTIMATES VARY ENORMOUSLY', satirlar: ['Up to about 3,000,000 by some accounts', 'Famine among the main causes']},
	{tur: 'foto', bas: T('S26', 2, 2.4), bit: TS('S26', 2, 0.4), foto: 'GuneySudanBayrakJuba2011', yer: 'sol', aciklama: 'Juba, 9 July 2011'},
];

// ---------- Bilesenler ----------

const Kunye: React.FC<{foto: string; g: number; sol?: number; alt?: number}> = ({foto, g, sol = 48, alt = 34}) =>
	KUNYE[foto] ? (
		<div style={{position: 'absolute', left: sol, bottom: alt, fontFamily: yaziTipleri.metin, fontSize: 18, color: KREM, opacity: 0.62 * g, textShadow: GOLGE}}>{KUNYE[foto]}</div>
	) : null;

const FotoKarti: React.FC<{k: Extract<Katman, {tur: 'foto'}>; t: number}> = ({k, t}) => {
	const g = gorunur(t, k.bas, k.bit);
	if (g <= 0) return null;
	const f = FOTOLAR[k.foto];
	const yuk = k.yukseklik ?? (k.yer === 'orta' ? 720 : 620);
	const gen = Math.min(k.yer === 'orta' ? 1100 : 760, (yuk * f.g) / f.y);
	const yukGercek = Math.min(yuk, (gen * f.y) / f.g);
	const ilerleme = Math.min(1, (t - k.bas) / Math.max(1, k.bit - k.bas));
	const sol = k.yer === 'orta' ? 960 - gen / 2 : 110 + (760 - gen) / 2;
	const ust = 540 - yukGercek / 2 - 20;
	return (
		<AbsoluteFill style={{opacity: g}}>
			{k.yer === 'orta' ? <AbsoluteFill style={{background: 'rgba(4,6,10,0.72)'}} /> : <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(4,6,10,0.78) 0%, rgba(4,6,10,0.45) 48%, rgba(4,6,10,0) 70%)'}} />}
			<div style={{position: 'absolute', left: sol, top: ust + (1 - g) * 18}}>
				<ArsivFotografi
					kaynak={staticFile(f.dosya)}
					genislik={gen}
					yukseklik={yukGercek}
					resimGenislik={f.g}
					resimYukseklik={f.y}
					odak={f.odak}
					ilerleme={ilerleme}
					olcekBas={1.0}
					olcekSon={1.06}
					renk={{gri: 0, kontrast: 1.04, parlaklik: 0.98}}
					cerceve={{kalinlik: 7, renk: '#EDE5D2', golge: '0 24px 60px rgba(0,0,0,0.7)'}}
				/>
				{k.aciklama ? (
					<div style={{marginTop: 16, width: gen + 14, fontFamily: yaziTipleri.baslikItalik, fontStyle: 'italic', fontSize: 28, color: KREM, textShadow: GOLGE, textAlign: k.yer === 'orta' ? 'center' : 'left'}}>
						{k.aciklama}
					</div>
				) : null}
			</div>
			<Kunye foto={k.foto} g={g} />
		</AbsoluteFill>
	);
};

const TamFoto: React.FC<{k: Extract<Katman, {tur: 'tam'}>; t: number}> = ({k, t}) => {
	const g = gorunur(t, k.bas, k.bit, 0.8, 0.8);
	if (g <= 0) return null;
	const f = FOTOLAR[k.foto];
	const ilerleme = Math.min(1, (t - k.bas) / Math.max(1, k.bit - k.bas));
	return (
		<AbsoluteFill style={{opacity: g, background: '#000'}}>
			<ArsivFotografi
				kaynak={staticFile(f.dosya)}
				genislik={1920}
				yukseklik={1080}
				resimGenislik={f.g}
				resimYukseklik={f.y}
				odak={f.odak}
				ilerleme={ilerleme}
				olcekBas={1.02}
				olcekSon={1.1}
				kayma={k.kayma ?? [0, -0.03]}
				renk={{gri: 0.15, kontrast: 1.05, parlaklik: 0.92}}
			/>
			<AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0) 32%), radial-gradient(ellipse 80% 70% at 50% 50%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.5) 100%)'}} />
			{k.aciklama ? (
				<div style={{position: 'absolute', left: 64, bottom: 74, fontFamily: yaziTipleri.baslikItalik, fontStyle: 'italic', fontSize: 34, color: KREM, textShadow: GOLGE}}>{k.aciklama}</div>
			) : null}
			<Kunye foto={k.foto} g={g} sol={64} alt={40} />
		</AbsoluteFill>
	);
};

const PulGecisi: React.FC<{k: Extract<Katman, {tur: 'pul'}>; t: number}> = ({k, t}) => {
	const g = gorunur(t, k.bas, k.bit);
	if (g <= 0) return null;
	const a = FOTOLAR.AltinSahiliSomurgePulu1954;
	const b = FOTOLAR.GanaBagimsizlikSursarjliPul1957;
	const p = ilerle(t - k.bas - k.gecis, 0.5);
	const yuk = 520;
	const gen = (yuk * a.g) / a.y;
	const sarsinti = p > 0 && p < 1 ? Math.sin(p * Math.PI) * 4 : 0;
	return (
		<AbsoluteFill style={{opacity: g}}>
			<AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(4,6,10,0.8) 0%, rgba(4,6,10,0.4) 50%, rgba(4,6,10,0) 72%)'}} />
			<div style={{position: 'absolute', left: 120, top: 270 + sarsinti, width: gen, height: yuk, transform: 'rotate(-2deg)', filter: 'drop-shadow(0 20px 40px rgba(0,0,0,0.7))'}}>
				<Img src={staticFile(a.dosya)} style={{position: 'absolute', inset: 0, width: gen, height: yuk}} />
				<Img src={staticFile(b.dosya)} style={{position: 'absolute', inset: 0, width: gen, height: yuk, opacity: p}} />
			</div>
			<div style={{position: 'absolute', left: 120, top: 820, width: gen + 60, fontFamily: yaziTipleri.baslikItalik, fontStyle: 'italic', fontSize: 28, color: KREM, textShadow: GOLGE}}>
				{p < 0.5 ? 'A Gold Coast stamp, 1954' : 'The same stamp, overprinted: Ghana, 6 March 1957'}
			</div>
			<Kunye foto={p < 0.5 ? 'AltinSahiliSomurgePulu1954' : 'GanaBagimsizlikSursarjliPul1957'} g={g} />
		</AbsoluteFill>
	);
};

const Alinti: React.FC<{k: Extract<Katman, {tur: 'alinti'}>; t: number}> = ({k, t}) => {
	const g = gorunur(t, k.bas, k.bit, 0.7, 0.7);
	if (g <= 0) return null;
	const boyut = k.boyut ?? (k.metin.length < 40 ? 76 : k.metin.length < 100 ? 60 : 52);
	const kelimeler = k.metin.split(' ');
	const yazim = Math.max(0.9, Math.min(2.2, kelimeler.length * 0.09));
	const gorunenKelime = Math.ceil(kelimeler.length * ilerle(t - k.bas - 0.2, yazim));
	const tirnak = k.metin.startsWith('“') ? '' : '“';
	const kapanis = k.metin.endsWith('”') ? '' : '”';
	return (
		<AbsoluteFill style={{opacity: g}}>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 75% at 50% 50%, rgba(4,6,10,0.82) 0%, rgba(4,6,10,0.9) 100%)'}} />
			<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
				<div style={{width: 1380, textAlign: 'center'}}>
					<div style={{fontFamily: yaziTipleri.baslikItalik, fontStyle: 'italic', fontSize: boyut, lineHeight: 1.28, color: KREM, textShadow: GOLGE}}>
						{tirnak}
						{kelimeler.map((w, i) => (
							<span key={i} style={{opacity: i < gorunenKelime ? 1 : 0.0, transition: 'none'}}>
								{w}
								{i < kelimeler.length - 1 ? ' ' : ''}
							</span>
						))}
						{kapanis}
					</div>
					<div style={{marginTop: 44, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, opacity: ilerle(t - k.bas - 0.5, 0.6)}}>
						<div style={{width: 60, height: 2, background: ALTIN}} />
						<div style={{fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 30, letterSpacing: 3, color: ALTIN}}>{k.kisi.toUpperCase()}</div>
						<div style={{width: 60, height: 2, background: ALTIN}} />
					</div>
					{k.alt ? <div style={{marginTop: 12, fontFamily: yaziTipleri.metin, fontSize: 24, color: KREM, opacity: 0.75 * ilerle(t - k.bas - 0.6, 0.6)}}>{k.alt}</div> : null}
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

const Vurgu: React.FC<{k: Extract<Katman, {tur: 'vurgu'}>; t: number}> = ({k, t}) => {
	const g = gorunur(t, k.bas, k.bit, 0.5, 0.6);
	if (g <= 0) return null;
	return (
		<AbsoluteFill style={{opacity: g}}>
			<AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(4,6,10,0.85) 0%, rgba(4,6,10,0.55) 55%, rgba(4,6,10,0.2) 100%)'}} />
			<div style={{position: 'absolute', left: 120, top: 470, fontFamily: yaziTipleri.baslik, fontWeight: 800, fontSize: 82, color: KREM, textShadow: GOLGE, transform: `translateX(${(1 - g) * -20}px)`}}>
				{k.metin}
			</div>
		</AbsoluteFill>
	);
};

const SolPanel: React.FC<{g: number; children: React.ReactNode}> = ({g, children}) => (
	<AbsoluteFill style={{opacity: g}}>
		<AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(4,6,10,0.94) 0%, rgba(4,6,10,0.82) 36%, rgba(4,6,10,0.35) 54%, rgba(4,6,10,0) 66%)'}} />
		<div style={{position: 'absolute', left: 110, top: 300, width: 700, transform: `translateY(${(1 - g) * 14}px)`}}>{children}</div>
	</AbsoluteFill>
);

const SayiKart: React.FC<{k: Extract<Katman, {tur: 'sayi'}>; t: number}> = ({k, t}) => {
	const g = gorunur(t, k.bas, k.bit, 0.5, 0.6);
	if (g <= 0) return null;
	return (
		<SolPanel g={g}>
			<div style={{fontFamily: yaziTipleri.baslik, fontWeight: 800, fontSize: k.deger.length > 7 ? 120 : 160, lineHeight: 1, color: ALTIN, textShadow: GOLGE}}>{k.deger}</div>
			<div style={{marginTop: 18, fontFamily: yaziTipleri.metin, fontWeight: 500, fontSize: 38, lineHeight: 1.25, color: KREM, textShadow: GOLGE}}>{k.etiket}</div>
			{k.not ? <div style={{marginTop: 16, fontFamily: yaziTipleri.etiket, fontWeight: 500, fontSize: 24, letterSpacing: 1.5, color: KREM, opacity: 0.7}}>{k.not}</div> : null}
		</SolPanel>
	);
};

const TarihKart: React.FC<{k: Extract<Katman, {tur: 'tarih'}>; t: number}> = ({k, t}) => {
	const g = gorunur(t, k.bas, k.bit, 0.4, 0.5);
	if (g <= 0) return null;
	return (
		<SolPanel g={g}>
			<div style={{fontFamily: yaziTipleri.baslik, fontWeight: 800, fontSize: k.metin.length > 12 ? 78 : k.metin.length > 8 ? 96 : 150, lineHeight: 1, color: KREM, textShadow: GOLGE}}>{k.metin}</div>
			{k.alt ? (
				<div style={{marginTop: 18, display: 'flex', alignItems: 'center', gap: 16}}>
					<div style={{width: 46, height: 3, background: ALTIN}} />
					<div style={{fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 30, letterSpacing: 3, color: ALTIN}}>{k.alt}</div>
				</div>
			) : null}
		</SolPanel>
	);
};

const ListeKart: React.FC<{k: Extract<Katman, {tur: 'liste'}>; t: number}> = ({k, t}) => {
	const g = gorunur(t, k.bas, k.bit, 0.5, 0.6);
	if (g <= 0) return null;
	return (
		<SolPanel g={g}>
			<div style={{fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 28, letterSpacing: 3, color: ALTIN, marginBottom: 22}}>{k.ust}</div>
			{k.satirlar.map((s, i) => (
				<div
					key={i}
					style={{
						fontFamily: i === 0 ? yaziTipleri.baslik : yaziTipleri.metin,
						fontWeight: i === 0 ? 700 : 500,
						fontSize: i === 0 ? 46 : 36,
						lineHeight: 1.3,
						color: KREM,
						textShadow: GOLGE,
						opacity: ilerle(t - k.bas - 0.3 - i * 0.45, 0.5),
						marginBottom: 10,
					}}
				>
					{s}
				</div>
			))}
			{k.not ? <div style={{marginTop: 14, fontFamily: yaziTipleri.etiket, fontWeight: 500, fontSize: 24, letterSpacing: 1.5, color: KREM, opacity: 0.7}}>{k.not}</div> : null}
		</SolPanel>
	);
};

const Damga: React.FC<{k: Extract<Katman, {tur: 'damga'}>; t: number}> = ({k, t}) => {
	const g = gorunur(t, k.bas, k.bit, 0.15, 0.5);
	if (g <= 0) return null;
	const vurus = 1 + 0.35 * (1 - ilerle(t - k.bas, 0.25));
	return (
		<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: g}}>
			<div
				style={{
					transform: `rotate(-12deg) scale(${vurus})`,
					border: `10px solid ${renkler.crimson}`,
					padding: '10px 46px',
					fontFamily: yaziTipleri.etiket,
					fontWeight: 700,
					fontSize: 150,
					letterSpacing: 18,
					color: renkler.crimson,
					background: 'rgba(242,234,214,0.08)',
					mixBlendMode: 'normal',
					textShadow: '0 0 1px rgba(0,0,0,0.3)',
				}}
			>
				{k.metin}
			</div>
		</AbsoluteFill>
	);
};

const BaslikKarti: React.FC<{k: Extract<Katman, {tur: 'baslik'}>; t: number}> = ({k, t}) => {
	const g = gorunur(t, k.bas, k.bit, 1.0, 0.8);
	if (g <= 0) return null;
	const a = ilerle(t - k.bas, 1.2);
	const b = ilerle(t - k.bas - 1.0, 1.2);
	return (
		<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: g}}>
			<div style={{textAlign: 'center', textShadow: '0 4px 30px rgba(0,0,0,0.9)'}}>
				<div style={{fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 30, letterSpacing: 14, color: ALTIN, opacity: a}}>AFRICA · 1880 – TODAY</div>
				<div style={{marginTop: 20, fontFamily: yaziTipleri.baslik, fontWeight: 800, fontSize: 104, color: KREM, opacity: a, transform: `translateY(${(1 - a) * 14}px)`}}>
					The Colours Changed.
				</div>
				<div style={{fontFamily: yaziTipleri.baslik, fontWeight: 800, fontSize: 104, color: KREM, opacity: b, transform: `translateY(${(1 - b) * 14}px)`}}>
					The Lines Stayed.
				</div>
			</div>
		</AbsoluteFill>
	);
};

// Bolum kartlari: Senaryo.json'daki B sahneleri
type BKart = {id: string; kart: {ust: string; satir: string; yil: string}};
const BOLUMLER = (senaryo.sahneler as unknown as (BKart | {id: string})[]).filter((s): s is BKart => 'kart' in s);
const BolumKarti: React.FC<{t: number}> = ({t}) => {
	for (const b of BOLUMLER) {
		const z = ZAMANLAMA.sahneler.find((s) => s.id === b.id)!;
		const bas = z.bas - 0.4;
		const bit = z.son + 0.5;
		if (t < bas || t > bit) continue;
		const g = gorunur(t, bas, bit, 0.5, 0.6);
		const cizgi = ilerle(t - bas - 0.2, 1.0);
		return (
			<AbsoluteFill style={{opacity: g}}>
				<AbsoluteFill style={{background: 'rgba(3,4,8,0.86)'}} />
				<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
					<div style={{textAlign: 'center'}}>
						<div style={{fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 28, letterSpacing: 12, color: ALTIN}}>{b.kart.ust}</div>
						<div style={{margin: '22px auto', width: 420 * cizgi, height: 2, background: ALTIN, opacity: 0.8}} />
						<div style={{fontFamily: yaziTipleri.baslik, fontWeight: 800, fontSize: 96, color: KREM}}>{b.kart.satir}</div>
						<div style={{marginTop: 10, fontFamily: yaziTipleri.metin, fontSize: 32, letterSpacing: 4, color: KREM, opacity: 0.7}}>{b.kart.yil}</div>
					</div>
				</AbsoluteFill>
			</AbsoluteFill>
		);
	}
	return null;
};

// Sol ust: yil (veya tarih) ve bagimsiz devlet sayaci
const araliktaGorunurluk = (araliklar: [number, number][], t: number) =>
	araliklar.reduce((g, [a, b]) => Math.max(g, gorunur(t, a, b, 0.6, 0.6)), 0);

// Kartlar acikken gosterge geri cekilir (ust uste binmesin)
const ortu = (t: number) =>
	KATMANLAR.reduce((m, k) => {
		if (t < k.bas - 0.6 || t > k.bit + 0.6) return m;
		return Math.max(m, gorunur(t, k.bas - 0.3, k.bit + 0.3, 0.5, 0.5));
	}, 0);

const Gosterge: React.FC<{t: number}> = ({t}) => {
	const o = 1 - ortu(t);
	const gy = araliktaGorunurluk(YIL_ARALIKLARI, t) * o;
	const gs = araliktaGorunurluk(SAYAC_ARALIKLARI, t) * o;
	if (gy <= 0 && gs <= 0) return null;
	const yil = tarihAl(t);
	const hiz = (tarihAl(t + 1 / FPS) - yil) * FPS;
	const sayi = bagimsizSayisi(yil);
	return (
		<AbsoluteFill>
			{gy > 0 ? (
				<div style={{position: 'absolute', left: 84, top: 54, opacity: gy}}>
					<YilSayaci deger={Math.floor(yil + 1e-6)} basamak={4} boyut={112} hiz={hiz} hizalama="left" stil={{fontFamily: yaziTipleri.baslik, fontWeight: 800, color: KREM, textShadow: GOLGE}} />
				</div>
			) : null}
			{gs > 0 ? (
				<div style={{position: 'absolute', left: 88, top: gy > 0 ? 180 : 70, opacity: gs, textShadow: GOLGE}}>
					<div style={{fontFamily: yaziTipleri.etiket, fontWeight: 700, fontSize: 22, letterSpacing: 3, color: ALTIN}}>INDEPENDENT AFRICAN STATES</div>
					<div style={{fontFamily: yaziTipleri.baslik, fontWeight: 800, fontSize: 64, color: KREM, lineHeight: 1.1}}>{sayi}</div>
				</div>
			) : null}
		</AbsoluteFill>
	);
};

export const UstKatmanlar: React.FC = () => {
	const kare = useCurrentFrame();
	const t = kare / FPS;
	return (
		<AbsoluteFill>
			<Gosterge t={t} />
			{KATMANLAR.filter((k) => t >= k.bas - 0.1 && t <= k.bit + 0.1).map((k, i) => {
				switch (k.tur) {
					case 'foto':
						return <FotoKarti key={i} k={k} t={t} />;
					case 'tam':
						return <TamFoto key={i} k={k} t={t} />;
					case 'pul':
						return <PulGecisi key={i} k={k} t={t} />;
					case 'alinti':
						return <Alinti key={i} k={k} t={t} />;
					case 'vurgu':
						return <Vurgu key={i} k={k} t={t} />;
					case 'sayi':
						return <SayiKart key={i} k={k} t={t} />;
					case 'tarih':
						return <TarihKart key={i} k={k} t={t} />;
					case 'liste':
						return <ListeKart key={i} k={k} t={t} />;
					case 'damga':
						return <Damga key={i} k={k} t={t} />;
					case 'baslik':
						return <BaslikKarti key={i} k={k} t={t} />;
				}
				return null;
			})}
			<BolumKarti t={t} />
		</AbsoluteFill>
	);
};

export {degerAl};
