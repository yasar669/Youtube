// KarikaturUret: Apple Image Playground (tamamen cihaz uzerinde calisan uretim) ile bir portre
// fotografindan kisiye benzeyen karikatur uretir; fotograf bilgisayardan disari cikmaz.
// Stiller: animation (3B animasyon filmi karikaturu), illustration (2B cizim), sketch (karakalem).
// Kullanim: KarikaturUret <girdi> <cikti_oneki> <animation|illustration|sketch> [adet=4] ["Ingilizce aciklama"]
// Cikti: <cikti_oneki>01.png, <cikti_oneki>02.png ...
import CoreGraphics
import CoreImage
import Foundation
import ImageIO
import ImagePlayground
import UniformTypeIdentifiers

@main
struct KarikaturUret {
    static func dur(_ mesaj: String, _ kod: Int32 = 1) -> Never {
        FileHandle.standardError.write((mesaj + "\n").data(using: .utf8)!)
        exit(kod)
    }

    static func main() async {
        let arg = CommandLine.arguments
        guard arg.count >= 4 else {
            dur("Kullanim: KarikaturUret <girdi> <cikti_oneki> <animation|illustration|sketch> [adet] [aciklama]", 2)
        }
        let onek = arg[2]
        let adet = arg.count > 4 ? Int(arg[4]) ?? 4 : 4
        let aciklama = arg.count > 5 ? arg[5] : nil
        let stil: ImagePlaygroundStyle
        switch arg[3] {
        case "animation": stil = .animation
        case "illustration": stil = .illustration
        case "sketch": stil = .sketch
        default: dur("Bilinmeyen stil: \(arg[3])", 2)
        }

        // Fotograf yonu (EXIF) uygulanir ve uzun kenar 2048 piksele indirilir
        guard var ci = CIImage(contentsOf: URL(fileURLWithPath: arg[1]), options: [.applyOrientationProperty: true]) else {
            dur("Resim okunamadi")
        }
        let olcek = min(1.0, 2048 / Double(max(ci.extent.width, ci.extent.height)))
        if olcek < 1 { ci = ci.transformed(by: CGAffineTransform(scaleX: olcek, y: olcek)) }
        let srgb = CGColorSpace(name: CGColorSpace.sRGB)!
        guard let resim = CIContext().createCGImage(ci, from: ci.extent.integral, format: .RGBA8, colorSpace: srgb) else {
            dur("Resim islenemedi")
        }

        do {
            let uretici = try await ImageCreator()
            print("Kullanilabilir stiller: \(uretici.availableStyles.map(\.id))")
            var kavramlar: [ImagePlaygroundConcept] = [.image(resim)]
            if let a = aciklama { kavramlar.append(.text(a)) }
            var sira = 0
            for try await sonuc in uretici.images(for: kavramlar, style: stil, limit: adet) {
                sira += 1
                let url = URL(fileURLWithPath: onek + String(format: "%02d", sira) + ".png")
                guard let hedef = CGImageDestinationCreateWithURL(url as CFURL, UTType.png.identifier as CFString, 1, nil) else {
                    dur("Cikti olusturulamadi: \(url.path)")
                }
                CGImageDestinationAddImage(hedef, sonuc.cgImage, nil)
                if !CGImageDestinationFinalize(hedef) { dur("PNG yazilamadi: \(url.path)") }
                print("Yazildi: \(url.path) (\(sonuc.cgImage.width)x\(sonuc.cgImage.height))")
            }
        } catch let hata as ImageCreator.Error {
            dur("Image Playground hatasi: \(hata) - \(hata.localizedDescription)")
        } catch {
            dur("Hata: \(error)")
        }
    }
}
