// Dipakai semua halaman: warna, menu atas, footer, pilihan bahasa, dan detail mobil.
const $ = id => document.getElementById(id);
const rp = n => 'Rp' + String(n).replace(/\B(?=(\d{3})+$)/g, '.');
const aman = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const angka = n => n.toLocaleString(inggris ? 'en-US' : 'id-ID');
const tenang = matchMedia('(prefers-reduced-motion: reduce)');
const nomor = RENTAL.wa.replace(/\D/g, '').replace(/^0/, '62');
const wa = pesan => `https://wa.me/${nomor}?text=${encodeURIComponent(pesan)}`;
const gambar = (m, segera) => m.foto ? `<img src="${aman(m.foto)}" alt="${aman(m.merek + ' ' + m.nama)}" draggable="false" loading="${segera ? 'eager' : 'lazy'}" decoding="async">` : gambarMobil(m);
const IKON = {
  kursi: 'M7 4v8a2 2 0 002 2h7l1 6M7 14l-1 6M10 9h5',
  transmisi: 'M6 5v14M12 5v14M18 5v7H6',
  bbm: 'M5 20V5a1 1 0 011-1h7a1 1 0 011 1v15M4 20h11M8 8h3M14 11h2a2 2 0 012 2v3a1.500 1.500 0 003 0V9l-3-3',
  koper: 'M5 8h14v11H5zM9 8V5h6v3M9 12v3M15 12v3',
  mesin: 'M4 10v6M4 13h3M7 9h4V6h4M9 6h4M11 9h5l2 3h2v5h-2l-2 2H9l-2-3z',
  tenaga: 'M13 3L6 13h5l-1 8 8-11h-5z',
};
const ikon = n => `<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true"><path d="${IKON[n]}"/></svg>`;
// Bentuk di belakang mobil, beda untuk tiap bagian. .isi = bidang, .garis = garis tipis. Id layanan yang tidak dikenal memakai 'lepas-kunci'.
const HIAS = {
  'lepas-kunci': '<path class="isi" d="M130 440V200a170 170 0 01340 0V440z"/><path class="garis" d="M108 440V200a192 192 0 01384 0V440"/>',
  'dengan-sopir': '<path class="isi" d="M150 40h330a24 24 0 010 48H150a24 24 0 010-48zM40 112h420a24 24 0 010 48H40a24 24 0 010-48zM230 184h330a24 24 0 010 48H230a24 24 0 010-48zM20 256h380a24 24 0 010 48H20a24 24 0 010-48zM120 328h440a24 24 0 010 48H120a24 24 0 010-48z"/><path class="garis" d="M500 40h66a24 24 0 010 48h-66a24 24 0 010-48zM420 256h140a24 24 0 010 48H420a24 24 0 010-48z"/>',
  bandara: '<path class="isi" d="M20 290a280 280 0 01560 0z"/><path class="garis" d="M-60 400H660M0 418H600M80 436H520"/>',
  bulanan: Array.from({ length: 24 }, (_, i) => `<rect class="${[4, 9, 17].includes(i) ? 'garis' : 'isi'}" x="${24 + i % 6 * 94}" y="${34 + (i / 6 | 0) * 94}" width="82" height="82" rx="12"/>`).join(''),
  rombongan: [[-50, 130], [70, 30], [252, -10], [434, 30], [554, 130]].map(([x, y], i) => `<rect class="${i === 3 ? 'garis' : 'isi'}" x="${x}" y="${y}" width="96" height="${420 - y}" rx="48"/>`).join(''),
  tujuan: '<path class="aspal" d="M20 420C200 420 90 230 280 230S390 40 580 40"/><path class="garis putus" d="M20 420C200 420 90 230 280 230S390 40 580 40"/>',
  'armada.html': '<path class="isi" d="M212 440V150h176v290z"/><path class="garis" d="M24 440V150M212 440V150M388 440V150M576 440V150"/>',
  'kontak.html': '<path class="isi" d="M0 90h150v110H0zM180 90h230v110H180zM440 90h160v110H440zM0 230h150v210H0zM180 230h230v210H180zM440 230h160v210H440z"/><path class="garis" d="M296 290c-44-48-66-82-66-112a66 66 0 01132 0c0 30-22 64-66 112z"/>',
};
const hias = n => `<svg class="hias" viewBox="0 0 600 440" aria-hidden="true">${HIAS[n] || HIAS['lepas-kunci']}</svg>`;
const kartuMobil = m => `<li><button type="button" class="kartu" data-mobil="${aman(m.id)}">${gambar(m)}<b>${aman(m.merek + ' ' + m.nama)}</b><span>${J(m.kursi, 'kursi')}</span><span>${aman(m.transmisi.map(x => T(x)).join(T(' atau ')))}</span><span>${rp(m.harga)} ${T('per hari')}</span></button></li>`;

{
  // Warna dari data.js. Tulisan di atasnya gelap atau putih, mana yang lebih terbaca.
  const tulisan = w => { const [r, g, b] = [1, 3, 5].map(i => parseInt(w.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
    return .2126 * r + .7152 * g + .0722 * b < .2 ? '#fff' : '#26272a'; };
  const gaya = document.documentElement.style;
  gaya.setProperty('--merek', RENTAL.warna);
  gaya.setProperty('--di-merek', tulisan(RENTAL.warna));
  gaya.setProperty('--aksi', RENTAL.tombol);
  gaya.setProperty('--aksen', RENTAL.aksen);
  gaya.setProperty('--di-aksi', tulisan(RENTAL.tombol));

  const HALAMAN = [['index.html', 'Beranda'], ['armada.html', 'Armada'], ['layanan.html', 'Layanan'], ['kontak.html', 'Kontak']].map(([h, n]) => [h, T(n)]);
  const kini = document.body.dataset.halaman;
  if (inggris) document.title = `${HALAMAN.find(([h]) => h === kini)?.[1] || ''}, ${RENTAL.nama}`;
  const tautan = HALAMAN.map(([h, n]) => `<a href="${h}"${h === kini ? ' aria-current="page"' : ''}>${n}</a>`).join('');
  const tanya = wa(T('Halo {nama}, saya mau konsultasi soal sewa mobil.', RENTAL));

  $('kepala').outerHTML = `<header>
    <a class="logo" href="index.html">${aman(RENTAL.nama)}</a>
    <nav aria-label="Menu">${tautan}</nav>
    <div class="bahasa" role="group" aria-label="Bahasa / Language"><button type="button" lang="id" aria-label="Bahasa Indonesia" aria-pressed="${!inggris}">ID</button><button type="button" lang="en" aria-label="English" aria-pressed="${inggris}">EN</button></div>
    <details class="menu"><summary aria-label="${T('Buka menu')}"><svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg></summary><div>${tautan}</div></details>
  </header>`;

  const telp = RENTAL.wa.replace(/\D/g, '').replace(/(\d{4})(?=\d)/g, '$1 ');
  $('kaki').outerHTML = `<footer>
    <div class="ajak"><h2>${T('Mobilnya siap. Tinggal tentukan tanggalnya.')}</h2><a class="utama" href="index.html">${T('Pilih mobil sekarang')}</a></div>
    <div class="kolom">
      <div><h3>${T('Halaman')}</h3>${tautan}</div>
      <div><h3>${T('Layanan')}</h3>${LAYANAN.map(l => `<a href="layanan.html#${aman(l.id)}">${aman(l.judul)}</a>`).join('')}</div>
      <div><h3>${T('Hubungi kami')}</h3><a href="${tanya}" target="_blank" rel="noopener">WhatsApp ${aman(telp)}</a><a href="mailto:${aman(RENTAL.email)}">${aman(RENTAL.email)}</a>${RENTAL.instagram ? `<a href="https://www.instagram.com/${encodeURIComponent(RENTAL.instagram)}" target="_blank" rel="noopener">Instagram @${aman(RENTAL.instagram)}</a>` : ''}<p>${aman(RENTAL.jam)}</p></div>
      <div><h3>${T('Kantor')}</h3><p>${aman(RENTAL.alamat)}</p><a href="${aman(RENTAL.peta)}" target="_blank" rel="noopener">${T('Buka di Google Maps')}</a></div>
    </div>
    <p class="merek" aria-hidden="true">${aman(RENTAL.nama)}</p>
    <p class="legal">© ${new Date().getFullYear()} ${aman(RENTAL.perusahaan || RENTAL.nama)}. All rights reserved.</p>
  </footer>`;
  document.body.insertAdjacentHTML('beforeend', '<dialog id="detailMobil" aria-labelledby="dNama"></dialog>');

  // Bahasa disimpan di peramban, lalu halaman dimuat ulang. Pilihan mobil dan isian form tetap ada.
  document.querySelector('.bahasa').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || b.ariaPressed === 'true') return;
    try { localStorage.setItem('bahasa', b.lang); } catch {}
    location.reload();
  });

  document.querySelector('.judul')?.insertAdjacentHTML('afterend', hias(kini));

  const menu = document.querySelector('.menu');
  document.addEventListener('click', e => { if (!e.target.closest('.menu summary')) menu.open = false; });

  // ---------- detail mobil ----------
  const kotak = $('detailMobil');
  let asal = null;
  const isi = m => {
    const [p, l, t] = m.ukuran, harga = m.harga + (m.wajibSopir ? RENTAL.sopirPerHari : 0), i = MOBIL.indexOf(m);
    const baris = [['mesin', T('Mesin'), `${angka(m.mesin)} cc`], ['tenaga', T('Tenaga'), `${m.tenaga} PS`], ['transmisi', T('Transmisi'), m.transmisi.map(x => T(x)).join(T(' atau '))], ['bbm', T('Bahan bakar'), m.bbm], ['bbm', T('Tangki'), T('{n} liter', { n: m.tangki })], ['koper', T('Koper besar'), m.koper]];
    return `<div class="dFoto"><div class="dGambar">${gambar(m, true)}</div>
        <div class="dNav"><button type="button" data-geser="${i - 1}" aria-label="${T('Mobil sebelumnya')}"${i ? '' : ' disabled'}><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><span>${i + 1} / ${MOBIL.length}</span><button type="button" data-geser="${i + 1}" aria-label="${T('Mobil berikutnya')}"${i < MOBIL.length - 1 ? '' : ' disabled'}><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div></div>
      <div class="dIsi"><button type="button" class="tutup" aria-label="${T('Tutup')}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
        <h2 id="dNama">${aman(m.merek + ' ' + m.nama)}</h2><p class="harga"><b>${rp(m.harga)}</b> ${T('per hari')}</p><p class="dCocok">${aman(m.cocok)}</p>
        <dl>${baris.map(([k, a, b]) => `<div>${ikon(k)}<dt>${a}</dt><dd>${aman(b)}</dd></div>`).join('')}</dl>
        <div class="dDua"><figure><div class="kabin" role="img" aria-label="${T('Susunan kursi, {n} dari depan', { n: m.baris.join(', ') })}">${m.baris.map((n, r) => `<div>${Array.from({ length: n }, (_, k) => `<i${!r && k === n - 1 ? ' class="setir"' : ''} style="--i:${r * 3 + k}"></i>`).join('')}</div>`).join('')}</div><figcaption>${T('{n} kursi termasuk sopir', { n: m.baris.reduce((a, b) => a + b) })}</figcaption></figure>
        <figure><div class="ukur"><div>${gambarMobil(m)}</div><span class="tinggi">${angka(t)}</span><span class="panjang">${angka(p)}</span></div><figcaption>${T('Panjang dan tinggi dalam mm, lebar {n}', { n: angka(l) })}</figcaption></figure></div>
        <div class="dAksi"><a class="utama" target="_blank" rel="noopener" href="${wa(T(`Halo {nama}, saya tertarik sewa {mobil}, {harga} per hari${m.wajibSopir ? ' dengan sopir' : ''}. Apakah tersedia?`, { nama: RENTAL.nama, mobil: `${m.merek} ${m.nama}`, harga: rp(harga) }))}">${T('Tanya lewat WhatsApp')}</a><button type="button" class="garisan" data-atur="${aman(m.id)}">${T('Atur tanggal sewa')}</button></div>
        <p class="dCatat">${m.wajibSopir ? T('Hanya dengan sopir, tambah {n} per hari.', { n: rp(RENTAL.sopirPerHari) }) + ' ' : ''}${T('Spesifikasi bisa berbeda tergantung tahun dan tipe unit.')}${m.foto && m.kredit ? `<br>${T('Foto')}: <a href="${aman(m.kredit.sumber)}" target="_blank" rel="noopener">${aman(m.kredit.oleh)}</a>, <a href="${aman(m.kredit.urlLisensi)}" target="_blank" rel="noopener">${aman(m.kredit.lisensi)}</a>, ${T('diedit (latar dihapus)')}` : ''}</p></div>`;
  };
  window.bukaDetail = (id, dari) => {
    const m = MOBIL.find(x => x.id === id);
    if (!m) return;
    kotak.innerHTML = isi(m);
    if (!kotak.open) { asal = dari || null; kotak.showModal(); document.documentElement.classList.add('kunci'); }
    kotak.scrollTop = 0;
    if (tenang.matches) return;
    // Foto terbang dari kartu yang diklik ke panel detail.
    const g = kotak.querySelector('.dGambar'), tujuan = g.getBoundingClientRect();
    const r = dari?.querySelector('img,svg:not(.hias)')?.getBoundingClientRect();
    const awal = r ? `translate(${r.x + r.width / 2 - tujuan.x - tujuan.width / 2}px,${r.y + r.height / 2 - tujuan.y - tujuan.height / 2}px) scale(${r.width / tujuan.width})` : 'translateX(18%) scale(.92)';
    g.animate([{ transform: awal, opacity: r ? 1 : 0 }, { transform: 'none', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' });
  };
  kotak.addEventListener('close', () => { document.documentElement.classList.remove('kunci'); asal?.focus({ preventScroll: true }); });
  kotak.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (e.target === kotak || b?.classList.contains('tutup')) return kotak.close();
    if (b?.dataset.geser) bukaDetail(MOBIL[+b.dataset.geser].id);
    if (b?.dataset.atur) {
      kotak.close();
      if (window.pilihMobil) return pilihMobil(b.dataset.atur);
      try { sessionStorage.setItem('sewa2', JSON.stringify({ ...JSON.parse(sessionStorage.getItem('sewa2') || '{}'), mobil: b.dataset.atur, kursi: '', trans: '', budget: '' })); } catch {}
      location.href = 'index.html';
    }
  });
  kotak.addEventListener('keydown', e => {
    const b = { ArrowLeft: 0, ArrowRight: 1 }[e.key];
    if (b !== undefined) kotak.querySelectorAll('[data-geser]')[b].click();
  });
  document.addEventListener('click', e => { const k = e.target.closest('.kartu'); if (k) bukaDetail(k.dataset.mobil, k); });
}
