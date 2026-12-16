// Nokta dizilerinden yumusak SVG yollari (ortak altyapi, Kural 9).
export type Nokta = [number, number];

// Douglas-Peucker sadelestirme (acik egri)
export const sadelestir = (n: Nokta[], epsilon: number): Nokta[] => {
	if (n.length < 3) return n.slice();
	const [ax, ay] = n[0];
	const [bx, by] = n[n.length - 1];
	const dx = bx - ax, dy = by - ay;
	const boy = Math.hypot(dx, dy) || 1;
	let enUzak = 0, indis = 0;
	for (let i = 1; i < n.length - 1; i++) {
		const d = Math.abs(dy * n[i][0] - dx * n[i][1] + bx * ay - by * ax) / boy;
		if (d > enUzak) { enUzak = d; indis = i; }
	}
	if (enUzak <= epsilon) return [n[0], n[n.length - 1]];
	const sol = sadelestir(n.slice(0, indis + 1), epsilon);
	const sag = sadelestir(n.slice(indis), epsilon);
	return [...sol.slice(0, -1), ...sag];
};

// Kapali kontur sadelestirme: en uzak iki noktadan ikiye bolunur
export const kapaliSadelestir = (n: Nokta[], epsilon: number): Nokta[] => {
	if (n.length < 4) return n.slice();
	let enUzak = 0, j = 0;
	for (let i = 1; i < n.length; i++) {
		const d = Math.hypot(n[i][0] - n[0][0], n[i][1] - n[0][1]);
		if (d > enUzak) { enUzak = d; j = i; }
	}
	const a = sadelestir(n.slice(0, j + 1), epsilon);
	const b = sadelestir([...n.slice(j), n[0]], epsilon);
	return [...a.slice(0, -1), ...b.slice(0, -1)];
};

// Catmull-Rom egrisini kubik Bezier yoluna cevirir
export const yumusakYol = (n: Nokta[], kapali: boolean, gerginlik = 1): string => {
	if (n.length < 2) return '';
	const p = (i: number): Nokta => (kapali ? n[(i + n.length) % n.length] : n[Math.min(n.length - 1, Math.max(0, i))]);
	let d = `M${n[0][0].toFixed(1)},${n[0][1].toFixed(1)}`;
	const son = kapali ? n.length : n.length - 1;
	for (let i = 0; i < son; i++) {
		const p0 = p(i - 1), p1 = p(i), p2 = p(i + 1), p3 = p(i + 2);
		const k = gerginlik / 6;
		const c1: Nokta = [p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k];
		const c2: Nokta = [p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k];
		d += `C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
	}
	return kapali ? d + 'Z' : d;
};

// Duz cokgen yolu (kontrol gorunumu icin)
export const cokgenYol = (n: Nokta[], kapali: boolean) =>
	n.map((q, i) => `${i === 0 ? 'M' : 'L'}${q[0].toFixed(1)},${q[1].toFixed(1)}`).join('') + (kapali ? 'Z' : '');

// Yardimcilar
export const ortala = (n: Nokta[]): Nokta => {
	const s = n.reduce((a, q) => [a[0] + q[0], a[1] + q[1]] as Nokta, [0, 0] as Nokta);
	return [s[0] / n.length, s[1] / n.length];
};
export const olcekle = (n: Nokta[], merkez: Nokta, kat: number): Nokta[] =>
	n.map(([x, y]) => [merkez[0] + (x - merkez[0]) * kat, merkez[1] + (y - merkez[1]) * kat]);

// Yuz inceltme: x ekseninde, dikey konuma gore degisen oranda daraltir (ustKat ustY ve yukarisinda,
// altKat altY ve asagisinda, arada dogrusal). uzatma, uzatmaBas'in altindaki noktalari asagi dogru uzatir.
export type InceltmeAyari = {merkezX: number; ustY: number; ustKat: number; altY: number; altKat: number; uzatmaBas: number; uzatma: number};
export const yatayIncelt = (n: Nokta[], a: InceltmeAyari): Nokta[] =>
	n.map(([x, y]) => {
		const t = Math.min(1, Math.max(0, (y - a.ustY) / (a.altY - a.ustY)));
		const kat = a.ustKat + (a.altKat - a.ustKat) * t;
		return [a.merkezX + (x - a.merkezX) * kat, y + Math.max(0, y - a.uzatmaBas) * a.uzatma];
	});

// Sabit oranli yatay olcekleme (boyun, govde)
export const yatayOlcekle = (n: Nokta[], merkezX: number, kat: number): Nokta[] => n.map(([x, y]) => [merkezX + (x - merkezX) * kat, y]);

// Bir yuzde tasarlanmis sekli (ornegin sac) baska bir yuze tasir: iki goz merkezine gore hizalar.
// Yatay olcek goz mesafesinden gelir; dikeyOran kaynak yuzun kendi ekseninde dikey/yatay olcek oranidir.
export type Tasima = {kaynakSol: Nokta; kaynakSag: Nokta; hedefSol: Nokta; hedefSag: Nokta; dikeyOran: number};
export const tasiyici = (t: Tasima) => {
	const kc: Nokta = [(t.kaynakSol[0] + t.kaynakSag[0]) / 2, (t.kaynakSol[1] + t.kaynakSag[1]) / 2];
	const hc: Nokta = [(t.hedefSol[0] + t.hedefSag[0]) / 2, (t.hedefSol[1] + t.hedefSag[1]) / 2];
	const ka = Math.atan2(t.kaynakSag[1] - t.kaynakSol[1], t.kaynakSag[0] - t.kaynakSol[0]);
	const ha = Math.atan2(t.hedefSag[1] - t.hedefSol[1], t.hedefSag[0] - t.hedefSol[0]);
	const sx = Math.hypot(t.hedefSag[0] - t.hedefSol[0], t.hedefSag[1] - t.hedefSol[1]) /
		Math.hypot(t.kaynakSag[0] - t.kaynakSol[0], t.kaynakSag[1] - t.kaynakSol[1]);
	const sy = sx * t.dikeyOran;
	return (n: Nokta[]): Nokta[] =>
		n.map(([x, y]) => {
			const dx = x - kc[0], dy = y - kc[1];
			const ux = (dx * Math.cos(-ka) - dy * Math.sin(-ka)) * sx;
			const uy = (dx * Math.sin(-ka) + dy * Math.cos(-ka)) * sy;
			return [hc[0] + ux * Math.cos(ha) - uy * Math.sin(ha), hc[1] + ux * Math.sin(ha) + uy * Math.cos(ha)];
		});
};
