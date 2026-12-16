// PortreRotus: bir portre fotografini profil resmi ve kapak gibi tek kare tasarimlar icin rotuslar ve
// arka plandan ayirir (ortak altyapi, Kural 9). Yuz sekli degistirilmez; yalnizca bir rotus masasinda
// yapilan islemler uygulanir, kisi kendisi gibi gorunur:
//   - konu maskesi (Vision) ve kenar renk temizligi: arka plan renginin sac kenarina sizmasi giderilir
//   - cilt: frekans ayrimi; ton esitleme, kizariklik ve parlama azaltma; gozenek dokusu ve sakal korunur
//   - gozler, kaslar, sac ve kiyafet: hafif netlik
//   - kadraj kenarinda kesilen kol ve omuzlar: kenara dogru yumusak solma (daire kadrajda kesik cizgi gorunmez)
// Cikti: seffaf arka planli PNG (duz alfa) ve JSON (KonuAyir ile ayni alanlar, ek olarak goz merkezleri).
// Kullanim: PortreRotus <girdi> <cikti.png> [uzun_kenar=2400] [rotus_gucu=1] [karsilastirma.png]
// Derleme: Araclar/Derle.sh PortreRotus (ortak altyapi: Ortak/Goruntu.swift)
import CoreGraphics
import CoreImage
import Foundation
import ImageIO
import UniformTypeIdentifiers
import Vision

let arg = CommandLine.arguments
guard arg.count >= 3 else {
    FileHandle.standardError.write("Kullanim: PortreRotus <girdi> <cikti.png> [uzun_kenar] [rotus_gucu] [karsilastirma.png]\n".data(using: .utf8)!)
    exit(2)
}
let ciktiURL = URL(fileURLWithPath: arg[2])
let uzunKenar = arg.count > 3 ? Double(arg[3]) ?? 2400 : 2400
let guc: Float = arg.count > 4 ? Float(arg[4]) ?? 1 : 1
let karsilastirmaYolu: String? = arg.count > 5 ? arg[5] : nil

// MARK: - Okuma ve olcekleme

guard var ci = CIImage(contentsOf: URL(fileURLWithPath: arg[1]), options: [.applyOrientationProperty: true]) else { dur("Resim okunamadi") }
let olcek = min(1.0, uzunKenar / Double(max(ci.extent.width, ci.extent.height)))
if olcek < 1 {
    let f = CIFilter(name: "CILanczosScaleTransform")!
    f.setValue(ci, forKey: kCIInputImageKey)
    f.setValue(olcek, forKey: kCIInputScaleKey)
    f.setValue(1.0, forKey: kCIInputAspectRatioKey)
    ci = f.outputImage!
}
let W = Int(ci.extent.width), H = Int(ci.extent.height), N = W * H
guard let cg = CIContext().createCGImage(ci, from: CGRect(x: ci.extent.minX, y: ci.extent.minY, width: CGFloat(W), height: CGFloat(H)),
                                         format: .RGBA8, colorSpace: srgb) else { dur("Resim islenemedi") }
var R = [Float](repeating: 0, count: N), G = R, B = R
do {
    var piksel = [UInt8](repeating: 0, count: N * 4)
    piksel.withUnsafeMutableBytes { p in
        let c = CGContext(data: p.baseAddress, width: W, height: H, bitsPerComponent: 8, bytesPerRow: W * 4, space: srgb,
                          bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
        c.draw(cg, in: CGRect(x: 0, y: 0, width: W, height: H))
    }
    for i in 0..<N {
        R[i] = Float(piksel[i * 4]) / 255
        G[i] = Float(piksel[i * 4 + 1]) / 255
        B[i] = Float(piksel[i * 4 + 2]) / 255
    }
}

// MARK: - Vision: konu maskesi ve yuz noktalari

let isleyici = VNImageRequestHandler(cgImage: cg, options: [:])
let maskeIstegi = VNGenerateForegroundInstanceMaskRequest()
let noktaIstegi = VNDetectFaceLandmarksRequest()
try isleyici.perform([maskeIstegi, noktaIstegi])
guard let yuz = (noktaIstegi.results ?? []).max(by: { $0.boundingBox.width < $1.boundingBox.width }),
      let lm = yuz.landmarks else { dur("Yuz bulunamadi") }
guard let gozlem = maskeIstegi.results?.first else { dur("Konu bulunamadi") }

let boyut = CGSize(width: W, height: H)
func nokta(_ b: VNFaceLandmarkRegion2D?) -> [CGPoint] {
    (b?.pointsInImage(imageSize: boyut) ?? []).map { CGPoint(x: $0.x, y: CGFloat(H) - $0.y) }
}
let solGoz = nokta(lm.leftEye), sagGoz = nokta(lm.rightEye)
let solKas = nokta(lm.leftEyebrow), sagKas = nokta(lm.rightEyebrow)
let disDudak = nokta(lm.outerLips)
let gozA = merkez(solGoz), gozB = merkez(sagGoz)
let d = Float(hypot(gozB.x - gozA.x, gozB.y - gozA.y))
let D = CGFloat(d)
let kb = yuz.boundingBox
let yuzKutusu = CGRect(x: kb.minX * CGFloat(W), y: (1 - kb.maxY) * CGFloat(H), width: kb.width * CGFloat(W), height: kb.height * CGFloat(H))
print("Boyut \(W)x\(H), goz arasi \(Int(d)) px, yuz kutusu \(Int(yuzKutusu.minX)),\(Int(yuzKutusu.minY)) \(Int(yuzKutusu.width))x\(Int(yuzKutusu.height))")

func maskeOku(_ t: CVPixelBuffer) -> [Float] {
    CVPixelBufferLockBaseAddress(t, .readOnly)
    defer { CVPixelBufferUnlockBaseAddress(t, .readOnly) }
    let w = CVPixelBufferGetWidth(t), h = CVPixelBufferGetHeight(t), satir = CVPixelBufferGetBytesPerRow(t)
    guard w == W, h == H, let taban = CVPixelBufferGetBaseAddress(t) else { dur("Maske boyutu beklenmedik: \(w)x\(h)") }
    let tur = CVPixelBufferGetPixelFormatType(t)
    var m = [Float](repeating: 0, count: N)
    for y in 0..<H {
        let s = taban.advanced(by: y * satir)
        switch tur {
        case kCVPixelFormatType_OneComponent32Float:
            let p = s.assumingMemoryBound(to: Float.self)
            for x in 0..<W { m[y * W + x] = p[x] }
        case kCVPixelFormatType_OneComponent8:
            let p = s.assumingMemoryBound(to: UInt8.self)
            for x in 0..<W { m[y * W + x] = Float(p[x]) / 255 }
        default:
            dur("Beklenmeyen maske bicimi: \(tur)")
        }
    }
    return m
}

// Yalnizca yuzle kesisen ornekler alinir (perde, dolap gibi ayri nesneler maskeye girmez)
var secilen = IndexSet()
let yuzBolgesi = yuzKutusu.insetBy(dx: -yuzKutusu.width * 0.35, dy: -yuzKutusu.height * 0.35)
for ornek in gozlem.allInstances {
    let m = try maskeOku(gozlem.generateScaledMaskForImage(forInstances: IndexSet(integer: ornek), from: isleyici))
    var t: Float = 0, n: Float = 0
    for y in stride(from: max(0, Int(yuzBolgesi.minY)), to: min(H, Int(yuzBolgesi.maxY)), by: 4) {
        for x in stride(from: max(0, Int(yuzBolgesi.minX)), to: min(W, Int(yuzBolgesi.maxX)), by: 4) {
            t += m[y * W + x]
            n += 1
        }
    }
    if n > 0 && t / n > 0.04 { secilen.insert(ornek) }
}
if secilen.isEmpty { secilen = gozlem.allInstances }
let A = try maskeOku(gozlem.generateScaledMaskForImage(forInstances: secilen, from: isleyici))
print("Konu ornekleri: \(gozlem.allInstances.count), secilen: \(secilen.count)")

// MARK: - Bolge maskeleri

// Yuz elipsi alni da kapsar; gozler, kaslar ve dudaklar cilt rotusunun disinda tutulur
let yuzElips = ciz(W, H) { c in
    let mx = yuzKutusu.midX, my = yuzKutusu.midY - yuzKutusu.height * 0.06
    let rx = yuzKutusu.width * 0.6, ry = yuzKutusu.height * 0.74
    c.fillEllipse(in: CGRect(x: mx - rx, y: my - ry, width: 2 * rx, height: 2 * ry))
}
let haric = ciz(W, H) { c in
    poligon(c, olcekli(solGoz, 1.45))
    poligon(c, olcekli(sagGoz, 1.45))
    for kas in [solKas, sagKas] where kas.count > 1 {
        c.setLineWidth(D * 0.2)
        c.beginPath()
        c.addLines(between: kas)
        c.strokePath()
        poligon(c, kas)
    }
    poligon(c, olcekli(disDudak, 1.18))
}

// Ten referansi: goz altindaki yanak bolgeleri (biyik, burun ve gozlerden uzak temiz cilt)
let gozOrtaX = (gozA.x + gozB.x) / 2
var refY: Float = 0, refCb: Float = 0, refCr: Float = 0, refN: Float = 0
for g in [gozA, gozB] {
    let yon: CGFloat = g.x < gozOrtaX ? -1 : 1
    let x0 = Int(g.x - D * 0.2 + yon * D * 0.05), x1 = Int(g.x + D * 0.2 + yon * D * 0.05)
    let y0 = Int(g.y + D * 0.38), y1 = Int(g.y + D * 0.7)
    for y in max(0, y0)..<min(H, y1) {
        for x in max(0, x0)..<min(W, x1) {
            let i = y * W + x
            let (yy, cb, cr) = ycc(R[i], G[i], B[i])
            refY += yy; refCb += cb; refCr += cr; refN += 1
        }
    }
}
guard refN > 0 else { dur("Ten referans bolgesi bos") }
refY /= refN; refCb /= refN; refCr /= refN
print(String(format: "Ten referansi Y %.1f Cb %.1f Cr %.1f", refY, refCb, refCr))

var M = [Float](repeating: 0, count: N)
for i in 0..<N {
    let bolge = yuzElips[i] * (1 - haric[i]) * A[i]
    if bolge <= 0.001 { continue }
    let (yy, cb, cr) = ycc(R[i], G[i], B[i])
    let gen = 1 + 2.5 * max(0, yy / refY - 1) // parlama bolgesinde renk toleransi genisler
    let db = (cb - refCb) / (10 * gen)
    let dr = cr >= refCr ? (cr - refCr) / (22 * gen) : (refCr - cr) / (10 * gen) // kizariklik da cilt sayilir
    var p = exp(-0.5 * (db * db + dr * dr))
    p *= yumusakAdim(0.32 * refY, 0.6 * refY, yy) // koyu kil, kas ve derin golge disarida
    M[i] = p * bolge
}
M = gauss(M, W, H, d * 0.02)
let haricYumusak = gauss(haric, W, H, d * 0.012)
for i in 0..<N { M[i] *= (1 - haricYumusak[i]) * A[i] }

// MARK: - Cilt: frekans ayrimi

let s1 = d * 0.022, s2 = d * 0.085
let bm1 = gauss(M, W, H, s1), bm2 = gauss(M, W, H, s2)
let Rd = maskeliGauss(R, M, W, H, s1, bm1), Rg = maskeliGauss(R, M, W, H, s2, bm2)
let Gd = maskeliGauss(G, M, W, H, s1, bm1), Gg = maskeliGauss(G, M, W, H, s2, bm2)
let Bd = maskeliGauss(B, M, W, H, s1, bm1), Bg = maskeliGauss(B, M, W, H, s2, bm2)

let kTon = 0.5 * guc, kKizar = 0.6 * guc, kParla = 0.4 * guc, kDoku = 0.28 * guc
var oR = R, oG = G, oB = B
for i in 0..<N {
    let m = M[i]
    if m <= 0.002 { continue }
    // Dusuk frekans: ton esitleme
    var lr = Rd[i] + kTon * (Rg[i] - Rd[i])
    var lg = Gd[i] + kTon * (Gg[i] - Gd[i])
    var lb = Bd[i] + kTon * (Bg[i] - Bd[i])
    // Kizariklik ve parlama: yalnizca referansin ustundeki kisim azaltilir
    var (yy, cb, cr) = ycc(lr, lg, lb)
    if cr > refCr { cr -= (cr - refCr) * kKizar }
    cb += (refCb - cb) * 0.3 * guc
    let esik = refY * 1.1
    if yy > esik { yy -= (yy - esik) * kParla }
    lr = (yy + 1.402 * (cr - 128)) / 255
    lg = (yy - 0.344136 * (cb - 128) - 0.714136 * (cr - 128)) / 255
    lb = (yy + 1.772 * (cb - 128)) / 255
    // Yuksek frekans: kucuk genlikli doku azaltilir, kil ve kirpik gibi guclu detay korunur
    let hr = R[i] - Rd[i], hg = G[i] - Gd[i], hb = B[i] - Bd[i]
    let genlik = abs(0.299 * hr + 0.587 * hg + 0.114 * hb)
    let kd = 1 - kDoku * (1 - yumusakAdim(0.035, 0.11, genlik))
    oR[i] = R[i] + (lr + hr * kd - R[i]) * m
    oG[i] = G[i] + (lg + hg * kd - G[i]) * m
    oB[i] = B[i] + (lb + hb * kd - B[i]) * m
}

// MARK: - Netlik: sac, kas, sakal ve kiyafet (cilt haric), ardindan gozler

do {
    let s = d * 0.0045
    let nR = gauss(oR, W, H, s), nG = gauss(oG, W, H, s), nB = gauss(oB, W, H, s)
    for i in 0..<N {
        let w = A[i] * (1 - M[i]) * 0.45
        if w <= 0 { continue }
        oR[i] = sinirla(oR[i] + (oR[i] - nR[i]) * w)
        oG[i] = sinirla(oG[i] + (oG[i] - nG[i]) * w)
        oB[i] = sinirla(oB[i] + (oB[i] - nB[i]) * w)
    }
    let gozMaske = gauss(ciz(W, H) { c in
        poligon(c, olcekli(solGoz, 1.25))
        poligon(c, olcekli(sagGoz, 1.25))
    }, W, H, d * 0.01)
    let sg = d * 0.006
    let gR = gauss(R, W, H, sg), gG = gauss(G, W, H, sg), gB = gauss(B, W, H, sg)
    for i in 0..<N {
        let e = gozMaske[i]
        if e <= 0.002 { continue }
        let r = sinirla((R[i] + (R[i] - gR[i]) * 0.8) * 1.03)
        let g = sinirla((G[i] + (G[i] - gG[i]) * 0.8) * 1.03)
        let b = sinirla((B[i] + (B[i] - gB[i]) * 0.8) * 1.03)
        oR[i] += (r - oR[i]) * e
        oG[i] += (g - oG[i]) * e
        oB[i] += (b - oB[i]) * e
    }
}

// MARK: - Kenar temizligi: arka plan rengi siluet kenarina sizmaz, kenar hafifce iceri cekilir

let ab = gauss(A, W, H, d * 0.01)
do {
    // Ic renk yalnizca kenardan uzak piksellerden alinir
    let ic = ab.map { v -> Float in let k = v * v * v * v; return k * k }
    let s = d * 0.02
    let bic = gauss(ic, W, H, s)
    let tR = maskeliGauss(oR, ic, W, H, s, bic), tG = maskeliGauss(oG, ic, W, H, s, bic), tB = maskeliGauss(oB, ic, W, H, s, bic)
    for i in 0..<N {
        // Yari saydam kenar pikselleri ic rengi alir; kenar bandinda icten belirgin acik pikseller (sizinti) ic renge cekilir
        let yariSaydam = 1 - yumusakAdim(0.5, 0.97, A[i])
        let bant = A[i] * (1 - yumusakAdim(0.86, 0.995, ab[i]))
        var k = yariSaydam
        if bant > 0.002 {
            let yo = 0.299 * oR[i] + 0.587 * oG[i] + 0.114 * oB[i]
            let yt = 0.299 * tR[i] + 0.587 * tG[i] + 0.114 * tB[i]
            k = max(k, bant * yumusakAdim(0.01, 0.08, yo - yt))
        }
        if k <= 0 { continue }
        oR[i] += (tR[i] - oR[i]) * k
        oG[i] += (tG[i] - oG[i]) * k
        oB[i] += (tB[i] - oB[i]) * k
    }
}
var Ason = A
for i in 0..<N { Ason[i] = A[i] * yumusakAdim(0.15, 0.7, ab[i]) }

// MARK: - Karsilastirma (istege bagli): yuz bolgesinde once ve sonra

if let yol = karsilastirmaYolu {
    let bolge = yuzKutusu.insetBy(dx: -yuzKutusu.width * 0.35, dy: -yuzKutusu.height * 0.45)
        .intersection(CGRect(x: 0, y: 0, width: W, height: H))
    let bx = Int(bolge.minX), by = Int(bolge.minY), bw = Int(bolge.width), bh = Int(bolge.height)
    var k = [UInt8](repeating: 255, count: bw * 2 * bh * 4)
    let zemin: Float = 0.42
    for y in 0..<bh {
        for x in 0..<bw {
            let i = (by + y) * W + bx + x
            let sol = (y * bw * 2 + x) * 4, sag = (y * bw * 2 + bw + x) * 4
            k[sol] = UInt8(R[i] * 255 + 0.5); k[sol + 1] = UInt8(G[i] * 255 + 0.5); k[sol + 2] = UInt8(B[i] * 255 + 0.5)
            let a = Ason[i]
            k[sag] = UInt8(sinirla(oR[i] * a + zemin * (1 - a)) * 255 + 0.5)
            k[sag + 1] = UInt8(sinirla(oG[i] * a + zemin * (1 - a)) * 255 + 0.5)
            k[sag + 2] = UInt8(sinirla(oB[i] * a + zemin * (1 - a)) * 255 + 0.5)
        }
    }
    pngYaz(k, bw * 2, bh, URL(fileURLWithPath: yol))
}

// MARK: - Kenar solmasi: resim kenarina degen konu (kol, omuz) kenara yaklastikca zemine solar;
// daire kadrajda kesik bir kenar cizgisi gorunmez (ust kenar haric: basin ustunde bosluk birakilir)

let solmaGenislik = Float(W) * 0.12
for y in 0..<H {
    for x in 0..<W {
        let dk = Float(min(x, W - 1 - x, H - 1 - y))
        if dk < solmaGenislik { Ason[y * W + x] *= yumusakAdim(0, solmaGenislik, dk) }
    }
}

// MARK: - Cikti

var cikti = [UInt8](repeating: 0, count: N * 4)
for i in 0..<N {
    cikti[i * 4] = UInt8(sinirla(oR[i]) * 255 + 0.5)
    cikti[i * 4 + 1] = UInt8(sinirla(oG[i]) * 255 + 0.5)
    cikti[i * 4 + 2] = UInt8(sinirla(oB[i]) * 255 + 0.5)
    cikti[i * 4 + 3] = UInt8(sinirla(Ason[i]) * 255 + 0.5)
}
pngYaz(cikti, W, H, ciktiURL)

let bilgi: [String: Any] = [
    "genislik": W,
    "yukseklik": H,
    "yuzler": [["x": Double(yuzKutusu.minX), "y": Double(yuzKutusu.minY),
                "w": Double(yuzKutusu.width), "h": Double(yuzKutusu.height)]],
    "gozler": [[Double(gozA.x), Double(gozA.y)], [Double(gozB.x), Double(gozB.y)]],
    "gozMesafesi": Double(d),
]
let json = try JSONSerialization.data(withJSONObject: bilgi, options: [.prettyPrinted, .sortedKeys])
try json.write(to: ciktiURL.deletingPathExtension().appendingPathExtension("json"))
print("Yazildi: \(ciktiURL.path) (\(W)x\(H))")
