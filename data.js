// SATU-SATUNYA FILE YANG DIGANTI UNTUK TIAP RENTAL.
// Warna merek ada di baris --merek di style.css.

const RENTAL = {
  nama: 'Lintas Rental',
  kota: 'Jakarta',
  // Nomor WhatsApp format internasional tanpa tanda +, contoh '6281234567890'.
  // Kalau kosong, WhatsApp tetap terbuka dan pengirim memilih sendiri kontaknya.
  wa: '',
  sopirPerHari: 150000,
  // Tulisan kecil di bawah halaman. Kosongkan kalau datanya sudah asli.
  catatan: 'Nama rental, armada, dan harga di halaman ini hanya contoh.',
};

// harga: rupiah per hari, belum termasuk sopir.
// transmisi: isi satu atau dua, ['Matic'] atau ['Manual', 'Matic'].
// wajibSopir: true kalau mobil tidak disewakan lepas kunci.
// foto: opsional, misalnya 'foto/avanza.webp' (latar transparan, moncong ke kiri).
//       Kalau diisi, foto dipakai menggantikan gambar ilustrasi.
const MOBIL = [
  { id: 'brio', merek: 'Honda', nama: 'Brio', gambar: 'brio', cat: '#d3202f', kursi: 5, koper: 1, transmisi: ['Matic'], bbm: 'Bensin', harga: 300000 },
  { id: 'avanza', merek: 'Toyota', nama: 'Avanza', gambar: 'avanza', cat: '#f4f5f6', kursi: 7, koper: 2, transmisi: ['Manual', 'Matic'], bbm: 'Bensin', harga: 350000 },
  { id: 'xpander', merek: 'Mitsubishi', nama: 'Xpander', gambar: 'xpander', cat: '#8d949c', kursi: 7, koper: 2, transmisi: ['Matic'], bbm: 'Bensin', harga: 400000 },
  { id: 'innova', merek: 'Toyota', nama: 'Innova Reborn', gambar: 'innova', cat: '#1f4e8c', kursi: 7, koper: 3, transmisi: ['Matic'], bbm: 'Diesel', harga: 600000 },
  { id: 'fortuner', merek: 'Toyota', nama: 'Fortuner', gambar: 'fortuner', cat: '#2b2e34', kursi: 7, koper: 3, transmisi: ['Matic'], bbm: 'Diesel', harga: 1100000 },
  { id: 'hiace', merek: 'Toyota', nama: 'Hiace', gambar: 'hiace', cat: '#fbfbfa', kursi: 15, koper: 6, transmisi: ['Manual'], bbm: 'Diesel', harga: 1200000, wajibSopir: true },
];
