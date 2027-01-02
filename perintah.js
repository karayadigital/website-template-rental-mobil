// Semua perubahan data lewat sini. Versi contoh menjalankannya di peramban, versi server menjalankannya di server,
// jadi pemeriksaannya sama persis. jalankan() mengembalikan { salah } atau { salah: '', id }.
const Perintah = (() => {
  const teks = (v, n) => String(v ?? '').trim().slice(0, n);
  const angka = (v, maks = 1e9) => Number.isFinite(+v) && +v > 0 ? Math.min(maks, Math.round(+v)) : 0;
  const atauKosong = (v, maks) => angka(v, maks) || undefined;
  const gambarSah = s => !s || (typeof s === 'string' && (/^(foto|logo|unggahan)\/[\w./-]+$/.test(s) || /^data:image\/(webp|png|jpeg);base64,[\w+/=]+$/.test(s)));
  const cari = id => MOBIL.find(m => m.id === id);
  const idBaru = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  // Isian Pengaturan yang boleh diubah dari panel, dengan panjang maksimalnya. Sisanya (warna, tanda, url) tetap dari data.js.
  const TEKS = { nama: 60, perusahaan: 80, kota: 60, jam: 60, wa: 20, email: 100, alamat: 250, titik: 60, bank: 40, norek: 40, atasNama: 60, pesanDp: 1200, pesanJadi: 1200, profil: 2000 };
  const ANGKA = { sopirPerHari: [0, 1e8], dpPersen: [10, 100], batasJam: [1, 72] };
  const KUNCI_RENTAL = [...Object.keys(TEKS), ...Object.keys(ANGKA), 'booking', 'logo', 'fotoProfil', 'peta'];

  // Beranda memuat tiga kendaraan. Yang baru dinyalakan menggantikan yang paling lama, dimulai dari yang sedang disembunyikan.
  // Mengembalikan kendaraan yang keluar dari beranda.
  function aturBeranda(x, nyala) {
    if (!nyala) { x.unggulan = false; delete x.unggulanSejak; return []; }
    if (x.unggulan) return [];
    x.unggulan = true; x.unggulanSejak = Date.now();
    const lain = MOBIL.filter(m => m.unggulan && m !== x).sort((a, b) => !!b.sembunyi - !!a.sembunyi || (a.unggulanSejak || 0) - (b.unggulanSejak || 0)), keluar = lain.slice(0, Math.max(0, lain.length - 2));
    keluar.forEach(m => { m.unggulan = false; delete m.unggulanSejak; });
    return keluar;
  }
  const kabarBeranda = keluar => keluar.length ? `${keluar.map(m => `${m.merek} ${m.nama}`).join(', ')} keluar dari beranda.` : '';

  const DAFTAR = {
    booking: d => Aturan.jalankan(d.id, d.aksi, d.data || {}),
    buat: d => { const isi = { ...d }, salah = Aturan.buat(isi); return salah || { id: isi.id }; },
    rental(d) {
      const baru = {};
      for (const k in TEKS) if (k in d) baru[k] = teks(d[k], TEKS[k]);
      for (const k in ANGKA) if (k in d) { const n = +d[k], [a, z] = ANGKA[k]; if (!Number.isInteger(n) || n < a || n > z) return `Angka pengaturan harus ${a} sampai ${z}.`; baru[k] = n; }
      if ('booking' in d) baru.booking = !!d.booking;
      if ('logo' in d) { if (!gambarSah(d.logo)) return 'Logonya tidak bisa dipakai.'; baru.logo = d.logo || ''; }
      if ('fotoProfil' in d) { if (!gambarSah(d.fotoProfil)) return 'Fotonya tidak bisa dipakai.'; baru.fotoProfil = d.fotoProfil || ''; }
      if ('nama' in baru && !baru.nama) return 'Isi nama rental.';
      if (baru.titik && !/^-?[\d.]+,-?[\d.]+$/.test(baru.titik)) return 'Titik peta harus dua angka koordinat, dipisah koma.';
      const titik = baru.titik ?? RENTAL.titik, alamat = baru.alamat ?? RENTAL.alamat;
      if (titik !== RENTAL.titik || alamat !== RENTAL.alamat) baru.peta = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(titik || alamat);
      Object.assign(RENTAL, baru); return '';
    },
    mobil(d) {
      const x = d.id ? cari(d.id) : null, jenis = JENIS[d.jenis] ? d.jenis : 'mobil', tanpa = JENIS[jenis].tanpaSopir;
      if (d.id && !x) return 'Kendaraan ini sudah dihapus.';
      if (!teks(d.merek, 40) || !teks(d.nama, 60)) return 'Isi merek dan nama kendaraan.';
      if (angka(d.harga) < 1000) return 'Harga per hari minimal Rp1.000.';
      if (!x && !d.foto) return 'Pilih foto kendaraannya dulu.';
      if (!gambarSah(d.foto) || !gambarSah(d.fotoKatalog)) return 'Fotonya tidak bisa dipakai. Pilih foto lain.';
      const transmisi = ['Manual', 'Matic'].filter(t => [].concat(d.transmisi).includes(t)), ukuran = [0, 1, 2].map(i => angka(d.ukuran?.[i], 30000));
      const units = (Array.isArray(d.units) ? d.units : []).slice(0, 200).map(u => ({ id: teks(u.id, 30) || 'u' + idBaru(), plat: teks(u.plat, 12).toUpperCase(), warna: teks(u.warna, 20), catatan: teks(u.catatan, 120) }));
      if (new Set(units.map(u => u.id)).size < units.length) return 'Ada unit yang tercatat dua kali.';
      const salah = Aturan.cekUnits(d.id, units); if (salah) return salah;
      const isi = { merek: teks(d.merek, 40), nama: teks(d.nama, 60), harga: angka(d.harga), units, jenis, kursi: jenis === 'motor' ? 2 : angka(d.kursi, 70) || 2, koper: angka(d.koper, 70), helm: jenis === 'motor' ? angka(d.helm, 4) : undefined, muatan: jenis === 'truk' ? atauKosong(d.muatan, 60000) : undefined,
        transmisi: transmisi.length ? transmisi : ['Matic'], bbm: teks(d.bbm, 20), cocok: teks(d.cocok, 90), wajibSopir: !!d.wajibSopir && !tanpa, mesin: atauKosong(d.mesin, 30000), tenaga: atauKosong(d.tenaga, 2000), tangki: atauKosong(d.tangki, 2000), ukuran: ukuran.every(Boolean) ? ukuran : undefined, foto: d.foto || undefined, fotoKatalog: d.fotoKatalog || undefined };
      if (!x) { const m = { id: 'm-' + idBaru(), ...isi }; MOBIL.push(m); return { id: m.id, info: kabarBeranda(aturBeranda(m, d.unggulan)) }; }
      if (isi.foto !== x.foto) isi.kredit = undefined; // kredit foto lama tidak berlaku untuk foto baru
      if (isi.kursi !== x.kursi || jenis !== jenisnya(x)) isi.baris = undefined;
      delete x.contoh; // sudah diubah admin, jadi bukan data contoh lagi
      Object.assign(x, isi); return { id: x.id, info: kabarBeranda(aturBeranda(x, d.unggulan)) };
    },
    beranda(d) { const m = cari(d.id); if (!m) return 'Kendaraan ini sudah dihapus.'; if (d.nyala && m.sembunyi) return 'Kendaraan ini sedang disembunyikan. Tampilkan dulu.'; return { info: kabarBeranda(aturBeranda(m, !!d.nyala)) }; },
    sembunyi(d) { const m = cari(d.id); if (!m) return 'Kendaraan ini sudah dihapus.'; m.sembunyi = !!d.sembunyi; return ''; },
    hapusMobil(d) { const i = MOBIL.findIndex(m => m.id === d.id); if (i < 0) return 'Kendaraan ini sudah dihapus.'; const salah = Aturan.cekHapus(d.id); if (!salah) MOBIL.splice(i, 1); return salah; },
    tambahLogo(d) {
      const logo = (Array.isArray(d.logo) ? d.logo : []).map(l => ({ nama: teks(l.nama, 60), logo: l.logo }));
      if (!logo.length || logo.some(l => !l.logo || !gambarSah(l.logo))) return 'Logonya tidak bisa dipakai.';
      if (PELANGGAN.length + logo.length > 60) return 'Logo pelanggan paling banyak 60.';
      PELANGGAN.push(...logo); return '';
    },
    // Nama ikut dikirim supaya yang terhapus tetap benar walau daftarnya baru berubah di perangkat lain.
    hapusLogo(d) { const i = PELANGGAN[d.i]?.nama === d.nama ? d.i : PELANGGAN.findIndex(p => p.nama === d.nama); if (i < 0) return 'Logo ini sudah dihapus.'; PELANGGAN.splice(i, 1); return ''; },
    bacaSurat(d) { const s = SURAT.find(s => s.id === d.id); if (!s) return 'Pesan ini sudah dihapus.'; s.dibaca = !!d.dibaca; return ''; },
    hapusSurat(d) { const i = SURAT.findIndex(s => s.id === d.id); if (i < 0) return 'Pesan ini sudah dihapus.'; SURAT.splice(i, 1); return ''; },
    isiContoh: () => Contoh.isi(),
    hapusContoh: () => Contoh.hapus(),
    hapusLogoContoh() { const s = PELANGGAN.filter(p => !p.bentuk); PELANGGAN.splice(0, PELANGGAN.length, ...s); return ''; },
  };
  function jalankan(nama, data) {
    if (!Object.hasOwn(DAFTAR, nama)) return { salah: 'Perintah tidak dikenal.' };
    const h = DAFTAR[nama](data || {});
    return typeof h === 'string' ? { salah: h } : { salah: '', ...h };
  }

  // Permintaan dari customer. Harga selalu diambil dari katalog, bukan dari kiriman peramban.
  // lama: permintaan milik customer yang sama untuk kendaraan yang sama, diperbarui selama belum diproses admin.
  function minta(d, lama, tambahan = {}) {
    if (!pakaiBooking()) return { salah: 'Booking lewat website sedang ditutup. Hubungi kami lewat WhatsApp.' };
    const m = cari(d.mobil), nama = teks(d.nama, 80), telp = Aturan.nomor(teks(d.telp, 25));
    if (!m || m.sembunyi) return { salah: 'Kendaraan ini sudah tidak tersedia. Pilih kendaraan lain.' };
    if (!nama) return { salah: 'Isi nama kamu.' };
    if (!/^62\d{8,13}$/.test(telp)) return { salah: 'Nomornya belum benar. Contoh: 0812 3456 7890.' };
    const hari = +d.hari, salah = Aturan.cekTanggal(d.mulai, hari); if (salah) return { salah };
    if (hari > 30) return { salah: 'Lama sewa harus 1 sampai 30 hari.' };
    const isi = { mulai: d.mulai, hari, sopir: !JENIS[jenisnya(m)].tanpaSopir && (!!m.wajibSopir || !!d.sopir), harga: m.harga, tarifSopir: RENTAL.sopirPerHari || 0, nama, telp };
    isi.dp = hitungDp(totalSewa(isi));
    const catat = t => ({ w: new Date().toISOString(), t });
    if (lama) { if (Object.keys(isi).some(k => lama[k] !== isi[k])) { Object.assign(lama, isi); lama.riwayat.push(catat('Customer mengubah permintaan di website')); } return { salah: '', booking: lama }; }
    const kode = kodeBaru(), b = { id: kode, kode, mobil: m.id, mobilNama: `${m.merek} ${m.nama}`, ...isi, ...tambahan, status: 'masuk', dibuat: new Date().toISOString(), batas: batasBaru(), dibayar: 0, riwayat: [catat('Permintaan masuk dari website')] };
    BOOKING.push(b); return { salah: '', booking: b };
  }
  // Pesan dari formulir Kontak.
  function surat(d) {
    const s = { nama: teks(d.nama, 80), instansi: teks(d.instansi, 80), email: teks(d.email, 100), telp: teks(d.telp, 25), perlu: teks(d.perlu, 60), pesan: teks(d.pesan, 3000) };
    if (!s.nama || !s.pesan) return { salah: 'Isi nama dan pesannya.' };
    if (!/^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(s.email)) return { salah: 'Alamat emailnya belum benar.' };
    if (SURAT.length >= 500) return { salah: 'Pesannya belum bisa diterima. Hubungi kami lewat WhatsApp.' };
    SURAT.push({ id: 's-' + idBaru(), ...s, w: new Date().toISOString(), dibaca: false }); return { salah: '' };
  }
  return { jalankan, minta, surat, KUNCI_RENTAL };
})();
