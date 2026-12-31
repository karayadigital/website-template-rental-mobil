{
  const foto = id => gambar(MOBIL.find(m => m.id === id), true);
  $('slide').innerHTML = LAYANAN.map((l, i) => `<li aria-label="${aman(l.judul)}, ${T('{n} dari {total}', { n: i + 1, total: LAYANAN.length })}"><div class="teks"><h2>${aman(l.judul)}</h2><p>${aman(l.isi)}</p><a class="utama" href="#${aman(l.id)}">${T('Baca penjelasannya')}</a></div><div class="mobilnya">${hias(l.id)}${foto(l.mobil)}</div></li>`).join('');
  $('titik').innerHTML = LAYANAN.map((l, i) => `<button type="button" data-i="${i}"><span>${aman(l.judul)}</span><i></i></button>`).join('');
  $('rincian').innerHTML = LAYANAN.map(l => {
    const m = MOBIL.find(x => x.id === l.mobil), daftar = d => `<ul>${d.map(x => `<li>${aman(x)}</li>`).join('')}</ul>`;
    return `<article id="${aman(l.id)}"><div class="fotoLayanan">${hias(l.id)}${foto(l.mobil)}</div><div><h2>${aman(l.judul)}</h2><p class="lead">${aman(l.jelas)}</p><div class="dua2"><div><h3>${T('Yang kamu dapat')}</h3>${daftar(l.dapat)}</div><div><h3>${T('Yang perlu disiapkan')}</h3>${daftar(l.siapkan)}</div></div><p class="aksi"><a class="utama" target="_blank" rel="noopener" href="${wa(T('Halo {nama}, saya mau tanya layanan {n}.', { nama: RENTAL.nama, n: l.judul }))}">${T('Tanya layanan ini')}</a><button type="button" class="garisan kartuKecil" data-mobil="${aman(m.id)}">${T('Lihat {n}', { n: aman(m.merek + ' ' + m.nama) })}</button></p></div></article>`;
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
  const berhenti = () => { otomatis = false; $('titik').classList.remove('putar'); $('jeda').textContent = T('Putar otomatis'); };
  const mulai = () => { otomatis = true; $('titik').classList.add('putar'); $('jeda').textContent = T('Jeda'); };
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
