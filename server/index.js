// Server Sistem Booking: Cloudflare Worker dengan satu Durable Object (SQLite) sebagai tempat data.
// Aktif hanya kalau rahasia SANDI_PANEL diisi. Tanpa itu website berjalan sebagai versi contoh.
// Aturannya memakai file yang sama dengan website (data.js, simpanan.js, aturan.js, perintah.js), digabung oleh alat/bangun.mjs.
import { DurableObject } from 'cloudflare:workers';
import { inti } from './inti.js';

const KUKI = '__Host-panel', LAMA_MASUK = 7 * 864e5, MAKS_KIRIM = 8e6, MAKS_GAMBAR = 1.9e6;
const json = (isi, status = 200, kepala = {}) => new Response(JSON.stringify(isi), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...kepala } });
const heks = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const sidik = async x => heks(await crypto.subtle.digest('SHA-256', typeof x === 'string' ? new TextEncoder().encode(x) : x));
const sama = (a, b) => { let n = a.length ^ b.length; for (let i = 0; i < a.length; i++) n |= a.charCodeAt(i) ^ b.charCodeAt(i); return n === 0; };

export default {
  async fetch(req, env) {
    const jalur = new URL(req.url).pathname;
    if (!env.SANDI_PANEL) return jalur.startsWith('/api/') ? json({ salah: 'Server belum diaktifkan.' }, 503) : env.ASSETS.fetch(req);
    if (jalur === '/data.js' || jalur === '/keadaan.js' || jalur.startsWith('/api/') || jalur.startsWith('/unggahan/')) return env.RENTAL_DATA.get(env.RENTAL_DATA.idFromName('utama')).fetch(req);
    return env.ASSETS.fetch(req);
  },
};

export class RentalData extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS data (kunci TEXT PRIMARY KEY, isi TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS booking (id TEXT PRIMARY KEY, isi TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS surat (id TEXT PRIMARY KEY, isi TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS gambar (sidik TEXT PRIMARY KEY, tipe TEXT NOT NULL, isi BLOB NOT NULL);
      CREATE TABLE IF NOT EXISTS sesi (sidik TEXT PRIMARY KEY, sandi TEXT NOT NULL, sampai INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS batas (kunci TEXT PRIMARY KEY, n INTEGER NOT NULL, sampai INTEGER NOT NULL);`);
    this.muat();
    // Mengisi data contoh satu kali tanpa masuk panel. Nilainya dicatat, jadi yang sudah dihapus tidak terisi lagi.
    const isi = env.ISI_CONTOH;
    if (isi && this.tersimpan.data.contoh !== isi) ctx.blockConcurrencyWhile(async () => {
      const h = this.r.Perintah.jalankan('isiContoh'); if (!h.salah) await this.simpan();
      this.sql.exec('INSERT OR REPLACE INTO data VALUES (?, ?)', 'contoh', isi); this.tersimpan.data.contoh = isi;
    });
  }

  // ---------- data ----------
  muat() {
    this.r = inti();
    this.awal = structuredClone(this.r.RENTAL);
    const data = Object.fromEntries(this.sql.exec('SELECT kunci, isi FROM data').toArray().map(x => [x.kunci, x.isi]));
    const [booking, surat] = ['booking', 'surat'].map(t => this.sql.exec(`SELECT id, isi FROM ${t}`).toArray());
    this.tersimpan = { data, booking: new Map(booking.map(x => [x.id, x.isi])), surat: new Map(surat.map(x => [x.id, x.isi])) };
    Object.assign(this.r.RENTAL, JSON.parse(data.rental || '{}'));
    for (const [k, w] of [['mobil', this.r.MOBIL], ['pelanggan', this.r.PELANGGAN]]) if (data[k]) w.splice(0, w.length, ...JSON.parse(data[k]));
    this.r.MOBIL.forEach(this.r.rapikanMobil);
    this.r.BOOKING.push(...booking.map(x => JSON.parse(x.isi)));
    this.r.SURAT.push(...surat.map(x => JSON.parse(x.isi)).sort((a, b) => a.w.localeCompare(b.w)));
    this.versi = crypto.randomUUID();
  }
  // Hanya baris yang berubah yang ditulis. Isi rental yang sama dengan data.js tidak disimpan, jadi data.js masih bisa mengubahnya.
  async simpan() {
    const { RENTAL, MOBIL, PELANGGAN, BOOKING, SURAT, Perintah } = this.r, { data, booking, surat } = this.tersimpan;
    const rental = Object.fromEntries(Perintah.KUNCI_RENTAL.filter(k => RENTAL[k] !== this.awal[k]).map(k => [k, RENTAL[k]]));
    this.ctx.storage.transactionSync(() => {
      for (const [k, v] of Object.entries({ rental, mobil: MOBIL, pelanggan: PELANGGAN })) { const s = JSON.stringify(v); if (data[k] !== s) { this.sql.exec('INSERT OR REPLACE INTO data VALUES (?, ?)', k, s); data[k] = s; } }
      for (const b of BOOKING) { const s = JSON.stringify(b); if (booking.get(b.id) !== s) { this.sql.exec('INSERT OR REPLACE INTO booking VALUES (?, ?)', b.id, s); booking.set(b.id, s); } }
      for (const x of SURAT) { const s = JSON.stringify(x); if (surat.get(x.id) !== s) { this.sql.exec('INSERT OR REPLACE INTO surat VALUES (?, ?)', x.id, s); surat.set(x.id, s); } }
      const masih = new Set(BOOKING.map(b => b.id));
      for (const id of [...booking.keys()]) if (!masih.has(id)) { this.sql.exec('DELETE FROM booking WHERE id = ?', id); booking.delete(id); }
      for (const id of [...surat.keys()]) if (!SURAT.some(x => x.id === id)) { this.sql.exec('DELETE FROM surat WHERE id = ?', id); surat.delete(id); }
      const dipakai = new Set([RENTAL.logo, RENTAL.fotoProfil, ...MOBIL.flatMap(m => [m.foto, m.fotoKatalog]), ...PELANGGAN.map(p => p.logo)]);
      for (const { sidik: s } of this.sql.exec('SELECT sidik FROM gambar').toArray()) if (!dipakai.has('unggahan/' + s)) this.sql.exec('DELETE FROM gambar WHERE sidik = ?', s);
    });
    this.versi = crypto.randomUUID();
    const batas = BOOKING.filter(b => b.status === 'masuk' && b.batas).map(b => b.batas);
    if (batas.length) await this.ctx.storage.setAlarm(Math.max(Date.now() + 1000, Math.min(...batas))); else await this.ctx.storage.deleteAlarm();
  }
  // Batal otomatis jalan sendiri walau tidak ada yang membuka panel.
  async alarm() { this.r.batalLewat(); await this.simpan(); }

  // Yang boleh dilihat pengunjung website: tanpa booking, plat, catatan unit, rekening, dan isi pesan.
  umum() {
    const { bank, norek, atasNama, pesanDp, pesanJadi, ...rental } = this.r.RENTAL;
    return { rental, mobil: this.r.MOBIL.filter(m => !m.sembunyi).map(({ units, ...m }) => m), pelanggan: this.r.PELANGGAN };
  }
  // Pengganti data.js yang isinya terbaru dan tidak memuat data rahasia.
  dataJs() {
    const { SUASANA, LATAR, TUJUAN, LAYANAN, TANYA } = this.r, { rental, mobil, pelanggan } = this.umum();
    return Object.entries({ RENTAL: rental, SUASANA, LATAR, PELANGGAN: pelanggan, TUJUAN, LAYANAN, TANYA, MOBIL: mobil }).map(([k, v]) => `const ${k} = ${JSON.stringify(v)};`).join('\n');
  }
  panel() {
    const { RENTAL, MOBIL, PELANGGAN, BOOKING, SURAT } = this.r;
    return { versi: this.versi, keadaan: { rental: RENTAL, mobil: MOBIL, pelanggan: PELANGGAN, booking: BOOKING.map(({ kunci, ...b }) => b), surat: SURAT } };
  }

  // ---------- masuk dan pembatas ----------
  // Mengembalikan true kalau jatahnya sudah habis.
  habis(kunci, maks) { const b = this.sql.exec('SELECT n FROM batas WHERE kunci = ? AND sampai > ?', kunci, Date.now()).toArray()[0]; return !!b && b.n >= maks; }
  hitung(kunci, lama) {
    const kini = Date.now();
    this.sql.exec('DELETE FROM batas WHERE sampai <= ?', kini);
    this.sql.exec('INSERT INTO batas VALUES (?, 1, ?) ON CONFLICT(kunci) DO UPDATE SET n = n + 1', kunci, kini + lama);
  }
  async sudahMasuk(req) {
    const kuki = (req.headers.get('Cookie') || '').split(/;\s*/).find(x => x.startsWith(KUKI + '='))?.slice(KUKI.length + 1);
    if (!kuki) return '';
    const s = await sidik(kuki), sandi = await sidik('sesi:' + this.env.SANDI_PANEL);
    return this.sql.exec('SELECT 1 FROM sesi WHERE sidik = ? AND sandi = ? AND sampai > ?', s, sandi, Date.now()).toArray().length ? s : '';
  }

  // Gambar dari panel datang sebagai data URL. Disimpan sendiri, lalu datanya cukup menyimpan alamatnya.
  async pisahkanGambar(d) {
    const gambar = [];
    const satu = async (o, k) => {
      const c = typeof o?.[k] === 'string' && /^data:(image\/(?:webp|png|jpeg));base64,([\w+/=]+)$/.exec(o[k]); if (!c) return;
      const isi = Uint8Array.from(atob(c[2]), x => x.charCodeAt(0));
      if (isi.length > MAKS_GAMBAR) throw new Error('besar');
      const s = await sidik(isi); gambar.push([s, c[1], isi]); o[k] = 'unggahan/' + s;
    };
    await satu(d, 'foto'); await satu(d, 'fotoKatalog'); await satu(d, 'fotoProfil');
    if (Array.isArray(d.logo)) for (const l of d.logo) await satu(l, 'logo'); else await satu(d, 'logo');
    return gambar;
  }

  async fetch(req) {
    const url = new URL(req.url), jalur = url.pathname, ip = req.headers.get('CF-Connecting-IP') || 'lokal';
    if (req.method === 'GET' && ['/data.js', '/keadaan.js'].includes(jalur)) return new Response(jalur === '/data.js' ? this.dataJs() : 'const KEADAAN = {};', { headers: { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
    if (req.method === 'GET' && jalur.startsWith('/unggahan/')) {
      const g = this.sql.exec('SELECT tipe, isi FROM gambar WHERE sidik = ?', jalur.slice(10)).toArray()[0];
      return g ? new Response(g.isi, { headers: { 'Content-Type': g.tipe, 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' } }) : new Response('Tidak ada', { status: 404 });
    }
    if (req.method === 'GET' && jalur === '/api/panel') {
      if (!await this.sudahMasuk(req)) return json({ salah: 'Masuk dulu.' }, 401);
      if (this.r.batalLewat().length) await this.simpan();
      return json(url.searchParams.get('versi') === this.versi ? { versi: this.versi } : this.panel());
    }
    if (req.method !== 'POST') return json({ salah: 'Tidak ada.' }, 404);
    // Hanya dari website ini sendiri.
    if (req.headers.get('Origin') !== url.origin || !/^application\/json/.test(req.headers.get('Content-Type') || '')) return json({ salah: 'Permintaan ditolak.' }, 403);
    if (+(req.headers.get('Content-Length') || 0) > MAKS_KIRIM) return json({ salah: 'Kirimannya terlalu besar.' }, 413);

    if (jalur === '/api/perintah') {
      if (!await this.sudahMasuk(req)) return json({ salah: 'Masuk dulu.' }, 401);
      const p = await req.json().catch(() => null); if (!p || typeof p !== 'object') return json({ salah: 'Kirimannya tidak terbaca.' }, 400);
      const data = p.data && typeof p.data === 'object' ? p.data : {};
      let gambar; try { gambar = await this.pisahkanGambar(data); } catch { return json({ salah: 'Gambarnya terlalu besar. Pakai foto lain.' }, 413); }
      try {
        this.r.batalLewat();
        const h = this.r.Perintah.jalankan(p.nama, data);
        if (h.salah) { this.muat(); return json({ salah: h.salah, ...this.panel() }, 409); }
        for (const g of gambar) this.sql.exec('INSERT OR IGNORE INTO gambar VALUES (?, ?, ?)', ...g);
        await this.simpan();
        return json({ salah: '', id: h.id, info: h.info, ...this.panel() });
      } catch (e) { console.error(e); this.muat(); return json({ salah: 'Gagal menyimpan. Periksa isiannya, lalu coba lagi.' }, 400); }
    }

    // Kiriman dari luar panel dibuat kecil.
    const mentah = await req.text(); if (mentah.length > 12000) return json({ salah: 'Kirimannya terlalu besar.' }, 413);
    let d; try { d = JSON.parse(mentah); } catch {} if (!d || typeof d !== 'object') return json({ salah: 'Kirimannya tidak terbaca.' }, 400);

    if (jalur === '/api/masuk') {
      if (this.habis('masuk:' + ip, 8)) return json({ salah: 'Terlalu banyak percobaan. Coba lagi 15 menit lagi.' }, 429);
      const [a, b] = await Promise.all([sidik(String(d.sandi || '')), sidik(this.env.SANDI_PANEL)]);
      if (!sama(a, b)) { this.hitung('masuk:' + ip, 9e5); return json({ salah: 'Kata sandinya salah.' }, 401); }
      const kuki = heks(crypto.getRandomValues(new Uint8Array(32)));
      this.sql.exec('DELETE FROM sesi WHERE sampai <= ?', Date.now());
      this.sql.exec('INSERT INTO sesi VALUES (?, ?, ?)', await sidik(kuki), await sidik('sesi:' + this.env.SANDI_PANEL), Date.now() + LAMA_MASUK);
      return json(this.panel(), 200, { 'Set-Cookie': `${KUKI}=${kuki}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${LAMA_MASUK / 1000}` });
    }
    if (jalur === '/api/keluar') {
      const s = await this.sudahMasuk(req); if (s) this.sql.exec('DELETE FROM sesi WHERE sidik = ?', s);
      return json({ salah: '' }, 200, { 'Set-Cookie': `${KUKI}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0` });
    }
    if (jalur === '/api/pesan') {
      if (this.habis('pesan:' + ip, 10)) return json({ salah: 'Terlalu banyak pesan. Coba lagi nanti, atau hubungi kami lewat WhatsApp.' }, 429);
      this.hitung('pesan:' + ip, 36e5);
      const h = this.r.Perintah.surat(d); if (h.salah) return json(h, 409);
      await this.simpan(); return json({ salah: '' });
    }
    if (jalur === '/api/permintaan') {
      // Batasnya longgar karena banyak pengguna internet HP berbagi satu alamat IP.
      if (this.habis('minta:' + ip, 30)) return json({ salah: 'Terlalu banyak permintaan. Coba lagi nanti, atau hubungi kami lewat WhatsApp.' }, 429);
      this.hitung('minta:' + ip, 36e5);
      this.r.batalLewat();
      const { BOOKING, Aturan, Perintah } = this.r, masuk = BOOKING.filter(b => b.status === 'masuk');
      const lama = typeof d.kunci === 'string' && d.kunci ? masuk.find(b => b.kunci === d.kunci && b.mobil === d.mobil && !b.nego) : undefined;
      if (!lama && (masuk.length >= 300 || masuk.filter(b => b.telp === Aturan.nomor(d.telp)).length >= 5)) return json({ salah: 'Permintaan dengan nomor ini sudah banyak. Hubungi kami lewat WhatsApp.' }, 429);
      const h = Perintah.minta(d, lama, { kunci: crypto.randomUUID() });
      if (h.salah) return json({ salah: h.salah }, 409);
      await this.simpan();
      const b = h.booking;
      return json({ salah: '', kode: b.kode, kunci: b.kunci, batas: b.batas, total: this.r.totalSewa(b), dp: b.dp });
    }
    return json({ salah: 'Tidak ada.' }, 404);
  }
}
