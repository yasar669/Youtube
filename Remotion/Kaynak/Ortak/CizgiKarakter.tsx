// Vektor cizgi karakter (ortak altyapi, Kural 9). Yuz noktalari YuzIzle ciktisindan, diger sekiller kisiye ozel
// tasarim dosyasindan gelir; tum koordinatlar kaynak fotografin pikselindedir. Renkler, kontur kalinligi ve
// karikatur abartmasi disaridan verilir. Sekiller vektor oldugu icin karakter ileride canlandirilabilir.
import React from 'react';
import {Img} from 'remotion';
import {Nokta, ortala, yumusakYol} from './Egri';

export type KarakterRenkleri = {
	kontur: string;
	ten: string;
	tenGolge: string;
	dudak: string;
	sac: string;
	sacOrta: string;
	sacParlak: string;
	sacCizgi: string;
	kas: string;
	sakal: string;
	iris: string;
	gozBebegi: string;
	gozBeyaz: string;
	kazak: string;
	kazakGolge: string;
	kazakAcik: string;
	kulaklik: string;
	kulaklikAcik: string;
	fermuar: string;
};

export type YuzNoktalari = {
	yuzHatti: Nokta[];
	solGoz: Nokta[];
	sagGoz: Nokta[];
	solKas: Nokta[];
	sagKas: Nokta[];
	disDudak: Nokta[];
	solGozBebegi: Nokta[];
	sagGozBebegi: Nokta[];
	icDudak?: Nokta[];
	burun?: Nokta[];
	burunSirti?: Nokta[];
};

export type KarakterTasarimi = {
	yuz: {x: number; y: number; w: number; h: number};
	noktalar: YuzNoktalari;
	alin: Nokta[]; // yuz hattinin sol sakagindan saga, sacin altinda kalan alin hatti
	sac: Nokta[];
	sacCizgileri: Nokta[][];
	sacTutamlari: Nokta[][]; // orta tonlu tutam alanlari (dalga)
	sacParlak: Nokta[][]; // sacin acik tonlu parlama alanlari
	kulaklar: {dis: Nokta[]; ic: Nokta[]}[];
	boyun: Nokta[];
	boyunGolge: Nokta[];
	govde: Nokta[];
	govdeCizgileri: Nokta[][];
	yakaArka?: Nokta[]; // boynun arkasinda gorunen yaka bandi
	yakaSol: Nokta[];
	yakaSag: Nokta[];
	fermuar: {ust: Nokta; alt: Nokta; cekme: {x: number; y: number; w: number; h: number}};
	yuzGolge: Nokta[];
	yanakGolgeleri: Nokta[][];
	sakal: Nokta[];
	sakalYogun: Nokta[];
	biyik: Nokta[];
	burunSirti: Nokta[];
	burunCizgileri: Nokta[][];
	agizCizgisi: Nokta[];
	agizKoseleri: Nokta[][];
	altDudakGolge: Nokta[];
	kulaklik?: {x: number; y: number; w: number; h: number; bant: Nokta[]};
	kafaMerkezi: Nokta;
};

export type CizgiKarakterProps = {
	tasarim: KarakterTasarimi;
	renkler: KarakterRenkleri;
	kontur: number; // kaynak fotograf pikselinde
	gozBuyutme: number;
	gozAciklik: number;
	kafaBuyutme: number;
	kafaDondurme?: number; // derece; fotograftaki bas egikligini duzeltmek icin
	kasKalinlik: number;
	sakalOpaklik: number;
	kulaklikGoster: boolean;
	genislik: number;
	yukseklik: number;
	yuzGenislikOrani: number;
	merkezX: number;
	merkezY: number;
	referans?: string; // hizalama kontrolu icin kaynak fotograf
	referansGenislik?: number;
	referansYukseklik?: number;
	referansOpaklik?: number;
	karakterOpaklik?: number;
	izgara?: boolean; // kaynak koordinat izgarasi (tasarim kontrolu)
};

const dikeyOlcek = (n: Nokta[], kat: number): Nokta[] => {
	const [, my] = ortala(n);
	return n.map(([x, y]) => [x, my + (y - my) * kat]);
};

// Kasin dis ucunu sivriltir (keskin ifade); ic uc kalin kalir. Kas noktalari: 0 ust dis ... 5 alt dis
const sivriKas = (n: Nokta[], kat: number): Nokta[] => {
	const k = dikeyOlcek(n, kat);
	const m: Nokta = [(k[0][0] + k[5][0]) / 2, (k[0][1] + k[5][1]) / 2];
	const yaklas = (q: Nokta): Nokta => [q[0] + (m[0] - q[0]) * 0.75, q[1] + (m[1] - q[1]) * 0.75];
	return [yaklas(k[0]), k[1], k[2], k[3], k[4], yaklas(k[5])];
};

// Iki goz merkezini birlestiren hattin yataya gore acisi (derece); bas egikligini duzeltmede kullanilir
export const gozHattiAcisi = (n: YuzNoktalari) => {
	const [sx, sy] = ortala(n.solGoz);
	const [gx, gy] = ortala(n.sagGoz);
	return (Math.atan2(gy - sy, gx - sx) * 180) / Math.PI;
};

const Goz: React.FC<{
	id: string; goz: Nokta[]; bebek: Nokta; buyutme: number; aciklik: number; r: KarakterRenkleri; k: number;
}> = ({id, goz, bebek, buyutme, aciklik, r, k}) => {
	const [mx, my] = ortala(goz);
	const donustur = ([x, y]: Nokta): Nokta => [mx + (x - mx) * buyutme, my + (y - my) * buyutme * aciklik];
	const g = goz.map(donustur);
	const b = donustur(bebek);
	const ys = g.map((q) => q[1]);
	const yukseklik = Math.max(...ys) - Math.min(...ys);
	const irisR = yukseklik * 0.58;
	// Goz bebegi yatayda fotograftaki bakis yonunde, dikeyde ortada: karsiya bakan net bakis
	const iy = my + yukseklik * 0.04;
	const kivrim: Nokta[] = [
		[(g[0][0] + g[1][0]) / 2, (g[0][1] + g[1][1]) / 2 - yukseklik * 0.28],
		[g[1][0], g[1][1] - yukseklik * 0.42],
		[g[2][0], g[2][1] - yukseklik * 0.42],
		[(g[2][0] + g[3][0]) / 2, (g[2][1] + g[3][1]) / 2 - yukseklik * 0.28],
	];
	// Goz noktalari: 0 dis kose, 1-2 ust, 3 ic kose, 4-5 alt
	const ust = yumusakYol([g[0], g[1], g[2], g[3]], false);
	const alt = yumusakYol([g[3], g[4], g[5], g[0]], false);
	const disKose = g[0];
	const yon = disKose[0] < g[3][0] ? -1 : 1;
	return (
		<g>
			<clipPath id={id}>
				<path d={yumusakYol(g, true)} />
			</clipPath>
			<path d={yumusakYol(g, true)} fill={r.gozBeyaz} />
			<g clipPath={`url(#${id})`}>
				<circle cx={b[0]} cy={iy} r={irisR} fill={r.iris} stroke={r.kontur} strokeWidth={k * 0.45} />
				<circle cx={b[0]} cy={iy} r={irisR * 0.45} fill={r.gozBebegi} />
				<circle cx={b[0] - irisR * 0.32} cy={iy - irisR * 0.32} r={irisR * 0.22} fill={r.gozBeyaz} />
			</g>
			<path d={yumusakYol(kivrim, false)} fill="none" stroke={r.kontur} strokeWidth={k * 0.45} strokeLinecap="round" opacity={0.55} />
			<path d={alt} fill="none" stroke={r.kontur} strokeWidth={k * 0.5} strokeLinecap="round" opacity={0.7} />
			<path d={ust} fill="none" stroke={r.kontur} strokeWidth={k * 1.15} strokeLinecap="round" />
			<path
				d={`M${disKose[0]},${disKose[1]} Q${disKose[0] + yon * k * 0.7},${disKose[1] - k * 0.3} ${disKose[0] + yon * k * 1.1},${disKose[1] - k * 0.9}`}
				fill="none" stroke={r.kontur} strokeWidth={k * 0.8} strokeLinecap="round"
			/>
		</g>
	);
};

export const CizgiKarakter: React.FC<CizgiKarakterProps> = ({
	tasarim: t, renkler: r, kontur: k, gozBuyutme, gozAciklik, kafaBuyutme, kafaDondurme = 0, kasKalinlik,
	sakalOpaklik, kulaklikGoster, genislik, yukseklik, yuzGenislikOrani, merkezX, merkezY,
	referans, referansGenislik, referansYukseklik, referansOpaklik = 0, karakterOpaklik = 1, izgara = false,
}) => {
	const s = (genislik * yuzGenislikOrani) / t.yuz.w;
	const tx = genislik * merkezX - (t.yuz.x + t.yuz.w / 2) * s;
	const ty = yukseklik * merkezY - (t.yuz.y + t.yuz.h / 2) * s;
	const n = t.noktalar;
	const yuzSekli = yumusakYol([...n.yuzHatti, ...t.alin], true);
	const [kx, ky] = t.kafaMerkezi;
	const cizgi = {fill: 'none', stroke: r.kontur, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
	const dolgu = (renk: string) => ({fill: renk, stroke: r.kontur, strokeWidth: k, strokeLinejoin: 'round' as const});

	return (
		<svg width={genislik} height={yukseklik} style={{position: 'absolute', inset: 0}}>
			<g transform={`translate(${tx},${ty}) scale(${s})`}>
				{referans && referansOpaklik > 0 ? (
					<foreignObject x={0} y={0} width={referansGenislik} height={referansYukseklik} opacity={referansOpaklik}>
						<Img src={referans} style={{width: referansGenislik, height: referansYukseklik}} />
					</foreignObject>
				) : null}
				<g opacity={karakterOpaklik}>
					<clipPath id="KarakterYuz">
						<path d={yuzSekli} />
					</clipPath>
					<clipPath id="KarakterBoyun">
						<path d={yumusakYol(t.boyun, true)} />
					</clipPath>
					<clipPath id="KarakterGovde">
						<path d={yumusakYol(t.govde, true)} />
					</clipPath>

					{/* Govde ve kazak */}
					<path d={yumusakYol(t.govde, true)} {...dolgu(r.kazak)} />
					<g clipPath="url(#KarakterGovde)">
						{t.govdeCizgileri.map((c, i) => (
							<path key={i} d={yumusakYol(c, false)} {...cizgi} stroke={r.kazakGolge} strokeWidth={k * 0.7} />
						))}
					</g>
					{t.yakaArka ? <path d={yumusakYol(t.yakaArka, true)} {...dolgu(r.kazakGolge)} /> : null}
					<path d={yumusakYol(t.boyun, true)} {...dolgu(r.ten)} />
					<g clipPath="url(#KarakterBoyun)">
						<path d={yumusakYol(t.boyunGolge, true)} fill={r.tenGolge} />
					</g>
					<path d={yumusakYol(t.yakaSol, true)} {...dolgu(r.kazakAcik)} />
					<path d={yumusakYol(t.yakaSag, true)} {...dolgu(r.kazakAcik)} />
					<path d={`M${t.fermuar.ust[0]},${t.fermuar.ust[1]} L${t.fermuar.alt[0]},${t.fermuar.alt[1]}`} {...cizgi} strokeWidth={k * 1.6} />
					<path d={`M${t.fermuar.ust[0]},${t.fermuar.ust[1]} L${t.fermuar.alt[0]},${t.fermuar.alt[1]}`} {...cizgi} stroke={r.fermuar} strokeWidth={k * 0.6} />
					<rect x={t.fermuar.cekme.x} y={t.fermuar.cekme.y} width={t.fermuar.cekme.w} height={t.fermuar.cekme.h} rx={k * 0.5} {...dolgu(r.fermuar)} strokeWidth={k * 0.7} />

					{/* Kafa (hafif buyutulmus) */}
					<g transform={`translate(${kx},${ky}) rotate(${kafaDondurme}) scale(${kafaBuyutme}) translate(${-kx},${-ky})`}>
						{t.kulaklar.map((q, i) => (
							<g key={i}>
								<path d={yumusakYol(q.dis, true)} {...dolgu(r.ten)} />
								<path d={yumusakYol(q.ic, false)} {...cizgi} strokeWidth={k * 0.6} />
							</g>
						))}
						<path d={yuzSekli} {...dolgu(r.ten)} />
						<g clipPath="url(#KarakterYuz)">
							<path d={yumusakYol(t.yuzGolge, true)} fill={r.tenGolge} />
							{t.yanakGolgeleri.map((q, i) => <path key={i} d={yumusakYol(q, true)} fill={r.tenGolge} opacity={0.55} />)}
							<path d={yumusakYol(t.sakal, true)} fill={r.sakal} opacity={sakalOpaklik} />
							<path d={yumusakYol(t.sakalYogun, true)} fill={r.sakal} opacity={sakalOpaklik * 0.7} />
							<path d={yumusakYol(t.biyik, true)} fill={r.sakal} opacity={sakalOpaklik * 1.1} />
						</g>
						<path d={yumusakYol(n.disDudak, true)} fill={r.dudak} />
						<path d={yumusakYol(t.altDudakGolge, false)} {...cizgi} strokeWidth={k * 0.55} opacity={0.45} />
						<path d={yumusakYol(t.agizCizgisi, false)} {...cizgi} strokeWidth={k * 0.95} />
						{t.agizKoseleri.map((c, i) => <path key={i} d={yumusakYol(c, false)} {...cizgi} strokeWidth={k * 0.6} />)}
						<path d={yumusakYol(t.burunSirti, false)} {...cizgi} strokeWidth={k * 0.5} opacity={0.45} />
						{t.burunCizgileri.map((c, i) => <path key={i} d={yumusakYol(c, false)} {...cizgi} strokeWidth={k * 0.75} />)}
						<Goz id="KarakterGozSol" goz={n.solGoz} bebek={n.solGozBebegi[0]} buyutme={gozBuyutme} aciklik={gozAciklik} r={r} k={k} />
						<Goz id="KarakterGozSag" goz={n.sagGoz} bebek={n.sagGozBebegi[0]} buyutme={gozBuyutme} aciklik={gozAciklik} r={r} k={k} />
						<path d={yumusakYol(sivriKas(n.solKas, kasKalinlik), true)} fill={r.kas} stroke={r.kas} strokeWidth={k * 0.4} strokeLinejoin="round" />
						<path d={yumusakYol(sivriKas(n.sagKas, kasKalinlik), true)} fill={r.kas} stroke={r.kas} strokeWidth={k * 0.4} strokeLinejoin="round" />
						<path d={yumusakYol(t.sac, true)} {...dolgu(r.sac)} />
						<clipPath id="KarakterSac">
							<path d={yumusakYol(t.sac, true)} />
						</clipPath>
						<g clipPath="url(#KarakterSac)">
							{t.sacTutamlari.map((q, i) => <path key={i} d={yumusakYol(q, true)} fill={r.sacOrta} />)}
							{t.sacParlak.map((q, i) => <path key={i} d={yumusakYol(q, true)} fill={r.sacParlak} />)}
						</g>
						{t.sacCizgileri.map((c, i) => <path key={i} d={yumusakYol(c, false)} {...cizgi} stroke={r.sacCizgi} strokeWidth={k * 0.7} />)}
						{t.kulaklik && kulaklikGoster ? (
							<g>
								<path d={yumusakYol(t.kulaklik.bant, false)} {...cizgi} strokeWidth={k * 2.6} />
								<path d={yumusakYol(t.kulaklik.bant, false)} {...cizgi} stroke={r.kulaklik} strokeWidth={k * 1.2} />
								<rect x={t.kulaklik.x} y={t.kulaklik.y} width={t.kulaklik.w} height={t.kulaklik.h} rx={t.kulaklik.w * 0.45} {...dolgu(r.kulaklik)} />
								<rect
									x={t.kulaklik.x + t.kulaklik.w * 0.2} y={t.kulaklik.y + t.kulaklik.h * 0.1}
									width={t.kulaklik.w * 0.32} height={t.kulaklik.h * 0.8} rx={t.kulaklik.w * 0.16} fill={r.kulaklikAcik}
								/>
							</g>
						) : null}
					</g>
				</g>
				{izgara
					? Array.from({length: 21}, (_, i) => (
							<g key={i} opacity={0.5}>
								<line x1={i * 100} x2={i * 100} y1={0} y2={2000} stroke="#fff" strokeWidth={2} />
								<line y1={i * 100} y2={i * 100} x1={0} x2={2000} stroke="#fff" strokeWidth={2} />
								<text x={i * 100 + 4} y={i * 100 - 6} fill="#fff" fontSize={26} fontFamily="Helvetica">{i * 100}</text>
							</g>
						))
					: null}
			</g>
		</svg>
	);
};
