# Iran-Irak Savasi: ekran yazilari ve Turkceleri (Kural 11). Video anlatimsizdir; PDF ekran yazilarinin, yil kartlarinin ve
# konusma balonlarinin zaman damgali cevirisidir. Zamanlar Remotion Plan.ts'deki muzik izgarasindan gelir (130 BPM; olcu basi
# o(k) = -0.049 + k x 1.84615; video 0. saniye = sarki 0:00). Ingilizce metinler Remotion/Kaynak/Videolar/IranIrakSavasi/Metin.ts
# ile aynidir; olgular ../Arastirma/Kaynaklar.md.
# Kullanim (video klasorunden): python3 Senaryo/EkranYazilari.py  (EkranYazilari.json ve EkranZamanlama.json yazar)
# Sonra: python3 Yayin/YayinMetni.py (TurkceEkler.json) ve
#        python3 -I ../../../Araclar/TurkceMetin.py --senaryo Senaryo/EkranYazilari.json --zamanlama Senaryo/EkranZamanlama.json
#        --ekler Senaryo/TurkceEkler.json --cikti Cikti/IranIrakSavasiTurkceMetin.pdf
import json
from pathlib import Path

VURUS = 60 / 130
o = lambda k: round(-0.049 + k * 4 * VURUS, 3)
v = lambda n: round(-0.049 + n * VURUS, 3)
SURE = o(14)

BOLUMLER = {
	'Giris': 'Açılış: toplar ülkelerinin üstünde',
	'Anlasma': '1975: Cezayir Anlaşması',
	'Yirtik': '1980: anlaşma yırtılır',
	'Savas': '1980-1988: sekiz yıl savaş',
	'Kuveyt': '1990: Kuveyt ve mektup',
	'Abd': '1991: Amerika gelir',
	'Kapanis': 'Kapanış',
}

# (id, bolum, zaman, Ingilizce, Turkce)
SAHNELER = [
	('E01', 'Giris', 0.0, 'Iraq tore up this border, / then fought 8 years. / SHATT AL-ARAB',
	 'Irak bu sınırı yırttı, / sonra 8 yıl savaştı. / ŞATTÜLARAP (kanca; uydu haritasında Irak, İran ve Kuveyt topları kendi ülkelerinin üstünde duruyor, yalnızca göz kırpıyor; bir ok Şattülarap\'taki sınırı gösterir. İkinci ölçüden itibaren toplar müziğin ritmiyle dalgalanır ve ülkeler vuruş vuruş bayraklarıyla dolar: İran 1980 öncesi olduğu için Şah dönemi Aslan ve Güneş bayrağıyla, Irak 1963-1991 üç yıldızlı bayrağıyla)'),
	('E02', 'Anlasma', o(2) + 0.1, '1975 / border: middle of the river',
	 '1975 / sınır: nehrin ortası (6 Mart 1975 Cezayir Anlaşması ve 13 Haziran 1975 Bağdat antlaşması, Şattülarap sınırını talveg, yani ana seyir kanalının orta çizgisi olarak belirledi; karşılığında İran Iraklı Kürtlere desteği kesti. Nehrin yalnızca alt yarısı sınırdır, üst kesimi Irak içindedir)'),
	('E03', 'Anlasma', v(10), 'IRAQ: “Deal.” / IRAN: “Deal.”', 'IRAK: “Anlaştık.” / İRAN: “Anlaştık.” (konuşmalar kurgusaldır, olaylar gerçektir)'),
	('E04', 'Yirtik', o(3), '1980 / Iraq tears up the deal',
	 '1980 / Irak anlaşmayı yırtar (17 Eylül 1980: Saddam Hüseyin Irak Ulusal Meclisi\'ndeki konuşmasında anlaşmayı geçersiz ilan etti ve Irak televizyonunda bir kopyasını yırttı; nehirdeki sınır çizgisi ortadan yırtılır. İran bu sahneden itibaren 29 Temmuz 1980\'de kabul edilen bugünkü bayrağıyla görünür)'),
	('E05', 'Yirtik', v(14) + 0.15, 'IRAQ: “All mine.”', 'IRAK: “Hepsi benim.” (Irak Şattülarap\'ın tamamını istiyordu)'),
	('E06', 'Savas', o(4), '1980 ... 1987 / eight years of war',
	 '1980 ... 1987 / sekiz yıllık savaş (Irak 22 Eylül 1980\'de İran\'a saldırdı; yıl sayacı vuruşlarla ilerler ve İran-Irak sınırı bir cephe gibi önce İran\'a (1980-81, Hürremşehr düştü), sonra Irak\'a doğru (1982\'den itibaren İran savaşı Irak topraklarına taşıdı) bükülür; cephe hareketi temsilidir. Savaşın tek nedeni Şattülarap değildi; Huzistan ve devrim korkusu da etkendi)'),
	('E07', 'Savas', o(5), '1988 / ceasefire',
	 '1988 / ateşkes (BM Güvenlik Konseyi\'nin 598 sayılı kararı; ateşkes 20 Ağustos 1988\'de yürürlüğe girdi. Sınırlar büyük ölçüde değişmedi, ancak Irak bazı İran topraklarını Ağustos 1990\'a kadar elinde tuttu. Yüz binlerce kişi öldü, tahminler çok farklıdır)'),
	('E08', 'Kuveyt', o(6), '1990 / Iraq invades Kuwait',
	 '1990 / Irak Kuveyt\'i işgal eder (2 Ağustos 1990. Kuveyt işgalcinin, yani Irak\'ın bayrağıyla dolar, Kuveyt topu Suudi Arabistan\'a kaçar)'),
	('E09', 'Kuveyt', o(7), 'AUG 1990 / Iraq accepts the 1975 line / IRAQ: “Keep your half.”',
	 'AĞUSTOS 1990 / Irak 1975 sınırını kabul eder / IRAK: “Yarısı senin olsun.” (14 Ağustos 1990 tarihli mektupla Saddam Hüseyin, İran Cumhurbaşkanı Rafsancani\'ye 1975 anlaşmasını barışın temeli olarak kabul ettiğini, işgal ettiği İran topraklarından çekileceğini ve esirlerin değişileceğini yazdı. İki hafta önce, 30 Temmuz\'da, hâlâ nehrin tamamını istiyordu. Mektup Irak topundan İran topuna uçar ve nehirdeki sınır yeniden parlar; bu sırada Amerika\'nın gölgesi büyür)'),
	('E10', 'Abd', o(8), '1991 / US-led coalition',
	 '1991 / ABD liderliğindeki koalisyon (17 Ocak 1991\'de Çöl Fırtınası başladı; ABD Dışişleri Bakanlığı Tarih Ofisi\'ne göre 34 ülke. Amerika topu, şarkıda bas ve davulun girdiği anda, kanalın bas katmanının darbesiyle birlikte Suudi Arabistan\'a iner. Irak bu sahneden itibaren Ocak 1991\'de "Allahu Ekber" yazısı eklenen bayrağıyla görünür)'),
	('E11', 'Abd', round(o(9) + 3 * VURUS, 3), 'KUWAIT: “I\'m back.”',
	 'KUVEYT: “Geri döndüm.” (Kuveyt 26-27 Şubat 1991\'de kurtarıldı; ülke vuruş vuruş kendi bayrağına döner, Irak topu kuzeye çekilir)'),
	('E12', 'Kapanis', o(11), 'IRAN: “So... back to 1975?”', 'İRAN: “Yani... 1975\'e geri mi döndük?” (nehirdeki 1975 sınırı yeniden parlar)'),
	('E13', 'Kapanis', o(12), '8 years. / Same line.', '8 yıl. / Aynı çizgi. (savaştan ve 1990 mektubundan sonra sınır yine 1975\'teki çizgidir)'),
]

sahneler = [{'id': i, 'bolum': bo, 'cumleler': [en], 'tr': [tr]} for i, bo, _z, en, tr in SAHNELER]
Path(__file__).with_name('EkranYazilari.json').write_text(
	json.dumps({'baslik': 'Iraq Tore Up a Border Deal, Then Accepted It Again', 'bolumAdlari': BOLUMLER, 'sahneler': sahneler}, ensure_ascii=False, indent=1),
	encoding='utf-8',
)
zaman = []
for k, (i, _bo, z, en, _tr) in enumerate(SAHNELER):
	son = min(SAHNELER[k + 1][2] if k + 1 < len(SAHNELER) else SURE, z + 1.6)
	zaman.append({'id': i, 'bas': z, 'cumleler': [{'metin': en, 'bas': z, 'son': round(son, 3)}], 'son': round(son, 3)})
Path(__file__).with_name('EkranZamanlama.json').write_text(json.dumps({'toplam': SURE, 'sahneler': zaman}, ensure_ascii=False, indent=1), encoding='utf-8')
print(f'{len(SAHNELER)} ekran yazisi, sure {SURE} sn')
