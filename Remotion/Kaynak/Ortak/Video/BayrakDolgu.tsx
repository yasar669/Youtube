// Ortak bayrak dolgulu bolge (Kural 9): Araclar/TarihiSinirlar.py ciktisindaki bir bolgeyi bir bayrak tanimiyla (Bayraklar.ts) doldurur.
// Dolgu HTML katmanlarindan olusur ve CSS clip-path: path() ile bolgeye kirpilir; resimler Remotion <Img> ile yuklenir
// (SVG <image> yuklemesi render sirasinda beklenmedigi icin kullanilmaz). Golge, ic golge, kenar, isik bandi ve
// radyal acilma disaridan ayarlanir.
import React from 'react';
import {AbsoluteFill, Img, staticFile, useVideoConfig} from 'remotion';
import {BayrakTanimi} from './Bayraklar';

export type SinirBolgesi = {
	id: string;
	p: number[][][][]; // poligonlar -> halkalar (ilki dis) -> noktalar [x, y] (Web Mercator dunya birimi)
	kutu: [number, number, number, number];
	anaKutu: [number, number, number, number];
	merkez: [number, number]; // en buyuk parcanin en genis ic noktasi
	yaricap: number; // o noktadan sinira uzaklik (dunya birimi)
};
export type SinirKarti = {id: string; kutu: [number, number, number, number]; bolgeler: SinirBolgesi[]};

type Donustur = (x: number, y: number) => [number, number];

export const bolgeYolu = (b: SinirBolgesi, donustur: Donustur) =>
	b.p
		.flatMap((poligon) => poligon)
		.map((halka) => 'M' + halka.map((q) => donustur(q[0], q[1]).map((v) => v.toFixed(1)).join(',')).join('L') + 'Z')
		.join('');

export type BayrakDolguGorunumu = {
	kenarRenk?: string;
	kenarKalinlik?: number;
	kenarOpaklik?: number;
	golge?: {renk: string; bulaniklik: number; kayma: number} | null;
	icGolge?: number; // 0-1
	isikGucu?: number; // 0-1
	// neon kenar: keskin kenarin altinda bulanik isik halesi (kapak dili: bayrak dolgu + neon beyaz kontur)
	kenarParlama?: {renk: string; kalinlik: number; bulaniklik: number; opaklik: number} | null;
};

// kumas: bayragin uzerinde dalgalanan isik/golge bantlari (dalgaBoyu dunya birimi; faz zamanla artirilirsa bantlar kayar)
export type KumasDalgasi = {guc: number; faz: number; dalgaBoyu: number; aci?: number};

export const BayrakDolgu: React.FC<{
	bolge: SinirBolgesi;
	bayrak: BayrakTanimi;
	donustur: Donustur;
	olcek: number; // kamera olcegi (piksel / dunya birimi)
	acilma?: number; // 0-1 radyal acilma (merkezden)
	acilmaMerkezi?: [number, number]; // istege bagli acilma merkezi (dunya birimi); verilmezse bolgenin en genis ic noktasi
	opaklik?: number;
	isik?: number; // 0-1 isik bandinin bolge uzerindeki konumu; verilmezse cizilmez
	amblemOlcegi?: number; // amblem nabzi icin carpan
	solma?: {bas: number; bitis: number}; // belirsiz sinirlar icin dogu yonunde solma (bolge kutusu genisligine oran, 0-1)
	gorunum?: BayrakDolguGorunumu;
	// Istege bagli yerlesim cercevesi (dunya birimi kutu): seritler ve resim/doku bolge kutusuna degil bu cerceveye gore
	// yerlesir; ayni devletin degisen sinirlarinda (ve ucan parcalarda) desen sabit kalir. Cerceve disinda kalan bolge
	// parcalari kenar seritlerin uzantisi ya da dosenen doku ile kaplanir.
	cerceve?: [number, number, number, number];
	kumas?: KumasDalgasi;
	beyazlama?: number; // 0-1 dolgunun uzerine beyaz parlama (belirme ani)
}> = ({bolge, bayrak, donustur, olcek, acilma = 1, acilmaMerkezi, opaklik = 1, isik, amblemOlcegi = 1, solma, gorunum = {}, cerceve, kumas, beyazlama = 0}) => {
	const {
		kenarRenk = '#F2EAD6',
		kenarKalinlik = 2.5,
		kenarOpaklik = 0.9,
		golge = {renk: 'rgba(0,0,0,0.55)', bulaniklik: 16, kayma: 10},
		icGolge = 0.18,
		isikGucu = 0.22,
		kenarParlama = null,
	} = gorunum;
	const {width: ekranG, height: ekranY} = useVideoConfig();
	if (opaklik <= 0 || acilma <= 0) return null;

	const d = bolgeYolu(bolge, donustur);
	const [x0, y0] = donustur(bolge.kutu[0], bolge.kutu[1]);
	const [x1, y1] = donustur(bolge.kutu[2], bolge.kutu[3]);
	const [mx, my] = donustur(bolge.merkez[0], bolge.merkez[1]);
	const r = bolge.yaricap * olcek;
	const pay = 6;
	const sol = x0 - pay;
	const ust = y0 - pay;
	const gen = x1 - x0 + 2 * pay;
	const yuk = y1 - y0 + 2 * pay;
	const [ax, ay] = acilmaMerkezi ? donustur(acilmaMerkezi[0], acilmaMerkezi[1]) : [mx, my];
	const kosegen = Math.hypot(Math.max(ax - x0, x1 - ax), Math.max(ay - y0, y1 - ay)) + pay;
	// Acilma dairesi ekran disina tasan kismiyla sinirlanir (gorunum degismez): yakin plandan uzaklasan kamerada yaricap ve merkez
	// on binlerce piksele cikinca Chrome clip-path circle'i (SkRRect::setOval) cizerken sekmeyi cokertiyor (2026-11-30, Roma
	// Geri Donuyor, 2.8 sn). Ekrani tamamen kaplayan daire ekran koselerine olan en buyuk uzakliga indirilir; ekrana hic
	// degmeyen daire (dolgu gorunmez) cizilmez.
	const ekranaUzak = Math.max(Math.hypot(ax, ay), Math.hypot(ax - ekranG, ay), Math.hypot(ax, ay - ekranY), Math.hypot(ax - ekranG, ay - ekranY));
	const ekranaYakin = Math.hypot(Math.max(0, -ax, ax - ekranG), Math.max(0, -ay, ay - ekranY));
	const daireR = Math.min(kosegen * acilma, ekranaUzak + 4);
	if (acilma < 1 && daireR <= ekranaYakin) return null;
	const daire = acilma >= 1 ? undefined : `circle(${daireR.toFixed(1)}px at ${ax.toFixed(1)}px ${ay.toFixed(1)}px)`;
	const z = bayrak.zemin;

	// Yerlesim cercevesi (ekran pikseli): verilmezse bolge kutusu
	const [cx0, cy0] = cerceve ? donustur(cerceve[0], cerceve[1]) : [sol, ust];
	const [cx1, cy1] = cerceve ? donustur(cerceve[2], cerceve[3]) : [sol + gen, ust + yuk];

	let zemin: React.ReactNode = null;
	if (z.tur === 'duz') {
		zemin = <div style={{position: 'absolute', left: sol, top: ust, width: gen, height: yuk, background: z.renk}} />;
	} else if (z.tur === 'yatay' || z.tur === 'dikey') {
		const n = z.renkler.length;
		zemin = z.renkler.map((renk, i) => {
			// serit sinirlari cerceveden; ilk ve son serit bolgenin tamamini kaplayacak kadar uzar
			if (z.tur === 'yatay') {
				const a = i === 0 ? Math.min(ust, cy0) : cy0 + ((cy1 - cy0) * i) / n;
				const b = i === n - 1 ? Math.max(ust + yuk, cy1) : cy0 + ((cy1 - cy0) * (i + 1)) / n;
				return <div key={i} style={{position: 'absolute', background: renk, left: sol, width: gen, top: a, height: b - a + 1}} />;
			}
			const a = i === 0 ? Math.min(sol, cx0) : cx0 + ((cx1 - cx0) * i) / n;
			const b = i === n - 1 ? Math.max(sol + gen, cx1) : cx0 + ((cx1 - cx0) * (i + 1)) / n;
			return <div key={i} style={{position: 'absolute', background: renk, top: ust, height: yuk, left: a, width: b - a + 1}} />;
		});
	} else if (cerceve) {
		// Cerceveye gore resim: cerceveyi kaplar; doku ise bolge kutusunu kaplayacak kadar dosenir
		const cg = cx1 - cx0;
		const cy = cy1 - cy0;
		const genislik = z.doku ? cg * (z.dokuGenislik ?? 1) : Math.max(cg, cy * z.oran) * 1.02;
		const yukseklik = genislik / z.oran;
		const ox = (cx0 + cx1) / 2 - genislik / 2;
		const oy = (cy0 + cy1) / 2 - yukseklik / 2;
		const parcalar: React.ReactNode[] = [];
		if (z.doku) {
			const i0 = Math.floor((sol - ox) / genislik);
			const i1 = Math.ceil((sol + gen - ox) / genislik);
			const j0 = Math.floor((ust - oy) / yukseklik);
			const j1 = Math.ceil((ust + yuk - oy) / yukseklik);
			for (let i = i0; i < i1; i++)
				for (let j = j0; j < j1; j++)
					parcalar.push(
						<Img
							key={`${i}-${j}`}
							src={staticFile(z.dosya)}
							style={{position: 'absolute', left: ox + i * genislik, top: oy + j * yukseklik, width: genislik + 0.5, height: yukseklik + 0.5, maxWidth: 'none'}}
						/>,
					);
		} else {
			parcalar.push(<Img key="r" src={staticFile(z.dosya)} style={{position: 'absolute', left: ox, top: oy, width: genislik, height: yukseklik, maxWidth: 'none'}} />);
		}
		zemin = (
			<>
				{z.renk ? <div style={{position: 'absolute', left: sol, top: ust, width: gen, height: yuk, background: z.renk}} /> : null}
				{parcalar}
			</>
		);
	} else if (z.yerlesim === 'sigdir') {
		// Ana parcaya sigan butun bayrak; disinda kalan alan zemin rengiyle dolar
		const [ax0, ay0] = donustur(bolge.anaKutu[0], bolge.anaKutu[1]);
		const [ax1, ay1] = donustur(bolge.anaKutu[2], bolge.anaKutu[3]);
		const genislik = Math.min(ax1 - ax0, (ay1 - ay0) * z.oran) * (z.sigdirOlcek ?? 0.96);
		const yukseklik = genislik / z.oran;
		zemin = (
			<>
				<div style={{position: 'absolute', left: sol, top: ust, width: gen, height: yuk, background: z.renk ?? '#888888'}} />
				<Img
					src={staticFile(z.dosya)}
					style={{
						position: 'absolute',
						left: (z.sigdirMerkez === 'merkez' ? mx : (ax0 + ax1) / 2) - genislik / 2,
						top: (z.sigdirMerkez === 'merkez' ? my : (ay0 + ay1) / 2) - yukseklik / 2,
						width: genislik,
						height: yukseklik,
						maxWidth: 'none',
					}}
				/>
			</>
		);
	} else {
		// Orantili resim: odak noktasi bolgenin merkezine oturur, bolge kutusu her yonden kaplanir
		const [fx, fy] = z.odak;
		const genislik =
			Math.max((mx - sol) / fx, (sol + gen - mx) / (1 - fx), ((my - ust) * z.oran) / fy, ((ust + yuk - my) * z.oran) / (1 - fy)) * 1.02;
		const yukseklik = genislik / z.oran;
		zemin = (
			<>
				{z.renk ? <div style={{position: 'absolute', left: sol, top: ust, width: gen, height: yuk, background: z.renk}} /> : null}
				<Img
					src={staticFile(z.dosya)}
					style={{position: 'absolute', left: mx - fx * genislik, top: my - fy * yukseklik, width: genislik, height: yukseklik, maxWidth: 'none'}}
				/>
			</>
		);
	}

	let amblem: React.ReactNode = null;
	if (bayrak.amblem) {
		const a = bayrak.amblem;
		const h = Math.min(a.enCok ?? 9999, Math.max(a.enAz ?? 0, r * 2 * a.boyut)) * amblemOlcegi;
		const w = h * a.oran;
		amblem = <Img src={staticFile(a.dosya)} style={{position: 'absolute', left: mx - w / 2, top: my - h / 2, width: w, height: h, maxWidth: 'none'}} />;
	}

	const bant = isik === undefined ? null : (
		<div
			style={{
				position: 'absolute',
				top: ust,
				height: yuk,
				left: sol + gen * (isik * 1.7 - 0.6),
				width: gen * 0.55,
				// yatay gradyan kenarlarda tam saydam biter; egim skew ile verilir (acili gradyan kenarda cizgi birakir)
				background: `linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,${isikGucu}) 50%, rgba(255,255,255,0) 100%)`,
				transform: 'skewX(-14deg)',
				mixBlendMode: 'screen',
			}}
		/>
	);

	let kumasKatmani: React.ReactNode = null;
	if (kumas && kumas.guc > 0) {
		const aci = kumas.aci ?? 112;
		const dalga = Math.max(8, kumas.dalgaBoyu * olcek);
		const uzunluk = Math.hypot(gen, yuk);
		const n = Math.min(400, Math.ceil(uzunluk / dalga) * 6);
		const duraklar: string[] = [];
		for (let i = 0; i <= n; i++) {
			const u = i / n;
			const v = Math.sin(2 * Math.PI * ((u * uzunluk) / dalga + kumas.faz)) * 0.75 + Math.sin(2 * Math.PI * ((u * uzunluk) / (dalga * 2.3) - kumas.faz * 0.6)) * 0.25;
			const a = (Math.abs(v) * kumas.guc).toFixed(3);
			duraklar.push(`${v >= 0 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`} ${(u * 100).toFixed(2)}%`);
		}
		kumasKatmani = <div style={{position: 'absolute', left: sol, top: ust, width: gen, height: yuk, background: `linear-gradient(${aci}deg, ${duraklar.join(', ')})`}} />;
	}

	const maske = solma
		? `linear-gradient(90deg, #000 ${(x0 + (x1 - x0) * solma.bas).toFixed(1)}px, rgba(0,0,0,0) ${(x0 + (x1 - x0) * solma.bitis).toFixed(1)}px)`
		: undefined;

	return (
		<AbsoluteFill style={{opacity: opaklik, maskImage: maske, WebkitMaskImage: maske}}>
			{golge ? (
				<AbsoluteFill style={{clipPath: daire}}>
					<svg width="100%" height="100%" style={{position: 'absolute', inset: 0, overflow: 'visible', filter: `blur(${golge.bulaniklik}px)`}}>
						<path d={d} fill={golge.renk} fillRule="evenodd" transform={`translate(0 ${golge.kayma})`} />
					</svg>
				</AbsoluteFill>
			) : null}
			<AbsoluteFill style={{clipPath: daire}}>
				<AbsoluteFill style={{clipPath: `path(evenodd, '${d}')`}}>
					{zemin}
					{kumasKatmani}
					{amblem}
					{bant}
					{beyazlama > 0 ? <div style={{position: 'absolute', left: sol, top: ust, width: gen, height: yuk, background: '#FFFFFF', opacity: beyazlama}} /> : null}
					{icGolge > 0 ? (
						<svg width="100%" height="100%" style={{position: 'absolute', inset: 0}}>
							<path d={d} fill="none" stroke={`rgba(0,0,0,${icGolge * 0.55})`} strokeWidth={26} strokeLinejoin="round" />
							<path d={d} fill="none" stroke={`rgba(0,0,0,${icGolge})`} strokeWidth={10} strokeLinejoin="round" />
						</svg>
					) : null}
				</AbsoluteFill>
				{kenarParlama && kenarParlama.opaklik > 0 ? (
					<svg width="100%" height="100%" style={{position: 'absolute', inset: 0, overflow: 'visible', filter: `blur(${kenarParlama.bulaniklik}px)`}}>
						<path d={d} fill="none" stroke={kenarParlama.renk} strokeOpacity={kenarParlama.opaklik} strokeWidth={kenarParlama.kalinlik} strokeLinejoin="round" />
					</svg>
				) : null}
				{kenarKalinlik > 0 ? (
					<svg width="100%" height="100%" style={{position: 'absolute', inset: 0}}>
						<path d={d} fill="none" stroke={kenarRenk} strokeOpacity={kenarOpaklik} strokeWidth={kenarKalinlik} strokeLinejoin="round" />
					</svg>
				) : null}
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
