{
  const $ = id => document.getElementById(id);
  const aman = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const rp = n => 'Rp' + String(n).replace(/\B(?=(\d{3})+$)/g, '.');
  const tgl = (iso, o = { weekday: 'short', day: 'numeric', month: 'short' }) => new Date(iso + 'T12:00').toLocaleDateString('id-ID', o);
  const baru = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const cari = id => MOBIL.find(m => m.id === id);
  const judul = m => m ? `${m.merek} ${m.nama}` : 'Mobil sudah dihapus';
  const kotak = $('kotak');
  const Kini = Tanggal.hariIni;

  let waktuKabar;
  const kabar = s => { $('kabar').textContent = s; $('kabar').classList.add('ada'); clearTimeout(waktuKabar); waktuKabar = setTimeout(() => $('kabar').classList.remove('ada'), 3200); };
  // Kalau gagal menyimpan, perubahan dibatalkan supaya layar tidak menampilkan yang tidak tersimpan.
  const simpan = (ubah, pesan) => {
    const lama = JSON.parse(JSON.stringify(Simpanan.isi()));
    ubah();
    if (!Simpanan.tulis()) { Simpanan.pasang(lama); tampil(); kabar('Gagal menyimpan. Ruang versi contoh sudah penuh.'); return false; }
    tampil(); kabar(pesan); return true;
  };

  const lambang = () => RENTAL.logo ? `<img src="${aman(RENTAL.logo)}" alt="${aman(RENTAL.nama)}">` : `${RENTAL.tanda ? `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="${aman(RENTAL.tanda)}"/></svg>` : ''}<span>${aman(RENTAL.nama)}</span>`;
  const gambarKecil = m => !m ? '<span class="tanpa"></span>' : m.fotoKatalog || m.foto ? `<img src="${aman(m.fotoKatalog || m.foto)}" alt="">` : `<span class="tanpa">${gambarMobil(m)}</span>`;

  // ---------- kotak isian ----------
  const buka = (j, isi, bawah) => { kotak.innerHTML = `<form><div class="atas"><h2 id="judulKotak">${j}</h2><button type="button" data-tutup aria-label="Tutup">×</button></div>${isi}<div class="bawah">${bawah}</div></form>`; if (!kotak.open) kotak.showModal(); kotak.scrollTop = 0; return kotak.firstChild; };
  kotak.addEventListener('click', e => { if (e.target.closest('[data-tutup]')) kotak.close(); });
  const yakin = (j, teks, tombol, jalan) => { buka(j, `<p>${teks}</p>`, `<button type="button" class="biasa" data-tutup>Batal</button><button class="utama">${tombol}</button>`).onsubmit = e => { e.preventDefault(); kotak.close(); jalan(); }; };

  // ---------- booking ----------
  const barisBooking = (b, tombol) => { const m = cari(b.mobil); return `<li class="baris">${gambarKecil(m)}<div><b>${aman(judul(m))}</b><p>${b.status === 'masuk' ? `Kode ${aman(b.kode)}, ` : `${aman(b.nama)}, `}${tgl(b.mulai)} sampai ${tgl(kembali(b))} (${b.hari} hari)${b.sopir ? ', dengan sopir' : ''}</p></div><div class="tombol">${tombol}</div></li>`; };
  const daftar = (d, tombol, kosong) => d.length ? `<ul>${d.map(b => barisBooking(b, tombol(b))).join('')}</ul>` : `<p class="kosong">${kosong}</p>`;
  const urut = d => d.sort((a, b) => a.mulai.localeCompare(b.mulai));
  const permintaan = () => urut(BOOKING.filter(b => b.status === 'masuk' && b.mulai >= Kini()));

  function isiBooking(b = {}) {
    const lama = BOOKING.find(x => x.id === b.id), servis = b.status === 'servis';
    const f = buka(lama ? (b.status === 'masuk' ? `Setujui permintaan ${aman(b.kode)}` : 'Ubah jadwal') : 'Catat mobil keluar', `<div class="kolom">
      <label class="dua" for="bMobil">Mobil<select id="bMobil">${MOBIL.map(m => `<option value="${aman(m.id)}"${m.id === b.mobil ? ' selected' : ''}>${aman(judul(m))} (${m.unit ?? 1} unit)</option>`).join('')}</select></label>
      <label class="dua" for="bStatus">Keperluan<select id="bStatus"><option value="jadi">Disewa</option><option value="servis"${servis ? ' selected' : ''}>Servis atau tidak bisa dipakai</option></select></label>
      <label class="dua" for="bMulai">Mulai<input type="date" id="bMulai" required value="${b.mulai || Kini()}"></label>
      <label class="dua" for="bHari">Lama <small>(hari)</small><input type="number" id="bHari" required min="1" max="90" value="${b.hari || 1}"></label>
      <label class="semua" for="bNama">Nama penyewa atau keterangan<input id="bNama" required maxlength="80" value="${aman(b.nama)}"></label></div><p id="bSisa" role="status"></p>`,
    `${lama ? `<button type="button" class="bahaya" id="bHapus">${b.status === 'masuk' ? 'Tolak' : 'Hapus'}</button>` : ''}<button type="button" class="biasa" data-tutup>Batal</button><button class="utama">Simpan</button>`);
    const cek = () => {
      const m = cari($('bMobil').value), h = Math.min(90, +$('bHari').value || 1), s = $('bMulai').value && m ? sisaUnit(m, $('bMulai').value, h, b.id) : 0;
      $('bSisa').className = s > 0 ? 'kecil' : 'salah';
      $('bSisa').textContent = s > 0 ? `Masih ada ${s} unit kosong. Kembali ${tgl(Tanggal.tambah($('bMulai').value, h))}.` : 'Semua unit mobil ini sudah keluar di tanggal itu. Pilih tanggal atau mobil lain.';
      f.querySelector('.utama').disabled = s <= 0;
    };
    f.oninput = cek; cek();
    if (lama) $('bHapus').onclick = () => { kotak.close(); simpan(() => BOOKING.splice(BOOKING.indexOf(BOOKING.find(x => x.id === b.id)), 1), b.status === 'masuk' ? 'Permintaan ditolak.' : 'Jadwal dihapus. Unitnya kosong lagi.'); };
    f.onsubmit = e => {
      e.preventDefault();
      const data = { mobil: $('bMobil').value, status: $('bStatus').value, mulai: $('bMulai').value, hari: +$('bHari').value, nama: $('bNama').value.trim() };
      kotak.close();
      simpan(() => { const x = BOOKING.find(x => x.id === b.id); if (x) Object.assign(x, data); else BOOKING.push({ id: baru(), ...data }); }, 'Jadwal tersimpan. Website ikut berubah.');
    };
  }

  // ---------- halaman ----------
  const kepala = (j, p, tombol = '') => `<div class="kepala"><div><h1 tabindex="-1">${j}</h1><p>${p}</p></div><div class="tombol">${tombol}</div></div>`;
  const belumAda = `<div class="blok mulai"><h2>Belum ada mobil</h2><p>Tambah mobil pertama. Cukup satu foto biasa, sistem membuat gambar untuk hero dan katalog.</p><button type="button" class="utama" data-mobil-baru>Tambah mobil</button></div>`;

  const HALAMAN = {
    'hari-ini': ['Hari ini', 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', () => {
      const k = Kini(), keluar = BOOKING.filter(b => b.status === 'jadi' && b.mulai <= k && k < kembali(b)), balik = BOOKING.filter(b => b.status === 'jadi' && kembali(b) === k), mulai = BOOKING.filter(b => b.status === 'jadi' && b.mulai === k);
      const total = MOBIL.reduce((a, m) => a + (m.unit ?? 1), 0), kosong = MOBIL.reduce((a, m) => a + Math.max(0, (m.unit ?? 1) - terpakai(m.id, k)), 0);
      if (!MOBIL.length) return kepala('Hari ini', tgl(k, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })) + belumAda;
      const ubah = b => `<button type="button" class="biasa" data-booking="${aman(b.id)}">Ubah</button>`;
      return kepala('Hari ini', tgl(k, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }), '<button type="button" class="utama" data-booking-baru>Catat mobil keluar</button>')
        + `<div class="angka"><div><b>${kosong}</b>unit kosong</div><div><b>${keluar.length}</b>sedang disewa</div><div><b>${total}</b>total unit</div></div>
        <section class="blok"><h2>Permintaan dari website</h2>${daftar(permintaan(), b => `<button type="button" class="utama" data-booking="${aman(b.id)}">Setujui</button>`, 'Belum ada permintaan baru. Cocokkan kodenya dengan pesan WhatsApp customer.')}</section>
        <section class="blok"><h2>Kembali hari ini</h2>${daftar(balik, ubah, 'Tidak ada mobil yang kembali hari ini.')}</section>
        <section class="blok"><h2>Mulai hari ini</h2>${daftar(mulai, ubah, 'Tidak ada sewa yang mulai hari ini.')}</section>`;
    }],
    mobil: ['Mobil', 'M3 16v-4l3-6h12l3 6v4zM3 12h18M6 16v3M18 16v3', () => kepala('Mobil', `${MOBIL.length} mobil di katalog`, MOBIL.length ? '<button type="button" class="utama" data-mobil-baru>Tambah mobil</button>' : '')
      + (MOBIL.length ? `<ul class="mobil">${MOBIL.map(m => `<li><div class="foto${m.sembunyi ? ' tersembunyi' : ''}">${m.fotoKatalog || m.foto ? `<img src="${aman(m.fotoKatalog || m.foto)}" alt="" loading="lazy">` : gambarMobil(m)}${m.sembunyi ? '<span class="cap">Disembunyikan</span>' : m.unggulan ? '<span class="cap">Di beranda</span>' : ''}</div><div class="data"><h3>${aman(judul(m))}</h3><p>${rp(m.harga)} per hari</p><p>${m.unit ?? 1} unit, ${m.kursi} kursi</p></div><div class="tombol"><button type="button" class="biasa" data-mobil="${aman(m.id)}">Ubah</button><button type="button" class="biasa" data-sembunyi="${aman(m.id)}">${m.sembunyi ? 'Tampilkan' : 'Sembunyikan'}</button></div></li>`).join('')}</ul>` : belumAda)],
    jadwal: ['Jadwal', 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', () => {
      if (!MOBIL.length) return kepala('Jadwal', 'Dua minggu ke depan') + belumAda;
      const k = Kini(), H = Array.from({ length: 14 }, (_, i) => Tanggal.tambah(k, i)), akhir = Tanggal.tambah(k, 14);
      const beda = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);
      return kepala('Jadwal', 'Dua minggu ke depan. Klik jadwal untuk mengubah.', '<button type="button" class="utama" data-booking-baru>Catat mobil keluar</button>')
        + `<div class="blok"><div class="gulir" tabindex="0" aria-label="Jadwal dua minggu"><div class="jadwal"><div><span class="nama"></span>${H.map((h, i) => `<span${i ? '' : ' class="kini"'}>${tgl(h, { weekday: 'short' })}<br>${tgl(h, { day: 'numeric' })}</span>`).join('')}</div>${MOBIL.map(m => {
          const d = urut(BOOKING.filter(b => b.mobil === m.id && b.mulai < akhir && kembali(b) > k));
          return `<div><span class="nama">${aman(judul(m))}<small>${m.unit ?? 1} unit</small></span><div class="garis">${d.map(b => { const a = Math.max(0, beda(k, b.mulai)), z = Math.min(14, beda(k, kembali(b))), n = b.nama || b.kode; return `<button type="button" class="${b.status}" style="grid-column:${a + 1}/${z + 1}" data-booking="${aman(b.id)}" title="${aman(n)}, ${tgl(b.mulai)} sampai ${tgl(kembali(b))}">${aman(n)}</button>`; }).join('')}</div></div>`;
        }).join('')}</div></div><p class="ket"><span><i></i>Disewa</span><span><i style="background:#74808d"></i>Servis</span><span><i style="background:#dce7f4"></i>Permintaan, belum mengunci unit</span></p></div>`;
    }],
    pelanggan: ['Pelanggan', 'M4 20c0-4 3-6 6-6s6 2 6 6M10 11a4 4 0 100-8 4 4 0 000 8zM16 4a4 4 0 010 7M17 14c2 1 3 3 3 6', () => kepala('Logo pelanggan', 'Tampil bergerak di beranda.')
      + `<section class="blok"><div class="unggah"><b>Pilih atau tarik logo ke sini</b><p>Bisa beberapa sekaligus. Latar polos dibuang, lalu warna dan ukurannya disamakan otomatis.</p><input type="file" id="unggahLogo" accept="image/*" multiple aria-label="Pilih logo pelanggan"></div>
      <p class="kecil" style="margin-top:12px">Pakai hanya logo pelanggan yang sudah memberi izin. Paling bagus logo berlatar transparan atau putih, lebar minimal 300 piksel.</p><div id="salahLogo"></div>
      ${PELANGGAN.length ? `<ul class="logos">${PELANGGAN.map((p, i) => `<li>${p.logo ? `<img src="${aman(p.logo)}" alt="${aman(p.nama)}">` : `<span class="gb">${p.bentuk ? `<svg viewBox="0 0 32 32" aria-hidden="true"><path fill-rule="evenodd" d="${aman(p.bentuk)}"/></svg>` : ''}${aman(p.nama)}</span>`}${p.bentuk ? '<small>contoh</small>' : ''}<button type="button" class="silang" data-hapus-logo="${i}" aria-label="Hapus ${aman(p.nama)}">×</button></li>`).join('')}</ul>` : '<p class="kosong">Belum ada logo. Bagian pelanggan tidak tampil di website sampai ada isinya.</p>'}${PELANGGAN.some(p => p.bentuk) ? '<button type="button" class="biasa" id="buangContoh" style="margin-top:16px">Hapus semua logo contoh</button>' : ''}</section>`],
    pengaturan: ['Pengaturan', 'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4', () => {
      const i = (id, n, x = '', kelas = 'dua') => `<label class="${kelas}" for="r-${id}">${n}<input id="r-${id}" name="${id}" value="${aman(RENTAL[id])}" ${x}></label>`;
      return kepala('Pengaturan', 'Data rental yang tampil di website.') + `<form id="aturan"><section class="blok"><h2>Rental</h2><div class="kolom">${i('nama', 'Nama rental', 'required')}${i('perusahaan', 'Nama perusahaan')}${i('kota', 'Kota', 'required')}${i('jam', 'Jam buka')}
        <div class="semua"><span class="label">Logo rental</span><div class="tombol" style="justify-content:flex-start;margin-top:8px;align-items:center"><span class="logo" style="margin-right:12px">${lambang()}</span><label class="biasa" for="logoRental" style="display:inline-grid;min-height:42px;cursor:pointer">Ganti logo</label><input type="file" id="logoRental" accept="image/*" hidden>${RENTAL.logo ? '<button type="button" class="bahaya" id="buangLogo">Hapus logo</button>' : ''}</div></div></div></section>
        <section class="blok"><h2>Kontak</h2><div class="kolom">${i('wa', 'Nomor WhatsApp', 'inputmode="tel" required')}${i('email', 'Email', 'type="email"')}${i('alamat', 'Alamat', '', 'semua')}${i('titik', 'Titik peta <small>(salin angka koordinat dari Google Maps)</small>', 'pattern="\\s*-?[\\d.]+\\s*,\\s*-?[\\d.]+\\s*" placeholder="-6.2464,106.6832"')}${i('sopirPerHari', 'Tarif sopir per hari <small>(rupiah)</small>', 'type="number" min="0" step="1000"')}</div></section>
        <button class="utama">Simpan pengaturan</button></form>
        <section class="blok" style="margin-top:28px"><h2>Isi template</h2><p class="kecil" style="margin-bottom:12px">Untuk rental baru, mulai dari template kosong lalu isi datanya sendiri.</p><div class="tombol" style="justify-content:flex-start"><button type="button" class="biasa" id="kosongkan">Mulai dari template kosong</button><button type="button" class="biasa" id="contoh">Kembalikan data contoh</button></div></section>`;
    }],
  };

  // ---------- tambah dan ubah mobil ----------
  function isiMobil(m) {
    const ada = !!m; m = m || { transmisi: ['Matic'], bbm: 'Bensin', kursi: 7, koper: 2, unit: 1 };
    let kerja = null, foto = { foto: m.foto, fotoKatalog: m.fotoKatalog }, plat = [], jalan = 0;
    const n = (id, nama, x = '', v = m[id]) => `<label class="dua tetap" for="m-${id}">${nama}<input id="m-${id}" ${x} value="${aman(v)}"></label>`;
    const u = m.ukuran || [];
    const f = buka(ada ? `Ubah ${aman(judul(m))}` : 'Tambah mobil', `<div><div class="unggah" id="kotakFoto"><b>${ada ? 'Ganti foto mobil' : 'Pilih atau tarik satu foto mobil'}</b><p>Seluruh mobil masuk foto, siang hari, dan jangan menempel dengan mobil lain.</p><input type="file" id="fotoMobil" accept="image/*" aria-label="Pilih foto mobil"></div><div id="hasilFoto"></div></div>
      <div class="kolom">${n('merek', 'Merek', 'required placeholder="Toyota"')}${n('nama', 'Nama mobil', 'required placeholder="Avanza"')}
      ${n('harga', 'Harga per hari <small>(rupiah)</small>', 'type="number" required min="1000" step="1000" placeholder="350000"')}${n('unit', 'Jumlah unit', 'type="number" required min="1" max="99"', m.unit ?? 1)}
      ${n('kursi', 'Kursi', 'type="number" required min="2" max="60"')}${n('koper', 'Koper', 'type="number" required min="0" max="40"')}
      <label class="dua tetap" for="m-trans">Transmisi<select id="m-trans">${[['Matic'], ['Manual'], ['Manual', 'Matic']].map(t => `<option value="${t}"${t.join() === [...m.transmisi].sort().reverse().join() || t.join() === m.transmisi.join() ? ' selected' : ''}>${t.join(' dan ')}</option>`).join('')}</select></label>
      <label class="dua tetap" for="m-bbm">Bahan bakar<select id="m-bbm">${['Bensin', 'Diesel', 'Hybrid', 'Listrik'].map(b => `<option${b === m.bbm ? ' selected' : ''}>${b}</option>`).join('')}</select></label>
      <label class="semua" for="m-cocok">Cocok untuk apa<input id="m-cocok" maxlength="90" value="${aman(m.cocok)}" placeholder="Keluarga, antar jemput, dan perjalanan harian."></label>
      <label class="centang dua" for="m-sopir"><input type="checkbox" id="m-sopir"${m.wajibSopir ? ' checked' : ''}><span>Hanya disewakan dengan sopir</span></label>
      <label class="centang dua" for="m-unggulan"><input type="checkbox" id="m-unggulan"${m.unggulan ? ' checked' : ''}><span>Tampilkan di beranda<small>Paling banyak tiga mobil</small></span></label></div>
      <details><summary>Spesifikasi lengkap (opsional)</summary><div class="kolom">${n('mesin', 'Mesin <small>(cc)</small>', 'type="number" min="0"')}${n('tenaga', 'Tenaga <small>(PS)</small>', 'type="number" min="0"')}${n('tangki', 'Tangki <small>(liter)</small>', 'type="number" min="0"')}${n('panjang', 'Panjang <small>(mm)</small>', 'type="number" min="0"', u[0])}${n('lebar', 'Lebar <small>(mm)</small>', 'type="number" min="0"', u[1])}${n('tinggi', 'Tinggi <small>(mm)</small>', 'type="number" min="0"', u[2])}</div></details>`,
    `${ada ? '<button type="button" class="bahaya" id="mHapus">Hapus mobil</button>' : ''}<button type="button" class="biasa" data-tutup>Batal</button><button class="utama">Simpan mobil</button>`);
    const tombol = f.querySelector('.bawah .utama');

    const lihat = () => {
      $('hasilFoto').innerHTML = foto.foto || foto.fotoKatalog ? `<div class="pratinjau"><figure><div class="hero"><img src="${aman(foto.foto)}" alt="Hasil untuk hero"></div><figcaption>Untuk hero, latar dihapus</figcaption></figure><figure><div><img src="${aman(foto.fotoKatalog)}" alt="Hasil untuk katalog"></div><figcaption>Untuk katalog, latar diseragamkan</figcaption></figure></div>${kerja ? '<div class="tombol" style="justify-content:flex-start;margin-top:12px"><button type="button" class="biasa" id="tutupPlat">Tutup plat nomor</button></div><div id="alatPlat"></div>' : ''}` : '';
      if (kerja) $('tutupPlat').onclick = alatPlat;
    };
    const olah = () => { foto = FotoOtomatis.hasil(kerja, plat); lihat(); };
    // Tarik kotak di atas plat nomor. Tersimpan ke kedua gambar.
    function alatPlat() {
      const k = kerja, wadah = $('alatPlat');
      $('tutupPlat').hidden = true;
      wadah.innerHTML = `<p style="margin-top:14px">Tarik kotak di atas plat nomornya, lalu lepas.</p><div class="plat"></div><div class="tombol" style="justify-content:flex-start;margin-top:10px">${plat.length ? '<button type="button" class="biasa" id="ulangPlat">Hapus penutup</button>' : ''}</div>`;
      const c = document.createElement('canvas'), area = wadah.querySelector('.plat'), g = c.getContext('2d'); c.width = k.w; c.height = k.h; g.drawImage(k.src, 0, 0); area.append(c);
      const letak = e => { const r = c.getBoundingClientRect(); return [Math.max(0, Math.min(1, (e.clientX - r.x) / r.width)), Math.max(0, Math.min(1, (e.clientY - r.y) / r.height))]; };
      let a = null, i;
      area.onpointerdown = e => { e.preventDefault(); area.setPointerCapture(e.pointerId); a = letak(e); i = document.createElement('i'); area.append(i); };
      area.onpointermove = e => { if (!a) return; const b = letak(e); Object.assign(i.style, { left: Math.min(a[0], b[0]) * 100 + '%', top: Math.min(a[1], b[1]) * 100 + '%', width: Math.abs(a[0] - b[0]) * 100 + '%', height: Math.abs(a[1] - b[1]) * 100 + '%' }); };
      area.onpointerup = e => { if (!a) return; const b = letak(e), p = { x: Math.min(a[0], b[0]) * k.w, y: Math.min(a[1], b[1]) * k.h, w: Math.abs(a[0] - b[0]) * k.w, h: Math.abs(a[1] - b[1]) * k.h }; a = null; if (p.w < 8 || p.h < 5) return i.remove(); plat.push(p); olah(); kabar('Plat nomor sudah ditutup.'); };
      area.onpointercancel = () => { a = null; i?.remove(); };
      const ulang = $('ulangPlat'); if (ulang) ulang.onclick = () => { plat = []; olah(); };
      wadah.scrollIntoView({ block: 'nearest' });
    }
    $('fotoMobil').onchange = async e => {
      const file = e.target.files[0]; e.target.value = ''; if (!file) return;
      const giliran = ++jalan; tombol.disabled = true; kerja = null; plat = [];
      const kata = s => { if (giliran === jalan && f.isConnected) $('hasilFoto').innerHTML = `<p class="tunggu" role="status">${s}</p>`; };
      kata('Membuka foto.');
      try { const k = await FotoOtomatis.siapkan(file, kata); if (giliran !== jalan || !f.isConnected) return; kata('Merapikan pinggiran dan latar.'); await new Promise(r => setTimeout(r, 30)); kerja = k; olah(); }
      catch (x) { if (giliran === jalan && f.isConnected) { lihat(); $('hasilFoto').insertAdjacentHTML('afterbegin', `<p class="salah" role="alert" style="margin-top:12px">${aman(x.message)}</p>`); } }
      if (giliran === jalan) tombol.disabled = false;
    };
    seret($('kotakFoto'));
    lihat();
    if (ada) $('mHapus').onclick = () => yakin(`Hapus ${aman(judul(m))}?`, 'Mobil dan semua jadwalnya ikut terhapus dan tidak bisa dikembalikan. Kalau cuma sementara, pakai Sembunyikan.', 'Hapus mobil', () => simpan(() => { MOBIL.splice(MOBIL.findIndex(x => x.id === m.id), 1); const sisa = BOOKING.filter(b => b.mobil !== m.id); BOOKING.splice(0, BOOKING.length, ...sisa); }, 'Mobil dihapus.'));
    f.onsubmit = e => {
      e.preventDefault();
      const v = id => $('m-' + id).value.trim(), a = id => +v(id) || undefined;
      if (!ada && !foto.foto) { $('hasilFoto').innerHTML = '<p class="salah" role="alert" style="margin-top:12px">Pilih foto mobilnya dulu.</p>'; $('fotoMobil').focus(); return; }
      if ($('m-unggulan').checked && MOBIL.filter(x => x.unggulan && x.id !== m.id).length >= 3) { kabar('Sudah ada tiga mobil di beranda. Lepas salah satu dulu.'); return; }
      const uk = [a('panjang'), a('lebar'), a('tinggi')], ganti = foto.foto !== m.foto;
      const data = { merek: v('merek'), nama: v('nama'), harga: +v('harga'), unit: +v('unit'), kursi: +v('kursi'), koper: +v('koper'), transmisi: v('trans').split(','), bbm: v('bbm'), cocok: v('cocok'), wajibSopir: $('m-sopir').checked, unggulan: $('m-unggulan').checked, mesin: a('mesin'), tenaga: a('tenaga'), tangki: a('tangki'), ukuran: uk.every(Boolean) ? uk : undefined, ...foto };
      if (ganti) data.kredit = undefined;
      if (data.kursi !== m.kursi) data.baris = undefined;
      kotak.close();
      simpan(() => { const x = cari(m.id); if (x) Object.assign(x, data); else MOBIL.push({ id: 'm-' + baru(), ...data }); }, 'Mobil tersimpan. Website ikut berubah.');
    };
  }

  const seret = el => { for (const t of ['dragenter', 'dragover']) el.addEventListener(t, () => el.classList.add('seret')); for (const t of ['dragleave', 'drop']) el.addEventListener(t, () => el.classList.remove('seret')); };

  // ---------- tampil ----------
  const kini = () => HALAMAN[location.hash.slice(1)] ? location.hash.slice(1) : 'hari-ini';
  function tampil() {
    const h = kini(), n = permintaan().length;
    $('logo').innerHTML = $('logoMasuk').innerHTML = lambang();
    $('menu').innerHTML = Object.entries(HALAMAN).filter(([k]) => pakaiBooking() || !['hari-ini', 'jadwal'].includes(k)).map(([k, [nama, ikon]]) => `<a href="#${k}"${k === h ? ' aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ikon}"/></svg>${nama}${k === 'hari-ini' && n ? `<b aria-label="${n} permintaan baru">${n}</b>` : ''}</a>`).join('');
    if (!pakaiBooking() && ['hari-ini', 'jadwal'].includes(h)) { history.replaceState(null, '', '#mobil'); return tampil(); }
    $('daya').ariaChecked = pakaiBooking();
    $('daya').querySelector('small').textContent = pakaiBooking() ? 'Menyala' : 'Mati, katalog saja';
    $('isi').innerHTML = HALAMAN[h][2]();
    if (h === 'pelanggan') pasangLogo();
    if (h === 'pengaturan') pasangAturan();
  }
  function pasangLogo() {
    seret(document.querySelector('.unggah'));
    $('unggahLogo').onchange = async e => {
      const jadi = [], gagal = [];
      for (const file of [...e.target.files]) { try { jadi.push({ nama: file.name.replace(/\.\w+$/, '').replace(/[-_]+/g, ' '), logo: await FotoOtomatis.logo(file) }); } catch (x) { gagal.push(`${file.name}: ${x.message}`); } }
      if (jadi.length) simpan(() => PELANGGAN.push(...jadi), `${jadi.length} logo ditambahkan dan diseragamkan.`);
      if (gagal.length) $('salahLogo').innerHTML = gagal.map(g => `<p class="salah" role="alert" style="margin-top:10px">${aman(g)}</p>`).join('');
    };
    const c = $('buangContoh'); if (c) c.onclick = () => simpan(() => { const s = PELANGGAN.filter(p => !p.bentuk); PELANGGAN.splice(0, PELANGGAN.length, ...s); }, 'Logo contoh dihapus.');
  }
  function pasangAturan() {
    const f = $('aturan');
    f.onsubmit = e => {
      e.preventDefault();
      const d = Object.fromEntries([...new FormData(f)].map(([k, v]) => [k, v.trim()]));
      d.sopirPerHari = +d.sopirPerHari || 0; d.titik = d.titik.replace(/\s/g, '');
      if (d.titik !== RENTAL.titik || d.alamat !== RENTAL.alamat) d.peta = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(d.titik || d.alamat);
      simpan(() => Object.assign(RENTAL, d), 'Pengaturan tersimpan.');
    };
    $('logoRental').onchange = async e => { try { const logo = await FotoOtomatis.logo(e.target.files[0], RENTAL.tombol); simpan(() => { RENTAL.logo = logo; }, 'Logo rental diganti.'); } catch (x) { kabar(x.message); } };
    const b = $('buangLogo'); if (b) b.onclick = () => simpan(() => { RENTAL.logo = ''; }, 'Logo rental dihapus.');
    $('kosongkan').onclick = () => yakin('Mulai dari template kosong?', 'Semua mobil, jadwal, logo pelanggan, dan data rental di versi contoh ini dihapus. Data contoh bisa dikembalikan, tapi yang kamu tambah sendiri tidak.', 'Kosongkan', () => { if (simpan(() => { MOBIL.length = PELANGGAN.length = BOOKING.length = 0; Object.assign(RENTAL, { nama: 'Nama Rental', perusahaan: '', kota: 'kotamu', wa: '', email: '', alamat: '', titik: '', peta: '', instagram: '', logo: '', tanda: '' }); }, 'Template sudah kosong. Isi data rental di sini.')) scrollTo(0, 0); });
    $('contoh').onclick = () => yakin('Kembalikan data contoh?', 'Semua perubahan di versi contoh ini diganti dengan data awal Karsa Rental.', 'Kembalikan', () => { Simpanan.contohLagi(); location.reload(); });
  }

  $('daya').onclick = () => {
    const ubah = nyala => simpan(() => { RENTAL.booking = nyala; }, nyala ? 'Sistem booking menyala.' : 'Sistem booking mati. Website jadi katalog biasa.');
    if (!pakaiBooking()) return ubah(true);
    yakin('Matikan sistem booking?', 'Website jadi katalog biasa. Customer tetap bisa pesan lewat WhatsApp, tapi tanggal penuh tidak ditandai dan permintaan tidak dicatat. Jadwal yang sudah ada tetap tersimpan.', 'Matikan', () => ubah(false));
  };

  $('isi').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if ('mobilBaru' in d) isiMobil();
    if ('bookingBaru' in d) isiBooking();
    if (d.mobil) isiMobil(cari(d.mobil));
    if (d.booking) isiBooking(BOOKING.find(x => x.id === d.booking));
    if (d.sembunyi) { const m = cari(d.sembunyi); simpan(() => { m.sembunyi = !m.sembunyi; }, m.sembunyi ? 'Mobil tampil lagi di website.' : 'Mobil disembunyikan dari website.'); }
    if (d.hapusLogo) simpan(() => PELANGGAN.splice(+d.hapusLogo, 1), 'Logo dihapus.');
  });
  addEventListener('hashchange', () => { if (kotak.open) kotak.close(); tampil(); scrollTo(0, 0); $('isi').focus({ preventScroll: true }); });
  // Permintaan dari tab website lain langsung muncul, kecuali sedang mengisi sesuatu.
  addEventListener('storage', e => { if (e.key !== Simpanan.kunci) return; const d = Simpanan.baca(); if (d) Simpanan.pasang(d); if (!kotak.open && kini() !== 'pengaturan') tampil(); });

  const masuk = () => { $('masuk').hidden = true; $('panel').hidden = false; tampil(); };
  $('tombolMasuk').onclick = () => { try { sessionStorage.setItem('panel-masuk', '1'); } catch {} masuk(); };
  $('logoMasuk').innerHTML = lambang();
  let sudah = false; try { sudah = sessionStorage.getItem('panel-masuk') === '1'; } catch {}
  if (sudah) masuk();
}
