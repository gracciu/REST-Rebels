# REST API – Manajemen Pasien, Dokter & Janji Temu

REST API berbasis **Node.js (Express)** dan **SQLite** untuk mengelola data klinik, yaitu pasien, dokter, dan janji temu (appointment). API ini bekerja lewat protokol HTTP: client seperti Postman, aplikasi web, atau aplikasi mobile mengirim request ke server, lalu server membaca atau mengubah data di database dan membalas dalam format JSON.

Setiap data (pasien, dokter, janji temu) diperlakukan sebagai *resource* dengan alamat URL sendiri, misalnya `/api/patients`, `/api/doctors`, dan `/api/appointments`. Aksi terhadap resource ditentukan oleh method HTTP: `GET` untuk membaca, `POST` untuk menambah, `PUT` untuk mengubah, dan `DELETE` untuk menghapus. Hasil setiap request dilaporkan lewat kode status HTTP (200, 201, 400, 404, 409, 500) dan format response yang seragam, sehingga mudah dibaca dan ditangani oleh client.

Dokumentasi ini berisi cara menjalankan server, daftar endpoint beserta contoh request dan response, aturan validasi, serta panduan pengujian dengan Postman.
---

## Daftar Isi

1. [Teknologi](#teknologi)
2. [Struktur Proyek](#struktur-proyek)
3. [Instalasi & Menjalankan](#instalasi--menjalankan)
4. [Konfigurasi (.env)](#konfigurasi-env)
5. [Konvensi API](#konvensi-api)
6. [Endpoint Test](#1-test)
7. [Endpoint Pasien](#2-pasien-apipatients)
8. [Endpoint Dokter](#3-dokter-apidoctors)
9. [Endpoint Janji Temu](#4-janji-temu-apiappointments)
10. [Kode Status & Error](#kode-status--error)
11. [Panduan Postman](#panduan-postman)

---

## Teknologi

| Komponen | Keterangan |
|---|---|
| Runtime | Node.js |
| Framework | Express |
| Database | SQLite (`database.sqlite`) |
| Middleware | `cors`, `express.json`, `dotenv` |
| Helper DB | `sqlite3_helpers.js` (`dbRun`, `dbGet`, `dbAll`) |

## Struktur Proyek

```
REST/
├── .env.example
├── .gitignore
├── database.sqlite
├── package.json
├── package-lock.json
├── server.js
└── src/
    ├── config/
    │   └── database.js
    ├── controllers/
    │   ├── AppointmentController.js
    │   ├── DoctorControllers.js
    │   └── PatientsController.js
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
        └── init.sql
```

## Menjalankan Server

### Prasyarat
- Node.js sudah terinstal
- Dependensi sudah terinstal dengan `npm install`

### Mode Development
```bash
npm run dev
```

Perintah ini menjalankan `nodemon server.js`, sehingga server restart otomatis setiap ada perubahan file.

### Indikator Server Berhasil Berjalan
Jika berhasil, terminal akan menampilkan:

```
Menghubungkan ke database...
✅ Terhubung ke SQLite: <path-ke-proyek>/database.sqlite
🚀 Server berjalan di: http://localhost:3000
```

Artinya:
- **Terhubung ke SQLite**: database berhasil diinisialisasi.
- **Server berjalan di ...**: API siap menerima request.

Port default adalah `3000`. Untuk mengubahnya, tambahkan `PORT` di file `.env`:

```
PORT=5000
```

### Menguji Server
Buka `http://localhost:3000` di browser atau Postman. Respons yang diharapkan:

```json
{
  "message": "🚀 Clinic appointment API is running",
  "endpoints": { ... }
}
```

### Jika Gagal
Terminal akan menampilkan:

```
❌ Gagal menyalakan server karena error:
```

diikuti detail error. Periksa konfigurasi database dan file `.env`.

### Menghentikan Server
Tekan `Ctrl + C` di terminal.

### Ringkasan Seluruh Endpoint

| Resource | Method | Path | Fungsi |
|---|---|---|---|
| Pasien | GET | `/api/patients` | Semua pasien |
| Pasien | GET | `/api/patients/:id` | Pasien berdasarkan id |
| Pasien | GET | `/api/patients/name/:name` | Cari pasien berdasarkan nama |
| Pasien | POST | `/api/patients` | Tambah pasien |
| Pasien | PUT | `/api/patients/:id` | Ubah pasien |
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
| Janji temu | PUT | `/api/appointments/:id` | Ubah status janji temu |
| Janji temu | DELETE | `/api/appointments/:id` | Hapus janji temu |

---

## 1. Pasien (`/api/patients`)

### Model Data

| Field | Tipe | Wajib | Keterangan |
|---|---|---|---|
| `id` | integer | – | Primary key, otomatis (autoincrement) |
| `name` | string | Ya | Nama pasien (spasi di awal/akhir dihapus) |
| `phone` | string | Ya | Nomor telepon (angka juga diterima dan diubah menjadi teks) |
| `gender` | string | Ya | Hanya `L` (laki-laki) atau `P` (perempuan) |
| `birth_date` | string | Tidak | Tanggal lahir, format `YYYY-MM-DD` dan harus tanggal yang valid |
| `address` | string | Tidak | Alamat, harus berupa teks |

### Aturan Validasi (POST dan PUT)

| Field | Aturan | Pesan error (`error`) |
|---|---|---|
| body | Harus berupa JSON | `Body request kosong. Pastikan Content-Type: application/json` |
| `name` | Teks, tidak boleh kosong | `name wajib diisi` |
| `phone` | Teks atau angka, tidak boleh kosong | `phone wajib diisi` |
| `gender` | `L` atau `P` | `gender wajib diisi dengan nilai L atau P` |
| `birth_date` | Opsional; jika diisi harus `YYYY-MM-DD` valid (mis. `2023-02-30` ditolak) | `birth_date harus berformat YYYY-MM-DD yang valid` |
| `address` | Opsional; jika diisi harus teks | `address harus berupa teks` |

Validasi yang gagal mengembalikan **400** dengan `message` = `Validasi gagal`.

### 2.1 Ambil Semua Pasien

`GET /api/patients`

Data diurutkan dari `id` terbesar (terbaru lebih dulu).

**Response – 200 OK**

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

### 2.2 Ambil Pasien Berdasarkan ID

`GET /api/patients/:id`

Contoh: `GET /api/patients/1`

| Status | Kondisi | `message` | `error` |
|---|---|---|---|
| 200 | Ditemukan | `Berhasil mengambil data pasien` | – |
| 400 | `id` bukan bilangan bulat positif | `Validasi gagal` | `id harus berupa bilangan bulat positif` |
| 404 | `id` tidak ada | `Data pasien tidak ditemukan` | `null` |

### 2.3 Cari Pasien Berdasarkan Nama

`GET /api/patients/name/:name`

Pencarian **parsial** (mengandung kata yang dicari), hasil diurutkan berdasarkan nama A–Z. Contoh: `GET /api/patients/name/Budi` juga menemukan "Budi Santoso" dan "Andi Budiman".

| Status | Kondisi | `message` |
|---|---|---|
| 200 | Ada hasil (data berupa array) | `Berhasil mengambil data pasien` |
| 400 | `name` kosong | `Validasi gagal` |
| 404 | Tidak ada hasil | `Data pasien tidak ditemukan` |

### 2.4 Tambah Pasien

`POST /api/patients`

**Body**

```json
{
  "name": "Budi Santoso",
  "phone": "081234567890",
  "gender": "L",
  "birth_date": "1995-04-12",
  "address": "Jl. Merdeka No. 10, Medan"
}
```

**Response – 201 Created**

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

**Response – 400 Bad Request** (contoh `gender` salah)

```json
{
  "success": false,
  "message": "Validasi gagal",
  "error": "gender wajib diisi dengan nilai L atau P"
}
```

Jika terjadi pelanggaran constraint database (UNIQUE/NOT NULL), API mengembalikan **409** dengan `message` = `Data bentrok dengan data yang sudah ada`.

### 2.5 Ubah Pasien

`PUT /api/patients/:id`

`PUT` bersifat **penggantian penuh**: semua field wajib (`name`, `phone`, `gender`) harus dikirim ulang. Field opsional (`birth_date`, `address`) yang tidak dikirim akan menjadi `null`.

**Body**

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
| 200 | Berhasil (data berisi pasien terbaru) | `Data pasien berhasil diupdate` |
| 400 | `id` atau body tidak valid | `Validasi gagal` |
| 404 | `id` tidak ada | `Data pasien tidak ditemukan` |
| 409 | Pelanggaran constraint database | `Data bentrok dengan data yang sudah ada` |

### 2.6 Hapus Pasien

`DELETE /api/patients/:id`

Data dihapus **permanen**.

| Status | Kondisi | `message` |
|---|---|---|
| 200 | Berhasil (`data` bernilai `null`) | `Data pasien berhasil dihapus secara permanen` |
| 400 | `id` bukan bilangan bulat positif | `Validasi gagal` |
| 404 | `id` tidak ada | `Data pasien tidak ditemukan` |

### Error Server (500)

Kesalahan tak terduga mengembalikan **500** dengan `message` = `Server Error`. Field `error` berisi detail kesalahan, kecuali saat `NODE_ENV=production` (nilainya `null`).

---

## 3. Dokter (`/api/doctors`)

### Model Data

| Field | Tipe | Wajib | Keterangan |
|---|---|---|---|
| `id` | integer | – | Primary key, otomatis (autoincrement) |
| `name` | string | Ya | Nama dokter |
| `email` | string | Ya | Email dokter, **harus unik** (email yang sama ditolak dengan 409) |
| `phone` | string | Tidak | Nomor telepon (tanpa validasi format) |
| `str_number` | string | Ya | Nomor Surat Tanda Registrasi (STR); angka juga diterima |

### Aturan Validasi

| Field | POST | PUT | Pesan error (`error`) |
|---|---|---|---|
| `name` | Wajib, tidak boleh kosong | Wajib, tidak boleh kosong | POST: `name wajib diisi` · PUT: `nama wajib diisi` |
| `email` | Wajib, tidak boleh kosong | Wajib | `email wajib diisi` |
| `str_number` | Wajib, tidak boleh kosong | Wajib | `str_number wajib diisi` |
| `phone` | Opsional | Opsional | – |

Validasi yang gagal mengembalikan **400** dengan `message` = `Validasi gagal`. Format email tidak diperiksa.

### 3.1 Ambil Semua Dokter

`GET /api/doctors`

**Response – 200 OK**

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
### 3.2 Ambil Dokter Berdasarkan ID

`GET /api/doctors/:id`

Contoh: `GET /api/doctors/1`

| Status | Kondisi | `message` |
|---|---|---|
| 200 | Ditemukan | `Berhasil mengambil data dokter` |
| 404 | `id` tidak ada (termasuk jika `id` berisi huruf/nama) | `Data dokter tidak ditemukan` |

### 3.3 Tambah Dokter

`POST /api/doctors`

**Body**

```json
{
  "name": "dr. Siti Aminah",
  "email": "siti.aminah@klinik.com",
  "phone": "081311112222",
  "str_number": "1234567890123456"
}
```

Body minimal (tanpa `phone`):

```json
{
  "name": "dr. Siti Aminah",
  "email": "siti.aminah@klinik.com",
  "str_number": "1234567890123456"
}
```

**Response – 201 Created**

```json
{
  "success": true,
  "message": "Dokter berhasil dibuat",
  "data": {
    "id": 1,
    "name": "dr. Siti Aminah",
    "email": "siti.aminah@klinik.com",
    "phone": "081311112222",
    "str_number": "1234567890123456"
  }
}
```

**Response – 400 Bad Request** (contoh `email` kosong)

```json
{
  "success": false,
  "message": "Validasi gagal",
  "error": "email wajib diisi"
}
```

**Response – 409 Conflict** (email sudah dipakai dokter lain)

```json
{
  "success": false,
  "message": "Data bentrok dengan data yang sudah ada",
  "error": "email sudah dipakai dokter lain"
}
```

### 3.4 Ubah Dokter

`PUT /api/doctors/:id`

> **Penting:** gunakan **id** dokter pada URL, bukan nama. Contoh benar: `PUT /api/doctors/1`. Memakai nama (mis. `/api/doctors/dr.Siti`) menghasilkan **404** `Data dokter tidak ditemukan`.

Field `name`, `email`, dan `str_number` **wajib dikirim** pada setiap PUT. Field `phone` bersifat opsional: jika tidak dikirim, nilai lama dipertahankan; jika dikirim `null`, nomor dikosongkan.

**Body**

```json
{
  "name": "dr. Siti Aminah, Sp.A",
  "email": "siti.aminah@klinik.com",
  "phone": "081311112222",
  "str_number": "1234567890123456"
}
```

| Status | Kondisi | `message` |
|---|---|---|
| 200 | Berhasil (data berisi dokter terbaru) | `Data dokter berhasil diupdate` |
| 400 | `name`, `email`, atau `str_number` tidak dikirim | `Validasi gagal` |
| 404 | `id` tidak ada | `Data dokter tidak ditemukan` |
| 409 | Email sudah dipakai dokter lain | `Data bentrok dengan data yang sudah ada` |

### 3.5 Hapus Dokter

`DELETE /api/doctors/:id`

Data dihapus **permanen**.

| Status | Kondisi | `message` |
|---|---|---|
| 200 | Berhasil (`data` bernilai `null`) | `Data dokter berhasil dihapus secara permanen` |
| 404 | `id` tidak ada | `Data dokter tidak ditemukan` |

### Error Server (500)

Kesalahan tak terduga mengembalikan **500** dengan `message` = `Server Error`, dan field `error` berisi pesan kesalahan.

---

## 4. Janji Temu (`/api/appointments`)

### Model Data

**Kolom tabel `appointments`**

| Kolom | Tipe | Wajib (di database) | Keterangan |
|---|---|---|---|
| `id` | integer | – | Primary key, otomatis; pada response ditampilkan sebagai `Queue` |
| `patients_id` | integer | Ya | Relasi (foreign key) ke `patients.id` |
| `doctors_id` | integer | Ya | Relasi (foreign key) ke `doctors.id` |
| `appointment_date` | string | Ya | Tanggal janji temu (`YYYY-MM-DD`) |
| `appointment_time` | string | Ya | Jam janji temu, contoh `09:00` |
| `complaint` | string | Ya | Keluhan pasien |
| `status` | string | Tidak | Default `Menunggu`. Hanya boleh: `Menunggu`, `Dipanggil`, `Dibatalkan`, `Selesai` |
| `created_at` | timestamp | – | Waktu data dibuat, otomatis (tidak ditampilkan di response) |

**Field pada response**

| Field | Keterangan |
|---|---|
| `Queue` | Nomor antrean, berasal dari `appointments.id` |
| `appointment_date` | Tanggal janji temu |
| `appointment_time` | Jam janji temu |
| `status` | Status janji temu |
| `complaint` | Keluhan pasien |
| `patients_id` | ID pasien |
| `doctors_id` | ID dokter |
| `patientname` | Nama pasien (hasil `LEFT JOIN` ke `patients`) |
| `doctorname` | Nama dokter (hasil `LEFT JOIN` ke `doctors`) |

Semua endpoint yang mengembalikan data memakai bentuk objek yang sama seperti contoh berikut. Data diurutkan dari `Queue` terbesar (terbaru lebih dulu).

```json
{
  "Queue": 1,
  "appointment_date": "2026-11-10",
  "appointment_time": "09:00",
  "status": "Menunggu",
  "complaint": "Demam tinggi",
  "patients_id": 1,
  "doctors_id": 1,
  "patientname": "Budi Santoso",
  "doctorname": "dr. Siti Aminah"
}
```

### 4.1 Ambil Semua Janji Temu

`GET /api/appointments`

**Response – 200 OK**

```json
{
  "success": true,
  "message": "Berhasil mengambil semua data janji temu klinik",
  "data": [
    {
      "Queue": 1,
      "appointment_date": "2026-11-10",
      "appointment_time": "09:00",
      "status": "Menunggu",
      "complaint": "Demam tinggi",
      "patients_id": 1,
      "doctors_id": 1,
      "patientname": "Budi Santoso",
      "doctorname": "dr. Siti Aminah"
    }
  ]
}
```

### 4.2 Filter Janji Temu

`GET /api/appointments/filter`

**Query parameter** (semua opsional, dapat dikombinasikan; semua kondisi digabung dengan AND)

| Parameter | Keterangan |
|---|---|
| `date` | Tanggal janji temu persis (`YYYY-MM-DD`) |
| `status` | Salah satu dari `Menunggu`, `Dipanggil`, `Dibatalkan`, `Selesai`. Nilai `Semua status` diabaikan (tidak memfilter) |
| `doctor_id` | ID dokter. Nilai `Semua dokter` diabaikan (tidak memfilter) |
| `search` | Pencarian parsial pada **nama pasien** atau **nomor telepon pasien** |

Contoh:

```
GET /api/appointments/filter?date=2026-11-10&status=Menunggu&doctor_id=1
GET /api/appointments/filter?search=Budi
```

**Response – 200 OK** dengan `message` = `Berhasil mengambil data janji temu berdasarkan filter`. Jika tidak ada yang cocok, `data` berupa array kosong (`[]`), bukan 404.

### 4.3 Ambil Janji Temu Berdasarkan ID

`GET /api/appointments/:id`

Contoh: `GET /api/appointments/1`

| Status | Kondisi | `message` |
|---|---|---|
| 200 | Ditemukan (`data` berupa satu objek) | `Berhasil mengambil data janji temu` |
| 404 | `id` tidak ada | `Janji temu tidak ditemukan` |

### 4.4 Buat Janji Temu

`POST /api/appointments`

**Body**

```json
{
  "patients_id": 1,
  "doctors_id": 1,
  "appointment_date": "2026-11-10",
  "appointment_time": "09:00",
  "complaint": "Demam tinggi"
}
```

| Field | Wajib | Format / aturan |
|---|---|---|
| `patients_id` | Ya | Angka, id pasien yang ada |
| `doctors_id` | Ya | Angka, id dokter yang ada |
| `appointment_date` | Ya | `YYYY-MM-DD` |
| `appointment_time` | Ya | Teks jam, contoh `09:00` |
| `complaint` | Ya | Teks keluhan |
| `status` | Tidak | Default `Menunggu`; jika dikirim harus salah satu nilai yang sah |

> **Catatan penting:** controller hanya memvalidasi `patients_id`, `doctors_id`, dan `appointment_date`. `appointment_time` dan `complaint` **tidak divalidasi di API**, tetapi `NOT NULL` di database. Jika salah satunya tidak dikirim, hasilnya **500 Server Error** (bukan 400), dengan `error` berisi pesan constraint dari SQLite.

**Response – 201 Created**

```json
{
  "success": true,
  "message": "Janji temu berhasil dijadwalkan",
  "data": {
    "Queue": 1,
    "appointment_date": "2026-11-10",
    "appointment_time": "09:00",
    "status": "Menunggu",
    "complaint": "Demam tinggi",
    "patients_id": 1,
    "doctors_id": 1,
    "patientname": "Budi Santoso",
    "doctorname": "dr. Siti Aminah"
  }
}
```

**Response – 400 Bad Request**

| Kondisi | `error` |
|---|---|
| `patients_id` kosong atau bukan angka | `patient_id wajib diisi dengan angka` |
| `doctors_id` kosong atau bukan angka | `doctor_id wajib diisi dengan angka` |
| `appointment_date` kosong | `appointment_date wajib diisi (format: YYYY-MM-DD)` |

`message` untuk semua kasus di atas adalah `Validasi gagal`.

Hal lain yang berujung **500**: `appointment_time` atau `complaint` tidak dikirim, `status` bukan salah satu dari empat nilai yang sah, atau (jika foreign key diaktifkan) `patients_id`/`doctors_id` tidak ada di tabel terkait.

### 4.5 Ubah Status Janji Temu

`PUT /api/appointments/:id`

Endpoint ini **hanya mengubah `status`**. Field lain pada body diabaikan.

**Body**

```json
{
  "status": "Dipanggil"
}
```

Nilai status yang diterima database hanya: `Menunggu`, `Dipanggil`, `Dibatalkan`, `Selesai`.

| Status | Kondisi | `message` |
|---|---|---|
| 200 | Berhasil (data berisi janji temu terbaru) | `Status berhasil diupdate` |
| 400 | `status` kosong atau tidak dikirim | `Validasi gagal` |
| 404 | `id` tidak ada | `janji temu tidak ditemukan` |
| 500 | `status` terisi tapi bukan salah satu dari empat nilai yang sah | `Server Error` |

> Pesan error 400 pada controller menyebut contoh `Confirmed / Cancelled`, tetapi nilai itu **tidak sah** dan akan ditolak database (500). Gunakan nilai dari daftar di atas.

### 4.6 Hapus Janji Temu

`DELETE /api/appointments/:id`

Data dihapus **permanen**.

| Status | Kondisi | `message` |
|---|---|---|
| 200 | Berhasil (`data` bernilai `null`) | `Data janji temu berhasil dihapus secara permanen` |
| 404 | `id` tidak ada | `Janji temu tidak ditemukan` |

### Error Server (500)

Kesalahan tak terduga mengembalikan **500** dengan `message` = `Server Error`, dan field `error` berisi pesan kesalahan.

---

### Daftar Status Error

| Status | Arti | Contoh Penyebab |
|--------|------|-----------------|
| 400 | Bad Request | Data yang dikirim tidak lengkap atau format salah |
| 404 | Not Found | Endpoint atau data dengan ID tersebut tidak ditemukan |
| 409 | Conflict | Data melanggar constraint database (duplikat, kolom wajib kosong, relasi tidak valid) |
| 500 | Internal Server Error | Kesalahan tak terduga di sisi server |

## Panduan Postman

1. Buat **Collection** baru, mis. `REST API`.
2. Tambahkan **variable** collection: `base_url` = `http://localhost:3000/api`.
3. Buat folder `Patients`, `Doctors`, `Appointments`, lalu tambahkan request sesuai tabel ringkasan endpoint dengan URL `{{base_url}}/patients`, dst.
4. Untuk `POST` dan `PUT`: tab **Body** → **raw** → **JSON**, lalu tempel contoh body di dokumentasi ini.
5. Jalankan urutan uji yang disarankan:
   1. `POST /doctors` → `POST /patients`
   2. `POST /appointments` memakai id yang baru dibuat
   3. `GET` semua resource, lalu `PUT` status dan `DELETE`

