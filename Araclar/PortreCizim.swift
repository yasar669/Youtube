// PortreCizim: rotuslu bir portreyi (Araclar/PortreRotus ciktisi) kisiye benzeyen, temiz sekilli bir karikatur
// cizimine cevirir. Sekiller dogrudan fotograftan cikarilir, benzerlik buradan gelir; cizim dili kisiyi idealize eder:
// duz tonlu puruzsuz cilt, parlak ve belirgin gozler, parlak sac tutamlari, ince konturlar ve selfie kolu yerine
// temiz bir omuz kadraji. Gorunum anahtar=deger ayarlariyla disaridan verilir (Kural 9).
// Kullanim: PortreCizim <girdi.png> <cikti.png> [anahtar=deger ...]
//   kiyafet=#RRGGBB    kiyafet rengi (verilmezse fotograftaki renk)
//   kontur=#RRGGBB     cizgi rengi (varsayilan #2A1915)
//   gozBuyutme=1.06  gozAcma=1.12  sicaklik=0.25  doygunluk=1.12  konturKalinlik=1
// Cikti: seffaf arka planli PNG ve yuz bilgisi JSON (PortreRotus ile ayni bicim)
// Derleme: Araclar/Derle.sh PortreCizim
import CoreGraphics
import Foundation

typealias RGB = (Float, Float, Float)

@inline(__always) func karistir(_ a: RGB, _ b: RGB, _ t: Float) -> RGB {
    (a.0 + (b.0 - a.0) * t, a.1 + (b.1 - a.1) * t, a.2 + (b.2 - a.2) * t)
}
@inline(__always) func renkAyar(_ c: RGB, sic: Float, doy: Float) -> RGB {
    let r = c.0 * (1 + 0.06 * sic), g = c.1 * (1 + 0.01 * sic), b = c.2 * (1 - 0.08 * sic)
    let l = parlaklik(r, g, b)
    return (sinirla(l + (r - l) * doy), sinirla(l + (g - l) * doy), sinirla(l + (b - l) * doy))
}

// MARK: - Ayarlar

let arg = CommandLine.arguments
guard arg.count >= 3 else { dur("Kullanim: PortreCizim <girdi.png> <cikti.png> [anahtar=deger ...]", 2) }
var ayar: [String: String] = [:]
for a in arg.dropFirst(3) {
    let p = a.split(separator: "=", maxSplits: 1).map(String.init)
    if p.count == 2 { ayar[p[0]] = p[1] }
}
func sayi(_ k: String, _ v: Float) -> Float { ayar[k].flatMap { Float($0) } ?? v }
let kiyafetRengi: RGB? = ayar["kiyafet"].flatMap(hexRenk)
let konturRengi: RGB = ayar["kontur"].flatMap(hexRenk) ?? (0.165, 0.098, 0.082)
let gozBuyutme = CGFloat(sayi("gozBuyutme", 1.06))
let gozAcma = CGFloat(sayi("gozAcma", 1.12))
let sicaklik = sayi("sicaklik", 0.25)
let doygunluk = sayi("doygunluk", 1.12)
let konturKalinlik = sayi("konturKalinlik", 1)

// MARK: - Okuma ve yuz olculeri

let ciktiURL = URL(fileURLWithPath: arg[2])
let foto = resimOku(URL(fileURLWithPath: arg[1]))
let W = foto.w, H = foto.h, N = W * H
let R = foto.r, G = foto.g, B = foto.b, A = foto.a
let yz = try yuzNoktalari(zeminliCG(foto))
let d = yz.gozArasi, D = CGFloat(d)
let gozOrta = CGPoint(x: (yz.gozA.x + yz.gozB.x) / 2, y: (yz.gozA.y + yz.gozB.y) / 2)
let cene = yz.yuzHatti.map(\.y).max() ?? (gozOrta.y + 1.5 * D)
print("Boyut \(W)x\(H), goz arasi \(Int(d)) px, goz hatti \(Int(gozOrta.y)), cene \(Int(cene))")

let ref = tenReferansi(R, G, B, W, H, yz)
var Y = [Float](repeating: 0, count: N), K = Y, T = Y
for i in 0..<N {
    let l = parlaklik(R[i], G[i], B[i])
    Y[i] = l
    K[i] = (1 - yumusakAdim(0.26, 0.4, l)) * A[i] // koyu: sac, kas, kil, kulaklik
    T[i] = tenOlasiligi(R[i], G[i], B[i], ref, soluk: 7) * A[i]
}

// MARK: - Bolgeler: ten, sac, kiyafet

// Ten: yuz (alin ve kulaklar dahil) ve boyun; sakal ve kaslar kapanisla ten bolgesinin icinde kalir.
// Yuz hatti (kulaktan kulaga cene) icindeki her sey ten sayilir; sakal ve cene alti golgesi tenden kopmaz.
let tenSiniri = gauss(ciz(W, H) { c in
    let k = yz.kutu
    let rx = k.width * 0.68, ry = k.height * 0.78
    c.fillEllipse(in: CGRect(x: k.midX - rx, y: k.midY - k.height * 0.06 - ry, width: 2 * rx, height: 2 * ry))
    c.fill(CGRect(x: gozOrta.x - D * 0.85, y: cene - D * 0.4, width: D * 1.7, height: D * 1.4))
}, W, H, d * 0.02)
let yuzHattiIci = gauss(ciz(W, H) { c in poligon(c, yz.yuzHatti) }, W, H, d * 0.01)
let Tb = gauss(T, W, H, d * 0.035)
var TB = [Float](repeating: 0, count: N)
for i in 0..<N { TB[i] = max(yumusakAdim(0.28, 0.42, Tb[i]) * tenSiniri[i], yuzHattiIci[i]) * A[i] }

// Sac: kafa elipsi icinde, cene hizasinin ustu ve yalnizca koyu tonlarin kapanisi icinde (acik renkli kol sac sayilmaz).
// Kiyafet: cene alti, omuz sablonu icinde ve tam opak (selfie kolu sablon disinda kalir).
let kafa = gauss(ciz(W, H) { c in
    let k = yz.kutu
    let rx = k.width * 0.7, ry = k.height * 0.95
    c.fillEllipse(in: CGRect(x: k.midX - rx, y: k.midY - k.height * 0.25 - ry, width: 2 * rx, height: 2 * ry))
}, W, H, d * 0.03)
let omuz = gauss(ciz(W, H) { c in
    let rx = D * 2.45, ry = D * 1.85
    c.fillEllipse(in: CGRect(x: gozOrta.x - rx, y: cene + D * 1.95 - ry, width: 2 * rx, height: 2 * ry))
}, W, H, d * 0.012)
let Kc = gauss(K, W, H, d * 0.03)
var SB = [Float](repeating: 0, count: N), KY = SB
for y in 0..<H {
    let ust = 1 - yumusakAdim(Float(cene) - 0.45 * d, Float(cene) - 0.05 * d, Float(y))
    for x in 0..<W {
        let i = y * W + x
        SB[i] = A[i] * (1 - TB[i]) * ust * kafa[i] * yumusakAdim(0.25, 0.45, Kc[i])
        KY[i] = yumusakAdim(0.01, 0.06, A[i]) * (1 - TB[i]) * (1 - SB[i]) * (1 - ust) * omuz[i]
    }
}

// Yuz detaylari ten tonlamasina agirlik olarak girmez (gozler, kaslar, dudaklar); bosluklar komsu ciltten dolar
let haricYuz = gauss(ciz(W, H) { c in
    poligon(c, olcekli(yz.solGoz, 1.3))
    poligon(c, olcekli(yz.sagGoz, 1.3))
    for kas in [yz.solKas, yz.sagKas] {
        cizgi(c, kas, D * 0.24)
        poligon(c, kas)
    }
    poligon(c, olcekli(yz.disDudak, 1.1))
}, W, H, d * 0.008)

// MARK: - Ton (cel) golgelendirme

// Yerel renk (albedo) genis bolgede sabit tutulur; isik ve golge birkac duz tona indirgenir.
// esikler: bolgedeki golge oraninin yuzdelikleri; carpanlar: her tonun parlaklik carpani (esikler.count + 1)
struct Ton { var esikler: [Float]; var carpanlar: [Float] }

func toon(_ kapsam: [Float], _ agirlik: [Float], _ sigmaRenk: Float, _ sigmaGolge: Float, _ ton: Ton, gecis: Float = 0.016)
    -> (r: [Float], g: [Float], b: [Float], q: [Float]) {
    let ar = doldurGauss(R, agirlik, W, H, sigmaRenk)
    let ag = doldurGauss(G, agirlik, W, H, sigmaRenk)
    let ab = doldurGauss(B, agirlik, W, H, sigmaRenk)
    var s = [Float](repeating: 1, count: N)
    for i in 0..<N where kapsam[i] > 0.002 {
        s[i] = Y[i] / max(parlaklik(ar[i], ag[i], ab[i]), 0.02)
    }
    let sb = doldurGauss(s, agirlik, W, H, sigmaGolge)
    var ornek: [Float] = []
    for i in stride(from: 0, to: N, by: 5) where agirlik[i] > 0.6 { ornek.append(sb[i]) }
    ornek.sort()
    let e: [Float] = ornek.isEmpty ? ton.esikler : ton.esikler.map { ornek[min(ornek.count - 1, Int($0 * Float(ornek.count)))] }
    var q = [Float](repeating: 1, count: N), or = q, og = q, ob = q
    for i in 0..<N where kapsam[i] > 0.002 {
        var v = ton.carpanlar[0]
        for k in 0..<e.count {
            v += (ton.carpanlar[k + 1] - ton.carpanlar[k]) * yumusakAdim(e[k] - gecis, e[k] + gecis, sb[i])
        }
        q[i] = v
        or[i] = ar[i] * v
        og[i] = ag[i] * v
        ob[i] = ab[i] * v
    }
    return (or, og, ob, q)
}

// MARK: - Kompozit (on carpimli)

var oR = [Float](repeating: 0, count: N), oG = oR, oB = oR, oA = oR
func katman(_ m: [Float], _ renk: (Int) -> RGB) {
    for i in 0..<N {
        let a = m[i]
        if a <= 0.001 { continue }
        let c = renk(i)
        oR[i] = oR[i] * (1 - a) + c.0 * a
        oG[i] = oG[i] * (1 - a) + c.1 * a
        oB[i] = oB[i] * (1 - a) + c.2 * a
        oA[i] = oA[i] * (1 - a) + a
    }
}

// Kiyafet: buyuk ve sade golge sekilleri
do {
    var agirlik = KY
    for i in 0..<N { agirlik[i] *= (1 - K[i] * 0.5) * A[i] }
    let t = toon(KY, agirlik, d * 0.25, d * 0.07, Ton(esikler: [0.25, 0.82], carpanlar: [0.78, 1.0, 1.12]))
    katman(KY) { i in
        if let k = kiyafetRengi { return (k.0 * t.q[i], k.1 * t.q[i], k.2 * t.q[i]) }
        return renkAyar((t.r[i], t.g[i], t.b[i]), sic: 0.1, doy: 1.05)
    }
}

// Ten: tek yerel renk, dort duz ton
do {
    var agirlik = TB
    for i in 0..<N { agirlik[i] *= (1 - K[i]) * (1 - haricYuz[i]) }
    let t = toon(TB, agirlik, d * 0.25, d * 0.045, Ton(esikler: [0.07, 0.3, 0.9], carpanlar: [0.72, 0.86, 1.0, 1.08]), gecis: 0.02)
    katman(TB) { i in
        var c = renkAyar((t.r[i], t.g[i], t.b[i]), sic: sicaklik, doy: doygunluk)
        let k = max(0, 1 - t.q[i]) // golgede sicak ve doygun kayma
        c.0 = sinirla(c.0 * (1 + 0.1 * k))
        c.2 = sinirla(c.2 * (1 - 0.06 * k))
        return c
    }
}

// Sac rengi (kas, kirpik ve sakal icin de kullanilir)
var sacRenk: RGB = (0.16, 0.11, 0.09)
do {
    var sr: Float = 0, sg: Float = 0, sbb: Float = 0, sn: Float = 0
    for i in stride(from: 0, to: N, by: 3) where SB[i] > 0.8 && K[i] > 0.8 {
        sr += R[i]; sg += G[i]; sbb += B[i]; sn += 1
    }
    if sn > 0 { sacRenk = (sr / sn, sg / sn, sbb / sn) }
}

// Sakal: ten bolgesindeki koyu kil yogunlugu; burun ortasindan asagisi, yuz detaylari haric; iki yumusak ton
do {
    let burun = gauss(ciz(W, H) { c in poligon(c, olcekli(yz.burun, 1.2)) }, W, H, d * 0.01)
    var ham = [Float](repeating: 0, count: N)
    for y in 0..<H {
        let alt = yumusakAdim(Float(gozOrta.y) + 0.45 * d, Float(gozOrta.y) + 0.65 * d, Float(y))
        if alt <= 0 { continue }
        for x in 0..<W {
            let i = y * W + x
            ham[i] = K[i] * TB[i] * (1 - haricYuz[i]) * (1 - burun[i]) * alt
        }
    }
    let S = gauss(ham, W, H, d * 0.05)
    let enCok = S.max() ?? 0
    let renk = karistir(sacRenk, (0.12, 0.1, 0.1), 0.3)
    var opak = [Float](repeating: 0, count: N)
    for i in 0..<N where S[i] > 0 {
        opak[i] = (0.34 * yumusakAdim(0.22 * enCok, 0.3 * enCok, S[i]) + 0.16 * yumusakAdim(0.5 * enCok, 0.58 * enCok, S[i])) * TB[i]
    }
    katman(opak) { _ in renk }
}

// Burun delikleri: burun bolgesindeki en koyu kucuk sekiller
do {
    let burun = gauss(ciz(W, H) { c in poligon(c, yz.burun) }, W, H, d * 0.006)
    var m = [Float](repeating: 0, count: N)
    for i in 0..<N where burun[i] > 0.01 { m[i] = burun[i] * (1 - yumusakAdim(0.2, 0.27, Y[i])) }
    let mb = gauss(m, W, H, d * 0.006)
    var opak = [Float](repeating: 0, count: N)
    for i in 0..<N where mb[i] > 0 { opak[i] = yumusakAdim(0.3, 0.5, mb[i]) * 0.75 }
    katman(opak) { _ in (0.36, 0.19, 0.15) }
}

// Dudaklar ve agiz cizgisi
do {
    var dm = gauss(ciz(W, H) { c in poligon(c, yz.disDudak) }, W, H, d * 0.004)
    for i in 0..<N { dm[i] *= A[i] }
    let t = toon(dm, dm, d * 0.06, d * 0.015, Ton(esikler: [0.3, 0.82], carpanlar: [0.85, 1.0, 1.1]))
    katman(dm) { i in renkAyar((t.r[i], t.g[i], t.b[i]), sic: 0.15, doy: 1.15) }
    let agiz = gauss(ciz(W, H) { c in
        c.setLineWidth(D * 0.022)
        c.beginPath()
        c.addLines(between: yz.icDudak)
        c.closePath()
        c.strokePath()
    }, W, H, d * 0.003)
    katman(agiz.map { $0 * 0.8 }) { _ in (0.4, 0.19, 0.17) }
}

// Kaslar: ciltten koyu ve ten renginden uzak pikseller; temiz tek ton
do {
    let bolge = gauss(ciz(W, H) { c in
        for kas in [yz.solKas, yz.sagKas] {
            cizgi(c, kas, D * 0.3)
            poligon(c, kas)
        }
    }, W, H, d * 0.012)
    var ham = [Float](repeating: 0, count: N)
    for i in 0..<N where bolge[i] > 0.01 {
        ham[i] = (1 - yumusakAdim(0.3, 0.48, Y[i])) * (1 - T[i] * 0.6) * bolge[i]
    }
    let hb = gauss(ham, W, H, d * 0.012)
    var m = [Float](repeating: 0, count: N)
    for i in 0..<N where hb[i] > 0.01 { m[i] = yumusakAdim(0.3, 0.45, hb[i]) }
    let renk = karistir(sacRenk, (0.08, 0.06, 0.05), 0.35)
    katman(m) { _ in renk }
}

// MARK: - Gozler: fotograftaki goz sekli (biraz daha acik), parlak iris ve isik yansimasi

func gozCiz(_ p0: [CGPoint], _ bebek: CGPoint?) {
    guard p0.count >= 6 else { return }
    let m = merkez(p0)
    let p = olcekli(p0, gozBuyutme, gozBuyutme * gozAcma)
    guard let solK = p.min(by: { $0.x < $1.x }), let sagK = p.max(by: { $0.x < $1.x }) else { return }
    let genislik = max(1, sagK.x - solK.x)
    func hatY(_ x: CGFloat) -> CGFloat { solK.y + (sagK.y - solK.y) * (x - solK.x) / genislik }
    let ust = p.filter { $0.y <= hatY($0.x) + 0.5 }.sorted { $0.x < $1.x }
    let alt = p.filter { $0.y >= hatY($0.x) - 0.5 }.sorted { $0.x < $1.x }
    let ustY = ust.map(\.y).min() ?? m.y, altY = alt.map(\.y).max() ?? m.y
    let yukseklik = max(1, altY - ustY)

    // Iris merkezi: goz bebegi noktasi goz merkezine dogru hafif cekilir, buyutmeyle birlikte olceklenir
    var icOrj = bebek ?? m
    icOrj = CGPoint(x: icOrj.x + (m.x - icOrj.x) * 0.3, y: icOrj.y + (m.y - icOrj.y) * 0.3)
    let ic = CGPoint(x: m.x + (icOrj.x - m.x) * gozBuyutme, y: m.y + (icOrj.y - m.y) * gozBuyutme * gozAcma)
    let ir = genislik * 0.22
    let irF = Float(ir)

    // Iris rengi: fotograftaki iris bolgesinin orta tonlari, canlandirilmis
    var sr: Float = 0, sg: Float = 0, sb: Float = 0, sn: Float = 0
    let irOrj = max(2, Int(ir / gozBuyutme * 0.8))
    for yy in max(0, Int(icOrj.y) - irOrj)...min(H - 1, Int(icOrj.y) + irOrj) {
        for xx in max(0, Int(icOrj.x) - irOrj)...min(W - 1, Int(icOrj.x) + irOrj) {
            let dx = xx - Int(icOrj.x), dy = yy - Int(icOrj.y)
            if dx * dx + dy * dy > irOrj * irOrj { continue }
            let i = yy * W + xx
            if Y[i] > 0.14 && Y[i] < 0.62 { sr += R[i]; sg += G[i]; sb += B[i]; sn += 1 }
        }
    }
    let irisRenk = renkAyar(sn > 0 ? (sr / sn, sg / sn, sb / sn) : (0.42, 0.52, 0.6), sic: 0, doy: 1.5)

    let sklera = gauss(ciz(W, H) { c in poligon(c, p) }, W, H, d * 0.0035)
    let aa = d * 0.004
    let x0 = max(0, Int(solK.x - ir)), x1 = min(W - 1, Int(sagK.x + ir))
    let y0 = max(0, Int(ustY - ir)), y1 = min(H - 1, Int(altY + ir))
    let beyaz: RGB = (0.95, 0.935, 0.91), bebekRenk: RGB = (0.05, 0.045, 0.045)
    for y in y0...y1 {
        for x in x0...x1 {
            let i = y * W + x
            let s = sklera[i]
            if s <= 0.002 { continue }
            let fx = Float(CGFloat(x) - ic.x), fy = Float(CGFloat(y) - ic.y)
            let r = (fx * fx + fy * fy).squareRoot()
            // Sklera: koselere ve ust kapaga dogru hafif golge
            let kose = yumusakAdim(0.55, 1.0, Float(abs(CGFloat(x) - m.x) / (genislik / 2)))
            let ustGolge = 1 - yumusakAdim(0, 0.45, Float((CGFloat(y) - ustY) / yukseklik))
            var c = karistir(beyaz, (0.72, 0.66, 0.64), 0.35 * kose + 0.3 * ustGolge)
            // Iris: ustte kapak golgesi, altta isik; dis halka koyu; goz bebegi
            let irisA = 1 - yumusakAdim(irF - aa, irF + aa, r)
            if irisA > 0 {
                let dikey = sinirla((fy / irF + 1) / 2)
                var k = 0.68 + 0.45 * dikey
                k *= 1 - 0.5 * yumusakAdim(0.7, 0.94, r / irF)
                var ic2: RGB = (sinirla(irisRenk.0 * k), sinirla(irisRenk.1 * k), sinirla(irisRenk.2 * k))
                ic2 = karistir(ic2, bebekRenk, 1 - yumusakAdim(irF * 0.4 - aa, irF * 0.4 + aa, r))
                c = karistir(c, ic2, irisA)
            }
            // Isik yansimasi: sol ustte buyuk, sag altta kucuk
            let p1x = fx + irF * 0.34, p1y = fy + irF * 0.36
            let p1 = 1 - yumusakAdim(irF * 0.2 - aa, irF * 0.2 + aa, (p1x * p1x + p1y * p1y).squareRoot())
            let p2x = fx - irF * 0.3, p2y = fy - irF * 0.32
            let p2 = 1 - yumusakAdim(irF * 0.09 - aa, irF * 0.09 + aa, (p2x * p2x + p2y * p2y).squareRoot())
            c = karistir(c, (1, 1, 1), max(p1 * 0.95, p2 * 0.8) * irisA)
            oR[i] = oR[i] * (1 - s) + c.0 * s
            oG[i] = oG[i] * (1 - s) + c.1 * s
            oB[i] = oB[i] * (1 - s) + c.2 * s
            oA[i] = oA[i] * (1 - s) + s
        }
    }

    // Kirpik hatti (ust kapak), dis kosede hafif uzama; alt kapak ve kapak kivrimi ince
    let disSol = m.x < gozOrta.x
    var kirpikHat = ust
    if disSol, let ilk = kirpikHat.first {
        kirpikHat.insert(CGPoint(x: ilk.x - D * 0.035, y: ilk.y - D * 0.012), at: 0)
    } else if !disSol, let son = kirpikHat.last {
        kirpikHat.append(CGPoint(x: son.x + D * 0.035, y: son.y - D * 0.012))
    }
    let kirpik = gauss(ciz(W, H) { c in cizgi(c, kirpikHat, D * 0.032) }, W, H, d * 0.002)
    let altKapak = gauss(ciz(W, H) { c in cizgi(c, alt, D * 0.012) }, W, H, d * 0.002)
    let kivrim = gauss(ciz(W, H) { c in
        let orta = Array(ust.dropFirst().dropLast())
        let k = olcekli(orta, 1.12).map { CGPoint(x: $0.x, y: $0.y - D * 0.1) }
        cizgi(c, k, D * 0.012)
    }, W, H, d * 0.002)
    let koyu: RGB = karistir(sacRenk, (0.05, 0.04, 0.04), 0.5)
    katman(kirpik) { _ in koyu }
    katman(altKapak.map { $0 * 0.4 }) { _ in koyu }
    katman(kivrim.map { $0 * 0.35 }) { _ in (0.45, 0.27, 0.22) }
}
gozCiz(yz.solGoz, yz.solBebek)
gozCiz(yz.sagGoz, yz.sagBebek)

// MARK: - Sac (ve kulaklik): yerel renk korunur, parlak tutamlar belirgin

do {
    var agirlik = SB
    for i in 0..<N { agirlik[i] *= 0.3 + 0.7 * K[i] }
    let t = toon(SB, agirlik, d * 0.06, d * 0.02, Ton(esikler: [0.42, 0.88], carpanlar: [0.6, 1.0, 1.55]))
    katman(SB) { i in renkAyar((t.r[i], t.g[i], t.b[i]), sic: 0.1, doy: 1.1) }
}

// MARK: - Konturlar: silueti ve ten sinirini (sac cizgisi, kulak, yaka) cizen ince hatlar

do {
    let Ab = gauss(oA, W, H, d * 0.008 * konturKalinlik)
    let TBb = gauss(TB, W, H, d * 0.005 * konturKalinlik)
    var m = [Float](repeating: 0, count: N)
    for i in 0..<N {
        let dis = yumusakAdim(0.06, 0.24, Ab[i]) * (1 - yumusakAdim(0.5, 0.75, Ab[i]))
        let e = 1 - abs(2 * TBb[i] - 1)
        let icHat = yumusakAdim(0.55, 0.9, e) * yumusakAdim(0.9, 0.99, Ab[i]) * 0.6
        m[i] = max(dis, icHat) * 0.9
    }
    katman(m) { _ in konturRengi }
}

// MARK: - Cikti

var cikti = [UInt8](repeating: 0, count: N * 4)
for i in 0..<N {
    let a = oA[i]
    if a <= 0 { continue }
    cikti[i * 4] = UInt8(sinirla(oR[i] / a) * 255 + 0.5)
    cikti[i * 4 + 1] = UInt8(sinirla(oG[i] / a) * 255 + 0.5)
    cikti[i * 4 + 2] = UInt8(sinirla(oB[i] / a) * 255 + 0.5)
    cikti[i * 4 + 3] = UInt8(sinirla(a) * 255 + 0.5)
}
pngYaz(cikti, W, H, ciktiURL)
let bilgi: [String: Any] = [
    "genislik": W,
    "yukseklik": H,
    "yuzler": [["x": Double(yz.kutu.minX), "y": Double(yz.kutu.minY), "w": Double(yz.kutu.width), "h": Double(yz.kutu.height)]],
    "gozler": [[Double(yz.gozA.x), Double(yz.gozA.y)], [Double(yz.gozB.x), Double(yz.gozB.y)]],
    "gozMesafesi": Double(d),
]
let json = try JSONSerialization.data(withJSONObject: bilgi, options: [.prettyPrinted, .sortedKeys])
try json.write(to: ciktiURL.deletingPathExtension().appendingPathExtension("json"))
print("Yazildi: \(ciktiURL.path) (\(W)x\(H))")
