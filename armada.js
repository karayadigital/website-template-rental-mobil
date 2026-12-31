{
  const unik = [...new Set(MOBIL.map(m => m.kursi))].sort((a, b) => a - b);
  $('fArmada').innerHTML = [['', T('Semua')], ...unik.map(k => [k, J(k, 'kursi')])].map(([v, t], i) => `<label><input type="radio" name="kursi" id="kursi-${v || 'semua'}" value="${v}"${i ? '' : ' checked'}><span>${t}</span></label>`).join('');
  const tampil = () => {
    const k = document.querySelector('[name=kursi]:checked').value, u = $('urut').value;
    const d = MOBIL.filter(m => !k || m.kursi === +k).sort((a, b) => u === 'murah' ? a.harga - b.harga : u === 'mahal' ? b.harga - a.harga : b.kursi - a.kursi);
    $('kisi').innerHTML = d.map(kartuMobil).join('');
    $('jumlah').textContent = J(d.length, 'mobil');
  };
  $('fArmada').addEventListener('change', tampil);
  $('urut').addEventListener('change', tampil);
  tampil();
}
