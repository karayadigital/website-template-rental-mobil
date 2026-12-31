{
  const foto = id => gambar(MOBIL.find(m => m.id === id), true);
  // Satu adegan per layanan. Id yang tidak dikenal memakai adegan polos.
  const ADEGAN = {
    'lepas-kunci': '<svg class="kunciBesar" viewBox="0 0 120 260"><circle cx="60" cy="16" r="12"/><path class="isi" d="M60 40a42 42 0 0116 81v107l-14 16-16-12v-14l10-8-10-8v-14l8-6-8-6v-55A42 42 0 0160 40zm0 16a13 13 0 100 26 13 13 0 000-26z" fill-rule="evenodd"/></svg>',
    'dengan-sopir': '<svg class="rute" viewBox="0 0 600 300" preserveAspectRatio="none"><path class="bayang" d="M20 250C120 250 110 120 220 120S330 40 440 60S540 40 580 30"/><path class="jejak" pathLength="1" d="M20 250C120 250 110 120 220 120S330 40 440 60S540 40 580 30"/></svg><span class="balon a">Jemput jam 07.00 ya</span><span class="balon b">Siap, saya sudah di depan</span>',
    bandara: '<svg class="pesawat" viewBox="0 0 24 24"><path d="M21 16v-2l-8-5V3.500a1.500 1.500 0 00-3 0V9l-8 5v2l8-2.500V19l-2 1.500V22l3.500-1 3.500 1v-1.500L13 19v-5.500z"/></svg><div class="landasan"></div><div class="papan"><span>Penerbangan</span><b>Mendarat</b><span>Mobil</span><b>Menunggu</b></div>',
    bulanan: `<div class="kalender">${Array.from({ length: 30 }, (_, i) => `<i style="--i:${i}">${i + 1}</i>`).join('')}</div>`,
    rombongan: `<div class="orang">${Array.from({ length: 15 }, (_, i) => `<svg style="--i:${i}" viewBox="0 0 24 40"><circle cx="12" cy="9" r="7"/><path d="M2 40V27a10 10 0 0120 0v13z"/></svg>`).join('')}</div>`,
  };
  $('slide').innerHTML = LAYANAN.map((l, i) => `<li class="s-${aman(l.id)}" aria-label="${aman(l.judul)}, ${i + 1} dari ${LAYANAN.length}"><div class="teks"><h2>${aman(l.judul)}</h2><p>${aman(l.isi)}</p><a class="utama" href="#${aman(l.id)}">Baca penjelasannya</a></div><div class="adegan" aria-hidden="true">${ADEGAN[l.id] || ''}<div class="mobilnya">${foto(l.mobil)}</div></div></li>`).join('');
  $('titik').innerHTML = LAYANAN.map((l, i) => `<button type="button" data-i="${i}"><span>${aman(l.judul)}</span><i></i></button>`).join('');
  $('rincian').innerHTML = LAYANAN.map(l => {
    const m = MOBIL.find(x => x.id === l.mobil), daftar = d => `<ul>${d.map(x => `<li>${aman(x)}</li>`).join('')}</ul>`;
    return `<article id="${aman(l.id)}"><div class="fotoLayanan">${foto(l.mobil)}</div><div><h2>${aman(l.judul)}</h2><p class="lead">${aman(l.jelas)}</p><div class="dua2"><div><h3>Yang kamu dapat</h3>${daftar(l.dapat)}</div><div><h3>Yang perlu disiapkan</h3>${daftar(l.siapkan)}</div></div><p class="aksi"><a class="utama" target="_blank" rel="noopener" href="${wa(`Halo ${RENTAL.nama}, saya mau tanya layanan ${l.judul}.`)}">Tanya layanan ini</a><button type="button" class="garisan kartuKecil" data-mobil="${aman(m.id)}">Lihat ${aman(m.merek + ' ' + m.nama)}</button></p></div></article>`;
  }).join('');
  $('rincian').addEventListener('click', e => { const b = e.target.closest('.kartuKecil'); if (b) bukaDetail(b.dataset.mobil, b.closest('article').querySelector('.fotoLayanan')); });

  const rel = $('slide'), li = [...rel.children], tombol = [...$('titik').children];
  let kini = -1, otomatis = !tenang.matches;
  const aktifkan = i => {
    if (i === kini) return;
    kini = i;
    li.forEach((x, k) => { x.classList.toggle('aktif', k === i); x.inert = k !== i; });
    tombol.forEach((x, k) => { x.toggleAttribute('aria-current', k === i); });
  };
  const ke = i => rel.scrollTo({ left: li[(i + li.length) % li.length].offsetLeft, behavior: tenang.matches ? 'instant' : 'smooth' });
  const berhenti = () => { otomatis = false; $('titik').classList.remove('putar'); $('jeda').textContent = 'Putar otomatis'; };
  const mulai = () => { otomatis = true; $('titik').classList.add('putar'); $('jeda').textContent = 'Jeda'; };
  rel.addEventListener('scroll', () => aktifkan(Math.round(rel.scrollLeft / rel.clientWidth)), { passive: true });
  new ResizeObserver(() => { if (kini >= 0) rel.scrollTo({ left: li[kini].offsetLeft, behavior: 'instant' }); }).observe(rel);
  // Garis pada tombol yang terisi penuh menandakan waktunya pindah.
  $('titik').addEventListener('animationend', () => { if (otomatis) ke(kini + 1); });
  $('titik').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { berhenti(); ke(+b.dataset.i); } });
  rel.addEventListener('pointerdown', berhenti);
  rel.addEventListener('keydown', e => { const a = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (a) { e.preventDefault(); berhenti(); ke(kini + a); } });
  $('jeda').addEventListener('click', () => otomatis ? berhenti() : mulai());
  aktifkan(0);
  otomatis ? mulai() : berhenti();
  // Rincian dibuat oleh script, jadi alamat seperti layanan.html#bandara digulir di sini.
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
