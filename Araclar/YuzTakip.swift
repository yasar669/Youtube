// YuzTakip: bir videodaki yuzleri ve ust beden kutularini zamana gore cikarir (ortak arac, Kural 9).
// Cekilmis konusma, roportaj veya sahne goruntusunde kadraji konusan kisiye kilitlemek (dinamik kirpma, yakinlastirma)
// icin kullanilir. Videonun yon bilgisi (telefonla dikey cekim, preferredTransform) uygulanir; kutular videonun
// oynatildigi dik goruntu uzerinde, piksel cinsinden ve sol ust kokenlidir.
// Cikti JSON:
//   {"genislik": 576, "yukseklik": 1024, "fps": 31.58, "sure": 313.0,
//    "ornekler": [{"t": 0.0, "yuzler": [{"x":..,"y":..,"w":..,"h":..,"guven":..}], "bedenler": [{"x":..,"y":..,"w":..,"h":..}]}]}
// Kullanim: YuzTakip <video> <cikti.json> [ornek_fps=10]
// Derleme: Araclar/Derle.sh YuzTakip
import AVFoundation
import CoreImage
import Foundation
import ImageIO
import Vision

let arg = CommandLine.arguments
guard arg.count >= 3 else {
    FileHandle.standardError.write("Kullanim: YuzTakip <video> <cikti.json> [ornek_fps=10]\n".data(using: .utf8)!)
    exit(2)
}
let ornekFps = arg.count > 3 ? Double(arg[3]) ?? 10 : 10

let varlik = AVURLAsset(url: URL(fileURLWithPath: arg[1]))
let sema = DispatchSemaphore(value: 0)
var izOpt: AVAssetTrack?
var sureSn = 0.0
var donusum = CGAffineTransform.identity
var dogalBoyut = CGSize.zero
var kareHizi: Float = 30
Task {
    izOpt = try? await varlik.loadTracks(withMediaType: .video).first
    sureSn = (try? await varlik.load(.duration))?.seconds ?? 0
    if let iz = izOpt {
        donusum = (try? await iz.load(.preferredTransform)) ?? .identity
        dogalBoyut = (try? await iz.load(.naturalSize)) ?? .zero
        kareHizi = (try? await iz.load(.nominalFrameRate)) ?? 30
    }
    sema.signal()
}
sema.wait()
guard let iz = izOpt else {
    FileHandle.standardError.write("Videoda goruntu izi yok\n".data(using: .utf8)!)
    exit(1)
}

// preferredTransform -> Vision yonu ve dik goruntu boyutu
let yon: CGImagePropertyOrientation
switch (Int(donusum.a.rounded()), Int(donusum.b.rounded()), Int(donusum.c.rounded()), Int(donusum.d.rounded())) {
case (0, 1, -1, 0): yon = .right
case (0, -1, 1, 0): yon = .left
case (-1, 0, 0, -1): yon = .down
default: yon = .up
}
let dik = (yon == .right || yon == .left)
let W = Double(dik ? dogalBoyut.height : dogalBoyut.width)
let H = Double(dik ? dogalBoyut.width : dogalBoyut.height)

guard let okuyucu = try? AVAssetReader(asset: varlik) else {
    FileHandle.standardError.write("Video okunamadi\n".data(using: .utf8)!)
    exit(1)
}
let cikis = AVAssetReaderTrackOutput(track: iz, outputSettings: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA])
cikis.alwaysCopiesSampleData = false
okuyucu.add(cikis)
okuyucu.startReading()

func kutu(_ n: CGRect) -> [String: Double] {
    // Vision: normalize, sol alt koken -> piksel, sol ust koken
    let x = Double(n.minX) * W, w = Double(n.width) * W
    let h = Double(n.height) * H, y = (1 - Double(n.maxY)) * H
    return ["x": (x * 10).rounded() / 10, "y": (y * 10).rounded() / 10, "w": (w * 10).rounded() / 10, "h": (h * 10).rounded() / 10]
}

var ornekler: [[String: Any]] = []
var sonrakiZaman = 0.0
let adim = 1.0 / ornekFps
while let ornek = cikis.copyNextSampleBuffer() {
    let t = CMSampleBufferGetPresentationTimeStamp(ornek).seconds
    guard t + 1e-6 >= sonrakiZaman, let tampon = CMSampleBufferGetImageBuffer(ornek) else { continue }
    sonrakiZaman += adim
    while sonrakiZaman <= t { sonrakiZaman += adim }
    let yuzIstek = VNDetectFaceRectanglesRequest()
    let bedenIstek = VNDetectHumanRectanglesRequest()
    bedenIstek.upperBodyOnly = true
    let isleyici = VNImageRequestHandler(cvPixelBuffer: tampon, orientation: yon, options: [:])
    try? isleyici.perform([yuzIstek, bedenIstek])
    let yuzler: [[String: Double]] = (yuzIstek.results ?? []).map { r in
        var k = kutu(r.boundingBox)
        k["guven"] = (Double(r.confidence) * 1000).rounded() / 1000
        return k
    }
    let bedenler: [[String: Double]] = (bedenIstek.results ?? []).map { kutu($0.boundingBox) }
    ornekler.append(["t": (t * 1000).rounded() / 1000, "yuzler": yuzler, "bedenler": bedenler])
}

let sonuc: [String: Any] = ["genislik": W, "yukseklik": H, "fps": Double(kareHizi), "sure": sureSn, "ornekler": ornekler]
let veri = try! JSONSerialization.data(withJSONObject: sonuc, options: [.sortedKeys])
try! veri.write(to: URL(fileURLWithPath: arg[2]))
let yuzlu = ornekler.filter { !(($0["yuzler"] as? [Any]) ?? []).isEmpty }.count
print("\(ornekler.count) ornek, \(yuzlu) tanesinde yuz bulundu (\(Int(W))x\(Int(H)), \(String(format: "%.2f", kareHizi)) fps)")
