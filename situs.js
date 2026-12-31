// Dipakai semua halaman: warna, menu atas, footer, tombol WhatsApp, dan detail mobil.
const $ = id => document.getElementById(id);
const rp = n => 'Rp' + String(n).replace(/\B(?=(\d{3})+$)/g, '.');
const aman = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const angka = n => n.toLocaleString('id-ID');
const tenang = matchMedia('(prefers-reduced-motion: reduce)');
const nomor = RENTAL.wa.replace(/\D/g, '').replace(/^0/, '62');
const wa = pesan => `https://wa.me/${nomor}?text=${encodeURIComponent(pesan)}`;
const gambar = (m, segera) => m.foto ? `<img src="${aman(m.foto)}" alt="${aman(m.merek + ' ' + m.nama)}" draggable="false" loading="${segera ? 'eager' : 'lazy'}" decoding="async">` : gambarMobil(m);
const kartuMobil = m => `<li><button type="button" class="kartu" data-mobil="${aman(m.id)}">${gambar(m)}<b>${aman(m.merek + ' ' + m.nama)}</b><span>${m.kursi} kursi</span><span>${aman(m.transmisi.join(' atau '))}</span><span>${rp(m.harga)} per hari</span></button></li>`;

{
  // Warna merek dari data.js. Tulisan di atasnya gelap atau putih, mana yang lebih terbaca.
  const [r, g, b] = [1, 3, 5].map(i => parseInt(RENTAL.warna.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
  const gelap = .2126 * r + .7152 * g + .0722 * b < .2;
  const gaya = document.documentElement.style;
  gaya.setProperty('--merek', RENTAL.warna);
  gaya.setProperty('--di-merek', gelap ? '#fff' : '#15171a');
  gaya.setProperty('--lawan', gelap ? '#15171a' : '#fff');

  const HALAMAN = [['index.html', 'Beranda'], ['armada.html', 'Armada'], ['layanan.html', 'Layanan'], ['kontak.html', 'Kontak']];
  const kini = document.body.dataset.halaman;
  const tautan = HALAMAN.map(([h, n]) => `<a href="${h}"${h === kini ? ' aria-current="page"' : ''}>${n}</a>`).join('');
  const tanya = wa(`Halo ${RENTAL.nama}, saya mau konsultasi soal sewa mobil.`);
  const ikonWa = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>';

  $('kepala').outerHTML = `<header>
    <a class="logo" href="index.html">${aman(RENTAL.nama)}</a>
    <nav aria-label="Menu">${tautan}</nav>
    <a class="chat" href="${tanya}" target="_blank" rel="noopener">Chat admin</a>
    <details class="menu"><summary aria-label="Buka menu"><svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg></summary><div>${tautan}</div></details>
  </header>`;

  const kredit = MOBIL.filter(m => m.kredit);
  const telp = RENTAL.wa.replace(/\D/g, '').replace(/(\d{4})(?=\d)/g, '$1 ');
  $('kaki').outerHTML = `<footer>
    <div class="ajak"><h2>Mobilnya siap. Tinggal tentukan tanggalnya.</h2><a class="utama" href="index.html">Pilih mobil sekarang</a></div>
    <div class="kolom">
      <div><h3>Halaman</h3>${tautan}</div>
      <div><h3>Layanan</h3>${LAYANAN.map(l => `<a href="layanan.html#${aman(l.id)}">${aman(l.judul)}</a>`).join('')}</div>
      <div><h3>Hubungi kami</h3><a href="${tanya}" target="_blank" rel="noopener">WhatsApp ${aman(telp)}</a><a href="mailto:${aman(RENTAL.email)}">${aman(RENTAL.email)}</a>${RENTAL.instagram ? `<a href="https://www.instagram.com/${encodeURIComponent(RENTAL.instagram)}" target="_blank" rel="noopener">Instagram @${aman(RENTAL.instagram)}</a>` : ''}<p>${aman(RENTAL.jam)}</p></div>
      <div><h3>Kantor</h3><p>${aman(RENTAL.alamat)}</p><a href="${aman(RENTAL.peta)}" target="_blank" rel="noopener">Buka di Google Maps</a></div>
    </div>
    <div class="lintasan" aria-hidden="true"><b>${aman(RENTAL.nama)}</b><div class="lewat">${MOBIL.slice(0, 6).filter((_, i) => i % 2).map(gambarMobil).join('')}</div></div>
    <div class="legal"><span>© ${new Date().getFullYear()} ${aman(RENTAL.perusahaan || RENTAL.nama)}</span><span>${aman(RENTAL.catatan)}</span>
      ${kredit.length ? `<details><summary>Kredit foto</summary><ul>${kredit.map(({ nama, kredit: k }) => `<li>${aman(nama)}: <a href="${aman(k.sumber)}">${aman(k.oleh)}</a>, <a href="${aman(k.urlLisensi)}">${aman(k.lisensi)}</a>, diedit (latar dihapus)</li>`).join('')}</ul></details>` : ''}</div>
  </footer>`;
  document.querySelector('.lintasan b').style.setProperty('--huruf', RENTAL.nama.length);
  new IntersectionObserver(([e]) => e.target.classList.toggle('jalan', e.isIntersecting)).observe(document.querySelector('.lintasan'));

  document.body.insertAdjacentHTML('beforeend', `<a class="melayang" href="${tanya}" target="_blank" rel="noopener"><i>${ikonWa}</i><span>Konsultasi gratis</span></a><dialog id="detailMobil" aria-labelledby="dNama"></dialog>`);
  // Di beranda, tombol naik sedikit supaya tidak menutupi bar pemesanan.
  if ($('sewa')) new IntersectionObserver(([e]) => document.querySelector('.melayang').classList.toggle('naik', e.isIntersecting)).observe($('sewa'));

  const menu = document.querySelector('.menu');
  document.addEventListener('click', e => { if (!e.target.closest('.menu summary')) menu.open = false; });

  // ---------- detail mobil ----------
  const kotak = $('detailMobil');
  let asal = null;
  const isi = m => {
    const [p, l, t] = m.ukuran, harga = m.harga + (m.wajibSopir ? RENTAL.sopirPerHari : 0), i = MOBIL.indexOf(m);
    const baris = [['Mesin', `${angka(m.mesin)} cc`], ['Tenaga', `${m.tenaga} PS`], ['Transmisi', m.transmisi.join(' atau ')], ['Bahan bakar', m.bbm], ['Tangki', `${m.tangki} liter`], ['Koper besar', `${m.koper} buah`]];
    return `<div class="dFoto"><div class="dGambar">${gambar(m, true)}</div>
        <div class="dNav"><button type="button" data-geser="${i - 1}" aria-label="Mobil sebelumnya"${i ? '' : ' disabled'}><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><span>${i + 1} / ${MOBIL.length}</span><button type="button" data-geser="${i + 1}" aria-label="Mobil berikutnya"${i < MOBIL.length - 1 ? '' : ' disabled'}><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div></div>
      <div class="dIsi"><button type="button" class="tutup" aria-label="Tutup"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
        <h2 id="dNama">${aman(m.merek + ' ' + m.nama)}</h2><p class="harga"><b>${rp(m.harga)}</b> per hari</p><p class="dCocok">${aman(m.cocok)}</p>
        <dl>${baris.map(([a, b]) => `<div><dt>${a}</dt><dd>${aman(b)}</dd></div>`).join('')}</dl>
        <div class="dDua"><figure><div class="kabin" role="img" aria-label="Susunan kursi, ${m.baris.join(', ')} dari depan">${m.baris.map((n, r) => `<div>${Array.from({ length: n }, (_, k) => `<i${!r && k === n - 1 ? ' class="setir"' : ''} style="--i:${r * 3 + k}"></i>`).join('')}</div>`).join('')}</div><figcaption>${m.baris.reduce((a, b) => a + b)} kursi termasuk sopir</figcaption></figure>
        <figure><div class="ukur"><div>${gambarMobil(m)}</div><span class="tinggi">${angka(t)}</span><span class="panjang">${angka(p)}</span></div><figcaption>Panjang dan tinggi dalam mm, lebar ${angka(l)}</figcaption></figure></div>
        <div class="dAksi"><a class="utama" target="_blank" rel="noopener" href="${wa(`Halo ${RENTAL.nama}, saya tertarik sewa ${m.merek} ${m.nama}, ${rp(harga)} per hari${m.wajibSopir ? ' dengan sopir' : ''}. Apakah tersedia?`)}">Tanya lewat WhatsApp</a><button type="button" class="garisan" data-atur="${aman(m.id)}">Atur tanggal sewa</button></div>
        <p class="dCatat">${m.wajibSopir ? `Hanya dengan sopir, tambah ${rp(RENTAL.sopirPerHari)} per hari. ` : ''}Spesifikasi bisa berbeda tergantung tahun dan tipe unit.</p></div>`;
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
    const r = dari?.querySelector('img,svg')?.getBoundingClientRect();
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
