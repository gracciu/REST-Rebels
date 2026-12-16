# MediCare Clinic - Mobile

Bagian ini berisi aplikasi mobile MediCare Clinic yang digunakan oleh pasien. Aplikasi dibuat menggunakan React Native dengan Expo (SDK 58) dan TypeScript.

Aplikasi mobile tidak memiliki database sendiri. Semua data diambil dari REST API yang sama dengan yang dipakai Web Admin (folder `api/`). Karena itu, data yang diinput dari mobile, misalnya pendaftaran pasien atau janji temu, juga akan terlihat di Web Admin, begitu juga sebaliknya.

## Fitur

1. Registrasi akun dan login menggunakan nomor HP
2. Halaman beranda yang menampilkan janji temu terdekat dan rekomendasi dokter
3. Daftar dokter, dilengkapi pencarian nama dan filter dokter yang praktik hari ini atau besok
4. Membuat janji temu dengan memilih tanggal, jam, dan mengisi keluhan
5. Melihat janji temu beserta nomor antrean dan statusnya, serta mengubah jadwal atau membatalkannya
6. Melihat dan mengubah data profil
7. Memuat ulang data dengan menarik layar ke bawah (pull to refresh)
8. Keluar dari akun lewat halaman Profil

## Cara Menjalankan

Sebelum menjalankan aplikasi mobile, API harus dijalankan terlebih dahulu.

**Menjalankan API**

```bash
cd api
npm install
npm run dev
```

Secara default API berjalan di port 3000.

**Menjalankan aplikasi mobile**

```bash
cd mobile
npm install
npx expo start
```

Setelah itu scan QR code yang muncul di terminal menggunakan aplikasi Expo Go.

Perlu diperhatikan, HP dan laptop harus terhubung ke jaringan Wi-Fi yang sama. Aplikasi akan otomatis menggunakan IP laptop untuk mengakses API. Jika muncul pesan "Server tidak dapat dihubungi", pastikan koneksi Wi-Fi sudah sama dan Node.js sudah diizinkan di Windows Firewall.

Alamat API juga bisa diatur secara manual dengan membuat file `.env` di folder `mobile/`:

```
EXPO_PUBLIC_API_URL=http://192.168.1.10:3000/api
```

Sesuaikan IP tersebut dengan IP laptop masing-masing (bisa dicek dengan perintah `ipconfig`).

## Integrasi dengan API

Pemanggilan API menggunakan axios seperti pada modul praktikum. Konfigurasi axios dipisahkan ke `axiosClient.ts`, kemudian setiap data (pasien, dokter, janji temu) dibuatkan file service sendiri agar kode di screen lebih rapi.

- `src/api/axiosClient.ts` berisi konfigurasi axios dan alamat API
- `src/services/patientService.ts` untuk data pasien
- `src/services/doctorService.ts` untuk data dokter
- `src/services/appointmentService.ts` untuk data janji temu
- `src/context/AppContext.tsx` untuk menyimpan data user yang sedang login, data dokter, dan janji temu agar bisa digunakan di semua screen
- Navigasi antar screen menggunakan React Navigation (stack dan bottom tab), diatur di `App.tsx` dan `src/navigation/`

Endpoint yang digunakan:

| Fitur | Method | Endpoint |
|---|---|---|
| Registrasi | POST | `/api/patients` |
| Login (cek nomor HP) | GET | `/api/patients` |
| Ubah profil | PUT | `/api/patients/:id` |
| Daftar dokter | GET | `/api/doctors` |
| Daftar janji temu | GET | `/api/appointments/filter` |
| Buat janji temu | POST | `/api/appointments` |
| Ubah janji temu | PUT | `/api/appointments/:id` |
| Batalkan janji temu | PATCH | `/api/appointments/:id/status` |

## Struktur Folder

```
mobile/
├── App.tsx          pengaturan navigasi
├── app.json         konfigurasi Expo
└── src/
    ├── api/         axios client
    ├── services/    fungsi untuk memanggil API
    ├── context/     state global aplikasi
    ├── screens/     halaman-halaman aplikasi
    ├── navigation/  tipe data untuk navigasi
    ├── components/  komponen yang digunakan berulang
    ├── data/        aturan jadwal dokter (sementara)
    ├── hooks/       custom hook
    ├── utils/       fungsi bantu, misalnya format tanggal
    ├── types/       tipe data TypeScript
    └── theme.ts     warna, font, dan ukuran
```

## Keterbatasan

Ada beberapa fitur yang belum bisa diterapkan sepenuhnya karena endpoint-nya belum tersedia di API:

- Login belum memakai password yang tersimpan di server, karena API belum memiliki fitur autentikasi. Untuk sementara, nomor HP dicek ke data pasien di API. Kata sandi hanya dicek untuk akun yang didaftarkan dari HP yang sama selama aplikasi masih terbuka.
- Jadwal praktik, cuti dokter, dan kuota per jam masih diatur di `src/data/doctors.ts` karena data tersebut belum ada di API.
- Pengingat H-1 sebelum janji temu belum dibuat.
