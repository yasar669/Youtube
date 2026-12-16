// Tum kompozisyonlarin kaydi. Kimlik tasarimlari tek kare (Still) olarak tanimlanir.
import React from 'react';
import {Still, staticFile} from 'remotion';
import {ProfilResmi, ProfilResmiProps} from './Kimlik/ProfilResmi';
import Portre03 from '../Public/Kanal/Portre03.json';
import Portre05 from '../Public/Kanal/Portre05.json';
import Izleme03 from '../Public/Kanal/Portre03Izleme.json';
import Izleme05 from '../Public/Kanal/Portre05Izleme.json';
import {IzlemeGorunumu, IzlemeVerisi} from './Ortak/IzlemeGorunumu';
import {AbsoluteFill} from 'remotion';
import {CizgiKarakter, CizgiKarakterProps, gozHattiAcisi} from './Ortak/CizgiKarakter';
import {karakterYasar, renklerYasar} from './Kimlik/KarakterYasar';
import Portre04Rotus from '../Public/Kanal/Portre04Rotus.json';
import ProfilKarikatur from '../Public/Kanal/ProfilKarikatur.json';
import {DogalAyari} from './Ortak/PortreStilleri';
import {OrtakOrnekler} from './Ortak/Video/Ornekler';
import {LidyaKompozisyonlari} from './Videolar/LidyaSikkeleri/Video';
import {AlmanyaKompozisyonlari} from './Videolar/AlmanyaTarihi/Video';
import {EkmekKompozisyonlari} from './Videolar/Hiperenflasyon1923/Video';
import {GoldenBrownKompozisyonlari} from './Videolar/GoldenBrown/Video';
import {AfrikaKompozisyonlari} from './Videolar/AfrikaBagimsizligi/Video';
import {FransaKompozisyonlari} from './Videolar/FransaTarihi/Video';
import {NormandiyaKompozisyonlari} from './Videolar/NormandiyaCikarmasi/Video';
import {TurkiyeKompozisyonlari} from './Videolar/TurkiyeTarihi/Video';
import {KoreKompozisyonlari} from './Videolar/KoreSavasi/Video';
import {KoreShortsKompozisyonu} from './Videolar/KoreSavasi/Shorts';
import {KoreShortsEkKompozisyonlari} from './Videolar/KoreSavasi/ShortsEk';
import {KorfezKompozisyonlari} from './Videolar/KorfezSavaslari/Video';
import {YhpKompozisyonu} from './Videolar/YhpAdaletinUfku/Video';
import {HabatRiyahKompozisyonlari} from './Videolar/HabatRiyah/Video';
import {ImparatorlukKompozisyonlari} from './Videolar/ImparatorlukYarisi/Video';
import {BayrakCizimKompozisyonlari} from './Ortak/Video/BayrakCizimleri';
import {EnZenginKompozisyonlari} from './Videolar/EnZenginImparatorluk/Video';
import {IkinciDunyaSavasiKompozisyonlari} from './Videolar/IkinciDunyaSavasi/Video';
import {MoskovaKapisiKompozisyonlari} from './Videolar/MoskovaKapisi/Video';
import {GronlandPazarligiKompozisyonlari} from './Videolar/GronlandPazarligi/Video';
import {IranIrakSavasiKompozisyonlari} from './Videolar/IranIrakSavasi/Video';
import {RomaGeriDonuyorKompozisyonlari} from './Videolar/RomaGeriDonuyor/Video';
import {BirinciDunyaSavasiKompozisyonlari} from './Videolar/BirinciDunyaSavasi/Video';
import {OsmanliGeriDonuyorKompozisyonlari} from './Videolar/OsmanliGeriDonuyor/Video';
import {MogolImparatorluguKompozisyonlari} from './Videolar/MogolImparatorlugu/Video';
import {NapolyonKompozisyonlari} from './Videolar/Napolyon/Video';
import {CountryballDemoKompozisyonlari} from './Videolar/CountryballDemo/Video';

// Rotuslu fotograf (Araclar/PortreRotus): goz ortasi yatayda merkeze alinir, gozler dairenin %41 hizasina gelir
const fotoKadraj = (bilgi: typeof Portre04Rotus, kaynak: string, yuzGenislikOrani: number, merkezY: number) => {
	const yuz = bilgi.yuzler[0];
	const gozOrtaX = (bilgi.gozler[0][0] + bilgi.gozler[1][0]) / 2;
	const kayma = ((gozOrtaX - (yuz.x + yuz.w / 2)) * yuzGenislikOrani) / yuz.w;
	return {kaynak, yuz, yuzGenislikOrani, merkezX: 0.5 - kayma, merkezY};
};
const foto = fotoKadraj(Portre04Rotus, staticFile('Kanal/Portre04Rotus.png'), 0.44, 0.545);
const fotoRenk: DogalAyari = {tur: 'Dogal', pozlama: 1.02, kontrast: 0.22, doygunluk: 1.04, sicaklik: 0.3, golgeKaldir: 0.02};
const vinyet = (renk: string) => `radial-gradient(circle at 50% 44%, rgba(0,0,0,0) 56%, ${renk} 100%)`;

// Petrol mavisi: sakin ve guven veren; gozlerin ve kazagin tonuyla uyumlu
const fotoPetrol: ProfilResmiProps = {
	zemin: 'radial-gradient(circle at 50% 32%, #6AA3B5 0%, #33697B 36%, #183C4B 68%, #0F2834 100%)',
	icYaricap: 0.5,
	tasma: false,
	halkalar: [],
	ustKatman: vinyet('rgba(4, 14, 20, 0.34)'),
	portre: {...foto, stil: fotoRenk, filtre: 'drop-shadow(0 12px 22px rgba(0, 0, 0, 0.35))'},
};

// Sicak kum: arsiv ve parsomen cagrisimi; koyu sac acik zeminden net ayrisir
const fotoKum: ProfilResmiProps = {
	zemin: 'radial-gradient(circle at 50% 32%, #F6EAD0 0%, #DFC89C 42%, #B38D58 100%)',
	icYaricap: 0.5,
	tasma: false,
	halkalar: [],
	ustKatman: vinyet('rgba(60, 38, 12, 0.3)'),
	portre: {...foto, stil: fotoRenk, filtre: 'drop-shadow(0 14px 26px rgba(70, 45, 15, 0.38))'},
};

// Gece laciverti: sinematik dusuk anahtar isik, basin arkasinda sicak bir isik halesi
const fotoGece: ProfilResmiProps = {
	zemin:
		'radial-gradient(circle at 50% 30%, rgba(255, 190, 120, 0.3) 0%, rgba(255, 190, 120, 0) 40%), ' +
		'radial-gradient(circle at 50% 34%, #34497A 0%, #1B2848 42%, #0C1226 100%)',
	icYaricap: 0.5,
	tasma: false,
	halkalar: [],
	ustKatman: vinyet('rgba(2, 4, 12, 0.4)'),
	portre: {...foto, stil: {...fotoRenk, kontrast: 0.28}, filtre: 'drop-shadow(0 12px 24px rgba(0, 0, 0, 0.45))'},
};

// Karikatur (Araclar/KarikaturYerel ile uretildi, Araclar/PortreRotus ile rotussuz zeminden ayrildi):
// fotograf varyantlariyla ayni zemin, vinyet ve golge; renkler notr birakilir
const karikatur = fotoKadraj(ProfilKarikatur, staticFile('Kanal/ProfilKarikatur.png'), 0.44, 0.545);
const karikaturRenk: DogalAyari = {tur: 'Dogal', pozlama: 1, kontrast: 0.06, doygunluk: 1, sicaklik: 0, golgeKaldir: 0};
const karikaturVaryanti = (temel: ProfilResmiProps): ProfilResmiProps => ({
	...temel,
	portre: {...karikatur, stil: karikaturRenk, filtre: temel.portre?.filtre},
});

// Kadraj: yuz buyuk tutulur ve fotografin kesik yan kenarlari dairenin disinda kalacak sekilde ortalanir
const yuz = Portre03.yuzler[0];
const yuzGenislikOrani = 0.46;
const olcek = (800 * yuzGenislikOrani) / yuz.w;
const resimMerkezSapma = (Portre03.genislik / 2 - (yuz.x + yuz.w / 2)) * olcek;
const kadraj = {
	kaynak: staticFile('Kanal/Portre03.png'),
	yuz,
	yuzGenislikOrani,
	merkezX: 0.5 - resimMerkezSapma / 800,
	merkezY: 0.59,
};

// Banknot gravuru: koyu sikke kenari (boncuk dizili), krem ic dairede gravur portre
const gravur: ProfilResmiProps = {
	zemin: '#1D3B30',
	icZemin: '#EDE3C8',
	icYaricap: 0.41,
	tasma: false,
	halkalar: [{yaricap: 0.468, kalinlik: 3, renk: '#EDE3C8'}],
	boncukHalka: {yaricap: 0.438, adet: 60, boyut: 5, renk: '#EDE3C8'},
	portre: {
		...kadraj,
		stil: {
			tur: 'Gravur', murekkep: '#1D3B30', kagit: '#EDE3C8', periyot: 9, dalgaGenlik: 3, dalgaBoyu: 140,
			kabartma: 1.5, kontrast: 1.45, gama: 1.1, caprazEsik: 0.3, enKalin: 0.8, cizgiSigma: 1.4, cizgiEsik: 0.025,
			silueKalinlik: 0, altSolma: {bas: 0.7, son: 0.9},
		},
	},
};

// Iki tonlu portre: altin zemin, lacivert ve krem tonlar
const duotone: ProfilResmiProps = {
	zemin: '#D9A441',
	icYaricap: 0.44,
	tasma: true,
	halkalar: [{yaricap: 0.44, kalinlik: 8, renk: '#0F1A33'}],
	portre: {
		...kadraj,
		stil: {
			tur: 'Duotone', golge: '#0F1A33', orta: '#5B6E99', isik: '#F6E2B3', kontrast: 1.5, gama: 1,
			parlaklikKaydir: 0.02, silueRengi: '#0F1A33', silueKalinlik: 8,
		},
	},
};

// Cizgi karakter: karikatur abartmasi ve kadraj
const karakter: Omit<CizgiKarakterProps, 'genislik' | 'yukseklik'> = {
	tasarim: karakterYasar,
	renkler: renklerYasar,
	kontur: 8.5,
	gozBuyutme: 1.15,
	gozAciklik: 1.7,
	kafaBuyutme: 1,
	kafaDondurme: -gozHattiAcisi(karakterYasar.noktalar),
	kasKalinlik: 1.1,
	sakalOpaklik: 0,
	kulaklikGoster: false,
	yuzGenislikOrani: 0.42,
	merkezX: 0.48,
	merkezY: 0.56,
};

const profilKarakter: ProfilResmiProps = {
	zemin: '#2D6A86',
	icYaricap: 0.5,
	tasma: false,
	halkalar: [],
	karakter,
};

// Hafif sakalli varyant (kanal sahibinin bugunku gorunumu)
const profilKarakterSakalli: ProfilResmiProps = {...profilKarakter, karakter: {...karakter, sakalOpaklik: 0.24}};

// Hizalama kontrolu: karakter yari saydam olarak fotografin ustunde
const KarakterKontrol: React.FC<{referansOpaklik: number; karakterOpaklik: number}> = ({referansOpaklik, karakterOpaklik}) => (
	<AbsoluteFill style={{backgroundColor: '#5A6066'}}>
		<CizgiKarakter
			{...karakter} kafaBuyutme={1} kafaDondurme={0} genislik={1000} yukseklik={1000} yuzGenislikOrani={0.42} merkezY={0.5}
			referans={staticFile('Kanal/Portre05.png')} referansGenislik={Portre05.genislik} referansYukseklik={Portre05.yukseklik}
			referansOpaklik={referansOpaklik} karakterOpaklik={karakterOpaklik} izgara
		/>
	</AbsoluteFill>
);

export const Kok: React.FC = () => (
	<>
		<Still id="ProfilFotoPetrol" component={ProfilResmi} width={800} height={800} defaultProps={fotoPetrol} />
		<Still id="ProfilFotoKum" component={ProfilResmi} width={800} height={800} defaultProps={fotoKum} />
		<Still id="ProfilFotoGece" component={ProfilResmi} width={800} height={800} defaultProps={fotoGece} />
		<Still id="ProfilKarikaturPetrol" component={ProfilResmi} width={800} height={800} defaultProps={karikaturVaryanti(fotoPetrol)} />
		<Still id="ProfilKarikaturKum" component={ProfilResmi} width={800} height={800} defaultProps={karikaturVaryanti(fotoKum)} />
		<Still id="ProfilKarikaturGece" component={ProfilResmi} width={800} height={800} defaultProps={karikaturVaryanti(fotoGece)} />
		<Still id="ProfilKarakter" component={ProfilResmi} width={800} height={800} defaultProps={profilKarakter} />
		<Still id="ProfilKarakterSakalli" component={ProfilResmi} width={800} height={800} defaultProps={profilKarakterSakalli} />
		<Still id="KontrolKarakter" component={KarakterKontrol} width={1000} height={1000} defaultProps={{referansOpaklik: 0.55, karakterOpaklik: 0.85}} />
		<Still id="KontrolIzleme05" component={IzlemeGorunumu} width={1000} height={989}
			defaultProps={{izleme: Izleme05 as unknown as IzlemeVerisi, referans: staticFile('Kanal/Portre05.png'), olcek: 0.5}} />
		<Still id="KontrolIzleme" component={IzlemeGorunumu} width={750} height={1000}
			defaultProps={{izleme: Izleme03 as unknown as IzlemeVerisi, referans: staticFile('Kanal/Portre03.png'), olcek: 0.5}} />
		<Still id="ProfilGravur" component={ProfilResmi} width={800} height={800} defaultProps={gravur} />
		<Still id="ProfilDuotone" component={ProfilResmi} width={800} height={800} defaultProps={duotone} />
		<OrtakOrnekler />
		<LidyaKompozisyonlari />
		<AlmanyaKompozisyonlari />
		<EkmekKompozisyonlari />
		<GoldenBrownKompozisyonlari />
		<AfrikaKompozisyonlari />
		<FransaKompozisyonlari />
		<TurkiyeKompozisyonlari />
		<NormandiyaKompozisyonlari />
		<KoreKompozisyonlari />
		<KoreShortsKompozisyonu />
		<KoreShortsEkKompozisyonlari />
		<KorfezKompozisyonlari />
		<YhpKompozisyonu />
		<HabatRiyahKompozisyonlari />
		<ImparatorlukKompozisyonlari />
		<EnZenginKompozisyonlari />
		<IkinciDunyaSavasiKompozisyonlari />
		<MoskovaKapisiKompozisyonlari />
		<GronlandPazarligiKompozisyonlari />
		<IranIrakSavasiKompozisyonlari />
		<RomaGeriDonuyorKompozisyonlari />
		<BirinciDunyaSavasiKompozisyonlari />
		<OsmanliGeriDonuyorKompozisyonlari />
		<MogolImparatorluguKompozisyonlari />
		<NapolyonKompozisyonlari />
		<CountryballDemoKompozisyonlari />
		<BayrakCizimKompozisyonlari />
	</>
);
