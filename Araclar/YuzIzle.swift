// YuzIzle: seffaf arka planli bir portreden (KonuAyir ciktisi) cizgi karakter icin olcu cikarir.
// Cikti JSON (piksel, sol ust koken):
//   noktalar: Vision yuz noktalari (yuz hatti, gozler, kaslar, burun, dudaklar, goz bebekleri)
//   konturlar: siluet (tum konu), ten (yuz, kulak ve boyun), koyu (sac ve kulaklik) dis hatlari
// Kullanim: YuzIzle <portre.png> <cikti.json> [ten_cr_esigi] [koyu_esigi]
import CoreGraphics
import CoreImage
import Foundation
import ImageIO
import Vision

let arg = CommandLine.arguments
guard arg.count >= 3 else {
    FileHandle.standardError.write("Kullanim: YuzIzle <portre.png> <cikti.json> [ten_cr_esigi] [koyu_esigi]\n".data(using: .utf8)!)
    exit(2)
}
let tenCrEsigi = arg.count > 3 ? Double(arg[3]) ?? 140 : 140
let koyuEsigi = arg.count > 4 ? Double(arg[4]) ?? 0.2 : 0.2

guard let kaynak = CGImageSourceCreateWithURL(URL(fileURLWithPath: arg[1]) as CFURL, nil),
      let resim = CGImageSourceCreateImageAtIndex(kaynak, 0, nil) else {
    FileHandle.standardError.write("Resim okunamadi\n".data(using: .utf8)!)
    exit(1)
}
let W = resim.width, H = resim.height
var piksel = [UInt8](repeating: 0, count: W * H * 4)
let renk = CGColorSpace(name: CGColorSpace.sRGB)!
let baglam = CGContext(data: &piksel, width: W, height: H, bitsPerComponent: 8, bytesPerRow: W * 4, space: renk,
                       bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
baglam.draw(resim, in: CGRect(x: 0, y: 0, width: W, height: H))

// Yuz noktalari
let isleyici = VNImageRequestHandler(cgImage: resim, options: [:])
let noktaIstegi = VNDetectFaceLandmarksRequest()
try isleyici.perform([noktaIstegi])
var noktalar: [String: [[Double]]] = [:]
var yuzKutusu: [String: Double] = [:]
if let yuz = noktaIstegi.results?.first, let n = yuz.landmarks {
    let boyut = CGSize(width: W, height: H)
    let bolgeler: [(String, VNFaceLandmarkRegion2D?)] = [
        ("yuzHatti", n.faceContour), ("solGoz", n.leftEye), ("sagGoz", n.rightEye),
        ("solKas", n.leftEyebrow), ("sagKas", n.rightEyebrow), ("burun", n.nose), ("burunSirti", n.noseCrest),
        ("ortaHat", n.medianLine), ("disDudak", n.outerLips), ("icDudak", n.innerLips),
        ("solGozBebegi", n.leftPupil), ("sagGozBebegi", n.rightPupil),
    ]
    for (ad, bolge) in bolgeler {
        guard let b = bolge else { continue }
        noktalar[ad] = b.pointsInImage(imageSize: boyut).map { [Double($0.x), Double(H) - Double($0.y)] }
    }
    let k = yuz.boundingBox
    yuzKutusu = ["x": Double(k.minX) * Double(W), "y": (1 - Double(k.maxY)) * Double(H),
                 "w": Double(k.width) * Double(W), "h": Double(k.height) * Double(H)]
}

// Bolge maskeleri
enum Bolge { case siluet, ten, koyu }
func maske(_ bolge: Bolge) -> [Float] {
    var m = [Float](repeating: 0, count: W * H)
    for i in 0..<(W * H) {
        let a = Double(piksel[i * 4 + 3]) / 255
        if a < 0.5 { continue }
        // premultiplied degerler alfaya bolunur
        let r = Double(piksel[i * 4]) / a, g = Double(piksel[i * 4 + 1]) / a, b = Double(piksel[i * 4 + 2]) / a
        switch bolge {
        case .siluet:
            m[i] = 1
        case .ten:
            let cb = 128 - 0.1687 * r - 0.3313 * g + 0.5 * b
            let cr = 128 + 0.5 * r - 0.4187 * g - 0.0813 * b
            let l = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
            if cr >= tenCrEsigi && cr <= 180 && cb >= 77 && cb <= 130 && l > 0.25 { m[i] = 1 }
        case .koyu:
            let l = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
            if l < koyuEsigi { m[i] = 1 }
        }
    }
    return m
}

// Kutu bulaniklastirma + esik: kucuk delikleri ve gurultuyu temizler
func temizle(_ m: [Float], yaricap: Int) -> [Float] {
    var ara = [Float](repeating: 0, count: W * H)
    var cikti = [Float](repeating: 0, count: W * H)
    let olcek = 1 / Float(2 * yaricap + 1)
    for y in 0..<H {
        var s: Float = 0
        for x in -yaricap...yaricap { s += m[y * W + min(W - 1, max(0, x))] }
        for x in 0..<W {
            ara[y * W + x] = s * olcek
            s += m[y * W + min(W - 1, x + yaricap + 1)] - m[y * W + max(0, x - yaricap)]
        }
    }
    for x in 0..<W {
        var s: Float = 0
        for y in -yaricap...yaricap { s += ara[min(H - 1, max(0, y)) * W + x] }
        for y in 0..<H {
            cikti[y * W + x] = s * olcek > 0.5 ? 1 : 0
            s += ara[min(H - 1, y + yaricap + 1) * W + x] - ara[max(0, y - yaricap) * W + x]
        }
    }
    return cikti
}

// Maskenin en buyuk dis konturu (Vision kontur tespiti), piksel noktalarina cevrilir
func enBuyukKontur(_ m: [Float]) throws -> [[Double]] {
    var gri = m.map { UInt8($0 * 255) }
    let griUzay = CGColorSpaceCreateDeviceGray()
    let b = CGContext(data: &gri, width: W, height: H, bitsPerComponent: 8, bytesPerRow: W, space: griUzay,
                      bitmapInfo: CGImageAlphaInfo.none.rawValue)!
    let griResim = b.makeImage()!
    let istek = VNDetectContoursRequest()
    istek.detectsDarkOnLight = false
    istek.contrastAdjustment = 1
    istek.maximumImageDimension = max(W, H)
    try VNImageRequestHandler(cgImage: griResim, options: [:]).perform([istek])
    guard let g = istek.results?.first else { return [] }
    var enIyi: VNContour?
    var enAlan = 0.0
    for k in g.topLevelContours {
        let p = k.normalizedPoints
        var alan = 0.0
        for i in 0..<p.count {
            let a = p[i], c = p[(i + 1) % p.count]
            alan += Double(a.x * c.y - c.x * a.y)
        }
        if abs(alan) > enAlan { enAlan = abs(alan); enIyi = k }
    }
    guard let secilen = enIyi else { return [] }
    let sade = try secilen.polygonApproximation(epsilon: 0.0015)
    return sade.normalizedPoints.map { [Double($0.x) * Double(W), (1 - Double($0.y)) * Double(H)] }
}

let konturlar: [String: [[Double]]] = [
    "siluet": try enBuyukKontur(temizle(maske(.siluet), yaricap: 4)),
    "ten": try enBuyukKontur(temizle(maske(.ten), yaricap: 9)),
    "koyu": try enBuyukKontur(temizle(maske(.koyu), yaricap: 7)),
]

let bilgi: [String: Any] = ["genislik": W, "yukseklik": H, "yuz": yuzKutusu, "noktalar": noktalar, "konturlar": konturlar]
let json = try JSONSerialization.data(withJSONObject: bilgi, options: [.sortedKeys])
try json.write(to: URL(fileURLWithPath: arg[2]))
print("noktalar:", noktalar.mapValues { $0.count }, "konturlar:", konturlar.mapValues { $0.count })
