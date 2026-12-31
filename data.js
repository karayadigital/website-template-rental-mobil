// SATU-SATUNYA FILE YANG DIGANTI UNTUK TIAP RENTAL.
// Setelah diganti, jalankan: node siapkan.mjs (mengisi judul, info Google, dan pratinjau link).

const RENTAL = {
  nama: 'Lintas Rental',
  kota: 'Jakarta',
  warna: '#ffc629', // warna merek. Warna tulisan di atasnya menyesuaikan sendiri.
  url: '', // alamat website, contoh 'https://namarental.com'. Perlu untuk gambar pratinjau link.
  // Nomor WhatsApp, contoh '081234567890'.
  // Kalau kosong, WhatsApp tetap terbuka dan pengirim memilih sendiri kontaknya.
  wa: '',
  sopirPerHari: 150000,
  alamat: 'Jl. Contoh Raya No. 12, Jakarta Selatan',
  peta: '', // link Google Maps. Kosongkan untuk mencari dari alamat.
  instagram: '', // tanpa @
  jam: 'Setiap hari, 07.00 sampai 21.00',
  tentang: 'Lintas Rental menyewakan mobil harian dan bulanan di Jakarta, untuk keluarga, perjalanan kantor, dan rombongan. Harga yang tampil di sini adalah harga per hari, dan ketersediaan dikonfirmasi langsung oleh admin.',
  // Tulisan kecil di bawah halaman. Kosongkan kalau datanya sudah asli.
  catatan: 'Nama rental, alamat, armada, harga, dan syarat di halaman ini hanya contoh.',
};

const LAYANAN = [
  { judul: 'Lepas kunci', isi: 'Setir sendiri dengan syarat KTP dan SIM A yang masih berlaku.' },
  { judul: 'Dengan sopir', isi: 'Sopir menjemput di alamat kamu dan menemani sampai perjalanan selesai.' },
  { judul: 'Antar jemput bandara', isi: 'Mobil menunggu sesuai jadwal penerbangan kamu.' },
  { judul: 'Sewa bulanan', isi: 'Untuk kebutuhan kantor atau proyek, dengan harga yang dibicarakan bersama.' },
];

const TANYA = [
  { t: 'Apa syarat sewa lepas kunci?', j: 'KTP dan SIM A yang masih berlaku. Admin bisa meminta jaminan tambahan sebelum mobil diserahkan.' },
  { t: 'Apakah harga sudah termasuk bensin?', j: 'Belum. Mobil diserahkan dan dikembalikan dengan isi bensin yang sama.' },
  { t: 'Bagaimana kalau telat mengembalikan?', j: 'Kabari admin lewat WhatsApp secepatnya. Kelebihan waktu dihitung per jam.' },
  { t: 'Boleh dipakai ke luar kota?', j: 'Boleh. Sebutkan tujuannya saat memesan supaya admin menyiapkan mobil yang sesuai.' },
];

// harga: rupiah per hari, belum termasuk sopir.
// transmisi: isi satu atau dua, ['Matic'] atau ['Manual', 'Matic'].
// wajibSopir: true kalau mobil tidak disewakan lepas kunci.
// foto: opsional, misalnya 'foto/avanza.webp' (latar transparan).
//       Kalau diisi, foto dipakai menggantikan gambar ilustrasi.
const MOBIL = [
  { id: 'brio', merek: 'Honda', nama: 'Brio', gambar: 'brio', cat: '#d3202f', kursi: 5, koper: 1, transmisi: ['Matic'], bbm: 'Bensin', harga: 300000,
    foto: 'foto/brio.webp', kredit: { judul: '2020 Honda Brio Satya S 1.2 DD1 (20211001) 01', oleh: 'オーバードライブ83', lisensi: 'CC BY-SA 4.0', urlLisensi: 'https://creativecommons.org/licenses/by-sa/4.0/deed.id', sumber: 'https://commons.wikimedia.org/wiki/File:2020_Honda_Brio_Satya_S_1.2_DD1_(20211001)_01.jpg' } },
  { id: 'avanza', merek: 'Toyota', nama: 'Avanza', gambar: 'avanza', cat: '#f4f5f6', kursi: 7, koper: 2, transmisi: ['Manual', 'Matic'], bbm: 'Bensin', harga: 350000,
    foto: 'foto/avanza.webp', kredit: { judul: '2022 Toyota Avanza 1.5 G Toyota Safety Sense W101RE (20220403)', oleh: 'オーバードライブ83', lisensi: 'CC BY-SA 4.0', urlLisensi: 'https://creativecommons.org/licenses/by-sa/4.0/deed.id', sumber: 'https://commons.wikimedia.org/wiki/File:2022_Toyota_Avanza_1.5_G_Toyota_Safety_Sense_W101RE_(20220403).jpg' } },
  { id: 'xpander', merek: 'Mitsubishi', nama: 'Xpander', gambar: 'xpander', cat: '#8d949c', kursi: 7, koper: 2, transmisi: ['Matic'], bbm: 'Bensin', harga: 400000,
    foto: 'foto/xpander.webp', kredit: { judul: '2024 Mitsubishi Xpander 1.5 GLS in Red Metallic, front right, 05-31-2024', oleh: 'Ethan Llamas', lisensi: 'CC BY-SA 4.0', urlLisensi: 'https://creativecommons.org/licenses/by-sa/4.0/deed.id', sumber: 'https://commons.wikimedia.org/wiki/File:2024_Mitsubishi_Xpander_1.5_GLS_in_Red_Metallic,_front_right,_05-31-2024.jpg' } },
  { id: 'innova', merek: 'Toyota', nama: 'Innova Reborn', gambar: 'innova', cat: '#1f4e8c', kursi: 7, koper: 3, transmisi: ['Matic'], bbm: 'Diesel', harga: 600000,
    foto: 'foto/innova.webp', kredit: { judul: '2021 Toyota Kijang Innova 2.0 V Luxury (front), Citraland, West Surabaya', oleh: 'Alex Neman', lisensi: 'CC BY-SA 4.0', urlLisensi: 'https://creativecommons.org/licenses/by-sa/4.0/deed.id', sumber: 'https://commons.wikimedia.org/wiki/File:2021_Toyota_Kijang_Innova_2.0_V_Luxury_(front),_Citraland,_West_Surabaya.jpg' } },
  { id: 'fortuner', merek: 'Toyota', nama: 'Fortuner', gambar: 'fortuner', cat: '#2b2e34', kursi: 7, koper: 3, transmisi: ['Matic'], bbm: 'Diesel', harga: 1100000,
    foto: 'foto/fortuner.webp', kredit: { judul: '2021 Toyota Fortuner 2.4 TRD Sportivo (Indonesia) front view', oleh: 'Andra Febrian', lisensi: 'CC BY-SA 4.0', urlLisensi: 'https://creativecommons.org/licenses/by-sa/4.0/deed.id', sumber: 'https://commons.wikimedia.org/wiki/File:2021_Toyota_Fortuner_2.4_TRD_Sportivo_(Indonesia)_front_view.jpg' } },
  { id: 'hiace', merek: 'Toyota', nama: 'Hiace', gambar: 'hiace', cat: '#fbfbfa', kursi: 15, koper: 6, transmisi: ['Manual'], bbm: 'Diesel', harga: 1200000, wajibSopir: true,
    foto: 'foto/hiace.webp', kredit: { judul: '2017 Toyota HiAce (front)', oleh: 'Alex Neman', lisensi: 'CC BY-SA 4.0', urlLisensi: 'https://creativecommons.org/licenses/by-sa/4.0/deed.id', sumber: 'https://commons.wikimedia.org/wiki/File:2017_Toyota_HiAce_(front).jpg' } },
];
