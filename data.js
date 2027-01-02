// SATU-SATUNYA FILE YANG DIGANTI UNTUK TIAP RENTAL.
// Setelah diganti, jalankan: node siapkan.mjs (mengisi judul, info Google, dan pratinjau link).

const RENTAL = {
  nama: 'Karsa Rental',
  // Tanda logo: jalur SVG 40x40, mengikuti warna tulisan. Kalau rental punya logo sendiri, isi logo dengan file gambar.
  tanda: 'M5 4h8v32H5zM16 20 28 4h9L25 20zM16 20h9l12 16h-9z',
  logo: '',
  // true: permintaan dari website masuk ke panel. false: katalog dan WhatsApp saja.
  booking: true,
  contoh: true, // menampilkan tautan ke panel di footer. Hapus baris ini saat website dipakai rental.
  perusahaan: 'PT Karsa Raya Digital',
  kota: 'Tangerang Selatan',
  // Warna tulisan di atas kedua warna ini menyesuaikan sendiri.
  warna: '#edf0f4', // bidang terang di belakang mobil
  tombol: '#1f4068', // tombol utama
  aksen: '#1f4068', // ikon dan detail kecil
  bayang: '#0e1f33', // lapisan gelap di atas foto, pilih warna tua
  url: 'https://karsa-rental.karsarayadigital.workers.dev', // alamat website, contoh 'https://karsarental.com'. Perlu untuk gambar pratinjau link.
  // Nomor WhatsApp. Kalau kosong, pengirim memilih sendiri kontaknya.
  wa: '087776999370',
  email: 'info@karsarental.com', // tujuan form di halaman Kontak
  sopirPerHari: 150000,
  dpPersen: 30, // DP dari total sewa, dalam persen
  batasJam: 1, // batas waktu konfirmasi DP. Setelah lewat, permintaan dari website batal otomatis.
  bank: '', norek: '', atasNama: '', // tujuan transfer DP, ikut tertulis di pesan WhatsApp ke customer
  alamat: 'Jl. H. Basir No.71, RT.1/RW.5, Pd. Kacang Bar., Kec. Pd. Aren, Kota Tangerang Selatan, Banten 15226',
  titik: '-6.2464719,106.6832894', // koordinat dari Google Maps
  peta: 'https://www.google.com/maps/place/Karaya+Digital/@-6.2464719,106.6832894,17z/data=!4m6!3m5!1s0x2e69fb301d92ef97:0xc5d896c64448f065!8m2!3d-6.2464719!4d106.6832894',
  instagram: '', // tanpa @
  jam: 'Buka 24 jam',
  zona: 'Asia/Jakarta', // zona waktu rental: Asia/Jakarta, Asia/Makassar, atau Asia/Jayapura
  // Bagian Tentang di beranda, bisa diubah dari panel. Baris kosong memisahkan paragraf. Kalau dikosongkan, bagiannya tidak tampil.
  profil: 'Karsa Rental menyewakan mobil, motor, bus, dan pickup di Tangerang Selatan, harian maupun bulanan. Bisa lepas kunci atau dengan sopir.\n\nSetiap kendaraan dicek bersama penyewa sebelum jalan dan saat kembali, jadi kondisinya sama-sama jelas. Kendaraan terkunci untuk kamu setelah DP dikonfirmasi.',
  fotoProfil: '', // foto kantor atau garasi, diunggah dari panel
  tentang: 'Sewa mobil harian dan bulanan untuk keluarga, perjalanan kantor, dan rombongan.',
};

// Foto suasana. Dipakai lewat namanya: di sini, di foto: pada TUJUAN dan LAYANAN, dan di data-latar pada HTML.
// fokus: bagian foto yang harus tetap terlihat waktu terpotong, dari kiri dan dari atas.
// Tiap foto punya versi kecil bernama sama dengan akhiran -kecil (lebar 960).
// kredit: wajib untuk foto berlisensi CC BY dan CC BY-SA, tampil kecil di pojok foto.
const SUASANA = {
  jakarta: { foto: 'foto/suasana/jakarta.webp', lebar: 1920, fokus: '60% 60%', kredit: { teks: 'Foto: BimTja', lisensi: 'CC BY-SA 4.0', urlLisensi: 'https://creativecommons.org/licenses/by-sa/4.0/', sumber: 'https://commons.wikimedia.org/wiki/File:Jakarta_CBD_from_South_Jakarta.jpg' } }, // Skyline Jakarta (Segitiga Emas) dari Jakarta Selatan
  dasbor: { foto: 'foto/suasana/dasbor.webp', lebar: 1920, fokus: '50% 60%' }, // Pemandangan dari balik dasbor waktu senja
  kunci: { foto: 'foto/suasana/kunci.webp', lebar: 1062, fokus: '70% 50%' }, // Tangan menyerahkan kunci mobil
  tol: { foto: 'foto/suasana/tol.webp', lebar: 1920, fokus: '70% 75%', kredit: { teks: 'Foto: Apri DAV', lisensi: 'CC BY-SA 4.0', urlLisensi: 'https://creativecommons.org/licenses/by-sa/4.0/', sumber: 'https://commons.wikimedia.org/wiki/File:Trans_Java_Toll_Road_km_456.jpg' } }, // Jalan Tol Trans Jawa ruas Semarang-Solo
  teh: { foto: 'foto/suasana/teh.webp', lebar: 1920, fokus: '50% 55%', kredit: { teks: 'Foto: Maxbowen888', lisensi: 'CC BY-SA 4.0', urlLisensi: 'https://creativecommons.org/licenses/by-sa/4.0/', sumber: 'https://commons.wikimedia.org/wiki/File:Kebun_Teh_Cukul.jpg' } }, // Kebun teh Cukul, Pangalengan, Bandung Selatan
  pantai: { foto: 'foto/suasana/pantai.webp', lebar: 1920, fokus: '60% 60%', kredit: { teks: 'Foto: Midori', lisensi: 'CC BY 3.0', urlLisensi: 'https://creativecommons.org/licenses/by/3.0/', sumber: 'https://commons.wikimedia.org/wiki/File:Barakuda_Beach_2_Karimun_Jawa.jpg' } }, // Pantai Barakuda, Karimunjawa (bukan Anyer, jangan ditulis Anyer)
  borobudur: { foto: 'foto/suasana/borobudur.webp', lebar: 1920, fokus: '70% 45%', kredit: { teks: 'Photo by CEphoto, Uwe Aranas', lisensi: 'CC BY-SA 3.0', urlLisensi: 'https://creativecommons.org/licenses/by-sa/3.0/', sumber: 'https://commons.wikimedia.org/wiki/File:Borobudur-Temple-Park_Indonesia_Stupas-of-Borobudur-01.jpg' } }, // Stupa Candi Borobudur pagi hari
  semarang: { foto: 'foto/suasana/semarang.webp', lebar: 1920, fokus: '50% 40%', kredit: { teks: 'Foto: Philip Nalangan', lisensi: 'CC BY 4.0', urlLisensi: 'https://creativecommons.org/licenses/by/4.0/', sumber: 'https://commons.wikimedia.org/wiki/File:Lawang_Sewu_Semarang_Indonesia_3.jpg' } }, // Lawang Sewu, Semarang
  'jakarta-ikon': { foto: 'foto/suasana/jakarta-ikon.webp', lebar: 1920, fokus: '72% 45%', kredit: { teks: 'Foto: Gunawan Kartapranata', lisensi: 'CC BY-SA 3.0', urlLisensi: 'https://creativecommons.org/licenses/by-sa/3.0/', sumber: 'https://commons.wikimedia.org/wiki/File:Jakarta_Panorama.jpg' } }, // Monas dan pusat kota Jakarta (foto 2008)
  soetta: { foto: 'foto/suasana/soetta.webp', lebar: 1920, fokus: '20% 45%', kredit: { teks: 'Foto: Bryan 395', lisensi: 'CC BY-SA 3.0', urlLisensi: 'https://creativecommons.org/licenses/by-sa/3.0/', sumber: 'https://commons.wikimedia.org/wiki/File:Soekarno-HattaTerminal3.jpg' } }, // Bandara Soekarno-Hatta (foto 2009, jangan ditulis Terminal 3 yang sekarang)
  sopir: { foto: 'foto/suasana/sopir.webp', lebar: 1920, fokus: '40% 60%', kredit: { teks: 'Foto: Sharon Hahn Darlin', lisensi: 'CC BY 2.0', urlLisensi: 'https://creativecommons.org/licenses/by/2.0/', sumber: 'https://commons.wikimedia.org/wiki/File:Lisbon,_Portugal_(Sharon_Hahn_Darlin)_taxista.jpg' } }, // Penumpang di kursi belakang, sopir menyetir
  'sopir-pintu': { foto: 'foto/suasana/sopir-pintu.webp', lebar: 1920, fokus: '60% 22%', kredit: { teks: 'Foto: Laslovarga', lisensi: 'CC BY-SA 3.0', urlLisensi: 'https://creativecommons.org/licenses/by-sa/3.0/', sumber: 'https://commons.wikimedia.org/wiki/File:2Prince_of_Wales_Hotel,_Niagara-on-the-Lake.JPG' } }, // Petugas berseragam membuka pintu mobil
  'jemput-papan': { foto: 'foto/suasana/jemput-papan.webp', lebar: 1920, fokus: '52% 0%', kredit: { teks: 'Foto: Chainwit.', lisensi: 'CC BY 4.0', urlLisensi: 'https://creativecommons.org/licenses/by/4.0/', sumber: 'https://commons.wikimedia.org/wiki/File:Flughafen_I_Gusti_Ngurah_Rai_-_Denpasar_(2022)_-_IMG_09.jpg' } }, // Papan Area Penjemputan bandara (Bali, jangan ditulis Soekarno-Hatta)
  'jemput-koper': { foto: 'foto/suasana/jemput-koper.webp', lebar: 1920, fokus: '40% 50%', kredit: { teks: 'Foto: ahead4220', lisensi: 'CC BY-SA 2.0', urlLisensi: 'https://creativecommons.org/licenses/by-sa/2.0/', sumber: 'https://commons.wikimedia.org/wiki/File:%E8%A6%B3%E5%85%89_(14299627671).jpg' } }, // Penumpang membawa koper ke area parkir
  'bulanan-lobi': { foto: 'foto/suasana/bulanan-lobi.webp', lebar: 1920, fokus: '78% 100%', kredit: { teks: 'Foto: RasyaAbhirama13', lisensi: 'CC BY-SA 4.0', urlLisensi: 'https://creativecommons.org/licenses/by-sa/4.0/', sumber: 'https://commons.wikimedia.org/wiki/File:Lippo_Mall_Nusantara_main_lobby.jpg' } }, // Mobil di depan lobi gedung, Jakarta
  'bulanan-deret': { foto: 'foto/suasana/bulanan-deret.webp', lebar: 1920, fokus: '50% 60%' }, // Banyak mobil sejenis di parkiran
  rombongan: { foto: 'foto/suasana/rombongan.webp', lebar: 1000, fokus: '70% 60%', kredit: { teks: 'Foto: Solomon203', lisensi: 'CC BY-SA 4.0', urlLisensi: 'https://creativecommons.org/licenses/by-sa/4.0/', sumber: 'https://commons.wikimedia.org/wiki/File:Ho-Hsin_Bus_505-U9_right_side_at_THSR_Taichung_Station_20190817.jpg' } }, // Penumpang naik bus
  parkiran: { foto: 'foto/suasana/parkiran.webp', lebar: 1920, fokus: '50% 38%' }, // Deretan mobil di gedung parkir
  'tanda-tangan': { foto: 'foto/suasana/tanda-tangan.webp', lebar: 1062, fokus: '70% 50%' }, // Tanda tangan perjanjian
};
// Foto untuk bagian yang bukan layanan atau tujuan. Kosongkan ('') untuk latar warna polos.
const LATAR = { beranda: 'jakarta', armada: 'parkiran', kontak: '', cara: 'tanda-tangan', ajakan: 'tol' };

// Logo pelanggan. Semua nama di bawah ini fiktif. Ganti dengan pelanggan asli yang sudah memberi izin.
// logo: file gambar opsional, misalnya 'logo/nama.svg'. Kalau kosong, dipakai bentuk dan nama.
const PELANGGAN = [
  { nama: 'Nusaraya', bentuk: 'M4 26V6l12 13V6h6v20L10 13v13z' },
  { nama: 'Tirtaloka', bentuk: 'M16 3c6 8 10 12 10 17a10 10 0 01-20 0c0-5 4-9 10-17z' },
  { nama: 'Bina Cakrawala', bentuk: 'M3 22a13 13 0 0126 0h-6a7 7 0 00-14 0z' },
  { nama: 'Arunika Trip', bentuk: 'M16 4l3 8 9-1-7 6 4 9-9-5-9 5 4-9-7-6 9 1z' },
  { nama: 'Sagara Pangan', bentuk: 'M3 12q6.500-8 13 0t13 0v5q-6.500 8-13 0t-13 0zM3 22q6.500-8 13 0t13 0v5q-6.500 8-13 0t-13 0z' },
  { nama: 'Lentera Acara', bentuk: 'M10 4h12l5 12-5 12H10L5 16zM13 10l-3 6 3 6h6l3-6-3-6z' },
  { nama: 'Mandala Konstruksi', bentuk: 'M4 28V14l8-6v20zM14 28V4h6v24zM22 28V12l6 4v12z' },
  { nama: 'Kopi Selasar', bentuk: 'M5 9h18v3h2a5 5 0 010 10h-3a8 8 0 01-7 5h-2a8 8 0 01-8-8zm18 6v4h2a2 2 0 000-4z' },
  { nama: 'Rimba Luar', bentuk: 'M16 3l12 24H4zM16 13l-5 10h10z' },
  { nama: 'Graha Satya', bentuk: 'M4 14L16 4l12 10v14h-8v-9h-8v9H4z' },
  { nama: 'Klinik Padma', bentuk: 'M12 4h8v8h8v8h-8v8h-8v-8H4v-8h8z' },
  { nama: 'Suryanet', bentuk: 'M16 10a6 6 0 100 12 6 6 0 000-12zM14 2h4v5h-4zM14 25h4v5h-4zM2 14h5v4H2zM25 14h5v4h-5z' },
];

// Perkiraan jarak dan waktu dari Tangerang Selatan lewat jalan darat.
const TUJUAN = [
  { id: 'pangalengan', foto: 'teh', nama: 'Pangalengan', km: 195, jam: '4 jam', mobil: 'fortuner', isi: 'Banyak tanjakan. Mesin diesel 2.400 cc lebih santai saat mobil penuh.' },
  { id: 'bandara', foto: 'soetta', nama: 'Bandara Soetta', km: 25, jam: '45 menit', mobil: 'avanza', isi: 'Bagasi cukup untuk koper keluarga, dan tetap gampang parkir di terminal.' },
  { id: 'jakarta', foto: 'jakarta-ikon', nama: 'Jakarta', km: 25, jam: '1 jam', mobil: 'brio', isi: 'Ringkas di jalan padat dan gampang parkir di gedung.' },
  { id: 'semarang', foto: 'semarang', nama: 'Semarang', km: 460, jam: '6 jam', mobil: 'innova', isi: 'Kursi baris kedua lega untuk perjalanan tol yang panjang.' },
  { id: 'borobudur', foto: 'borobudur', nama: 'Borobudur', km: 530, jam: '8 jam', mobil: 'hiace', isi: 'Pas untuk rombongan wisata. Satu mobil, semua ikut.' },
];

// foto: kartu di beranda. foto2: slide di halaman Layanan. Pakai foto berbeda supaya tidak ada yang dobel.
const LAYANAN = [
  { id: 'lepas-kunci', foto: 'kunci', foto2: 'dasbor', judul: 'Lepas kunci', mobil: 'brio', isi: 'Kamu yang pegang setir.',
    jelas: 'Mobil diserahkan ke kamu dan dipakai sesuai lama sewa. Cocok kalau jadwalnya berubah-ubah atau kamu lebih nyaman menyetir sendiri.',
    dapat: ['Mobil dicek bersama sebelum jalan', 'Ambil di kantor atau minta diantar', 'Perpanjang lewat WhatsApp'], siapkan: ['KTP asli', 'SIM A yang masih berlaku', 'Jaminan sesuai kesepakatan'] },
  { id: 'dengan-sopir', foto: 'sopir', foto2: 'sopir-pintu', judul: 'Dengan sopir', mobil: 'fortuner', isi: 'Duduk di belakang, sampai tujuan.',
    jelas: 'Sopir menjemput di alamat kamu dan menemani sampai perjalanan selesai. Kamu bisa istirahat atau tetap kerja di jalan.',
    dapat: ['Sopir dan mobil dalam satu harga', 'Jemput di rumah, kantor, atau hotel', 'Rute boleh lebih dari satu tujuan'], siapkan: ['Alamat dan jam jemput', 'Daftar tujuan', 'Jumlah penumpang dan barang'] },
  { id: 'bandara', foto: 'jemput-papan', foto2: 'jemput-koper', judul: 'Antar jemput bandara', mobil: 'innova', isi: 'Mendarat, langsung ada yang jemput.',
    jelas: 'Kirim nomor penerbangan saat memesan supaya jam jemput bisa disesuaikan dengan jadwal pesawat kamu.',
    dapat: ['Jemput di area kedatangan', 'Mobil dipilih sesuai jumlah koper', 'Bisa sekali jalan atau pulang pergi'], siapkan: ['Nomor penerbangan', 'Nama penumpang', 'Alamat tujuan'] },
  { id: 'bulanan', foto: 'bulanan-lobi', foto2: 'bulanan-deret', judul: 'Sewa bulanan', mobil: 'avanza', isi: 'Satu mobil, satu tagihan, sebulan penuh.',
    jelas: 'Untuk operasional kantor, proyek, atau kebutuhan pribadi yang panjang tanpa harus membeli mobil.',
    dapat: ['Harga dibicarakan sesuai durasi', 'Jadwal servis diatur bersama', 'Bisa lebih dari satu mobil'], siapkan: ['Data perusahaan atau KTP', 'Lama sewa', 'Jenis dan jumlah mobil'] },
  { id: 'rombongan', foto: 'rombongan', foto2: 'pantai', judul: 'Rombongan dan wisata', mobil: 'hiace', isi: 'Lima belas orang, satu mobil.',
    jelas: 'Untuk liburan keluarga besar, acara kantor, dan kunjungan. Tidak perlu konvoi atau saling tunggu di jalan.',
    dapat: ['Sampai 15 penumpang', 'Selalu dengan sopir', 'Rute wisata bisa disusun bersama'], siapkan: ['Jumlah peserta', 'Tanggal dan rute', 'Titik kumpul'] },
];

const TANYA = [
  { t: 'Kapan booking saya dianggap jadi?', j: 'Setelah DP diterima dan admin mengonfirmasi lewat WhatsApp. Sebelum itu mobil belum terkunci untuk kamu.' },
  { t: 'Apa syarat sewa lepas kunci?', j: 'KTP dan SIM A yang masih berlaku. Admin bisa meminta jaminan tambahan sebelum mobil diserahkan.' },
  { t: 'Apakah harga sudah termasuk bensin?', j: 'Belum. Mobil diserahkan dan dikembalikan dengan isi bensin yang sama.' },
  { t: 'Bagaimana kalau telat mengembalikan?', j: 'Kabari admin lewat WhatsApp secepatnya. Kelebihan hari dihitung sesuai harga sewa per hari.' },
  { t: 'Boleh dipakai ke luar kota?', j: 'Boleh. Sebutkan tujuannya saat memesan supaya admin menyiapkan mobil yang sesuai.' },
];

// units: tiap unit dengan plat, warna, dan catatannya. Plat contoh diawali 0 supaya bukan plat asli. unggulan: tampil di beranda (paling banyak tiga, yang baru dicentang menggantikan yang paling lama). sembunyi: tidak tampil di website.
// harga: rupiah per hari, belum termasuk sopir.
// transmisi: isi satu atau dua, ['Matic'] atau ['Manual', 'Matic'].
// wajibSopir: true kalau mobil tidak disewakan lepas kunci.
// mesin cc, tenaga PS, tangki liter, ukuran [panjang, lebar, tinggi] mm.
// baris: jumlah kursi per baris dari depan, termasuk kursi sopir.
// foto: latar transparan, untuk hero. fotoKatalog: berlatar, untuk katalog dan detail.
//       Keduanya dibuat otomatis oleh panel dari satu foto biasa. Kalau kosong, dipakai gambar ilustrasi.
// jenis: mobil (bawaan), motor, bus, truk, atau lain. motor memakai helm, truk memakai muatan (kg), yang lain memakai koper.
const MOBIL = [
  { id: 'brio', merek: 'Honda', nama: 'Brio', gambar: 'brio', cat: '#d3202f', kursi: 5, koper: 1, transmisi: ['Matic'], bbm: 'Bensin', harga: 300000,
    mesin: 1199, tenaga: 90, tangki: 35, ukuran: [3800, 1680, 1485], baris: [2, 3], cocok: 'Dalam kota, parkir sempit, berdua sampai berempat.',
    units: [{ id: 'u1', plat: 'B 0011 KRS', warna: 'Putih', catatan: '' }, { id: 'u2', plat: 'B 0022 KRS', warna: 'Hitam', catatan: '' }], foto: 'foto/brio.webp', fotoKatalog: 'foto/katalog/brio.webp', kredit: { judul: '2020 Honda Brio Satya S 1.2 DD1 (20211001) 01', oleh: 'オーバードライブ83', lisensi: 'CC BY-SA 4.0', urlLisensi: 'https://creativecommons.org/licenses/by-sa/4.0/deed.id', sumber: 'https://commons.wikimedia.org/wiki/File:2020_Honda_Brio_Satya_S_1.2_DD1_(20211001)_01.jpg' } },
  { id: 'avanza', merek: 'Toyota', nama: 'Avanza', gambar: 'avanza', cat: '#f4f5f6', kursi: 7, koper: 2, transmisi: ['Manual', 'Matic'], bbm: 'Bensin', harga: 350000,
    mesin: 1496, tenaga: 106, tangki: 43, ukuran: [4395, 1730, 1700], baris: [2, 3, 2], cocok: 'Keluarga, antar jemput, dan perjalanan harian.',
    units: [{ id: 'u1', plat: 'B 0033 KRS', warna: 'Silver', catatan: 'Baret halus di bumper kiri' }, { id: 'u2', plat: 'B 0044 KRS', warna: 'Silver', catatan: '' }, { id: 'u3', plat: 'B 0055 KRS', warna: 'Hitam', catatan: '' }], unggulan: true, foto: 'foto/avanza.webp', fotoKatalog: 'foto/katalog/avanza.webp', kredit: { judul: '2022 Toyota Avanza 1.5 G Toyota Safety Sense W101RE (20220403)', oleh: 'オーバードライブ83', lisensi: 'CC BY-SA 4.0', urlLisensi: 'https://creativecommons.org/licenses/by-sa/4.0/deed.id', sumber: 'https://commons.wikimedia.org/wiki/File:2022_Toyota_Avanza_1.5_G_Toyota_Safety_Sense_W101RE_(20220403).jpg' } },
  { id: 'xpander', merek: 'Mitsubishi', nama: 'Xpander', gambar: 'xpander', cat: '#8d949c', kursi: 7, koper: 2, transmisi: ['Matic'], bbm: 'Bensin', harga: 400000,
    mesin: 1499, tenaga: 104, tangki: 45, ukuran: [4595, 1750, 1750], baris: [2, 3, 2], cocok: 'Keluarga yang sering ke luar kota.',
    units: [{ id: 'u1', plat: 'B 0066 KRS', warna: 'Merah', catatan: '' }, { id: 'u2', plat: 'B 0077 KRS', warna: 'Silver', catatan: '' }], foto: 'foto/xpander.webp', fotoKatalog: 'foto/katalog/xpander.webp', kredit: { judul: '2024 Mitsubishi Xpander 1.5 GLS in Red Metallic, front right, 05-31-2024', oleh: 'Ethan Llamas', lisensi: 'CC BY-SA 4.0', urlLisensi: 'https://creativecommons.org/licenses/by-sa/4.0/deed.id', sumber: 'https://commons.wikimedia.org/wiki/File:2024_Mitsubishi_Xpander_1.5_GLS_in_Red_Metallic,_front_right,_05-31-2024.jpg' } },
  { id: 'innova', merek: 'Toyota', nama: 'Innova Reborn', gambar: 'innova', cat: '#1f4e8c', kursi: 7, koper: 3, transmisi: ['Matic'], bbm: 'Bensin', harga: 600000,
    mesin: 1998, tenaga: 139, tangki: 55, ukuran: [4735, 1830, 1795], baris: [2, 3, 2], cocok: 'Perjalanan jauh dan tamu kantor.',
    units: [{ id: 'u1', plat: 'B 0088 KRS', warna: 'Putih', catatan: '' }, { id: 'u2', plat: 'B 0099 KRS', warna: 'Putih', catatan: '' }], unggulan: true, foto: 'foto/innova.webp', fotoKatalog: 'foto/katalog/innova.webp', kredit: { judul: '2021 Toyota Kijang Innova 2.0 V Luxury (front), Citraland, West Surabaya', oleh: 'Alex Neman', lisensi: 'CC BY-SA 4.0', urlLisensi: 'https://creativecommons.org/licenses/by-sa/4.0/deed.id', sumber: 'https://commons.wikimedia.org/wiki/File:2021_Toyota_Kijang_Innova_2.0_V_Luxury_(front),_Citraland,_West_Surabaya.jpg' } },
  { id: 'fortuner', merek: 'Toyota', nama: 'Fortuner', gambar: 'fortuner', cat: '#2b2e34', kursi: 7, koper: 3, transmisi: ['Matic'], bbm: 'Diesel', harga: 1100000,
    mesin: 2393, tenaga: 150, tangki: 80, ukuran: [4795, 1855, 1835], baris: [2, 3, 2], cocok: 'Jalan menanjak, proyek, dan acara resmi.',
    units: [{ id: 'u1', plat: 'B 0110 KRS', warna: 'Hitam', catatan: '' }], foto: 'foto/fortuner.webp', fotoKatalog: 'foto/katalog/fortuner.webp', kredit: { judul: '2021 Toyota Fortuner 2.4 TRD Sportivo (Indonesia) front view', oleh: 'Andra Febrian', lisensi: 'CC BY-SA 4.0', urlLisensi: 'https://creativecommons.org/licenses/by-sa/4.0/deed.id', sumber: 'https://commons.wikimedia.org/wiki/File:2021_Toyota_Fortuner_2.4_TRD_Sportivo_(Indonesia)_front_view.jpg' } },
  { id: 'hiace', merek: 'Toyota', nama: 'Hiace', gambar: 'hiace', cat: '#fbfbfa', kursi: 15, koper: 6, transmisi: ['Manual'], bbm: 'Diesel', harga: 1200000, wajibSopir: true,
    mesin: 2982, tenaga: 136, tangki: 70, ukuran: [5380, 1880, 2285], baris: [3, 3, 3, 3, 4], cocok: 'Rombongan, wisata, dan acara kantor.',
    units: [{ id: 'u1', plat: 'B 0121 KRS', warna: 'Silver', catatan: '' }], unggulan: true, foto: 'foto/hiace.webp', fotoKatalog: 'foto/katalog/hiace.webp', kredit: { judul: '2017 Toyota HiAce (front)', oleh: 'Alex Neman', lisensi: 'CC BY-SA 4.0', urlLisensi: 'https://creativecommons.org/licenses/by-sa/4.0/deed.id', sumber: 'https://commons.wikimedia.org/wiki/File:2017_Toyota_HiAce_(front).jpg' } },
  { id: 'beat', jenis: 'motor', merek: 'Honda', nama: 'BeAT', kursi: 2, helm: 2, transmisi: ['Matic'], bbm: 'Bensin', harga: 80000,
    mesin: 110, cocok: 'Dalam kota, sendiri atau berdua.',
    units: [{ id: 'u1', plat: 'B 0132 KRS', warna: 'Hitam', catatan: '' }, { id: 'u2', plat: 'B 0143 KRS', warna: 'Hitam', catatan: '' }, { id: 'u3', plat: 'B 0154 KRS', warna: 'Putih', catatan: '' }], foto: 'foto/beat.webp', fotoKatalog: 'foto/katalog/beat.webp', kredit: { judul: '2019 Honda BeAT eSP CBS 110 (20200623)', oleh: 'オーバードライブ83', lisensi: 'CC BY-SA 4.0', urlLisensi: 'https://creativecommons.org/licenses/by-sa/4.0/deed.id', sumber: 'https://commons.wikimedia.org/wiki/File:2019_Honda_BeAT_eSP_CBS_110_(20200623).jpg' } },
  { id: 'bus', jenis: 'bus', merek: 'Hino', nama: 'Bus Pariwisata', kursi: 45, koper: 30, transmisi: ['Manual'], bbm: 'Diesel', harga: 2500000, wajibSopir: true,
    cocok: 'Wisata, ziarah, dan acara kantor.',
    units: [{ id: 'u1', plat: 'B 0165 KRS', warna: 'Putih', catatan: '' }], foto: 'foto/bus.webp', fotoKatalog: 'foto/katalog/bus.webp', kredit: { judul: 'RG1JStarbus', oleh: 'Celica21gtfour', lisensi: 'CC BY-SA 3.0', urlLisensi: 'https://creativecommons.org/licenses/by-sa/3.0/deed.id', sumber: 'https://commons.wikimedia.org/wiki/File:RG1JStarbus.jpg' } },
  { id: 'carry', jenis: 'truk', merek: 'Suzuki', nama: 'Carry Pick Up', kursi: 2, muatan: 800, transmisi: ['Manual'], bbm: 'Bensin', harga: 350000,
    mesin: 1462, cocok: 'Pindahan, antar barang, dan proyek.',
    units: [{ id: 'u1', plat: 'B 0176 KRS', warna: 'Silver', catatan: '' }], foto: 'foto/carry.webp', fotoKatalog: 'foto/katalog/carry.webp', kredit: { judul: '2019 Suzuki Carry Flat Deck 1.5 DC61T (20190826) 01', oleh: 'オーバードライブ83', lisensi: 'CC BY-SA 4.0', urlLisensi: 'https://creativecommons.org/licenses/by-sa/4.0/deed.id', sumber: 'https://commons.wikimedia.org/wiki/File:2019_Suzuki_Carry_Flat_Deck_1.5_DC61T_(20190826)_01.jpg' } },
];

// Isi panel contoh. mulai dihitung dari hari ini: -1 berarti kemarin. Nama penyewa karangan.
const BOOKING_CONTOH = [
  { mobil: 'avanza', mulai: -1, hari: 3, nama: 'Ibu Ratna', telp: '', status: 'jalan' },
  { mobil: 'avanza', mulai: 0, hari: 2, nama: 'Pak Dimas', telp: '', status: 'jadi', tetap: true },
  { mobil: 'innova', mulai: -3, hari: 3, nama: 'Pak Yusuf', telp: '', status: 'jalan' },
  { mobil: 'fortuner', mulai: 0, hari: 4, nama: 'Acara kantor', telp: '', status: 'jalan' },
  { mobil: 'xpander', mulai: 1, hari: 2, nama: 'Servis berkala', status: 'servis' },
  { mobil: 'hiace', mulai: 3, hari: 2, nama: 'Rombongan Bandung', telp: '', status: 'jadi' },
  { mobil: 'beat', mulai: -1, hari: 4, nama: 'Mas Fajar', telp: '', status: 'jalan' },
  { mobil: 'xpander', mulai: 4, hari: 2, nama: 'Ibu Sari', telp: '', status: 'masuk' },
  { mobil: 'innova', mulai: 2, hari: 3, nama: 'Pak Andre', kode: 'R-4821', status: 'masuk' },
  { mobil: 'brio', mulai: 1, hari: 1, nama: 'Ibu Lia', kode: 'R-1937', status: 'masuk' },
];
