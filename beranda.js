{
  const isoLokal = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  const hariLagi = n => { const d = new Date(); d.setDate(d.getDate() + n); return isoLokal(d); };

  const awal = { kursi: '', trans: '', budget: '', mobil: MOBIL[Math.min(1, MOBIL.length - 1)].id, mulai: hariLagi(1), hari: 1, sopir: '' };
  const s = { ...awal };
  // Pilihan customer tetap ada kalau halaman dimuat ulang atau balik dari WhatsApp.
  try { Object.assign(s, JSON.parse(sessionStorage.getItem('sewa2') || '{}')); } catch {}
  if (s.mulai < hariLagi(0)) s.mulai = awal.mulai;
  const simpan = () => { try { sessionStorage.setItem('sewa2', JSON.stringify(s)); } catch {} };

  const rel = $('rel');
  let daftar = [];
  const aktif = () => daftar.find(m => m.id === s.mobil);
  const pakaiSopir = m => m.wajibSopir || s.sopir === 'ya';

  const opsi = (id, kunci, isi, ubah) => {
    $(id).innerHTML = isi.map(([v, t]) => `<option value="${aman(v)}">${aman(t)}</option>`).join('');
    $(id).value = s[kunci];
    $(id).addEventListener('change', e => { s[kunci] = e.target.value; ubah(); });
  };
  // ---------- katalog ----------
  const cocok = m => (!s.kursi || m.kursi === +s.kursi) && (!s.trans || m.transmisi.includes(s.trans)) && (!s.budget || m.harga <= +s.budget);
  function saring() {
    daftar = MOBIL.filter(cocok);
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
  $('kota').textContent = $('asal').textContent = RENTAL.kota;
  $('kisi').innerHTML = PILIHAN.map(id => kartuMobil(MOBIL.find(m => m.id === id))).join('');
  $('semua').textContent = `Lihat semua ${MOBIL.length} armada`;
  $('daftarTanya').innerHTML = TANYA.map(q => `<details><summary>${aman(q.t)}</summary><p>${aman(q.j)}</p></details>`).join('');

  // Dipanggil dari detail mobil: pilih mobilnya di hero lalu naik ke atas.
  window.pilihMobil = id => {
    s.mobil = id;
    if (!MOBIL.filter(cocok).some(m => m.id === id)) bersihkan(); else saring();
    $('beranda').scrollIntoView();
  };

  // ---------- logo pelanggan ----------
  const logo = p => `<li>${p.logo ? `<img src="${aman(p.logo)}" alt="${aman(p.nama)}">` : `<svg viewBox="0 0 32 32" aria-hidden="true"><path fill-rule="evenodd" d="${aman(p.bentuk)}"/></svg>${aman(p.nama)}`}</li>`;
  const deret = d => { const isi = d.map(logo).join(''); return `<div class="deret"><ul>${isi}</ul><ul aria-hidden="true">${isi}</ul></div>`; };
  const tengah = Math.ceil(PELANGGAN.length / 2);
  $('logo').innerHTML = deret(PELANGGAN.slice(0, tengah)) + deret(PELANGGAN.slice(tengah));

  // ---------- tujuan perjalanan ----------
  const SIL = {
    bandara: 'M0,200V150H90V120H150V150H240L300,96H520L560,150H640V60H652V40H690V60H702V150H820V128H940V150H1200V200Z',
    puncak: 'M0,200V150L120,70L190,120L330,10L440,110L520,66L660,150L780,84L900,140L1010,40L1120,120L1200,150V200Z',
    anyer: 'M0,200V160H200q20,-70 60,-90q-30,-6 -52,14q14,-34 56,-24q-4,-24 -34,-26q34,-10 46,20q20,-24 46,-10q-26,2 -36,20q32,0 38,28q-22,-18 -44,-14q-22,30 -22,82H700q14,-50 44,-66q-24,-4 -40,12q10,-28 44,-20q-2,-18 -26,-20q26,-8 36,14q16,-18 36,-8q-20,2 -28,16q26,0 30,22q-18,-14 -36,-10q-16,22 -16,60H1200V200Z',
    bandung: 'M0,200V140Q160,40 300,130H380V96H420V70H440V40H448V12H452V40H460V70H480V96H520V130H620Q800,30 960,120Q1080,70 1200,140V200Z',
    yogya: 'M0,200V160H120V140H150V110H165V80H175V50H183V30H189V50H197V80H207V110H222V140H252V160H420V146H440V120H452V92H460V66H466V92H474V120H486V146H506V160H700L880,30L910,30L1080,160H1200V200Z',
  };
  const pilih = $('tujuan');
  pilih.innerHTML = TUJUAN.map((x, i) => `<label><input type="radio" name="tujuan" id="tujuan-${aman(x.id)}" value="${i}"${i ? '' : ' checked'}><span>${aman(x.nama)}</span></label>`).join('');
  let hitungan = 0;
  function jalanKe(i) {
    const x = TUJUAN[i], m = MOBIL.find(m => m.id === x.mobil), d = SIL[x.id] || SIL.puncak;
    const latar = $('latar'), lama = [...latar.children], baru = document.createElement('div');
    baru.className = 'siluet ' + x.id;
    baru.innerHTML = `<svg viewBox="0 0 2400 200" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/><path d="${d}" transform="translate(1200 0)"/></svg>`;
    latar.append(baru);
    lama.forEach(el => { el.classList.add('pergi'); setTimeout(() => el.remove(), 700); });
    $('pelaju').innerHTML = gambarMobil(m);
    $('jamJalan').textContent = x.jam;
    $('saran').textContent = `${m.merek} ${m.nama}`;
    $('alasan').textContent = x.isi;
    $('lihatSaran').onclick = () => bukaDetail(m.id);
    const dari = +$('km').textContent || 0, mulai = performance.now(), no = ++hitungan;
    const langkah = now => {
      const p = tenang.matches ? 1 : Math.min(1, (now - mulai) / 700);
      $('km').textContent = Math.round(dari + (x.km - dari) * (1 - (1 - p) ** 3));
      if (p < 1 && no === hitungan) requestAnimationFrame(langkah);
    };
    if (tenang.matches) $('km').textContent = x.km; else requestAnimationFrame(langkah);
  }
  pilih.addEventListener('change', e => jalanKe(+e.target.value));
  jalanKe(0);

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
