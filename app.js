{
  const $ = id => document.getElementById(id);
  const rp = n => 'Rp' + String(n).replace(/\B(?=(\d{3})+$)/g, '.');
  const aman = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const tenang = matchMedia('(prefers-reduced-motion: reduce)');
  const isoLokal = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  const hariLagi = n => { const d = new Date(); d.setDate(d.getDate() + n); return isoLokal(d); };

  const hargaMin = Math.min(...MOBIL.map(m => m.harga)), hargaMax = Math.max(...MOBIL.map(m => m.harga));
  const awal = { kursi: '', trans: '', budget: hargaMax, mobil: MOBIL[Math.min(1, MOBIL.length - 1)].id, mulai: hariLagi(1), hari: 1, sopir: '' };
  const s = { ...awal };
  // Pilihan customer tetap ada kalau halaman dimuat ulang atau balik dari WhatsApp.
  try { Object.assign(s, JSON.parse(sessionStorage.getItem('sewa') || '{}')); } catch {}
  if (s.mulai < hariLagi(0)) s.mulai = awal.mulai;
  const simpan = () => { try { sessionStorage.setItem('sewa', JSON.stringify(s)); } catch {} };

  const rel = $('rel'), panggung = rel.parentElement;
  let daftar = [];
  const aktif = () => daftar.find(m => m.id === s.mobil);
  const pakaiSopir = m => m.wajibSopir || s.sopir === 'ya';

  const opsi = (id, nama, isi, ubah) => {
    $(id).innerHTML = isi.map(([v, t]) => `<label><input type="radio" id="${nama}-${aman(v) || 'semua'}" name="${nama}" value="${aman(v)}"${s[nama] === String(v) ? ' checked' : ''}><span>${aman(t)}</span></label>`).join('');
    $(id).addEventListener('change', e => { s[nama] = e.target.value; ubah(); });
  };

  // ---------- katalog ----------
  function saring() {
    daftar = MOBIL.filter(m => (!s.kursi || m.kursi === +s.kursi) && (!s.trans || m.transmisi.includes(s.trans)) && m.harga <= s.budget);
    if (daftar.length && !aktif()) s.mobil = daftar[0].id;
    $('budget').value = s.budget;
    $('budgetTeks').textContent = rp(s.budget);
    rel.innerHTML = daftar.map(m => `<li data-id="${aman(m.id)}"><h2><small>${aman(m.merek)}</small>${aman(m.nama)}<small class="hp">${rp(m.harga)} per hari</small></h2><div class="mobil">${m.foto ? `<img src="${aman(m.foto)}" alt="" draggable="false">` : gambarMobil(m)}</div></li>`).join('');
    const ada = daftar.length > 0;
    rel.hidden = $('navigasi').hidden = $('detail').hidden = !ada;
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

  // Dipanggil tiap geser: roda berputar, trotoar ikut jalan, mobil tengah membesar.
  function gerak() {
    const x = rel.scrollLeft, li = slide();
    if (!li.length) return;
    let dekat = 0, jarak = Infinity;
    const j = li.map(el => (posisi(el) - x) / el.offsetWidth);
    j.forEach((d, i) => { if (Math.abs(d) < jarak) { jarak = Math.abs(d); dekat = i; } });
    li.forEach((el, i) => el.style.setProperty('--dekat', Math.max(0, 1 - Math.abs(j[i])).toFixed(3)));
    if (!tenang.matches) {
      panggung.style.setProperty('--geser', -x + 'px');
      rel.style.setProperty('--putar', -x * 1.4 + 'deg');
      panggung.querySelector('.bukit').style.transform = `translateX(${-x * .03}px)`;
    }
    if (daftar[dekat].id !== s.mobil) { s.mobil = daftar[dekat].id; tampil(); simpan(); }
  }
  let antre = 0;
  rel.addEventListener('scroll', () => { antre ||= requestAnimationFrame(() => { antre = 0; gerak(); }); }, { passive: true });
  new ResizeObserver(() => { if (daftar.length) ke(daftar.indexOf(aktif()), false); }).observe(rel);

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
    const trans = s.trans || m.transmisi.join('/');
    const perHari = m.harga + (sopir ? RENTAL.sopirPerHari : 0), total = perHari * s.hari;
    $('hitung').textContent = `${m.merek} ${m.nama}, mobil ${i + 1} dari ${daftar.length}`;
    $('prev').disabled = i === 0;
    $('next').disabled = i === daftar.length - 1;
    $('spek').innerHTML = [['Kursi', m.kursi], ['Transmisi', trans], ['Bahan bakar', m.bbm], ['Koper besar', m.koper]].map(([a, b]) => `<div><dt>${a}</dt><dd>${aman(b)}</dd></div>`).join('');
    $('mulai').value = s.mulai;
    $('hari').textContent = s.hari + ' hari';
    $('kurang').disabled = s.hari <= 1;
    $('tambah').disabled = s.hari >= 30;
    const [sendiri, dengan] = $('fSopir').querySelectorAll('input');
    sendiri.disabled = !!m.wajibSopir;
    sendiri.checked = !sopir; dengan.checked = sopir;
    $('ketSopir').textContent = m.wajibSopir ? `${m.nama} hanya disewakan dengan sopir, ${rp(RENTAL.sopirPerHari)} per hari` : `Sopir tambah ${rp(RENTAL.sopirPerHari)} per hari`;
    $('harga').textContent = rp(m.harga);
    $('rinci').textContent = `${s.hari} hari${sopir ? ', termasuk sopir' : ''}`;
    $('total').textContent = rp(total);
    const tgl = new Date(s.mulai + 'T00:00').toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const pesan = [`Halo ${RENTAL.nama}, saya mau sewa mobil:`, '', `Mobil: ${m.merek} ${m.nama} (${trans})`, `Mulai: ${tgl}`, `Lama: ${s.hari} hari`, `Pengemudi: ${sopir ? 'dengan sopir' : 'lepas kunci'}`, `Estimasi: ${rp(total)}`, '', 'Apakah mobilnya tersedia?'].join('\n');
    $('kirim').href = `https://wa.me/${RENTAL.wa}?text=${encodeURIComponent(pesan)}`;
    $('kirim').textContent = `Sewa ${m.nama} lewat WhatsApp`;
  }
  const ubahSewa = () => { tampil(); simpan(); };

  // ---------- mulai ----------
  document.title = $('namaRental').textContent = RENTAL.nama;
  $('kota').textContent = 'Rental mobil ' + RENTAL.kota;
  $('catatan').textContent = RENTAL.catatan;
  const unik = a => [...new Set(a)];
  opsi('fKursi', 'kursi', [['', 'Semua'], ...unik(MOBIL.map(m => m.kursi)).sort((a, b) => a - b).map(k => [k, k])], saring);
  opsi('fTrans', 'trans', [['', 'Semua'], ...unik(MOBIL.flatMap(m => m.transmisi)).sort().reverse().map(t => [t, t])], saring);
  opsi('fSopir', 'sopir', [['', 'Lepas kunci'], ['ya', 'Dengan sopir']], ubahSewa);
  $('budget').min = hargaMin; $('budget').max = hargaMax;
  $('budget').addEventListener('input', e => { s.budget = +e.target.value; saring(); });
  $('mulai').min = hariLagi(0);
  $('mulai').addEventListener('change', e => { if (e.target.value >= hariLagi(0)) s.mulai = e.target.value; ubahSewa(); });
  $('kurang').addEventListener('click', () => { s.hari--; ubahSewa(); });
  $('tambah').addEventListener('click', () => { s.hari++; ubahSewa(); });
  for (const f of ['saring', 'sewa']) $(f).addEventListener('submit', e => e.preventDefault());
  $('reset').addEventListener('click', () => {
    Object.assign(s, { kursi: '', trans: '', budget: hargaMax });
    $('kursi-semua').checked = $('trans-semua').checked = true;
    saring();
  });
  saring();
}
