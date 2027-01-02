# Template website rental mobil, tipe 1

Company profile empat halaman (beranda, armada, layanan, kontak) dengan katalog mobil yang bisa digeser dan booking lewat WhatsApp. HTML, CSS, dan JavaScript biasa. Buka `index.html` di browser.

Menu, footer, pilihan bahasa, dan detail mobil dibuat sekali di `situs.js` untuk semua halaman. Formulir kontak masuk ke menu Pesan di panel kalau servernya aktif. Tanpa server, formulirnya membuka aplikasi email pengunjung.

## Membuat website untuk rental baru

1. Salin semua file.
2. Isi `data.js`: nama, empat warna (`warna`, `tombol`, `aksen`, `bayang`), nomor WhatsApp, email, alamat, titik peta, armada, harga, layanan, tujuan perjalanan, pelanggan, dan tanya jawab. Logo di `PELANGGAN` adalah contoh karangan; ganti dengan pelanggan asli yang sudah memberi izin.
3. Taruh foto mobil berlatar transparan (WebP) di folder `foto`. Dari foto biasa: `python3 alat/foto-mobil.py foto-asli.jpg foto/avanza.webp` menghapus latar, melembutkan pinggiran, dan memberi bayangan. Tutup plat nomor dulu, dan pakai foto yang tidak menempel dengan mobil lain di belakangnya. Mobil tanpa foto memakai ilustrasi dari `gambar.js`.
4. Ganti `bagikan.jpg` (1200x630), yaitu gambar yang muncul saat link dibagikan di WhatsApp.
5. Jalankan `node siapkan.mjs` untuk mengisi judul, deskripsi, ikon, dan info Google.
6. Tambahkan terjemahan Inggris untuk tulisan baru di `bahasa.js`. Yang belum ada tetap tampil dalam bahasa Indonesia.

Foto suasana (`foto/suasana`, diatur di `SUASANA`) selalu dapat lapisan gelap dari warna `bayang`. Tiap foto perlu versi `-kecil` selebar 960 px. Foto dengan isian `kredit` berlisensi CC BY atau CC BY-SA, jadi kreditnya di pojok foto wajib tetap ada; sisanya CC0.

Foto mobil contoh berlisensi CC BY-SA 4.0. Selama masih dipakai, kredit foto di panel detail mobil harus tetap ada.

## Panel Sistem Booking

`panel.html` mengatur mobil, jadwal, logo pelanggan, dan data rental. Tombol power di menu menyalakan atau mematikan sistem booking (`RENTAL.booking`). Kalau mati, website menjadi katalog biasa dengan WhatsApp.

- Ada dua mode. **Contoh**: semua perubahan hanya disimpan di peramban (`localStorage`), tanpa login. **Server**: booking customer masuk ke panel dari perangkat mana pun, dan panel dikunci kata sandi. Mode server aktif begitu rahasia `SANDI_PANEL` diisi (lihat Pasang di Cloudflare).
- Semua perubahan lewat `perintah.js`, yang dijalankan di peramban pada mode contoh dan di server pada mode server. Jadi aturannya selalu sama.
- `foto-otomatis.js` membuat foto hero, foto katalog, dan logo seragam di peramban. Modelnya u2netp dari rembg (`mesin/mobil.onnx`) dan dijalankan dengan onnxruntime-web 1.31.1 (MIT). Fitur ini perlu alamat http, jadi tidak jalan kalau `panel.html` dibuka langsung dari folder.
- Template kosong: panel, Pengaturan, Mulai dari template kosong (mode contoh saja).

### Alur booking

Customer mengisi nama dan nomor WhatsApp di website > Permintaan baru (belum mengunci unit, urut sesuai waktu masuk) > Belum diserahkan (DP diterima, unit terkunci) > Disewa > Selesai. Bisa berhenti di Ditolak atau Dibatalkan, dan keduanya tetap tersimpan di riwayat.

Semua syarat pindah status ada di `aturan.js`, dan ketersediaan unit dihitung di `simpanan.js`. Server memakai file yang sama, karena pemeriksaan di peramban bisa dilewati. Harga dan DP juga dihitung ulang di server.

Tiap mobil punya daftar `units` (plat, warna, catatan), dan tiap unit punya jadwal sendiri. Website tidak menutup mobil yang unitnya habis: permintaannya tetap masuk supaya admin bisa menawarkan mobil lain. Di mode server, plat, catatan unit, rekening, dan data booking tidak dikirim ke pengunjung. Di mode contoh semua isi `data.js` bisa dibaca siapa saja, jadi jangan isi data asli di sana sebelum server aktif.

Permintaan dari website yang DP-nya tidak dikonfirmasi dalam `batasJam` jam dibatalkan otomatis (`batalLewat`). Booking yang dicatat admin sendiri tidak. Admin bisa mengaktifkan lagi kalau DP ternyata masuk terlambat. Di mode contoh ini terjadi saat website atau panel dibuka. Di server jalan sendiri tepat waktu.

Beranda memuat paling banyak tiga kendaraan. Menyalakan yang keempat otomatis mengeluarkan yang paling lama. Bagian Tentang perusahaan diisi dari panel, Pengaturan; kalau teksnya kosong, bagiannya tidak tampil.

Data contoh untuk mencoba panel (50 kendaraan, 50 booking di tiap tahap, 50 pesan) diisi dan dihapus dari panel, Pengaturan, Data contoh. Isinya dibuat oleh `contoh.js`. Variabel `ISI_CONTOH` di server mengisinya satu kali tanpa masuk panel; nilai yang sama tidak mengisi dua kali. Daftar di panel dibagi 50 baris per halaman.

Harga sewa, tarif sopir, dan DP bisa dinego per booking (aksi `nego`), tanpa mengubah harga katalog.

### Jenis kendaraan

`jenis` di tiap isi `MOBIL`: `mobil`, `motor`, `bus`, `truk`, atau `lain` (daftarnya `JENIS` di `simpanan.js`). Saringan jenis di website muncul kalau ada lebih dari satu jenis. Kata "mobil" di tulisan website otomatis menjadi "motor" atau "kendaraan" sesuai armadanya.

## Pasang di Cloudflare

Perlu Node.js dan akun Cloudflare. Website, server, dan datanya ada di satu Worker (`wrangler.jsonc`). Data disimpan di Durable Object.

1. Ganti `name` di `wrangler.jsonc`. Satu rental, satu nama, supaya datanya terpisah.
2. Isi `url` dan `zona` di `data.js`, lalu jalankan `node siapkan.mjs`.
3. `npm install`, `npx wrangler login`, lalu `npm run pasang`. Sampai di sini website berjalan sebagai contoh.
4. `npx wrangler secret put SANDI_PANEL`, isi kata sandi panjang (minimal 12 huruf). Booking dan login langsung aktif. Mengganti kata sandi mengeluarkan semua perangkat yang sedang masuk.

Saat server pertama kali aktif, armada dan logo diambil dari `data.js`. Setelah diubah lewat panel, yang dipakai adalah isi panel. Warna, layanan, tujuan, dan tanya jawab tetap diatur di `data.js`.

Judul halaman dan info Google dibuat oleh `siapkan.mjs`, jadi tidak ikut berubah kalau nama rental diganti di panel.

Mencoba di komputer: buat file `.dev.vars` berisi `SANDI_PANEL=katasandi`, lalu `npm run coba`. Tes otomatis: `npm run tes`.

`alat/pasang.mjs` adalah cara lama yang hanya memasang file statis, tanpa server.
