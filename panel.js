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
  // Data terbaru dibaca dulu supaya perubahan dari tab lain tidak tertimpa. Hasil: true, atau alasan kenapa gagal.
  const simpan = (ubah, pesan) => {
    const d = Simpanan.baca(); if (d) Simpanan.pasang(d);
    const lama = JSON.parse(JSON.stringify(Simpanan.isi())), salah = ubah();
    if (typeof salah === 'string' && salah) { Simpanan.pasang(lama); tampil(); return salah; }
    if (!Simpanan.tulis()) { Simpanan.pasang(lama); tampil(); kabar('Gagal menyimpan. Ruang versi contoh sudah penuh.'); return false; }
    tampil(); kabar(pesan); return true;
  };

  const lambang = () => RENTAL.logo ? `<img src="${aman(RENTAL.logo)}" alt="${aman(RENTAL.nama)}">` : `${RENTAL.tanda ? `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="${aman(RENTAL.tanda)}"/></svg>` : ''}<span>${aman(RENTAL.nama)}</span>`;
  const gambarKecil = m => !m ? '<span class="tanpa"></span>' : m.fotoKatalog || m.foto ? `<img src="${aman(m.fotoKatalog || m.foto)}" alt="">` : `<span class="tanpa">${gambarMobil(m)}</span>`;

  // ---------- kotak isian ----------
  const buka = (j, isi, bawah) => { kotak.innerHTML = `<form><div class="atas"><h2 id="judulKotak">${j}</h2><button type="button" data-tutup aria-label="Tutup">×</button></div>${isi}<div class="bawah">${bawah}</div></form>`; if (!kotak.open) kotak.showModal(); kotak.scrollTop = 0; return kotak.firstChild; };
  kotak.addEventListener('click', e => { if (e.target.closest('[data-tutup]')) return kotak.close(); const d = e.target.closest('button')?.dataset; if (d?.aksi) tindak(d.id, d.aksi); else if (d?.booking) detail(d.booking); });
  const yakin = (j, teks, tombol, jalan) => { buka(j, `<p>${teks}</p>`, `<button type="button" class="biasa" data-tutup>Batal</button><button class="utama">${tombol}</button>`).onsubmit = e => { e.preventDefault(); kotak.close(); jalan(); }; };

  // ---------- booking ----------
  const ambil = id => BOOKING.find(b => b.id === id);
  const urut = d => d.sort((a, b) => a.mulai.localeCompare(b.mulai));
  const cap = b => `<span class="status s-${dpLewat(b) || (['masuk', 'tunggu', 'jadi'].includes(b.status) && b.mulai < Kini()) || (b.status === 'jalan' && kembali(b) < Kini()) ? 'awas' : b.status}">${Aturan.namaStatus(b)}</span>`;
  const jam = ms => new Date(ms).toLocaleString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const masa = b => `${tgl(b.mulai)} sampai ${tgl(b.balik || kembali(b))} (${b.hari} hari)`;
  const servis = b => b.status === 'servis' || b.servis;
  // Permintaan yang mobilnya keburu penuh ditandai, supaya admin tidak menagih DP untuk unit yang tidak ada.
  const catatan = b => b.status === 'masuk' && b.mulai >= Kini() && Aturan.cekJadwal(b.mobil, b.mulai, b.hari, b.id) ? 'Unit sudah habis di tanggal ini' : b.status === 'tunggu' ? (dpLewat(b) ? 'Unit sudah dilepas lagi' : `Bayar DP ${rp(b.dp)} sebelum ${jam(b.batas)}`) : b.status === 'selesai' && !b.servis && Aturan.sisaBayar(b) > 0 ? `Kurang bayar ${rp(Aturan.sisaBayar(b))}` : '';
  const LANGKAH = { masuk: ['terimaDp', 'Terima booking'], tunggu: ['terimaDp', 'Terima booking'], jadi: ['serah', 'Serahkan'], jalan: ['terima', 'Terima kembali'], servis: ['servisSelesai', 'Servis selesai'] };
  // Permintaan yang tanggalnya lewat atau mobilnya penuh harus diubah dulu sebelum bisa diproses.
  const langkahNya = b => b.status === 'masuk' && Aturan.cekJadwal(b.mobil, b.mulai, b.hari, b.id) ? ['ubah', 'Ubah jadwal'] : LANGKAH[b.status];
  const barisBooking = (b, langkah) => { const l = langkah && langkahNya(b), c = catatan(b); return `<li class="baris">${gambarKecil(cari(b.mobil))}<div><b>${aman(b.mobilNama)}</b> ${cap(b)}<p>${aman(b.kode)}${b.nama ? `, ${aman(b.nama)}` : ''}. ${masa(b)}${b.sopir ? ', dengan sopir' : ''}</p>${c ? `<p class="catatan${b.status === 'tunggu' && !dpLewat(b) ? ' biru' : ''}">${c}</p>` : ''}</div><div class="tombol"><button type="button" class="biasa" data-booking="${aman(b.id)}">Detail</button>${l ? `<button type="button" class="utama" data-aksi="${l[0]}" data-id="${aman(b.id)}">${l[1]}</button>` : ''}</div></li>`; };
  const daftar = (d, kosong, langkah = true) => d.length ? `<ul>${d.map(b => barisBooking(b, langkah)).join('')}</ul>` : `<p class="kosong">${kosong}</p>`;
  const permintaan = () => urut(BOOKING.filter(b => b.status === 'masuk'));
  // Kalau sistem dimatikan, booking yang masih berjalan tetap bisa diselesaikan.
  const adaAktif = () => BOOKING.some(b => Aturan.aktif(b) && b.status !== 'masuk');
  const perluJadwal = () => pakaiBooking() || adaAktif();

  const waCustomer = (b, pesan) => `https://wa.me/${aman(b.telp)}?text=${encodeURIComponent(pesan)}`;
  const PESAN = {
    masuk: b => `Halo ${b.nama}, permintaan booking ${b.kode} sudah kami terima.\n\nMobil: ${b.mobilNama}\nTanggal: ${masa(b)}\nTotal sewa: ${rp(totalSewa(b))}\nDP: ${rp(Aturan.dpNya(b))}${RENTAL.rekening ? `\nTransfer ke: ${RENTAL.rekening}` : ''}\n\nKirim bukti bayar DP-nya di sini, lalu bookingnya kami konfirmasi.\n\n${RENTAL.nama}`,
    tunggu: b => `Halo ${b.nama}, ${b.mobilNama} tersedia untuk ${masa(b)}.\n\nKode booking: ${b.kode}\nTotal sewa: ${rp(totalSewa(b))}\nDP: ${rp(b.dp)}${RENTAL.rekening ? `\nTransfer ke: ${RENTAL.rekening}` : ''}\n\nMobilnya kami tahan sampai ${jam(b.batas)}. Kirim bukti bayarnya di sini, booking jadi setelah kami konfirmasi.\n\n${RENTAL.nama}`,
    jadi: b => `Halo ${b.nama}, DP ${rp(b.dibayar)} sudah kami terima. Booking ${b.kode} sudah jadi.\n\nMobil: ${b.mobilNama}\nTanggal: ${masa(b)}\nPengemudi: ${b.sopir ? 'dengan sopir' : 'lepas kunci'}\nSisa bayar: ${rp(Math.max(0, Aturan.sisaBayar(b)))}\n\n${RENTAL.nama}`,
  };

  function detail(id) {
    const b = ambil(id); if (!b) return kotak.close();
    const s = Aturan.sisaBayar(b), uang = !servis(b) && !['masuk', 'tolak'].includes(b.status), fakta = [['Tanggal', masa(b)], ...(servis(b) ? [['Keterangan', aman(b.nama)]] : [['Penyewa', aman(b.nama) || 'Belum diisi. Lihat pesan WhatsApp dengan kode ini.'], ['WhatsApp', b.telp ? '+' + aman(b.telp) : 'Belum diisi'], ['Pengemudi', b.sopir ? 'Dengan sopir' : 'Lepas kunci'], ['Total', rp(totalSewa(b)) + (b.tambahan ? ` <small>termasuk tambahan ${rp(b.tambahan)}</small>` : '')]]), ...(b.status === 'masuk' ? [['DP yang harus dibayar', rp(Aturan.dpNya(b))]] : []), ...(uang ? [['Sudah dibayar', rp(b.dibayar) + (b.uangBatal ? ` <small>${b.uangBatal}</small>` : '')], ...(b.status === 'batal' ? [] : [s < 0 ? ['Kelebihan bayar', `${rp(-s)} <small>kembalikan ke penyewa</small>`] : ['Sisa', rp(s)]])] : [])];
    const t = (aksi, nama, kelas = 'biasa') => Aturan.bisa(b, aksi) ? `<button type="button" class="${kelas}" data-aksi="${aksi}" data-id="${aman(b.id)}">${nama}</button>` : '';
    const l = langkahNya(b), c = catatan(b), pesan = b.telp && !dpLewat(b) && l?.[0] !== 'ubah' && PESAN[b.status];
    const lain = servis(b) ? (b.mulai > Kini() ? t('servisBatal', 'Batalkan servis', 'bahaya') : '')
      : t('tolak', 'Tolak', 'bahaya') + t('batal', 'Batalkan booking', 'bahaya') + (l?.[0] === 'ubah' ? '' : t('ubah', 'Ubah')) + (dpLewat(b) ? t('mintaDp', 'Tahan lagi') : b.status === 'masuk' && l[0] !== 'ubah' ? t('mintaDp', `Tahan ${RENTAL.dpJam || 3} jam`) : '') + t('panjang', 'Perpanjang') + (s > 0 ? t('lunasi', 'Catat pembayaran') : '');
    buka(`${servis(b) ? 'Servis' : 'Booking'} ${aman(b.kode)}`, `<div class="ringkas">${gambarKecil(cari(b.mobil))}<div><b>${aman(b.mobilNama)}</b>${cap(b)}</div></div>${c ? `<p class="${b.status === 'tunggu' && !dpLewat(b) ? 'info' : 'salah'}">${c}</p>` : ''}
      <dl class="fakta">${fakta.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
      ${pesan ? `<a class="biasa" target="_blank" rel="noopener" href="${waCustomer(b, pesan(b))}">${b.status !== 'jadi' ? 'Kirim rincian DP lewat WhatsApp' : 'Kirim konfirmasi lewat WhatsApp'}</a>` : ''}
      ${b.riwayat.length ? `<div><h3>Riwayat</h3><ol class="riwayat">${[...b.riwayat].reverse().map(x => `<li><time>${jam(x.w)}</time>${aman(x.t)}</li>`).join('')}</ol></div>` : ''}`,
    lain + `<span class="sela"></span>${l && (l[0] !== 'servisSelesai' || b.mulai <= Kini()) ? t(l[0], l[1], 'utama') : ''}`);
  }

  // ---------- tindakan, tiap tindakan dicek lagi oleh aturan.js saat disimpan ----------
  const teks = (id, nama, v = '', x = '', kelas = 'dua') => `<label class="${kelas}" for="a-${id}">${nama}<input id="a-${id}" value="${aman(v)}" ${x}></label>`;
  const rupiah = (id, nama, v) => teks(id, `${nama} <small>(rupiah)</small>`, v, 'type="number" min="0" step="1" required');
  const centang = nama => `<label class="centang semua" for="a-cek"><input type="checkbox" id="a-cek"><span>${nama}</span></label>`;
  const opsiMobil = pilih => MOBIL.map(m => `<option value="${aman(m.id)}"${m.id === pilih ? ' selected' : ''}>${aman(judul(m))}${m.sembunyi ? ' (disembunyikan)' : ''}</option>`).join('');
  const jadwalIsian = b => `<label class="dua" for="a-mobil">Mobil<select id="a-mobil">${opsiMobil(b.mobil)}</select></label>
      <label class="dua" for="a-sopir" id="kotakSopir">Pengemudi<select id="a-sopir"><option value="">Lepas kunci</option><option value="ya"${b.sopir ? ' selected' : ''}>Dengan sopir</option></select></label>
      ${teks('mulai', 'Mulai', b.mulai || Kini(), `type="date" required min="${Kini()}"`)}${teks('hari', 'Lama <small>(hari)</small>', b.hari || 1, 'type="number" required min="1" max="90"')}`;
  const v = id => $('a-' + id)?.value.trim(), angka = id => v(id) === '' ? NaN : Number(v(id));
  const isiJadwal = () => ({ mobil: v('mobil'), mulai: v('mulai'), hari: angka('hari'), sopir: v('sopir') === 'ya' });
  const alasan = (nama = 'Alasan') => teks('alasan', nama, '', 'maxlength="120"', 'semua');
  const uangnya = b => b.dibayar > 0 ? `<label class="semua" for="a-uang">${rp(b.dibayar)} yang sudah dibayar<select id="a-uang"><option value="">Pilih</option><option value="hangus">Hangus</option><option value="dikembalikan">Dikembalikan ke penyewa</option></select></label>` : '';
  const AKSI = {
    mintaDp: ['Tahan mobil', b => `<p>Setelah disimpan, unitnya ditahan ${RENTAL.dpJam || 3} jam sambil menunggu DP.</p><div class="kolom">${teks('nama', 'Nama penyewa', b.nama, 'maxlength="80"')}${teks('telp', 'Nomor WhatsApp', b.telp, 'inputmode="tel" placeholder="0812..."')}${rupiah('dp', `DP dari total ${rp(totalSewa(b))}`, b.dp || hitungDp(totalSewa(b)))}</div>`, 'Tahan mobil', () => ({ nama: v('nama'), telp: v('telp'), dp: angka('dp') }), 'Mobil ditahan. Kirim rincian DP ke customer.'],
    terimaDp: ['Terima booking', b => `<p>Booking baru bisa diterima setelah DP ${rp(Aturan.dpNya(b))} masuk. Setelah disimpan, unitnya terkunci untuk customer ini.</p><div class="kolom">${b.nama && b.telp ? '' : teks('nama', 'Nama penyewa', b.nama, 'maxlength="80"') + teks('telp', 'Nomor WhatsApp', b.telp, 'inputmode="tel" placeholder="0812..."')}${rupiah('jumlah', 'DP yang diterima', Aturan.dpNya(b))}<label class="dua" for="a-cara">Lewat<select id="a-cara"><option>transfer</option><option>QRIS</option><option>tunai</option></select></label>${centang('Customer sudah konfirmasi, dan uang DP-nya sudah dicek masuk')}</div>`, 'Terima booking', () => ({ nama: v('nama'), telp: v('telp'), jumlah: angka('jumlah'), cara: v('cara'), sudahCek: $('a-cek').checked }), 'Booking diterima. Unitnya terkunci.'],
    tolak: ['Tolak permintaan', () => `<div class="kolom">${alasan()}</div>`, 'Tolak', () => ({ alasan: v('alasan') }), 'Permintaan ditolak.'],
    batal: ['Batalkan booking', b => `<p>Unitnya langsung kosong lagi, dan booking ini tidak bisa diaktifkan kembali.</p><div class="kolom">${uangnya(b)}${alasan()}</div>`, 'Batalkan booking', () => ({ alasan: v('alasan'), uangnya: v('uang') }), 'Booking dibatalkan. Unitnya kosong lagi.'],
    ubah: ['Ubah booking', b => `<p>${b.status === 'jadi' ? 'DP sudah diterima, jadi perubahan harus ada alasannya dan tercatat di riwayat.' : 'Total dihitung ulang setelah diubah.'}</p><div class="kolom">${jadwalIsian(b)}${b.status === 'jadi' ? alasan('Alasan perubahan') : ''}</div><p id="hitungan" role="status"></p>`, 'Simpan perubahan', () => ({ ...isiJadwal(), alasan: v('alasan') || '' }), 'Booking diubah.'],
    serah: ['Serahkan mobil', b => `<div class="kolom">${rupiah('jumlah', `Dibayar sekarang, sisa ${rp(Math.max(0, Aturan.sisaBayar(b)))}`, Math.max(0, Aturan.sisaBayar(b)))}${centang(b.sopir ? 'Kondisi mobil sudah dicek bersama penyewa' : 'KTP, SIM A, dan kondisi mobil sudah dicek bersama penyewa')}</div>`, 'Serahkan mobil', () => ({ jumlah: angka('jumlah'), sudahCek: $('a-cek').checked }), 'Mobil tercatat keluar.'],
    panjang: ['Perpanjang sewa', b => `<p>Sekarang harus kembali ${tgl(kembali(b))}.</p><div class="kolom">${teks('hari', 'Tambah berapa hari', 1, 'type="number" min="1" max="60" required')}</div>`, 'Perpanjang', () => ({ hari: angka('hari') }), 'Sewa diperpanjang. Totalnya ikut bertambah.'],
    terima: ['Terima mobil kembali', b => { const telat = Math.max(0, Math.round((new Date(Kini()) - new Date(kembali(b))) / 864e5)), biaya = telat * b.harga; return `${telat ? `<p class="salah">Telat ${telat} hari. Biaya tambahan diisi ${rp(biaya)} sesuai harga harian, ubah kalau perlu.</p>` : ''}<div class="kolom">${rupiah('tambahan', 'Biaya tambahan', biaya)}${rupiah('jumlah', `Dibayar sekarang, sisa sewa ${rp(Math.max(0, Aturan.sisaBayar(b)))}`, Math.max(0, Aturan.sisaBayar(b) + biaya))}${centang('Kondisi mobil dan bensin sudah dicek')}</div>`; }, 'Selesaikan sewa', () => ({ tambahan: angka('tambahan'), jumlah: angka('jumlah'), sudahCek: $('a-cek').checked }), 'Sewa selesai. Unitnya kosong lagi.'],
    lunasi: ['Catat pembayaran', b => `<div class="kolom">${rupiah('jumlah', `Dibayar, sisa ${rp(Aturan.sisaBayar(b))}`, Aturan.sisaBayar(b))}</div>`, 'Simpan pembayaran', () => ({ jumlah: angka('jumlah') }), 'Pembayaran tercatat.'],
    servisSelesai: ['Servis selesai', b => `<p>${aman(b.mobilNama)} bisa disewa lagi mulai sekarang.</p>`, 'Servis selesai', () => ({}), 'Servis selesai. Unitnya kosong lagi.'],
    servisBatal: ['Batalkan servis', () => '<p>Unitnya bisa disewa lagi di tanggal itu.</p>', 'Batalkan servis', () => ({}), 'Servis dibatalkan.'],
  };
  const kirimForm = (f, jalan, pesan, sesudah) => {
    f.noValidate = true;
    f.onsubmit = e => {
      e.preventDefault();
      const hasil = simpan(jalan, pesan);
      if (hasil === true) return sesudah();
      f.querySelector('.galat')?.remove();
      f.querySelector('.bawah').insertAdjacentHTML('beforebegin', `<p class="salah galat" role="alert">${aman(hasil || 'Gagal menyimpan.')}</p>`);
      f.querySelector('.galat').scrollIntoView({ block: 'nearest' });
    };
  };
  function tindak(id, aksi) {
    const b = ambil(id); if (!b) return;
    const [j, isi, tombol, data, pesan] = AKSI[aksi];
    const f = buka(`${j} ${aman(b.kode)}`, isi(b), `<button type="button" class="biasa" data-booking="${aman(id)}">Kembali</button><button class="utama">${tombol}</button>`);
    if (aksi === 'ubah') pantau(f, b);
    kirimForm(f, () => Aturan.jalankan(id, aksi, data()), pesan, () => detail(id));
  }
  // Ketersediaan dan total langsung terlihat sebelum disimpan.
  function pantau(f, b) {
    const cek = () => {
      const d = isiJadwal(), m = cari(d.mobil), sewa = v('jenis') !== 'servis';
      if (m?.wajibSopir) { $('a-sopir').value = 'ya'; d.sopir = true; }
      $('a-sopir').disabled = !!m?.wajibSopir;
      const salah = Aturan.cekJadwal(d.mobil, d.mulai, d.hari, b?.id), harga = b?.mobil === d.mobil ? b.harga : m?.harga;
      const total = totalSewa({ harga, tarifSopir: b?.tarifSopir ?? RENTAL.sopirPerHari, sopir: d.sopir, hari: d.hari });
      $('hitungan').className = salah ? 'salah' : 'info';
      $('hitungan').textContent = salah || `Tersedia ${sisaUnit(m, d.mulai, d.hari, b?.id)} unit. Kembali ${tgl(Tanggal.tambah(d.mulai, d.hari))}.${sewa ? ` Total ${rp(total)}${b?.dibayar ? `, sudah dibayar ${rp(b.dibayar)}` : `, DP ${rp(hitungDp(total))}`}.` : ''}`;
    };
    f.oninput = cek; cek();
  }
  function bookingBaru() {
    const f = buka('Catat booking', `<div class="kolom"><label class="semua" for="a-jenis">Keperluan<select id="a-jenis"><option value="sewa">Disewa</option><option value="servis">Servis atau tidak bisa dipakai</option></select></label>${jadwalIsian({ mobil: MOBIL[0]?.id })}${teks('nama', '<span id="labelNama">Nama penyewa</span>', '', 'maxlength="80"')}<div class="dua" id="kotakTelp">${teks('telp', 'Nomor WhatsApp', '', 'inputmode="tel" placeholder="0812..."', '')}</div></div><p id="hitungan" role="status"></p>`, '<button type="button" class="biasa" data-tutup>Batal</button><button class="utama">Simpan</button>');
    pantau(f);
    $('a-jenis').onchange = () => { const s = v('jenis') === 'servis'; $('kotakSopir').hidden = $('kotakTelp').hidden = s; $('labelNama').textContent = s ? 'Keterangan' : 'Nama penyewa'; f.oninput(); };
    let d; kirimForm(f, () => Aturan.buat(d = { ...isiJadwal(), jenis: v('jenis'), nama: v('nama'), telp: v('telp') }), 'Tersimpan. Website ikut berubah.', () => detail(d.id));
  }

  // ---------- halaman ----------
  const kepala = (j, p, tombol = '') => `<div class="kepala"><div><h1 tabindex="-1">${j}</h1><p>${p}</p></div><div class="tombol">${tombol}</div></div>`;
  const belumAda = `<div class="blok mulai"><h2>Belum ada mobil</h2><p>Tambah mobil pertama. Cukup satu foto biasa, sistem membuat gambar untuk hero dan katalog.</p><button type="button" class="utama" data-mobil-baru>Tambah mobil</button></div>`;

  const SARING = { aktif: ['Masih aktif', Aturan.aktif], selesai: ['Selesai', b => b.status === 'selesai'], batal: ['Batal dan ditolak', b => ['batal', 'tolak'].includes(b.status)], semua: ['Semua', () => true] };
  const saring = { status: 'aktif', kata: '' };
  const semua = () => { const d = urut(BOOKING.filter(b => SARING[saring.status][1](b) && `${b.kode} ${b.nama} ${b.mobilNama}`.toLowerCase().includes(saring.kata.toLowerCase()))); return daftar(saring.status === 'aktif' ? d : d.reverse(), 'Tidak ada booking yang cocok.', false); };

  const HALAMAN = {
    'hari-ini': ['Hari ini', 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', () => {
      const k = Kini(), S = s => urut(BOOKING.filter(b => b.status === s)), tunggu = S('tunggu'), ambilHari = S('jadi').filter(b => b.mulai <= k), balik = [...S('jalan'), ...S('servis')].filter(b => kembali(b) <= k);
      const hari = tgl(k, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
      const total = MOBIL.reduce((a, m) => a + (m.unit ?? 1), 0), kosong = MOBIL.reduce((a, m) => a + Math.max(0, (m.unit ?? 1) - Math.max(terpakai(m.id, k), Aturan.diLuar(m.id))), 0);
      if (!MOBIL.length) return kepala('Hari ini', hari) + belumAda;
      const blok = (j, d, kata) => `<section class="blok"><h2>${j}</h2>${daftar(d, kata)}</section>`;
      return kepala('Hari ini', hari, pakaiBooking() ? '<button type="button" class="utama" data-booking-baru>Catat booking</button>' : '')
        + `<div class="angka"><div><b>${kosong}</b>dari ${total} unit kosong</div><div><b>${S('jalan').length}</b>sedang disewa</div><div><b>${tunggu.filter(b => !dpLewat(b)).length}</b>menunggu DP</div></div>`
        + blok('Permintaan baru', permintaan(), 'Belum ada permintaan baru dari website.')
        + blok('Menunggu DP', tunggu, 'Tidak ada yang menunggu DP.')
        + blok('Serahkan mobil', ambilHari, 'Tidak ada mobil yang diambil hari ini.')
        + blok('Kembali hari ini atau telat', balik, 'Tidak ada mobil yang kembali hari ini.');
    }],
    mobil: ['Mobil', 'M3 16v-4l3-6h12l3 6v4zM3 12h18M6 16v3M18 16v3', () => kepala('Mobil', `${MOBIL.length} mobil di katalog`, MOBIL.length ? '<button type="button" class="utama" data-mobil-baru>Tambah mobil</button>' : '')
      + (MOBIL.length ? `<ul class="mobil">${MOBIL.map(m => `<li><div class="foto${m.sembunyi ? ' tersembunyi' : ''}">${m.fotoKatalog || m.foto ? `<img src="${aman(m.fotoKatalog || m.foto)}" alt="" loading="lazy">` : gambarMobil(m)}${m.sembunyi ? '<span class="cap">Disembunyikan</span>' : m.unggulan ? '<span class="cap">Di beranda</span>' : ''}</div><div class="data"><h3>${aman(judul(m))}</h3><p>${rp(m.harga)} per hari</p><p>${m.unit ?? 1} unit, ${m.kursi} kursi</p></div><div class="tombol"><button type="button" class="biasa" data-mobil="${aman(m.id)}">Ubah</button><button type="button" class="biasa" data-sembunyi="${aman(m.id)}">${m.sembunyi ? 'Tampilkan' : 'Sembunyikan'}</button></div></li>`).join('')}</ul>` : belumAda)],
    jadwal: ['Jadwal', 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', () => {
      if (!MOBIL.length) return kepala('Jadwal', 'Dua minggu ke depan') + belumAda;
      const k = Kini(), H = Array.from({ length: 14 }, (_, i) => Tanggal.tambah(k, i)), akhir = Tanggal.tambah(k, 14);
      // Mobil yang jadwalnya kembali hari ini tetap digambar sampai benar-benar diterima.
      const sampai = b => ['jalan', 'servis'].includes(b.status) && kembali(b) <= k ? Tanggal.tambah(k, 1) : kembali(b);
      const beda = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);
      return kepala('Jadwal', 'Dua minggu ke depan. Klik jadwal untuk melihat detailnya.', pakaiBooking() ? '<button type="button" class="utama" data-booking-baru>Catat booking</button>' : '')
        + `<div class="blok"><div class="gulir" tabindex="0" aria-label="Jadwal dua minggu"><div class="jadwal"><div><span class="nama"></span>${H.map((h, i) => `<span${i ? '' : ' class="kini"'}>${tgl(h, { weekday: 'short' })}<br>${tgl(h, { day: 'numeric' })}</span>`).join('')}</div>${MOBIL.map(m => {
          const d = urut(BOOKING.filter(b => b.mobil === m.id && Aturan.aktif(b) && b.mulai < akhir && sampai(b) > k));
          return `<div><span class="nama">${aman(judul(m))}<small>${m.unit ?? 1} unit</small></span><div class="garis">${d.map(b => { const a = Math.max(0, beda(k, b.mulai)), z = Math.min(14, beda(k, sampai(b))), n = b.nama || b.kode; return `<button type="button" class="s-${dpLewat(b) ? 'masuk' : b.status}" style="grid-column:${a + 1}/${z + 1}" data-booking="${aman(b.id)}" title="${aman(n)}, ${tgl(b.mulai)} sampai ${tgl(kembali(b))}">${aman(n)}</button>`; }).join('')}</div></div>`;
        }).join('')}</div></div><p class="ket"><span><i class="s-jalan"></i>Sedang disewa</span><span><i class="s-jadi"></i>DP diterima</span><span><i class="s-tunggu"></i>Menunggu DP, unit ditahan</span><span><i class="s-masuk"></i>Permintaan, belum mengunci</span><span><i class="s-servis"></i>Servis</span></p></div>
        <section class="blok"><div class="kepala"><h2>Semua booking</h2><div class="cari"><input type="search" id="cariBooking" placeholder="Cari kode atau nama" aria-label="Cari kode atau nama" value="${aman(saring.kata)}"><select id="saringBooking" aria-label="Saring status">${Object.entries(SARING).map(([k, [n]]) => `<option value="${k}"${k === saring.status ? ' selected' : ''}>${n}</option>`).join('')}</select></div></div><div id="semuaBooking">${semua()}</div></section>`;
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
        <section class="blok"><h2>DP booking</h2><div class="kolom">${i('dpPersen', 'DP dari total sewa <small>(persen)</small>', 'type="number" min="10" max="100" required')}${i('dpJam', 'Batas waktu bayar DP <small>(jam)</small>', 'type="number" min="1" max="72" required')}${i('rekening', 'Rekening atau QRIS untuk DP <small>(ikut tertulis di pesan WhatsApp)</small>', 'maxlength="120"', 'semua')}</div><p class="kecil" style="margin-top:12px">Harga, tarif, dan DP yang baru hanya berlaku untuk booking berikutnya.</p></section>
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
    if (ada) $('mHapus').onclick = () => { const s = Aturan.cekHapus(m.id); if (s) return galatMobil(s); yakin(`Hapus ${aman(judul(m))}?`, 'Mobil hilang dari katalog dan tidak bisa dikembalikan. Riwayat booking lamanya tetap ada. Kalau cuma sementara, pakai Sembunyikan.', 'Hapus mobil', () => { const s = simpan(() => { const s = Aturan.cekHapus(m.id); if (s) return s; MOBIL.splice(MOBIL.findIndex(x => x.id === m.id), 1); }, 'Mobil dihapus.'); if (typeof s === 'string') kabar(s); }); };
    const galatMobil = s => { f.querySelector('.galat')?.remove(); f.querySelector('.bawah').insertAdjacentHTML('beforebegin', `<p class="salah galat" role="alert">${aman(s)}</p>`); f.querySelector('.galat').scrollIntoView({ block: 'nearest' }); };
    f.onsubmit = e => {
      e.preventDefault();
      const v = id => $('m-' + id).value.trim(), a = id => +v(id) || undefined;
      if (!ada && !foto.foto) { $('hasilFoto').innerHTML = '<p class="salah" role="alert" style="margin-top:12px">Pilih foto mobilnya dulu.</p>'; $('fotoMobil').focus(); return; }
      if ($('m-unggulan').checked && MOBIL.filter(x => x.unggulan && x.id !== m.id).length >= 3) { kabar('Sudah ada tiga mobil di beranda. Lepas salah satu dulu.'); return; }
      const uk = [a('panjang'), a('lebar'), a('tinggi')], ganti = foto.foto !== m.foto;
      const data = { merek: v('merek'), nama: v('nama'), harga: +v('harga'), unit: +v('unit'), kursi: +v('kursi'), koper: +v('koper'), transmisi: v('trans').split(','), bbm: v('bbm'), cocok: v('cocok'), wajibSopir: $('m-sopir').checked, unggulan: $('m-unggulan').checked, mesin: a('mesin'), tenaga: a('tenaga'), tangki: a('tangki'), ukuran: uk.every(Boolean) ? uk : undefined, ...foto };
      if (ganti) data.kredit = undefined;
      if (data.kursi !== m.kursi) data.baris = undefined;
      const hasil = simpan(() => { const x = cari(m.id), s = x && Aturan.cekUnit(x.id, data.unit); if (s) return s; if (ada && !x) return 'Mobil ini sudah dihapus.'; if (x) Object.assign(x, data); else MOBIL.push({ id: 'm-' + baru(), ...data }); }, 'Mobil tersimpan. Website ikut berubah.');
      if (hasil === true) kotak.close(); else galatMobil(hasil || 'Gagal menyimpan. Ruang versi contoh sudah penuh.');
    };
  }

  const seret = el => { for (const t of ['dragenter', 'dragover']) el.addEventListener(t, () => el.classList.add('seret')); for (const t of ['dragleave', 'drop']) el.addEventListener(t, () => el.classList.remove('seret')); };

  // ---------- tampil ----------
  const kini = () => HALAMAN[location.hash.slice(1)] ? location.hash.slice(1) : 'hari-ini';
  function tampil() {
    const h = kini(), n = permintaan().length;
    $('logo').innerHTML = $('logoMasuk').innerHTML = lambang();
    $('menu').innerHTML = Object.entries(HALAMAN).filter(([k]) => perluJadwal() || !['hari-ini', 'jadwal'].includes(k)).map(([k, [nama, ikon]]) => `<a href="#${k}"${k === h ? ' aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ikon}"/></svg>${nama}${k === 'hari-ini' && n ? `<b aria-label="${n} permintaan baru">${n}</b>` : ''}</a>`).join('');
    if (!perluJadwal() && ['hari-ini', 'jadwal'].includes(h)) { history.replaceState(null, '', '#mobil'); return tampil(); }
    $('daya').ariaChecked = pakaiBooking();
    $('daya').querySelector('small').textContent = pakaiBooking() ? 'Menyala' : 'Mati, katalog saja';
    $('isi').innerHTML = HALAMAN[h][2]();
    if (h === 'jadwal' && MOBIL.length) { const segar = () => { $('semuaBooking').innerHTML = semua(); }; $('cariBooking').oninput = e => { saring.kata = e.target.value; segar(); }; $('saringBooking').onchange = e => { saring.status = e.target.value; segar(); }; }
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
      d.sopirPerHari = +d.sopirPerHari || 0; d.dpPersen = +d.dpPersen; d.dpJam = +d.dpJam; d.titik = d.titik.replace(/\s/g, '');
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
    yakin('Matikan sistem booking?', 'Website jadi katalog biasa. Customer tetap bisa pesan lewat WhatsApp, tapi tanggal penuh tidak ditandai dan permintaan tidak dicatat.' + (adaAktif() ? ` Masih ada ${BOOKING.filter(b => Aturan.aktif(b) && b.status !== 'masuk').length} booking atau servis yang berjalan. Hari ini dan Jadwal tetap tampil sampai semuanya selesai.` : ''), 'Matikan', () => ubah(false));
  };

  $('isi').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if ('mobilBaru' in d) isiMobil();
    if ('bookingBaru' in d) bookingBaru();
    if (d.mobil) isiMobil(cari(d.mobil));
    if (d.aksi) tindak(d.id, d.aksi); else if (d.booking) detail(d.booking);
    if (d.sembunyi) { const s = cari(d.sembunyi).sembunyi; simpan(() => { cari(d.sembunyi).sembunyi = !s; }, s ? 'Mobil tampil lagi di website.' : 'Mobil disembunyikan dari website.'); }
    if (d.hapusLogo) simpan(() => PELANGGAN.splice(+d.hapusLogo, 1), 'Logo dihapus.');
  });
  addEventListener('hashchange', () => { if (kotak.open) kotak.close(); tampil(); scrollTo(0, 0); $('isi').focus({ preventScroll: true }); });
  // Permintaan dari tab website lain langsung muncul, kecuali sedang mengisi sesuatu.
  addEventListener('storage', e => { if (e.key !== Simpanan.kunci) return; const d = Simpanan.baca(); if (d) Simpanan.pasang(d); if (!kotak.open && kini() !== 'pengaturan') tampil(); });

  // Batas DP dan pergantian hari ikut berubah walau panel dibiarkan terbuka.
  setInterval(() => { if (!kotak.open && !$('panel').hidden && ['hari-ini', 'jadwal'].includes(kini()) && document.activeElement?.id !== 'cariBooking') tampil(); }, 60000);

  const masuk = () => { $('masuk').hidden = true; $('panel').hidden = false; tampil(); };
  $('tombolMasuk').onclick = () => { try { sessionStorage.setItem('panel-masuk', '1'); } catch {} masuk(); };
  $('logoMasuk').innerHTML = lambang();
  let sudah = false; try { sudah = sessionStorage.getItem('panel-masuk') === '1'; } catch {}
  if (sudah) masuk();
}
