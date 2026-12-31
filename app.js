{
  const $ = id => document.getElementById(id);
  const rp = n => 'Rp' + String(n).replace(/\B(?=(\d{3})+$)/g, '.');
  const aman = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const tenang = matchMedia('(prefers-reduced-motion: reduce)');
  const isoLokal = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  const nomor = RENTAL.wa.replace(/\D/g, '').replace(/^0/, '62');
  const wa = pesan => `https://wa.me/${nomor}?text=${encodeURIComponent(pesan)}`;
  const hariLagi = n => { const d = new Date(); d.setDate(d.getDate() + n); return isoLokal(d); };

    const awal = { kursi: '', trans: '', budget: '', mobil: MOBIL[Math.min(1, MOBIL.length - 1)].id, mulai: hariLagi(1), hari: 1, sopir: '' };
  const s = { ...awal };
  // Pilihan customer tetap ada kalau halaman dimuat ulang atau balik dari WhatsApp.
  try { Object.assign(s, JSON.parse(sessionStorage.getItem('sewa2') || '{}')); } catch {}
  if (s.mulai < hariLagi(0)) s.mulai = awal.mulai;
  const simpan = () => { try { sessionStorage.setItem('sewa2', JSON.stringify(s)); } catch {} };

  // Warna merek dari data.js. Tulisan di atasnya gelap atau putih, mana yang lebih terbaca.
  const [r, g, b] = [1, 3, 5].map(i => parseInt(RENTAL.warna.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
  const gelap = .2126 * r + .7152 * g + .0722 * b < .2;
  const gaya = document.documentElement.style;
  gaya.setProperty('--merek', RENTAL.warna);
  gaya.setProperty('--di-merek', gelap ? '#fff' : '#15171a');
  gaya.setProperty('--lawan', gelap ? '#15171a' : '#fff');

  const rel = $('rel');
  let daftar = [];
  const aktif = () => daftar.find(m => m.id === s.mobil);
  const pakaiSopir = m => m.wajibSopir || s.sopir === 'ya';

  const opsi = (id, kunci, isi, ubah) => {
    $(id).innerHTML = isi.map(([v, t]) => `<option value="${aman(v)}">${aman(t)}</option>`).join('');
    $(id).value = s[kunci];
    $(id).addEventListener('change', e => { s[kunci] = e.target.value; ubah(); });
  };
  const gambar = (m, segera) => m.foto ? `<img src="${aman(m.foto)}" alt="${aman(m.merek + ' ' + m.nama)}" draggable="false" loading="${segera ? 'eager' : 'lazy'}" decoding="async">` : gambarMobil(m);

  // ---------- katalog ----------
  function saring() {
    daftar = MOBIL.filter(m => (!s.kursi || m.kursi === +s.kursi) && (!s.trans || m.transmisi.includes(s.trans)) && (!s.budget || m.harga <= +s.budget));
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
    const trans = s.trans || m.transmisi.join(' atau ');
    const total = (m.harga + (sopir ? RENTAL.sopirPerHari : 0)) * s.hari;
    $('nama').textContent = `${m.merek} ${m.nama}`;
    $('harga').textContent = rp(m.harga);
    $('spek').innerHTML = [`${m.kursi} kursi`, trans, m.bbm, `${m.koper} koper`].map(x => `<li>${aman(x)}</li>`).join('');
    $('hitung').textContent = `${i + 1} / ${daftar.length}`;
    $('prev').disabled = i === 0;
    $('next').disabled = i === daftar.length - 1;
    $('mulai').value = s.mulai;
    $('hari').textContent = s.hari + ' hari';
    $('kurang').disabled = s.hari <= 1;
    $('tambah').disabled = s.hari >= 30;
    $('fSopir').options[0].disabled = !!m.wajibSopir;
    $('fSopir').value = sopir ? 'ya' : '';
    $('total').textContent = rp(total);
    const tgl = tambah => { const d = new Date(s.mulai + 'T00:00'); d.setDate(d.getDate() + tambah); return d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); };
    $('kirim').href = wa([`Halo ${RENTAL.nama}, saya mau sewa mobil:`, '', `Mobil: ${m.merek} ${m.nama} (${trans})`, `Mulai: ${tgl(0)}`, `Kembali: ${tgl(s.hari)} (${s.hari} hari)`, `Pengemudi: ${sopir ? 'dengan sopir' : 'lepas kunci'}`, `Estimasi: ${rp(total)}`, '', 'Apakah mobilnya tersedia?'].join('\n'));
    $('kirim').textContent = `Sewa ${m.nama} lewat WhatsApp`;
  }
  const ubahSewa = () => { tampil(); simpan(); };

  // ---------- mulai ----------
  for (const el of document.querySelectorAll('[data-isi]')) el.textContent = RENTAL[el.dataset.isi];
  for (const el of document.querySelectorAll('[data-wa]')) el.href = wa(`Halo ${RENTAL.nama}, saya mau tanya soal sewa mobil.`);
  $('daftarLayanan').innerHTML = LAYANAN.map(l => `<div><dt>${aman(l.judul)}</dt><dd>${aman(l.isi)}</dd></div>`).join('');
  $('daftarTanya').innerHTML = TANYA.map(q => `<details><summary>${aman(q.t)}</summary><p>${aman(q.j)}</p></details>`).join('');
  $('kisi').innerHTML = MOBIL.map(m => `<li><button type="button" data-id="${aman(m.id)}">${gambar(m).replaceAll('g-' + m.id, 'k-' + m.id)}<b>${aman(m.merek + ' ' + m.nama)}</b><span>${m.kursi} kursi</span><span>${aman(m.transmisi.join(' atau '))}</span><span>${rp(m.harga)} per hari</span></button></li>`).join('');
  $('kisi').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    s.mobil = b.dataset.id;
    if (!aktif()) bersihkan(); else saring();
    $('beranda').scrollIntoView();
  });
  $('peta').href = RENTAL.peta || 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(RENTAL.alamat);
  $('ig').hidden = !RENTAL.instagram;
  $('ig').href = 'https://www.instagram.com/' + encodeURIComponent(RENTAL.instagram);
  $('ig').textContent = 'Instagram @' + RENTAL.instagram;
  const menu = document.querySelector('.menu');
  document.addEventListener('click', e => { if (!e.target.closest('.menu summary')) menu.open = false; });
  const kredit = MOBIL.filter(m => m.kredit);
  $('kredit').hidden = !kredit.length;
  $('kredit').querySelector('ul').innerHTML = kredit.map(({ nama, kredit: k }) => `<li>${aman(nama)}: <a href="${aman(k.sumber)}">${aman(k.oleh)}</a>, <a href="${aman(k.urlLisensi)}">${aman(k.lisensi)}</a>, diedit (latar dihapus)</li>`).join('');

  const unik = a => [...new Set(a)];
  opsi('fKursi', 'kursi', [['', 'Kursi'], ...unik(MOBIL.map(m => m.kursi)).sort((a, b) => a - b).map(k => [k, k + ' kursi'])], saring);
  opsi('fTrans', 'trans', [['', 'Transmisi'], ...unik(MOBIL.flatMap(m => m.transmisi)).sort().reverse().map(t => [t, t])], saring);
  opsi('fBudget', 'budget', [['', 'Harga'], ...unik(MOBIL.map(m => m.harga)).sort((a, b) => a - b).slice(0, -1).map(h => [h, 'Sampai ' + rp(h)])], saring);
  opsi('fSopir', 'sopir', [['', 'Lepas kunci'], ['ya', `Dengan sopir (+${rp(RENTAL.sopirPerHari)})`]], ubahSewa);
  $('mulai').min = hariLagi(0);
  $('mulai').addEventListener('change', e => { if (e.target.value >= hariLagi(0)) s.mulai = e.target.value; ubahSewa(); });
  $('kurang').addEventListener('click', () => { s.hari--; ubahSewa(); });
  $('tambah').addEventListener('click', () => { s.hari++; ubahSewa(); });
  for (const f of ['saring', 'sewa']) $(f).addEventListener('submit', e => e.preventDefault());
  function bersihkan() {
    s.kursi = s.trans = s.budget = '';
    for (const id of ['fKursi', 'fTrans', 'fBudget']) $(id).value = '';
    saring();
  }
  $('reset').addEventListener('click', bersihkan);
  saring();
}
