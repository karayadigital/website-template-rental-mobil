// Data contoh untuk mencoba panel: 50 kendaraan, 50 booking di tiap tahap, dan 50 pesan.
// Semuanya bertanda contoh: true, jadi bisa dihapus sekaligus tanpa menyentuh data lain. Dipakai panel dan server.
const Contoh = (() => {
  const N = 50, asli = MOBIL.filter(m => m.foto).map(m => structuredClone(m));
  const ORANG = ['Andi', 'Budi', 'Citra', 'Dewi', 'Eko', 'Fajar', 'Gita', 'Hendra', 'Indah', 'Joko'], BELAKANG = ['Saputra', 'Lestari', 'Wijaya', 'Permata', 'Nugroho'];
  const WARNA = ['Putih', 'Hitam', 'Silver', 'Abu-abu'], SERVIS = ['Servis rutin', 'Ganti ban', 'Perbaikan AC', 'Ganti oli', 'Cat bumper'];
  const PERLU = [['Sewa harian', 'Mau tanya harga sewa untuk tiga hari, apakah sudah termasuk bensin?'], ['Kerja sama', 'Kantor kami butuh kendaraan operasional tiap bulan. Boleh minta penawarannya?'], ['Sewa bulanan', 'Apakah ada harga khusus untuk sewa satu bulan penuh?'], ['Rombongan', 'Kami rombongan 30 orang mau ke Bandung. Kendaraan apa yang cocok?'], ['Lainnya', 'Apakah kendaraannya bisa diantar ke bandara malam hari?']];
  // 50 kombinasi nama yang berbeda. Nomor dan emailnya sengaja bukan milik siapa pun.
  const nama = i => `${ORANG[i % 10]} ${BELAKANG[Math.floor(i / 10) % 5]}`, telp = i => '628000000' + String(1000 + i);
  const ada = () => [MOBIL, BOOKING, SURAT].some(w => w.some(x => x.contoh));

  function isi() {
    if (ada()) return 'Data contohnya sudah ada.';
    if (!asli.length) return 'Tidak ada kendaraan di data.js yang bisa dijadikan contoh.';
    const k = Tanggal.hariIni(), hari = n => Tanggal.tambah(k, n), lalu = jam => new Date(Date.now() - jam * 36e5).toISOString();
    const armada = Array.from({ length: N }, (_, i) => {
      const a = structuredClone(asli[i % asli.length]), umur = Math.floor(i / asli.length);
      return Object.assign(a, { id: 'contoh-' + (i + 1), nama: `${a.nama} ${+k.slice(0, 4) - 1 - umur}`, harga: Math.round(a.harga * (1 - umur * .04) / 5000) * 5000, unggulan: false, sembunyi: false, contoh: true,
        units: [1, 2, 3].map(u => ({ id: 'u' + u, plat: `B ${1000 + i * 3 + u} CTH`, warna: WARNA[(i + u) % 4], catatan: '' })) });
    });
    MOBIL.push(...armada);
    const catat = (status, i, x, riwayat) => {
      const m = armada[i], servis = status === 'servis', kode = kodeBaru(), sopir = !servis && !JENIS[jenisnya(m)].tanpaSopir && (!!m.wajibSopir || i % 3 === 0);
      const b = { id: kode, kode, contoh: true, sumber: 'admin', mobil: m.id, mobilNama: `${m.merek} ${m.nama}`, harga: servis ? 0 : m.harga, tarifSopir: RENTAL.sopirPerHari || 0, sopir, nama: servis ? SERVIS[i % 5] : nama(i), telp: servis ? '' : telp(i), status, dibuat: lalu(i + 1), dibayar: 0, ...x };
      if (!servis) b.dp = hitungDp(totalSewa(b));
      if (x.dibayar) b.dibayar = x.dibayar === 'dp' ? b.dp : totalSewa(b);
      b.riwayat = [{ w: b.dibuat, t: riwayat }]; BOOKING.push(b);
    };
    for (let i = 0; i < N; i++) {
      // Tiap tahap memakai unit yang berbeda, jadi jadwalnya tidak ada yang bertabrakan.
      catat('masuk', i, { mulai: hari(2 + i % 25), hari: 1 + i % 5 }, 'Data contoh, permintaan belum bayar DP');
      catat('jadi', i, { mulai: hari(i < 5 ? 0 : 1 + i % 20), hari: 1 + i % 6, unit: 'u3', dibayar: 'dp' }, 'Data contoh, DP sudah diterima');
      const telat = i % 12 === 5;
      catat('jalan', i, { mulai: hari(telat ? -4 : -(i % 4)), hari: telat ? 3 : i % 4 + (i % 7), unit: 'u1', dibayar: i % 2 ? 'lunas' : 'dp', ...(telat || i % 4 + i % 7 ? {} : { hari: 1 }) }, 'Data contoh, kendaraan sudah diserahkan');
      catat('servis', i, { mulai: hari(i % 4 ? 3 + i % 21 : -1), hari: 2 + i % 3, unit: 'u2' }, 'Data contoh, servis');
      catat('selesai', i, { mulai: hari(-20 - i), hari: 1 + i % 5, balik: hari(-19 - i + i % 5), unit: 'u1', dibayar: 'lunas' }, 'Data contoh, sewa selesai');
      catat(i % 2 ? 'tolak' : 'batal', i, { mulai: hari(-3 - i), hari: 1 + i % 4 }, i % 2 ? 'Data contoh, permintaan ditolak' : 'Data contoh, dibatalkan penyewa');
      const [perlu, pesan] = PERLU[i % 5];
      SURAT.push({ id: 's-contoh-' + (i + 1), contoh: true, nama: nama(i), instansi: i % 5 === 1 ? 'Kantor contoh' : '', email: `contoh${i + 1}@example.com`, telp: telp(i), perlu, pesan, w: lalu(2 + i * 5), dibaca: i >= 12 });
    }
    SURAT.sort((a, b) => a.w.localeCompare(b.w));
    return { info: `${N} kendaraan, ${N} booking di tiap tahap, dan ${N} pesan contoh ditambahkan.` };
  }
  // Kendaraan contoh yang sudah dibooking customer sungguhan tidak ikut dihapus.
  function hapus() {
    if (!ada()) return 'Tidak ada data contoh.';
    const buang = (w, f) => w.splice(0, w.length, ...w.filter(x => !f(x)));
    buang(BOOKING, b => b.contoh); buang(SURAT, s => s.contoh);
    buang(MOBIL, m => m.contoh && !Aturan.aktifMobil(m.id).length);
    const sisa = MOBIL.filter(m => m.contoh).length;
    return { info: sisa ? `${sisa} kendaraan contoh belum dihapus karena masih punya booking yang aktif.` : '' };
  }
  return { ada, isi, hapus };
})();
