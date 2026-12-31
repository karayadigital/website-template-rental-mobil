{
  // Lebih dari satu jenis: saring per jenis. Satu jenis saja: saring per jumlah kursi.
  const banyak = jenisAda.length > 1, unik = [...new Set(MOBIL.map(m => m.kursi))].sort((a, b) => a - b);
  const pilihan = [['', T('Semua')], ...(banyak ? jenisAda.map(k => [k, namaJenis(k)]) : unik.map(k => [k, J(k, 'kursi')]))];
  $('fArmada').ariaLabel = T(banyak ? 'Jenis kendaraan' : 'Jumlah kursi');
  $('fArmada').hidden = pilihan.length < 3;
  $('fArmada').innerHTML = pilihan.map(([v, t], i) => `<label><input type="radio" name="saring" id="saring-${v || 'semua'}" value="${v}"${i ? '' : ' checked'}><span>${t}</span></label>`).join('');
  const tampil = () => {
    const k = document.querySelector('[name=saring]:checked').value, u = $('urut').value;
    const d = MOBIL.filter(m => !k || (banyak ? jenisnya(m) === k : m.kursi === +k)).sort((a, b) => u === 'murah' ? a.harga - b.harga : u === 'mahal' ? b.harga - a.harga : b.kursi - a.kursi);
    $('kisi').innerHTML = d.map(kartuMobil).join('');
    $('jumlah').textContent = J(d.length, 'mobil');
  };
  $('fArmada').addEventListener('change', tampil);
  $('urut').addEventListener('change', tampil);
  tampil();
}
