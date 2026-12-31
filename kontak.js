{
  const f = $('surat'), isian = [...f.elements].filter(e => e.id);
  $('kAlamat').textContent = RENTAL.alamat;
  $('kJam').textContent = RENTAL.jam;
  $('kEmail').textContent = RENTAL.email;
  $('kEmail').href = 'mailto:' + RENTAL.email;
  $('kPT').textContent = RENTAL.perusahaan;
  for (const id of ['bukaPeta', 'bukaPeta2']) $(id).href = RENTAL.peta;
  $('petaAlamat').textContent = RENTAL.alamat;

  // Peta Google. Kalau peramban melarang isi dari situs lain, kartu alamat yang tampil.
  const gagal = () => { $('peta').classList.add('gagal'); };
  document.addEventListener('securitypolicyviolation', e => { if (/frame|child|default/.test(e.effectiveDirective)) gagal(); });
  const bingkai = document.createElement('iframe');
  bingkai.title = 'Peta lokasi ' + RENTAL.nama;
  bingkai.referrerPolicy = 'no-referrer-when-downgrade';
  bingkai.src = `https://www.google.com/maps?q=${encodeURIComponent(RENTAL.titik)}&z=16&hl=id&output=embed`;
  $('peta').prepend(bingkai);

  // Isian tetap ada kalau halaman dimuat ulang.
  try { const d = JSON.parse(sessionStorage.getItem('surat') || '{}'); isian.forEach(e => { if (d[e.id]) e.value = d[e.id]; }); } catch {}
  f.addEventListener('input', () => { try { sessionStorage.setItem('surat', JSON.stringify(Object.fromEntries(isian.map(e => [e.id, e.value])))); } catch {} });

  let isi = '';
  f.addEventListener('submit', e => {
    e.preventDefault();
    const v = id => $(id).value.trim();
    isi = [`Nama: ${v('nama')}`, v('instansi') ? `Perusahaan: ${v('instansi')}` : null, `Email: ${v('surel')}`, v('telepon') ? `Telepon: ${v('telepon')}` : null, `Keperluan: ${v('keperluan')}`, '', v('pesan')].filter(x => x !== null).join('\n');
    location.href = `mailto:${RENTAL.email}?subject=${encodeURIComponent(`${v('keperluan')}, ${v('nama')}`)}&body=${encodeURIComponent(isi)}`;
    $('hasil').hidden = false;
    $('hasil').querySelector('b').textContent = RENTAL.email;
    $('hasil').focus();
  });
  $('salin').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(isi); $('salin').textContent = 'Pesan tersalin'; } catch { $('salin').textContent = 'Gagal menyalin, blok pesannya secara manual'; }
  });
}
