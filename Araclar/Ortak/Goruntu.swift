// Goruntu: Araclar altindaki Swift araclarinin ortak goruntu isleme altyapisi (Kural 9).
// Derleme: swiftc -O -o <Arac> <Arac>.swift Ortak/Goruntu.swift
import CoreGraphics
import Foundation
import ImageIO
import UniformTypeIdentifiers
import Vision

func dur(_ mesaj: String, _ kod: Int32 = 1) -> Never {
    FileHandle.standardError.write((mesaj + "\n").data(using: .utf8)!)
    exit(kod)
}

@inline(__always) func sinirla(_ x: Float, _ a: Float = 0, _ b: Float = 1) -> Float { min(b, max(a, x)) }
@inline(__always) func yumusakAdim(_ a: Float, _ b: Float, _ x: Float) -> Float {
    let t = sinirla((x - a) / (b - a))
    return t * t * (3 - 2 * t)
}
@inline(__always) func parlaklik(_ r: Float, _ g: Float, _ b: Float) -> Float { 0.299 * r + 0.587 * g + 0.114 * b }

// RGB (0-1) -> YCbCr (0-255)
@inline(__always) func ycc(_ r: Float, _ g: Float, _ b: Float) -> (Float, Float, Float) {
    let r8 = r * 255, g8 = g * 255, b8 = b * 255
    return (0.299 * r8 + 0.587 * g8 + 0.114 * b8,
            128 - 0.168736 * r8 - 0.331264 * g8 + 0.5 * b8,
            128 + 0.5 * r8 - 0.418688 * g8 - 0.081312 * b8)
}
// YCbCr (0-255) -> RGB (0-1)
@inline(__always) func rgbYcc(_ y: Float, _ cb: Float, _ cr: Float) -> (Float, Float, Float) {
    ((y + 1.402 * (cr - 128)) / 255,
     (y - 0.344136 * (cb - 128) - 0.714136 * (cr - 128)) / 255,
     (y + 1.772 * (cb - 128)) / 255)
}

func hexRenk(_ s: String) -> (Float, Float, Float)? {
    let h = s.hasPrefix("#") ? String(s.dropFirst()) : s
    guard h.count == 6, let v = UInt32(h, radix: 16) else { return nil }
    return (Float((v >> 16) & 255) / 255, Float((v >> 8) & 255) / 255, Float(v & 255) / 255)
}

// MARK: - Bulaniklastirma

// Kayan toplamli kutu bulaniklastirma; uc gecis Gauss'a yaklasir ve suresi sigmadan bagimsizdir
func kutuYatay(_ a: [Float], _ w: Int, _ h: Int, _ r: Int) -> [Float] {
    var b = [Float](repeating: 0, count: a.count)
    let oran = 1 / Float(2 * r + 1)
    a.withUnsafeBufferPointer { p in
        b.withUnsafeMutableBufferPointer { q in
            for y in 0..<h {
                let s = y * w
                var t: Float = 0
                for k in -r...r { t += p[s + min(max(k, 0), w - 1)] }
                q[s] = t * oran
                if w > 1 {
                    for x in 1..<w {
                        t += p[s + min(x + r, w - 1)] - p[s + max(x - r - 1, 0)]
                        q[s + x] = t * oran
                    }
                }
            }
        }
    }
    return b
}

func kutuDikey(_ a: [Float], _ w: Int, _ h: Int, _ r: Int) -> [Float] {
    var b = [Float](repeating: 0, count: a.count)
    let oran = 1 / Float(2 * r + 1)
    a.withUnsafeBufferPointer { p in
        b.withUnsafeMutableBufferPointer { q in
            for x in 0..<w {
                var t: Float = 0
                for k in -r...r { t += p[min(max(k, 0), h - 1) * w + x] }
                q[x] = t * oran
                if h > 1 {
                    for y in 1..<h {
                        t += p[min(y + r, h - 1) * w + x] - p[max(y - r - 1, 0) * w + x]
                        q[y * w + x] = t * oran
                    }
                }
            }
        }
    }
    return b
}

func gauss(_ a: [Float], _ w: Int, _ h: Int, _ sigma: Float) -> [Float] {
    if sigma < 0.4 { return a }
    let n: Float = 3
    var wl = Int(sqrt(12 * sigma * sigma / n + 1))
    if wl % 2 == 0 { wl -= 1 }
    let m = Int(((12 * sigma * sigma - n * Float(wl * wl) - 4 * n * Float(wl) - 3 * n) / (-4 * Float(wl) - 4)).rounded())
    var b = a
    for i in 0..<3 {
        let r = ((i < m ? wl : wl + 2) - 1) / 2
        if r <= 0 { continue }
        b = kutuDikey(kutuYatay(b, w, h, r), w, h, r)
    }
    return b
}

// Agirlikli bulaniklastirma: yalnizca agirligi olan pikseller ortalamaya girer (komsu bolgeler birbirine sizmaz)
func maskeliGauss(_ c: [Float], _ m: [Float], _ w: Int, _ h: Int, _ sigma: Float, _ bulanikMaske: [Float]) -> [Float] {
    var cm = [Float](repeating: 0, count: c.count)
    for i in 0..<c.count { cm[i] = c[i] * m[i] }
    let bc = gauss(cm, w, h, sigma)
    var o = c
    for i in 0..<c.count where bulanikMaske[i] > 1e-3 { o[i] = bc[i] / bulanikMaske[i] }
    return o
}

// Agirlikli bulaniklastirma, genis bosluklarla birlikte: agirligin olmadigi bolgeler (ornegin goz ve kas
// cevresi) giderek buyuyen olcekte en yakin agirlikli komsulardan doldurulur
func doldurGauss(_ c: [Float], _ m: [Float], _ w: Int, _ h: Int, _ sigma: Float, olcekSayisi: Int = 6) -> [Float] {
    let n = c.count
    var cm = [Float](repeating: 0, count: n)
    for i in 0..<n { cm[i] = c[i] * m[i] }
    var o = [Float](repeating: 0, count: n)
    var kalan = [Float](repeating: 1, count: n)
    var s = sigma
    for _ in 0..<olcekSayisi {
        let bm = gauss(m, w, h, s), bc = gauss(cm, w, h, s)
        for i in 0..<n where kalan[i] > 1e-4 {
            if bm[i] <= 1e-6 { continue }
            let g = yumusakAdim(0.02, 0.12, bm[i])
            o[i] += bc[i] / bm[i] * g * kalan[i]
            kalan[i] *= 1 - g
        }
        s *= 2
    }
    for i in 0..<n where kalan[i] > 1e-4 { o[i] += c[i] * kalan[i] }
    return o
}

// MARK: - Okuma ve yazma

let srgb = CGColorSpace(name: CGColorSpace.sRGB)!

func pngYaz(_ veri: [UInt8], _ w: Int, _ h: Int, _ url: URL) {
    let saglayici = CGDataProvider(data: Data(veri) as CFData)!
    let resim = CGImage(width: w, height: h, bitsPerComponent: 8, bitsPerPixel: 32, bytesPerRow: w * 4, space: srgb,
                        bitmapInfo: CGBitmapInfo(rawValue: CGImageAlphaInfo.last.rawValue), provider: saglayici,
                        decode: nil, shouldInterpolate: false, intent: .defaultIntent)!
    let hedef = CGImageDestinationCreateWithURL(url as CFURL, UTType.png.identifier as CFString, 1, nil)!
    CGImageDestinationAddImage(hedef, resim, nil)
    if !CGImageDestinationFinalize(hedef) { dur("PNG yazilamadi: \(url.path)") }
}

// Duz alfali RGBA resim; kanallar 0-1
struct Resim {
    var w: Int, h: Int
    var r: [Float], g: [Float], b: [Float], a: [Float]
}

func resimOku(_ url: URL) -> Resim {
    guard let kaynak = CGImageSourceCreateWithURL(url as CFURL, nil),
          let cg = CGImageSourceCreateImageAtIndex(kaynak, 0, nil) else { dur("Resim okunamadi: \(url.path)") }
    let w = cg.width, h = cg.height, n = w * h
    var piksel = [UInt8](repeating: 0, count: n * 4)
    piksel.withUnsafeMutableBytes { p in
        let c = CGContext(data: p.baseAddress, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w * 4, space: srgb,
                          bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
        c.draw(cg, in: CGRect(x: 0, y: 0, width: w, height: h))
    }
    var s = Resim(w: w, h: h, r: [Float](repeating: 0, count: n), g: [Float](repeating: 0, count: n),
                  b: [Float](repeating: 0, count: n), a: [Float](repeating: 0, count: n))
    for i in 0..<n {
        let a = Float(piksel[i * 4 + 3]) / 255
        s.a[i] = a
        if a > 0 {
            s.r[i] = min(1, Float(piksel[i * 4]) / 255 / a)
            s.g[i] = min(1, Float(piksel[i * 4 + 1]) / 255 / a)
            s.b[i] = min(1, Float(piksel[i * 4 + 2]) / 255 / a)
        }
    }
    return s
}

// Resmi duz bir zemin uzerinde CGImage'a cevirir (seffaf portrelerde yuz tespiti icin)
func zeminliCG(_ s: Resim, zemin: Float = 0.5) -> CGImage {
    var v = [UInt8](repeating: 255, count: s.w * s.h * 4)
    for i in 0..<(s.w * s.h) {
        let a = s.a[i]
        v[i * 4] = UInt8(sinirla(s.r[i] * a + zemin * (1 - a)) * 255)
        v[i * 4 + 1] = UInt8(sinirla(s.g[i] * a + zemin * (1 - a)) * 255)
        v[i * 4 + 2] = UInt8(sinirla(s.b[i] * a + zemin * (1 - a)) * 255)
    }
    let saglayici = CGDataProvider(data: Data(v) as CFData)!
    return CGImage(width: s.w, height: s.h, bitsPerComponent: 8, bitsPerPixel: 32, bytesPerRow: s.w * 4, space: srgb,
                   bitmapInfo: CGBitmapInfo(rawValue: CGImageAlphaInfo.noneSkipLast.rawValue), provider: saglayici,
                   decode: nil, shouldInterpolate: false, intent: .defaultIntent)!
}

// MARK: - Bolge cizimi (ust sol koken)

func ciz(_ w: Int, _ h: Int, _ islem: (CGContext) -> Void) -> [Float] {
    var veri = [UInt8](repeating: 0, count: w * h)
    veri.withUnsafeMutableBytes { p in
        let c = CGContext(data: p.baseAddress, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w,
                          space: CGColorSpaceCreateDeviceGray(), bitmapInfo: CGImageAlphaInfo.none.rawValue)!
        c.translateBy(x: 0, y: CGFloat(h))
        c.scaleBy(x: 1, y: -1)
        c.setFillColor(gray: 1, alpha: 1)
        c.setStrokeColor(gray: 1, alpha: 1)
        c.setLineCap(.round)
        c.setLineJoin(.round)
        islem(c)
    }
    return veri.map { Float($0) / 255 }
}

func merkez(_ p: [CGPoint]) -> CGPoint {
    let n = CGFloat(max(p.count, 1))
    return CGPoint(x: p.map(\.x).reduce(0, +) / n, y: p.map(\.y).reduce(0, +) / n)
}

func olcekli(_ p: [CGPoint], _ k: CGFloat) -> [CGPoint] { olcekli(p, k, k) }

func olcekli(_ p: [CGPoint], _ kx: CGFloat, _ ky: CGFloat) -> [CGPoint] {
    let m = merkez(p)
    return p.map { CGPoint(x: m.x + ($0.x - m.x) * kx, y: m.y + ($0.y - m.y) * ky) }
}

func poligon(_ c: CGContext, _ p: [CGPoint]) {
    guard p.count > 2 else { return }
    c.beginPath()
    c.addLines(between: p)
    c.closePath()
    c.fillPath()
}

func cizgi(_ c: CGContext, _ p: [CGPoint], _ kalinlik: CGFloat) {
    guard p.count > 1 else { return }
    c.setLineWidth(kalinlik)
    c.beginPath()
    c.addLines(between: p)
    c.strokePath()
}

// MARK: - Yuz

struct YuzNoktalari {
    var kutu: CGRect
    var solGoz: [CGPoint], sagGoz: [CGPoint], solKas: [CGPoint], sagKas: [CGPoint]
    var disDudak: [CGPoint], icDudak: [CGPoint], burun: [CGPoint], yuzHatti: [CGPoint]
    var solBebek: CGPoint?, sagBebek: CGPoint?
    var gozA: CGPoint { merkez(solGoz) }
    var gozB: CGPoint { merkez(sagGoz) }
    var gozArasi: Float { Float(hypot(gozB.x - gozA.x, gozB.y - gozA.y)) }
}

// En buyuk yuzun noktalari (piksel, ust sol koken)
func yuzNoktalari(_ cg: CGImage) throws -> YuzNoktalari {
    let istek = VNDetectFaceLandmarksRequest()
    try VNImageRequestHandler(cgImage: cg, options: [:]).perform([istek])
    guard let yuz = (istek.results ?? []).max(by: { $0.boundingBox.width < $1.boundingBox.width }),
          let lm = yuz.landmarks else { dur("Yuz bulunamadi") }
    let W = CGFloat(cg.width), H = CGFloat(cg.height)
    func n(_ b: VNFaceLandmarkRegion2D?) -> [CGPoint] {
        (b?.pointsInImage(imageSize: CGSize(width: W, height: H)) ?? []).map { CGPoint(x: $0.x, y: H - $0.y) }
    }
    let k = yuz.boundingBox
    return YuzNoktalari(
        kutu: CGRect(x: k.minX * W, y: (1 - k.maxY) * H, width: k.width * W, height: k.height * H),
        solGoz: n(lm.leftEye), sagGoz: n(lm.rightEye), solKas: n(lm.leftEyebrow), sagKas: n(lm.rightEyebrow),
        disDudak: n(lm.outerLips), icDudak: n(lm.innerLips), burun: n(lm.nose), yuzHatti: n(lm.faceContour),
        solBebek: n(lm.leftPupil).first, sagBebek: n(lm.rightPupil).first)
}

// Ten referansi: goz altindaki yanak bolgeleri (biyik, burun ve gozlerden uzak temiz cilt); Y, Cb, Cr
func tenReferansi(_ r: [Float], _ g: [Float], _ b: [Float], _ w: Int, _ h: Int, _ y: YuzNoktalari) -> (Float, Float, Float) {
    let D = CGFloat(y.gozArasi)
    let ortaX = (y.gozA.x + y.gozB.x) / 2
    var sy: Float = 0, scb: Float = 0, scr: Float = 0, sn: Float = 0
    for gz in [y.gozA, y.gozB] {
        let yon: CGFloat = gz.x < ortaX ? -1 : 1
        let x0 = Int(gz.x - D * 0.2 + yon * D * 0.05), x1 = Int(gz.x + D * 0.2 + yon * D * 0.05)
        let y0 = Int(gz.y + D * 0.38), y1 = Int(gz.y + D * 0.7)
        for yy in max(0, y0)..<min(h, y1) {
            for xx in max(0, x0)..<min(w, x1) {
                let i = yy * w + xx
                let (a, cb, cr) = ycc(r[i], g[i], b[i])
                sy += a; scb += cb; scr += cr; sn += 1
            }
        }
    }
    guard sn > 0 else { dur("Ten referans bolgesi bos") }
    return (sy / sn, scb / sn, scr / sn)
}

// Ten olasiligi (0-1): referansa renk yakinligi; kizariklik ve parlama da cilt sayilir, koyu kil ve kas disarida.
// soluk: referanstan daha az kirmizi tonlara tolerans (kucuk deger, bej kiyafeti ciltten daha iyi ayirir)
@inline(__always) func tenOlasiligi(_ r: Float, _ g: Float, _ b: Float, _ ref: (Float, Float, Float), soluk: Float = 10) -> Float {
    let (yy, cb, cr) = ycc(r, g, b)
    let gen = 1 + 2.5 * max(0, yy / ref.0 - 1)
    let db = (cb - ref.1) / (10 * gen)
    let dr = cr >= ref.2 ? (cr - ref.2) / (22 * gen) : (ref.2 - cr) / (soluk * gen)
    return exp(-0.5 * (db * db + dr * dr)) * yumusakAdim(0.32 * ref.0, 0.6 * ref.0, yy)
}
