<<<<<<< HEAD
# REST API MediCare Clinic

REST API berbasis **Node.js (Express 5)** dan **SQLite** untuk mengelola data klinik: pasien, dokter, dan janji temu. Client seperti Postman, Web Admin, Mobile, atau Desktop mengirim request HTTP ke server, lalu server membaca atau mengubah data di database dan membalas dalam format JSON.

Setiap data diperlakukan sebagai *resource* dengan alamat sendiri, yaitu `/api/patients`, `/api/doctors`, dan `/api/appointments`. Method HTTP menentukan aksinya: `GET` membaca, `POST` menambah, `PUT` mengubah, dan `DELETE` menghapus.

> Dokumentasi ini mengikuti kode di folder `api/` setelah integrasi PR #8 (endpoint `GET /api/appointments/:id` dan koleksi Postman resmi). Bila kode berubah, perbarui dokumen ini bersamaan.

---

## Daftar Isi

1. [Teknologi](#teknologi)
2. [Struktur Proyek](#struktur-proyek)
3. [Instalasi dan Menjalankan](#instalasi-dan-menjalankan)
4. [Konfigurasi (.env)](#konfigurasi-env)
5. [Konvensi API](#konvensi-api)
6. [Ringkasan Endpoint](#ringkasan-endpoint)
7. [Pasien](#pasien-apipatients)
8. [Dokter](#dokter-apidoctors)
9. [Janji Temu](#janji-temu-apiappointments)
10. [Kode Status dan Error](#kode-status-dan-error)
11. [Panduan Postman](#panduan-postman)
12. [Troubleshooting](#troubleshooting)
13. [Batasan yang Diketahui](#batasan-yang-diketahui)

---

## Teknologi

| Komponen | Keterangan |
|---|---|
| Runtime | Node.js 18 atau lebih baru |
| Framework | Express `^5.3.0` |
| Database | SQLite melalui paket `sqlite3` `^6.0.1`, file `database.sqlite` |
| Middleware | `cors`, `express.json()`, `express.urlencoded()` |
| Konfigurasi | `dotenv` `^18.0.8` |
| Pengembangan | `nodemon` (restart otomatis) |
| Helper database | `src/middlewares_helpers/sqlite3_helpers.js` (`dbRun`, `dbGet`, `dbAll`) |

## Struktur Proyek

```
api/
├── .env.example                 # contoh konfigurasi
├── .gitignore
├── README.md
├── REST.code-workspace
├── database.sqlite              # dibuat otomatis saat server pertama kali jalan
├── package.json
├── package-lock.json
├── server.js                    # entry point: middleware, route, root route, 404
├── postman/
│   └── MediCare-Clinic-API.postman_collection.json   # koleksi Postman resmi (v2.1)
└── src/
    ├── config/
    │   └── database.js          # koneksi SQLite dan inisialisasi skema
    ├── controllers/
    │   ├── AppointmentController.js
    │   ├── DoctorControllers.js
    │   └── PatientsControllers.js
    ├── middlewares_helpers/
    │   └── sqlite3_helpers.js
    ├── models/
    │   ├── AppointmentModel.js
    │   ├── DoctorModels.js
    │   └── PatientsModels.js
    ├── routes/
    │   ├── AppointmentRoutes.js
    │   ├── DoctorRoutes.js
    │   ├── PatientsRoutes.js
    │   └── test.js
    └── sql_scripts/
        └── init.sql             # skema tabel (CREATE TABLE IF NOT EXISTS)
```

Alurnya: `routes` menerima request → `controllers` memvalidasi dan menyusun response → `models` menjalankan query SQL lewat helper.

## Instalasi dan Menjalankan

```bash
# 1. Masuk ke folder API
cd api

# 2. Pasang dependensi sesuai package-lock.json
npm ci

# 3. (Opsional) Salin konfigurasi, lalu ubah bila perlu
cp .env.example .env

# 4a. Mode pengembangan (restart otomatis dengan nodemon)
npm run dev

# 4b. Atau tanpa nodemon
npm start
```

Bila `npm ci` gagal karena `package-lock.json` tidak cocok, pakai `npm install`.

**Tanda server berhasil berjalan.** Terminal menampilkan kurang lebih:

```
◇ injected env (2) from .env
Menghubungkan ke database...
✅ Terhubung ke SQLite: <path-ke-proyek>\api\database.sqlite
🚀 Server berjalan di: http://localhost:3000
```

Baris pertama berasal dari `dotenv`; angkanya adalah jumlah variabel yang dibaca dari `.env` (0 bila file `.env` tidak ada).

**Uji cepat.** Buka `http://localhost:3000` di browser atau Postman. Server membalas pesan `🚀 Clinic appointment API is running` beserta daftar endpoint.

**Database.** Saat start, server menjalankan `src/sql_scripts/init.sql`. Bila `database.sqlite` belum ada, file itu dibuat dengan tabel kosong. Bila sudah ada, tabel yang ada **tidak diubah**, karena skrip memakai `CREATE TABLE IF NOT EXISTS`.

**Bila gagal start:**
- Koneksi ke file database gagal → terminal menampilkan `❌ Gagal konek SQLite: ...` dan proses berhenti.
- Skrip `init.sql` gagal → terminal menampilkan `❌ Gagal menyalakan server karena error:` diikuti detail error, dan server tidak menerima request.

**Menghentikan server:** tekan `Ctrl + C` di terminal.

## Konfigurasi (.env)
=======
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
>>>>>>> c5fc9feed5e4ea4551b295301c949e6dc8f621e5

```env
PORT=3000
NODE_ENV=development
```

<<<<<<< HEAD
| Variabel | Default | Keterangan |
|---|---|---|
| `PORT` | `3000` | Port server |
| `NODE_ENV` | – | Bila `production`, detail error 500 **pada endpoint pasien** disembunyikan (`error: null`). Endpoint dokter dan janji temu tetap menampilkan detail error. |

## Konvensi API

**Base URL:** `http://localhost:3000/api`

**Header untuk request yang memakai body:**

```
Content-Type: application/json
```

Server juga menerima `application/x-www-form-urlencoded`, tetapi dokumentasi ini memakai JSON.

**Format response berhasil**

```json
{
  "success": true,
  "message": "Pesan keberhasilan",
  "data": {}
}
```

**Format response gagal**

```json
{
  "success": false,
  "message": "Pesan kesalahan",
  "error": "Detail kesalahan atau null"
}
```

**Endpoint tidak ditemukan (404)**

```json
{
  "success": false,
  "message": "Endpoint tidak ditemukan"
}
```

**Root route `GET /`** berada di luar prefix `/api` dan **tidak** memakai format `success/message/data`:

```json
{
  "message": "🚀 Clinic appointment API is running",
  "endpoints": {
    "GET    /api/appointments": "Ambil semua jadwal janji temu",
    "GET    /api/appointments/filter": "Ambil janji temu dengan filter ?date=&status=&doctor_id=&search=",
    "...": "..."
  }
}
```

Semua endpoint detail, ubah, dan hapus memakai **id angka** pada URL, bukan nama.

## Ringkasan Endpoint

| Resource | Method | Path | Fungsi |
|---|---|---|---|
| Root | GET | `/` | Pesan server berjalan dan daftar endpoint |
| Pasien | GET | `/api/patients` | Semua pasien |
| Pasien | GET | `/api/patients/:id` | Pasien berdasarkan id |
| Pasien | GET | `/api/patients/name/:name` | Cari pasien berdasarkan sebagian nama |
| Pasien | POST | `/api/patients` | Tambah pasien |
| Pasien | PUT | `/api/patients/:id` | Ubah pasien (ganti seluruh data) |
| Pasien | DELETE | `/api/patients/:id` | Hapus pasien |
| Dokter | GET | `/api/doctors` | Semua dokter |
| Dokter | GET | `/api/doctors/:id` | Dokter berdasarkan id |
| Dokter | POST | `/api/doctors` | Tambah dokter |
| Dokter | PUT | `/api/doctors/:id` | Ubah dokter |
| Dokter | DELETE | `/api/doctors/:id` | Hapus dokter |
| Janji temu | GET | `/api/appointments` | Semua janji temu |
| Janji temu | GET | `/api/appointments/filter` | Filter janji temu |
| Janji temu | GET | `/api/appointments/:id` | Janji temu berdasarkan id |
| Janji temu | POST | `/api/appointments` | Buat janji temu |
| Janji temu | PUT | `/api/appointments/:id` | Ubah **status** janji temu |
| Janji temu | DELETE | `/api/appointments/:id` | Hapus janji temu |

`GET /api/test` ada di kode, tetapi selalu membalas **500** karena tabel `test_logs` tidak ada. Endpoint ini tidak dipakai.

**Belum tersedia:** mengubah data janji temu selain status, method `PATCH`, dan endpoint dashboard. Request ke path yang tidak ada dibalas 404 `Endpoint tidak ditemukan`.

---

## Pasien (`/api/patients`)

### Model data

| Field | Tipe | Wajib (API) | Keterangan |
|---|---|---|---|
| `id` | integer | – | Primary key, dibuat otomatis |
| `name` | string | Ya | Spasi di awal dan akhir dihapus. Nama boleh sama dengan pasien lain |
| `phone` | string | Ya | Angka juga diterima dan disimpan sebagai teks |
| `gender` | string | Ya | Hanya `L` atau `P` |
| `birth_date` | string | Tidak | `YYYY-MM-DD` dan harus tanggal yang benar-benar ada |
| `address` | string | Tidak | Harus teks; teks kosong disimpan sebagai `null` |

Di database `gender` boleh kosong, tetapi API mewajibkannya.

### Validasi (POST dan PUT)

| Kondisi | `error` |
|---|---|
| Body tidak ada atau bukan JSON | `Body request kosong. Pastikan Content-Type: application/json` |
| `name` kosong atau bukan teks | `name wajib diisi` |
| `phone` kosong | `phone wajib diisi` |
| `gender` bukan `L` atau `P` | `gender wajib diisi dengan nilai L atau P` |
| `birth_date` salah format atau tanggal tidak ada (mis. `2023-02-30`) | `birth_date harus berformat YYYY-MM-DD yang valid` |
| `address` bukan teks | `address harus berupa teks` |
| `id` di URL bukan bilangan bulat positif | `id harus berupa bilangan bulat positif` |

Semua kasus di atas dibalas **400** dengan `message` = `Validasi gagal`. Validasi berhenti pada kesalahan pertama.

### GET `/api/patients`

Semua pasien, diurutkan dari `id` terbesar.

**200 OK**

```json
{
  "success": true,
  "message": "Berhasil mengambil semua data pasien",
  "data": [
    {
      "id": 1,
      "name": "Budi Santoso",
      "phone": "081234567890",
      "birth_date": "1995-04-12",
      "gender": "L",
      "address": "Jl. Merdeka No. 10, Medan"
    }
  ]
}
```

### GET `/api/patients/:id`

| Status | Kondisi | `message` | `error` |
|---|---|---|---|
| 200 | Ditemukan (`data` berupa objek) | `Berhasil mengambil data pasien` | – |
| 400 | `id` bukan bilangan bulat positif | `Validasi gagal` | `id harus berupa bilangan bulat positif` |
| 404 | `id` tidak ada | `Data pasien tidak ditemukan` | `null` |

### GET `/api/patients/name/:name`

Pencarian sebagian nama, tidak membedakan huruf besar dan kecil, diurutkan A–Z. Contoh: `/api/patients/name/budi` menemukan "Budi Santoso" dan "Andi Budiman".

| Status | Kondisi | `message` |
|---|---|---|
| 200 | Ada hasil (`data` berupa array) | `Berhasil mengambil data pasien` |
| 404 | Tidak ada hasil | `Data pasien tidak ditemukan` |

### POST `/api/patients`

```json
{
  "name": "Budi Santoso",
  "phone": "081234567890",
  "gender": "L",
  "birth_date": "1995-04-12",
  "address": "Jl. Merdeka No. 10, Medan"
}
```

Body minimal: `name`, `phone`, `gender`.

**201 Created**

```json
{
  "success": true,
  "message": "Data pasien berhasil ditambahkan",
  "data": {
    "id": 1,
    "name": "Budi Santoso",
    "phone": "081234567890",
    "birth_date": "1995-04-12",
    "gender": "L",
    "address": "Jl. Merdeka No. 10, Medan"
  }
}
```

**400 Bad Request** (contoh `gender` salah)

```json
{
  "success": false,
  "message": "Validasi gagal",
  "error": "gender wajib diisi dengan nilai L atau P"
}
```

Pelanggaran constraint database dibalas **409** dengan `message` = `Data bentrok dengan data yang sudah ada`.

### PUT `/api/patients/:id`

PUT **mengganti seluruh data**. `name`, `phone`, dan `gender` wajib dikirim ulang. `birth_date` dan `address` yang tidak dikirim menjadi `null`.

```json
{
  "name": "Budi Santoso",
  "phone": "081298765432",
  "gender": "L",
  "birth_date": "1995-04-12",
  "address": "Jl. Sudirman No. 5, Medan"
}
```

| Status | Kondisi | `message` |
|---|---|---|
| 200 | Berhasil (`data` berisi pasien terbaru) | `Data pasien berhasil diupdate` |
| 400 | `id` atau body tidak valid | `Validasi gagal` |
| 404 | `id` tidak ada | `Data pasien tidak ditemukan` |
| 409 | Pelanggaran constraint database | `Data bentrok dengan data yang sudah ada` |

### DELETE `/api/patients/:id`

Hapus permanen.

| Status | Kondisi | `message` |
|---|---|---|
| 200 | Berhasil (`data` = `null`) | `Data pasien berhasil dihapus secara permanen` |
| 400 | `id` bukan bilangan bulat positif | `Validasi gagal` |
| 404 | `id` tidak ada | `Data pasien tidak ditemukan` |

Pasien yang masih punya janji temu **tetap terhapus**, karena foreign key belum ditegakkan. Janji temunya tertinggal dengan `patientname` bernilai `null`.

### Error server

**500** dengan `message` = `Server Error`. `error` berisi detail, kecuali saat `NODE_ENV=production` (`null`).

---

## Dokter (`/api/doctors`)

### Model data

| Field | Tipe | Wajib | Keterangan |
|---|---|---|---|
| `id` | integer | – | Primary key, dibuat otomatis |
| `name` | string | Ya | Nama dokter |
| `email` | string | Ya | **Unik**; format email tidak diperiksa |
| `phone` | string | Tidak | Tanpa validasi format |
| `str_number` | string | Ya | Nomor STR; angka juga diterima dan disimpan sebagai teks |

### Validasi

| Field | POST | PUT | `error` |
|---|---|---|---|
| `name` | Wajib, tidak boleh kosong | Wajib, tidak boleh kosong | POST: `name wajib diisi` · PUT: `nama wajib diisi` |
| `email` | Wajib, tidak boleh kosong | Wajib | `email wajib diisi` |
| `str_number` | Wajib, tidak boleh kosong | Wajib | `str_number wajib diisi` |
| `phone` | Opsional | Opsional | – |

Validasi yang gagal dibalas **400** dengan `message` = `Validasi gagal`.

> Endpoint dokter belum memeriksa body kosong. Request POST atau PUT tanpa body JSON dibalas **500** (`Cannot destructure property 'name' of 'req.body' as it is undefined.`). Selalu kirim header `Content-Type: application/json`.

### GET `/api/doctors`

Semua dokter, diurutkan dari `id` terbesar.

**200 OK**

```json
{
  "success": true,
  "message": "Berhasil mengambil semua data dokter klinik",
  "data": [
    {
      "id": 1,
      "name": "dr. Siti Aminah",
      "email": "siti.aminah@klinik.com",
      "phone": "081311112222",
      "str_number": "1234567890123456"
    }
  ]
}
```

### GET `/api/doctors/:id`

| Status | Kondisi | `message` |
|---|---|---|
| 200 | Ditemukan | `Berhasil mengambil data dokter` |
| 404 | `id` tidak ada, termasuk bila `id` berisi huruf atau nama | `Data dokter tidak ditemukan` |

### POST `/api/doctors`

```json
{
  "name": "dr. Siti Aminah",
  "email": "siti.aminah@klinik.com",
  "phone": "081311112222",
  "str_number": "1234567890123456"
}
```

**201 Created** dengan `message` = `Dokter berhasil dibuat` dan `data` berisi dokter baru. Bila `phone` tidak dikirim, nilainya `null`.

**409 Conflict** (email sudah dipakai)

```json
{
  "success": false,
  "message": "Data bentrok dengan data yang sudah ada",
  "error": "email sudah dipakai dokter lain"
}
```

### PUT `/api/doctors/:id`

Gunakan **id** pada URL. `PUT /api/doctors/dr.Siti` dibalas 404.

`name`, `email`, dan `str_number` wajib dikirim. `phone` yang tidak dikirim mempertahankan nilai lama; `phone: null` mengosongkannya.

| Status | Kondisi | `message` |
|---|---|---|
| 200 | Berhasil (`data` berisi dokter terbaru) | `Data dokter berhasil diupdate` |
| 400 | `name`, `email`, atau `str_number` tidak dikirim | `Validasi gagal` |
| 404 | `id` tidak ada | `Data dokter tidak ditemukan` |
| 409 | Email sudah dipakai dokter lain | `Data bentrok dengan data yang sudah ada` |

### DELETE `/api/doctors/:id`

| Status | Kondisi | `message` |
|---|---|---|
| 200 | Berhasil (`data` = `null`) | `Data dokter berhasil dihapus secara permanen` |
| 404 | `id` tidak ada | `Data dokter tidak ditemukan` |

Dokter yang masih punya janji temu **tetap terhapus** (foreign key belum ditegakkan). Janji temunya tertinggal dengan `doctorname` bernilai `null`.

### Error server

**500** dengan `message` = `Server Error` dan `error` berisi detail (juga saat `NODE_ENV=production`).

---

## Janji Temu (`/api/appointments`)

### Nilai status

Database yang sedang dipakai hanya menerima tiga nilai:

| Nilai | Keterangan |
|---|---|
| `Menunggu Konfirmasi` | Nilai awal bila `status` tidak dikirim |
| `Dikonfirmasi` | – |
| `Dibatalkan` | – |

`src/sql_scripts/init.sql` memakai tiga nilai yang sama, jadi database yang baru dibuat dan database yang sudah ada menerima nilai yang sama. Nilai lain, misalnya `Selesai`, `Menunggu`, `Dipanggil`, `Confirmed`, atau `Cancelled`, ditolak dengan 500. Perubahan daftar status menunggu keputusan tim dan memerlukan migrasi database.

### Bentuk data pada response

Semua endpoint janji temu membalas objek dengan bentuk yang sama, diurutkan dari `Queue` terbesar:

```json
{
  "Queue": 1,
  "appointment_date": "2026-11-10",
  "appointment_time": "09:00",
  "status": "Menunggu Konfirmasi",
  "complaint": "Demam tinggi",
  "patients_id": 1,
  "doctors_id": "1",
  "patientname": "Budi Santoso",
  "doctorname": "dr. Siti Aminah"
}
```

| Field | Keterangan |
|---|---|
| `Queue` | **Id janji temu** (`appointments.id`), bukan nomor antrean harian. Pakai nilai ini untuk GET detail, PUT, dan DELETE |
| `appointment_date` | Tanggal (`YYYY-MM-DD`) |
| `appointment_time` | Jam, contoh `09:00` |
| `status` | Lihat tabel nilai status |
| `complaint` | Keluhan pasien |
| `patients_id` | Id pasien |
| `doctors_id` | Id dokter. Kolomnya bertipe TEXT, jadi nilainya bisa terkirim sebagai teks (`"1"`). Client sebaiknya mengubahnya ke angka |
| `patientname` | Nama pasien dari `LEFT JOIN`; `null` bila pasien sudah tidak ada |
| `doctorname` | Nama dokter dari `LEFT JOIN`; `null` bila dokter sudah tidak ada |

Kolom `created_at` dan kolom `Queue` asli di tabel (selalu kosong) tidak dikirim.

### GET `/api/appointments`

**200 OK** dengan `message` = `Berhasil mengambil semua data janji temu klinik` dan `data` berupa array.

### GET `/api/appointments/filter`

Semua parameter opsional dan digabung dengan AND.

| Parameter | Keterangan |
|---|---|
| `date` | Tanggal persis (`YYYY-MM-DD`) |
| `status` | Salah satu nilai status. Nilai `Semua status` diabaikan |
| `doctor_id` | Id dokter. Nilai `Semua dokter` diabaikan |
| `search` | Sebagian **nama pasien** atau **nomor HP pasien** |

```
GET /api/appointments/filter?date=2026-11-10&status=Dikonfirmasi&doctor_id=1
GET /api/appointments/filter?search=Budi
```

**200 OK** dengan `message` = `Berhasil mengambil data janji temu berdasarkan filter`. Bila tidak ada yang cocok, `data` berupa `[]`, bukan 404. Filter dengan nilai status yang tidak ada (mis. `Menunggu`) juga membalas `[]`.

### GET `/api/appointments/:id`

Satu janji temu berdasarkan id, yaitu nilai `Queue` dari response lain. Contoh: `GET /api/appointments/1`.

| Status | Kondisi | `message` |
|---|---|---|
| 200 | Ditemukan (`data` berupa satu objek dengan bentuk yang sama seperti daftar) | `Berhasil mengambil data janji temu` |
| 404 | `id` tidak ada, termasuk bila `id` berisi huruf | `Janji temu tidak ditemukan` |

```json
{
  "success": true,
  "message": "Berhasil mengambil data janji temu",
  "data": {
    "Queue": 1,
    "appointment_date": "2026-11-10",
    "appointment_time": "09:00",
    "status": "Menunggu Konfirmasi",
    "complaint": "Demam tinggi",
    "patients_id": 1,
    "doctors_id": "1",
    "patientname": "Budi Santoso",
    "doctorname": "dr. Siti Aminah"
  }
}
```

### POST `/api/appointments`

```json
{
  "patients_id": 1,
  "doctors_id": 1,
  "appointment_date": "2026-11-10",
  "appointment_time": "09:00",
  "complaint": "Demam tinggi"
}
```

| Field | Wajib | Diperiksa oleh | Bila kosong |
|---|---|---|---|
| `patients_id` | Ya | API | 400 `patient_id wajib diisi dengan angka` |
| `doctors_id` | Ya | API | 400 `doctor_id wajib diisi dengan angka` |
| `appointment_date` | Ya | API (hanya tidak kosong) | 400 `appointment_date wajib diisi (format: YYYY-MM-DD)` |
| `appointment_time` | Ya | Database saja | **500** `NOT NULL constraint failed: appointments.appointment_time` |
| `complaint` | Ya | Database saja | **500** `NOT NULL constraint failed: appointments.complaint` |
| `status` | Tidak | Database | Bila dikirim dengan nilai di luar tabel status: **500** |

Format tanggal dan jam belum diperiksa. Keberadaan pasien dan dokter juga belum diperiksa: id yang tidak ada tetap diterima (201) dengan `patientname` dan `doctorname` bernilai `null`.

**201 Created**

```json
{
  "success": true,
  "message": "Janji temu berhasil dijadwalkan",
  "data": {
    "Queue": 1,
    "appointment_date": "2026-11-10",
    "appointment_time": "09:00",
    "status": "Menunggu Konfirmasi",
    "complaint": "Demam tinggi",
    "patients_id": 1,
    "doctors_id": "1",
    "patientname": "Budi Santoso",
    "doctorname": "dr. Siti Aminah"
  }
}
```

Request tanpa body JSON dibalas **500**, sama seperti endpoint dokter.

### PUT `/api/appointments/:id`

Hanya mengubah **status**. Field lain di body diabaikan. `:id` adalah nilai `Queue`.

```json
{
  "status": "Dikonfirmasi"
}
```

| Status | Kondisi | `message` |
|---|---|---|
| 200 | Berhasil (`data` berisi janji temu terbaru) | `Status berhasil diupdate` |
| 400 | `status` kosong atau tidak dikirim | `Validasi gagal` |
| 404 | `id` tidak ada | `janji temu tidak ditemukan` |
| 500 | `status` di luar tabel nilai status | `Server Error` |

Pesan error 400 menyebut contoh `Confirmed / Cancelled`, tetapi kedua nilai itu ditolak database. Pakai nilai dari tabel status.

### DELETE `/api/appointments/:id`

| Status | Kondisi | `message` |
|---|---|---|
| 200 | Berhasil (`data` = `null`) | `Data janji temu berhasil dihapus secara permanen` |
| 404 | `id` tidak ada | `Janji temu tidak ditemukan` |

### Error server

**500** dengan `message` = `Server Error` dan `error` berisi detail dari SQLite.

---

## Kode Status dan Error

| Kode | Arti | Kapan terjadi |
|---|---|---|
| 200 | OK | GET, PUT, dan DELETE berhasil |
| 201 | Created | POST berhasil |
| 400 | Bad Request | Validasi gagal: field wajib kosong, `gender` salah, tanggal lahir salah, `id` pasien bukan angka positif, `status` kosong |
| 404 | Not Found | Id tidak ada, pencarian nama pasien tanpa hasil, atau path tidak dikenal (`Endpoint tidak ditemukan`) |
| 409 | Conflict | Pasien: pelanggaran constraint database. Dokter: email sudah dipakai |
| 500 | Internal Server Error | Kesalahan server atau database. Juga terjadi pada kasus validasi yang belum ditangani API (lihat tabel berikut) |

**Kasus yang saat ini berakhir 500, bukan 400:**

| Kasus | Endpoint |
|---|---|
| Body JSON tidak dikirim | POST/PUT dokter, POST janji temu |
| `appointment_time` atau `complaint` tidak dikirim | POST janji temu |
| `status` di luar nilai yang sah | POST dan PUT janji temu |
| Constraint database selain email | Dokter dan janji temu |
| `GET /api/test` | Tabel `test_logs` tidak ada |

## Panduan Postman

Koleksi resmi ada di `postman/MediCare-Clinic-API.postman_collection.json` (format Postman Collection v2.1).

**Memakai di Postman**

1. Jalankan API (`npm run dev`).
2. Di Postman: **Import** → pilih file koleksi di atas.
3. Bila API tidak berjalan di `http://localhost:3000/api`, ubah variabel koleksi `base_url`.
4. Jalankan koleksi dengan **Run collection**, atau jalankan request satu per satu **sesuai urutan folder**.

**Isi koleksi (21 request, masing-masing dengan test)**

| Folder | Request |
|---|---|
| 1. Pasien | Ambil semua, tambah, ambil berdasarkan id, cari berdasarkan nama, ubah, tambah tidak valid (400) |
| 2. Dokter | Ambil semua, tambah, ambil berdasarkan id, ubah, tambah dengan email ganda (409) |
| 3. Janji Temu | Ambil semua, buat, ambil berdasarkan id, ambil id yang tidak ada (404), filter, ubah status, ubah status tanpa nilai (400) |
| 4. Bersihkan Data Uji | Hapus janji temu, pasien, dan dokter yang dibuat koleksi ini |

- Request POST menyimpan id baru ke variabel koleksi (`patient_id`, `doctor_id`, `appointment_id`), jadi tidak ada id yang di-hardcode.
- Email dan No. STR dokter uji memakai `{{$timestamp}}`, sehingga koleksi bisa dijalankan berulang tanpa 409.
- Koleksi menulis lalu menghapus data uji. Jalankan pada database uji bila tidak ingin `id` di database utama ikut bertambah.

**Menjalankan dari terminal dengan Newman**

```bash
npx newman run postman/MediCare-Clinic-API.postman_collection.json --env-var base_url=http://localhost:3000/api
```

## Troubleshooting

| Gejala | Penyebab dan solusi |
|---|---|
| Terminal menampilkan `Server berjalan`, tetapi request ke port itu dibalas server lain atau Web menampilkan data asing | Port sudah dipakai proses lain (misalnya API versi lama). Express 5 tetap mencetak pesan berhasil. Hentikan proses lama atau ubah `PORT` di `.env` |
| Web menampilkan "Server tidak dapat dihubungi" | API belum dijalankan. Jalankan `npm run dev` di folder `api` |
| 404 `Janji temu tidak ditemukan` pada `GET /api/appointments/:id` | Id tidak ada. Ambil id dari field `Queue` pada `GET /api/appointments` |
| 404 pada `PUT /api/doctors/...` | Pakai id angka, bukan nama |
| 500 saat membuat janji temu | `appointment_time` atau `complaint` tidak dikirim, atau `status` bernilai tidak sah |
| 500 saat mengubah status | Nilai status harus `Menunggu Konfirmasi`, `Dikonfirmasi`, atau `Dibatalkan` |
| 500 `Cannot destructure property ... of 'req.body'` | Body JSON tidak terkirim. Periksa header `Content-Type: application/json` dan tab Body di Postman |
| 409 saat tambah atau ubah dokter | Email sudah dipakai dokter lain |
| 500 pada `GET /api/test` | Normal untuk saat ini; tabel `test_logs` tidak ada |

## Batasan yang Diketahui

Batasan berikut ada di kode saat ini. Perubahannya menunggu keputusan tim (lihat dokumen *Keputusan Data Model MediCare*).

- Foreign key tidak ditegakkan (`PRAGMA foreign_keys` nonaktif). Janji temu bisa menunjuk pasien atau dokter yang tidak ada, dan menghapus pasien atau dokter meninggalkan janji temu tanpa pemilik.
- `Queue` adalah id janji temu, bukan nomor antrean harian per dokter.
- Nilai status janji temu (`Menunggu Konfirmasi`, `Dikonfirmasi`, `Dibatalkan`) belum final. Web Admin masih memakai nilai status lain, sehingga badge status, filter status, dan halaman antrean di Web belum menampilkan status dengan benar.
- `PUT /api/appointments/:id` hanya mengubah status; data janji temu lain tidak bisa diubah.
- `GET /api/appointments/:id` belum memvalidasi id: id berupa huruf dibalas 404, bukan 400.
- `status` dari body POST diterima apa adanya.
- Format tanggal dan jam janji temu belum divalidasi.
- `doctors_id` bisa terkirim sebagai teks.
- Endpoint dashboard dan autentikasi belum ada.
=======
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
>>>>>>> c5fc9feed5e4ea4551b295301c949e6dc8f621e5
