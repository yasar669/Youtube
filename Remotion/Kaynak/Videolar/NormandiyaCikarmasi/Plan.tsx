// Normandiya videosunun cekim plani: her cekim bir zaman araligi ve o aralikta cizilecek gorsel. Cekimler capraz
// gecisle birbirine baglanir. Tum zamanlar anlatim cumlelerine baglidir (Veri.ts: T, TS, SB, SS).
// Dayanaklar: Senaryo.json sahnelerinin 'dayanak' alanlari (Arastirma/Bulgular.md).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ArsivFotografi} from '../../Ortak/Video/ArsivFotografi';
import {yumusak} from '../../Ortak/Video/Anim';
import {BelgeSahnesi, BildiriKarti, EMIR, Kunye, NOT} from './Belgeler';
import {BaslikKarti, BolumKarti, MezarIzgarasi, RakamPaneli, TakvimSeridi} from './Kartlar';
import {NormandiyaHaritasi} from './Harita';
import {foto, SB, SS, T, TS, TOPLAM_SN} from './Veri';
import {R, Y} from './Stil';

export type Cekim = {bas: number; son: number; giris?: number; cikis?: number; ciz: (t: number) => React.ReactNode};

const k01 = (v: number) => Math.max(0, Math.min(1, v));
const yum = (v: number) => yumusak(k01(v));
const pen = (t: number, a: number, b: number, g = 0.5) => Math.min(yum((t - a) / g), yum((b - t) / g));

// Tam ekran arsiv fotografi: siyah-beyaz, Ken Burns, sol altta kunye
const Fotograf = (ad: string, t: number, bas: number, son: number, kunye: string, ayar: {olcekBas?: number; olcekSon?: number; kayma?: [number, number]; odak?: [number, number]} = {}) => {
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
				olcekBas={ayar.olcekBas ?? 1.04}
				olcekSon={ayar.olcekSon ?? 1.14}
				kayma={ayar.kayma ?? [0, -0.015]}
				renk={{gri: 1, parlaklik: 0.92, kontrast: 1.12, sepya: 0.08}}
			/>
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 75% at 50% 48%, rgba(0,0,0,0) 55%, rgba(4,7,12,0.7) 100%)'}} />
			<Kunye metin={kunye} opaklik={pen(t, bas + 0.4, son - 0.2, 0.6)} />
		</AbsoluteFill>
	);
};

const Kart = (id: string, ust: string, satir: string, yil: string, doku: [number, number]) => ({
	bas: SB(id, -0.25),
	son: SS(id, 0.15),
	giris: 0.25,
	cikis: 0.3,
	ciz: (t: number) => <BolumKarti ust={ust} satir={satir} yil={yil} t={t - SB(id, -0.25)} sure={SS(id, 0.15) - SB(id, -0.25)} doku={doku} />,
});

const harita = (bas: number, son: number, giris = 0.7, cikis = 0.7): Cekim => ({bas, son, giris, cikis, ciz: (t) => <NormandiyaHaritasi t={t} />});
const fotoCekim = (ad: string, bas: number, son: number, kunye: string, ayar = {}): Cekim => ({bas, son, giris: 0.6, cikis: 0.6, ciz: (t) => Fotograf(ad, t, bas, son, kunye, ayar)});

export const cekimler = (): Cekim[] => {
	const not = foto('Not');
	const emir = foto('GunlukEmir');
	const L: Cekim[] = [];

	// ---------- GIRIS ----------
	// S01: iki mesaj. Solda onaylanmis bildiri (stilize), sagda el yazisi not (bulanik, okunmaz)
	L.push({
		bas: 0,
		son: TS('S01', 2, 0.6),
		giris: 0.01,
		ciz: (t) => {
			const sol = t < T('S01', 1) ? 1 : t < T('S01', 2) ? 1 : 1 - 0.6 * yum((t - T('S01', 2)) / 0.8);
			const sag = t < T('S01', 2) ? 1 - 0.55 * yum((t - T('S01', 1)) / 0.8) : 1;
			const gir = yum((t - 0.3) / 1.6);
			return (
				<AbsoluteFill style={{backgroundColor: R.zemin}}>
					<AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 60% at 50% 50%, rgba(60,72,96,0.32) 0%, rgba(6,10,18,0) 70%)'}} />
					<div style={{opacity: gir * sol}}>
						<BildiriKarti opaklik={1} x={610} y={545} olcek={1.0} donus={-2} />
					</div>
					<div
						style={{
							position: 'absolute',
							left: 1180,
							top: 160,
							width: 470,
							height: (470 * not.y) / not.g,
							opacity: gir * sag,
							transform: `rotate(2.5deg) translateY(${(1 - gir) * 20}px)`,
							boxShadow: '0 30px 80px rgba(0,0,0,0.75)',
						}}
					>
						<img src={not.src} style={{width: '100%', height: '100%', filter: `blur(${7 - 3 * yum((t - T('S01', 2)) / 2)}px)`}} />
					</div>
				</AbsoluteFill>
			);
		},
	});
	// S02: Eisenhower; ardindan gece kiyisi
	L.push(fotoCekim('EisenhowerPortre', T('S02', 0, -0.4), T('S02', 1, 0.2), 'GENERAL DWIGHT D. EISENHOWER · SUPREME COMMANDER, ALLIED EXPEDITIONARY FORCE · 1944', {olcekBas: 1.0, olcekSon: 1.1, kayma: [0, -0.02]}));
	L.push(harita(T('S02', 1, 0.2), TS('S03', 1, 0.9)));
	// Baslik karti: S03 son cumlesinden sonra, B1 kartina kadar
	L.push({bas: TS('S03', 1, 0.5), son: SB('B1', -0.2), giris: 0.6, cikis: 0.5, ciz: (t) => (
		<AbsoluteFill style={{backgroundColor: R.zemin}}>
			<BaslikKarti t={t - TS('S03', 1, 0.5)} sure={SB('B1', -0.2) - TS('S03', 1, 0.5)} />
		</AbsoluteFill>
	)});

	// ---------- BOLUM 1: DUVAR ----------
	L.push(Kart('B1', 'PART ONE', 'The Wall', '1942 – 1944', [0.3, 0.2]));
	L.push(harita(SB('S04', -0.1), SS('S07', 0.2)));
	// S05: Rommel fotografi haritanin uzerinde cerceveli (Bundesarchiv, CC BY-SA 3.0 DE; kucuk cozunurluk)
	L.push({bas: T('S05', 0, 2.2), son: T('S05', 1, 3.5), giris: 0.5, cikis: 0.5, ciz: (t) => {
		const f = foto('Rommel');
		return (
			<AbsoluteFill>
				<NormandiyaHaritasi t={t} />
				<div style={{position: 'absolute', right: 120, bottom: 150, transform: 'rotate(1.5deg)'}}>
					<ArsivFotografi kaynak={f.src} genislik={640} yukseklik={408} resimGenislik={f.g} resimYukseklik={f.y} odak={f.odak} ilerleme={k01((t - T('S05', 0, 2.2)) / 6)} olcekBas={1} olcekSon={1.06} renk={{gri: 1, kontrast: 1.1}} cerceve={{kalinlik: 10, renk: '#EEE6D2', golge: '0 20px 50px rgba(0,0,0,0.7)'}} />
					<div style={{fontFamily: Y.etiket, fontSize: 20, letterSpacing: 2, color: R.yaziSoluk, marginTop: 12, textShadow: R.golge}}>ROMMEL INSPECTS BEACH OBSTACLES · 1944 · BUNDESARCHIV</div>
				</div>
			</AbsoluteFill>
		);
	}});
	L.push(fotoCekim('Mulberry', T('S06', 1, 0.3), TS('S06', 1, 0.4), 'MULBERRY HARBOUR, ARROMANCHES · 1944', {olcekBas: 1.02, olcekSon: 1.12}));

	// ---------- BOLUM 2: ALDATMACA ----------
	L.push(Kart('B2', 'PART TWO', 'The Deception', 'Spring 1944', [0.6, 0.45]));
	L.push(fotoCekim('Weymouth', SB('S09', -0.1), T('S09', 1, 0.2), 'WEYMOUTH, ENGLAND · JUNE 1944'));
	L.push(harita(T('S09', 1, 0.2), SS('S11', 0.2)));
	L.push({bas: T('S10', 1, 0), son: TS('S10', 1, 0.3), giris: 0.5, cikis: 0.5, ciz: (t) => {
		const f = foto('SahteTank');
		return (
			<AbsoluteFill>
				<NormandiyaHaritasi t={t} />
				<div style={{position: 'absolute', left: 130, bottom: 140, transform: 'rotate(-1.5deg)'}}>
					<ArsivFotografi kaynak={f.src} genislik={620} yukseklik={430} resimGenislik={f.g} resimYukseklik={f.y} odak={f.odak} ilerleme={k01((t - T('S10', 1)) / 7)} olcekBas={1} olcekSon={1.06} renk={{gri: 1, kontrast: 1.08}} cerceve={{kalinlik: 10, renk: '#EEE6D2', golge: '0 20px 50px rgba(0,0,0,0.7)'}} />
					<div style={{fontFamily: Y.etiket, fontSize: 20, letterSpacing: 2, color: R.yaziSoluk, marginTop: 12, textShadow: R.golge}}>AN INFLATABLE DUMMY TANK USED FOR DECEPTION</div>
				</div>
			</AbsoluteFill>
		);
	}});

	// ---------- BOLUM 3: HAVA ----------
	L.push(Kart('B3', 'PART THREE', 'The Weather', '3 – 5 June 1944', [0.4, 0.62]));
	L.push({bas: SB('S20', -0.1), son: SS('S20', 0.1), giris: 0.4, cikis: 0.6, ciz: (t) => (
		<AbsoluteFill style={{backgroundColor: R.zemin}}>
			<TakvimSeridi t={t} bas={T('S20', 0, 0.3)} vurgu={yum((t - T('S20', 2, 0.2)) / 1)} ondokuz={yum((t - T('S20', 2, 6.2)) / 0.8)} opaklik={1} />
		</AbsoluteFill>
	)});
	L.push(fotoCekim('Stagg', SB('S21', -0.1), T('S21', 1, 0.3), 'GROUP CAPTAIN JAMES STAGG · 1944', {olcekBas: 1.0, olcekSon: 1.08}));
	L.push(harita(T('S21', 1, 0.3), T('S22', 1, 0.2)));
	// S21: "Eisenhower postponed the invasion": karari onunla birlikte veren komuta kademesi (IWM TR 1541, kamu mali)
	L.push(fotoCekim('Shaef', T('S21', 2, -0.3), TS('S21', 2, 0.2), 'EISENHOWER (CENTRE) WITH HIS SENIOR COMMANDERS · 1 FEBRUARY 1944', {olcekBas: 1.02, olcekSon: 1.16, odak: [0.53, 0.42]}));
	L.push(fotoCekim('SouthwickHarita', T('S22', 1, 0.2), TS('S22', 1, 0.6), 'SOUTHWICK HOUSE, ALLIED NAVAL HEADQUARTERS · TODAY', {olcekBas: 1.0, olcekSon: 1.1, kayma: [0.01, 0]}));
	L.push(harita(TS('S22', 1, 0.6), SS('S24', 0.1)));
	// S25: Greenham Common, 5 Haziran aksami. Once unlu kare (Eisenhower solda, konusuyor), sonra gulumsedigi yakin kare
	L.push(fotoCekim('Strobel', SB('S25', -0.1), T('S25', 0, 6.4), 'GENERAL EISENHOWER WITH PARATROOPERS OF THE 101ST AIRBORNE · 5 JUNE 1944', {olcekBas: 1.04, olcekSon: 1.2, odak: [0.3, 0.32]}));
	L.push(fotoCekim('Parasutculer', T('S25', 0, 6.0), SS('S25', 0.2), 'EISENHOWER WITH THE 101ST BEFORE TAKE-OFF · 5 JUNE 1944', {olcekBas: 1.06, olcekSon: 1.2, odak: [0.5, 0.3]}));
	// S27: basili gunluk emir; sonra bulanik not yeniden belirir
	L.push({bas: SB('S27', -0.1), son: TS('S27', 0, 0.6), giris: 0.5, cikis: 0.6, ciz: (t) => (
		<AbsoluteFill>
			<BelgeSahnesi
				foto={emir}
				t={t}
				kameralar={[
					{t: SB('S27'), cx: 0.5, cy: 0.42, boy: 1350},
					{t: T('S27', 0, 2.5), cx: 0.5, cy: 0.34, boy: 2300},
					{t: TS('S27', 0, 0.6), cx: 0.5, cy: 0.34, boy: 2500},
				]}
				vurgular={[{kutular: [EMIR.crusade], bas: T('S27', 0, 2.6), son: TS('S27', 0, 1)}]}
			/>
			<Kunye metin="ORDER OF THE DAY · EISENHOWER LIBRARY" opaklik={pen(t, SB('S27', 0.5), TS('S27', 0, 0.3))} />
		</AbsoluteFill>
	)});
	L.push({bas: TS('S27', 0, 0.6), son: SS('S27', 0.1), giris: 0.6, cikis: 0.5, ciz: (t) => (
		<BelgeSahnesi
			foto={not}
			t={t}
			kameralar={[
				{t: TS('S27', 0, 0.6), cx: 0.5, cy: 0.5, boy: 700},
				{t: SS('S27'), cx: 0.5, cy: 0.5, boy: 820},
			]}
			bulaniklik={6}
			donus={2}
			isik={0.7}
		/>
	)});

	// ---------- BOLUM 4: GECE ----------
	L.push(Kart('B4', 'PART FOUR', 'The Night', '5 – 6 June 1944', [0.55, 0.3]));
	L.push(fotoCekim('C47', SB('S28', -0.1), TS('S28', 0, 0.4), 'PARATROOPERS BOARD A C-47 · 5 JUNE 1944', {olcekBas: 1.0, olcekSon: 1.08}));
	L.push(harita(TS('S28', 0, 0.4), T('S31', 0, 6.5)));
	L.push(fotoCekim('Pegasus', T('S31', 0, 6.5), T('S31', 1, 0.1), 'GLIDERS BESIDE THE BÉNOUVILLE BRIDGE · JUNE 1944', {olcekBas: 1.02, olcekSon: 1.1}));
	L.push(harita(T('S31', 1, 0.1), T('S33', 0, 0.2)));
	L.push(fotoCekim('Armada', T('S33', 0, 0.2), T('S33', 0, 5.0), 'ALLIED CONVOY UNDER BARRAGE BALLOONS · JUNE 1944', {olcekBas: 1.0, olcekSon: 1.08, kayma: [0.02, 0]}));
	L.push(harita(T('S33', 0, 5.0), SS('S33', 0.2)));

	// ---------- BOLUM 5: PLAJLAR ----------
	L.push(Kart('B5', 'PART FIVE', 'The Beaches', '6 June 1944', [0.35, 0.78]));
	L.push(fotoCekim('Warspite', SB('S34', -0.1), T('S34', 0, 3.6), 'HMS WARSPITE OPENS FIRE · 6 JUNE 1944', {olcekBas: 1.0, olcekSon: 1.08}));
	L.push(harita(T('S34', 0, 3.6), T('S36', 0, 0)));
	L.push(fotoCekim('UtahLcvp', T('S36', 0, 0), T('S36', 0, 4.2), 'UTAH BEACH · 6 JUNE 1944', {olcekBas: 1.03, olcekSon: 1.12}));
	L.push(harita(T('S36', 0, 4.2), SB('S37', 0.2)));
	L.push(fotoCekim('IntoTheJaws', SB('S37', 0.2), T('S37', 1, 2.5), '"INTO THE JAWS OF DEATH" · OMAHA BEACH · ROBERT F. SARGENT, US COAST GUARD', {olcekBas: 1.0, olcekSon: 1.1}));
	L.push(harita(T('S37', 1, 2.5), T('S39', 0, 0)));
	L.push(fotoCekim('PointeDuHoc', T('S39', 0, 0), T('S39', 1, 0.2), 'RANGERS AT POINTE DU HOC · JUNE 1944', {olcekBas: 1.0, olcekSon: 1.12, kayma: [0, -0.03]}));
	L.push(harita(T('S39', 1, 0.2), T('S40', 1, 0)));
	L.push(fotoCekim('Juno', T('S40', 1, 0), T('S40', 1, 5.5), 'CANADIAN TROOPS LAND ON JUNO BEACH · 6 JUNE 1944', {olcekBas: 1.02, olcekSon: 1.1}));
	L.push(harita(T('S40', 1, 5.5), SB('S41', 0.1)));
	L.push(fotoCekim('Sword', SB('S41', 0.1), T('S41', 1, 2.4), 'LORD LOVAT\'S COMMANDOS COME ASHORE ON SWORD · 6 JUNE 1944', {olcekBas: 1.0, olcekSon: 1.1}));
	L.push(harita(T('S41', 1, 2.4), SS('S42', 0.2)));

	// ---------- BOLUM 6: BEDEL ----------
	L.push(Kart('B6', 'PART SIX', 'The Cost', 'June – August 1944', [0.5, 0.88]));
	L.push(harita(SB('S43', -0.1), SS('S43', 0.2)));
	L.push({bas: SB('S44', -0.1), son: SS('S44', 0.1), giris: 0.5, cikis: 0.6, ciz: (t) => (
		<AbsoluteFill style={{backgroundColor: R.zemin}}>
			<RakamPaneli
				t={t}
				opaklik={1}
				baslik="6 JUNE 1944"
				satirlar={[
					{rakam: '~10,000', aciklama: 'Allied casualties: killed, wounded, missing and captured', not: 'USUAL ESTIMATE', bas: T('S44', 0, 4.4)},
					{rakam: '4,436', aciklama: 'Allied dead identified so far', not: 'NATIONAL D-DAY MEMORIAL FOUNDATION', bas: T('S44', 0, 10.2)},
					{rakam: '4,000–9,000', aciklama: 'German losses', not: 'ESTIMATES VARY', bas: T('S44', 1, 3.8)},
				]}
			/>
		</AbsoluteFill>
	)});
	L.push(harita(SB('S45', -0.1), SS('S46', 0.2)));

	// ---------- BOLUM 7: NOT ----------
	L.push(Kart('B7', 'PART SEVEN', 'The Note', '5 June 1944', [0.3, 0.5]));
	L.push({bas: SB('S47', -0.1), son: SS('S50', 0.2), giris: 0.8, cikis: 0.6, ciz: (t) => {
		const net = yum((t - T('S48', 0, -0.6)) / 1.6);
		return (
			<BelgeSahnesi
				foto={not}
				t={t}
				bulaniklik={8 * (1 - net)}
				isik={0.6 + 0.4 * net}
				donus={-0.8}
				kameralar={[
					{t: SB('S47'), cx: 0.5, cy: 0.5, boy: 640},
					{t: T('S48', 0, -0.5), cx: 0.5, cy: 0.5, boy: 900},
					{t: T('S48', 0, 1.4), cx: 0.5, cy: 0.52, boy: 1000},
					{t: T('S48', 1, 1.2), cx: 0.6, cy: 0.88, boy: 1600},
					{t: TS('S48', 1, -0.4), cx: 0.6, cy: 0.9, boy: 1700},
					{t: T('S49', 0, 0.2), cx: 0.5, cy: 0.2, boy: 1500},
					{t: T('S49', 1, -0.2), cx: 0.5, cy: 0.2, boy: 1500},
					{t: T('S49', 1, 0.6), cx: 0.5, cy: 0.44, boy: 1500},
					{t: T('S49', 2, -0.2), cx: 0.5, cy: 0.44, boy: 1500},
					{t: T('S49', 2, 0.6), cx: 0.5, cy: 0.66, boy: 1500},
					{t: T('S49', 3, -0.2), cx: 0.5, cy: 0.66, boy: 1500},
					{t: T('S49', 3, 0.6), cx: 0.5, cy: 0.8, boy: 1500},
					{t: SS('S49', -0.2), cx: 0.5, cy: 0.8, boy: 1500},
					{t: T('S50', 0, 0.2), cx: 0.36, cy: 0.27, boy: 2600},
					{t: SS('S50'), cx: 0.36, cy: 0.27, boy: 2800},
				]}
				vurgular={[
					{kutular: NOT.cumle1, bas: T('S49', 0), son: T('S49', 1, -0.1)},
					{kutular: NOT.cumle2, bas: T('S49', 1, -0.1), son: T('S49', 2, -0.1)},
					{kutular: NOT.cumle3, bas: T('S49', 2, -0.1), son: T('S49', 3, -0.1)},
					{kutular: NOT.cumle4, bas: T('S49', 3, -0.1), son: SS('S49', 0.2)},
				]}
				cerceveler={[
					{kutu: NOT.imza, renk: R.muttefik, bas: T('S48', 1, 0.1), son: T('S48', 1, 2.2), etiket: 'NO SIGNATURE', etiketYonu: 'alt'},
					{kutu: NOT.tarih, renk: R.alman, bas: T('S48', 1, 1.6), son: TS('S48', 1, 0.2), etiket: '"JULY 5"', etiketYonu: 'alt'},
					{kutu: NOT.haveBeen, renk: R.alman, bas: T('S50', 1, 1.6), son: SS('S50', 0.4), etiket: 'CROSSED OUT', etiketYonu: 'alt'},
					{kutu: NOT.withdrawnCizik, renk: R.alman, bas: T('S50', 1, 1.9), son: SS('S50', 0.4)},
					{kutu: NOT.iHaveWithdrawn, renk: R.muttefik, bas: T('S50', 2, 1.2), son: SS('S50', 0.4), etiket: 'ADDED', etiketYonu: 'ust'},
				]}
			/>
		);
	}});
	// S47: "handed it to his aide, Harry Butcher": ikisi birlikte, Temmuz 1944 (US Army Signal Corps, kamu mali)
	L.push(fotoCekim('Butcher', T('S47', 1, -0.4), TS('S47', 1, 0.3), 'EISENHOWER AND HIS NAVAL AIDE, HARRY BUTCHER · ENGLAND, 11 JULY 1944', {olcekBas: 1.0, olcekSon: 1.08, odak: [0.5, 0.45], kayma: [0.02, 0]}));
	// S51: iki mesaj yan yana
	L.push({bas: SB('S51', -0.2), son: SS('S51', 0.2), giris: 0.6, cikis: 0.6, ciz: (t) => {
		const v1 = yum((t - T('S51', 0, 6.5)) / 0.8);
		const v2 = yum((t - T('S51', 1, 4.2)) / 0.8);
		return (
			<AbsoluteFill style={{backgroundColor: R.zemin}}>
				<AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 60% at 50% 50%, rgba(60,72,96,0.3) 0%, rgba(6,10,18,0) 70%)'}} />
				<div style={{opacity: 1 - 0.45 * v2}}>
					<BildiriKarti opaklik={yum((t - SB('S51')) / 0.8)} vurgu={v1} x={560} y={540} olcek={1.0} donus={-1.5} />
				</div>
				<div style={{position: 'absolute', left: 1090, top: 70, width: 600, height: 940, overflow: 'hidden', opacity: yum((t - SB('S51', 0.6)) / 0.8) * (1 - 0.45 * v1 * (1 - v2)), transform: 'rotate(1.5deg)', boxShadow: '0 30px 80px rgba(0,0,0,0.75)'}}>
					<img src={not.src} style={{position: 'absolute', width: 1100, left: -1100 * 0.03, top: -((1100 * not.y) / not.g) * 0.16}} />
					<div style={{position: 'absolute', left: 1100 * (NOT.iHaveWithdrawn[0] - 0.03) - 8, top: ((1100 * not.y) / not.g) * (NOT.iHaveWithdrawn[1] - 0.16) - 6, width: 1100 * (NOT.iHaveWithdrawn[2] - NOT.iHaveWithdrawn[0]) + 16, height: ((1100 * not.y) / not.g) * (NOT.iHaveWithdrawn[3] - NOT.iHaveWithdrawn[1]) + 12, border: `4px solid ${R.muttefik}`, borderRadius: 8, opacity: v2}} />
				</div>
			</AbsoluteFill>
		);
	}});
	// S52: gunluk emirdeki "devotion to duty", sonra nottaki
	L.push({bas: SB('S52', -0.2), son: T('S52', 1, 0), giris: 0.6, cikis: 0.6, ciz: (t) => (
		<BelgeSahnesi
			foto={emir}
			t={t}
			kameralar={[
				{t: SB('S52'), cx: 0.47, cy: 0.74, boy: 2600},
				{t: T('S52', 1), cx: 0.5, cy: 0.765, boy: 3000},
			]}
			vurgular={[{kutular: [EMIR.guven], bas: T('S52', 0, 3.2), son: T('S52', 1, 0.5)}]}
			cerceveler={[{kutu: EMIR.devotion, renk: R.muttefik, bas: T('S52', 0, 5.8), son: T('S52', 1, 0.5)}]}
		/>
	)});
	L.push({bas: T('S52', 1, 0), son: SS('S52', 0.2), giris: 0.6, cikis: 0.7, ciz: (t) => (
		<BelgeSahnesi
			foto={not}
			t={t}
			kameralar={[
				{t: T('S52', 1), cx: 0.62, cy: 0.62, boy: 2700},
				{t: SS('S52'), cx: 0.6, cy: 0.64, boy: 2900},
			]}
			vurgular={[{kutular: [[0, 0.546, 1, 0.765]], bas: T('S52', 1, 0.3), son: SS('S52', 0.5)}]}
			cerceveler={[{kutu: NOT.devotion, renk: R.muttefik, bas: T('S52', 1, 2.6), son: SS('S52', 0.5)}]}
		/>
	)});
	// S53: gunun haritasi hizla geri akar; S54 mezarlik ve alinti; S55 son satir
	L.push(harita(SB('S53', -0.1), SS('S53', 0.2)));
	L.push({bas: SB('S54', -0.1), son: TS('S54', 0, 1.0), giris: 0.8, cikis: 0.8, ciz: (t) => (
		<AbsoluteFill style={{backgroundColor: R.zemin}}>
			<AbsoluteFill style={{opacity: 1 - 0.92 * yum((t - SB('S54', 2.2)) / 1.6)}}>{Fotograf('Mezarlik', t, SB('S54'), TS('S54', 0, 1), 'NORMANDY AMERICAN CEMETERY, COLLEVILLE-SUR-MER · TODAY', {olcekBas: 1.0, olcekSon: 1.08})}</AbsoluteFill>
			<MezarIzgarasi t={t} bas={SB('S54', 2.6)} sure={TS('S54', 0) - SB('S54', 2.6)} opaklik={1} />
		</AbsoluteFill>
	)});
	L.push({bas: TS('S54', 0, 1.0), son: SS('S54', 0.2), giris: 0.8, cikis: 0.8, ciz: (t) => {
		// Guildhall konusmasi: sagda konusmanin kendi fotografi (Eisenhower kursude), solda alinti
		const f = foto('Guildhall');
		const bas = TS('S54', 0, 1.0);
		const yazi = T('S54', 1, 2.2);
		return (
			<AbsoluteFill style={{backgroundColor: R.zemin}}>
				<div style={{position: 'absolute', left: 700, top: 0, width: 1220, height: 1080}}>
					<ArsivFotografi kaynak={f.src} genislik={1220} yukseklik={1080} resimGenislik={f.g} resimYukseklik={f.y} odak={[0.6, 0.45]} ilerleme={k01((t - bas) / Math.max(1, SS('S54', 0.2) - bas))} olcekBas={1.55} olcekSon={1.8} kayma={[0, -0.01]} renk={{gri: 1, parlaklik: 1.05, kontrast: 1.12, sepya: 0.08}} />
				</div>
				<AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(6,10,18,1) 0%, rgba(6,10,18,1) 37%, rgba(6,10,18,0.55) 52%, rgba(6,10,18,0.05) 75%, rgba(6,10,18,0.25) 100%)'}} />
				<div style={{position: 'absolute', left: 120, width: 820, top: 250, fontFamily: Y.baslikItalik, fontStyle: 'italic', fontSize: 52, lineHeight: 1.3, color: R.yazi, textShadow: R.golge, opacity: yum((t - yazi) / 1.2)}}>
					“Humility must always be the portion of any man who receives acclaim earned in the blood of his followers and the sacrifices of his friends.”
				</div>
				<div style={{position: 'absolute', left: 120, top: 820, fontFamily: Y.etiket, fontWeight: 700, fontSize: 24, letterSpacing: 5, color: R.muttefik, textShadow: R.golge, opacity: yum((t - yazi - 1) / 1)}}>DWIGHT D. EISENHOWER · GUILDHALL, LONDON · 12 JUNE 1945</div>
			</AbsoluteFill>
		);
	}});
	L.push({bas: SB('S55', -0.2), son: TOPLAM_SN, giris: 0.8, cikis: 0.01, ciz: (t) => {
		const son = TS('S55', 2, 1.5);
		const karar = yum((t - son) / 2.2);
		return (
			<AbsoluteFill style={{backgroundColor: R.zemin}}>
				<AbsoluteFill style={{opacity: 1 - karar}}>
					<BelgeSahnesi
						foto={not}
						t={t}
						kameralar={[
							{t: SB('S55'), cx: 0.32, cy: 0.85, boy: 2400},
							{t: son, cx: 0.31, cy: 0.852, boy: 3300},
						]}
						vurgular={[{kutular: [NOT.mineAlone], bas: SB('S55', 0.2), son: son + 10}]}
						karartma={0.82}
					/>
				</AbsoluteFill>
				<div style={{position: 'absolute', left: 0, right: 0, top: 470, textAlign: 'center', fontFamily: Y.baslikItalik, fontStyle: 'italic', fontSize: 72, color: R.yazi, opacity: yum((t - son - 1.2) / 1.5) * (1 - yum((t - son - 7) / 1.5))}}>
					“it is mine alone.”
				</div>
				<div style={{position: 'absolute', left: 0, right: 0, bottom: 80, textAlign: 'center', fontFamily: Y.etiket, fontWeight: 700, fontSize: 26, letterSpacing: 10, color: R.yaziSoluk, opacity: yum((t - son - 8) / 1.5)}}>
					YASAR NIGIZ
				</div>
			</AbsoluteFill>
		);
	}});
	return L.sort((a, b) => a.bas - b.bas);
};
