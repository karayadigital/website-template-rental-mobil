# Template website rental mobil, tipe 1

Company profile empat halaman (beranda, armada, layanan, kontak) dengan katalog mobil yang bisa digeser dan booking lewat WhatsApp. HTML, CSS, dan JavaScript biasa. Buka `index.html` di browser.

Menu, footer, pilihan bahasa, dan detail mobil dibuat sekali di `situs.js` untuk semua halaman. Formulir kontak membuka aplikasi email pengunjung; supaya terkirim langsung perlu layanan kecil di server.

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

- Versi sekarang adalah contoh: semua perubahan disimpan di peramban (`simpanan.js`, `localStorage`), dan login belum ada. Untuk dipakai rental, `Simpanan` harus diganti server dengan login.
- `foto-otomatis.js` membuat foto hero, foto katalog, dan logo seragam di peramban. Modelnya u2netp dari rembg (`mesin/mobil.onnx`) dan dijalankan dengan onnxruntime-web 1.31.1 (MIT). Fitur ini perlu alamat http, jadi tidak jalan kalau `panel.html` dibuka langsung dari folder.
- Template kosong: panel, Pengaturan, Mulai dari template kosong.

### Alur booking

Customer mengisi nama dan nomor WhatsApp di website > Permintaan baru (belum mengunci unit, urut sesuai waktu masuk) > Belum diserahkan (DP diterima, unit terkunci) > Disewa > Selesai. Bisa berhenti di Ditolak atau Dibatalkan, dan keduanya tetap tersimpan di riwayat.

Semua syarat pindah status ada di `aturan.js`, dan ketersediaan unit dihitung di `simpanan.js`. Server nanti harus memeriksa aturan yang sama, karena pemeriksaan di peramban bisa dilewati.

Tiap mobil punya daftar `units` (plat, warna, catatan), dan tiap unit punya jadwal sendiri. Website tidak menutup mobil yang unitnya habis: permintaannya tetap masuk supaya admin bisa menawarkan mobil lain. Server nanti tidak boleh mengirim plat, catatan unit, dan data booking ke pengunjung website.

Permintaan dari website yang DP-nya tidak dikonfirmasi dalam `batasJam` jam dibatalkan otomatis (`batalLewat`). Booking yang dicatat admin sendiri tidak. Admin bisa mengaktifkan lagi kalau DP ternyata masuk terlambat. Di versi contoh ini terjadi saat website atau panel dibuka. Di server harus dijalankan terjadwal.

Harga sewa, tarif sopir, dan DP bisa dinego per booking (aksi `nego`), tanpa mengubah harga katalog.

### Jenis kendaraan

`jenis` di tiap isi `MOBIL`: `mobil`, `motor`, `bus`, `truk`, atau `lain` (daftarnya `JENIS` di `simpanan.js`). Saringan jenis di website muncul kalau ada lebih dari satu jenis. Kata "mobil" di tulisan website otomatis menjadi "motor" atau "kendaraan" sesuai armadanya.

## Pasang di Cloudflare

Worker `karsa-rental` hanya berisi file statis. `alat/pasang.mjs` menyiapkan manifest dan mengunggah file; sesi unggah dan pemasangannya lewat API Cloudflare. Isi `url` di `data.js` dengan alamat website, lalu jalankan `node siapkan.mjs` sebelum memasang.
