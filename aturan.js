// Aturan sistem booking: siapa boleh pindah ke status apa, dan syaratnya. Dipakai panel, website, dan server.
// Aturan.jalankan(id, aksi, data) mengembalikan '' kalau berhasil, atau alasan kenapa ditolak.
const Aturan = (() => {
  const kini = Tanggal.hariIni, cari = id => MOBIL.find(m => m.id === id), ambil = id => BOOKING.find(b => b.id === id);
  const uang = n => 'Rp' + String(n).replace(/\B(?=(\d{3})+$)/g, '.');
  const tgl = iso => new Date(iso + 'T12:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  const bulat = n => Number.isInteger(n) && n >= 0;
  const nomor = s => String(s || '').replace(/\D/g, '').replace(/^0/, '62').replace(/^8/, '628');
  const sisaBayar = b => totalSewa(b) - (b.dibayar || 0);
  const catat = (b, t) => b.riwayat.push({ w: new Date().toISOString(), t });

  const STATUS = { masuk: 'Permintaan baru', jadi: 'Belum diserahkan', jalan: 'Disewa', selesai: 'Selesai', batal: 'Dibatalkan', tolak: 'Ditolak', servis: 'Servis' };
  const aktif = b => ['masuk', 'jadi', 'jalan', 'servis'].includes(b.status);
  const namaStatus = b => b.otomatis ? 'Batal otomatis' : b.status === 'jalan' && kembali(b) < kini() ? 'Telat kembali' : ['masuk', 'jadi'].includes(b.status) && b.mulai < kini() ? (b.status === 'jadi' ? 'Belum diambil' : 'Tanggal lewat') : STATUS[b.status];

  const cekTanggal = (mulai, hari) => !/^\d{4}-\d\d-\d\d$/.test(mulai || '') ? 'Isi tanggal mulai.' : !Number.isInteger(hari) || hari < 1 || hari > 90 ? 'Lama sewa harus 1 sampai 90 hari.' : mulai < kini() ? 'Tanggal mulainya sudah lewat. Ubah tanggalnya dulu.' : mulai > Tanggal.tambah(kini(), 365) ? 'Tanggal mulai paling jauh satu tahun dari sekarang.' : '';
  const cekMuat = (id, mulai, hari, kecuali) => { const m = cari(id); return !m ? 'Kendaraan ini sudah tidak ada di katalog. Pilih kendaraan lain.' : sisaUnit(m, mulai, hari, kecuali) <= 0 ? `Tidak ada unit ${m.merek} ${m.nama} yang kosong penuh di tanggal itu. Pilih tanggal atau kendaraan lain.` : ''; };
  const cekJadwal = (id, mulai, hari, kecuali) => cekTanggal(mulai, hari) || cekMuat(id, mulai, hari, kecuali);
  const cekOrang = d => !d.nama ? 'Isi nama penyewa.' : !/^62\d{8,13}$/.test(nomor(d.telp)) ? 'Nomor WhatsApp penyewa belum benar.' : '';
  const cekSopir = (m, sopir) => m.wajibSopir && !sopir ? 'Kendaraan ini hanya disewakan dengan sopir.' : JENIS[jenisnya(m)].tanpaSopir && sopir ? 'Kendaraan ini tidak disewakan dengan sopir.' : '';
  const cekHarga = d => !bulat(d.harga) || d.harga < 1 ? 'Isi harga per hari dengan angka.' : !bulat(d.tarifSopir) ? 'Isi tarif sopir dengan angka, atau 0.' : '';
  const cekDp = (dp, total) => !bulat(dp) || dp < 1 ? 'DP harus diisi.' : dp > total ? `DP tidak boleh lebih dari total ${uang(total)}.` : '';
  const cekBayar = (n, batas) => !bulat(n) ? 'Isi jumlah bayar dengan angka.' : n > Math.max(0, batas) ? `Pembayaran melebihi sisa ${uang(Math.max(0, batas))}.` : '';
  // Unit yang sedang benar-benar di luar, supaya kendaraan yang belum balik tidak diserahkan dua kali.
  const diLuar = (id, unit) => BOOKING.some(b => b.mobil === id && b.unit === unit && (b.status === 'jalan' || (b.status === 'servis' && b.mulai <= kini())));
  const pilihUnit = (b, mau = b.unit) => { const k = unitKosong(cari(b.mobil), b.mulai, b.hari, b.id); return (k.find(u => u.id === mau) || k[0]).id; };
  const cekPilihan = (idMobil, unit, mulai, hari, kecuali) => unitKosong(cari(idMobil), mulai, hari, kecuali).some(u => u.id === unit) ? '' : 'Unit itu sudah terpakai di tanggal ini. Pilih unit lain.';
  const plat = b => namaUnit(cari(b.mobil), cariUnit(b));
  const dpNya = b => b.dp || hitungDp(totalSewa(b));
  const AKSI = {
    // Harga, tarif sopir, dan potongan hasil nego hanya berlaku untuk booking ini. Harga di katalog tidak berubah.
    nego: { dari: ['masuk', 'jadi', 'jalan'],
      cek(b, d) {
        if (cekHarga(d)) return cekHarga(d);
        if (!bulat(d.potongan)) return 'Isi potongan dengan angka, atau 0.';
        const total = totalSewa({ ...b, ...d });
        if (total < 1) return 'Potongannya melebihi total sewa.';
        if (total < b.dibayar) return `Total baru ${uang(total)} lebih kecil dari yang sudah dibayar, ${uang(b.dibayar)}.`;
        if (b.status === 'masuk' && d.dp !== undefined && cekDp(d.dp, total)) return cekDp(d.dp, total);
        return b.harga === d.harga && b.tarifSopir === d.tarifSopir && (b.potongan || 0) === d.potongan && (b.status !== 'masuk' || (d.dp ?? hitungDp(total)) === dpNya(b)) ? 'Belum ada yang diubah.' : '';
      },
      jalan(b, d) {
        const lama = totalSewa(b), dp = dpNya(b);
        if (!b.nego) b.nego = { harga: b.harga, tarifSopir: b.tarifSopir };
        Object.assign(b, { harga: d.harga, tarifSopir: d.tarifSopir, potongan: d.potongan });
        if (b.status === 'masuk') b.dp = d.dp ?? hitungDp(totalSewa(b));
        catat(b, `Nego disepakati, total ${uang(lama)} jadi ${uang(totalSewa(b))}${b.status === 'masuk' && b.dp !== dp ? `, DP ${uang(b.dp)}` : ''}${d.alasan ? `: ${d.alasan}` : ''}`);
      } },
    terimaDp: { dari: ['masuk'],
      cek: (b, d) => cekOrang({ nama: d.nama ?? b.nama, telp: d.telp ?? b.telp }) || cekJadwal(b.mobil, b.mulai, b.hari, b.id) || (d.unit ? cekPilihan(b.mobil, d.unit, b.mulai, b.hari, b.id) : '') || cekBayar(d.jumlah, totalSewa(b)) || (d.jumlah < dpNya(b) ? `DP kurang dari yang diminta, ${uang(dpNya(b))}.` : !d.sudahCek ? 'Cek dulu uangnya sudah masuk, lalu centang.' : ''),
      jalan(b, d) { b.dp = dpNya(b); if (d.nama) b.nama = d.nama; if (d.telp) b.telp = nomor(d.telp); b.dibayar = d.jumlah; b.unit = pilihUnit(b, d.unit); b.status = 'jadi'; delete b.batas; catat(b, `DP ${uang(d.jumlah)} diterima lewat ${d.cara}. Booking diterima`); } },
    // Untuk DP yang ternyata masuk setelah batas waktu. Kembali jadi permintaan, jadi ketersediaannya dicek lagi.
    aktifkan: { dari: ['batal'], cek: b => !b.otomatis ? 'Hanya booking yang batal otomatis yang bisa diaktifkan lagi.' : '', jalan(b) { delete b.otomatis; delete b.unit; b.status = 'masuk'; b.batas = batasBaru(); catat(b, 'Diaktifkan lagi oleh admin'); } },
    tolak: { dari: ['masuk'], cek: (b, d) => d.alasan ? '' : 'Isi alasannya.', jalan(b, d) { b.status = 'tolak'; catat(b, `Permintaan ditolak: ${d.alasan}`); } },
    batal: { dari: ['jadi'],
      cek: (b, d) => !d.alasan ? 'Isi alasannya.' : b.dibayar > 0 && !['hangus', 'dikembalikan'].includes(d.uangnya) ? 'Pilih uang yang sudah dibayar mau diapakan.' : '',
      jalan(b, d) { if (b.dibayar > 0) b.uangBatal = d.uangnya; b.status = 'batal'; delete b.batas; catat(b, `Dibatalkan: ${d.alasan}${b.uangBatal ? `. ${uang(b.dibayar)} ${b.uangBatal}` : ''}`); } },
    ubah: { dari: ['masuk', 'jadi'],
      cek: (b, d) => cekJadwal(d.mobil, d.mulai, d.hari, b.id) || (['mobil', 'mulai', 'hari', 'sopir'].every(k => b[k] === d[k]) ? 'Belum ada yang diubah.' : cekSopir(cari(d.mobil), d.sopir) ? cekSopir(cari(d.mobil), d.sopir) : !d.alasan && b.status === 'jadi' ? 'Isi alasan perubahan, karena DP sudah diterima.' : ''),
      jalan(b, d) {
        const lama = `${b.mobilNama}, ${tgl(b.mulai)}, ${b.hari} hari`, m = cari(d.mobil);
        if (b.mobil !== m.id) Object.assign(b, { mobil: m.id, mobilNama: `${m.merek} ${m.nama}`, harga: m.harga, tarifSopir: RENTAL.sopirPerHari || 0, potongan: 0, nego: undefined });
        Object.assign(b, { mulai: d.mulai, hari: d.hari, sopir: d.sopir });
        if (b.status !== 'masuk') b.unit = pilihUnit(b);
        if (b.status !== 'jadi') b.dp = hitungDp(totalSewa(b));
        catat(b, `Diubah dari ${lama} ke ${b.mobilNama}, ${tgl(b.mulai)}, ${b.hari} hari${d.alasan ? `: ${d.alasan}` : ''}`);
      } },
    gantiUnit: { dari: ['jadi', 'servis'],
      cek: (b, d) => !cari(b.mobil) ? 'Kendaraan ini sudah tidak ada di katalog.' : d.unit === b.unit ? 'Unitnya masih sama.' : cekPilihan(b.mobil, d.unit, b.mulai, b.hari, b.id),
      jalan(b, d) { const lama = plat(b); b.unit = d.unit; catat(b, `Unit diganti dari ${lama} ke ${plat(b)}`); } },
    serah: { dari: ['jadi'],
      cek: (b, d) => b.mulai > kini() ? `Kendaraan baru bisa diserahkan tanggal ${tgl(b.mulai)}. Kalau dimajukan, ubah tanggalnya dulu.` : kembali(b) <= kini() ? 'Masa sewanya sudah lewat. Ubah tanggal atau batalkan booking ini.' : !cari(b.mobil) ? 'Kendaraan ini sudah tidak ada di katalog.' : cekPilihan(b.mobil, d.unit, b.mulai, b.hari, b.id) || (diLuar(b.mobil, d.unit) ? 'Unit itu belum ada di tempat. Terima dulu kendaraannya, atau pilih unit lain.' : !b.sopir && !d.dokumen.length ? 'Pilih dokumen yang diberikan customer. Untuk lepas kunci minimal satu.' : '') || cekBayar(d.jumlah, sisaBayar(b)) || (!d.sudahCek ? 'Centang dulu pengecekannya.' : ''),
      jalan(b, d) { Object.assign(b, { unit: d.unit, dokumen: d.dokumen, kondisiKeluar: d.kondisi, kmKeluar: d.km, status: 'jalan', diserahkan: new Date().toISOString() }); b.dibayar += d.jumlah; catat(b, `Unit ${plat(b)} diserahkan${d.dokumen.length ? `, dokumen: ${d.dokumen.join(', ')}` : ''}${d.jumlah ? `, dibayar ${uang(d.jumlah)}` : ''}`); } },
    panjang: { dari: ['jalan'],
      cek(b, d) {
        if (!Number.isInteger(d.hari) || d.hari < 1 || d.hari > 60) return 'Tambahan harus 1 sampai 60 hari.';
        const dari = kembali(b) > kini() ? kembali(b) : kini(), sampai = Tanggal.tambah(kembali(b), d.hari), n = Math.round((new Date(sampai + 'T12:00') - new Date(dari + 'T12:00')) / 864e5);
        return sampai < kini() ? 'Tanggal kembali yang baru masih sudah lewat. Tambah harinya.' : n > 0 && BOOKING.some(x => x.id !== b.id && x.mobil === b.mobil && tabrakan(x, b.unit, dari, sampai)) ? 'Tidak bisa diperpanjang. Unit ini sudah dibooking orang lain di tanggal itu. Pindahkan booking itu ke unit lain dulu.' : '';
      },
      jalan(b, d) { b.hari += d.hari; catat(b, `Diperpanjang ${d.hari} hari, kembali ${tgl(kembali(b))}`); } },
    terima: { dari: ['jalan'],
      cek: (b, d) => d.km && b.kmKeluar && d.km < b.kmKeluar ? `Kilometer kembali tidak bisa kurang dari ${b.kmKeluar}.` : !bulat(d.tambahan) ? 'Isi biaya tambahan dengan angka, atau 0.' : cekBayar(d.jumlah, sisaBayar(b) + d.tambahan) || (!d.sudahCek ? 'Centang dulu pengecekannya.' : ''),
      jalan(b, d) { b.tambahan = (b.tambahan || 0) + d.tambahan; b.dibayar += d.jumlah; b.status = 'selesai'; b.balik = kini(); b.kondisiKembali = d.kondisi; b.kmKembali = d.km; catat(b, `Unit ${plat(b)} kembali${d.tambahan ? `, biaya tambahan ${uang(d.tambahan)}` : ''}${d.jumlah ? `, dibayar ${uang(d.jumlah)}` : ''}`); } },
    lunasi: { dari: ['jadi', 'jalan', 'selesai'], cek: (b, d) => d.jumlah < 1 ? 'Isi jumlah bayar.' : cekBayar(d.jumlah, sisaBayar(b)), jalan(b, d) { b.dibayar += d.jumlah; catat(b, `Dibayar ${uang(d.jumlah)}`); } },
    servisSelesai: { dari: ['servis'], cek: b => b.mulai > kini() ? 'Servisnya belum mulai. Batalkan saja.' : '', jalan(b) { b.status = 'selesai'; b.servis = true; b.balik = kini(); catat(b, 'Servis selesai, unit bisa disewa lagi'); } },
    servisBatal: { dari: ['servis'], cek: b => b.mulai <= kini() ? 'Servisnya sudah jalan. Pakai Servis selesai.' : '', jalan(b) { b.status = 'batal'; b.servis = true; catat(b, 'Servis dibatalkan'); } },
  };

  // Booking yang dicatat admin (telepon atau datang langsung) tetap harus diterima dengan DP, tapi tidak batal otomatis.
  function buat(d) {
    const servis = d.jenis === 'servis', m = cari(d.mobil);
    const salah = servis ? (d.nama ? '' : 'Isi keterangan servisnya.') : cekOrang(d);
    if (salah) return salah;
    const jadwal = cekJadwal(d.mobil, d.mulai, d.hari); if (jadwal) return jadwal;
    if (!servis && cekSopir(m, d.sopir)) return cekSopir(m, d.sopir);
    const harga = d.harga ?? m.harga, tarifSopir = d.tarifSopir ?? (RENTAL.sopirPerHari || 0), nego = harga !== m.harga || tarifSopir !== (RENTAL.sopirPerHari || 0);
    if (!servis && cekHarga({ harga, tarifSopir })) return cekHarga({ harga, tarifSopir });
    const pilihan = d.unit && cekPilihan(d.mobil, d.unit, d.mulai, d.hari); if (pilihan) return pilihan;
    const kode = kodeBaru(), b = { id: kode, kode, mobil: m.id, mobilNama: `${m.merek} ${m.nama}`, harga: servis ? 0 : harga, tarifSopir, ...(nego && !servis && { nego: { harga: m.harga, tarifSopir: RENTAL.sopirPerHari || 0 } }), sumber: 'admin', sopir: !servis && !!d.sopir, mulai: d.mulai, hari: d.hari, nama: d.nama, telp: servis ? '' : nomor(d.telp), status: servis ? 'servis' : 'masuk', dibuat: new Date().toISOString(), dibayar: 0, riwayat: [] };
    if (servis) b.unit = pilihUnit(b, d.unit); else b.dp = hitungDp(totalSewa(b));
    catat(b, servis ? 'Servis dicatat admin' : `Dicatat admin, DP ${uang(b.dp)} belum diterima`);
    BOOKING.push(b); d.id = b.id; return '';
  }
  function jalankan(id, aksi, d = {}) {
    const b = ambil(id), a = Object.hasOwn(AKSI, aksi) && AKSI[aksi];
    if (!a) return 'Tindakan tidak dikenal.';
    if (!b) return 'Booking ini sudah tidak ada.';
    if (!a.dari.includes(b.status)) return `Tidak bisa, karena statusnya sekarang ${namaStatus(b)}.`;
    const salah = a.cek(b, d);
    if (!salah) a.jalan(b, d);
    return salah;
  }

  // ---------- mobil ----------
  const aktifMobil = id => BOOKING.filter(b => b.mobil === id && aktif(b));
  const cekUnits = (id, units) => {
    if (!units.length) return 'Kendaraan harus punya minimal satu unit.';
    const rapi = p => p.replace(/\s/g, '').toUpperCase(), semua = [...MOBIL.filter(m => m.id !== id).flatMap(m => m.units), ...units].map(u => rapi(u.plat)).filter(Boolean);
    const dobel = units.find(u => u.plat && semua.filter(p => p === rapi(u.plat)).length > 1);
    if (dobel) return `Plat ${dobel.plat} dipakai dua kali.`;
    const m = cari(id), hilang = m?.units.find(u => !units.some(x => x.id === u.id) && BOOKING.some(b => b.mobil === id && b.unit === u.id && aktif(b)));
    return hilang ? `Unit ${namaUnit(m, hilang)} masih punya booking atau servis yang aktif. Ganti unitnya atau selesaikan dulu.` : '';
  };
  const cekHapus = id => { const n = aktifMobil(id).length; return n ? `Masih ada ${n} booking atau servis yang aktif untuk kendaraan ini. Selesaikan atau batalkan dulu. Kalau cuma mau berhenti menerima booking baru, pakai Sembunyikan.` : ''; };

  return { cekTanggal, dpNya, STATUS, aktif, diLuar, namaStatus, sisaBayar, nomor, buat, jalankan, aktifMobil, plat, cekUnits, cekHapus, cekJadwal, bisa: (b, aksi) => AKSI[aksi].dari.includes(b.status) && (aksi !== 'aktifkan' || !!b.otomatis) };
})();
