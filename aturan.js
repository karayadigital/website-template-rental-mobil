// Aturan sistem booking: siapa boleh pindah ke status apa, dan syaratnya. Hanya dipakai panel.
// Aturan.jalankan(id, aksi, data) mengembalikan '' kalau berhasil, atau alasan kenapa ditolak.
const Aturan = (() => {
  const kini = Tanggal.hariIni, cari = id => MOBIL.find(m => m.id === id), ambil = id => BOOKING.find(b => b.id === id);
  const uang = n => 'Rp' + String(n).replace(/\B(?=(\d{3})+$)/g, '.');
  const tgl = iso => new Date(iso + 'T12:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  const bulat = n => Number.isInteger(n) && n >= 0;
  const nomor = s => String(s || '').replace(/\D/g, '').replace(/^0/, '62').replace(/^8/, '628');
  const sisaBayar = b => totalSewa(b) - (b.dibayar || 0);
  const catat = (b, t) => b.riwayat.push({ w: new Date().toISOString(), t });

  const STATUS = { masuk: 'Permintaan baru', tunggu: 'Menunggu DP', jadi: 'DP diterima', jalan: 'Sedang disewa', selesai: 'Selesai', batal: 'Dibatalkan', tolak: 'Ditolak', servis: 'Servis' };
  const aktif = b => ['masuk', 'tunggu', 'jadi', 'jalan', 'servis'].includes(b.status);
  const namaStatus = b => dpLewat(b) ? 'Batas DP lewat' : b.status === 'jalan' && kembali(b) < kini() ? 'Telat kembali' : ['masuk', 'tunggu', 'jadi'].includes(b.status) && b.mulai < kini() ? (b.status === 'jadi' ? 'Belum diambil' : 'Tanggal lewat') : STATUS[b.status];

  const cekTanggal = (mulai, hari) => !/^\d{4}-\d\d-\d\d$/.test(mulai || '') ? 'Isi tanggal mulai.' : !Number.isInteger(hari) || hari < 1 || hari > 90 ? 'Lama sewa harus 1 sampai 90 hari.' : mulai < kini() ? 'Tanggal mulainya sudah lewat. Ubah tanggalnya dulu.' : mulai > Tanggal.tambah(kini(), 365) ? 'Tanggal mulai paling jauh satu tahun dari sekarang.' : '';
  const cekMuat = (id, mulai, hari, kecuali) => { const m = cari(id); return !m ? 'Mobil ini sudah tidak ada di katalog. Pilih mobil lain.' : sisaUnit(m, mulai, hari, kecuali) <= 0 ? `Semua unit ${m.merek} ${m.nama} sudah terpakai di tanggal itu. Pilih tanggal atau mobil lain.` : ''; };
  const cekJadwal = (id, mulai, hari, kecuali) => cekTanggal(mulai, hari) || cekMuat(id, mulai, hari, kecuali);
  const cekOrang = d => !d.nama ? 'Isi nama penyewa.' : !/^62\d{8,13}$/.test(nomor(d.telp)) ? 'Nomor WhatsApp penyewa belum benar.' : '';
  const cekDp = (dp, total) => !bulat(dp) || dp < 1 ? 'DP harus diisi.' : dp > total ? `DP tidak boleh lebih dari total ${uang(total)}.` : '';
  const cekBayar = (n, batas) => !bulat(n) ? 'Isi jumlah bayar dengan angka.' : n > Math.max(0, batas) ? `Pembayaran melebihi sisa ${uang(Math.max(0, batas))}.` : '';
  // Unit yang sedang benar-benar di luar, supaya mobil yang belum balik tidak diserahkan dua kali.
  const diLuar = id => BOOKING.filter(b => b.mobil === id && (b.status === 'jalan' || (b.status === 'servis' && b.mulai <= kini()))).length;
  const dpNya = b => b.dp || hitungDp(totalSewa(b));
  const tahan = b => { b.batas = Date.now() + (RENTAL.dpJam || 3) * 36e5; };

  const AKSI = {
    mintaDp: { dari: ['masuk', 'tunggu'],
      cek: (b, d) => cekOrang(d) || cekJadwal(b.mobil, b.mulai, b.hari, b.id) || cekDp(d.dp, totalSewa(b)),
      jalan(b, d) { const lagi = b.status === 'tunggu'; Object.assign(b, { nama: d.nama, telp: nomor(d.telp), dp: d.dp, status: 'tunggu' }); tahan(b); catat(b, `${lagi ? 'Batas DP diperpanjang' : 'Mobil ditahan, menunggu DP'} ${uang(d.dp)}`); } },
    terimaDp: { dari: ['masuk', 'tunggu'],
      cek: (b, d) => cekOrang({ nama: d.nama ?? b.nama, telp: d.telp ?? b.telp }) || cekJadwal(b.mobil, b.mulai, b.hari, b.id) || cekBayar(d.jumlah, totalSewa(b)) || (d.jumlah < dpNya(b) ? `DP kurang dari yang diminta, ${uang(dpNya(b))}.` : !d.sudahCek ? 'Cek dulu uangnya sudah masuk, lalu centang.' : ''),
      jalan(b, d) { b.dp = dpNya(b); if (d.nama) b.nama = d.nama; if (d.telp) b.telp = nomor(d.telp); b.dibayar = d.jumlah; b.status = 'jadi'; delete b.batas; catat(b, `DP ${uang(d.jumlah)} diterima lewat ${d.cara}. Booking diterima`); } },
    tolak: { dari: ['masuk'], cek: (b, d) => d.alasan ? '' : 'Isi alasannya.', jalan(b, d) { b.status = 'tolak'; catat(b, `Permintaan ditolak: ${d.alasan}`); } },
    batal: { dari: ['tunggu', 'jadi'],
      cek: (b, d) => !d.alasan ? 'Isi alasannya.' : b.dibayar > 0 && !['hangus', 'dikembalikan'].includes(d.uangnya) ? 'Pilih uang yang sudah dibayar mau diapakan.' : '',
      jalan(b, d) { if (b.dibayar > 0) b.uangBatal = d.uangnya; b.status = 'batal'; delete b.batas; catat(b, `Dibatalkan: ${d.alasan}${b.uangBatal ? `. ${uang(b.dibayar)} ${b.uangBatal}` : ''}`); } },
    ubah: { dari: ['masuk', 'tunggu', 'jadi'],
      cek: (b, d) => cekJadwal(d.mobil, d.mulai, d.hari, b.id) || (['mobil', 'mulai', 'hari', 'sopir'].every(k => b[k] === d[k]) ? 'Belum ada yang diubah.' : cari(d.mobil).wajibSopir && !d.sopir ? 'Mobil ini hanya disewakan dengan sopir.' : !d.alasan && b.status === 'jadi' ? 'Isi alasan perubahan, karena DP sudah diterima.' : ''),
      jalan(b, d) {
        const lama = `${b.mobilNama}, ${tgl(b.mulai)}, ${b.hari} hari`, m = cari(d.mobil);
        if (b.mobil !== m.id) Object.assign(b, { mobil: m.id, mobilNama: `${m.merek} ${m.nama}`, harga: m.harga });
        Object.assign(b, { mulai: d.mulai, hari: d.hari, sopir: d.sopir });
        if (b.status !== 'jadi') b.dp = hitungDp(totalSewa(b));
        catat(b, `Diubah dari ${lama} ke ${b.mobilNama}, ${tgl(b.mulai)}, ${b.hari} hari${d.alasan ? `: ${d.alasan}` : ''}`);
      } },
    serah: { dari: ['jadi'],
      cek: (b, d) => b.mulai > kini() ? `Mobil baru bisa diserahkan tanggal ${tgl(b.mulai)}. Kalau dimajukan, ubah tanggalnya dulu.` : kembali(b) <= kini() ? 'Masa sewanya sudah lewat. Ubah tanggal atau batalkan booking ini.' : !cari(b.mobil) ? 'Mobil ini sudah tidak ada di katalog.' : diLuar(b.mobil) >= (cari(b.mobil).unit ?? 1) ? 'Unitnya belum ada di tempat. Terima dulu mobil yang belum kembali.' : cekBayar(d.jumlah, sisaBayar(b)) || (!d.sudahCek ? 'Centang dulu pengecekannya.' : ''),
      jalan(b, d) { b.dibayar += d.jumlah; b.status = 'jalan'; catat(b, `Mobil diserahkan${d.jumlah ? `, dibayar ${uang(d.jumlah)}` : ''}`); } },
    panjang: { dari: ['jalan'],
      cek(b, d) {
        if (!Number.isInteger(d.hari) || d.hari < 1 || d.hari > 60) return 'Tambahan harus 1 sampai 60 hari.';
        const dari = kembali(b) > kini() ? kembali(b) : kini(), sampai = Tanggal.tambah(kembali(b), d.hari), n = Math.round((new Date(sampai + 'T12:00') - new Date(dari + 'T12:00')) / 864e5);
        return sampai < kini() ? 'Tanggal kembali yang baru masih sudah lewat. Tambah harinya.' : n > 0 ? cekMuat(b.mobil, dari, n, b.id) && 'Tidak bisa diperpanjang. Mobilnya sudah dibooking orang lain di tanggal itu.' : '';
      },
      jalan(b, d) { b.hari += d.hari; catat(b, `Diperpanjang ${d.hari} hari, kembali ${tgl(kembali(b))}`); } },
    terima: { dari: ['jalan'],
      cek: (b, d) => !bulat(d.tambahan) ? 'Isi biaya tambahan dengan angka, atau 0.' : cekBayar(d.jumlah, sisaBayar(b) + d.tambahan) || (!d.sudahCek ? 'Centang dulu pengecekannya.' : ''),
      jalan(b, d) { b.tambahan = (b.tambahan || 0) + d.tambahan; b.dibayar += d.jumlah; b.status = 'selesai'; b.balik = kini(); catat(b, `Mobil kembali${d.tambahan ? `, biaya tambahan ${uang(d.tambahan)}` : ''}${d.jumlah ? `, dibayar ${uang(d.jumlah)}` : ''}`); } },
    lunasi: { dari: ['jadi', 'jalan', 'selesai'], cek: (b, d) => d.jumlah < 1 ? 'Isi jumlah bayar.' : cekBayar(d.jumlah, sisaBayar(b)), jalan(b, d) { b.dibayar += d.jumlah; catat(b, `Dibayar ${uang(d.jumlah)}`); } },
    servisSelesai: { dari: ['servis'], cek: b => b.mulai > kini() ? 'Servisnya belum mulai. Batalkan saja.' : '', jalan(b) { b.status = 'selesai'; b.servis = true; b.balik = kini(); catat(b, 'Servis selesai, unit bisa disewa lagi'); } },
    servisBatal: { dari: ['servis'], cek: b => b.mulai <= kini() ? 'Servisnya sudah jalan. Pakai Servis selesai.' : '', jalan(b) { b.status = 'batal'; b.servis = true; catat(b, 'Servis dibatalkan'); } },
  };

  // Booking yang dicatat admin (telepon atau datang langsung) tetap lewat tahap DP.
  function buat(d) {
    const servis = d.jenis === 'servis', m = cari(d.mobil);
    const salah = servis ? (d.nama ? '' : 'Isi keterangan servisnya.') : cekOrang(d);
    if (salah) return salah;
    const jadwal = cekJadwal(d.mobil, d.mulai, d.hari); if (jadwal) return jadwal;
    if (!servis && m.wajibSopir && !d.sopir) return 'Mobil ini hanya disewakan dengan sopir.';
    const kode = kodeBaru(), b = { id: kode, kode, mobil: m.id, mobilNama: `${m.merek} ${m.nama}`, harga: servis ? 0 : m.harga, tarifSopir: RENTAL.sopirPerHari || 0, sopir: !servis && !!d.sopir, mulai: d.mulai, hari: d.hari, nama: d.nama, telp: servis ? '' : nomor(d.telp), status: servis ? 'servis' : 'tunggu', dibayar: 0, riwayat: [] };
    if (!servis) { b.dp = hitungDp(totalSewa(b)); tahan(b); }
    catat(b, servis ? 'Servis dicatat admin' : `Dicatat admin, menunggu DP ${uang(b.dp)}`);
    BOOKING.push(b); d.id = b.id; return '';
  }
  function jalankan(id, aksi, d = {}) {
    const b = ambil(id), a = AKSI[aksi];
    if (!b) return 'Booking ini sudah tidak ada.';
    if (!a.dari.includes(b.status)) return `Tidak bisa, karena statusnya sekarang ${namaStatus(b)}.`;
    const salah = a.cek(b, d);
    if (!salah) a.jalan(b, d);
    return salah;
  }

  // ---------- mobil ----------
  const aktifMobil = id => BOOKING.filter(b => b.mobil === id && aktif(b));
  const terbanyak = id => { const d = BOOKING.filter(b => b.mobil === id && mengunci(b)); return Math.max(0, ...d.map(b => terpakai(id, b.mulai < kini() ? kini() : b.mulai))); };
  const cekUnit = (id, unit) => { const n = Math.max(terbanyak(id), diLuar(id)); return unit < n ? `Jumlah unit tidak bisa kurang dari ${n}, karena sudah ada booking yang memakainya.` : ''; };
  const cekHapus = id => { const n = aktifMobil(id).length; return n ? `Masih ada ${n} booking atau servis yang aktif untuk mobil ini. Selesaikan atau batalkan dulu. Kalau cuma mau berhenti menerima booking baru, pakai Sembunyikan.` : ''; };

  return { dpNya, STATUS, aktif, diLuar, namaStatus, sisaBayar, nomor, buat, jalankan, aktifMobil, cekUnit, cekHapus, cekJadwal, bisa: (b, aksi) => AKSI[aksi].dari.includes(b.status) };
})();
