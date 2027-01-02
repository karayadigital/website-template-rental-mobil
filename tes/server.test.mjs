// Menjalankan server sungguhan secara lokal, lalu mengikuti alur customer dan admin. Jalankan: npm run tes
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const PORT = 8799, A = `http://localhost:${PORT}`, SANDI = 'sandi-untuk-tes';
let proses, kuki = '';
const kirim = (jalur, isi, h = {}) => fetch(A + jalur, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: A, Cookie: kuki, ...h }, body: JSON.stringify(isi) });
const json = async r => ({ status: (r = await r).status, ...await r.json() });
const perintah = (nama, data, h) => json(kirim('/api/perintah', { nama, data }, h));
const besok = (n = 1) => new Date(Date.now() + 7 * 36e5 + n * 864e5).toISOString().slice(0, 10);
const minta = (x = {}) => json(kirim('/api/permintaan', { mobil: 'fortuner', mulai: besok(), hari: 2, sopir: false, nama: 'Budi', telp: '0812 3456 7890', ...x }, { Cookie: '' }));

before(async () => {
  proses = spawn('npx', ['wrangler', 'dev', '--port', PORT, '--persist-to', mkdtempSync(join(tmpdir(), 'rental-')), '--var', 'SANDI_PANEL:' + SANDI], { stdio: 'ignore', detached: true });
  for (let i = 0; i < 100; i++) { try { if ((await fetch(A + '/keadaan.js')).ok) return; } catch {} await new Promise(r => setTimeout(r, 300)); }
  throw new Error('Server tidak menyala');
});
after(() => process.kill(-proses.pid));

test('data untuk pengunjung tidak memuat plat, unit, rekening, dan booking', async () => {
  const s = await (await fetch(A + '/data.js')).text();
  assert.match(s, /const MOBIL = /);
  for (const x of ['KRS', 'units', 'norek', 'pesanDp', 'BOOKING', 'Ibu Ratna']) assert.ok(!s.includes(x), x);
});

test('panel terkunci tanpa kata sandi, dan salah sandi ditolak', async () => {
  assert.equal((await fetch(A + '/api/panel')).status, 401);
  assert.equal((await perintah('hapusMobil', { id: 'brio' })).status, 401);
  assert.equal((await kirim('/api/masuk', { sandi: 'salah' })).status, 401);
  assert.equal((await kirim('/api/masuk', { sandi: SANDI }, { Origin: 'https://jahat.example' })).status, 403);
  const r = await kirim('/api/masuk', { sandi: SANDI }); assert.equal(r.status, 200);
  assert.match(r.headers.get('set-cookie'), /HttpOnly; Secure; SameSite=Strict/);
  kuki = r.headers.get('set-cookie').split(';')[0];
  const p = await json(fetch(A + '/api/panel', { headers: { Cookie: kuki } }));
  assert.equal(p.keadaan.booking.length, 0); assert.ok(p.keadaan.mobil[0].units[0].plat);
});

test('customer minta, admin terima DP, serahkan, lalu selesai', async () => {
  const a = await minta({ harga: 1, dp: 1 });
  assert.equal(a.total, 2200000); assert.equal(a.dp, 660000);
  const ubah = await minta({ hari: 1, kunci: a.kunci }); assert.equal(ubah.kode, a.kode); assert.equal(ubah.total, 1100000);
  const lain = await minta({ nama: 'Sari', telp: '081299998888', kunci: 'tebakan' }); assert.notEqual(lain.kode, a.kode);
  let p = await json(fetch(A + '/api/panel', { headers: { Cookie: kuki } }));
  assert.equal(p.keadaan.booking.length, 2); assert.ok(!JSON.stringify(p).includes(a.kunci));
  const dp = { jumlah: 330000, cara: 'transfer', sudahCek: true };
  assert.match((await perintah('booking', { id: a.kode, aksi: 'terimaDp', data: { ...dp, jumlah: 1000 } })).salah, /DP kurang/);
  p = await perintah('booking', { id: a.kode, aksi: 'terimaDp', data: dp }); assert.equal(p.salah, '');
  const b = p.keadaan.booking.find(x => x.id === a.kode); assert.equal(b.status, 'jadi'); assert.ok(b.unit);
  // Fortuner hanya satu unit, jadi permintaan kedua tidak bisa diterima.
  assert.match((await perintah('booking', { id: lain.kode, aksi: 'terimaDp', data: { ...dp, jumlah: 660000 } })).salah, /Tidak ada unit/);
  assert.match((await perintah('hapusMobil', { id: 'fortuner' })).salah, /Masih ada/);
  p = await perintah('buat', { mobil: 'brio', mulai: besok(0), hari: 1, sopir: false, nama: 'Andi', telp: '081211112222' }); const id = p.id;
  const jalan = async (aksi, data) => { const h = await perintah('booking', { id, aksi, data }); assert.equal(h.salah, '', aksi); return h.keadaan.booking.find(x => x.id === id); };
  const u = (await jalan('terimaDp', { jumlah: 90000, cara: 'tunai', sudahCek: true })).unit;
  await jalan('serah', { unit: u, dokumen: ['KTP'], jumlah: 210000, sudahCek: true });
  assert.equal((await jalan('terima', { tambahan: 0, jumlah: 0, sudahCek: true })).status, 'selesai');
});

test('kiriman ngawur ditolak dan datanya tetap utuh', async () => {
  for (const x of [{ telp: '12' }, { nama: ' ' }, { hari: 999 }, { mulai: '2020-01-01' }, { mobil: 'tidakada' }, { mulai: null }]) assert.equal((await minta(x)).status, 409, JSON.stringify(x));
  for (const [n, d] of [['constructor', {}], ['booking', { id: 'x', aksi: 'constructor' }], ['rental', { dpPersen: 900 }], ['mobil', { id: 'brio', merek: 'A', nama: 'B', harga: 5000, units: [] }], ['tambahLogo', { logo: [{ nama: 'x', logo: 'data:image/svg+xml;base64,AAAA' }] }]]) assert.ok((await perintah(n, d)).salah, n);
  const p = await json(fetch(A + '/api/panel', { headers: { Cookie: kuki } })); assert.equal(p.keadaan.mobil.find(m => m.id === 'brio').nama, 'Brio');
});

test('foto baru, sembunyikan kendaraan, dan matikan booking terlihat di website', async () => {
  const px = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  let p = await perintah('mobil', { merek: 'Daihatsu', nama: 'Ayla', harga: 250000, kursi: 5, transmisi: ['Manual'], units: [{ id: 'u1', plat: 'b 1 x' }], foto: px, fotoKatalog: px }); assert.equal(p.salah, '');
  const m = p.keadaan.mobil.find(x => x.id === p.id); assert.match(m.foto, /^unggahan\/[0-9a-f]{64}$/);
  const g = await fetch(A + '/' + m.foto); assert.equal(g.headers.get('content-type'), 'image/png'); assert.ok((await g.arrayBuffer()).byteLength > 50);
  assert.ok((await (await fetch(A + '/data.js')).text()).includes('Ayla'));
  await perintah('sembunyi', { id: p.id, sembunyi: true }); assert.ok(!(await (await fetch(A + '/data.js')).text()).includes('Ayla'));
  await perintah('hapusMobil', { id: p.id }); assert.equal((await fetch(A + '/' + m.foto)).status, 404);
  await perintah('rental', { booking: false, norek: '12345', url: 'x' }); assert.match((await minta()).salah, /ditutup/);
  const s = await (await fetch(A + '/data.js')).text(); assert.ok(!s.includes('12345')); assert.ok(!s.includes('"url":"x"'));
  await perintah('rental', { booking: true });
});

test('kendaraan baru di beranda menggeser yang paling lama, dan profil perusahaan tampil di website', async () => {
  const diBeranda = p => p.keadaan.mobil.filter(m => m.unggulan).map(m => m.id);
  const awal = diBeranda(await json(fetch(A + '/api/panel', { headers: { Cookie: kuki } }))); assert.equal(awal.length, 3);
  let p = await perintah('beranda', { id: 'brio', nyala: true });
  assert.equal(p.salah, ''); assert.match(p.info, /keluar dari beranda/); assert.equal(diBeranda(p).length, 3); assert.ok(diBeranda(p).includes('brio')); assert.ok(!diBeranda(p).includes(awal[0]));
  p = await perintah('beranda', { id: 'xpander', nyala: true }); assert.ok(!diBeranda(p).includes(awal[1])); assert.ok(diBeranda(p).includes('brio'));
  const px = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  p = await perintah('rental', { profil: 'Berdiri sejak 2015.', fotoProfil: px }); assert.match(p.keadaan.rental.fotoProfil, /^unggahan\//);
  assert.ok((await fetch(A + '/' + p.keadaan.rental.fotoProfil)).ok); assert.ok((await (await fetch(A + '/data.js')).text()).includes('Berdiri sejak 2015.'));
});

test('pesan dari formulir Kontak masuk ke panel', async () => {
  const pesan = x => json(kirim('/api/pesan', { nama: 'Rina', email: 'rina@contoh.id', perlu: 'Kerja sama', pesan: 'Halo', ...x }, { Cookie: '' }));
  assert.match((await pesan({ email: 'salah' })).salah, /email/); assert.match((await pesan({ pesan: '' })).salah, /pesannya/); assert.equal((await pesan()).salah, '');
  const ambil = async () => (await json(fetch(A + '/api/panel', { headers: { Cookie: kuki } }))).keadaan.surat, s = (await ambil())[0];
  assert.equal(s.nama, 'Rina'); assert.ok(!(await (await fetch(A + '/data.js')).text()).includes('Rina'));
  await perintah('bacaSurat', { id: s.id, dibaca: true }); assert.equal((await ambil())[0].dibaca, true);
  await perintah('hapusSurat', { id: s.id }); assert.equal((await ambil()).length, 0);
});

test('data contoh terisi 50 per daftar, jadwalnya tidak bertabrakan, dan terhapus tanpa menyentuh data lain', async () => {
  const ambil = async () => (await json(fetch(A + '/api/panel', { headers: { Cookie: kuki } }))).keadaan, awal = await ambil();
  let p = await perintah('isiContoh', {}); assert.equal(p.salah, ''); const k = p.keadaan;
  assert.equal(k.mobil.length, awal.mobil.length + 50); assert.equal(k.surat.length, awal.surat.length + 50); assert.deepEqual(k.mobil.slice(0, awal.mobil.length), awal.mobil);
  for (const s of [['masuk'], ['jadi'], ['jalan'], ['servis'], ['selesai'], ['batal', 'tolak']]) assert.equal(k.booking.filter(b => b.contoh && s.includes(b.status)).length, 50, s[0]);
  const kunci = k.booking.filter(b => b.contoh && ['jadi', 'jalan', 'servis'].includes(b.status)), sampai = b => new Date(Date.parse(b.mulai) + b.hari * 864e5).toISOString().slice(0, 10);
  for (const a of kunci) for (const b of kunci) assert.ok(a === b || a.mobil !== b.mobil || a.unit !== b.unit || a.mulai >= sampai(b) || b.mulai >= sampai(a));
  assert.ok(k.booking.filter(b => b.contoh).every(b => b.hari >= 1 && b.dibayar >= 0 && !b.batas));
  assert.match((await perintah('isiContoh', {})).salah, /sudah ada/);
  assert.equal((await minta({ mobil: 'contoh-1', mulai: besok(60), telp: '081255554444' })).salah, '');
  p = await perintah('hapusContoh', {}); assert.match(p.info, /1 kendaraan contoh belum dihapus/);
  const z = await ambil(); assert.equal(z.mobil.length, awal.mobil.length + 1); assert.equal(z.booking.length, awal.booking.length + 1); assert.deepEqual(z.surat, awal.surat);
});

test('satu nomor tidak bisa membanjiri, tebak sandi dibatasi, dan keluar mematikan sesi', async () => {
  let n = 0; for (let i = 0; i < 7; i++) if ((await minta({ telp: '081377776666' })).salah === '') n++; assert.equal(n, 5);
  let s; for (let i = 0; i < 9; i++) s = (await kirim('/api/masuk', { sandi: 'x' + i })).status; assert.equal(s, 429);
  assert.equal((await kirim('/api/keluar', {})).status, 200); assert.equal((await fetch(A + '/api/panel', { headers: { Cookie: kuki } })).status, 401);
});
