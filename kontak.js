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
  bingkai.title = T('Peta lokasi {nama}', RENTAL);
  bingkai.referrerPolicy = 'no-referrer-when-downgrade';
  bingkai.src = `https://www.google.com/maps?q=${encodeURIComponent(RENTAL.titik)}&z=16&hl=${inggris ? 'en' : 'id'}&output=embed`;
  $('peta').prepend(bingkai);

  // Isian tetap ada kalau halaman dimuat ulang.
  try { const d = JSON.parse(sessionStorage.getItem('surat2') || '{}'); isian.forEach(e => { if (d[e.id]) e[e.options ? 'selectedIndex' : 'value'] = d[e.id]; }); } catch {}
  f.addEventListener('input', () => { try { sessionStorage.setItem('surat2', JSON.stringify(Object.fromEntries(isian.map(e => [e.id, e.options ? e.selectedIndex : e.value])))); } catch {} });

  let isi = '';
  f.addEventListener('submit', e => {
    e.preventDefault();
    const v = id => $(id).value.trim();
    if (SERVER) return kirim(v);
    isi = [`${T('Nama')}: ${v('nama')}`, v('instansi') ? `${T('Perusahaan')}: ${v('instansi')}` : null, `Email: ${v('surel')}`, v('telepon') ? `${T('Telepon')}: ${v('telepon')}` : null, `${T('Keperluan')}: ${v('keperluan')}`, '', v('pesan')].filter(x => x !== null).join('\n');
    location.href = `mailto:${RENTAL.email}?subject=${encodeURIComponent(`${v('keperluan')}, ${v('nama')}`)}&body=${encodeURIComponent(isi)}`;
    $('hasil').hidden = false;
    $('hasil').querySelector('b').textContent = RENTAL.email;
    $('hasil').focus();
  });
  // Dengan server, pesannya langsung masuk ke panel. Tanpa server, aplikasi email pengunjung yang dibuka.
  const tombol = f.querySelector('button.utama');
  if (SERVER) { tombol.textContent = T('Kirim pesan'); document.querySelector('.judul p').textContent = T('Untuk penawaran resmi, kerja sama, dan kebutuhan perusahaan, isi formulir di bawah ini.'); }
  async function kirim(v) {
    if (tombol.disabled) return;
    tombol.disabled = true; $('gSurat').hidden = true;
    let h; try { h = await (await fetch('api/pesan', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nama: v('nama'), instansi: v('instansi'), email: v('surel'), telp: v('telepon'), perlu: v('keperluan'), pesan: v('pesan') }) })).json(); } catch { h = { salah: 'Pesannya gagal terkirim. Cek internet, lalu coba lagi.' }; }
    tombol.disabled = false;
    if (h.salah) { $('gSurat').textContent = T(h.salah); $('gSurat').hidden = false; return; }
    f.reset(); try { sessionStorage.removeItem('surat2'); } catch {}
    $('hasil').innerHTML = `<p>${T('Pesan terkirim. Kami membalas lewat email kamu.')}</p>`; $('hasil').hidden = false; $('hasil').focus();
  }
  $('salin').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(isi); $('salin').textContent = T('Pesan tersalin'); } catch { $('salin').textContent = T('Gagal menyalin, blok pesannya secara manual'); }
  });
}
