// Kore videosunun cekim plani: her cekim bir zaman araligi ve o aralikta cizilecek gorsel. Cekimler capraz gecisle
// birbirine baglanir. Tum zamanlar anlatim cumlelerine baglidir (Veri.ts). `harita` isaretli cekimlerde tarih gostergesi ve
// Seul sayaci gorunur. Olgusal dayanaklar Senaryo.json sahnelerinin 'dayanak' alanlarindadir; fotograf kunyeleri
// Arastirma/GorselKaynaklar.md ve Gorsel/Lisanslar.json'dadir.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ArsivFotografi} from '../../Ortak/Video/ArsivFotografi';
import {yumusak} from '../../Ortak/Video/Anim';
import {KoreHaritasi, HaritaPlani} from './Harita';
import {harita1Plani} from './HaritaPlani';
import {AlintiKarti, BaslikKarti, BolumKarti, CizgiHali, DaktiloKarti, EsirPaneli, K, RakamKarti} from './Kartlar';
import {foto, k01, SB, SS, T, TK, TS} from './Veri';
import {R, Y} from './Stil';

export type Cekim = {bas: number; son: number; giris?: number; cikis?: number; harita?: boolean; ciz: (t: number) => React.ReactNode};

const yum = (v: number) => yumusak(k01(v));
const pen = (t: number, a: number, b: number, g = 0.5) => Math.min(yum((t - a) / g), yum((b - t) / g));

export const Kunye: React.FC<{metin: string; opaklik: number; koyu?: boolean}> = ({metin, opaklik, koyu}) => (
	<div style={{position: 'absolute', left: 70, bottom: 64, opacity: opaklik, fontFamily: Y.etiket, fontWeight: 700, fontSize: 22, letterSpacing: 4, color: koyu ? K.yaziSoluk : R.yaziSoluk, textShadow: koyu ? 'none' : R.golge, maxWidth: 1500}}>{metin}</div>
);

type FotoAyar = {olcekBas?: number; olcekSon?: number; kayma?: [number, number]; odak?: [number, number]; renkli?: boolean; parlaklik?: number};
const Fotograf = (ad: string, t: number, bas: number, son: number, kunye: string, ayar: FotoAyar = {}) => {
	const f = foto(ad);
	return (
		<AbsoluteFill style={{backgroundColor: R.zemin}}>
			<ArsivFotografi
				kaynak={f.src}
				genislik={1920}
				yukseklik={1080}
				resimGenislik={f.g}
				resimYukseklik={f.y}
				odak={ayar.odak ?? f.odak}
				ilerleme={k01((t - bas) / Math.max(1, son - bas))}
				olcekBas={ayar.olcekBas ?? 1.03}
				olcekSon={ayar.olcekSon ?? 1.12}
				kayma={ayar.kayma ?? [0, -0.012]}
				// gece fotograflarinda sehir isiklari sari-turuncudur; kanal kurali geregi (Kural 12) doygunluk dusurulur, isik soluk altin-beyaz kalir
				renk={ayar.renkli ? {gri: 0.45, parlaklik: ayar.parlaklik ?? 1.08, kontrast: 1.06, sepya: 0} : {gri: 1, parlaklik: 1.06, kontrast: 1.1, sepya: 0.06}}
			/>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 75% at 50% 48%, rgba(0,0,0,0) 55%, rgba(4,7,12,0.28) 100%)'}} />
			<Kunye metin={kunye} opaklik={pen(t, bas + 0.4, son - 0.2, 0.6)} />
		</AbsoluteFill>
	);
};
const fotoCekim = (ad: string, bas: number, son: number, kunye: string, ayar: FotoAyar = {}): Cekim => ({bas, son, giris: 0.6, cikis: 0.6, ciz: (t) => Fotograf(ad, t, bas, son, kunye, ayar)});

// Iki portre yan yana (S05): Bonesteel ve Rusk
const IkiPortre: React.FC<{t: number; bas: number; son: number}> = ({t, bas, son}) => {
	const kutu = (ad: string, x: number, isim: string, alt: string, gecikme: number) => {
		const f = foto(ad);
		const g = yum((t - bas - gecikme) / 0.8);
		return (
			<div style={{position: 'absolute', left: x, top: 150, opacity: g, transform: `translateY(${(1 - g) * 20}px)`}}>
				<ArsivFotografi kaynak={f.src} genislik={560} yukseklik={680} resimGenislik={f.g} resimYukseklik={f.y} odak={f.odak} ilerleme={k01((t - bas) / Math.max(1, son - bas))} olcekBas={1.0} olcekSon={1.06} renk={{gri: 1, kontrast: 1.1}} cerceve={{kalinlik: 10, renk: '#E9E2CF', golge: '0 24px 60px rgba(30,34,40,0.35)'}} />
				<div style={{marginTop: 22, fontFamily: Y.baslik, fontWeight: 800, fontSize: 44, color: K.yazi}}>{isim}</div>
				<div style={{marginTop: 6, fontFamily: Y.etiket, fontWeight: 700, fontSize: 20, letterSpacing: 4, color: K.yaziSoluk}}>{alt}</div>
			</div>
		);
	};
	return (
		<AbsoluteFill style={{backgroundColor: K.zemin}}>
			{kutu('BonesteelGeneralPortresi', 330, 'Charles Bonesteel', 'COLONEL IN 1945 · PICTURED LATER AS A GENERAL', 0)}
			{kutu('RuskBakanlikDonemi1968', 1030, 'Dean Rusk', 'COLONEL IN 1945 · PICTURED IN 1968', 0.35)}
		</AbsoluteFill>
	);
};

// Iki kare yan yana (S09: Seul, 9 Eylul 1945 bayrak degisimi)
const Diptik: React.FC<{t: number; bas: number; son: number; sol: string; sag: string; kunye: string}> = ({t, bas, son, sol, sag, kunye}) => {
	const kutu = (ad: string, x: number, gecikme: number) => {
		const f = foto(ad);
		const g = yum((t - bas - gecikme) / 0.7);
		return (
			<div style={{position: 'absolute', left: x, top: 110, opacity: g}}>
				<ArsivFotografi kaynak={f.src} genislik={760} yukseklik={780} resimGenislik={f.g} resimYukseklik={f.y} odak={f.odak} ilerleme={k01((t - bas) / Math.max(1, son - bas))} olcekBas={1.0} olcekSon={1.05} renk={{gri: 1, kontrast: 1.1}} cerceve={{kalinlik: 9, renk: '#E9E2CF', golge: '0 24px 60px rgba(30,34,40,0.35)'}} />
			</div>
		);
	};
	return (
		<AbsoluteFill style={{backgroundColor: K.zemin}}>
			{kutu(sol, 170, 0)}
			{kutu(sag, 980, 0.9)}
			<Kunye metin={kunye} opaklik={pen(t, bas + 0.6, son - 0.2, 0.6)} koyu />
		</AbsoluteFill>
	);
};

// Pentagon gecesi: lamba isigi ve daktilo kunye (S05.0)
const PentagonGecesi: React.FC<{t: number}> = ({t}) => {
	const metin = 'THE PENTAGON · NIGHT OF 10 AUGUST 1945';
	const n = Math.floor(Math.max(0, t - 0.4) * 22);
	return (
		<AbsoluteFill style={{backgroundColor: K.zemin}}>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 38% 46% at 50% 44%, rgba(255,255,255,0.6) 0%, rgba(255,255,255,0) 70%)'}} />
			<div style={{position: 'absolute', left: 0, right: 0, top: 500, textAlign: 'center', fontFamily: Y.daktilo, fontSize: 46, letterSpacing: 4, color: K.yazi}}>{metin.slice(0, n)}</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 580, textAlign: 'center', fontFamily: Y.etiket, fontSize: 24, letterSpacing: 8, color: K.yaziSoluk, opacity: yum((t - 2.4) / 0.8)}}>JOHN McCLOY'S OFFICE · WASHINGTON</div>
		</AbsoluteFill>
	);
};

// Haritanin ustunde cerceveli kucuk fotograf (S11: Rhee)
const IcFoto: React.FC<{ad: string; t: number; bas: number; son: number; kunye: string; x?: number; y?: number; gen?: number; yuk?: number}> = ({ad, t, bas, son, kunye, x = 1290, y = 210, gen = 440, yuk = 540}) => {
	const f = foto(ad);
	const o = pen(t, bas, son, 0.5);
	return (
		<div style={{position: 'absolute', left: x, top: y, opacity: o, transform: `rotate(1.2deg) translateY(${(1 - o) * 16}px)`}}>
			<ArsivFotografi kaynak={f.src} genislik={gen} yukseklik={yuk} resimGenislik={f.g} resimYukseklik={f.y} odak={f.odak} ilerleme={k01((t - bas) / 6)} olcekBas={1} olcekSon={1.05} renk={{gri: 1, kontrast: 1.1}} cerceve={{kalinlik: 9, renk: '#E9E2CF', golge: '0 20px 50px rgba(0,0,0,0.7)'}} />
			<div style={{fontFamily: Y.etiket, fontSize: 19, letterSpacing: 3, color: R.yaziSoluk, marginTop: 12, textShadow: R.golge, width: gen + 18}}>{kunye}</div>
		</div>
	);
};

// Haritanin altinda alinti bandi
const AlintiBandi: React.FC<{metin: string; kunye: string; o: number}> = ({metin, kunye, o}) =>
	o <= 0.001 ? null : (
		<div style={{position: 'absolute', left: 0, right: 0, bottom: 110, textAlign: 'center', opacity: o}}>
			<div style={{display: 'inline-block', maxWidth: 1400, padding: '22px 44px', background: 'rgba(6,9,14,0.72)', boxShadow: '0 10px 40px rgba(0,0,0,0.5)'}}>
				<div style={{fontFamily: Y.baslikItalik, fontSize: 40, lineHeight: 1.25, color: R.yazi}}>“{metin}”</div>
				<div style={{marginTop: 10, fontFamily: Y.etiket, fontWeight: 700, fontSize: 20, letterSpacing: 5, color: R.yaziSoluk}}>{kunye}</div>
			</div>
		</div>
	);

// Saat gostergesi (S06: 30 dakika; S33: 10:00 -> 10:12, 22:00)
const Saat: React.FC<{t: number; bas: number; son: number; ustMetin: string; dakikaBas: number; dakikaSon: number; altMetin?: string; x?: number; y?: number}> = ({t, bas, son, ustMetin, dakikaBas, dakikaSon, altMetin, x = 1580, y = 70}) => {
	const o = pen(t, bas, son, 0.5);
	if (o <= 0.001) return null;
	const dk = dakikaBas + (dakikaSon - dakikaBas) * yum((t - bas - 0.4) / Math.max(1, son - bas - 1.2));
	const s = Math.floor(dk / 60);
	const d = Math.floor(dk % 60);
	const aci = (dk % 60) * 6;
	return (
		<div style={{position: 'absolute', left: x, top: y, opacity: o, display: 'flex', alignItems: 'center', gap: 22}}>
			<svg width={86} height={86}>
				<circle cx={43} cy={43} r={38} fill="rgba(6,9,14,0.65)" stroke={R.grafit} strokeWidth={2.5} />
				<line x1={43} y1={43} x2={43 + 30 * Math.sin((aci * Math.PI) / 180)} y2={43 - 30 * Math.cos((aci * Math.PI) / 180)} stroke={R.altin} strokeWidth={3} strokeLinecap="round" />
				<line x1={43} y1={43} x2={43 + 18 * Math.sin((((s % 12) + dk / 60 - s) * 30 * Math.PI) / 180)} y2={43 - 18 * Math.cos((((s % 12) + dk / 60 - s) * 30 * Math.PI) / 180)} stroke={R.yazi} strokeWidth={4} strokeLinecap="round" />
			</svg>
			<div>
				<div style={{fontFamily: Y.etiket, fontWeight: 700, fontSize: 20, letterSpacing: 5, color: R.yaziSoluk, textShadow: R.golge}}>{ustMetin}</div>
				<div style={{fontFamily: Y.baslik, fontWeight: 800, fontSize: 52, color: R.yazi, textShadow: R.golge}}>{altMetin ?? `${String(s).padStart(2, '0')}:${String(d).padStart(2, '0')}`}</div>
			</div>
		</div>
	);
};

const Kart = (id: string, ust: string, satir: string, yil: string, hal: CizgiHali): Cekim => ({
	bas: SB(id, -0.25),
	son: SS(id, 0.15),
	giris: 0.25,
	cikis: 0.3,
	ciz: (t: number) => <BolumKarti ust={ust} satir={satir} yil={yil} hal={hal} t={t - SB(id, -0.25)} sure={SS(id, 0.15) - SB(id, -0.25)} />,
});

export const cekimler = (): Cekim[] => {
	const plan: HaritaPlani = harita1Plani();
	const H = (bas: number, son: number, giris = 0.6, cikis = 0.6, ek?: (t: number) => React.ReactNode): Cekim => ({
		bas,
		son,
		giris,
		cikis,
		harita: true,
		ciz: (t) => (
			<AbsoluteFill>
				<KoreHaritasi t={t} plan={plan} />
				{ek ? ek(t) : null}
			</AbsoluteFill>
		),
	});
	const L: Cekim[] = [];

	// ---------- GIRIS ----------
	// 2026-11-22 revizyonu (Kural 13 ve 14): video karanlik ISS gece fotografiyla degil, gunduz uydu haritasiyla acilir ve
	// "at night" sozunde gece isiklarina gecer (HaritaPlani taban anahtarlari). ISS fotografi kapanista (S38) kullanilir.
	L.push(H(-1, TS('S03', 2, 0.3), 0.01));
	L.push({bas: TS('S03', 2, 0.1), son: SB('B1', -0.1), giris: 0.5, cikis: 0.4, ciz: (t) => <BaslikKarti t={t - TS('S03', 2, 0.1)} sure={SB('B1', -0.1) - TS('S03', 2, 0.1)} />});

	// ---------- BOLUM 1 ----------
	L.push(Kart('B1', 'PART ONE', 'The Line', '1945', 'ince'));
	L.push(H(SB('S04', -0.1), SS('S04', 0.2)));
	L.push({bas: SB('S05', -0.1), son: T('S05', 1, 0.1), giris: 0.4, cikis: 0.5, ciz: (t) => <PentagonGecesi t={t - SB('S05', -0.1)} />});
	L.push({bas: T('S05', 1, -0.2), son: SS('S05', 0.3), giris: 0.5, cikis: 0.4, ciz: (t) => <IkiPortre t={t} bas={T('S05', 1, -0.2)} son={SS('S05', 0.3)} />});
	L.push(
		H(SB('S06', -0.2), SS('S08', 0.2), 0.4, 0.5, (t) => (
			<>
				<Saat t={t} bas={T('S06', 1, 0)} son={TS('S06', 1, 1.0)} ustMetin="ABOUT THIRTY MINUTES" dakikaBas={0} dakikaSon={30} />
				<AlintiBandi metin="a hypothetical line" kunye="US ARMY OFFICIAL HISTORY · SCHNABEL, 1972" o={pen(t, T('S08', 1, 1.2), TS('S08', 1, 0.6))} />
			</>
		)),
	);
	L.push({bas: SB('S07', 0), son: T('S07', 0, 3.8), giris: 0.4, cikis: 0.5, ciz: (t) => <DaktiloKarti t={t - SB('S07')} sure={T('S07', 0, 3.8) - SB('S07')} ust="GENERAL ORDER No. 1 · AUGUST 1945" satirlar={['Japanese forces north of 38° north latitude', 'will surrender to the Soviet commander.', 'Japanese forces south of 38° north latitude', 'will surrender to the American commander.']} alt="SUMMARY OF PARAGRAPH 1 · NOT THE FULL TEXT" />});
	L.push({bas: T('S08', 2, -0.2), son: SS('S08', 0.4), giris: 0.5, cikis: 0.4, ciz: (t) => <AlintiKarti t={t - T('S08', 2, -0.2)} sure={SS('S08', 0.4) - T('S08', 2, -0.2)} alinti="two tired colonels working late at night" kunye="DEAN RUSK · AS I SAW IT, 1990" portre={foto('RuskBakanlikDonemi1968')} portreKunye="PORTRAIT: 1968" />});

	// ---------- BOLUM 2 ----------
	L.push(Kart('B2', 'PART TWO', 'Two Koreas', '1945 – 1950', 'iki'));
	L.push(fotoCekim('AbdBirlikleriInchonRihtimi1945', SB('S09', -0.1), TK('S09', 0, 'almost', -0.1), 'US 7TH INFANTRY DIVISION AT INCHON · SEPTEMBER 1945 · US ARMY'));
	L.push({bas: TK('S09', 0, 'almost', -0.4), son: T('S09', 1, -0.3), giris: 0.5, cikis: 0.5, ciz: (t) => <Diptik t={t} bas={TK('S09', 0, 'almost', -0.4)} son={T('S09', 1, -0.3)} sol="BayrakJaponIniyor1945" sag="BayrakAbdCikiyor1945" kunye="SEOUL, 9 SEPTEMBER 1945 · THE JAPANESE FLAG COMES DOWN, THE AMERICAN FLAG GOES UP · US NAVY" />});
	L.push(H(T('S09', 1, -0.6), SS('S09', 0.2), 0.6, 0.6, (t) => <AlintiBandi metin="the now almost complete division of the country into two parts" kunye="US POLITICAL ADVISER IN SEOUL · SEPTEMBER 1945" o={pen(t, T('S09', 1, 1.2), SS('S09', 0.1))} />));
	L.push({bas: SB('S10', -0.1), son: SS('S10', 0.2), giris: 0.4, cikis: 0.5, ciz: (t) => <DaktiloKarti t={t - SB('S10', -0.1)} sure={SS('S10', 0.2) - SB('S10', -0.1)} ust="MOSCOW CONFERENCE · DECEMBER 1945" satirlar={['Four-power trusteeship', '"for a period of up to five years"', '', 'Joint Commission, 1946: collapsed', 'Joint Commission, 1947: failed']} />});
	L.push(H(SB('S11', -0.1), SS('S12', 0.2), 0.5, 0.6, (t) => <IcFoto ad="MacArthurRheeKimpo1948" t={t} bas={TK('S11', 1, 'fifteenth', 0)} son={TK('S11', 1, 'ninth', 0)} kunye="SYNGMAN RHEE WITH GENERAL MacARTHUR · 15 AUGUST 1948 · US ARMY" />));
	L.push({bas: SB('S13', -0.1), son: T('S13', 1, -0.1), giris: 0.4, cikis: 0.4, ciz: (t) => <AlintiKarti t={t - SB('S13', -0.1)} sure={T('S13', 1, -0.1) - SB('S13', -0.1)} alinti="a body cut in half ... we can't live much longer this way" kunye="SYNGMAN RHEE · INCHON, 31 OCTOBER 1949" portre={foto('SyngmanRheePortre1939')} portreKunye="PORTRAIT: 1939" vurgu={R.guney} />});
	L.push({bas: T('S13', 1, -0.2), son: SS('S13', 0.3), giris: 0.4, cikis: 0.4, ciz: (t) => <AlintiKarti t={t - T('S13', 1, -0.2)} sure={SS('S13', 0.3) - T('S13', 1, -0.2)} alinti="Lately I do not sleep at night, thinking about how to resolve the question of the unification of the whole country." kunye="KIM IL SUNG · TO THE SOVIET AMBASSADOR, JANUARY 1950" vurgu={R.kuzey} />});
	L.push({bas: SB('S14', -0.1), son: T('S14', 1, -0.2), giris: 0.4, cikis: 0.5, ciz: (t) => <DaktiloKarti t={t - SB('S14', -0.1)} sure={T('S14', 1, -0.2) - SB('S14', -0.1)} ust="STALIN TO MAO · 14 MAY 1950" satirlar={['"in light of the changed', 'international situation"', '', '"to move toward reunification"']} alt="EXCERPTS · WILSON CENTER TRANSLATION" />});
	L.push(H(T('S14', 1, -0.4), SS('S14', 0.2)));

	// ---------- BOLUM 3 ----------
	L.push(Kart('B3', 'PART THREE', 'The First Erasure', 'Summer 1950', 'kuzeyYayilir'));
	L.push(H(SB('S15', -0.1), SS('S16', 0.3), 0.3));
	L.push({bas: SB('S17', -0.1), son: SS('S17', 0.3), giris: 0.4, cikis: 0.5, ciz: (t) => <BmKarti t={t - SB('S17', -0.1)} sure={SS('S17', 0.3) - SB('S17', -0.1)} turkiyeBas={T('S17', 1, 0) - SB('S17', -0.1)} />});
	L.push(fotoCekim('OsanBazukaEkibi5Temmuz1950', SB('S18', -0.1), T('S18', 0, 3.4), '24TH INFANTRY DIVISION BAZOOKA TEAM NEAR OSAN · 5 JULY 1950 · US ARMY'));
	L.push(H(T('S18', 0, 3.0), SS('S19', 0.3), 0.6));

	// ---------- BOLUM 4 ----------
	L.push(Kart('B4', 'PART FOUR', 'The Second Erasure', 'Autumn 1950', 'guneyYayilir'));
	L.push(fotoCekim('MacArthurMountMcKinley15Eylul1950', SB('S20', -0.1), T('S20', 0, 1.8), 'GENERAL DOUGLAS MacARTHUR ABOARD USS MOUNT McKINLEY OFF INCHON · 15 SEPTEMBER 1950 · US ARMY'));
	L.push(H(T('S20', 0, 1.5), T('S20', 0, 6.4), 0.5));
	L.push(fotoCekim('InchonKirmiziPlajDortLst1950', T('S20', 0, 6.0), T('S20', 1, 0.6), 'LANDING SHIPS UNLOADING AT INCHON · 15 SEPTEMBER 1950 · US NAVY'));
	L.push(H(T('S20', 1, 0.3), T('S21', 1, -0.1), 0.5));
	L.push({bas: T('S21', 1, -0.3), son: SS('S21', 0.3), giris: 0.4, cikis: 0.5, ciz: (t) => <AlintiKarti t={t - T('S21', 1, -0.3)} sure={SS('S21', 0.3) - T('S21', 1, -0.3)} alinti="It would be utter folly to attempt to restore the status quo ante" kunye="SYNGMAN RHEE · LETTER TO PRESIDENT TRUMAN, JULY 1950" portre={foto('SyngmanRheePortre1939')} portreKunye="PORTRAIT: 1939" vurgu={R.guney} />});
	L.push(fotoCekim('OtuzSekizinciParalelTabelasi1950', SB('S22', -0.1), TK('S22', 0, 'seventh', -0.2), 'SOUTH KOREAN AND US OFFICERS AT THE 38TH PARALLEL · 29 SEPTEMBER 1950 · US ARMY'));
	L.push(H(TK('S22', 0, 'seventh', -0.5), T('S23', 0, -0.1), 0.5));
	L.push({bas: T('S23', 0, -0.3), son: T('S23', 1, -0.1), giris: 0.4, cikis: 0.5, ciz: (t) => <DaktiloKarti t={t - T('S23', 0, -0.3)} sure={T('S23', 1, -0.1) - T('S23', 0, -0.3)} ust="BEIJING · 3 OCTOBER 1950 · 00:10" satirlar={['Zhou Enlai to K. M. Panikkar,', "India's ambassador:", '', 'If American troops cross the', '38th parallel, China will intervene.']} alt="SUMMARY OF THE WARNING · NOT A DIRECT QUOTATION" />});
	L.push(H(T('S23', 1, -0.3), SS('S23', 0.3), 0.5));

	// ---------- BOLUM 5 ----------
	L.push(Kart('B5', 'PART FIVE', 'The Third Erasure', 'Winter 1950 – 1951', 'cinGelir'));
	L.push(H(SB('S24', -0.1), SS('S24', 0.2), 0.3));
	L.push(fotoCekim('TurkPiyadelerKisArazisi', SB('S25', -0.1), T('S25', 0, 3.2), 'TURKISH SOLDIERS IN KOREA · REPUBLIC OF KOREA ARMED FORCES · CC BY-SA 2.0'));
	L.push(H(T('S25', 0, 2.9), SS('S25', 0.3), 0.5));
	L.push(fotoCekim('ChosinDenizPiyadeKolu1950', SB('S26', -0.1), T('S26', 0, 3.0), '1ST MARINE DIVISION BREAKING OUT FROM THE CHOSIN RESERVOIR · DECEMBER 1950 · US MARINE CORPS'));
	L.push(H(T('S26', 0, 2.7), TK('S26', 1, 'nearly', -0.2), 0.5));
	L.push(fotoCekim('MeredithVictoryMultecileri1950', TK('S26', 1, 'nearly', -0.5), SS('S26', 0.3), 'KOREAN REFUGEES ABOARD SS MEREDITH VICTORY · DECEMBER 1950 · US NAVY'));
	L.push(H(SB('S27', -0.1), SS('S27', 0.3), 0.4));
	L.push(fotoCekim('RidgwayMacArthur3Nisan1951', SB('S28', -0.1), T('S28', 0, 3.0), 'GENERAL MATTHEW RIDGWAY AND GENERAL DOUGLAS MacARTHUR · KOREA, APRIL 1951 · US ARMY'));
	L.push(H(T('S28', 0, 2.7), TS('S28', 1, 0.3), 0.5));
	L.push(fotoCekim('MacArthurIlkKoreZiyareti29Haziran1950', SB('S29', -0.2), T('S29', 1, -0.1), 'GENERAL DOUGLAS MacARTHUR IN KOREA · 29 JUNE 1950 · US ARMY'));
	L.push(H(T('S29', 1, -0.3), SS('S29', 0.3), 0.5));

	// ---------- BOLUM 6 ----------
	L.push(Kart('B6', 'PART SIX', 'The Hills', '1951 – 1953', 'tepeler'));
	L.push(H(SB('S30', -0.1), TK('S30', 1, 'line', -0.1), 0.3));
	L.push(fotoCekim('AteskesHattiHaritasiParafe1951', TK('S30', 1, 'line', -0.4), T('S30', 2, 0.1), 'LIAISON OFFICERS OF BOTH SIDES INITIAL MAPS AT THE TRUCE TALKS · 11 OCTOBER 1951 · US NAVY'));
	L.push(H(T('S30', 2, -0.2), SS('S30', 0.3), 0.4));
	L.push(H(SB('S31', -0.1), TK('S31', 0, 'men', 0.2), 0.4));
	L.push(fotoCekim('HeartbreakRidgeKuzeydenGorunum1951', TK('S31', 0, 'men', -0.1), T('S31', 1, 0.0), 'HEARTBREAK RIDGE · 1951 · US ARMY'));
	L.push(H(T('S31', 1, -0.3), SS('S31', 0.3), 0.5));
	L.push({bas: SB('S32', -0.1), son: SS('S32', 0.3), giris: 0.4, cikis: 0.5, ciz: (t) => <EsirPaneli t={t - SB('S32', -0.1)} sure={SS('S32', 0.3) - SB('S32', -0.1)} vurguBas={TK('S32', 0, 'only', 0) - SB('S32', -0.1)} altBas={T('S32', 1, 0) - SB('S32', -0.1)} />});

	// ---------- BOLUM 7 ----------
	L.push(Kart('B7', 'PART SEVEN', 'Stone', '1953 – Today', 'tas'));
	L.push({
		bas: SB('S33', -0.1),
		son: SS('S33', 0.3),
		giris: 0.4,
		cikis: 0.5,
		ciz: (t) => (
			<AbsoluteFill>
				{Fotograf('AteskesImzaSalonu1953', t, SB('S33', -0.1), SS('S33', 0.3), 'SIGNING THE ARMISTICE · PANMUNJOM, 27 JULY 1953 · US NAVY')}
				<Saat t={t} bas={T('S33', 0, 0.5)} son={T('S33', 1, 0)} ustMetin="27 JULY 1953" dakikaBas={600} dakikaSon={612} />
				<Saat t={t} bas={T('S33', 1, 0)} son={SS('S33', 0.3)} ustMetin="THE GUNS FALL SILENT" dakikaBas={1320} dakikaSon={1320} altMetin="22:00" />
			</AbsoluteFill>
		),
	});
	L.push(H(SB('S34', -0.1), SS('S34', 0.3), 0.4));
	L.push({bas: SB('S35', -0.1), son: SS('S35', 0.3), giris: 0.4, cikis: 0.5, ciz: (t) => <DaktiloKarti t={t - SB('S35', -0.1)} sure={SS('S35', 0.3) - SB('S35', -0.1)} ust="ARMISTICE AGREEMENT · 27 JULY 1953" satirlar={['"...until a final peaceful', 'settlement is achieved."', '', 'GENEVA CONFERENCE, 1954: no settlement', 'PEACE TREATY: none']} alt="EXCERPT · ARMISTICE AGREEMENT, PREAMBLE" />});
	L.push({
		bas: SB('S36', -0.1),
		son: T('S36', 1, -0.1),
		giris: 0.4,
		cikis: 0.4,
		ciz: (t) => (
			<RakamKarti
				t={t - SB('S36', -0.1)}
				sure={T('S36', 1, -0.1) - SB('S36', -0.1)}
				ogeler={[
					{bas: TK('S36', 0, 'two', 0) - SB('S36', -0.1), rakam: '2.5–3M', satir: 'ESTIMATED DEAD\nPERHAPS HALF CIVILIANS'},
					{bas: TK('S36', 0, 'thirty', 0) - SB('S36', -0.1), rakam: '36,000+', satir: 'AMERICANS', renk: R.guneyKoyu},
					{bas: TK('S36', 0, 'seven', 0) - SB('S36', -0.1), rakam: '700+', satir: 'TURKS', renk: R.guneyKoyu},
				]}
				not="Estimates vary widely. Sources: Britannica; DPAA; US Department of Defense; Turkish Ministry of Foreign Affairs."
			/>
		),
	});
	L.push({
		bas: T('S36', 1, -0.3),
		son: SS('S36', 0.3),
		giris: 0.4,
		cikis: 0.5,
		ciz: (t) => (
			<RakamKarti
				t={t - T('S36', 1, -0.3)}
				sure={SS('S36', 0.3) - T('S36', 1, -0.3)}
				ogeler={[
					{bas: 0.3, rakam: '135,000+', satir: 'SOUTH KOREANS REGISTERED\nTO FIND FAMILY IN THE NORTH'},
					{bas: TK('S36', 1, 'three', 0) - T('S36', 1, -0.3), rakam: '3 in 4', satir: 'HAVE ALREADY DIED', renk: K.altin},
				]}
				not="South Korean Ministry of Unification, figures to 31 October 2026."
			/>
		),
	});
	L.push(fotoCekim('DmzTelOrguCit', SB('S37', -0.1), TK('S37', 0, 'since', -0.1), 'FENCES ALONG THE DMZ · PHOTO: JEON HAN, KOREA.NET · CC BY-SA 2.0'));
	L.push(H(TK('S37', 0, 'since', -0.4), TK('S38', 0, 'just', 0.2), 0.5));
	L.push(fotoCekim('KoreYarimadasiGeceIss2024', TK('S38', 0, 'just', -0.2), SS('S38', 0.4), 'THE KOREAN PENINSULA AT NIGHT · INTERNATIONAL SPACE STATION, 24 JANUARY 2024 · NASA', {renkli: true, olcekBas: 1.0, olcekSon: 1.22, parlaklik: 1.75}));
	L.push(H(SS('S38', 0.1), SS('S40'), 1.0, 0.01));
	return L;
};

// BM karti (S17): Guvenlik Konseyi kararlari, Sovyet boykotu ve 16 ulke; Turkiye vurgulu
const BmKarti: React.FC<{t: number; sure: number; turkiyeBas: number}> = ({t, sure, turkiyeBas}) => {
	const o = Math.min(yum(t / 0.5), yum((sure - t) / 0.6));
	return (
		<AbsoluteFill style={{backgroundColor: K.zemin, opacity: o}}>
			<div style={{position: 'absolute', left: 200, top: 150, fontFamily: Y.etiket, fontWeight: 700, fontSize: 28, letterSpacing: 8, color: K.yaziSoluk}}>UN SECURITY COUNCIL · 25 AND 27 JUNE 1950</div>
			<div style={{position: 'absolute', left: 200, top: 200, fontFamily: Y.baslikItalik, fontSize: 64, color: K.yazi, opacity: yum((t - 0.4) / 0.6)}}>“a breach of the peace”</div>
			<div style={{position: 'absolute', left: 200, top: 300, fontFamily: Y.etiket, fontWeight: 700, fontSize: 26, letterSpacing: 6, color: R.kuzey, opacity: yum((t - 3.0) / 0.6)}}>SOVIET DELEGATE: ABSENT · BOYCOTTING THE COUNCIL SINCE JANUARY 1950</div>
			<div style={{position: 'absolute', left: 200, top: 440, display: 'flex', alignItems: 'baseline', gap: 36, opacity: yum((t - turkiyeBas + 0.3) / 0.6)}}>
				<div style={{fontFamily: Y.baslik, fontWeight: 800, fontSize: 220, lineHeight: 1, color: K.yazi}}>16</div>
				<div style={{fontFamily: Y.etiket, fontWeight: 700, fontSize: 34, letterSpacing: 8, color: K.yaziSoluk, lineHeight: 1.4}}>NATIONS SENT<br />COMBAT TROOPS<br />UNDER THE UN FLAG</div>
			</div>
			<div style={{position: 'absolute', left: 200, top: 740, fontFamily: Y.etiket, fontWeight: 700, fontSize: 30, letterSpacing: 8, color: K.yaziSoluk, opacity: yum((t - turkiyeBas - 2.0) / 0.6)}}>
				ONE OF THEM: <span style={{fontFamily: Y.baslik, fontSize: 64, letterSpacing: 2, color: K.altin, marginLeft: 16}}>Turkey</span>
			</div>
		</AbsoluteFill>
	);
};
