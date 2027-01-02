{
  const $ = id => document.getElementById(id);
  const aman = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const rp = n => 'Rp' + String(n).replace(/\B(?=(\d{3})+$)/g, '.');
  const tgl = (iso, o = { weekday: 'short', day: 'numeric', month: 'short' }) => new Date(iso + 'T12:00').toLocaleDateString('id-ID', o);
  const baru = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const cari = id => MOBIL.find(m => m.id === id);
  const judul = m => m ? `${m.merek} ${m.nama}` : 'Kendaraan sudah dihapus';
  const kotak = $('kotak');
  const Kini = Tanggal.hariIni;

  let waktuKabar;
  // Kabar dipindah ke dalam kotak isian selama kotaknya terbuka, karena yang di luar tertutup kotak itu.
  const elKabar = $('kabar'), kabar = s => { (kotak.open ? kotak : document.body).append(elKabar); elKabar.textContent = s; elKabar.classList.add('ada'); clearTimeout(waktuKabar); waktuKabar = setTimeout(() => elKabar.classList.remove('ada'), 3200); };
  // ---------- simpan ----------
  // Tiap perubahan berupa [nama, data] yang dijalankan perintah.js: di server kalau servernya aktif, atau di peramban ini untuk versi contoh.
  // Hasil: { ok, salah, id }.
  let versi = '';
  const pasangServer = h => { if (h.keadaan) { Simpanan.pasang(h.keadaan); versi = h.versi; } };
  const hubungi = async (alamat, isi) => {
    let r, h; try { r = await fetch('api/' + alamat, isi && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(isi) }); h = await r.json(); } catch { return { salah: 'Tidak tersambung ke server. Cek internet, lalu coba lagi.' }; }
    if (r.status === 401 && alamat !== 'masuk') { if (!$('panel').hidden) layarMasuk('Waktu masuknya sudah habis. Masuk lagi.'); return { salah: 'Masuk dulu.' }; }
    return h;
  };
  const simpan = async (perintah, pesan) => {
    if (SERVER) { const h = await hubungi('perintah', { nama: perintah[0], data: perintah[1] }); pasangServer(h); if (!h.salah) { tampil(); kabar([pesan, h.info].filter(Boolean).join(' ')); } return { ok: !h.salah, salah: h.salah, id: h.id }; }
    // Data terbaru dibaca dulu supaya perubahan dari tab lain tidak tertimpa.
    const d = Simpanan.baca(); if (d) Simpanan.pasang(d);
    const lama = JSON.parse(JSON.stringify(Simpanan.isi())), h = typeof perintah === 'function' ? (perintah(), { salah: '' }) : Perintah.jalankan(...perintah);
    if (h.salah) { Simpanan.pasang(lama); tampil(); return { ok: false, salah: h.salah }; }
    if (!Simpanan.tulis()) { Simpanan.pasang(lama); tampil(); return { ok: false, salah: 'Gagal menyimpan. Ruang versi contoh sudah penuh.' }; }
    tampil(); kabar([pesan, h.info].filter(Boolean).join(' ')); return { ok: true, id: h.id };
  };
  // Untuk tombol tanpa formulir: alasan gagalnya tampil di kabar.
  const langsung = async (...x) => { const h = await simpan(...x); if (!h.ok) kabar(h.salah); return h.ok; };

  const lambang = () => RENTAL.logo ? `<img src="${aman(RENTAL.logo)}" alt="${aman(RENTAL.nama)}">` : `${RENTAL.tanda ? `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="${aman(RENTAL.tanda)}"/></svg>` : ''}<span>${aman(RENTAL.nama)}</span>`;
  const gambarKecil = m => !m ? '<span class="tanpa"></span>' : m.fotoKatalog || m.foto ? `<img src="${aman(m.fotoKatalog || m.foto)}" alt="">` : `<span class="tanpa">${gambarMobil(m)}</span>`;

  // ---------- kotak isian ----------
  const buka = (j, isi, bawah) => { kotak.innerHTML = `<form><div class="atas"><h2 id="judulKotak">${j}</h2><button type="button" data-tutup aria-label="Tutup">×</button></div>${isi}<div class="bawah">${bawah}</div></form>`; if (!kotak.open) kotak.showModal(); kotak.scrollTop = 0; return kotak.firstChild; };
  kotak.addEventListener('click', e => { if (e.target.closest('[data-tutup]')) return kotak.close(); const d = e.target.closest('button')?.dataset; if (d?.aksi) tindak(d.id, d.aksi); else if (d?.booking) detail(d.booking); });
  kotak.addEventListener('close', () => document.body.append(elKabar));
  // Isian yang salah di bagian terlipat dibuka dulu. Kalau tidak, tombol simpan diam tanpa alasan.
  kotak.addEventListener('invalid', e => { const d = e.target.closest('details'); if (d) d.open = true; }, true);
  const yakin = (j, teks, tombol, jalan) => { buka(j, `<p>${teks}</p>`, `<button type="button" class="biasa" data-tutup>Batal</button><button class="utama">${tombol}</button>`).onsubmit = e => { e.preventDefault(); kotak.close(); jalan(); }; };

  // ---------- booking ----------
  const ambil = id => BOOKING.find(b => b.id === id);
  const urut = d => d.sort((a, b) => a.mulai.localeCompare(b.mulai));
  const cap = b => `<span class="status s-${(['masuk', 'jadi'].includes(b.status) && b.mulai < Kini()) || (b.status === 'jalan' && kembali(b) < Kini()) ? 'awas' : b.status}">${Aturan.namaStatus(b)}</span>`;
  const jam = ms => new Date(ms).toLocaleString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: RENTAL.zona || 'Asia/Jakarta' });
  const sisaWaktu = b => { const n = Math.max(1, Math.ceil((b.batas - Date.now()) / 6e4)); return `dalam ${n >= 60 ? Math.floor(n / 60) + ' jam ' : ''}${n % 60 ? n % 60 + ' menit' : ''}`.trim(); };
  const masa = b => `${tgl(b.mulai)} sampai ${tgl(b.balik || kembali(b))} (${b.hari} hari)`;
  const servis = b => b.status === 'servis' || b.servis;
  // Permintaan yang kendaraannya keburu penuh ditandai, supaya admin tidak menagih DP untuk unit yang tidak ada.
  const catatan = b => b.status === 'masuk' && b.mulai >= Kini() && Aturan.cekJadwal(b.mobil, b.mulai, b.hari, b.id) ? 'Unit habis di tanggal ini, tawarkan kendaraan lain' : b.status === 'masuk' && antrean(b) ? antrean(b) : b.status === 'selesai' && !b.servis && Aturan.sisaBayar(b) > 0 ? `Kurang bayar ${rp(Aturan.sisaBayar(b))}` : '';
  const LANGKAH = { masuk: ['terimaDp', 'Terima'], jadi: ['serah', 'Serahkan'], jalan: ['terima', 'Terima kembali'], servis: ['servisSelesai', 'Servis selesai'] };
  // Permintaan yang tanggalnya lewat atau kendaraannya penuh harus diubah dulu sebelum bisa diproses.
  const langkahNya = b => b.status === 'masuk' && Aturan.cekJadwal(b.mobil, b.mulai, b.hari, b.id) ? ['ubah', 'Ubah booking'] : LANGKAH[b.status];
  const tglPendek = iso => tgl(iso, { day: 'numeric', month: 'short' });
  const uangBaris = b => { const s = Aturan.sisaBayar(b); return servis(b) ? '' : b.status === 'masuk' ? `DP ${rp(Aturan.dpNya(b))}` : b.status === 'tolak' ? '' : b.status === 'batal' ? (b.dibayar ? `Dibayar ${rp(b.dibayar)}` : '') : s > 0 ? `Sisa ${rp(s)}` : s < 0 ? `Lebih ${rp(-s)}` : 'Lunas'; };
  const ketBaris = b => catatan(b) || (b.status === 'masuk' ? (b.batas ? `Batal otomatis ${sisaWaktu(b)}` : 'Dicatat admin') : b.status === 'jalan' ? `Kembali ${kembali(b) === Kini() ? 'hari ini' : tglPendek(kembali(b))}` : b.status === 'jadi' ? `Diambil ${b.mulai === Kini() ? 'hari ini' : tglPendek(b.mulai)}` : '');
  const barisBooking = b => {
    const l = langkahNya(b), m = cari(b.mobil), plat = b.unit && Aturan.plat(b), c = catatan(b);
    return `<li class="baris" data-baris="${aman(b.id)}">
      <div class="bKend">${gambarKecil(m)}<div><button type="button" class="judulBaris" data-booking="${aman(b.id)}">${aman(b.mobilNama)}</button>${plat ? `<span class="plat-no">${aman(plat)}</span>` : `<span class="redup">${aman(b.kode)}</span>`}</div></div>
      <div class="bOrang"><b>${aman(b.nama) || 'Belum ada nama'}</b><span>${b.status === 'masuk' ? `Masuk ${jam(b.dibuat).replace(/^[^,]+, /, '')}` : plat ? aman(b.kode) : b.telp ? '+' + aman(b.telp) : ''}</span></div>
      <div class="bJadwal"><b>${tglPendek(b.mulai)} sampai ${tglPendek(b.balik || kembali(b))}</b><span>${b.hari} hari${servis(b) ? '' : b.sopir ? ', dengan sopir' : ', lepas kunci'}</span></div>
      <div class="bUang"><b>${servis(b) ? '' : rp(totalSewa(b))}</b><span>${uangBaris(b)}</span></div>
      <div class="bStatus">${cap(b)}<span${c ? ` class="${c.startsWith('Antrean') ? 'biru' : 'awas'}"` : ''}>${ketBaris(b)}</span></div>
      <div class="tombol">${b.status === 'masuk' ? `<button type="button" class="tolak" data-aksi="tolak" data-id="${aman(b.id)}">Tolak</button>` : ''}${l ? `<button type="button" class="utama" data-aksi="${l[0]}" data-id="${aman(b.id)}">${l[1]}</button>` : ''}</div></li>`;
  };
  // Daftar panjang dibagi 50 baris per halaman.
  const PER = 50, nomorHal = {};
  const bagi = (kunci, d) => {
    const z = Math.max(1, Math.ceil(d.length / PER)), n = nomorHal[kunci] = Math.min(z, nomorHal[kunci] || 1), a = (n - 1) * PER, t = (ke, kata) => `<button type="button" class="biasa" data-hal="${kunci}" data-nomor="${ke}"${ke < 1 || ke > z ? ' disabled' : ''}>${kata}</button>`;
    return [d.slice(a, a + PER), z > 1 ? `<nav class="halaman" aria-label="Halaman"><span>${a + 1} sampai ${Math.min(d.length, a + PER)} dari ${d.length}</span>${t(n - 1, 'Sebelumnya')}<b>${n} / ${z}</b>${t(n + 1, 'Berikutnya')}</nav>` : ''];
  };
  const daftar = (semuanya, kosong, kunci) => { const [d, hal] = kunci ? bagi(kunci, semuanya) : [semuanya, '']; return tabelBooking(d, kosong) + hal; };
  const tabelBooking = (d, kosong) => d.length ? `<div class="kepalaTabel" aria-hidden="true"><span>Kendaraan</span><span>Penyewa</span><span>Jadwal</span><span>Total</span><span>Status</span><span></span></div><ul class="tabel">${d.map(barisBooking).join('')}</ul>` : `<p class="kosong">${kosong}</p>`;
  // Yang lebih dulu minta tampil lebih dulu, apa pun tanggal sewanya.
  const permintaan = () => BOOKING.filter(b => b.status === 'masuk').sort((a, b) => a.dibuat.localeCompare(b.dibuat));
  const antrean = b => { const m = cari(b.mobil), k = m ? sisaUnit(m, b.mulai, b.hari) : 0, depan = permintaan().filter(x => x.mobil === b.mobil && x.dibuat < b.dibuat && x.mulai < kembali(b) && b.mulai < kembali(x)).length; return depan && k > 0 ? `Antrean ke-${depan + 1} untuk ${k} unit kosong di tanggal ini` : ''; };
  const pilihan = b => MOBIL.filter(m => !m.sembunyi && m.id !== b.mobil && b.mulai >= Kini() && sisaUnit(m, b.mulai, b.hari) > 0).sort((x, y) => Math.abs(x.harga - b.harga) - Math.abs(y.harga - b.harga)).slice(0, 3);
  // Kalau sistem dimatikan, booking yang masih berjalan tetap bisa diselesaikan.
  const adaAktif = () => BOOKING.some(b => Aturan.aktif(b) && b.status !== 'masuk');
  const perluJadwal = () => pakaiBooking() || adaAktif();

  const waCustomer = (b, pesan) => `https://wa.me/${aman(b.telp)}?text=${encodeURIComponent(pesan)}`;
  // Isi pesan bisa diganti di Pengaturan. Kata dalam kurung kurawal diisi otomatis, baris rekening hilang kalau rekeningnya kosong.
  const PESAN_AWAL = {
    pesanDp: 'Halo {nama}, {mobil} tersedia untuk {tanggal}.\n\nKode booking: {kode}\nTotal sewa: {total}\nDP: {dp}\nTransfer ke: {rekening}\n\nKirim bukti bayar DP-nya di sini, lalu bookingnya kami konfirmasi.\nBatas waktunya {batas}. Lewat dari itu booking batal otomatis.\n\n{rental}',
    pesanJadi: 'Halo {nama}, DP {dibayar} sudah kami terima. Booking {kode} sudah jadi.\n\nKendaraan: {mobil}\nTanggal: {tanggal}\nPengemudi: {pengemudi}\nSisa bayar: {sisa}\n\n{rental}',
  };
  const rekening = () => RENTAL.norek ? `${RENTAL.bank ? RENTAL.bank + ' ' : ''}${RENTAL.norek}${RENTAL.atasNama ? ` a.n. ${RENTAL.atasNama}` : ''}` : '';
  const isiPesan = (kunci, b) => {
    const isi = { nama: b.nama, mobil: b.mobilNama, tanggal: masa(b), kode: b.kode, total: rp(totalSewa(b)), dp: rp(Aturan.dpNya(b)), dibayar: rp(b.dibayar), sisa: rp(Math.max(0, Aturan.sisaBayar(b))), pengemudi: b.sopir ? 'dengan sopir' : 'lepas kunci', rekening: rekening(), batas: b.batas ? jam(b.batas) : '', rental: RENTAL.nama };
    return (RENTAL[kunci] || PESAN_AWAL[kunci]).split('\n').filter(x => !['rekening', 'batas'].some(k => !isi[k] && x.includes(`{${k}}`))).join('\n').replace(/\{(\w+)\}/g, (x, k) => isi[k] ?? x);
  };
  const PESAN = {
    masuk: b => isiPesan('pesanDp', b),
    jadi: b => isiPesan('pesanJadi', b),
  };
  const tawaran = b => `Halo ${b.nama}, ${b.mobilNama} untuk ${masa(b)} sudah penuh. Di tanggal yang sama masih ada:\n\n${pilihan(b).map(m => `- ${judul(m)}, ${m.kursi} kursi, ${rp(m.harga)} per hari`).join('\n')}\n\nMau dipindah ke salah satunya?\n\n${RENTAL.nama}`;

  function detail(id) {
    const b = ambil(id); if (!b) return kotak.close();
    const s = Aturan.sisaBayar(b), uang = !servis(b) && !['masuk', 'tolak'].includes(b.status), fakta = [['Tanggal', masa(b)], ...(b.unit ? [['Unit', aman([Aturan.plat(b), cariUnit(b)?.warna].filter(Boolean).join(', '))]] : []), ...(servis(b) ? [['Keterangan', aman(b.nama)]] : [['Penyewa', aman(b.nama) || 'Belum diisi. Lihat pesan WhatsApp dengan kode ini.'], ['WhatsApp', b.telp ? '+' + aman(b.telp) : 'Belum diisi'], ['Pengemudi', b.sopir ? 'Dengan sopir' : 'Lepas kunci'], ['Harga', `${rp(b.harga)} per hari${b.nego && b.nego.harga !== b.harga ? ` <small>nego, harga normal ${rp(b.nego.harga)}</small>` : ''}`], ...(b.sopir ? [['Tarif sopir', `${rp(b.tarifSopir)} per hari${b.nego && b.nego.tarifSopir !== b.tarifSopir ? ` <small>nego, tarif normal ${rp(b.nego.tarifSopir)}</small>` : ''}`]] : []), ...(b.potongan ? [['Potongan', rp(b.potongan)]] : []), ['Total', rp(totalSewa(b)) + (b.tambahan ? ` <small>termasuk tambahan ${rp(b.tambahan)}</small>` : '')]]), ...(b.status === 'masuk' ? [['DP yang harus dibayar', rp(Aturan.dpNya(b))], ...(b.batas ? [['Batal otomatis', jam(b.batas)]] : [])] : []), ...(uang ? [['Sudah dibayar', rp(b.dibayar) + (b.uangBatal ? ` <small>${b.uangBatal}</small>` : '')], ...(b.status === 'batal' ? [] : [s < 0 ? ['Kelebihan bayar', `${rp(-s)} <small>kembalikan ke penyewa</small>`] : ['Sisa', rp(s)]])] : [])];
    if (['jadi', 'jalan', 'selesai'].includes(b.status) && !b.servis) fakta.splice(1, 0, ['Serah terima', b.status === 'jadi' ? 'Belum diserahkan' : b.status === 'jalan' ? `Diserahkan${b.diserahkan ? ' ' + jam(b.diserahkan) : ''}` : 'Sudah kembali']);
    for (const [n, x] of [['Dokumen customer', b.dokumen?.join(', ')], ['Kondisi saat keluar', b.kondisiKeluar], ['Kilometer keluar', b.kmKeluar], ['Kondisi saat kembali', b.kondisiKembali], ['Kilometer kembali', b.kmKembali], ['Catatan unit', !servis(b) && cariUnit(b)?.catatan]]) if (x) fakta.push([n, aman(x)]);
    const t = (aksi, nama, kelas = 'biasa') => Aturan.bisa(b, aksi) ? `<button type="button" class="${kelas}" data-aksi="${aksi}" data-id="${aman(b.id)}">${nama}</button>` : '';
    const l = langkahNya(b), c = catatan(b), pesan = b.telp && l?.[0] !== 'ubah' && PESAN[b.status];
    const bahaya = servis(b) ? (b.mulai > Kini() ? t('servisBatal', 'Batalkan servis', 'bahaya') : '') : t('tolak', 'Tolak', 'bahaya') + t('batal', b.status === 'jadi' ? 'Batal atau tidak diambil' : 'Batalkan booking', 'bahaya');
    const lain = (servis(b) ? '' : (l?.[0] === 'ubah' ? '' : t('ubah', 'Ubah jadwal')) + t('nego', 'Nego harga') + t('aktifkan', 'Aktifkan lagi')) + (['jadi', 'servis'].includes(b.status) ? t('gantiUnit', 'Ganti unit') : '') + (servis(b) ? '' : t('panjang', 'Perpanjang') + (s > 0 ? t('lunasi', 'Catat pembayaran') : ''));
    buka(`${servis(b) ? 'Servis' : 'Booking'} ${aman(b.kode)}`, `<div class="ringkas">${gambarKecil(cari(b.mobil))}<div><b>${aman(b.mobilNama)}</b>${cap(b)}</div></div>${c ? `<p class="${c.startsWith('Antrean') ? 'info' : 'salah'}">${c}</p>` : ''}${lain ? `<div class="tindakan">${lain}</div>` : ''}
      <dl class="fakta">${fakta.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
      ${pesan ? `<a class="biasa" target="_blank" rel="noopener" href="${waCustomer(b, pesan(b))}">${b.status !== 'jadi' ? 'Kirim rincian DP lewat WhatsApp' : 'Kirim konfirmasi lewat WhatsApp'}</a>` : ''}
      ${b.status === 'masuk' && b.telp && l?.[0] === 'ubah' && pilihan(b).length ? `<a class="biasa" target="_blank" rel="noopener" href="${waCustomer(b, tawaran(b))}">Tawarkan kendaraan lain lewat WhatsApp</a>` : ''}
      ${pesan && b.status !== 'jadi' && !rekening() ? '<p class="kecil">Rekening DP belum diisi, jadi belum tertulis di pesan. Isi di menu Pengaturan.</p>' : ''}
      ${b.riwayat.length ? `<div><h3>Riwayat</h3><ol class="riwayat">${[...b.riwayat].reverse().map(x => `<li><time>${jam(x.w)}</time>${aman(x.t)}</li>`).join('')}</ol></div>` : ''}`,
    bahaya + `<span class="sela"></span>${l && (l[0] !== 'servisSelesai' || b.mulai <= Kini()) ? t(l[0], l[1], 'utama') : ''}`);
  }

  // ---------- tindakan, tiap tindakan dicek lagi oleh aturan.js saat disimpan ----------
  const teks = (id, nama, v = '', x = '', kelas = 'dua') => `<label class="${kelas}" for="a-${id}">${nama}<input id="a-${id}" value="${aman(v)}" ${x}></label>`;
  const rupiah = (id, nama, v) => teks(id, `${nama} <small>(rupiah)</small>`, v, 'type="number" min="0" step="1" required');
  const centang = nama => `<label class="centang semua" for="a-cek"><input type="checkbox" id="a-cek"><span>${nama}</span></label>`;
  const opsiMobil = pilih => MOBIL.map(m => `<option value="${aman(m.id)}"${m.id === pilih ? ' selected' : ''}>${aman(judul(m))}${m.sembunyi ? ' (disembunyikan)' : ''}</option>`).join('');
  const jadwalIsian = b => `<label class="dua" for="a-mobil">Kendaraan<select id="a-mobil">${opsiMobil(b.mobil)}</select></label>
      <label class="dua" for="a-sopir" id="kotakSopir">Pengemudi<select id="a-sopir"><option value="">Lepas kunci</option><option value="ya"${b.sopir ? ' selected' : ''}>Dengan sopir</option></select></label>
      ${teks('mulai', 'Mulai', b.mulai || Kini(), `type="date" required min="${Kini()}"`)}${teks('hari', 'Lama <small>(hari)</small>', b.hari || 1, 'type="number" required min="1" max="90"')}`;
  const v = id => $('a-' + id)?.value.trim(), angka = id => v(id) === '' ? NaN : Number(v(id));
  const isiJadwal = () => ({ mobil: v('mobil'), mulai: v('mulai'), hari: angka('hari'), sopir: v('sopir') === 'ya' });
  const DOKUMEN = ['KTP', 'SIM A', 'SIM B', 'SIM C', 'KK', 'NPWP', 'ID karyawan', 'STNK motor', 'Paspor'];
  const pilihDokumen = b => `<fieldset class="semua"><legend>Dokumen yang diberikan customer</legend><div class="pil">${DOKUMEN.map(x => `<label><input type="checkbox" name="dok" value="${x}"${b.dokumen?.includes(x) ? ' checked' : ''}><span>${x}</span></label>`).join('')}</div>${teks('dokLain', 'Lainnya <small>(misalnya motor atau uang jaminan)</small>', '', 'maxlength="80"', '')}</fieldset>`;
  const opsiUnit = (m, mulai, hari, kecuali, pilih, luar) => (m && mulai && hari >= 1 && hari <= 90 ? unitKosong(m, mulai, hari, kecuali) : []).map(u => `<option value="${aman(u.id)}"${u.id === pilih ? ' selected' : ''}>${aman([namaUnit(m, u), u.warna].filter(Boolean).join(', '))}${luar && Aturan.diLuar(m.id, u.id) ? ' (belum kembali)' : ''}</option>`).join('');
  const km = (id, nama) => teks(id, `${nama} <small>(opsional)</small>`, '', 'type="number" min="0" step="1"');
  const kondisi = nama => `<label class="semua" for="a-kondisi">${nama} <small>(baret, penyok, isi bensin, kelengkapan)</small><textarea id="a-kondisi" rows="2" maxlength="300"></textarea></label>`;
  const isiNego = () => ({ harga: angka('harga'), tarifSopir: angka('tarif'), potongan: angka('potongan') });
  const alasan = (nama = 'Alasan') => teks('alasan', nama, '', 'maxlength="120"', 'semua');
  const uangnya = b => b.dibayar > 0 ? `<label class="semua" for="a-uang">${rp(b.dibayar)} yang sudah dibayar<select id="a-uang"><option value="">Pilih</option><option value="hangus">Hangus</option><option value="dikembalikan">Dikembalikan ke penyewa</option></select></label>` : '';
  const AKSI = {
    nego: ['Nego harga', b => `<p>Hanya berlaku untuk booking ini. Harga di katalog tidak berubah.</p><div class="kolom">${rupiah('harga', `Harga per hari, normal ${rp(b.nego?.harga ?? b.harga)}`, b.harga)}${rupiah('tarif', `Tarif sopir per hari, normal ${rp(b.nego?.tarifSopir ?? b.tarifSopir)}`, b.tarifSopir).replace('<label class="dua"', b.sopir ? '<label class="dua"' : '<label class="dua" hidden')}${rupiah('potongan', 'Potongan dari total', b.potongan || 0)}${b.status === 'masuk' ? teks('dp', `DP <small>(kosongkan untuk ${RENTAL.dpPersen || 30}% otomatis)</small>`, '', 'type="number" min="1" step="1"') : ''}${alasan('Catatan <small>(opsional)</small>')}</div><p id="hitungan" class="info" role="status"></p>`, 'Simpan harga', () => ({ ...isiNego(), dp: v('dp') ? angka('dp') : undefined, alasan: v('alasan') }), 'Harga nego tersimpan.'],
    terimaDp: ['Terima booking', b => `<p>Booking baru bisa diterima setelah DP ${rp(Aturan.dpNya(b))} masuk. Setelah disimpan, unitnya terkunci untuk customer ini.</p><div class="kolom">${b.nama && b.telp ? '' : teks('nama', 'Nama penyewa', b.nama, 'maxlength="80"') + teks('telp', 'Nomor WhatsApp', b.telp, 'inputmode="tel" placeholder="0812..."')}${rupiah('jumlah', 'DP yang diterima', Aturan.dpNya(b))}<label class="dua" for="a-cara">Lewat<select id="a-cara"><option>transfer</option><option>QRIS</option><option>tunai</option></select></label><label class="semua" for="a-unit">Unit untuk customer ini<select id="a-unit">${opsiUnit(cari(b.mobil), b.mulai, b.hari, b.id)}</select></label>${centang('Customer sudah konfirmasi, dan uang DP-nya sudah dicek masuk')}</div>`, 'Terima booking', () => ({ nama: v('nama'), telp: v('telp'), unit: v('unit'), jumlah: angka('jumlah'), cara: v('cara'), sudahCek: $('a-cek').checked }), 'Booking diterima. Unitnya terkunci.'],
    aktifkan: ['Aktifkan lagi', () => `<p>Booking ini kembali jadi permintaan dan dapat waktu ${RENTAL.batasJam || 1} jam lagi. Urutannya tetap sesuai waktu permintaan pertama.</p>`, 'Aktifkan lagi', () => ({}), 'Booking aktif lagi sebagai permintaan.'],
    tolak: ['Tolak permintaan', () => `<div class="kolom">${alasan()}</div>`, 'Tolak', () => ({ alasan: v('alasan') }), 'Permintaan ditolak.'],
    batal: ['Batalkan booking', b => `<p>Unitnya langsung kosong lagi, dan booking ini tidak bisa diaktifkan kembali.</p><div class="kolom"><label class="semua" for="a-sebab">Alasan<select id="a-sebab"><option value="">Pilih</option>${['Customer membatalkan', 'Customer tidak datang mengambil', 'Dokumen customer tidak lengkap', 'Kendaraan bermasalah', 'Alasan lain'].map(x => `<option>${x}</option>`).join('')}</select></label>${uangnya(b)}${alasan('Catatan <small>(wajib untuk alasan lain)</small>')}</div>`, 'Batalkan booking', () => ({ alasan: v('sebab') === 'Alasan lain' ? v('alasan') : v('sebab') && [v('sebab'), v('alasan')].filter(Boolean).join(', '), uangnya: v('uang') }), 'Booking dibatalkan. Unitnya kosong lagi.'],
    ubah: ['Ubah booking', b => `<p>${b.status === 'jadi' ? 'DP sudah diterima, jadi perubahan harus ada alasannya dan tercatat di riwayat.' : 'Total dihitung ulang setelah diubah.'}</p><div class="kolom">${jadwalIsian(b)}${b.status === 'jadi' ? alasan('Alasan perubahan') : ''}</div><p id="hitungan" role="status"></p>`, 'Simpan perubahan', () => ({ ...isiJadwal(), alasan: v('alasan') || '' }), 'Booking diubah.'],
    gantiUnit: ['Ganti unit', b => `<p>Sekarang ${aman(Aturan.plat(b))}. Yang tampil hanya unit yang kosong di tanggal booking ini.</p><div class="kolom"><label class="semua" for="a-unit">Unit<select id="a-unit">${opsiUnit(cari(b.mobil), b.mulai, b.hari, b.id, b.unit)}</select></label></div>`, 'Ganti unit', () => ({ unit: v('unit') }), 'Unit diganti.'],
    serah: ['Serahkan kendaraan', b => `<div class="kolom"><label class="dua" for="a-unit">Unit yang diserahkan<select id="a-unit">${opsiUnit(cari(b.mobil), b.mulai, b.hari, b.id, b.unit, true)}</select></label>${km('km', 'Kilometer sekarang')}${pilihDokumen(b)}${kondisi('Kondisi kendaraan saat diserahkan')}${rupiah('jumlah', `Dibayar sekarang, sisa ${rp(Math.max(0, Aturan.sisaBayar(b)))}`, Math.max(0, Aturan.sisaBayar(b)))}${centang(b.sopir ? 'Kondisi kendaraan sudah dicek bersama penyewa' : 'Dokumen asli dan kondisi kendaraan sudah dicek bersama penyewa')}</div>`, 'Serahkan kendaraan', () => ({ unit: v('unit'), km: angka('km') || undefined, kondisi: v('kondisi'), dokumen: [...document.querySelectorAll('[name=dok]:checked')].map(x => x.value).concat(v('dokLain') || []), jumlah: angka('jumlah'), sudahCek: $('a-cek').checked }), 'Kendaraan tercatat keluar.'],
    panjang: ['Perpanjang sewa', b => `<p>Sekarang harus kembali ${tgl(kembali(b))}.</p><div class="kolom">${teks('hari', 'Tambah berapa hari', 1, 'type="number" min="1" max="60" required')}</div>`, 'Perpanjang', () => ({ hari: angka('hari') }), 'Sewa diperpanjang. Totalnya ikut bertambah.'],
    terima: ['Terima kendaraan kembali', b => { const telat = Math.max(0, Math.round((new Date(Kini()) - new Date(kembali(b))) / 864e5)), biaya = telat * (b.harga + (b.sopir ? b.tarifSopir || 0 : 0)); return `${telat ? `<p class="salah">Telat ${telat} hari. Biaya tambahan diisi ${rp(biaya)} sesuai harga harian${b.sopir ? ' dan tarif sopir' : ''}, ubah kalau perlu.</p>` : ''}${b.kondisiKeluar ? `<p class="info">Kondisi saat keluar: ${aman(b.kondisiKeluar)}</p>` : ''}<div class="kolom">${km('km', 'Kilometer sekarang')}<span class="dua kosongkan"></span>${kondisi('Kondisi kendaraan saat kembali')}${rupiah('tambahan', 'Biaya tambahan', biaya)}${rupiah('jumlah', `Dibayar sekarang, sisa sewa ${rp(Math.max(0, Aturan.sisaBayar(b)))}`, Math.max(0, Aturan.sisaBayar(b) + biaya))}${centang(b.dokumen?.length ? `Kondisi kendaraan sudah dicek, dan dokumen customer sudah dikembalikan (${aman(b.dokumen.join(', '))})` : 'Kondisi kendaraan dan bensin sudah dicek')}</div>`; }, 'Selesaikan sewa', () => ({ km: angka('km') || undefined, kondisi: v('kondisi'), tambahan: angka('tambahan'), jumlah: angka('jumlah'), sudahCek: $('a-cek').checked }), 'Sewa selesai. Unitnya kosong lagi.'],
    lunasi: ['Catat pembayaran', b => `<div class="kolom">${rupiah('jumlah', `Dibayar, sisa ${rp(Aturan.sisaBayar(b))}`, Aturan.sisaBayar(b))}</div>`, 'Simpan pembayaran', () => ({ jumlah: angka('jumlah') }), 'Pembayaran tercatat.'],
    servisSelesai: ['Servis selesai', b => `<p>${aman(b.mobilNama)} bisa disewa lagi mulai sekarang.</p>`, 'Servis selesai', () => ({}), 'Servis selesai. Unitnya kosong lagi.'],
    servisBatal: ['Batalkan servis', () => '<p>Unitnya bisa disewa lagi di tanggal itu.</p>', 'Batalkan servis', () => ({}), 'Servis dibatalkan.'],
  };
  const kirimForm = (f, jalan, pesan, sesudah) => {
    f.noValidate = true;
    f.onsubmit = async e => {
      e.preventDefault();
      const tombol = f.querySelector('.bawah .utama'); if (tombol.disabled) return; tombol.disabled = true;
      const hasil = await simpan(jalan(), pesan); tombol.disabled = false;
      if (!f.isConnected) return;
      if (hasil.ok) return sesudah(hasil.id);
      f.querySelector('.galat')?.remove();
      f.querySelector('.bawah').insertAdjacentHTML('beforebegin', `<p class="salah galat" role="alert">${aman(hasil.salah)}</p>`);
      f.querySelector('.galat').scrollIntoView({ block: 'nearest' });
    };
  };
  function tindak(id, aksi) {
    const b = ambil(id); if (!b) return;
    const [j, isi, tombol, data, pesan] = AKSI[aksi];
    const f = buka(`${j} ${aman(b.kode)}`, isi(b), `<button type="button" class="biasa" data-booking="${aman(id)}">Kembali</button><button class="utama">${tombol}</button>`);
    if (aksi === 'ubah') pantau(f, b);
    if (aksi === 'nego') { f.oninput = () => { const x = totalSewa({ ...b, ...isiNego() }); $('hitungan').textContent = x > 0 ? `Total ${rp(totalSewa(b))} jadi ${rp(x)}.${b.status === 'masuk' ? ` DP ${rp(v('dp') ? angka('dp') : hitungDp(x))}.` : ` Sisa ${rp(Math.max(0, x - b.dibayar))}.`}` : 'Isi semua angkanya. Potongan tidak boleh melebihi total.'; }; f.oninput(); }
    kirimForm(f, () => ['booking', { id, aksi, data: data() }], pesan, () => detail(id));
  }
  // Ketersediaan dan total langsung terlihat sebelum disimpan.
  function pantau(f, b) {
    const cek = () => {
      if ($('a-harga') && $('a-harga').dataset.mobil !== v('mobil')) { $('a-harga').dataset.mobil = v('mobil'); $('a-harga').value = cari(v('mobil'))?.harga ?? ''; }
      if ($('a-unit')) { const x = isiJadwal(), lama = v('unit'); $('a-unit').innerHTML = '<option value="">Pilih otomatis yang kosong</option>' + opsiUnit(cari(x.mobil), x.mulai, x.hari, null, lama); }
      const d = isiJadwal(), m = cari(d.mobil), sewa = v('jenis') !== 'servis';
      const tanpa = JENIS[jenisnya(m)].tanpaSopir;
      if (m?.wajibSopir || tanpa) { d.sopir = !tanpa; $('a-sopir').value = d.sopir ? 'ya' : ''; }
      $('a-sopir').disabled = !!m?.wajibSopir || !!tanpa;
      if ($('kotakTarif')) $('kotakTarif').hidden = !sewa || !d.sopir;
      const salah = Aturan.cekJadwal(d.mobil, d.mulai, d.hari, b?.id), sama = b?.mobil === d.mobil, harga = $('a-harga') ? angka('harga') : sama ? b.harga : m?.harga;
      const total = totalSewa({ harga, tarifSopir: $('a-tarif') ? angka('tarif') || 0 : sama ? b.tarifSopir : RENTAL.sopirPerHari, sopir: d.sopir, hari: d.hari, potongan: sama ? b.potongan : 0 });
      $('hitungan').className = salah ? 'salah' : 'info';
      $('hitungan').textContent = salah || `Tersedia ${sisaUnit(m, d.mulai, d.hari, b?.id)} unit. Kembali ${tgl(Tanggal.tambah(d.mulai, d.hari))}.${sewa ? ` Total ${rp(total)}${b?.dibayar ? `, sudah dibayar ${rp(b.dibayar)}` : `, DP ${rp(hitungDp(total))}`}.` : ''}`;
    };
    f.oninput = cek; cek();
  }
  function bookingBaru() {
    const f = buka('Catat booking', `<div class="kolom"><label class="semua" for="a-jenis">Keperluan<select id="a-jenis"><option value="sewa">Disewa</option><option value="servis">Servis atau tidak bisa dipakai</option></select></label>${jadwalIsian({ mobil: MOBIL[0]?.id })}<label class="semua" for="a-unit" id="kotakUnit" hidden>Unit<select id="a-unit"></select></label><div class="dua" id="kotakHarga">${teks('harga', 'Harga per hari <small>(bisa hasil nego)</small>', '', 'type="number" min="1" step="1"', '')}</div><div class="dua" id="kotakTarif">${teks('tarif', 'Tarif sopir per hari <small>(bisa hasil nego)</small>', RENTAL.sopirPerHari || 0, 'type="number" min="0" step="1"', '')}</div>${teks('nama', '<span id="labelNama">Nama penyewa</span>', '', 'maxlength="80"')}<div class="dua" id="kotakTelp">${teks('telp', 'Nomor WhatsApp', '', 'inputmode="tel" placeholder="0812..."', '')}</div></div><p id="hitungan" role="status"></p>`, '<button type="button" class="biasa" data-tutup>Batal</button><button class="utama">Simpan</button>');
    pantau(f);
    $('a-jenis').onchange = () => { const s = v('jenis') === 'servis'; $('kotakSopir').hidden = $('kotakTelp').hidden = $('kotakHarga').hidden = s; $('kotakUnit').hidden = !s; $('labelNama').textContent = s ? 'Keterangan' : 'Nama penyewa'; f.oninput(); };
    kirimForm(f, () => ['buat', { ...isiJadwal(), unit: v('jenis') === 'servis' ? v('unit') : '', harga: angka('harga'), tarifSopir: angka('tarif'), jenis: v('jenis'), nama: v('nama'), telp: v('telp') }], 'Booking tersimpan.', id => detail(id));
  }

  // ---------- halaman ----------
  const kepala = (j, p, tombol = '') => `<div class="kepala"><div><h1 tabindex="-1">${j}</h1><p>${p}</p></div><div class="tombol">${tombol}</div></div>`;
  const belumAda = `<div class="blok mulai"><h2>Belum ada kendaraan</h2><p>Tambah kendaraan pertama. Cukup satu foto biasa, sistem membuat gambar untuk hero dan katalog.</p><button type="button" class="utama" data-mobil-baru>Tambah kendaraan</button></div>`;

  // Satu tahap, satu tab. Urutannya mengikuti perjalanan booking.
  const SARING = { masuk: ['Permintaan', b => b.status === 'masuk'], jadi: ['Belum diserahkan', b => b.status === 'jadi'], jalan: ['Disewa', b => b.status === 'jalan'], servis: ['Servis', b => b.status === 'servis'], selesai: ['Selesai', b => b.status === 'selesai'], batal: ['Batal', b => ['batal', 'tolak'].includes(b.status)] };
  const saring = { status: 'masuk', kata: '', awal: '' };
  const cocok = b => `${b.kode} ${b.nama} ${b.telp || ''} ${b.mobilNama} ${Aturan.plat(b)}`.toLowerCase().includes(saring.kata.toLowerCase());
  const semua = () => {
    if (saring.kata) return daftar(urut(BOOKING.filter(cocok)).reverse(), 'Tidak ada booking yang cocok.', 'booking');
    const d = saring.status === 'masuk' ? permintaan() : urut(BOOKING.filter(SARING[saring.status][1]));
    return daftar(['selesai', 'batal'].includes(saring.status) ? d.reverse() : d, 'Belum ada booking di tahap ini.', 'booking');
  };
  const tab = () => Object.entries(SARING).map(([k, [n, f]]) => { const j = BOOKING.filter(f).length; return `<button type="button" data-saring="${k}" aria-pressed="${!saring.kata && k === saring.status}"><i class="s-${k}"></i>${n}${j ? ` <b>${j}</b>` : ''}</button>`; }).join('');
  const catatBaru = () => pakaiBooking() ? '<button type="button" class="utama" data-booking-baru>Catat booking</button>' : '';

  const HALAMAN = {
    'hari-ini': ['Dashboard', 'M4 4h7v7H4zM13 4h7v5h-7zM13 11h7v9h-7zM4 13h7v7H4z', () => {
      const k = Kini(), S = s => urut(BOOKING.filter(b => b.status === s)), hari = tgl(k, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
      if (!MOBIL.length) return kepala('Dashboard', hari) + belumAda;
      const jalan = [...S('jalan'), ...S('servis')], telat = jalan.filter(b => kembali(b) < k), balik = jalan.filter(b => kembali(b) === k), serah = S('jadi').filter(b => b.mulai <= k), minta = permintaan();
      // Papan unit: satu plat satu kotak, warnanya status hari ini.
      const keadaan = (m, u) => { const b = BOOKING.find(b => b.mobil === m.id && b.unit === u.id && ['jalan', 'servis'].includes(b.status) && b.mulai <= k) || BOOKING.find(b => b.mobil === m.id && tabrakan(b, u.id, k, Tanggal.tambah(k, 1))); return [b, !b ? 'kosong' : b.status === 'jalan' && kembali(b) < k ? 'awas' : b.status]; };
      const isiPapan = MOBIL.map(m => [m, m.units.map(u => [u, ...keadaan(m, u)])]), jumlah = s => isiPapan.flatMap(x => x[1]).filter(x => x[2] === s).length;
      // Cukup angkanya dulu. Daftar unit baru dibuka kalau statusnya diklik, dan yang banyak dipotong 12 baris.
      const STAT = [['kosong', 'Siap disewa'], ['jadi', 'Belum diserahkan'], ['jalan', 'Disewa'], ['awas', 'Telat kembali'], ['servis', 'Servis']], pilih = STAT.find(([s]) => s === saring.unit && jumlah(s));
      const isiPilih = () => {
        const d = pilih[0] === 'kosong'
          ? isiPapan.map(([m, u]) => [m, u.filter(x => x[2] === 'kosong')]).filter(x => x[1].length).map(([m, u]) => `<li><div><b>${aman(judul(m))}</b><span>${u.length} dari ${m.units.length} unit siap</span></div><p>${u.map(x => aman(namaUnit(m, x[0]))).join(', ')}</p></li>`)
          : isiPapan.flatMap(([m, u]) => u.filter(x => x[2] === pilih[0]).map(([unit, b]) => [b, `<li><div><button type="button" class="judulBaris" data-booking="${aman(b.id)}">${aman(judul(m))}</button><span>${aman(b.nama)}, ${b.status === 'jadi' ? `ambil ${b.mulai === k ? 'hari ini' : tglPendek(b.mulai)}` : `${servis(b) ? 'selesai' : 'kembali'} ${kembali(b) === k ? 'hari ini' : tglPendek(kembali(b))}`}</span></div><p>${aman(namaUnit(m, unit))}</p></li>`])).sort((a, b) => kembali(a[0]).localeCompare(kembali(b[0]))).map(x => x[1]);
        return `<ul class="daftarUnit" id="daftarUnit">${(saring.unitSemua ? d : d.slice(0, 12)).join('')}</ul>${d.length > 12 ? `<p class="lainnya"><button type="button" class="biasa" data-unit-semua>${saring.unitSemua ? 'Tampilkan sedikit saja' : `Tampilkan semua, ${d.length}`}</button></p>` : ''}`;
      };
      const papan = `<section class="blok papan"><h2>Unit hari ini <small>${isiPapan.flatMap(x => x[1]).length} unit</small></h2><div class="statUnit">${STAT.map(([s, n]) => `<button type="button" class="s-${s}" data-unit="${s}" aria-expanded="${pilih?.[0] === s}"${jumlah(s) ? '' : ' disabled'}><b>${jumlah(s)}</b><span><i></i>${n}</span></button>`).join('')}</div>${pilih ? isiPilih() : ''}</section>`;
      const blok = (j, d) => d.length ? `<section class="blok"><h2>${j} <small>${d.length}</small></h2>${daftar(d.slice(0, 10), '')}${d.length > 10 ? `<p class="lainnya"><button type="button" class="biasa" data-saring="${d[0].status}">Lihat semua di Booking</button></p>` : ''}</section>` : '';
      const tugas = blok('Telat kembali', telat) + blok('Permintaan baru', minta) + blok('Diserahkan hari ini', serah) + blok('Kembali hari ini', balik);
      return kepala('Dashboard', hari, catatBaru()) + papan + (tugas || '<section class="blok"><p class="kosong">Tidak ada yang perlu dikerjakan sekarang. Permintaan baru dari website muncul di sini.</p></section>');
    }],
    booking: ['Booking', 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6', () => kepala('Booking', 'Semua booking, dari permintaan sampai kendaraan kembali.', catatBaru())
      + `<div class="alat"><div class="tab" role="group" aria-label="Tahap booking">${tab()}</div><input type="search" id="cariBooking" placeholder="Cari kode, nama, atau plat" aria-label="Cari kode, nama, atau plat" value="${aman(saring.kata)}"></div><section class="blok" id="semuaBooking">${semua()}</section>`],
    jadwal: ['Jadwal', 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', () => {
      if (!MOBIL.length) return kepala('Jadwal', 'Satu bulan per unit') + belumAda;
      // Selalu 31 hari penuh, mulai tiga hari sebelum hari ini, jadi akhir bulan tidak membuat jadwal ke depan hilang.
      const k = Kini(), n = 31, awal = saring.awal || Tanggal.tambah(k, -3), akhir = Tanggal.tambah(awal, n);
      const H = Array.from({ length: n }, (_, i) => Tanggal.tambah(awal, i)), rentang = `${tgl(awal, { day: 'numeric', month: 'short' })} sampai ${tgl(H[n - 1], { day: 'numeric', month: 'short', year: 'numeric' })}`;
      const beda = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);
      // Mobil yang jadwalnya kembali hari ini tetap digambar sampai benar-benar diterima.
      const sampai = b => { const x = ['jalan', 'servis'].includes(b.status) && kembali(b) <= k ? Tanggal.tambah(k, 1) : b.balik || kembali(b); return x > b.mulai ? x : Tanggal.tambah(b.mulai, 1); };
      const garis = d => `<div class="garis">${urut(d.filter(b => b.mulai < akhir && sampai(b) > awal)).map(b => { const a = Math.max(0, beda(awal, b.mulai)), z = Math.min(n, beda(awal, sampai(b))), nama = b.nama || b.kode; return `<button type="button" class="s-${b.status === 'jalan' && kembali(b) < k ? 'awas' : b.status}" style="grid-column:${a + 1}/${z + 1}" data-booking="${aman(b.id)}" title="${aman(nama)}, ${tgl(b.mulai)} sampai ${tgl(b.balik || kembali(b))}, ${Aturan.namaStatus(b)}">${aman(nama)}</button>`; }).join('')}</div>`;
      const baris = m => {
        const d = BOOKING.filter(b => b.mobil === m.id && !['batal', 'tolak'].includes(b.status)), lepas = d.filter(b => b.status === 'masuk');
        const minta = lepas.some(b => b.mulai < akhir && sampai(b) > awal) ? `<div><span class="nama minta">Permintaan</span>${garis(lepas)}</div>` : '';
        return `<div class="jenis"><span class="nama">${aman(judul(m))}</span></div>${m.units.map(u => `<div><span class="nama">${aman(namaUnit(m, u))}<small>${aman(u.warna)}</small></span>${garis(d.filter(b => b.unit === u.id && !lepas.includes(b)))}</div>`).join('')}${minta}`;
      };
      const geser = (x, nama, d) => `<button type="button" class="biasa" data-bulan="${x}" aria-label="${nama}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg></button>`;
      return kepala('Jadwal', 'Tiap baris satu unit. Klik jadwalnya untuk melihat detail.', catatBaru())
        + `<div class="blok"><div class="bulan">${geser(Tanggal.tambah(awal, -n), '31 hari sebelumnya', 'M15 5l-7 7 7 7')}<h2>${rentang}</h2>${geser(Tanggal.tambah(awal, n), '31 hari berikutnya', 'M9 5l7 7-7 7')}${saring.awal ? '<button type="button" class="biasa" data-bulan="">Hari ini</button>' : ''}</div>
        <div class="gulir" id="gulir" tabindex="0" aria-label="Jadwal ${rentang}"><div class="jadwal" style="--n:${n}"><div class="tanggal"><span class="nama"></span>${H.map(h => `<span class="${h === k ? 'kini' : [0, 6].includes(new Date(h + 'T12:00').getDay()) ? 'libur' : ''}">${tgl(h, { weekday: 'narrow' })}<br>${+h.slice(8)}${h.endsWith('-01') ? `<small>${tgl(h, { month: 'short' })}</small>` : ''}</span>`).join('')}</div>${bagi('jadwal', MOBIL)[0].map(baris).join('')}</div></div>${bagi('jadwal', MOBIL)[1]}<p class="ket">${[['masuk', 'Permintaan'], ['jadi', 'Belum diserahkan'], ['jalan', 'Disewa'], ['awas', 'Telat kembali'], ['servis', 'Servis'], ['selesai', 'Selesai']].map(([s, n]) => `<span><i class="s-${s}"></i>${n}</span>`).join('')}</p></div>`;
    }],
    mobil: ['Armada', 'M3 16v-4l3-6h12l3 6v4zM3 12h18M6 16v3M18 16v3', () => kepala('Armada', `${MOBIL.length} kendaraan, ${MOBIL.reduce((a, m) => a + m.units.length, 0)} unit. Yang di beranda paling banyak tiga. Kalau menyalakan yang baru, yang paling lama otomatis keluar.`, MOBIL.length ? '<button type="button" class="utama" data-mobil-baru>Tambah kendaraan</button>' : '')
      + (MOBIL.length ? `<section class="blok armada"><div class="kepalaTabel" aria-hidden="true"><span>Kendaraan</span><span>Harga per hari</span><span>Unit</span><span>Beranda</span><span>Di website</span><span></span></div><ul class="tabel">${bagi('mobil', MOBIL)[0].map(m => { const nama = aman(judul(m)), saklar = (atribut, nyala, label, mati) => `<button type="button" class="saklar" role="switch" aria-checked="${nyala}" aria-label="${label} ${nama}" ${atribut}="${aman(m.id)}"${mati ? ' disabled' : ''}><i></i></button>`; return `<li class="baris${m.sembunyi ? ' redupkan' : ''}"><div class="bKend">${gambarKecil(m)}<div><button type="button" class="judulBaris" data-mobil="${aman(m.id)}">${nama}</button><span class="redup">${JENIS[jenisnya(m)].nama}${jenisnya(m) === 'motor' ? '' : `, ${m.kursi} kursi`}</span></div></div><div class="bUang"><b>${rp(m.harga)}</b></div><div class="bUnit">${m.units.map(u => `<span class="plat-no">${aman(namaUnit(m, u))}</span>`).join('')}</div><div class="bSaklar"><span>Beranda</span>${saklar('data-beranda', !!m.unggulan && !m.sembunyi, 'Tampilkan di beranda:', m.sembunyi)}</div><div class="bSaklar"><span>Website</span>${saklar('data-sembunyi', !m.sembunyi, 'Tampilkan di website:')}</div><div class="tombol"><button type="button" class="biasa" data-mobil="${aman(m.id)}">Ubah</button></div></li>`; }).join('')}</ul>${bagi('mobil', MOBIL)[1]}</section>` : belumAda)],
    surat: ['Pesan', 'M4 6h16v12H4zM4 7l8 6 8-6', () => kepala('Pesan', 'Dari formulir di halaman Kontak.')
      + `<section class="blok">${SURAT.length ? `<ul class="surat">${bagi('surat', [...SURAT].reverse())[0].map(s => `<li${s.dibaca ? '' : ' class="baru"'}><div><b>${aman(s.nama)}</b>${s.instansi ? `, ${aman(s.instansi)}` : ''}<p>${aman(s.perlu)}, ${jam(s.w)}</p><p>${aman(s.email)}${s.telp ? `, ${aman(s.telp)}` : ''}</p></div><p class="isi">${aman(s.pesan)}</p><div class="tombol"><a class="utama" href="mailto:${encodeURIComponent(s.email)}?subject=${encodeURIComponent(`${s.perlu}, ${RENTAL.nama}`)}">Balas lewat email</a><button type="button" class="biasa" data-baca="${aman(s.id)}">${s.dibaca ? 'Tandai belum dibaca' : 'Tandai sudah dibaca'}</button><button type="button" class="bahaya" data-hapus-surat="${aman(s.id)}">Hapus</button></div></li>`).join('')}</ul>${bagi('surat', SURAT)[1]}` : '<p class="kosong">Belum ada pesan.</p>'}</section>`],
    pelanggan: ['Logo pelanggan', 'M4 20c0-4 3-6 6-6s6 2 6 6M10 11a4 4 0 100-8 4 4 0 000 8zM16 4a4 4 0 010 7M17 14c2 1 3 3 3 6', () => kepala('Logo pelanggan', 'Tampil bergerak di beranda website.')
      + `<section class="blok"><div class="unggah"><b>Pilih atau tarik logo ke sini</b><p>Bisa beberapa sekaligus. Latar polos dibuang, lalu warna dan ukurannya disamakan otomatis.</p><input type="file" id="unggahLogo" accept="image/*" multiple aria-label="Pilih logo pelanggan"></div>
      <p class="kecil" style="margin-top:12px">Pakai hanya logo pelanggan yang sudah memberi izin. Paling bagus logo berlatar transparan atau putih, lebar minimal 300 piksel.</p><div id="salahLogo"></div>
      ${PELANGGAN.length ? `<ul class="logos">${PELANGGAN.map((p, i) => `<li>${p.logo ? `<img src="${aman(p.logo)}" alt="${aman(p.nama)}">` : `<span class="gb">${p.bentuk ? `<svg viewBox="0 0 32 32" aria-hidden="true"><path fill-rule="evenodd" d="${aman(p.bentuk)}"/></svg>` : ''}${aman(p.nama)}</span>`}${p.bentuk ? '<small>contoh</small>' : ''}<button type="button" class="silang" data-hapus-logo="${i}" aria-label="Hapus ${aman(p.nama)}">×</button></li>`).join('')}</ul>` : '<p class="kosong">Belum ada logo. Bagian pelanggan tidak tampil di website sampai ada isinya.</p>'}${PELANGGAN.some(p => p.bentuk) ? '<button type="button" class="biasa" id="buangContoh" style="margin-top:16px">Hapus semua logo contoh</button>' : ''}</section>`],
    pengaturan: ['Pengaturan', 'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4', () => {
      const i = (id, n, x = '', kelas = 'dua') => `<label class="${kelas}" for="r-${id}">${n}<input id="r-${id}" name="${id}" value="${aman(RENTAL[id])}" ${x}></label>`;
      return kepala('Pengaturan', 'Isi website, kontak, rekening DP, dan pesan WhatsApp.') + `<form id="aturan"><section class="blok atur"><div><h2>Rental</h2><p>Nama dan logo tampil di semua halaman website.</p></div><div class="kolom">${i('nama', 'Nama rental', 'required')}${i('perusahaan', 'Nama perusahaan')}${i('kota', 'Kota', 'required')}${i('jam', 'Jam buka')}
        <div class="semua"><span class="label">Logo rental</span><div class="tombol kiri"><span class="logo">${lambang()}</span><label class="biasa" for="logoRental">Ganti logo</label><input type="file" id="logoRental" accept="image/*" hidden>${RENTAL.logo ? '<button type="button" class="bahaya" id="buangLogo">Hapus logo</button>' : ''}</div></div></div></section>
        <section class="blok atur"><div><h2>Tentang perusahaan</h2><p>Tampil di beranda website. Ceritakan usahanya sejak kapan, melayani apa, dan daerah mana.</p></div><div class="kolom"><label class="semua" for="r-profil">Penjelasan <small>(baris kosong untuk paragraf baru, kosongkan kalau tidak mau ditampilkan)</small><textarea id="r-profil" name="profil" rows="8" maxlength="2000">${aman(RENTAL.profil)}</textarea></label>
        <div class="semua"><span class="label">Foto perusahaan <small>(opsional, misalnya kantor atau garasi)</small></span>${RENTAL.fotoProfil ? `<img class="fotoProfil" src="${aman(RENTAL.fotoProfil)}" alt="">` : ''}<div class="tombol kiri"><label class="biasa" for="fotoProfil">${RENTAL.fotoProfil ? 'Ganti foto' : 'Pilih foto'}</label><input type="file" id="fotoProfil" accept="image/*" hidden>${RENTAL.fotoProfil ? '<button type="button" class="bahaya" id="buangFotoProfil">Hapus foto</button>' : ''}</div></div></div></section>
        <section class="blok atur"><div><h2>Kontak</h2><p>Dipakai di halaman Kontak, footer, dan semua tombol WhatsApp.</p></div><div class="kolom">${i('wa', 'Nomor WhatsApp', 'inputmode="tel" required')}${i('email', 'Email', 'type="email"')}${i('alamat', 'Alamat', '', 'semua')}${i('titik', 'Titik peta <small>(salin angka koordinat dari Google Maps)</small>', 'pattern="\\s*-?[\\d.]+\\s*,\\s*-?[\\d.]+\\s*" placeholder="-6.2464,106.6832"')}${i('sopirPerHari', 'Tarif sopir per hari <small>(rupiah)</small>', 'type="number" min="0" step="1000"')}</div></section>
        <section class="blok atur"><div><h2>DP dan rekening</h2><p>Rekening tertulis di pesan minta DP dan tidak tampil di website.</p></div><div><div class="kolom">${i('bank', 'Nama bank', 'maxlength="40" placeholder="BCA"')}${i('norek', 'Nomor rekening', 'inputmode="numeric" maxlength="40" pattern="[\\d\\s.\\-]+"')}${i('atasNama', 'Atas nama', 'maxlength="60"', 'semua')}${i('dpPersen', 'DP dari total sewa <small>(persen)</small>', 'type="number" min="10" max="100" required')}${i('batasJam', 'Batal otomatis setelah <small>(jam)</small>', 'type="number" min="1" max="72" required')}</div><p class="kecil" style="margin-top:12px">Permintaan dari website yang DP-nya belum dibayar dalam waktu itu batal otomatis, lalu giliran pindah ke customer berikutnya. Harga, tarif, dan DP yang baru hanya berlaku untuk booking berikutnya.</p></div></section>
        <section class="blok atur"><div><h2>Pesan WhatsApp</h2><p>Isi awal pesan yang kamu kirim ke customer dari detail booking.</p></div><div><div class="kolom">${[['pesanDp', 'Pesan minta DP'], ['pesanJadi', 'Pesan booking diterima']].map(([k, n]) => `<label class="dua" for="r-${k}">${n}<textarea id="r-${k}" name="${k}" rows="12" maxlength="1200">${aman(RENTAL[k] || PESAN_AWAL[k])}</textarea></label>`).join('')}</div><p class="kecil" style="margin-top:12px">Kata dalam kurung kurawal diisi otomatis: {nama}, {mobil}, {tanggal}, {kode}, {total}, {dp}, {rekening}, {batas}, {dibayar}, {sisa}, {pengemudi}, {rental}. Kosongkan kotaknya untuk kembali ke pesan awal.</p></div></section>
        <div class="simpanBar"><button class="utama">Simpan pengaturan</button></div></form>
<section class="blok atur"><div><h2>Data contoh</h2><p>50 kendaraan, 50 booking di tiap tahap, dan 50 pesan untuk mencoba panel. Kendaraannya ikut tampil di website.</p></div><div class="tombol kiri">${Contoh.ada() ? '<button type="button" class="bahaya" id="hapusContoh">Hapus semua data contoh</button>' : '<button type="button" class="biasa" id="isiContoh">Isi data contoh</button>'}</div></section>
${SERVER ? '' : `<section class="blok atur"><div><h2>Isi template</h2><p>Untuk rental baru, mulai dari template kosong lalu isi datanya sendiri.</p></div><div class="tombol kiri"><button type="button" class="biasa" id="kosongkan">Mulai dari template kosong</button><button type="button" class="biasa" id="contoh">Kembalikan data awal</button></div></section>`}`;
    }],
  };

  // ---------- tambah dan ubah kendaraan ----------
  function isiMobil(m) {
    const ada = !!m; m = m || { transmisi: ['Matic'], bbm: 'Bensin', kursi: 7, koper: 2 };
    const untuk = (jenis, isi) => isi.replace('<label', `<label data-untuk="${jenis}"`);
    let kerja = null, foto = { foto: m.foto, fotoKatalog: m.fotoKatalog }, plat = [], jalan = 0;
    const n = (id, nama, x = '', v = m[id]) => `<label class="dua tetap" for="m-${id}">${nama}<input id="m-${id}" ${x} value="${aman(v)}"></label>`;
    const u = m.ukuran || [];
    const f = buka(ada ? `Ubah ${aman(judul(m))}` : 'Tambah kendaraan', `<div><div class="unggah" id="kotakFoto"><b>${ada ? 'Ganti foto kendaraan' : 'Pilih atau tarik satu foto kendaraan'}</b><p>Seluruh kendaraan masuk foto, siang hari, dan jangan menempel dengan kendaraan lain.</p><input type="file" id="fotoMobil" accept="image/*" aria-label="Pilih foto kendaraan"></div><div id="hasilFoto"></div></div>
      <div class="kolom"><fieldset class="semua"><legend>Jenis</legend><div class="pil" id="m-jenis">${Object.entries(JENIS).map(([k, x]) => `<label><input type="radio" name="jenis" value="${k}"${k === jenisnya(m) ? ' checked' : ''}><span>${x.nama}</span></label>`).join('')}</div></fieldset>${n('merek', 'Merek', 'required placeholder="Toyota"')}${n('nama', 'Nama atau tipe', 'required placeholder="Avanza"')}
      ${n('harga', 'Harga per hari <small>(rupiah)</small>', 'type="number" required min="1000" step="1000" placeholder="350000"')}
      ${untuk('mobil bus truk lain', n('kursi', 'Kursi', 'type="number" min="1" max="70"', m.kursi ?? 2))}${untuk('mobil bus', n('koper', 'Koper', 'type="number" min="0" max="70"', m.koper ?? 0))}${untuk('motor', n('helm', 'Helm yang disediakan', 'type="number" min="0" max="4"', m.helm ?? 2))}${untuk('truk', n('muatan', 'Muatan maksimal <small>(kg)</small>', 'type="number" min="0" max="60000"'))}
      <label class="dua tetap" for="m-trans">Transmisi<select id="m-trans">${[['Matic'], ['Manual'], ['Manual', 'Matic']].map(t => `<option value="${t}"${t.join() === [...m.transmisi].sort().reverse().join() || t.join() === m.transmisi.join() ? ' selected' : ''}>${t.join(' dan ')}</option>`).join('')}</select></label>
      <label class="dua tetap" for="m-bbm">Bahan bakar<select id="m-bbm">${['Bensin', 'Diesel', 'Hybrid', 'Listrik'].map(b => `<option${b === m.bbm ? ' selected' : ''}>${b}</option>`).join('')}</select></label>
      <label class="semua" for="m-cocok">Cocok untuk apa<input id="m-cocok" maxlength="90" value="${aman(m.cocok)}" placeholder="Keluarga, antar jemput, dan perjalanan harian."></label>
      <label class="centang dua" for="m-sopir" data-untuk="mobil bus truk lain"><input type="checkbox" id="m-sopir"${m.wajibSopir ? ' checked' : ''}><span>Hanya disewakan dengan sopir</span></label>
      <label class="centang dua" for="m-unggulan"><input type="checkbox" id="m-unggulan"${m.unggulan ? ' checked' : ''}><span>Tampilkan di beranda<small id="ketBeranda"></small></span></label></div>
      <div><h3>Unit</h3><p class="kecil">Satu baris untuk satu kendaraan. Plat, warna, dan catatan hanya terlihat di panel.</p><div id="units"></div><button type="button" class="biasa" id="tambahUnit">Tambah unit</button></div>
      <details><summary>Spesifikasi lengkap (opsional)</summary><div class="kolom">${n('mesin', 'Mesin <small>(cc)</small>', 'type="number" min="0"')}${n('tenaga', 'Tenaga <small>(PS)</small>', 'type="number" min="0"')}${n('tangki', 'Tangki <small>(liter)</small>', 'type="number" min="0"')}${n('panjang', 'Panjang <small>(mm)</small>', 'type="number" min="0"', u[0])}${n('lebar', 'Lebar <small>(mm)</small>', 'type="number" min="0"', u[1])}${n('tinggi', 'Tinggi <small>(mm)</small>', 'type="number" min="0"', u[2])}</div></details>`,
    `${ada ? '<button type="button" class="bahaya" id="mHapus">Hapus kendaraan</button>' : ''}<button type="button" class="biasa" data-tutup>Batal</button><button class="utama">Simpan kendaraan</button>`);
    const tombol = f.querySelector('.bawah .utama');
    // Harga dibaca ulang dengan titik, supaya kelebihan nol langsung kelihatan.
    const hargaTerbaca = () => { const h = +$('m-harga').value; $('ketHarga').textContent = h ? `${rp(h)} per hari` : ''; };
    $('m-harga').insertAdjacentHTML('afterend', '<small id="ketHarga" role="status"></small>'); $('m-harga').oninput = hargaTerbaca; hargaTerbaca();
    const ketBeranda = () => { const d = MOBIL.filter(x => x.unggulan && x.id !== m.id).sort((a, b) => !!b.sembunyi - !!a.sembunyi || (a.unggulanSejak || 0) - (b.unggulanSejak || 0)); $('ketBeranda').textContent = $('m-unggulan').checked && !m.unggulan && d.length >= 3 ? `${judul(d[0])} akan keluar dari beranda.` : 'Paling banyak tiga, yang paling lama otomatis keluar.'; };
    $('m-unggulan').onchange = ketBeranda; ketBeranda();
    const barisUnit = u => $('units').insertAdjacentHTML('beforeend', `<div class="unit" data-unit="${aman(u.id)}"><label>Plat<input data-k="plat" maxlength="12" value="${aman(u.plat)}" placeholder="B 1234 ABC"></label><label>Warna<input data-k="warna" maxlength="20" value="${aman(u.warna)}"></label><label>Catatan<input data-k="catatan" maxlength="120" value="${aman(u.catatan)}" placeholder="Baret di bumper kiri"></label><button type="button" class="silang" aria-label="Hapus unit">×</button></div>`);
    const jenis = () => f.querySelector('[name=jenis]:checked').value;
    const contohIsi = { mobil: ['Toyota', 'Avanza', '350000', 'Keluarga, antar jemput, dan perjalanan harian.'], motor: ['Honda', 'BeAT', '80000', 'Dalam kota, sendiri atau berdua.'], bus: ['Mercedes-Benz', 'OH 1626', '2500000', 'Wisata, ziarah, dan acara kantor.'], truk: ['Daihatsu', 'Gran Max', '400000', 'Pindahan dan kirim barang.'], lain: ['Merek', 'Tipe', '300000', 'Kebutuhan khusus.'] };
    const aturJenis = () => { const j = jenis(); f.querySelectorAll('[data-untuk]').forEach(x => { x.hidden = !x.dataset.untuk.split(' ').includes(j); }); ['merek', 'nama', 'harga', 'cocok'].forEach((k, i) => { $('m-' + k).placeholder = contohIsi[j][i]; }); };
    $('m-jenis').onchange = () => { aturJenis(); if (!ada) $('m-sopir').checked = jenis() === 'bus'; }; aturJenis();
    (m.units || [{ id: 'u1' }]).forEach(barisUnit);
    $('tambahUnit').onclick = () => { barisUnit({ id: 'u' + baru() }); $('units').lastElementChild.querySelector('input').focus(); };
    $('units').onclick = e => { if (e.target.closest('.silang')) e.target.closest('.unit').remove(); };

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
    if (ada) $('mHapus').onclick = () => { const s = Aturan.cekHapus(m.id); if (s) return galatMobil(s); yakin(`Hapus ${aman(judul(m))}?`, 'Kendaraan hilang dari katalog dan tidak bisa dikembalikan. Riwayat booking lamanya tetap ada. Kalau cuma sementara, pakai Sembunyikan.', 'Hapus kendaraan', () => langsung(['hapusMobil', { id: m.id }], 'Kendaraan dihapus.')); };
    const galatMobil = s => { f.querySelector('.galat')?.remove(); f.querySelector('.bawah').insertAdjacentHTML('beforebegin', `<p class="salah galat" role="alert">${aman(s)}</p>`); f.querySelector('.galat').scrollIntoView({ block: 'nearest' }); };
    f.onsubmit = async e => {
      e.preventDefault(); if (tombol.disabled) return;
      const v = id => $('m-' + id).value.trim(), a = id => +v(id) || undefined;
      if (!ada && !foto.foto) { $('hasilFoto').innerHTML = '<p class="salah" role="alert" style="margin-top:12px">Pilih foto kendaraannya dulu.</p>'; $('fotoMobil').focus(); return; }
      const uk = [a('panjang'), a('lebar'), a('tinggi')];
      const data = { merek: v('merek'), nama: v('nama'), harga: +v('harga'), units: [...$('units').children].map(x => ({ id: x.dataset.unit, ...Object.fromEntries([...x.querySelectorAll('input')].map(y => [y.dataset.k, y.dataset.k === 'plat' ? y.value.trim().toUpperCase() : y.value.trim()])) })), jenis: jenis(), kursi: jenis() === 'motor' ? 2 : +v('kursi') || 2, koper: +v('koper') || 0, helm: jenis() === 'motor' ? +v('helm') || 0 : undefined, muatan: jenis() === 'truk' ? a('muatan') : undefined, transmisi: v('trans').split(','), bbm: v('bbm'), cocok: v('cocok'), wajibSopir: $('m-sopir').checked && !JENIS[jenis()].tanpaSopir, unggulan: $('m-unggulan').checked, mesin: a('mesin'), tenaga: a('tenaga'), tangki: a('tangki'), ukuran: uk.every(Boolean) ? uk : undefined, ...foto };
      tombol.disabled = true;
      const hasil = await simpan(['mobil', { ...data, id: m.id }], 'Kendaraan tersimpan. Website ikut berubah.'); tombol.disabled = false;
      if (!f.isConnected) return;
      if (hasil.ok) kotak.close(); else galatMobil(hasil.salah);
    };
  }

  const seret = el => { for (const t of ['dragenter', 'dragover']) el.addEventListener(t, () => el.classList.add('seret')); for (const t of ['dragleave', 'drop']) el.addEventListener(t, () => el.classList.remove('seret')); };

  // ---------- tampil ----------
  const kini = () => HALAMAN[location.hash.slice(1)] ? location.hash.slice(1) : 'hari-ini';
  let lupakanIsian = false;
  function tampil() {
    const h = kini(), isianLama = h === 'pengaturan' && !lupakanIsian && $('aturan') ? [...new FormData($('aturan'))] : [], n = permintaan().length, belum = SURAT.filter(s => !s.dibaca).length;
    $('logo').innerHTML = $('logoAtas').innerHTML = $('logoMasuk').innerHTML = lambang();
    const tautanMenu = Object.entries(HALAMAN).filter(([k]) => (k !== 'surat' || SERVER) && (perluJadwal() || !['hari-ini', 'booking', 'jadwal'].includes(k))).map(([k, [nama, ikon]]) => [k, `<a href="#${k}"${k === h ? ' aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ikon}"/></svg>${nama}${k === 'booking' && n ? `<b aria-label="${n} permintaan baru">${n}</b>` : ''}${k === 'surat' && belum ? `<b aria-label="${belum} pesan belum dibaca">${belum}</b>` : ''}</a>`]);
    const susun = k => tautanMenu.filter(x => k.includes(x[0])).map(x => x[1]).join('');
    $('menu').innerHTML = `<div>${susun(['hari-ini', 'booking', 'jadwal', 'surat'])}</div><div><p>Isi website</p>${susun(['mobil', 'pelanggan', 'pengaturan'])}</div>`;
    document.body.classList.remove('menuBuka'); $('bukaMenu').ariaExpanded = false; $('tandaMenu').hidden = !(n + belum);
    if (!perluJadwal() && ['hari-ini', 'booking', 'jadwal'].includes(h)) { history.replaceState(null, '', '#mobil'); return tampil(); }
    document.title = `${n ? `(${n}) ` : ''}Panel ${RENTAL.nama}`;
    $('daya').ariaChecked = pakaiBooking();
    $('daya').querySelector('small').textContent = pakaiBooking() ? 'Menyala' : 'Mati, katalog saja';
    $('isi').innerHTML = HALAMAN[h][2]();
    if (h === 'booking') $('cariBooking').oninput = e => { saring.kata = e.target.value.trim(); nomorHal.booking = 1; $('semuaBooking').innerHTML = semua(); document.querySelector('.tab').innerHTML = tab(); };
    if (h === 'jadwal' && MOBIL.length) { const x = document.querySelector('.jadwal .kini'); if (x) $('gulir').scrollLeft = x.offsetLeft - 200; }
    if (h === 'pelanggan') pasangLogo();
    // Isian Pengaturan yang belum disimpan tetap ada waktu logo atau foto diganti.
    for (const [k, v] of isianLama) { const e = $('aturan')?.elements[k]; if (e) e.value = v; }
    if (h === 'pengaturan') pasangAturan();
  }
  function pasangLogo() {
    seret(document.querySelector('.unggah'));
    $('unggahLogo').onchange = async e => {
      const jadi = [], gagal = [];
      for (const file of [...e.target.files]) { try { jadi.push({ nama: file.name.replace(/\.\w+$/, '').replace(/[-_]+/g, ' '), logo: await FotoOtomatis.logo(file) }); } catch (x) { gagal.push(`${file.name}: ${x.message}`); } }
      if (jadi.length) await langsung(['tambahLogo', { logo: jadi }], `${jadi.length} logo ditambahkan dan diseragamkan.`);
      if (gagal.length) $('salahLogo').innerHTML = gagal.map(g => `<p class="salah" role="alert" style="margin-top:10px">${aman(g)}</p>`).join('');
    };
    const c = $('buangContoh'); if (c) c.onclick = () => langsung(['hapusLogoContoh'], 'Logo contoh dihapus.');
  }
  function pasangAturan() {
    const f = $('aturan');
    f.onsubmit = async e => {
      e.preventDefault();
      const d = Object.fromEntries([...new FormData(f)].map(([k, v]) => [k, v.trim()]));
      d.sopirPerHari = +d.sopirPerHari || 0; d.dpPersen = +d.dpPersen; d.batasJam = +d.batasJam; for (const k in PESAN_AWAL) if (d[k].replace(/\r/g, '') === PESAN_AWAL[k]) d[k] = ''; d.titik = d.titik.replace(/\s/g, '');
      lupakanIsian = true; await langsung(['rental', d], 'Pengaturan tersimpan.'); lupakanIsian = false;
    };
    $('logoRental').onchange = async e => { try { const logo = await FotoOtomatis.logo(e.target.files[0], RENTAL.tombol); langsung(['rental', { logo }], 'Logo rental diganti.'); } catch (x) { kabar(x.message); } };
    $('fotoProfil').onchange = async e => { try { const fotoProfil = await FotoOtomatis.kecilkan(e.target.files[0]); langsung(['rental', { fotoProfil }], 'Foto perusahaan tersimpan.'); } catch (x) { kabar(x.message); } };
    const bf = $('buangFotoProfil'); if (bf) bf.onclick = () => langsung(['rental', { fotoProfil: '' }], 'Foto perusahaan dihapus.');
    const b = $('buangLogo'); if (b) b.onclick = () => langsung(['rental', { logo: '' }], 'Logo rental dihapus.');
    const ic = $('isiContoh'), hc = $('hapusContoh');
    if (ic) ic.onclick = () => langsung(['isiContoh', {}], 'Selesai.');
    if (hc) hc.onclick = () => yakin('Hapus semua data contoh?', 'Kendaraan, booking, dan pesan contoh dihapus. Data yang kamu masukkan sendiri tetap ada.', 'Hapus', () => langsung(['hapusContoh', {}], 'Data contoh dihapus.'));
    if (SERVER) return; // isi awal untuk server diatur di data.js
    $('kosongkan').onclick = () => yakin('Mulai dari template kosong?', 'Semua kendaraan, jadwal, logo pelanggan, dan data rental di versi contoh ini dihapus. Data awal bisa dikembalikan, tapi yang kamu tambah sendiri tidak.', 'Kosongkan', async () => { lupakanIsian = true; const jadi = await langsung(() => { MOBIL.length = PELANGGAN.length = BOOKING.length = 0; Object.assign(RENTAL, { nama: 'Nama Rental', perusahaan: '', kota: 'kotamu', wa: '', email: '', alamat: '', titik: '', peta: '', instagram: '', logo: '', tanda: '', bank: '', norek: '', atasNama: '', pesanDp: '', pesanJadi: '', profil: '', fotoProfil: '' }); }, 'Template sudah kosong. Isi data rental di sini.'); lupakanIsian = false; if (jadi) scrollTo(0, 0); });
    $('contoh').onclick = () => yakin('Kembalikan data awal?', 'Semua perubahan di versi contoh ini diganti dengan data awal Karsa Rental.', 'Kembalikan', () => { Simpanan.contohLagi(); location.reload(); });
  }

  $('daya').onclick = () => {
    const ubah = nyala => langsung(['rental', { booking: nyala }], nyala ? 'Sistem booking menyala.' : 'Sistem booking mati. Website jadi katalog biasa.');
    if (!pakaiBooking()) return ubah(true);
    yakin('Matikan sistem booking?', 'Website jadi katalog biasa. Customer tetap bisa pesan lewat WhatsApp, tapi permintaannya tidak dicatat di panel.' + (adaAktif() ? ` Masih ada ${BOOKING.filter(b => Aturan.aktif(b) && b.status !== 'masuk').length} booking atau servis yang berjalan. Dashboard, Booking, dan Jadwal tetap tampil sampai semuanya selesai.` : ''), 'Matikan', () => ubah(false));
  };

  $('bukaMenu').onclick = () => { const buka = document.body.classList.toggle('menuBuka'); $('bukaMenu').ariaExpanded = buka; };
  $('tirai').onclick = () => $('bukaMenu').click();
  $('isi').addEventListener('click', e => {
    // Klik di mana saja pada baris booking membuka detailnya.
    const baris = e.target.closest('[data-baris]'); if (baris && !e.target.closest('button,a') && !getSelection().toString()) return detail(baris.dataset.baris);
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.unit) { saring.unit = saring.unit === d.unit ? '' : d.unit; saring.unitSemua = false; tampil(); document.querySelector(`[data-unit=${d.unit}]`)?.focus({ preventScroll: true }); }
    if ('unitSemua' in d) { saring.unitSemua = !saring.unitSemua; tampil(); }
    if (d.hal) { nomorHal[d.hal] = +d.nomor; tampil(); scrollTo(0, 0); }
    if (d.saring) { saring.status = d.saring; nomorHal.booking = 1; saring.kata = ''; if (kini() === 'booking') tampil(); else location.hash = 'booking'; }
    if (d.ke) location.hash = d.ke;
    if ('bulan' in d) { saring.awal = d.bulan; tampil(); }
    if ('mobilBaru' in d) isiMobil();
    if ('bookingBaru' in d) bookingBaru();
    if (d.mobil) isiMobil(cari(d.mobil));
    if (d.aksi) tindak(d.id, d.aksi); else if (d.booking) detail(d.booking);
    if (d.beranda) langsung(['beranda', { id: d.beranda, nyala: b.ariaChecked !== 'true' }], b.ariaChecked === 'true' ? 'Keluar dari beranda.' : `${judul(cari(d.beranda))} tampil di beranda.`);
    if (d.sembunyi) { const s = cari(d.sembunyi).sembunyi; langsung(['sembunyi', { id: d.sembunyi, sembunyi: !s }], s ? 'Kendaraan tampil lagi di website.' : 'Kendaraan disembunyikan dari website.'); }
    if (d.baca) { const s = SURAT.find(s => s.id === d.baca); langsung(['bacaSurat', { id: d.baca, dibaca: !s.dibaca }], s.dibaca ? 'Ditandai belum dibaca.' : 'Ditandai sudah dibaca.'); }
    if (d.hapusSurat) yakin('Hapus pesan ini?', 'Pesan yang dihapus tidak bisa dikembalikan.', 'Hapus pesan', () => langsung(['hapusSurat', { id: d.hapusSurat }], 'Pesan dihapus.'));
    if (d.hapusLogo) langsung(['hapusLogo', { i: +d.hapusLogo, nama: PELANGGAN[d.hapusLogo].nama }], 'Logo dihapus.');
  });
  addEventListener('hashchange', () => { if (kotak.open) kotak.close(); tampil(); scrollTo(0, 0); $('isi').focus({ preventScroll: true }); });
  // Permintaan dari tab website lain langsung muncul, kecuali sedang mengisi sesuatu.
  addEventListener('storage', e => { if (e.key !== Simpanan.kunci) return; const d = Simpanan.baca(); if (d) Simpanan.pasang(d); if (!kotak.open && kini() !== 'pengaturan') tampil(); });

  // Yang lewat batas dibatalkan dan disimpan. Di versi server, ini dijalankan terjadwal walau panel tidak dibuka.
  const cekBatas = () => { const d = Simpanan.baca(), dulu = new Set((d?.booking || []).filter(b => b.otomatis).map(b => b.id)); if (d) Simpanan.pasang(d); const lewat = d ? BOOKING.filter(b => b.otomatis && !dulu.has(b.id)) : batalLewat(); if (lewat.length) { Simpanan.tulis(); kabar(lewat.length > 1 ? `${lewat.length} booking batal otomatis.` : `Booking ${lewat[0].kode} batal otomatis.`); } };
  // Batas DP dan pergantian hari ikut berubah walau panel dibiarkan terbuka.
  setInterval(() => { if (SERVER) return; cekBatas(); if (!kotak.open && !$('panel').hidden && ['hari-ini', 'booking', 'jadwal'].includes(kini()) && document.activeElement?.id !== 'cariBooking') tampil(); }, 60000);

  const masuk = () => { $('masuk').hidden = true; $('panel').hidden = false; tampil(); };
  function layarMasuk(salah = '') { if (kotak.open) kotak.close(); $('panel').hidden = true; $('masuk').hidden = false; $('salahMasuk').textContent = salah; $('salahMasuk').hidden = !salah; $('sandi').focus(); }
  $('logoMasuk').innerHTML = lambang();
  if (SERVER) {
    $('tombolMasuk').hidden = $('ketContoh').hidden = true; $('formMasuk').hidden = $('keluar').hidden = false;
    $('formMasuk').onsubmit = async e => {
      e.preventDefault(); const h = await hubungi('masuk', { sandi: $('sandi').value });
      if (h.salah) return layarMasuk(h.salah);
      $('sandi').value = ''; pasangServer(h); masuk();
    };
    $('keluar').onclick = async () => { const h = await hubungi('keluar', {}); if (h.salah) kabar(h.salah); else location.reload(); };
    hubungi('panel').then(h => { if (h.keadaan) { pasangServer(h); masuk(); } });
    // Permintaan baru dan perubahan dari perangkat lain muncul sendiri, kecuali sedang mengisi sesuatu.
    const segarkan = async () => {
      if (document.hidden || $('panel').hidden || kotak.open) return;
      const dulu = new Set(permintaan().map(b => b.id)), h = await hubungi('panel?versi=' + versi);
      if (!h.keadaan || kotak.open) return;
      pasangServer(h);
      const baru = permintaan().filter(b => !dulu.has(b.id)).length;
      if (baru) kabar(`${baru} permintaan baru.`);
      if (kini() !== 'pengaturan' && document.activeElement?.id !== 'cariBooking') tampil();
    };
    setInterval(segarkan, 20000); addEventListener('visibilitychange', segarkan);
  } else {
    $('tombolMasuk').onclick = () => { try { sessionStorage.setItem('panel-masuk', '1'); } catch {} masuk(); };
    let sudah = false; try { sudah = sessionStorage.getItem('panel-masuk') === '1'; } catch {}
    if (sudah) masuk();
  }
}
