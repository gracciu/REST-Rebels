# REST API MediCare Clinic (hasil perbaikan Tahap 1)

Paket ini berisi REST API MediCare Clinic (Node.js, Express 5, SQLite) dari branch `fix/web-api-integration`. Isinya kode dari *REST Update.zip* milik Role A ditambah perbaikan bug hasil uji integrasi dengan Web Admin.

Paket ini tidak berisi `node_modules`, database, file `.env`, koleksi Postman, maupun `data.js`.

## Instalasi dan menjalankan

Butuh Node.js 18 atau lebih baru.

```bash
npm ci
npm run dev
```

- `npm ci` memasang dependensi persis sesuai `package-lock.json`.
- `npm run dev` menjalankan server dengan nodemon. Untuk tanpa nodemon, pakai `npm start`.
- Server berjalan di `http://localhost:3000`. Untuk mengganti port, salin `.env.example` menjadi `.env` lalu ubah `PORT`.
- Saat pertama kali dijalankan, file `database.sqlite` dibuat otomatis dari `src/sql_scripts/init.sql` dalam keadaan kosong.
- Jika ingin memakai data tim yang sudah ada, salin `database.sqlite` milik tim ke folder ini sebelum menjalankan server.

## Endpoint

Semua respons memakai format `{ success, message, data }` untuk berhasil dan `{ success, message, error }` untuk gagal.

| Metode | Endpoint | Keterangan |
| --- | --- | --- |
| GET | `/api/patients` | Semua pasien |
| GET | `/api/patients/:id` | Detail pasien |
| GET | `/api/patients/name/:name` | Cari pasien berdasarkan nama (sebagian nama) |
| POST | `/api/patients` | Tambah pasien. Wajib `name`, `phone`, `gender` (`L`/`P`); opsional `birth_date` (YYYY-MM-DD), `address` |
| PUT | `/api/patients/:id` | Ubah pasien. Mengganti seluruh data; field yang tidak dikirim menjadi kosong |
| DELETE | `/api/patients/:id` | Hapus pasien |
| GET | `/api/doctors` | Semua dokter |
| GET | `/api/doctors/:id` | Detail dokter |
| POST | `/api/doctors` | Tambah dokter. Wajib `name`, `email` (unik), `str_number`; opsional `phone` |
| PUT | `/api/doctors/:id` | Ubah dokter. Wajib `name`, `email`, `str_number` |
| DELETE | `/api/doctors/:id` | Hapus dokter |
| GET | `/api/appointments` | Semua janji temu |
| GET | `/api/appointments/filter` | Filter `?date=YYYY-MM-DD&status=&doctor_id=&search=` (search: nama atau HP pasien) |
| POST | `/api/appointments` | Buat janji temu. Wajib `patients_id`, `doctors_id`, `appointment_date`, `appointment_time`, `complaint` |
| PUT | `/api/appointments/:id` | Ubah **status** janji temu. Body `{ "status": "..." }` |
| DELETE | `/api/appointments/:id` | Hapus janji temu |

Data janji temu dikirim dengan nama field `Queue` (berisi id janji temu), `patientname`, dan `doctorname`. Respons POST dan PUT juga memuat `complaint`, `patients_id`, dan `doctors_id`.

## Perbaikan yang sudah dilakukan

Perbaikan dari REST Update (Role A):
- Rute ditulis dengan huruf kecil: `/api/patients`, `/api/doctors`, `/api/appointments`.
- Detail pasien tidak lagi 404, karena rute `/:id` tidak lagi tertutup rute nama. Pencarian nama pindah ke `/name/:name` dan mendukung sebagian nama.
- Validasi pasien lebih lengkap: id, gender, format `birth_date`, dan galat constraint dibalas 409.
- Dokter memakai `id` untuk ubah dan hapus. Sebelumnya memakai nama, dan hapus memakai `WHERE name`.
- `id` dokter dibuat otomatis oleh database. Data pasien dan dokter yang baru dibuat diambil lewat id baru.
- Query filter janji temu tidak lagi 500 (ada koma ganda di SELECT).

Perbaikan tambahan dari uji integrasi (Role B):
- `PUT /api/doctors/:id` tidak lagi 500. Query sebelumnya mengisi kolom `updated_at` yang tidak ada di tabel `doctors`.
- Email dokter yang sudah dipakai dibalas **409**, bukan 500.
- `PUT /api/appointments/:id` tidak lagi selalu 404. Controller sebelumnya membaca `req.params.Queue`, padahal rutenya `:id`.
- `DELETE /api/appointments/:id` tidak lagi selalu 404. Query sebelumnya memakai `WHERE Queue`, sekarang `WHERE id`.
- `GET /api/appointments` diurutkan berdasarkan `id` terbaru. Sebelumnya berdasarkan kolom `Queue` yang selalu kosong.
- Daftar endpoint di `GET /` disamakan dengan rute yang benar-benar ada.

Semua endpoint di atas sudah diuji dengan instalasi bersih (`npm ci`) dan database baru.

## Belum selesai dan perlu keputusan tim

- **Nilai status janji temu.** API memakai `Menunggu Konfirmasi`, `Dikonfirmasi`, `Dibatalkan`, `Selesai`, sedangkan Web memakai Menunggu, Dipanggil, Selesai, Dibatalkan. Ini perlu disepakati.
- **Status `Selesai` di database lama.** Database tim yang sudah ada dibuat sebelum `Selesai` ditambahkan ke `init.sql`, sehingga status itu ditolak di sana. Di database baru, status itu diterima.
- **Keluhan wajib.** Kolom `complaint` NOT NULL, sehingga janji temu tanpa keluhan gagal dengan galat 500, sedangkan di Web keluhan bersifat opsional.
- **Daftar janji temu kurang lengkap.** `GET /api/appointments` dan `/filter` belum mengirim `complaint`, `patients_id`, dan `doctors_id`, sehingga Web belum bisa menampilkan keluhan, riwayat per pasien, dan antrean per dokter.
- **Endpoint yang belum ada:**
  - `GET /api/appointments/:id` (detail)
  - ubah data janji temu (selain status)
  - `PATCH /api/appointments/:id/status`
  - ringkasan dashboard
- **Nomor antrean.** `Queue` berisi id janji temu, bukan nomor antrean harian.
- **Hapus pasien atau dokter yang masih punya janji temu.** Saat ini diizinkan, sehingga janji temunya tertinggal tanpa nama.
- **Galat dokter dan janji temu.** Controller keduanya masih mengirim pesan galat SQLite mentah pada respons 500, berbeda dengan controller pasien.
- **`GET /api/test`.** Rute ini membaca tabel `test_logs` yang tidak ada, sehingga selalu 500.
- **Dokumentasi Postman.** Koleksi Postman lama tidak disertakan, karena masih memakai endpoint lama dan memuat data contoh. Koleksinya perlu dibuat ulang sesuai tabel endpoint di atas.
