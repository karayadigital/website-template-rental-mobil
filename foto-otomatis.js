// Edit foto otomatis di peramban, tanpa mengirim foto ke layanan lain.
// Satu foto kendaraan biasa menjadi dua: tanpa latar untuk hero, dan berlatar seragam untuk katalog.
const FotoOtomatis = (() => {
  const kanvas = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.round(w), height: Math.round(h) });
  const lukis = c => c.getContext('2d', { willReadFrequently: true });
  const jepit = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const jadiUrl = (c, tipe = 'image/webp', mutu = .82) => { const u = c.toDataURL(tipe, mutu); return u.startsWith('data:' + tipe) ? u : c.toDataURL('image/png'); };

  async function buka(file) {
    const url = URL.createObjectURL(file);
    try { const i = new Image(); i.src = url; await i.decode(); return i; }
    catch { throw new Error('Foto ini tidak bisa dibuka. Pakai file JPG, PNG, atau WebP.'); }
    finally { setTimeout(() => URL.revokeObjectURL(url), 1000); }
  }

  let mesin;
  const nyalakan = () => mesin ||= (async () => {
    const dasar = new URL('mesin/', location.href).href;
    if (!self.ort) await new Promise((ok, gagal) => document.head.append(Object.assign(document.createElement('script'), { src: dasar + 'ort.wasm.min.js', onload: ok, onerror: gagal })));
    ort.env.wasm.wasmPaths = dasar; ort.env.wasm.numThreads = 1;
    return ort.InferenceSession.create(new Uint8Array(await (await fetch(dasar + 'mobil.onnx')).arrayBuffer()), { executionProviders: ['wasm'] });
  })().catch(e => { mesin = null; throw new Error('Alat hapus latar gagal dimuat. Cek internet, lalu coba lagi.', { cause: e }); });

  // Buram tiga kali kotak, hasilnya mendekati Gaussian.
  function buram(a, w, h, r) {
    r = Math.max(1, Math.round(r)); let s = a, t = new Float32Array(a.length); const n = 2 * r + 1;
    for (let k = 0; k < 3; k++) {
      for (let y = 0; y < h; y++) { let j = 0, o = y * w; for (let x = -r; x <= r; x++) j += s[o + jepit(x, 0, w - 1)]; for (let x = 0; x < w; x++) { t[o + x] = j / n; j += s[o + Math.min(w - 1, x + r + 1)] - s[o + Math.max(0, x - r)]; } }
      const u = new Float32Array(a.length);
      for (let x = 0; x < w; x++) { let j = 0; for (let y = -r; y <= r; y++) j += t[jepit(y, 0, h - 1) * w + x]; for (let y = 0; y < h; y++) { u[y * w + x] = j / n; j += t[Math.min(h - 1, y + r + 1) * w + x] - t[Math.max(0, y - r) * w + x]; } }
      s = u;
    }
    return s;
  }
  // Jarak tiap titik di dalam bentuk ke tepinya.
  function jarak(b, w, h) {
    const d = new Float32Array(b.length), D = Math.SQRT2, I = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : d[y * w + x];
    for (let i = 0; i < b.length; i++) d[i] = b[i] ? 1e6 : 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (d[i]) d[i] = Math.min(d[i], I(x - 1, y) + 1, I(x, y - 1) + 1, I(x - 1, y - 1) + D, I(x + 1, y - 1) + D); }
    for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) { const i = y * w + x; if (d[i]) d[i] = Math.min(d[i], I(x + 1, y) + 1, I(x, y + 1) + 1, I(x + 1, y + 1) + D, I(x - 1, y + 1) + D); }
    return d;
  }
  // Beri nomor tiap gumpalan titik bernilai v. Mengembalikan gumpalan terbesar, atau yang menyentuh tepi gambar.
  function gumpalan(b, w, h, v, tepi) {
    const label = new Int32Array(b.length), antre = new Int32Array(b.length); let n = 0, juara = 0, besar = 0;
    const out = new Uint8Array(b.length);
    for (let s = 0; s < b.length; s++) {
      const x0 = s % w, y0 = (s / w) | 0;
      if (b[s] !== v || label[s] || (tepi && x0 && y0 && x0 < w - 1 && y0 < h - 1)) continue;
      n++; let a = 0, z = 0; antre[z++] = s; label[s] = n;
      while (a < z) { const i = antre[a++], x = i % w; for (const j of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) if (j >= 0 && j < b.length && b[j] === v && !label[j]) { label[j] = n; antre[z++] = j; } }
      if (z > besar) { besar = z; juara = n; }
    }
    for (let i = 0; i < b.length; i++) out[i] = tepi ? +(label[i] > 0) : +(label[i] === juara && juara > 0);
    return out;
  }
  const kotak = (b, w, h) => { let x0 = w, x1 = 0, y0 = h, y1 = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (b[y * w + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 }; };

  // Langkah berat, cukup sekali per foto.
  async function siapkan(file, kabar = () => {}) {
    const img = await buka(file);
    if (Math.max(img.naturalWidth, img.naturalHeight) < 700) throw new Error('Fotonya terlalu kecil. Pakai foto dengan lebar minimal 700 piksel.');
    const k = Math.min(1, 1500 / Math.max(img.naturalWidth, img.naturalHeight)), src = kanvas(img.naturalWidth * k, img.naturalHeight * k), w = src.width, h = src.height;
    lukis(src).drawImage(img, 0, 0, w, h);
    kabar('Menyiapkan alat foto. Yang pertama agak lama.');
    const s = await nyalakan();
    kabar('Mencari kendaraan di foto.'); await new Promise(r => setTimeout(r, 30));
    const N = 320, kecil = kanvas(N, N); lukis(kecil).imageSmoothingQuality = 'high'; lukis(kecil).drawImage(src, 0, 0, N, N);
    const p = lukis(kecil).getImageData(0, 0, N, N).data, x = new Float32Array(3 * N * N), rata = [.485, .456, .406], sb = [.229, .224, .225];
    for (let i = 0; i < N * N; i++) for (let c = 0; c < 3; c++) x[c * N * N + i] = (p[i * 4 + c] / 255 - rata[c]) / sb[c];
    const m = (await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', x, [1, 3, N, N]) }))[s.outputNames[0]].data;
    let lo = 1, hi = 0; for (let i = 0; i < N * N; i++) { lo = Math.min(lo, m[i]); hi = Math.max(hi, m[i]); }
    const b = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let X = 0; X < w; X++) {
      const u = jepit((X + .5) * N / w - .5, 0, N - 1.001), v = jepit((y + .5) * N / h - .5, 0, N - 1.001), i = u | 0, j = v | 0, a = u - i, c = v - j, o = j * N + i;
      b[y * w + X] = +(((m[o] * (1 - a) + m[o + 1] * a) * (1 - c) + (m[o + N] * (1 - a) + m[o + N + 1] * a) * c - lo) / (hi - lo) > .5);
    }
    let f = gumpalan(b, w, h, 1); const awal = kotak(f, w, h);
    if (hi < .5 || awal.w * awal.h < w * h * .06) throw new Error('Kendaraannya tidak ketemu. Pakai foto yang memperlihatkan satu kendaraan utuh dan terang.');
    const u = awal.w / 1000;
    // Buang tonjolan tipis sisa latar, lalu tutup lubang di dalam badan kendaraan.
    const d1 = jarak(f, w, h), inti = new Uint8Array(w * h).fill(1); for (let i = 0; i < f.length; i++) if (d1[i] > 6 * u) inti[i] = 0;
    const d2 = jarak(inti, w, h); for (let i = 0; i < f.length; i++) f[i] = +(d2[i] <= 6 * u);
    f = gumpalan(f, w, h, 1); const luar = gumpalan(f, w, h, 0, true); for (let i = 0; i < f.length; i++) f[i] = 1 - luar[i];
    const halus = buram(Float32Array.from(f), w, h, 2 * u); for (let i = 0; i < f.length; i++) f[i] = +(halus[i] > .5);
    return { src, w, h, bentuk: f, tepi: jarak(f, w, h), kotak: kotak(f, w, h) };
  }

  // plat: daftar kotak {x,y,w,h} dalam ukuran foto kerja, dibuat tidak terbaca.
  function tutupPlat(src, plat) {
    const c = kanvas(src.width, src.height), g = lukis(c); g.drawImage(src, 0, 0);
    g.fillStyle = '#d6d9dc'; for (const p of plat) { g.beginPath(); g.roundRect(p.x, p.y, p.w, p.h, Math.min(p.w, p.h) * .12); g.fill(); }
    return c;
  }

  function hero(k, src) {
    const { w, h, tepi: d, bentuk: b, kotak: q } = k, u = q.w / 1000, data = lukis(src).getImageData(0, 0, w, h), P = data.data;
    // Warna tepi diambil dari dalam badan kendaraan supaya sisa latar tidak ikut.
    const inti = new Float32Array(w * h); for (let i = 0; i < inti.length; i++) inti[i] = +(d[i] > 7 * u);
    const bobot = buram(inti, w, h, 4 * u), dalam = [0, 1, 2].map(c => { const a = new Float32Array(w * h); for (let i = 0; i < a.length; i++) a[i] = inti[i] * P[i * 4 + c]; return buram(a, w, h, 4 * u); });
    const pad = Math.ceil(60 * u), W = q.w + 2 * pad, H = q.h + 2 * pad, out = new ImageData(W, H), O = out.data;
    const bawah = new Float32Array(W * H), geser = Math.round(8 * u);
    for (let y = Math.round(q.h * .7); y < q.h; y++) for (let x = 0; x < q.w; x++) if (b[(y + q.y) * w + x + q.x]) bawah[Math.min(H - 1, y + pad + geser) * W + x + pad] = 1;
    const bayang = buram(bawah, W, H, 14 * u);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const sx = x - pad + q.x, sy = y - pad + q.y, o = (y * W + x) * 4, s = bayang[y * W + x] * .6; let a = 0, R = 0, G = 0, B = 0;
      if (sx >= 0 && sy >= 0 && sx < w && sy < h && b[sy * w + sx]) {
        const i = sy * w + sx, t = jepit((d[i] - 1.5 * u) / (u * (5 + 9 * jepit((sy - q.y - .72 * q.h) / (.28 * q.h))))); a = t * t * (3 - 2 * t);
        const c = bobot[i] > .02 ? jepit((7 * u - d[i]) / (5 * u)) : 0, gelap = 1 - .35 * (1 - jepit(d[i] / (16 * u))) ** 1.5;
        [R, G, B] = dalam.map((v, n) => (P[i * 4 + n] * (1 - c) + (c && v[i] / bobot[i]) * c) * gelap);
      }
      const A = a + s * (1 - a), f = A ? a / A : 0;
      O[o] = R * f + 14 * (1 - f); O[o + 1] = G * f + 20 * (1 - f); O[o + 2] = B * f + 26 * (1 - f); O[o + 3] = A * 255;
    }
    const c = kanvas(W, H); lukis(c).putImageData(out, 0, 0);
    const z = Math.min(1, 1100 / W), r = kanvas(W * z, H * z); lukis(r).imageSmoothingQuality = 'high'; lukis(r).drawImage(c, 0, 0, r.width, r.height);
    return jadiUrl(r);
  }

  // Semua foto katalog: mobil sama besar, latar diburamkan, terang disamakan.
  function katalog(k, src) {
    const { w, h, tepi: d, kotak: q } = k, W = 960, H = 640, u = q.w / 1000;
    let z = Math.min(W * .86 / q.w, H * .74 / q.h);
    const pas = Math.max(W / w, H / h); if (z < pas) z = Math.min(pas, W * .96 / q.w, H * .9 / q.h);
    const sisi = (ukur, asli, mau) => { const p = asli * z; return p >= ukur ? jepit(mau, ukur - p, 0) : (ukur - p) / 2; };
    const X = sisi(W, w, W / 2 - (q.x + q.w / 2) * z), Y = sisi(H, h, H * .85 - (q.y + q.h) * z);
    const c = kanvas(W, H), g = lukis(c); g.imageSmoothingQuality = 'high';
    if (w * z < W || h * z < H) { g.drawImage(src, (W - w * pas) / 2, (H - h * pas) / 2, w * pas, h * pas); }
    const lapis = kanvas(W, H); lukis(lapis).imageSmoothingQuality = 'high'; lukis(lapis).drawImage(src, X, Y, w * z, h * z);
    const tajam = lukis(lapis).getImageData(0, 0, W, H).data; g.drawImage(lapis, 0, 0);
    const hasil = g.getImageData(0, 0, W, H), P = hasil.data, latar = [0, 1, 2].map(n => { const a = new Float32Array(W * H); for (let i = 0; i < a.length; i++) a[i] = P[i * 4 + n]; return buram(a, W, H, 5); });
    let jml = 0, n = 0; const kendaraan = new Float32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const sx = ((x - X) / z) | 0, sy = ((y - Y) / z) | 0, i = y * W + x; if (sx < 0 || sy < 0 || sx >= w || sy >= h) continue; kendaraan[i] = jepit(d[sy * w + sx] / (4 * u)); if (kendaraan[i] > .9) { jml += tajam[i * 4] * .3 + tajam[i * 4 + 1] * .59 + tajam[i * 4 + 2] * .11; n++; } }
    const terang = jepit(118 / (jml / Math.max(1, n)), .92, 1.18);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, a = kendaraan[i], L = latar[0][i] * .3 + latar[1][i] * .59 + latar[2][i] * .11, redup = .9 - .22 * jepit((y / H - .8) / .2) - .1 * jepit((.15 - y / H) / .15);
      for (let n = 0; n < 3; n++) { const v = (latar[n][i] * .62 + L * .38 * [.96, 1, 1.06][n]) * redup; P[i * 4 + n] = tajam[i * 4 + n] * terang * a + v * (1 - a); }
    }
    g.putImageData(hasil, 0, 0);
    return jadiUrl(c, 'image/webp', .8);
  }

  function hasil(k, plat = []) { const src = tutupPlat(k.src, plat); return { foto: hero(k, src), fotoKatalog: katalog(k, src) }; }

  // Logo pelanggan: latar polos dibuang, dipotong pas, satu warna, dan luas tampilannya disamakan.
  async function logo(file, warna = '#5d6875') {
    const img = await buka(file), nw = img.naturalWidth || 600, nh = img.naturalHeight || 300, k = 700 / Math.max(nw, nh), c = kanvas(nw * k, nh * k), g = lukis(c), w = c.width, h = c.height;
    g.drawImage(img, 0, 0, w, h);
    const D = g.getImageData(0, 0, w, h), P = D.data, sudut = [0, w - 1, (h - 1) * w, h * w - 1].map(i => [...P.slice(i * 4, i * 4 + 4)]);
    const polos = sudut.every(s => s[3] > 200 && Math.hypot(s[0] - sudut[0][0], s[1] - sudut[0][1], s[2] - sudut[0][2]) < 40), [r, gg, b] = [1, 3, 5].map(i => parseInt(warna.slice(i, i + 2), 16)), isi = new Uint8Array(w * h);
    let tinta = 0;
    for (let i = 0; i < w * h; i++) { const o = i * 4; let a = P[o + 3] / 255; if (polos) a *= jepit((Math.hypot(P[o] - sudut[0][0], P[o + 1] - sudut[0][1], P[o + 2] - sudut[0][2]) - 18) / 60); P[o] = r; P[o + 1] = gg; P[o + 2] = b; P[o + 3] = a * 255; if (a > .15) { isi[i] = 1; tinta++; } }
    if (tinta < w * h * .002) throw new Error('Logonya tidak terbaca. Pakai logo berlatar transparan atau berlatar polos.');
    g.putImageData(D, 0, 0);
    const q = kotak(isi, w, h), z = Math.min(Math.sqrt(15000 / (q.w * q.h)), 88 / q.h, 330 / q.w), o = kanvas(Math.max(24, q.w * z), 96), f = lukis(o);
    f.imageSmoothingQuality = 'high'; f.drawImage(c, q.x, q.y, q.w, q.h, 0, (96 - q.h * z) / 2, q.w * z, q.h * z);
    return o.toDataURL('image/png');
  }
  // Foto biasa tanpa diedit, hanya diperkecil.
  async function kecilkan(file, maks = 1400) {
    const i = await buka(file), k = Math.min(1, maks / Math.max(i.naturalWidth, i.naturalHeight)), c = kanvas(i.naturalWidth * k, i.naturalHeight * k);
    lukis(c).imageSmoothingQuality = 'high'; lukis(c).drawImage(i, 0, 0, c.width, c.height);
    const u = jadiUrl(c); return u.startsWith('data:image/webp') ? u : c.toDataURL('image/jpeg', .85); // Safari belum bisa membuat WebP
  }
  return { kecilkan, siapkan, hasil, logo, buka };
})();
