// Kanal karakterinin sac modeli: yana yatik, dalgali; ayrim solda, sac saga dogru akar, tepede kalkik tutam.
// Koordinatlar Foto03 (Public/Kanal/Portre03.png) uzayindadir; karakter hangi fotograftan cizilirse cizilsin
// Egri.tasiyici ile o yuze goz merkezlerinden hizalanarak tasinir.
import {InceltmeAyari, Nokta, ortala, yatayIncelt} from '../Ortak/Egri';
import Izleme03 from '../../Public/Kanal/Portre03Izleme.json';

// Sac, Foto03 yuzunun inceltilmis haline gore tasarlandi; goz merkezleri ve alin da ayni inceltmeyle hesaplanir
const INCELTME_03: InceltmeAyari = {merkezX: 660, ustY: 880, ustKat: 0.94, altY: 1420, altKat: 0.8, uzatmaBas: 1150, uzatma: 0.05};
const n03 = Izleme03.noktalar as unknown as {solGoz: Nokta[]; sagGoz: Nokta[]};

export const sacGozleri = {
	sol: ortala(yatayIncelt(n03.solGoz, INCELTME_03)),
	sag: ortala(yatayIncelt(n03.sagGoz, INCELTME_03)),
};

export const sacAlin: Nokta[] = yatayIncelt(
	[[352, 830], [378, 725], [440, 640], [530, 578], [650, 552], [780, 556], [880, 586], [936, 650], [962, 740], [978, 830]],
	INCELTME_03,
);

// Ana dalga cizgileri (ayrimdan saga akan S kivrimlari); tutam bantlari ve parlamalar bunlardan turetilir
const D1: Nokta[] = [[480, 410], [550, 372], [615, 365], [675, 335], [740, 342], [805, 316], [875, 330], [942, 368], [1008, 436], [1050, 515]];
const D2: Nokta[] = [[452, 498], [522, 460], [598, 452], [662, 416], [738, 424], [818, 398], [898, 420], [962, 474], [1015, 556], [1042, 640]];
const D3: Nokta[] = [[468, 598], [535, 560], [610, 548], [672, 520], [748, 525], [828, 505], [900, 522], [958, 570], [1002, 640], [1030, 722]];

const ara = (a: Nokta, b: Nokta, t: number): Nokta => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
// Iki dalga arasinda, ustteki dalgadan baslayan orta tonlu bant
const bant = (a: Nokta[], b: Nokta[], t: number): Nokta[] => [...a, ...a.map((q, i) => ara(q, b[i], t)).reverse()];
// Dalganin hemen altinda, ortasi kalin uclari sivri parlama seridi
const parlama = (a: Nokta[], ofset: number, kalinlik: number): Nokta[] => {
	const o = a.slice(2, 8);
	return [
		...o.map(([x, y]): Nokta => [x, y + ofset]),
		...o.slice().reverse().map(([x, y], i, d): Nokta => [x, y + ofset + kalinlik * Math.sin((Math.PI * (i + 0.5)) / d.length)]),
	];
};

export const sacModeli = {
	// Dis hat: tepede uc dalga tumsegi, sagda kivrilan uc, onde alna dogru sarkan dalgali percem ucu
	dis: [
		[345, 948], [312, 905], [294, 830], [286, 740], [292, 650], [310, 575], [345, 510], [392, 458], [440, 420],
		[482, 378], [512, 328], [540, 290], [566, 298], [582, 330], [620, 300], [668, 266], [712, 286], [762, 260],
		[812, 280], [866, 260], [918, 288], [968, 326], [1015, 378], [1052, 438], [1078, 512], [1084, 575], [1062, 618],
		[1074, 672], [1062, 742], [1042, 806], [1050, 862], [1028, 912], [1000, 940], [970, 905],
		[962, 830], [946, 742], [918, 660], [870, 602], [802, 576], [732, 568], [672, 576], [622, 598], [588, 628],
		[570, 652], [556, 674], [540, 684], [522, 676], [500, 660], [456, 670], [420, 702], [395, 762],
		[378, 842], [368, 920],
	] as Nokta[],
	tutamlar: [
		bant(D1, D2, 0.45),
		bant(D2, D3, 0.45),
		[[330, 600], [370, 520], [420, 470], [400, 540], [375, 620], [360, 720], [345, 820], [320, 760]],
		[[705, 552], [645, 578], [604, 612], [576, 646], [552, 670], [585, 640], [628, 604], [690, 574]],
	] as Nokta[][],
	parlak: [parlama(D1, 12, 18), parlama(D2, 12, 15), parlama(D3, 10, 12)],
	cizgiler: [
		D1,
		D2,
		D3,
		[[705, 548], [645, 575], [604, 610], [576, 644], [548, 672]],
		[[410, 465], [355, 540], [325, 630], [312, 730], [318, 830]],
		[[1062, 640], [1048, 700], [1052, 770], [1036, 850]],
	] as Nokta[][],
};
