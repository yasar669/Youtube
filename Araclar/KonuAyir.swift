// KonuAyir: bir fotograftaki ana konuyu (kisi, nesne) macOS Vision ile arka plandan ayirir.
// Cikti: seffaf arka planli PNG ve yuz kutusu JSON (piksel, sol ust koken).
// Kullanim: KonuAyir <girdi> <cikti.png> [uzun_kenar_piksel]
import CoreImage
import Foundation
import Vision

let argumanlar = CommandLine.arguments
guard argumanlar.count >= 3 else {
    FileHandle.standardError.write("Kullanim: KonuAyir <girdi> <cikti.png> [uzun_kenar_piksel]\n".data(using: .utf8)!)
    exit(2)
}
let girdi = URL(fileURLWithPath: argumanlar[1])
let cikti = URL(fileURLWithPath: argumanlar[2])
let uzunKenar = argumanlar.count > 3 ? Double(argumanlar[3]) ?? 0 : 0

guard let kaynak = CIImage(contentsOf: girdi, options: [.applyOrientationProperty: true]) else {
    FileHandle.standardError.write("Resim okunamadi\n".data(using: .utf8)!)
    exit(1)
}
let isleyici = VNImageRequestHandler(ciImage: kaynak, options: [:])
let maskeIstegi = VNGenerateForegroundInstanceMaskRequest()
let yuzIstegi = VNDetectFaceRectanglesRequest()
try isleyici.perform([maskeIstegi, yuzIstegi])

guard let gozlem = maskeIstegi.results?.first else {
    FileHandle.standardError.write("Konu bulunamadi\n".data(using: .utf8)!)
    exit(1)
}
let maskeTampon = try gozlem.generateScaledMaskForImage(forInstances: gozlem.allInstances, from: isleyici)
let maske = CIImage(cvPixelBuffer: maskeTampon)

// Maskeyi alfa olarak uygula
let seffaf = CIImage(color: .clear).cropped(to: kaynak.extent)
let filtre = CIFilter(name: "CIBlendWithMask")!
filtre.setValue(kaynak, forKey: kCIInputImageKey)
filtre.setValue(seffaf, forKey: kCIInputBackgroundImageKey)
filtre.setValue(maske, forKey: kCIInputMaskImageKey)
var sonuc = filtre.outputImage!

var olcek = 1.0
if uzunKenar > 0 {
    olcek = min(1.0, uzunKenar / max(kaynak.extent.width, kaynak.extent.height))
    if olcek < 1.0 {
        let lanczos = CIFilter(name: "CILanczosScaleTransform")!
        lanczos.setValue(sonuc, forKey: kCIInputImageKey)
        lanczos.setValue(olcek, forKey: kCIInputScaleKey)
        lanczos.setValue(1.0, forKey: kCIInputAspectRatioKey)
        sonuc = lanczos.outputImage!
    }
}

let baglam = CIContext()
let renkUzayi = CGColorSpace(name: CGColorSpace.sRGB)!
try baglam.writePNGRepresentation(of: sonuc, to: cikti, format: .RGBA8, colorSpace: renkUzayi)

// Yuz kutulari: Vision normalize ve sol alt kokenli verir; piksel ve sol ust kokene cevrilir
let genislik = Double(kaynak.extent.width) * olcek
let yukseklik = Double(kaynak.extent.height) * olcek
let yuzler: [[String: Double]] = (yuzIstegi.results ?? []).map { y in
    let k = y.boundingBox
    return [
        "x": Double(k.minX) * genislik,
        "y": (1.0 - Double(k.maxY)) * yukseklik,
        "w": Double(k.width) * genislik,
        "h": Double(k.height) * yukseklik,
    ]
}
let bilgi: [String: Any] = ["genislik": genislik, "yukseklik": yukseklik, "yuzler": yuzler]
let json = try JSONSerialization.data(withJSONObject: bilgi, options: [.prettyPrinted, .sortedKeys])
try json.write(to: cikti.deletingPathExtension().appendingPathExtension("json"))
print(String(data: json, encoding: .utf8)!)
