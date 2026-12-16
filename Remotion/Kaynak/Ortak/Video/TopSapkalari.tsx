// Ulke toplarinin (UlkeTopu) uzerine giyilen donem aksesuarlari: ortak bilesen (Kural 9). Her aksesuar topun D x D
// kutusuna gore cizilir ve topla ayni donusumu (egim, ezilme; alt orta noktaya gore) alir. Kenar dili topun kapak dilidir:
// beyaz neon kontur, koyu ince cizgi, yumusak hacim isigi. Renkler disaridan ayarlanabilir.
import React from 'react';

export type SapkaAyar = {
	x: number; // topun yere degme noktasi (alt orta), ekran pikseli
	y: number;
	cap: number;
	egim?: number; // derece
	ezilme?: number;
	opaklik?: number;
	kimlik: string;
};

// Topun donusumunu (UlkeTopu ile ayni: alt ortaya gore donme ve ezilme) uygulayan kap
const TopKabi: React.FC<SapkaAyar & {children: React.ReactNode}> = ({x, y, cap, egim = 0, ezilme = 0, opaklik = 1, children}) => (
	<div style={{position: 'absolute', left: x - cap / 2, top: y - cap, width: cap, height: cap, opacity: opaklik, pointerEvents: 'none'}}>
		<div style={{position: 'absolute', inset: 0, transformOrigin: '50% 100%', transform: `rotate(${egim}deg) scale(${1 + ezilme}, ${1 - ezilme})`}}>{children}</div>
	</div>
);

// Alman M1935 celik migferi (Stahlhelm), onden: kubbe, alin siperi ve kulaklarin ustunde disa acilan etek. Sembol tasimaz.
export const CelikMigfer: React.FC<SapkaAyar & {renk?: string; acik?: string; koyu?: string}> = ({renk = '#6E7762', acik = '#A9B39A', koyu = '#3A4133', ...ayar}) => {
	const D = ayar.cap;
	if (D <= 1) return null;
	const p = (x: number, y: number) => `${(x * D).toFixed(1)},${(y * D).toFixed(1)}`;
	// dis hat: sol etek ucu -> kubbe -> sag etek ucu -> alt kenar (etek, siper) -> geri
	const govde = `M${p(-0.075, 0.43)} C${p(-0.04, 0.37)} ${p(-0.005, 0.33)} ${p(0.0, 0.27)} C${p(0.02, 0.04)} ${p(0.25, -0.07)} ${p(0.5, -0.07)} C${p(0.75, -0.07)} ${p(0.98, 0.04)} ${p(1.0, 0.27)} C${p(1.005, 0.33)} ${p(1.04, 0.37)} ${p(1.075, 0.43)} C${p(1.0, 0.43)} ${p(0.95, 0.4)} ${p(0.9, 0.33)} C${p(0.78, 0.3)} ${p(0.64, 0.315)} ${p(0.5, 0.315)} C${p(0.36, 0.315)} ${p(0.22, 0.3)} ${p(0.1, 0.33)} C${p(0.05, 0.4)} ${p(0.0, 0.43)} ${p(-0.075, 0.43)} Z`;
	// siperin ustundeki kat cizgisi (kubbe ile etegin birlestigi sirt)
	const sirt = `M${p(0.02, 0.27)} C${p(0.2, 0.235)} ${p(0.36, 0.25)} ${p(0.5, 0.25)} C${p(0.64, 0.25)} ${p(0.8, 0.235)} ${p(0.98, 0.27)}`;
	const k = ayar.kimlik;
	const cizgi = Math.max(1.4, D * 0.018);
	return (
		<TopKabi {...ayar}>
			<svg width={D} height={D} viewBox={`0 0 ${D} ${D}`} style={{position: 'absolute', inset: 0, overflow: 'visible', filter: `drop-shadow(0 0 ${(D * 0.05).toFixed(1)}px rgba(255,255,255,0.55)) drop-shadow(0 ${(D * 0.03).toFixed(1)}px ${(D * 0.05).toFixed(1)}px rgba(0,0,0,0.4))`}}>
				<defs>
					<linearGradient id={`${k}-g`} x1="0.15" y1="0" x2="0.85" y2="1">
						<stop offset={0} stopColor={acik} />
						<stop offset={0.45} stopColor={renk} />
						<stop offset={1} stopColor={koyu} />
					</linearGradient>
					<radialGradient id={`${k}-p`} cx="0.32" cy="0.18" r="0.42">
						<stop offset={0} stopColor="#FFFFFF" stopOpacity={0.55} />
						<stop offset={1} stopColor="#FFFFFF" stopOpacity={0} />
					</radialGradient>
				</defs>
				{/* beyaz neon kontur (topun konturuyla ayni dil) */}
				<path d={govde} fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={Math.max(3, D * 0.05)} strokeLinejoin="round" />
				<path d={govde} fill={`url(#${k}-g)`} stroke="#15180F" strokeWidth={cizgi} strokeLinejoin="round" />
				<path d={govde} fill={`url(#${k}-p)`} />
				<path d={sirt} fill="none" stroke={koyu} strokeWidth={cizgi * 0.9} strokeLinecap="round" opacity={0.85} />
				<path d={sirt} transform={`translate(0 ${(D * 0.012).toFixed(1)})`} fill="none" stroke={acik} strokeWidth={cizgi * 0.6} strokeLinecap="round" opacity={0.6} />
				{/* yan havalandirma percinleri */}
				<circle cx={D * 0.1} cy={D * 0.215} r={D * 0.018} fill={koyu} stroke={acik} strokeWidth={D * 0.006} />
				<circle cx={D * 0.9} cy={D * 0.215} r={D * 0.018} fill={koyu} stroke={acik} strokeWidth={D * 0.006} />
			</svg>
		</TopKabi>
	);
};

// Afrika Korps subay kepi (Schirmmutze), onden: tepe, bant, siper ve tepenin onunde toz gozlugu (Rommel'in bilinen
// gorunusu). Sembol tasimaz (kartal ve isaret yok).
export const RommelKepi: React.FC<SapkaAyar & {renk?: string; acik?: string; koyu?: string}> = ({renk = '#9D9370', acik = '#C9BE97', koyu = '#6F6850', ...ayar}) => {
	const D = ayar.cap;
	if (D <= 1) return null;
	const p = (x: number, y: number) => `${(x * D).toFixed(1)},${(y * D).toFixed(1)}`;
	const tepe = `M${p(0.1, 0.15)} C${p(0.0, 0.05)} ${p(0.1, -0.12)} ${p(0.5, -0.14)} C${p(0.9, -0.12)} ${p(1.0, 0.05)} ${p(0.9, 0.15)} Z`;
	const bant = `M${p(0.13, 0.14)} L${p(0.87, 0.14)} L${p(0.86, 0.23)} C${p(0.62, 0.25)} ${p(0.38, 0.25)} ${p(0.14, 0.23)} Z`;
	const siper = `M${p(0.17, 0.22)} C${p(0.35, 0.27)} ${p(0.65, 0.27)} ${p(0.83, 0.22)} C${p(0.8, 0.29)} ${p(0.62, 0.33)} ${p(0.5, 0.33)} C${p(0.38, 0.33)} ${p(0.2, 0.29)} ${p(0.17, 0.22)} Z`;
	const k = ayar.kimlik;
	const cizgi = Math.max(1.4, D * 0.018);
	return (
		<TopKabi {...ayar}>
			<svg width={D} height={D} viewBox={`0 0 ${D} ${D}`} style={{position: 'absolute', inset: 0, overflow: 'visible', filter: `drop-shadow(0 0 ${(D * 0.05).toFixed(1)}px rgba(255,255,255,0.55)) drop-shadow(0 ${(D * 0.03).toFixed(1)}px ${(D * 0.05).toFixed(1)}px rgba(0,0,0,0.4))`}}>
				<defs>
					<linearGradient id={`${k}-t`} x1="0.2" y1="0" x2="0.8" y2="1">
						<stop offset={0} stopColor={acik} />
						<stop offset={0.5} stopColor={renk} />
						<stop offset={1} stopColor={koyu} />
					</linearGradient>
				</defs>
				{[tepe, bant, siper].map((d, i) => (
					<path key={`n${i}`} d={d} fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={Math.max(3, D * 0.05)} strokeLinejoin="round" />
				))}
				<path d={tepe} fill={`url(#${k}-t)`} stroke="#1A1812" strokeWidth={cizgi} strokeLinejoin="round" />
				<path d={bant} fill="#4B4635" stroke="#1A1812" strokeWidth={cizgi} strokeLinejoin="round" />
				<path d={siper} fill="#1C1A15" stroke="#1A1812" strokeWidth={cizgi} strokeLinejoin="round" />
				<path d={`M${p(0.3, 0.285)} C${p(0.42, 0.31)} ${p(0.58, 0.31)} ${p(0.7, 0.285)}`} fill="none" stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={cizgi} strokeLinecap="round" />
				{/* toz gozlugu: kayis, iki cam ve kopru */}
				<path d={`M${p(0.12, 0.08)} C${p(0.25, 0.0)} ${p(0.75, 0.0)} ${p(0.88, 0.08)}`} fill="none" stroke="#2B2A24" strokeWidth={D * 0.035} strokeLinecap="round" />
				{[0.37, 0.63].map((cx) => (
					<g key={cx}>
						<circle cx={cx * D} cy={0.03 * D} r={0.085 * D} fill="#2B2A24" />
						<circle cx={cx * D} cy={0.03 * D} r={0.062 * D} fill="#9ED6EE" />
						<ellipse cx={(cx - 0.02) * D} cy={0.012 * D} rx={0.025 * D} ry={0.016 * D} fill="#FFFFFF" opacity={0.85} />
					</g>
				))}
				<rect x={0.455 * D} y={0.015 * D} width={0.09 * D} height={0.03 * D} rx={0.01 * D} fill="#2B2A24" />
			</svg>
		</TopKabi>
	);
};

// Aksesuarlarin ortak neon ve golge filtresi (topun kapak dili)
const neonFiltre = (D: number) => `drop-shadow(0 0 ${(D * 0.05).toFixed(1)}px rgba(255,255,255,0.55)) drop-shadow(0 ${(D * 0.03).toFixed(1)}px ${(D * 0.05).toFixed(1)}px rgba(0,0,0,0.4))`;

// Iki koseli sapka (bicorne), "en bataille" (uclari omuzlara bakacak sekilde yan) takilisla, onden: genis kece govde, alt
// kenarda ince galon ve yanda kokart. Kokart renkleri disaridan verilir (varsayilan Fransiz kokardi: merkez mavi, beyaz,
// dis halka kirmizi; 1790'dan beri). Napolyon donemi Fransa topu icin; sembol tasimaz.
export const IkiKoseSapka: React.FC<SapkaAyar & {renk?: string; acik?: string; galon?: string; kokart?: [string, string, string] | null}> = ({
	renk = '#1C1D22',
	acik = '#4A4D58',
	galon = '#7C808C',
	kokart = ['#002395', '#FFFFFF', '#ED2939'],
	...ayar
}) => {
	const D = ayar.cap;
	if (D <= 1) return null;
	const p = (x: number, y: number) => `${(x * D).toFixed(1)},${(y * D).toFixed(1)}`;
	const govde = `M${p(-0.16, 0.17)} C${p(-0.06, 0.06)} ${p(0.14, -0.27)} ${p(0.5, -0.29)} C${p(0.86, -0.27)} ${p(1.06, 0.06)} ${p(1.16, 0.17)} C${p(0.92, 0.215)} ${p(0.72, 0.235)} ${p(0.5, 0.235)} C${p(0.28, 0.235)} ${p(0.08, 0.215)} ${p(-0.16, 0.17)} Z`;
	const kenar = `M${p(-0.1, 0.16)} C${p(0.1, 0.2)} ${p(0.3, 0.215)} ${p(0.5, 0.215)} C${p(0.7, 0.215)} ${p(0.9, 0.2)} ${p(1.1, 0.16)}`;
	const k = ayar.kimlik;
	const cizgi = Math.max(1.4, D * 0.018);
	return (
		<TopKabi {...ayar}>
			<svg width={D} height={D} viewBox={`0 0 ${D} ${D}`} style={{position: 'absolute', inset: 0, overflow: 'visible', filter: neonFiltre(D)}}>
				<defs>
					<linearGradient id={`${k}-g`} x1="0.2" y1="0" x2="0.7" y2="1">
						<stop offset={0} stopColor={acik} />
						<stop offset={0.55} stopColor={renk} />
						<stop offset={1} stopColor="#0C0C0F" />
					</linearGradient>
					<radialGradient id={`${k}-p`} cx="0.36" cy="0.2" r="0.4">
						<stop offset={0} stopColor="#FFFFFF" stopOpacity={0.4} />
						<stop offset={1} stopColor="#FFFFFF" stopOpacity={0} />
					</radialGradient>
				</defs>
				<path d={govde} fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={Math.max(3, D * 0.05)} strokeLinejoin="round" />
				<path d={govde} fill={`url(#${k}-g)`} stroke="#08080A" strokeWidth={cizgi} strokeLinejoin="round" />
				<path d={govde} fill={`url(#${k}-p)`} />
				<path d={kenar} fill="none" stroke={galon} strokeWidth={D * 0.022} strokeLinecap="round" />
				{kokart ? (
					<g>
						<circle cx={0.74 * D} cy={0.02 * D} r={0.085 * D} fill={kokart[2]} stroke="#08080A" strokeWidth={cizgi * 0.8} />
						<circle cx={0.74 * D} cy={0.02 * D} r={0.058 * D} fill={kokart[1]} />
						<circle cx={0.74 * D} cy={0.02 * D} r={0.032 * D} fill={kokart[0]} />
						{/* kokardi tutan dikey seritli kopca */}
						<rect x={0.725 * D} y={-0.07 * D} width={0.03 * D} height={0.18 * D} rx={0.012 * D} fill={galon} opacity={0.9} />
					</g>
				) : null}
			</svg>
		</TopKabi>
	);
};

// Genis tepeli general kasketi, onden: tepe, bant, parlak siper, kordon ve rozet. Renkler ve rozet disaridan verilir;
// rozet (istege bagli) bant ortasinin ustunde, cap = 0.16 D'lik kutuya cizilir. Sembol tasimaz (rozeti kullanan video belirler).
export const GeneralKasketi: React.FC<
	SapkaAyar & {tepe?: string; tepeAcik?: string; bant?: string; siper?: string; kordon?: string; rozet?: (boyut: number) => React.ReactNode}
> = ({tepe = '#EAF4FF', tepeAcik = '#FFFFFF', bant = '#2E6FB8', siper = '#14233A', kordon = '#F2D27A', rozet, ...ayar}) => {
	const D = ayar.cap;
	if (D <= 1) return null;
	const p = (x: number, y: number) => `${(x * D).toFixed(1)},${(y * D).toFixed(1)}`;
	const tepeYolu = `M${p(0.06, 0.15)} C${p(-0.16, 0.08)} ${p(-0.06, -0.15)} ${p(0.5, -0.18)} C${p(1.06, -0.15)} ${p(1.16, 0.08)} ${p(0.94, 0.15)} C${p(0.7, 0.12)} ${p(0.3, 0.12)} ${p(0.06, 0.15)} Z`;
	const bantYolu = `M${p(0.11, 0.12)} C${p(0.35, 0.095)} ${p(0.65, 0.095)} ${p(0.89, 0.12)} L${p(0.88, 0.23)} C${p(0.62, 0.21)} ${p(0.38, 0.21)} ${p(0.12, 0.23)} Z`;
	const siperYolu = `M${p(0.16, 0.22)} C${p(0.36, 0.2)} ${p(0.64, 0.2)} ${p(0.84, 0.22)} C${p(0.82, 0.3)} ${p(0.64, 0.345)} ${p(0.5, 0.345)} C${p(0.36, 0.345)} ${p(0.18, 0.3)} ${p(0.16, 0.22)} Z`;
	const k = ayar.kimlik;
	const cizgi = Math.max(1.4, D * 0.018);
	const rb = 0.16 * D;
	return (
		<TopKabi {...ayar}>
			<svg width={D} height={D} viewBox={`0 0 ${D} ${D}`} style={{position: 'absolute', inset: 0, overflow: 'visible', filter: neonFiltre(D)}}>
				<defs>
					<linearGradient id={`${k}-t`} x1="0.25" y1="0" x2="0.75" y2="1">
						<stop offset={0} stopColor={tepeAcik} />
						<stop offset={1} stopColor={tepe} />
					</linearGradient>
					<linearGradient id={`${k}-s`} x1="0" y1="0" x2="0" y2="1">
						<stop offset={0} stopColor="#3B5272" />
						<stop offset={0.5} stopColor={siper} />
						<stop offset={1} stopColor="#05080F" />
					</linearGradient>
				</defs>
				{[tepeYolu, bantYolu, siperYolu].map((d, i) => (
					<path key={`n${i}`} d={d} fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={Math.max(3, D * 0.05)} strokeLinejoin="round" />
				))}
				<path d={tepeYolu} fill={`url(#${k}-t)`} stroke="#1A2533" strokeWidth={cizgi} strokeLinejoin="round" />
				<path d={bantYolu} fill={bant} stroke="#1A2533" strokeWidth={cizgi} strokeLinejoin="round" />
				<path d={siperYolu} fill={`url(#${k}-s)`} stroke="#05080F" strokeWidth={cizgi} strokeLinejoin="round" />
				{/* siperin parlakligi ve altin kordon */}
				<path d={`M${p(0.3, 0.255)} C${p(0.42, 0.24)} ${p(0.58, 0.24)} ${p(0.7, 0.255)}`} fill="none" stroke="#FFFFFF" strokeOpacity={0.55} strokeWidth={cizgi * 1.1} strokeLinecap="round" />
				<path d={`M${p(0.16, 0.2)} C${p(0.38, 0.185)} ${p(0.62, 0.185)} ${p(0.84, 0.2)}`} fill="none" stroke={kordon} strokeWidth={D * 0.024} strokeLinecap="round" />
				{[0.16, 0.84].map((x) => (
					<circle key={x} cx={x * D} cy={0.205 * D} r={0.022 * D} fill={kordon} stroke="#5E4A12" strokeWidth={D * 0.005} />
				))}
				{rozet ? <g transform={`translate(${(0.5 * D - rb / 2).toFixed(1)} ${(0.03 * D - rb / 2).toFixed(1)})`}>{rozet(rb)}</g> : null}
			</svg>
		</TopKabi>
	);
};

// Kanatli suvari (husarz) kanatlari: topun arkasindan iki yana ve yukari kavislenen ahsap cerceve ve uzerine dizili beyaz
// tuyler. Topun ARKASINDA cizilir (top bileseninden once). Polonya-Litvanya agir suvarisinin bilinen gorunusu.
export const HusarKanatlari: React.FC<SapkaAyar & {cerceve?: string; tuy?: string; tuyGolge?: string; dalga?: number}> = ({
	cerceve = '#4A2F24',
	tuy = '#FFFFFF',
	tuyGolge = '#C9D6E6',
	dalga = 0,
	...ayar
}) => {
	const D = ayar.cap;
	if (D <= 1) return null;
	const cizgi = Math.max(1.4, D * 0.016);
	// sol kanadin omurgasi: topun sol arka alt kismindan baslar, basin ustune dogru kavislenir (kubik Bezier)
	const P0: [number, number] = [0.3, 0.72];
	const P1: [number, number] = [0.02, 0.45];
	const P2: [number, number] = [-0.02, -0.2];
	const P3: [number, number] = [0.3, -0.52];
	const bez = (u: number): [number, number] => {
		const a = (1 - u) ** 3;
		const b = 3 * (1 - u) ** 2 * u;
		const c = 3 * (1 - u) * u * u;
		const d = u ** 3;
		return [a * P0[0] + b * P1[0] + c * P2[0] + d * P3[0], a * P0[1] + b * P1[1] + c * P2[1] + d * P3[1]];
	};
	const kanat = (ayna: boolean) => {
		const X = (x: number) => (ayna ? 1 - x : x) * D;
		const Y = (y: number) => y * D;
		const tuyler: React.ReactNode[] = [];
		const n = 13;
		for (let i = 0; i < n; i++) {
			const u = 0.08 + (i / (n - 1)) * 0.9;
			const [x, y] = bez(u);
			const [x2, y2] = bez(Math.min(1, u + 0.01));
			// omurgaya dik, disa dogru (sol kanatta sola)
			let nx = y2 - y;
			let ny = -(x2 - x);
			const l = Math.hypot(nx, ny) || 1;
			nx /= l;
			ny /= l;
			if (nx > 0) {
				nx = -nx;
				ny = -ny;
			}
			const uzun = 0.2 + 0.06 * Math.sin(u * Math.PI);
			const salin = Math.sin(dalga * 2 * Math.PI + i * 0.6) * 0.02;
			const ux = x + (nx * 0.55 - 0.35) * uzun * 0.9 + salin;
			const uy = y + (ny * 0.6 - 0.45) * uzun;
			const aci = (Math.atan2(Y(uy) - Y(y), X(ux) - X(x)) * 180) / Math.PI;
			const boy = Math.hypot(X(ux) - X(x), Y(uy) - Y(y));
			const cx = (X(x) + X(ux)) / 2;
			const cy = (Y(y) + Y(uy)) / 2;
			tuyler.push(
				<g key={i} transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${aci.toFixed(1)})`}>
					<ellipse rx={boy / 2 + D * 0.01} ry={D * 0.034} fill="#FFFFFF" />
					<ellipse rx={boy / 2} ry={D * 0.026} fill={tuy} stroke={tuyGolge} strokeWidth={cizgi * 0.6} />
					<line x1={-boy / 2} y1={0} x2={boy / 2 - D * 0.01} y2={0} stroke={tuyGolge} strokeWidth={cizgi * 0.5} />
				</g>,
			);
		}
		const pts = Array.from({length: 24}, (_, i) => bez(i / 23));
		const omurga = 'M' + pts.map(([x, y]) => `${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join('L');
		return (
			<g key={ayna ? 'sag' : 'sol'}>
				{tuyler}
				<path d={omurga} fill="none" stroke="#FFFFFF" strokeWidth={D * 0.07} strokeLinecap="round" />
				<path d={omurga} fill="none" stroke={cerceve} strokeWidth={D * 0.045} strokeLinecap="round" />
				<path d={omurga} fill="none" stroke="#FFFFFF" strokeOpacity={0.25} strokeWidth={D * 0.012} strokeLinecap="round" transform={`translate(${(-D * 0.008).toFixed(1)} 0)`} />
			</g>
		);
	};
	return (
		<TopKabi {...ayar}>
			<svg width={D} height={D} viewBox={`0 0 ${D} ${D}`} style={{position: 'absolute', inset: 0, overflow: 'visible', filter: neonFiltre(D)}}>
				{kanat(false)}
				{kanat(true)}
			</svg>
		</TopKabi>
	);
};

// Sivri tepeli Alman migferi (Pickelhaube, 1842-1916 Prusya/Alman ordusu), onden: parlak siyah deri kubbe, on siper, ust
// kenarda pirinc sivri ve taban, onde pirinc plaka. Plakada kartal cizilmez (sade kalkan bicimi; sembol tasimaz).
export const SivriMigfer: React.FC<SapkaAyar & {deri?: string; deriAcik?: string; pirinc?: string; pirincAcik?: string}> = ({
	deri = '#16171B',
	deriAcik = '#585D6B',
	pirinc = '#D9A63A',
	pirincAcik = '#FFE9A6',
	...ayar
}) => {
	const D = ayar.cap;
	if (D <= 1) return null;
	const p = (x: number, y: number) => `${(x * D).toFixed(1)},${(y * D).toFixed(1)}`;
	const kubbe = `M${p(0.04, 0.27)} C${p(0.0, 0.1)} ${p(0.16, -0.17)} ${p(0.5, -0.17)} C${p(0.84, -0.17)} ${p(1.0, 0.1)} ${p(0.96, 0.27)} C${p(0.72, 0.235)} ${p(0.28, 0.235)} ${p(0.04, 0.27)} Z`;
	const siper = `M${p(0.12, 0.245)} C${p(0.34, 0.22)} ${p(0.66, 0.22)} ${p(0.88, 0.245)} C${p(0.8, 0.315)} ${p(0.62, 0.34)} ${p(0.5, 0.34)} C${p(0.38, 0.34)} ${p(0.2, 0.315)} ${p(0.12, 0.245)} Z`;
	const sivri = `M${p(0.5, -0.52)} C${p(0.53, -0.4)} ${p(0.55, -0.3)} ${p(0.565, -0.215)} L${p(0.435, -0.215)} C${p(0.45, -0.3)} ${p(0.47, -0.4)} ${p(0.5, -0.52)} Z`;
	const taban = `M${p(0.38, -0.155)} C${p(0.4, -0.215)} ${p(0.6, -0.215)} ${p(0.62, -0.155)} C${p(0.56, -0.135)} ${p(0.44, -0.135)} ${p(0.38, -0.155)} Z`;
	const plaka = `M${p(0.39, -0.02)} C${p(0.44, -0.05)} ${p(0.56, -0.05)} ${p(0.61, -0.02)} L${p(0.6, 0.11)} C${p(0.58, 0.17)} ${p(0.53, 0.2)} ${p(0.5, 0.215)} C${p(0.47, 0.2)} ${p(0.42, 0.17)} ${p(0.4, 0.11)} Z`;
	const k = ayar.kimlik;
	const cizgi = Math.max(1.4, D * 0.018);
	return (
		<TopKabi {...ayar}>
			<svg width={D} height={D} viewBox={`0 0 ${D} ${D}`} style={{position: 'absolute', inset: 0, overflow: 'visible', filter: neonFiltre(D)}}>
				<defs>
					<linearGradient id={`${k}-d`} x1="0.2" y1="0" x2="0.75" y2="1">
						<stop offset={0} stopColor={deriAcik} />
						<stop offset={0.45} stopColor={deri} />
						<stop offset={1} stopColor="#050506" />
					</linearGradient>
					<linearGradient id={`${k}-p`} x1="0" y1="0" x2="1" y2="1">
						<stop offset={0} stopColor={pirincAcik} />
						<stop offset={0.5} stopColor={pirinc} />
						<stop offset={1} stopColor="#7A5310" />
					</linearGradient>
				</defs>
				{[kubbe, siper, sivri, taban].map((d, i) => (
					<path key={`n${i}`} d={d} fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={Math.max(3, D * 0.05)} strokeLinejoin="round" />
				))}
				<path d={kubbe} fill={`url(#${k}-d)`} stroke="#050506" strokeWidth={cizgi} strokeLinejoin="round" />
				{/* deri parlamasi */}
				<path d={`M${p(0.2, 0.08)} C${p(0.22, -0.04)} ${p(0.32, -0.11)} ${p(0.42, -0.13)}`} fill="none" stroke="#FFFFFF" strokeOpacity={0.55} strokeWidth={D * 0.03} strokeLinecap="round" />
				<path d={siper} fill="#0B0B0D" stroke="#050506" strokeWidth={cizgi} strokeLinejoin="round" />
				<path d={`M${p(0.3, 0.285)} C${p(0.42, 0.3)} ${p(0.58, 0.3)} ${p(0.7, 0.285)}`} fill="none" stroke="#FFFFFF" strokeOpacity={0.4} strokeWidth={cizgi} strokeLinecap="round" />
				{/* pirinc kenar seridi, plaka, taban ve sivri */}
				<path d={`M${p(0.06, 0.255)} C${p(0.3, 0.22)} ${p(0.7, 0.22)} ${p(0.94, 0.255)}`} fill="none" stroke={`url(#${k}-p)`} strokeWidth={D * 0.02} strokeLinecap="round" />
				<path d={plaka} fill={`url(#${k}-p)`} stroke="#5E3F0A" strokeWidth={cizgi * 0.8} strokeLinejoin="round" />
				{/* plakanin percinleri (kartal ya da hac cizilmez) */}
				{[[0.5, 0.0], [0.42, 0.1], [0.58, 0.1]].map(([x, y]) => (
					<circle key={`${x}-${y}`} cx={x * D} cy={y * D} r={0.016 * D} fill="#8A6214" />
				))}
				<path d={taban} fill={`url(#${k}-p)`} stroke="#5E3F0A" strokeWidth={cizgi * 0.8} strokeLinejoin="round" />
				<path d={sivri} fill={`url(#${k}-p)`} stroke="#5E3F0A" strokeWidth={cizgi * 0.8} strokeLinejoin="round" />
			</svg>
		</TopKabi>
	);
};

// Silindir sapka, onden: yuksek kece govde, ipek bant ve kivrik kenar (countryball'da Britanya'nin bilinen beyefendi
// gorunusu). Sembol tasimaz.
export const SilindirSapka: React.FC<SapkaAyar & {renk?: string; acik?: string; bant?: string}> = ({renk = '#15161A', acik = '#5B606E', bant = '#3A3D47', ...ayar}) => {
	const D = ayar.cap;
	if (D <= 1) return null;
	const p = (x: number, y: number) => `${(x * D).toFixed(1)},${(y * D).toFixed(1)}`;
	const govde = `M${p(0.24, 0.12)} L${p(0.22, -0.46)} C${p(0.36, -0.5)} ${p(0.64, -0.5)} ${p(0.78, -0.46)} L${p(0.76, 0.12)} Z`;
	const kenar = `M${p(0.02, 0.1)} C${p(0.12, 0.17)} ${p(0.3, 0.19)} ${p(0.5, 0.19)} C${p(0.7, 0.19)} ${p(0.88, 0.17)} ${p(0.98, 0.1)} C${p(0.9, 0.06)} ${p(0.84, 0.09)} ${p(0.76, 0.1)} C${p(0.6, 0.12)} ${p(0.4, 0.12)} ${p(0.24, 0.1)} C${p(0.16, 0.09)} ${p(0.1, 0.06)} ${p(0.02, 0.1)} Z`;
	const bantYolu = `M${p(0.235, -0.02)} C${p(0.4, 0.0)} ${p(0.6, 0.0)} ${p(0.765, -0.02)} L${p(0.762, 0.07)} C${p(0.6, 0.09)} ${p(0.4, 0.09)} ${p(0.238, 0.07)} Z`;
	const k = ayar.kimlik;
	const cizgi = Math.max(1.4, D * 0.018);
	return (
		<TopKabi {...ayar}>
			<svg width={D} height={D} viewBox={`0 0 ${D} ${D}`} style={{position: 'absolute', inset: 0, overflow: 'visible', filter: neonFiltre(D)}}>
				<defs>
					<linearGradient id={`${k}-g`} x1="0" y1="0" x2="1" y2="0">
						<stop offset={0} stopColor="#050506" />
						<stop offset={0.3} stopColor={acik} />
						<stop offset={0.55} stopColor={renk} />
						<stop offset={1} stopColor="#050506" />
					</linearGradient>
				</defs>
				{[govde, kenar].map((d, i) => (
					<path key={`n${i}`} d={d} fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={Math.max(3, D * 0.05)} strokeLinejoin="round" />
				))}
				<path d={govde} fill={`url(#${k}-g)`} stroke="#050506" strokeWidth={cizgi} strokeLinejoin="round" />
				<path d={bantYolu} fill={bant} stroke="#050506" strokeWidth={cizgi * 0.8} strokeLinejoin="round" />
				<path d={kenar} fill={renk} stroke="#050506" strokeWidth={cizgi} strokeLinejoin="round" />
				<path d={`M${p(0.3, -0.42)} L${p(0.31, -0.06)}`} stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={D * 0.03} strokeLinecap="round" />
			</svg>
		</TopKabi>
	);
};

// Monokl: topun sag gozunun cevresinde altin cerceveli cam ve asagi sarkan zincir (countryball'da Britanya'nin bilinen
// aksesuari). Goz konumu UlkeTopu ile ayni hesapla bulunur: bakis ve gozOlcegi topla ayni verilir.
export const Monokl: React.FC<SapkaAyar & {bakis?: [number, number]; gozOlcegi?: number; renk?: string}> = ({bakis = [0, 0], gozOlcegi = 1, renk = '#E8C15A', ...ayar}) => {
	const D = ayar.cap;
	if (D <= 1) return null;
	const gx = D * 0.65 + bakis[0] * D * 0.14;
	const gy = D * 0.41 + bakis[1] * D * 0.1;
	const r = D * 0.104 * gozOlcegi * 1.55;
	const cizgi = Math.max(1.4, D * 0.02);
	return (
		<TopKabi {...ayar}>
			<svg width={D} height={D} viewBox={`0 0 ${D} ${D}`} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
				<path d={`M${gx + r * 0.7},${gy + r * 0.7} C${gx + r * 1.1},${gy + r * 2.2} ${gx - r * 0.2},${gy + r * 2.6} ${gx - r * 0.6},${gy + r * 3.4}`} fill="none" stroke={renk} strokeWidth={cizgi * 0.7} strokeDasharray={`${cizgi * 1.2} ${cizgi * 0.6}`} strokeLinecap="round" />
				<circle cx={gx} cy={gy} r={r} fill="rgba(200,235,255,0.22)" stroke="#2A1E05" strokeWidth={cizgi * 1.9} />
				<circle cx={gx} cy={gy} r={r} fill="none" stroke={renk} strokeWidth={cizgi} />
				<path d={`M${gx - r * 0.55},${gy - r * 0.35} A${r * 0.65},${r * 0.65} 0 0 1 ${gx - r * 0.1},${gy - r * 0.62}`} fill="none" stroke="#FFFFFF" strokeOpacity={0.8} strokeWidth={cizgi * 0.8} strokeLinecap="round" />
			</svg>
		</TopKabi>
	);
};

// 1914 Fransiz piyade kepisi (kepi), onden: kirmizi yumusak tepe, koyu mavi bant, siyah deri siper (savasin ilk aylarindaki
// "pantalon rouge" donemi; 1915'te mavi-gri uniformaya gecildi). Sembol tasimaz.
export const FransizKepi: React.FC<SapkaAyar & {tepe?: string; tepeAcik?: string; bant?: string; siper?: string}> = ({
	tepe = '#C81E2C',
	tepeAcik = '#FF6B72',
	bant = '#17306E',
	siper = '#0B0B0D',
	...ayar
}) => {
	const D = ayar.cap;
	if (D <= 1) return null;
	const p = (x: number, y: number) => `${(x * D).toFixed(1)},${(y * D).toFixed(1)}`;
	// kepi one egik durur: tepe arkaya dogru yukselir, on kenari alcak
	const tepeYolu = `M${p(0.2, 0.03)} C${p(0.19, -0.1)} ${p(0.22, -0.2)} ${p(0.3, -0.23)} C${p(0.45, -0.27)} ${p(0.62, -0.27)} ${p(0.74, -0.22)} C${p(0.8, -0.19)} ${p(0.81, -0.08)} ${p(0.8, 0.03)} Z`;
	const bantYolu = `M${p(0.18, 0.02)} C${p(0.38, 0.0)} ${p(0.62, 0.0)} ${p(0.82, 0.02)} L${p(0.84, 0.17)} C${p(0.62, 0.15)} ${p(0.38, 0.15)} ${p(0.16, 0.17)} Z`;
	const siperYolu = `M${p(0.2, 0.16)} C${p(0.38, 0.14)} ${p(0.62, 0.14)} ${p(0.8, 0.16)} C${p(0.78, 0.25)} ${p(0.62, 0.29)} ${p(0.5, 0.29)} C${p(0.38, 0.29)} ${p(0.22, 0.25)} ${p(0.2, 0.16)} Z`;
	const k = ayar.kimlik;
	const cizgi = Math.max(1.4, D * 0.018);
	return (
		<TopKabi {...ayar}>
			<svg width={D} height={D} viewBox={`0 0 ${D} ${D}`} style={{position: 'absolute', inset: 0, overflow: 'visible', filter: neonFiltre(D)}}>
				<defs>
					<linearGradient id={`${k}-t`} x1="0.2" y1="0" x2="0.8" y2="1">
						<stop offset={0} stopColor={tepeAcik} />
						<stop offset={0.5} stopColor={tepe} />
						<stop offset={1} stopColor="#6E0A12" />
					</linearGradient>
				</defs>
				{[tepeYolu, bantYolu, siperYolu].map((d, i) => (
					<path key={`n${i}`} d={d} fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={Math.max(3, D * 0.05)} strokeLinejoin="round" />
				))}
				<path d={tepeYolu} fill={`url(#${k}-t)`} stroke="#2A0508" strokeWidth={cizgi} strokeLinejoin="round" />
				<path d={bantYolu} fill={bant} stroke="#060B1C" strokeWidth={cizgi} strokeLinejoin="round" />
				<path d={siperYolu} fill={siper} stroke="#000000" strokeWidth={cizgi} strokeLinejoin="round" />
				<path d={`M${p(0.32, 0.215)} C${p(0.44, 0.235)} ${p(0.56, 0.235)} ${p(0.68, 0.215)}`} fill="none" stroke="#FFFFFF" strokeOpacity={0.45} strokeWidth={cizgi} strokeLinecap="round" />
				{/* tepedeki dikis ve ondeki kucuk dugme */}
				<path d={`M${p(0.5, -0.25)} L${p(0.5, 0.01)}`} stroke="#7A0C16" strokeWidth={cizgi * 0.7} strokeLinecap="round" />
				<circle cx={0.5 * D} cy={0.085 * D} r={0.03 * D} fill="#E8C15A" stroke="#5E3F0A" strokeWidth={D * 0.006} />
			</svg>
		</TopKabi>
	);
};

// Osmanli kavugu (sarik), onden: topun alnina oturan sisik beyaz sarik, sarikin tepesinden cikan kirmizi kulah, onde altin
// cerceveli mucevher ve ondan yukari kavislenen sorguc tuyu (16.-17. yuzyil saray kavuklarinin bilinen gorunusu; Osmanli
// Geri Donuyor Shorts'u, 2026-12-03). Renkler disaridan verilir; sorguc istege baglidir. Sembol tasimaz. `tuyDalga` tuyun
// ucunu iki yana saydirir (-1..1).
export const Kavuk: React.FC<
	SapkaAyar & {sarik?: string; sarikGolge?: string; kulah?: string; kulahAcik?: string; mucevher?: string; cerceve?: string; tuy?: string; tuyUc?: string; sorguc?: boolean; tuyDalga?: number}
> = ({sarik = '#FFFFFF', sarikGolge = '#C9CED8', kulah = '#C8102E', kulahAcik = '#FF5A6A', mucevher = '#1FA36A', cerceve = '#E8B73A', tuy = '#E6ECF5', tuyUc = '#1A1A1A', sorguc = true, tuyDalga = 0, ...ayar}) => {
	const D = ayar.cap;
	if (D <= 1) return null;
	const p = (x: number, y: number) => `${(x * D).toFixed(1)},${(y * D).toFixed(1)}`;
	const kulahYolu = `M${p(0.34, -0.25)} C${p(0.35, -0.47)} ${p(0.65, -0.47)} ${p(0.66, -0.25)} Z`;
	const sarikYolu = `M${p(0.04, 0.15)} C${p(-0.08, 0.01)} ${p(-0.02, -0.3)} ${p(0.5, -0.33)} C${p(1.02, -0.3)} ${p(1.08, 0.01)} ${p(0.96, 0.15)} C${p(0.7, 0.09)} ${p(0.3, 0.09)} ${p(0.04, 0.15)} Z`;
	// sarma kivrimlari: soldan saga ve yukari dogru egri kumas katlari
	const kivrimlar = [
		[0.06, 0.1, 0.38, -0.18, 0.72, -0.27],
		[0.1, 0.15, 0.48, -0.06, 0.92, -0.1],
		[0.2, 0.15, 0.58, 0.02, 0.98, 0.05],
		[0.02, -0.02, 0.22, -0.24, 0.5, -0.31],
	];
	const ux = 0.6 + 0.06 * tuyDalga;
	const tuyYolu = `M${p(0.49, -0.04)} C${p(0.45, -0.24)} ${p(0.5, -0.44)} ${p(ux, -0.64)} C${p(ux + 0.05, -0.5)} ${p(0.56, -0.26)} ${p(0.52, -0.04)} Z`;
	const tuyOmurga = `M${p(0.505, -0.04)} C${p(0.475, -0.24)} ${p(0.52, -0.44)} ${p(ux + 0.01, -0.62)}`;
	const k = ayar.kimlik;
	const cizgi = Math.max(1.4, D * 0.018);
	return (
		<TopKabi {...ayar}>
			<svg width={D} height={D} viewBox={`0 0 ${D} ${D}`} style={{position: 'absolute', inset: 0, overflow: 'visible', filter: neonFiltre(D)}}>
				<defs>
					<linearGradient id={`${k}-k`} x1="0.2" y1="0" x2="0.8" y2="1">
						<stop offset={0} stopColor={kulahAcik} />
						<stop offset={1} stopColor={kulah} />
					</linearGradient>
					<radialGradient id={`${k}-s`} cx="0.38" cy="0.3" r="0.75">
						<stop offset={0} stopColor={sarik} />
						<stop offset={0.65} stopColor={sarik} />
						<stop offset={1} stopColor={sarikGolge} />
					</radialGradient>
					<linearGradient id={`${k}-t`} x1="0" y1="1" x2="0" y2="0">
						<stop offset={0} stopColor={tuy} />
						<stop offset={0.45} stopColor={tuy} />
						<stop offset={0.62} stopColor={tuyUc} />
						<stop offset={1} stopColor={tuyUc} />
					</linearGradient>
				</defs>
				{[kulahYolu, sarikYolu].map((d, i) => (
					<path key={`n${i}`} d={d} fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={Math.max(3, D * 0.05)} strokeLinejoin="round" />
				))}
				<path d={kulahYolu} fill={`url(#${k}-k)`} stroke="#3A0508" strokeWidth={cizgi} strokeLinejoin="round" />
				<path d={sarikYolu} fill={`url(#${k}-s)`} stroke="#2B2F38" strokeWidth={cizgi} strokeLinejoin="round" />
				{kivrimlar.map(([a, b, c, d, e, f], i) => (
					<path key={`v${i}`} d={`M${p(a, b)} Q${p(c, d)} ${p(e, f)}`} fill="none" stroke={sarikGolge} strokeWidth={cizgi * 1.2} strokeLinecap="round" opacity={0.9} />
				))}
				{/* sarikin ustundeki parlama */}
				<path d={`M${p(0.18, -0.12)} Q${p(0.3, -0.27)} ${p(0.5, -0.29)}`} fill="none" stroke="#FFFFFF" strokeWidth={cizgi * 1.6} strokeLinecap="round" opacity={0.9} />
				{sorguc ? (
					<>
						<path d={tuyYolu} fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={Math.max(3, D * 0.04)} strokeLinejoin="round" />
						<path d={tuyYolu} fill={`url(#${k}-t)`} stroke="#2B2F38" strokeWidth={cizgi * 0.8} strokeLinejoin="round" />
						<path d={tuyOmurga} fill="none" stroke="#8A93A3" strokeWidth={cizgi * 0.6} strokeLinecap="round" opacity={0.8} />
						<ellipse cx={0.5 * D} cy={0.03 * D} rx={0.085 * D} ry={0.1 * D} fill={cerceve} stroke="#5E3F0A" strokeWidth={cizgi} />
						<ellipse cx={0.5 * D} cy={0.03 * D} rx={0.05 * D} ry={0.062 * D} fill={mucevher} stroke="#0B3A24" strokeWidth={cizgi * 0.6} />
						<circle cx={0.485 * D} cy={0.012 * D} r={0.016 * D} fill="#FFFFFF" opacity={0.85} />
					</>
				) : null}
			</svg>
		</TopKabi>
	);
};
