// Penyimpanan data panel dan hitungan mobil yang kosong. Dipakai website dan panel.
// Versi contoh menyimpan di peramban ini saja. Kalau servernya aktif, data.js sudah berisi data terbaru dari server dan KEADAAN (keadaan.js) terisi.
const SERVER = typeof KEADAAN !== 'undefined' && !!KEADAAN;
const BOOKING = [];
// Pesan dari formulir Kontak. Hanya terisi kalau servernya aktif.
const SURAT = [];
// Jenis kendaraan yang bisa disewakan. kata dan en dipakai di tulisan website kalau armadanya hanya satu jenis.
const JENIS = {
  mobil: { nama: 'Mobil', kata: 'mobil', en: ['car', 'cars'] },
  motor: { nama: 'Motor', kata: 'motor', en: ['motorbike', 'motorbikes'], tanpaSopir: true },
  bus: { nama: 'Bus', kata: 'bus', en: ['bus', 'buses'] },
  truk: { nama: 'Truk, pickup', kata: 'truk', en: ['truck', 'trucks'] },
  lain: { nama: 'Lainnya', kata: 'kendaraan', en: ['vehicle', 'vehicles'] },
};
const jenisnya = m => JENIS[m?.jenis] ? m.jenis : 'mobil';
const Tanggal = {
  iso: d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-'),
  tambah: (iso, n) => { const d = new Date(iso + 'T12:00'); d.setDate(d.getDate() + n); return Tanggal.iso(d); },
  // Tanggal di kota rental, bukan di perangkat pembukanya atau di server.
  hariIni: () => (Tanggal.format ||= new Intl.DateTimeFormat('en-CA', { timeZone: RENTAL.zona || 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit' })).format(new Date()),
};
const Simpanan = {
  kunci: 'rental-panel-1',
  isi: () => ({ rental: RENTAL, mobil: MOBIL, pelanggan: PELANGGAN, booking: BOOKING }),
  pasang(d) {
    Object.assign(RENTAL, d.rental);
    for (const m of d.mobil || []) { const awal = MOBIL.find(x => x.id === m.id)?.units; if (!m.units && awal?.length === m.unit) m.units = awal; }
    for (const [wadah, isi] of [[MOBIL, d.mobil], [PELANGGAN, d.pelanggan], [BOOKING, d.booking], [SURAT, d.surat]]) if (Array.isArray(isi)) wadah.splice(0, wadah.length, ...isi);
    MOBIL.forEach(rapikanMobil); BOOKING.forEach(rapikan); rapikanUnit(); if (!SERVER) batalLewat();
    if (RENTAL.rekening) { RENTAL.norek ||= RENTAL.rekening; delete RENTAL.rekening; }
    delete RENTAL.dpJam;
    if (/sebelum batas itu/.test(RENTAL.pesanDp)) RENTAL.pesanDp = '';
  },
  baca() { if (SERVER) return KEADAAN; try { return JSON.parse(localStorage.getItem(this.kunci)); } catch { return null; } },
  // false kalau penyimpanan penuh atau diblokir peramban.
  tulis(d = this.isi()) { if (SERVER) return true; try { localStorage.setItem(this.kunci, JSON.stringify(d)); return true; } catch { return false; } },
  contohLagi() { try { localStorage.removeItem(this.kunci); } catch {} },
};

// Alur booking: masuk (permintaan) > jadi (DP diterima, belum diserahkan) > jalan (disewa) > selesai.
// Bisa berhenti di tolak atau batal. servis: unit tidak bisa disewa. Aturan pindah status ada di aturan.js.
// Permintaan dari website yang DP-nya tidak dikonfirmasi sampai batas waktu dibatalkan otomatis, jadi giliran berikutnya naik.
// Yang dicatat admin sendiri (sumber: 'admin') tidak punya batas waktu.
const batasBaru = () => Date.now() + (RENTAL.batasJam || 1) * 36e5;
const batalLewat = () => BOOKING.filter(b => b.status === 'masuk' && b.batas <= Date.now()).map(b => {
  Object.assign(b, { status: 'batal', otomatis: true });
  b.riwayat.push({ w: new Date(b.batas).toISOString(), t: 'Dibatalkan otomatis, DP tidak dikonfirmasi sampai batas waktu' });
  return b;
});
// Yang mengunci unit: jadi, jalan, dan servis.
const mengunci = b => ['jadi', 'jalan', 'servis'].includes(b.status);
const kembali = b => Tanggal.tambah(b.mulai, b.hari);
// Mobil yang telat kembali tetap terhitung keluar sampai benar-benar diterima lagi.
const akhirKunci = b => ['jalan', 'servis'].includes(b.status) && kembali(b) < Tanggal.hariIni() ? Tanggal.tambah(Tanggal.hariIni(), 1) : kembali(b);
// Tiap unit punya plat sendiri dan dijadwalkan sendiri. Unit dipilih saat booking mulai mengunci.
const tabrakan = (b, unit, mulai, sampai) => b.unit === unit && mengunci(b) && b.mulai < sampai && mulai < akhirKunci(b);
const unitKosong = (m, mulai, hari, kecuali) => m.units.filter(u => !BOOKING.some(b => b.mobil === m.id && b.id !== kecuali && tabrakan(b, u.id, mulai, Tanggal.tambah(mulai, hari))));
const sisaUnit = (m, mulai, hari, kecuali) => unitKosong(m, mulai, hari, kecuali).length;
const cariUnit = b => MOBIL.find(m => m.id === b.mobil)?.units.find(u => u.id === b.unit);
const namaUnit = (m, u) => u ? u.plat || `Unit ${m.units.indexOf(u) + 1}` : '';
// Harga disalin ke booking saat dibuat, jadi perubahan harga mobil tidak mengubah booking yang sudah ada.
// potongan: hasil nego untuk seluruh sewa. Harga dan tarif sopir hasil nego langsung mengganti angkanya di booking itu.
const totalSewa = b => ((b.harga || 0) + (b.sopir ? b.tarifSopir || 0 : 0)) * b.hari - (b.potongan || 0) + (b.tambahan || 0);
const hitungDp = total => Math.min(total, Math.ceil(total * (RENTAL.dpPersen || 30) / 1e5) * 1000);
const kodeBaru = () => { let k; do k = 'R-' + (1000 + Math.floor(Math.random() * 9000)); while (BOOKING.some(b => b.kode === k)); return k; };
// Data lama hanya menyimpan jumlah unit. Diubah jadi daftar unit yang platnya bisa diisi.
const rapikanMobil = m => { if (!m.units) m.units = Array.from({ length: m.unit || 1 }, (_, i) => ({ id: 'u' + (i + 1), plat: '', warna: '', catatan: '' })); delete m.unit; };
const rapikanUnit = () => { for (const b of BOOKING) { if (b.unit || ['masuk', 'tolak', 'batal'].includes(b.status)) continue; const m = MOBIL.find(x => x.id === b.mobil); if (m) b.unit = (unitKosong(m, b.mulai, b.hari, b.id)[0] || m.units[0])?.id; } };
// Melengkapi booking dari data contoh dan dari versi panel sebelumnya.
const rapikan = (b, i) => {
  b.dibuat ||= b.riwayat?.[0]?.w || new Date(Date.now() - (20 - i) * 9e5).toISOString();
  if (b.status === 'tunggu') { b.status = 'masuk'; delete b.unit; }
  if (b.status === 'masuk' && b.sumber !== 'admin') b.batas ||= batasBaru();
  if (b.riwayat) return b;
  const m = MOBIL.find(x => x.id === b.mobil), k = Tanggal.hariIni();
  if (b.status === 'jadi' && b.mulai <= k && !b.tetap) b.status = kembali(b) < k ? 'selesai' : 'jalan';
  Object.assign(b, { kode: b.kode || 'R-' + (2101 + i * 37), mobilNama: m ? `${m.merek} ${m.nama}` : '', harga: m?.harga || 0, tarifSopir: RENTAL.sopirPerHari || 0, sopir: !!(b.sopir || m?.wajibSopir), dibayar: 0, riwayat: [] });
  if (b.status === 'servis') return b;
  if (b.status !== 'masuk') b.dp = hitungDp(totalSewa(b));
  if (b.status === 'jadi') b.dibayar = b.dp;
  if (['jalan', 'selesai'].includes(b.status)) b.dibayar = totalSewa(b);
  return b;
};
const pakaiBooking = () => RENTAL.booking !== false;
const barisKursi = m => m.baris || ({ 2: [2], 4: [2, 2], 5: [2, 3], 6: [2, 2, 2], 7: [2, 3, 2], 8: [2, 3, 3], 15: [3, 3, 3, 3, 4] })[m.kursi] || [2, ...Array(Math.floor((m.kursi - 2) / 3)).fill(3), ...((m.kursi - 2) % 3 ? [(m.kursi - 2) % 3] : [])];

// Di server tidak ada halaman, jadi bagian ini dilewati.
if (typeof document !== 'undefined') {
  MOBIL.forEach(rapikanMobil);
  const d = Simpanan.baca();
  if (d) Simpanan.pasang(d);
  else if (typeof BOOKING_CONTOH !== 'undefined') BOOKING.push(...BOOKING_CONTOH.map((b, i) => ({ id: 'contoh-' + i, ...b, mulai: Tanggal.tambah(Tanggal.hariIni(), b.mulai) })).map(rapikan));
  rapikanUnit();
  // Website hanya menampilkan mobil yang tidak disembunyikan. Panel tetap melihat semuanya.
  if (document.body.dataset.halaman !== 'panel') MOBIL.splice(0, MOBIL.length, ...MOBIL.filter(m => !m.sembunyi));
}
