// Penyimpanan data panel dan hitungan mobil yang kosong. Dipakai website dan panel.
// Versi contoh menyimpan di peramban ini saja. Nanti diganti server, tanpa mengubah halaman lain.
const BOOKING = [];
const Tanggal = {
  iso: d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-'),
  tambah: (iso, n) => { const d = new Date(iso + 'T12:00'); d.setDate(d.getDate() + n); return Tanggal.iso(d); },
  hariIni: () => Tanggal.iso(new Date()),
};
const Simpanan = {
  kunci: 'rental-panel-1',
  isi: () => ({ rental: RENTAL, mobil: MOBIL, pelanggan: PELANGGAN, booking: BOOKING }),
  pasang(d) {
    Object.assign(RENTAL, d.rental);
    for (const [wadah, isi] of [[MOBIL, d.mobil], [PELANGGAN, d.pelanggan], [BOOKING, d.booking]]) if (Array.isArray(isi)) wadah.splice(0, wadah.length, ...isi);
  },
  baca() { try { return JSON.parse(localStorage.getItem(this.kunci)); } catch { return null; } },
  // false kalau penyimpanan penuh atau diblokir peramban.
  tulis(d = this.isi()) { try { localStorage.setItem(this.kunci, JSON.stringify(d)); return true; } catch { return false; } },
  contohLagi() { try { localStorage.removeItem(this.kunci); } catch {} },
};

// status 'jadi' dan 'servis' mengunci satu unit. 'masuk' baru permintaan dari website, belum mengunci.
const mengunci = b => b.status !== 'masuk';
const kembali = b => Tanggal.tambah(b.mulai, b.hari);
const terpakai = (id, iso, kecuali) => BOOKING.filter(b => b.mobil === id && mengunci(b) && b.id !== kecuali && b.mulai <= iso && iso < kembali(b)).length;
const sisaUnit = (m, mulai, hari, kecuali) => Math.min(...Array.from({ length: hari }, (_, i) => (m.unit ?? 1) - terpakai(m.id, Tanggal.tambah(mulai, i), kecuali)));
const pakaiBooking = () => RENTAL.booking !== false;
const barisKursi = m => m.baris || ({ 2: [2], 4: [2, 2], 5: [2, 3], 6: [2, 2, 2], 7: [2, 3, 2], 8: [2, 3, 3], 15: [3, 3, 3, 3, 4] })[m.kursi] || [2, ...Array(Math.floor((m.kursi - 2) / 3)).fill(3), ...((m.kursi - 2) % 3 ? [(m.kursi - 2) % 3] : [])];

{
  const d = Simpanan.baca();
  if (d) Simpanan.pasang(d);
  else if (typeof BOOKING_CONTOH !== 'undefined') BOOKING.push(...BOOKING_CONTOH.map((b, i) => ({ id: 'contoh-' + i, ...b, mulai: Tanggal.tambah(Tanggal.hariIni(), b.mulai) })));
  // Website hanya menampilkan mobil yang tidak disembunyikan. Panel tetap melihat semuanya.
  if (document.body.dataset.halaman !== 'panel') MOBIL.splice(0, MOBIL.length, ...MOBIL.filter(m => !m.sembunyi));
}
