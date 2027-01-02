{
  const hariLagi = n => Tanggal.tambah(Tanggal.hariIni(), n);

  // Kendaraan pilihan beranda selalu paling depan, yang terbaru dulu.
  MOBIL.sort((a, b) => !!b.unggulan - !!a.unggulan || (b.unggulanSejak || 0) - (a.unggulanSejak || 0));
  const awal = { jenis: '', kursi: '', trans: '', budget: '', mobil: MOBIL[0]?.id, mulai: hariLagi(1), hari: 1, sopir: '' };
  const s = { ...awal };
  // Pilihan customer tetap ada kalau halaman dimuat ulang atau balik dari WhatsApp.
  try { Object.assign(s, JSON.parse(sessionStorage.getItem('sewa2') || '{}')); } catch {}
  if (!MOBIL.some(m => m.id === s.mobil)) s.mobil = awal.mobil;
  // Satu kode untuk satu permintaan. Mobil yang sama memperbarui permintaannya selama belum diproses admin, mobil lain dapat kode baru.
  let milik = [];
  try { milik = JSON.parse(localStorage.getItem('kode-sewa') || '[]'); } catch {}
  const permintaanku = m => BOOKING.find(b => b.status === 'masuk' && !b.nego && b.mobil === m.id && milik.includes(b.kode));
  // Dengan server, yang disimpan di sini kode dan kunci permintaannya, supaya hanya customer ini yang bisa mengubahnya.
  let punya = [];
  try { punya = JSON.parse(localStorage.getItem('sewa-server') || '[]'); } catch {}
  const kodeUntuk = m => (SERVER ? punya.find(x => x.mobil === m.id) : permintaanku(m))?.kode || '';
  if (s.mulai < hariLagi(0)) s.mulai = awal.mulai;
  const simpan = () => { try { sessionStorage.setItem('sewa2', JSON.stringify(s)); } catch {} };

  const rel = $('rel');
  let daftar = [];
  const aktif = () => daftar.find(m => m.id === s.mobil);
  const tanpaSopir = m => !!JENIS[jenisnya(m)].tanpaSopir;
  const pakaiSopir = m => !tanpaSopir(m) && (!!m.wajibSopir || s.sopir === 'ya');

  // Pilihan pertama hanya nama saringan saat tertutup. Di daftarnya yang tampil 'Semua'.
  const opsi = (id, kunci, isi, ubah) => {
    $(id).innerHTML = isi.map(([v, t]) => `<option value="${aman(v)}"${v === '' && isi[1][0] === 'semua' ? ' hidden' : ''}>${aman(t)}</option>`).join('');
    // Pilihan lama yang sudah tidak ada di daftar dibuang, supaya tidak menyaring diam-diam.
    if (!isi.some(([v]) => String(v) === String(s[kunci]))) s[kunci] = '';
    $(id).value = s[kunci];
    $(id).addEventListener('change', e => { if (e.target.value === 'semua') e.target.value = ''; s[kunci] = e.target.value; ubah(); });
  };
  // ---------- katalog ----------
  // Rentang harga, jadi kendaraan termahal dan yang baru ditambah selalu punya pilihan sendiri.
  const BATAS = [0, 200000, 500000, 1000000, 2000000, 5000000, Infinity];
  const RENTANG = BATAS.slice(0, -1).map((a, i) => [a, BATAS[i + 1]]).filter(([a, z]) => MOBIL.some(m => m.harga >= a && m.harga < z));
  const namaRentang = ([a, z]) => !a ? T('Di bawah {n}', { n: rp(z) }) : z === Infinity ? T('{n} ke atas', { n: rp(a) }) : T('{a} sampai {z}', { a: rp(a), z: rp(z) });
  const cocokHarga = m => { const r = RENTANG.find(r => r[0] === +s.budget); return !r || (m.harga >= r[0] && m.harga < r[1]); };
  const cocok = m => (!s.jenis || jenisnya(m) === s.jenis) && (!s.kursi || (m.kursi === +s.kursi && jenisnya(m) !== 'motor')) && (!s.trans || m.transmisi.includes(s.trans)) && (s.budget === '' || cocokHarga(m));
  function saring() {
    daftar = MOBIL.filter(cocok);
    if (daftar.length && !aktif()) s.mobil = daftar[0].id;
    rel.innerHTML = daftar.map(m => `<li data-id="${aman(m.id)}">${gambar(m, true)}</li>`).join('');
    const ada = daftar.length > 0;
    rel.hidden = $('navigasi').hidden = $('detail').hidden = $('sewa').hidden = !ada;
    $('kosong').hidden = ada;
    if (ada) { ke(daftar.indexOf(aktif()), false); gerak(); tampil(); }
    simpan();
  }

  const slide = () => [...rel.children];
  const posisi = li => li.offsetLeft + li.offsetWidth / 2 - rel.clientWidth / 2;
  function ke(i, halus = true) {
    const li = slide()[i];
    if (li) rel.scrollTo({ left: posisi(li), behavior: halus && !tenang.matches ? 'smooth' : 'instant' });
  }

  // Dipanggil tiap geser: mobil di tengah membesar dan detailnya ikut ganti.
  function gerak() {
    if (ukuran && ukuran !== ukur()) return; // layar baru berubah ukuran, tunggu dipaskan lagi
    const x = rel.scrollLeft, li = slide();
    if (!li.length) return;
    let dekat = 0, jarak = Infinity;
    const j = li.map(el => (posisi(el) - x) / el.offsetWidth);
    j.forEach((d, i) => { if (Math.abs(d) < jarak) { jarak = Math.abs(d); dekat = i; } });
    li.forEach((el, i) => el.style.setProperty('--dekat', Math.max(0, 1 - Math.abs(j[i])).toFixed(3)));
    if (daftar[dekat].id !== s.mobil) { s.mobil = daftar[dekat].id; tampil(); simpan(); }
  }
  let antre = 0, ukuran = '';
  const ukur = () => rel.clientWidth + 'x' + rel.clientHeight;
  rel.addEventListener('scroll', () => { antre ||= requestAnimationFrame(() => { antre = 0; gerak(); }); }, { passive: true });
  new ResizeObserver(() => { ukuran = ukur(); if (daftar.length) { ke(daftar.indexOf(aktif()), false); gerak(); } }).observe(rel);

  const pindah = n => ke(Math.max(0, Math.min(daftar.length - 1, daftar.indexOf(aktif()) + n)));
  $('prev').addEventListener('click', () => pindah(-1));
  $('next').addEventListener('click', () => pindah(1));
  rel.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); pindah(e.key === 'ArrowLeft' ? -1 : 1); }
  });

  // Sentuhan memakai geser bawaan browser. Ini supaya mouse juga bisa menarik.
  let tarik = null;
  rel.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button === 0) tarik = { x: e.clientX, kiri: rel.scrollLeft, i: daftar.indexOf(aktif()), geser: 0 }; });
  addEventListener('pointermove', e => {
    if (!tarik) return;
    tarik.geser = e.clientX - tarik.x;
    if (Math.abs(tarik.geser) > 4) { rel.classList.add('tarik'); rel.scrollLeft = tarik.kiri - tarik.geser; }
  });
  const lepas = e => {
    if (!tarik) return;
    const t = tarik; tarik = null;
    if (Math.abs(t.geser) <= 4) { // klik biasa: mobil di samping maju ke tengah
      const li = e.target.closest?.('#rel li');
      if (li) ke(slide().indexOf(li));
      return;
    }
    let i = daftar.indexOf(aktif());
    if (i === t.i && Math.abs(t.geser) > 50) i -= Math.sign(t.geser);
    ke(Math.max(0, Math.min(daftar.length - 1, i)));
    setTimeout(() => { if (!tarik) rel.classList.remove('tarik'); }, tenang.matches ? 0 : 450);
  };
  addEventListener('pointerup', lepas);
  addEventListener('pointercancel', lepas);

  // ---------- detail, harga, WhatsApp ----------
  function tampil() {
    const m = aktif();
    if (!m) return;
    const i = daftar.indexOf(m), sopir = pakaiSopir(m);
    const trans = (s.trans ? [s.trans] : m.transmisi).map(x => T(x)).join(T(' atau '));
    const total = (m.harga + (sopir ? RENTAL.sopirPerHari : 0)) * s.hari;
    $('nama').textContent = `${m.merek} ${m.nama}`;
    $('harga').textContent = rp(m.harga);
    $('spek').innerHTML = spekUtama({ ...m, transmisi: s.trans ? [s.trans] : m.transmisi }).map(([k, x]) => `<li>${ikon(k)}${aman(x)}</li>`).join('');
    $('hitung').textContent = `${i + 1} / ${daftar.length}`;
    $('prev').disabled = i === 0;
    $('next').disabled = i === daftar.length - 1;
    $('mulai').value = s.mulai;
    $('hari').textContent = J(s.hari, 'hari');
    $('kurang').disabled = s.hari <= 1;
    $('tambah').disabled = s.hari >= 30;
    $('fSopir').options[0].disabled = !!m.wajibSopir;
    $('fSopir').options[1].disabled = tanpaSopir(m);
    $('fSopir').value = sopir ? 'ya' : '';
    $('total').textContent = rp(total);
    const dp = hitungDp(total);
    $('dp').textContent = pakaiBooking() ? T('DP {n}', { n: rp(dp) }) : '';
    tautan(m, trans, sopir, total, dp);
  }

  // ---------- permintaan booking ----------
  const nomorBenar = x => { const n = String(x || '').replace(/\D/g, '').replace(/^0/, '62').replace(/^8/, '628'); return /^62\d{8,13}$/.test(n) ? n : ''; };
  // Tanpa sistem booking, tombolnya langsung ke WhatsApp. Dengan sistem booking, customer mengisi nama dan nomor dulu.
  function tautan(m, trans, sopir, total, dp) {
    const tgl = tambah => { const d = new Date(s.mulai + 'T00:00'); d.setDate(d.getDate() + tambah); return d.toLocaleDateString(inggris ? 'en-GB' : 'id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); };
    const isi = [T('Mobil: {n}', { n: `${m.merek} ${m.nama} (${trans})` }), T('Mulai: {n}', { n: tgl(0) }), T('Kembali: {n}', { n: `${tgl(s.hari)} (${J(s.hari, 'hari')})` }), T(sopir ? 'Pengemudi: dengan sopir' : 'Pengemudi: lepas kunci'), T('Estimasi: {n}', { n: rp(total) })];
    const bersama = pakaiBooking(), nama = (s.nama || '').trim();
    const pesan = wa([T('Halo {nama}, saya mau sewa mobil:', RENTAL), '', ...(bersama ? [T('Kode booking: {n}', { n: kodeUntuk(m) }), T('Nama: {n}', { n: nama })] : []), ...isi, ...(bersama ? [T('DP: {n}', { n: rp(dp) })] : []), '', T(bersama ? 'Mohon info cara bayar DP-nya.' : 'Apakah mobilnya tersedia?')].join('\n'));
    $('kirim').href = bersama ? '#pesan' : pesan;
    $('kirim').target = bersama ? '' : '_blank';
    $('pLanjut').href = pesan;
    $('pRingkas').innerHTML = [...isi, T('DP: {n}', { n: rp(dp) })].map(x => { const i = x.indexOf(': '); return `<div><dt>${aman(x.slice(0, i))}</dt><dd>${aman(x.slice(i + 2))}</dd></div>`; }).join('');
  }
  const segarkan = () => { if (SERVER) return null; const d = Simpanan.baca(); if (d?.booking) { BOOKING.splice(0, BOOKING.length, ...d.booking); Object.assign(RENTAL, { booking: d.rental?.booking, batasJam: d.rental?.batasJam ?? RENTAL.batasJam }); batalLewat(); } return d; };
  const galat = (id, teks) => { $(id).textContent = teks; $(id).hidden = !teks; };
  const tahap = selesai => { $('pIsi').hidden = selesai; $('pSelesai').hidden = !selesai; };
  $('kirim').addEventListener('click', e => {
    const m = aktif(); segarkan(); // baca lagi, admin bisa saja baru mengubah jadwal
    if (!pakaiBooking()) return tampil();
    e.preventDefault(); tampil();
    if (!m) return;
    $('pNama').value = s.nama || ''; $('pTelp').value = s.telp || '';
    for (const id of ['gNama', 'gTelp', 'gPesan']) galat(id, '');
    $('pCatat').textContent = T('Setelah permintaan terkirim, kamu punya {n} untuk konfirmasi DP. Admin mengecek ketersediaan mobilnya dulu.', { n: J(RENTAL.batasJam || 1, 'jam') });
    tahap(false); $('pesan').showModal();
  });
  for (const [id, k] of [['pNama', 'nama'], ['pTelp', 'telp']]) $(id).addEventListener('input', e => { s[k] = e.target.value; tampil(); simpan(); });
  $('pesan').addEventListener('click', e => { if (e.target === $('pesan') || e.target.closest('[data-tutup]')) $('pesan').close(); });
  $('formPesan').addEventListener('submit', e => { e.preventDefault(); $('pLanjut').click(); });
  // Permintaan dicatat ke panel dulu, lalu tautan ini membuka WhatsApp. Unit belum terkunci sampai DP dicatat admin.
  // Website sengaja tidak menutup mobil yang unitnya habis: permintaannya tetap masuk dan admin bisa menawarkan mobil lain.
  $('pLanjut').addEventListener('click', e => {
    const m = aktif(), nama = (s.nama || '').trim(), telp = nomorBenar(s.telp);
    galat('gNama', nama ? '' : T('Isi nama kamu.')); galat('gTelp', telp ? '' : T('Nomornya belum benar. Contoh: 0812 3456 7890.')); galat('gPesan', '');
    if (!nama || !telp) { e.preventDefault(); return $(nama ? 'pTelp' : 'pNama').focus(); }
    const isi = { mobil: m.id, mulai: s.mulai, hari: s.hari, sopir: pakaiSopir(m), nama, telp };
    if (SERVER) { e.preventDefault(); return kirimServer(m, isi); }
    const d = segarkan(), lama = permintaanku(m), h = Perintah.minta(isi, lama);
    if (h.salah) { e.preventDefault(); return galat('gPesan', T(h.salah)); }
    if (!Simpanan.tulis({ ...d, booking: BOOKING })) { e.preventDefault(); if (!lama) BOOKING.pop(); return galat('gPesan', T('Permintaannya gagal tersimpan. Coba lagi.')); }
    if (!lama) { milik.push(h.booking.kode); try { localStorage.setItem('kode-sewa', JSON.stringify(milik.slice(-20))); } catch {} }
    tampil(); // tautan yang dibuka memakai kode yang sama
    terkirim(h.booking);
  });
  function terkirim(b) {
    $('pKode').textContent = b.kode;
    $('pBatas').textContent = b.batas ? T('Konfirmasi DP paling lambat {n}. Lewat dari itu, booking batal otomatis.', { n: new Date(b.batas).toLocaleString(inggris ? 'en-GB' : 'id-ID', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: RENTAL.zona || 'Asia/Jakarta', timeZoneName: 'short' }) }) : '';
    $('pUlang').href = $('pLanjut').href;
    setTimeout(() => { tahap(true); $('pUlang').focus(); }); // setelah tautannya terbuka
  }
  // Server memberi kodenya, baru WhatsApp dibuka. Tab kosongnya dibuka dulu saat diklik supaya tidak diblokir peramban.
  // Kalau tetap diblokir, tombol Buka WhatsApp ada di layar berikutnya.
  let mengirim = false;
  async function kirimServer(m, isi) {
    if (mengirim) return;
    mengirim = true; $('pLanjut').setAttribute('aria-disabled', 'true');
    const tab = window.open('', '_blank');
    let h; try { const r = await fetch('api/permintaan', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...isi, kunci: punya.find(x => x.mobil === m.id)?.kunci }) }); h = await r.json(); } catch { h = { salah: 'Permintaannya gagal terkirim. Cek internet, lalu coba lagi.' }; }
    mengirim = false; $('pLanjut').removeAttribute('aria-disabled');
    if (h.salah) { tab?.close(); return galat('gPesan', T(h.salah)); }
    punya = [...punya.filter(x => x.mobil !== m.id), { mobil: m.id, kode: h.kode, kunci: h.kunci }].slice(-20);
    try { localStorage.setItem('sewa-server', JSON.stringify(punya)); } catch {}
    tampil();
    if (tab) { tab.opener = null; tab.location = $('pLanjut').href; }
    terkirim(h);
  }
  addEventListener('storage', e => { if (e.key === Simpanan.kunci) { segarkan(); tampil(); } });
  const ubahSewa = () => { tampil(); simpan(); };

  // ---------- mulai ----------
  $('judul').textContent = T('Sewa {jenis} di {kota}, tinggal geser dan pilih', { kota: RENTAL.kota, jenis: sebutan(jenisAda.length < 3) });
  $('asal').textContent = T('dari {kota}', RENTAL);
  $('tentang').hidden = !RENTAL.profil;
  $('tJudul').textContent = T('Tentang {nama}', RENTAL);
  $('tIsi').innerHTML = (RENTAL.profil || '').split(/\n\s*\n/).map(p => `<p>${aman(p.trim()).replace(/\n/g, '<br>')}</p>`).join('');
  $('tFoto').innerHTML = RENTAL.fotoProfil ? `<img src="${aman(RENTAL.fotoProfil)}" alt="${aman(RENTAL.nama)}" loading="lazy" decoding="async">` : '';
  $('tFoto').hidden = !RENTAL.fotoProfil;
  $('tFakta').innerHTML = [[T('Perusahaan'), RENTAL.perusahaan], [T('Jam buka'), RENTAL.jam], [T('Alamat'), RENTAL.alamat]].filter(x => x[1]).map(([a, b]) => `<div><dt>${a}</dt><dd>${aman(b)}</dd></div>`).join('');
  const pilihan = MOBIL.slice(0, 3);
  $('kisi').innerHTML = pilihan.map(kartuMobil).join('');
  $('armada').hidden = !MOBIL.length;
  $('pelanggan').hidden = !PELANGGAN.length;
  if (!MOBIL.length) { $('kosong').innerHTML = `<p>${T('Katalog mobil sedang disiapkan.')}</p><a class="utama" target="_blank" rel="noopener" href="${wa(T('Halo {nama}, saya mau konsultasi soal sewa mobil.', RENTAL))}">${T('Tanya lewat WhatsApp')}</a>`; $('saring').hidden = true; }
  $('mozaik').innerHTML = LAYANAN.map(l => `<li><a class="berfoto" href="layanan.html#${aman(l.id)}">${latar(l.foto, true)}<h3>${aman(l.judul)}</h3><p>${aman(l.isi)}</p></a>${kredit(l.foto)}</li>`).join('');
  $('daftarTanya').innerHTML = TANYA.map(q => `<details><summary>${aman(q.t)}</summary><p>${aman(q.j)}</p></details>`).join('');

  // Dipanggil dari detail mobil: pilih mobilnya di hero lalu naik ke atas.
  window.pilihMobil = id => {
    s.mobil = id;
    if (!MOBIL.filter(cocok).some(m => m.id === id)) bersihkan(); else saring();
    $('beranda').scrollIntoView();
  };

  // ---------- logo pelanggan ----------
  const logo = p => `<li>${p.logo ? `<img src="${aman(p.logo)}" alt="${aman(p.nama)}">` : `${p.bentuk ? `<svg viewBox="0 0 32 32" aria-hidden="true"><path fill-rule="evenodd" d="${aman(p.bentuk)}"/></svg>` : ''}${aman(p.nama)}`}</li>`;
  const deret = d => { const isi = Array(Math.ceil(6 / Math.max(1, d.length))).fill(d.map(logo).join('')).join(''); return `<div class="deret"><ul>${isi}</ul><ul aria-hidden="true">${isi}</ul></div>`; };
  const tengah = Math.ceil(PELANGGAN.length / 2);
  $('logo').innerHTML = PELANGGAN.length < 6 ? deret(PELANGGAN) : deret(PELANGGAN.slice(0, tengah)) + deret(PELANGGAN.slice(tengah));
  document.querySelector('#pelanggan small').hidden = !PELANGGAN.some(p => p.bentuk);

  // ---------- tujuan perjalanan ----------
  $('tujuan').innerHTML = TUJUAN.map((x, i) => `<label><input type="radio" name="tujuan" id="tujuan-${aman(x.id)}" value="${i}"${i ? '' : ' checked'}><span>${aman(x.nama)}</span></label>`).join('');
  function jalanKe(i) {
    const x = TUJUAN[i], m = MOBIL.find(m => m.id === x.mobil);
    [...$('fotoTujuan').children].forEach((f, k) => f.classList.toggle('tampil', k === i));
    $('kreditTujuan').innerHTML = kredit(x.foto);
    $('km').textContent = x.km + ' km';
    $('jamJalan').textContent = x.jam;
    document.querySelector('.saran').hidden = $('lihatSaran').hidden = !m;
    if (!m) return;
    $('saran').textContent = `${m.merek} ${m.nama}`;
    $('alasan').textContent = x.isi;
    $('lihatSaran').onclick = () => bukaDetail(m.id);
  }
  $('fotoTujuan').innerHTML = TUJUAN.map(x => latar(x.foto) || '<i></i>').join('');
  $('tujuan').addEventListener('change', e => jalanKe(+e.target.value));
  jalanKe(0);

  const unik = a => [...new Set(a)];
  // Saringan jenis hanya muncul kalau armadanya lebih dari satu jenis.
  $('fJenis').hidden = jenisAda.length < 2;
  if (jenisAda.length < 2 || !jenisAda.includes(s.jenis)) s.jenis = '';
  opsi('fJenis', 'jenis', [['', T('Jenis')], ['semua', T('Semua')], ...jenisAda.map(k => [k, namaJenis(k)])], saring);
  opsi('fKursi', 'kursi', [['', T('Kursi')], ['semua', T('Semua')], ...unik(MOBIL.filter(m => jenisnya(m) !== 'motor').map(m => m.kursi)).sort((a, b) => a - b).map(k => [k, J(k, 'kursi')])], saring);
  opsi('fTrans', 'trans', [['', T('Transmisi')], ['semua', T('Semua')], ...unik(MOBIL.flatMap(m => m.transmisi)).sort().reverse().map(t => [t, T(t)])], saring);
  opsi('fBudget', 'budget', [['', T('Harga')], ['semua', T('Semua')], ...RENTANG.map(r => [r[0], namaRentang(r)])], saring);
  opsi('fSopir', 'sopir', [['', T('Lepas kunci')], ['ya', T('Dengan sopir (+{n})', { n: rp(RENTAL.sopirPerHari) })]], ubahSewa);
  $('mulai').min = hariLagi(0);
  $('mulai').max = hariLagi(365);
  $('mulai').addEventListener('change', e => { if (e.target.value >= hariLagi(0) && e.target.value <= hariLagi(365)) s.mulai = e.target.value; ubahSewa(); });
  $('kurang').addEventListener('click', () => { s.hari--; ubahSewa(); });
  $('tambah').addEventListener('click', () => { s.hari++; ubahSewa(); });
  for (const f of ['saring', 'sewa']) $(f).addEventListener('submit', e => e.preventDefault());
  function bersihkan() {
    s.jenis = s.kursi = s.trans = s.budget = '';
    for (const id of ['fJenis', 'fKursi', 'fTrans', 'fBudget']) $(id).value = '';
    saring();
  }
  $('reset')?.addEventListener('click', bersihkan);
  saring();
}
