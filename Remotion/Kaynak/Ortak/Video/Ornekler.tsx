// Ortak video bilesenlerinin deneme kompozisyonlari (altyapi testi; videolara girmez)
import React from 'react';
import {Folder, Composition} from 'remotion';
import {Kagit} from './Kagit';
import {Harita, HaritaVerisi} from './Harita';
import {renkler, VIDEO} from './Kimlik';
import DoguAkdeniz from '../../../Public/Ortak/Harita/DoguAkdeniz.json';
import {ZamanCizelgesi} from './ZamanCizelgesi';
import {MetinKarti} from './MetinKarti';
import {SayiKarti} from './SayiKarti';

const veri = DoguAkdeniz as unknown as HaritaVerisi;

const ZamanDeneme: React.FC = () => (
	<Kagit>
		<ZamanCizelgesi
			baslik="THE MERMNAD KINGS"
			aralik={[{kare: 0, deger: [-720, -520]}]}
			adim={50}
			olaylar={[
				{yil: -680, etiket: 'Gyges', alt: 'deneme', bas: 30},
				{yil: -600, etiket: 'First coins', alt: 'c. 600 BC', bas: 40, vurgu: true},
				{yil: -546, etiket: 'Fall of Sardis', bas: 50},
			]}
		/>
	</Kagit>
);

const MetinDeneme: React.FC = () => (
	<Kagit>
		<MetinKarti ust="CHAPTER ONE" satirlar={['The first to strike', 'coins of gold and silver']} alt="Herodotus, Histories 1.94" vurguKelimeler={['gold', 'silver']} />
	</Kagit>
);

const SayiDeneme: React.FC = () => (
	<Kagit>
		<SayiKarti sayi={14.1} ondalik={1} sonEk=" g" etiket="weight of one stater" not="ESTIMATE" />
	</Kagit>
);

const HaritaDeneme: React.FC = () => (
	<Kagit>
		<Harita
			veri={veri}
			nehirler={['Kiz?lirmak', 'Byk Menderes']}
			kamera={[
				{kare: 0, deger: [31, 38.6, 1.6]},
				{kare: 90, deger: [28.1, 38.3, 4.2]},
			]}
			bolgeler={[
				{
					poligon: [[26.2, 39.9], [29.5, 41.1], [31.5, 41.2], [34.5, 41.6], [35.6, 41.0], [34.7, 39.8], [34.0, 38.6], [33.2, 37.4], [31.5, 36.9], [29.8, 36.6], [28.2, 36.7], [27.2, 37.0], [26.3, 38.2]],
					bas: 10,
					sure: 40,
					desen: 'tarama',
				},
			]}
			rotalar={[{noktalar: [[28.04, 38.49], [27.75, 38.3], [27.34, 37.94]], bas: 60, sure: 30, kesikli: true}]}
			yerler={[
				{ad: 'Sardis', tur: 'baskent', bas: 20, vurgu: true},
				{ad: 'Ephesus', bas: 40, yon: 'sol'},
				{ad: 'Miletus', bas: 46, yon: 'sol'},
				{ad: 'Smyrna', bas: 52, yon: 'ust'},
			]}
			yazilar={[
				{metin: 'LYDIA', lon: 29.2, lat: 38.9, bas: 30, boyut: 64, renk: renkler.murekkep},
				{metin: 'Aegean Sea', lon: 25.6, lat: 38.4, bas: 30, boyut: 34, italik: true, renk: renkler.petrol, aralik: 0.2},
			]}
		/>
	</Kagit>
);

export const OrtakOrnekler: React.FC = () => (
	<Folder name="OrtakDeneme">
		{/* Kagit dokusu bir kez PNG olarak alinir (Public/Ortak/KagitDoku.png), videolarda her karede yeniden hesaplanmaz */}
		<Composition id="KagitDoku" component={Kagit} durationInFrames={1} fps={VIDEO.fps} width={VIDEO.genislik} height={VIDEO.yukseklik} defaultProps={{vinyet: 0.3}} />
		<Composition id="DenemeHarita" component={HaritaDeneme} durationInFrames={150} fps={VIDEO.fps} width={VIDEO.genislik} height={VIDEO.yukseklik} />
		<Composition id="DenemeZaman" component={ZamanDeneme} durationInFrames={120} fps={VIDEO.fps} width={VIDEO.genislik} height={VIDEO.yukseklik} />
		<Composition id="DenemeMetin" component={MetinDeneme} durationInFrames={120} fps={VIDEO.fps} width={VIDEO.genislik} height={VIDEO.yukseklik} />
		<Composition id="DenemeSayi" component={SayiDeneme} durationInFrames={120} fps={VIDEO.fps} width={VIDEO.genislik} height={VIDEO.yukseklik} />
	</Folder>
);
