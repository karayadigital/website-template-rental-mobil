// Memasang website sebagai Cloudflare Worker berisi file statis (tanpa wrangler dan tanpa menyimpan kunci).
// 1. node alat/pasang.mjs daftar            -> cetak manifest JSON untuk POST .../workers/scripts/<nama>/assets-upload-session
// 2. AKUN=<id akun> JWT=<jwt sesi> node alat/pasang.mjs kirim '<buckets JSON>'  -> unggah file, cetak jwt penyelesaian untuk metadata.assets.jwt
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { extname, join } from 'node:path';

const JENIS = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.wasm': 'application/wasm', '.onnx': 'application/octet-stream' };
const jalan = d => readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? jalan(p) : [p]; });
const file = [...readdirSync('.').filter(f => ['.html', '.js', '.css', '.jpg'].includes(extname(f))), ...jalan('foto'), ...jalan('mesin')];
const isi = file.map(f => { const b = readFileSync(f); return { f, b, hash: createHash('sha256').update(b.toString('base64') + extname(f).slice(1)).digest('hex').slice(0, 32) }; });

const [, , perintah, data] = process.argv;
if (perintah === 'daftar') console.log(JSON.stringify(Object.fromEntries(isi.map(x => ['/' + x.f, { hash: x.hash, size: x.b.length }]))));
else if (perintah === 'kirim') {
  let akhir;
  for (const bucket of JSON.parse(data)) {
    const form = new FormData();
    for (const h of bucket) { const x = isi.find(x => x.hash === h); if (!x) throw new Error('Tidak ada file dengan hash ' + h); form.append(h, new File([x.b.toString('base64')], h, { type: JENIS[extname(x.f)] })); }
    const r = await fetch('https://api.cloudflare.com/client/v4/accounts/' + process.env.AKUN + '/workers/assets/upload?base64=true', { method: 'POST', headers: { Authorization: 'Bearer ' + process.env.JWT }, body: form });
    const j = await r.json(); if (!r.ok) throw new Error(JSON.stringify(j.errors)); akhir = j.result?.jwt || akhir;
  }
  console.log(akhir || 'Belum ada jwt penyelesaian');
} else console.log('Pakai: daftar | kirim');
