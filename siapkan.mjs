// Mengisi bagian <head> semua halaman dari data.js: judul, deskripsi, ikon,
// pratinjau link di WhatsApp, dan data bisnis untuk Google.
// Jalankan tiap kali data.js berubah: node siapkan.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const baca = f => readFileSync(new URL(f, import.meta.url), 'utf8');
const { RENTAL: r, MOBIL: m } = new Function(baca('data.js') + ';return { RENTAL, MOBIL };')();
const aman = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const rp = n => 'Rp' + String(n).replace(/\B(?=(\d{3})+$)/g, '.');

const JENIS = { mobil: 'mobil', motor: 'motor', bus: 'bus', truk: 'truk' }, ada = [...new Set(m.map(x => JENIS[x.jenis || 'mobil'] || 'kendaraan'))];
const jenis = !ada.length ? 'mobil' : ada.length > 1 ? `${ada.slice(0, -1).join(', ')} dan ${ada.at(-1)}` : ada[0];
const nama = [...new Set(m.map(x => x.nama))].slice(0, 4).join(', ');
const mulai = rp(Math.min(...m.map(x => x.harga)));
const isi0 = m.length ? `Sewa ${jenis} di ${r.kota} mulai ${mulai} per hari. Pilih ${nama}, atur tanggal, lalu pesan lewat WhatsApp.` : r.tentang;
const isi1 = m.length ? `Daftar ${m.length} ${ada.length > 1 ? 'kendaraan' : jenis} ${r.nama} dengan harga, jumlah kursi, dan spesifikasi lengkap. Mulai ${mulai} per hari.` : `Daftar mobil ${r.nama}.`;
const HALAMAN = {
  'index.html': [`${r.nama}, rental ${jenis} ${r.kota}`, isi0],
  'armada.html': [`Armada ${r.nama}`, isi1],
  'layanan.html': [`Layanan ${r.nama}`, `Sewa lepas kunci, dengan sopir, antar jemput bandara, bulanan, dan rombongan di ${r.kota}.`],
  'kontak.html': [`Kontak ${r.nama}`, `Alamat, peta, dan formulir email ${r.nama} di ${r.kota}.`],
};
const url = r.url.replace(/\/$/, '');
const ikon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${r.tombol}"/><path transform="translate(12 12)" d="${r.tanda}" fill="#fff"/></svg>`;
const nomor = r.wa.replace(/\D/g, '').replace(/^0/, '62');
const bisnis = { '@context': 'https://schema.org', '@type': 'AutoRental', name: r.nama, legalName: r.perusahaan, email: r.email, address: r.alamat, geo: { '@type': 'GeoCoordinates', latitude: +r.titik.split(',')[0], longitude: +r.titik.split(',')[1] }, ...(url && { url }), ...(nomor && { telephone: '+' + nomor }) };

for (const [file, [judul, isi]] of Object.entries(HALAMAN)) {
const head = `<!-- siapkan:awal -->
<title>${aman(judul)}</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="${aman(isi)}">
<meta name="theme-color" content="${aman(r.warna)}">
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(ikon)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="id_ID">
<meta property="og:title" content="${aman(judul)}">
<meta property="og:description" content="${aman(isi)}">${url ? `
<meta property="og:url" content="${aman(url)}/${file === 'index.html' ? '' : file}">
<meta property="og:image" content="${aman(url)}/bagikan.jpg">
<link rel="canonical" href="${aman(url)}/${file === 'index.html' ? '' : file}">` : ''}
<script type="application/ld+json">${JSON.stringify(bisnis).replace(/</g, '\\u003c')}</script>
<!-- siapkan:akhir -->`;

const html = baca(file);
const baru = html.replace(/<!-- siapkan:awal -->[\s\S]*<!-- siapkan:akhir -->/, () => head);
if (baru === html && !html.includes(head)) throw new Error('Penanda siapkan tidak ketemu di ' + file);
writeFileSync(new URL(file, import.meta.url), baru);
console.log('Selesai:', judul);
}
