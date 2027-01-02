// Menyiapkan pemasangan: file website disalin ke dist/, dan aturan booking digabung jadi server/inti.js.
// Dijalankan otomatis oleh wrangler (lihat wrangler.jsonc).
import { readFileSync, writeFileSync, readdirSync, cpSync, mkdirSync, rmSync } from 'node:fs';
import { extname } from 'node:path';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('..', import.meta.url)));
rmSync('dist', { recursive: true, force: true }); mkdirSync('dist');
for (const f of readdirSync('.')) if (['.html', '.js', '.css', '.jpg'].includes(extname(f)) || ['foto', 'mesin', 'logo', '_headers'].includes(f)) cpSync(f, 'dist/' + f, { recursive: true });
const isi = ['data.js', 'simpanan.js', 'aturan.js', 'perintah.js', 'contoh.js'].map(f => readFileSync(f, 'utf8')).join('\n');
writeFileSync('server/inti.js', `// Dibuat oleh alat/bangun.mjs. Jangan diubah di sini.\nexport function inti() {\n${isi}\nreturn { RENTAL, SUASANA, LATAR, TUJUAN, LAYANAN, TANYA, MOBIL, PELANGGAN, BOOKING, SURAT, Aturan, Perintah, Contoh, batalLewat, rapikanMobil, totalSewa };\n}\n`);
