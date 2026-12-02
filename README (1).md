# SiPerpus SDN 001 Loa Janan Ilir

**Perancangan Sistem Sirkulasi Perpustakaan Berbasis Web dengan Pemindaian Barcode dan Reservasi Buku pada SDN 001 Loa Janan Ilir**

Capstone Project 2026 — Skema Engineering Process Design (EPD)
Program Studi D3 Teknik Informatika, Jurusan Teknologi Informasi, Politeknik Negeri Samarinda

| | |
|---|---|
| Developer | Muhammad Arnan Darussalam (246152032) |
| Dosen Pembimbing | Bedi Suprapty, S.Kom., M.Kom. |
| Mitra | SDN 001 Loa Janan Ilir, Samarinda |

## Fitur

- Pengelolaan data buku, eksemplar, dan anggota (siswa, guru, tenaga kependidikan)
- Barcode Code 128 unik untuk setiap eksemplar (`BK-000001`) dan kartu anggota (`AG-000001`), siap cetak
- Peminjaman dan pengembalian dengan pemindaian barcode (pemindai USB, kamera, atau foto)
- Tenggat dan perhitungan keterlambatan otomatis, batas jumlah pinjaman, validasi eksemplar ganda
- Reservasi buku dengan antrean berdasarkan waktu pemesanan dan batas waktu pengambilan
- Pengingat jatuh tempo dan daftar keterlambatan harian
- Katalog untuk anggota, dasbor, dan laporan sirkulasi (dapat dicetak/diunduh)
- Hak akses per peran: admin, petugas, anggota
- Penanda risiko keterlambatan dari skema Scientific Method (Naïve Bayes + C4.5, soft voting)

## Teknologi

PHP 7.4+ (PDO), MySQL/MariaDB, HTML/CSS/JavaScript tanpa framework, JsBarcode, html5-qrcode.

## Struktur

Seluruh file berada di folder utama repositori:

```
index.html            halaman utama
api.php               API JSON (login, data, transaksi, pengguna)
lib.php, config.php   koneksi database
setup.php             pemasang database
database.sql          struktur 8 tabel + data awal
style.css             tampilan
seed.js               data awal untuk mode lokal (tanpa server)
01-util.js … 11-event-mulai.js   kode aplikasi (dimuat berurutan)
JsBarcode.all.min.js, html5-qrcode.min.js   pustaka pihak ketiga
```

Tabel basis data: `users`, `anggota`, `kategori`, `buku`, `eksemplar`, `peminjaman`, `reservasi`, `pengaturan`.

## Cara Menjalankan (XAMPP)

1. Salin folder repositori ini ke `C:\xampp\htdocs\siperpus`.
2. Jalankan Apache dan MySQL dari XAMPP Control Panel.
3. Buka `http://localhost/siperpus/setup.php` untuk memasang database.
4. Buka `http://localhost/siperpus/`.

Tanpa server, `index.html` juga dapat dibuka langsung (mode lokal, data tersimpan di browser).
Panduan lengkap ada di [BACA-SAYA.txt](BACA-SAYA.txt).

### Akun awal

| Peran | Username | Sandi |
|---|---|---|
| Admin | `admin` | `admin123` |
| Petugas | `petugas` | `petugas123` |
| Anggota | kode anggota, mis. `AG-000001` | `siswa123` |

Segera ganti sandi setelah pemasangan.

## Catatan Data

Data buku berasal dari buku induk perpustakaan (Belanja Modal BOSNAS Buku 2025). Untuk melindungi data pribadi, **seluruh nama dan NISN/NIP siswa, guru, dan tenaga kependidikan pada repositori ini telah disamarkan** (contoh: `Siswa 001`, `Guru 382`). Data asli hanya dipasang pada server sekolah.
