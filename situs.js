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
  helm: 'M4 15a8 8 0 0116 0v3H9l-2-3zM11 15h9M13 8v7',
  muatan: 'M4 9l8-4 8 4v7l-8 4-8-4zM4 9l8 4 8-4M12 13v7',
  mesin: 'M4 10v6M4 13h3M7 9h4V6h4M9 6h4M11 9h5l2 3h2v5h-2l-2 2H9l-2-3z',
  tenaga: 'M13 3L6 13h5l-1 8 8-11h-5z',
};
const ikon = n => `<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true"><path d="${IKON[n]}"/></svg>`;
// Foto suasana dari SUASANA di data.js, selalu dengan lapisan gelap di atasnya supaya tulisan putih terbaca.
const latar = (k, kecil, segera) => {
  const f = SUASANA[k];
  if (!f) return '';
  const kecilnya = f.foto.replace(/(\.\w+)$/, '-kecil$1');
  return `<img class="suasana" src="${aman(f.foto)}" srcset="${aman(kecilnya)} 960w, ${aman(f.foto)} ${f.lebar}w" sizes="${kecil ? '640px' : '(max-width:760px) 200vw, 100vw'}" alt="" draggable="false" style="object-position:${aman(f.fokus || '50% 50%')}" loading="${segera ? 'eager' : 'lazy'}" decoding="async">`;
};
const kredit = k => { const c = SUASANA[k]?.kredit; return c ? `<p class="kredit"><a href="${aman(c.sumber)}" target="_blank" rel="noopener">${aman(c.teks)}</a>, <a href="${aman(c.urlLisensi)}" target="_blank" rel="noopener">${aman(c.lisensi)}</a>, ${T('diedit')}</p>` : ''; };
const fotoKatalog = (m, segera) => m.fotoKatalog ? `<img src="${aman(m.fotoKatalog)}" alt="${aman(m.merek + ' ' + m.nama)}" draggable="false" loading="${segera ? 'eager' : 'lazy'}" decoding="async">` : gambar(m, segera);
const lambang = () => RENTAL.logo ? `<img src="${aman(RENTAL.logo)}" alt="${aman(RENTAL.nama)}">` : `${RENTAL.tanda ? `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="${aman(RENTAL.tanda)}"/></svg>` : ''}<span>${aman(RENTAL.nama)}</span>`;
// Spesifikasi utama berbeda untuk tiap jenis kendaraan. Yang kosong tidak ditampilkan.
const spekUtama = m => {
  const j = jenisnya(m), kursi = ['kursi', J(m.kursi, 'kursi')], trans = ['transmisi', m.transmisi.map(x => T(x)).join(T(' atau '))], bbm = ['bbm', m.bbm];
  return (j === 'motor' ? [['mesin', m.mesin && `${angka(m.mesin)} cc`], trans, bbm, ['helm', m.helm && T('{n} helm', { n: m.helm })]]
    : j === 'truk' ? [['muatan', m.muatan && `${angka(m.muatan)} kg`], trans, bbm, kursi]
    : [kursi, trans, bbm, ['koper', m.koper && J(m.koper, 'koper')]]).filter(x => x[1]);
};
const kartuMobil = m => `<li><button type="button" class="kartu" data-mobil="${aman(m.id)}"><span class="bingkai">${fotoKatalog(m)}</span><b>${aman(m.merek + ' ' + m.nama)}</b>${spekUtama(m).slice(0, 2).map(x => `<span>${aman(x[1])}</span>`).join('')}<span>${rp(m.harga)} ${T('per hari')}</span></button></li>`;

{
  // Warna dari data.js. Tulisan di atasnya gelap atau putih, mana yang lebih terbaca.
  const tulisan = w => { const [r, g, b] = [1, 3, 5].map(i => parseInt(w.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
    return .2126 * r + .7152 * g + .0722 * b < .2 ? '#fff' : '#26272a'; };
  const gaya = document.documentElement.style;
  gaya.setProperty('--merek', RENTAL.warna);
  gaya.setProperty('--di-merek', tulisan(RENTAL.warna));
  gaya.setProperty('--aksi', RENTAL.tombol);
  gaya.setProperty('--aksen', RENTAL.aksen);
  gaya.setProperty('--bayang', RENTAL.bayang);
  gaya.setProperty('--di-aksi', tulisan(RENTAL.tombol));

  const HALAMAN = [['index.html', 'Beranda'], ['armada.html', 'Armada'], ['layanan.html', 'Layanan'], ['kontak.html', 'Kontak']].map(([h, n]) => [h, T(n)]);
  const kini = document.body.dataset.halaman;
  if (inggris) document.title = `${HALAMAN.find(([h]) => h === kini)?.[1] || ''}, ${RENTAL.nama}`;
  const tautan = HALAMAN.map(([h, n]) => `<a href="${h}"${h === kini ? ' aria-current="page"' : ''}>${n}</a>`).join('');
  const tanya = wa(T('Halo {nama}, saya mau konsultasi soal sewa mobil.', RENTAL));

  $('kepala').outerHTML = `<header>
    <a class="logo" href="index.html">${lambang()}</a>
    <nav aria-label="Menu">${tautan}</nav>
    <div class="bahasa" role="group" aria-label="Bahasa / Language"><button type="button" lang="id" aria-label="Bahasa Indonesia" aria-pressed="${!inggris}">ID</button><button type="button" lang="en" aria-label="English" aria-pressed="${inggris}">EN</button></div>
    <details class="menu"><summary aria-label="${T('Buka menu')}"><svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg></summary><div>${tautan}</div></details>
  </header>`;

  const telp = RENTAL.wa.replace(/\D/g, '').replace(/(\d{4})(?=\d)/g, '$1 ');
  $('kaki').outerHTML = `<footer>
    <div class="ajak berfoto">${latar(LATAR.ajakan)}${kredit(LATAR.ajakan)}<h2>${T('Mobilnya siap. Tinggal tentukan tanggalnya.')}</h2><a class="utama" id="keHero" href="index.html#beranda">${T('Pilih mobil sekarang')}</a></div>
    <div class="kolom">
      <div><h3>${T('Halaman')}</h3>${tautan}${RENTAL.profil ? `<a href="index.html#tentang">${T('Tentang kami')}</a>` : ''}${RENTAL.contoh ? `<a href="panel.html">${T('Panel admin')}</a>` : ''}</div>
      <div><h3>${T('Layanan')}</h3>${LAYANAN.map(l => `<a href="layanan.html#${aman(l.id)}">${aman(l.judul)}</a>`).join('')}</div>
      <div><h3>${T('Hubungi kami')}</h3><a href="${tanya}" target="_blank" rel="noopener">WhatsApp ${aman(telp)}</a><a href="mailto:${aman(RENTAL.email)}">${aman(RENTAL.email)}</a>${RENTAL.instagram ? `<a href="https://www.instagram.com/${encodeURIComponent(RENTAL.instagram)}" target="_blank" rel="noopener">Instagram @${aman(RENTAL.instagram)}</a>` : ''}<p>${aman(RENTAL.jam)}</p></div>
      <div><h3>${T('Alamat')}</h3><p>${aman(RENTAL.alamat)}</p><a href="${aman(RENTAL.peta)}" target="_blank" rel="noopener">${T('Buka di Google Maps')}</a></div>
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

  for (const e of document.querySelectorAll('[data-latar]')) { const k = LATAR[e.dataset.latar]; e.insertAdjacentHTML('afterbegin', latar(k, e.dataset.latar === 'cara', e.dataset.latar !== 'cara')); e.insertAdjacentHTML('beforeend', kredit(k)); }

  // Di beranda tombol ini menggulir ke hero, di halaman lain membuka beranda.
  $('keHero').addEventListener('click', e => { if (kini === 'index.html') { e.preventDefault(); $('beranda').scrollIntoView({ behavior: tenang.matches ? 'instant' : 'smooth' }); } });

  const menu = document.querySelector('.menu');
  document.addEventListener('click', e => { if (!e.target.closest('.menu summary')) menu.open = false; });

  // ---------- detail mobil ----------
  const kotak = $('detailMobil');
  let asal = null;
  const isi = m => {
    const [p, l, t] = m.ukuran || [], harga = m.harga + (m.wajibSopir ? RENTAL.sopirPerHari : 0), i = MOBIL.indexOf(m), denah = jenisnya(m) !== 'motor' && m.kursi > 2 && m.kursi <= 20;
    const baris = [['mesin', T('Mesin'), m.mesin && `${angka(m.mesin)} cc`], ['tenaga', T('Tenaga'), m.tenaga && `${m.tenaga} PS`], ['transmisi', T('Transmisi'), m.transmisi.map(x => T(x)).join(T(' atau '))], ['bbm', T('Bahan bakar'), m.bbm], ['bbm', T('Tangki'), m.tangki && T('{n} liter', { n: m.tangki })], ...(denah || jenisnya(m) === 'motor' ? [] : [['kursi', T('Kursi'), m.kursi]]), ...(jenisnya(m) === 'motor' ? [['helm', T('Helm'), m.helm]] : jenisnya(m) === 'truk' ? [['muatan', T('Muatan maksimal'), m.muatan && `${angka(m.muatan)} kg`]] : [['koper', T('Koper besar'), m.koper]])].filter(b => b[2]), kursi = barisKursi(m), siluet = p && (m.gambar || jenisnya(m) === 'mobil');
    return `<div class="dKiri"><div class="dFoto">${m.fotoKatalog && !denah ? `<img class="dLatar" src="${aman(m.fotoKatalog)}" alt="">` : ''}<div class="dGambar">${fotoKatalog(m, true)}</div>
        <div class="dNav"><button type="button" data-geser="${i - 1}" aria-label="${T('Mobil sebelumnya')}"${i ? '' : ' disabled'}><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><span>${i + 1} / ${MOBIL.length}</span><button type="button" data-geser="${i + 1}" aria-label="${T('Mobil berikutnya')}"${i < MOBIL.length - 1 ? '' : ' disabled'}><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div></div>
      ${denah || siluet ? `<div class="dBawah"><div class="dDua">${denah ? `<figure><div class="kabin" role="img" aria-label="${T('Susunan kursi, {n} dari depan', { n: kursi.join(', ') })}">${kursi.map((n, r) => `<div>${Array.from({ length: n }, (_, k) => `<i${!r && k === n - 1 ? ' class="setir"' : ''} style="--i:${r * 3 + k}"></i>`).join('')}</div>`).join('')}</div><figcaption>${T('{n} kursi termasuk sopir', { n: kursi.reduce((a, b) => a + b) })}</figcaption></figure>` : ''}${siluet ? `<figure><div class="ukur"><div>${gambarMobil(m)}</div><span class="tinggi">${angka(t)}</span><span class="panjang">${angka(p)}</span></div><figcaption>${T('Panjang dan tinggi dalam mm, lebar {n}', { n: angka(l) })}</figcaption></figure>` : ''}</div></div>` : ''}</div>
      <div class="dIsi"><button type="button" class="tutup" aria-label="${T('Tutup')}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
        <h2 id="dNama">${aman(m.merek + ' ' + m.nama)}</h2><p class="harga"><b>${rp(m.harga)}</b> ${T('per hari')}</p><p class="dCocok">${aman(m.cocok || '')}</p>
        <dl>${baris.map(([k, a, b]) => `<div>${ikon(k)}<dt>${a}</dt><dd>${aman(b)}</dd></div>`).join('')}</dl>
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
    const r = dari?.querySelector('img:not(.suasana),svg')?.getBoundingClientRect();
    const awal = r ? `translate(${r.x + r.width / 2 - tujuan.x - tujuan.width / 2}px,${r.y + r.height / 2 - tujuan.y - tujuan.height / 2}px) scale(${r.width / tujuan.width})` : 'translateX(6%)';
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
      try { sessionStorage.setItem('sewa2', JSON.stringify({ ...JSON.parse(sessionStorage.getItem('sewa2') || '{}'), mobil: b.dataset.atur, jenis: '', kursi: '', trans: '', budget: '' })); } catch {}
      location.href = 'index.html';
    }
  });
  kotak.addEventListener('keydown', e => {
    const b = { ArrowLeft: 0, ArrowRight: 1 }[e.key];
    if (b !== undefined) kotak.querySelectorAll('[data-geser]')[b].click();
  });
  document.addEventListener('click', e => { const k = e.target.closest('.kartu'); if (k) bukaDetail(k.dataset.mobil, k); });
}
