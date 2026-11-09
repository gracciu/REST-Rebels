# MEDICARE CLINIC

**REST-Rebels** merupakan repository pengembangan sistem MEDICARE CLINIC yang menggunakan arsitektur berbasis REST API. Repository ini dikelola secara kolaboratif oleh tim dengan pembagian tanggung jawab berdasarkan platform dan dokumentasi sistem.

Project ini menggunakan pendekatan monorepo untuk mengelola komponen aplikasi dalam satu repository.

## 1. Struktur Repository

Berikut merupakan struktur direktori dan pembagian tanggung jawab pengembangan project:

| Direktori | Deskripsi | Role |
|---|---|---|
| `api/` | REST API menggunakan Node.js, Express, dan SQLite | Role A |
| `web/` | Web Admin menggunakan React, TypeScript, dan Vite | Role B |
| `mobile/` | Aplikasi Mobile menggunakan React Native dan TypeScript | Role C |
| `desktop/` | Aplikasi Desktop menggunakan C# WinForms | Role D |
| `docs/` | Dokumentasi perancangan dan analisis sistem | Role E |

**Catatan:** Direktori `mobile/` dan `desktop/` belum tersedia pada repository saat ini. Keduanya merupakan bagian dari cakupan pengembangan project yang akan ditambahkan pada tahap selanjutnya.

## 2. Prasyarat Instalasi

Sebelum menjalankan project, pastikan perangkat telah memiliki perangkat lunak berikut:

- **Git** – untuk melakukan clone repository.
- **Node.js** – versi 20.19 atau lebih baru pada jalur Node 20, atau versi 22.13 atau lebih baru pada jalur Node 22. Node.js 22 LTS direkomendasikan.
- **npm** – package manager yang sudah termasuk dalam instalasi Node.js.
- **Visual Studio Code** atau code editor lainnya.
- **Web Browser** – seperti Google Chrome atau browser lainnya.

Untuk memastikan instalasi berhasil, jalankan perintah berikut pada terminal:

```bash
node -v
npm -v
git --version
```

## 3. Clone Repository

Lakukan clone repository REST-Rebels dari GitHub.

Buka terminal, kemudian jalankan:

```bash
git clone https://github.com/gracciu/REST-Rebels.git
```

Setelah proses clone selesai, masuk ke direktori project:

```bash
cd REST-Rebels
```

Untuk membuka project menggunakan Visual Studio Code:

```bash
code .
```

## 4. Menjalankan REST API

REST API merupakan komponen backend yang menyediakan layanan komunikasi data untuk Web Admin. Jalankan REST API terlebih dahulu sebelum menjalankan Web Admin.

### 4.1 Masuk ke Direktori API

Buka terminal pertama, kemudian masuk ke folder `api/`:

```bash
cd api
```

### 4.2 Instalasi Dependencies

Jalankan perintah berikut untuk menginstal seluruh dependencies API:

```bash
npm install
```

### 4.3 Konfigurasi Environment (Opsional)

Repository menyediakan file `api/.env.example` sebagai contoh konfigurasi environment.

Apabila ingin menggunakan konfigurasi environment sendiri, salin file tersebut menjadi `.env`.

Untuk pengguna Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Konfigurasi yang tersedia:

```env
PORT=3000
NODE_ENV=development
```

Keterangan:

| Variabel | Fungsi | Nilai Default |
|---|---|---|
| `PORT` | Menentukan port server API | `3000` |
| `NODE_ENV` | Menentukan environment aplikasi | `development` |

File `.env` tidak wajib dibuat karena aplikasi sudah menyediakan nilai default untuk variabel tersebut.

### 4.4 Menjalankan REST API

Setelah dependencies selesai diinstal, jalankan:

```bash
npm run dev
```

Apabila berhasil, server akan berjalan pada:

```text
http://localhost:3000
```

Alamat tersebut dapat dibuka melalui browser untuk melihat informasi endpoint API yang tersedia.

**Biarkan terminal pertama tetap berjalan** selama Web Admin digunakan.

## 5. Menjalankan Web Admin

Setelah REST API berhasil dijalankan, lanjutkan dengan menjalankan Web Admin melalui terminal kedua.

### 5.1 Masuk ke Direktori Web

Buka terminal baru dari direktori utama repository `REST-Rebels`, kemudian jalankan:

```bash
cd web
```

### 5.2 Instalasi Dependencies

Jalankan perintah berikut:

```bash
npm install
```

### 5.3 Konfigurasi Environment (Opsional)

Repository menyediakan file `web/.env.example` sebagai contoh konfigurasi environment.

Apabila ingin menggunakan konfigurasi sendiri, salin file tersebut menjadi `.env`.

Untuk pengguna Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Konfigurasi yang tersedia:

```env
VITE_API_BASE_URL=http://localhost:3000/api
VITE_USE_DUMMY_DATA=false
```

Keterangan:

| Variabel | Fungsi | Nilai Default |
|---|---|---|
| `VITE_API_BASE_URL` | Menentukan alamat REST API yang digunakan Web Admin | `http://localhost:3000/api` |
| `VITE_USE_DUMMY_DATA` | Menentukan penggunaan dummy data | `false` |

Dengan konfigurasi default tersebut, Web Admin menggunakan REST API lokal dan tidak menggunakan dummy data.

File `.env` tidak wajib dibuat karena aplikasi sudah menyediakan nilai default.

**Catatan:** Apabila konfigurasi environment diubah, jalankan ulang development server Web agar perubahan dapat diterapkan.

### 5.4 Menjalankan Web Admin

Jalankan perintah:

```bash
npm run dev
```

Vite akan menampilkan alamat lokal pada terminal. Secara default, Web Admin menggunakan:

```text
http://localhost:5173
```

Buka alamat tersebut melalui browser untuk mengakses Web Admin.

## 6. Mengakses Aplikasi

Untuk menjalankan aplikasi secara bersamaan, pastikan REST API dan Web Admin berjalan pada dua terminal yang berbeda.

| Komponen | Alamat |
|---|---|
| REST API | `http://localhost:3000` |
| Web Admin | `http://localhost:5173` |
| API Base URL | `http://localhost:3000/api` |

**Urutan menjalankan aplikasi:**

1. Jalankan REST API melalui terminal pertama.
2. Pastikan server API berhasil berjalan.
3. Jalankan Web Admin melalui terminal kedua.
4. Buka `http://localhost:5173` melalui browser.

Web Admin membutuhkan REST API yang aktif untuk melakukan komunikasi dan pertukaran data.

## 7. Database

Project menggunakan SQLite sebagai sistem manajemen database.

Informasi database:

- **Database:** SQLite.
- **Lokasi:** `api/database.sqlite`.
- **Inisialisasi struktur tabel:** `api/src/sql_scripts/init.sql`.
- **Pembuatan database:** SQLite akan membuat file database secara otomatis apabila file belum tersedia.
- **Inisialisasi tabel:** Dilakukan ketika REST API dijalankan.

Database `api/database.sqlite` sudah tersedia di repository sehingga tidak memerlukan proses pembuatan database secara manual setelah clone.

**Hal yang perlu diperhatikan:**

1. Project belum memiliki proses seed data otomatis.
2. Apabila database belum tersedia, tabel akan dibuat melalui proses inisialisasi saat API dijalankan.
3. Perubahan pada `init.sql` tidak otomatis memperbarui struktur tabel yang sudah ada karena project belum menggunakan mekanisme migration.
4. File `api/database.sqlite` dapat berubah ketika data aplikasi diperbarui. Periksa perubahan file tersebut sebelum melakukan commit agar data lokal tidak terunggah tanpa sengaja.

## 8. Troubleshooting

Berikut beberapa hal yang perlu diperiksa apabila project mengalami kendala saat dijalankan.

### 8.1 Perintah npm Tidak Dikenali

Apabila terminal menampilkan pesan bahwa `npm` tidak dikenali, pastikan Node.js sudah terinstal dengan benar dan tersedia pada PATH sistem.

Setelah instalasi Node.js, buka kembali terminal dan periksa versi Node.js serta npm.

### 8.2 Web Admin Tidak Terhubung ke REST API

Pastikan:

- REST API sudah berjalan.
- Server API menggunakan port `3000`.
- `VITE_API_BASE_URL` mengarah ke `http://localhost:3000/api`.
- `VITE_USE_DUMMY_DATA` bernilai `false`.

### 8.3 Port Sudah Digunakan

Apabila port `3000` atau `5173` sedang digunakan aplikasi lain, periksa aplikasi yang menggunakan port tersebut sebelum menjalankan kembali project.

### 8.4 Dependencies Gagal Diinstal

Periksa kembali versi Node.js dan npm. Pastikan versi Node.js memenuhi persyaratan instalasi project.

## 9. Aturan Kolaborasi GitHub

Untuk menjaga keteraturan pengembangan dan kolaborasi tim, setiap anggota diharapkan mengikuti aturan berikut:

- Gunakan branch masing-masing untuk mengembangkan fitur atau melakukan perbaikan.
- Buat Pull Request sebelum menggabungkan perubahan ke branch `main`.
- Jangan melakukan force push ke branch `main`.
- Jangan mengunggah folder `node_modules/`, folder `dist/`, atau file `.env`.
- Periksa perubahan pada `api/database.sqlite` sebelum melakukan commit.
- Pastikan perubahan telah diperiksa sebelum melakukan merge.

## 10. Dokumentasi Proyek

Dokumentasi perancangan dan analisis sistem tersedia pada direktori [`docs/`](docs/).

Dokumentasi yang tersedia meliputi:

- Entity Relationship Diagram (ERD).
- Flowchart sistem.
- Use Case Diagram.
- Arsitektur sistem.
- Laporan Project UTS.

Untuk melihat daftar dokumentasi secara lebih lengkap, silakan kunjungi [`docs/README.md`](docs/README.md).

---

**REST-Rebels Team**

MEDICARE CLINIC Project
