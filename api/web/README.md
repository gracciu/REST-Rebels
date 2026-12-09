# MediCare Clinic — Web Client (Admin)

Web Admin MediCare Clinic dibuat dengan **React + TypeScript + Vite**. Aplikasi ini mengambil dan menyimpan data melalui REST API Node.js (satu API dan satu database untuk Web, Mobile, dan Desktop).

## Fitur dan integrasi API

Semua alamat di bawah relatif terhadap `VITE_API_BASE_URL` (default `http://localhost:3000/api`). Dokumentasi lengkap API ada di [`api/README.md`](../api/README.md).

| Halaman | Rute | Operasi API yang dipanggil Web | Status |
|---|---|---|---|
| Data Pasien | `/pasien` | `GET /patients` (pencarian disaring di Web), `DELETE /patients/:id` | Berjalan |
| Tambah / Ubah Pasien | `/pasien/baru`, `/pasien/:id/ubah` | `POST /patients`, `GET /patients/:id`, `PUT /patients/:id` | Berjalan |
| Detail Pasien | `/pasien/:id` | `GET /patients/:id`, `GET /appointments/filter` (riwayat disaring per pasien di Web), `DELETE /patients/:id` | Berjalan |
| Data Dokter (modal) | `/dokter` | `GET /doctors` (pencarian disaring di Web), `POST /doctors`, `PUT /doctors/:id`, `DELETE /doctors/:id` | Berjalan |
| Buat Janji Temu | `/janji-temu/baru` | `GET /patients`, `GET /doctors`, `POST /appointments` | Berjalan. Keluhan wajib diisi |
| Janji Temu | `/janji-temu` | `GET /appointments/filter?date=&status=&doctor_id=`, `PATCH /appointments/:id/status` *(belum tersedia di API; API menyediakan `PUT /appointments/:id`)* | Daftar dan filter tanggal/dokter berjalan. Filter status, Ubah, dan Batal belum berfungsi |
| Ubah Janji Temu | `/janji-temu/:id/ubah` | `GET /appointments/:id`, `PUT /appointments/:id` *(di API saat ini hanya mengubah status)* | Data terbaca, tetapi form terkunci |
| Antrean | `/antrean` | `GET /appointments/filter?date=`, `PATCH /appointments/:id/status` *(belum tersedia di API; API menyediakan `PUT /appointments/:id`)* | Daftar tampil. Panggil, Selesai, dan Batal belum berfungsi |
| Dashboard | `/` | `GET /dashboard/summary` *(belum tersedia di API)*, `GET /appointments/filter?date=` | Daftar janji temu hari ini berjalan. Kartu statistik dan ringkasan antrean belum berfungsi |

### Yang belum berfungsi dan alasannya

| Fitur | Penyebab |
|---|---|
| Kartu statistik dashboard | Endpoint `GET /dashboard/summary` belum ada di API (dibalas 404, Web menampilkan "Fitur ini belum tersedia di server") |
| Panggil, Selesai, Batal (Antrean dan Janji Temu) | Web memanggil `PATCH /appointments/:id/status`, sedangkan API hanya menyediakan `PUT /appointments/:id`. Nilai status juga belum disepakati (lihat di bawah) |
| Filter status, ringkasan antrean, tombol Ubah dan Batal | Web memakai status `waiting/called/done/cancelled`, sedangkan API dan database memakai `Menunggu Konfirmasi`, `Dikonfirmasi`, `Dibatalkan` |
| Simpan perubahan janji temu | `PUT /appointments/:id` di API hanya mengubah status |

Perbaikan fitur di atas menunggu keputusan tim tentang status janji temu (Q-19) dan metode ubah status (Q-09), serta endpoint baru dari API. Sampai saat itu, status dari API ditampilkan apa adanya (mis. "Menunggu Konfirmasi") dengan badge berwarna netral.

## Menjalankan
```bash
cd web
npm install
cp .env.example .env      # opsional, default http://localhost:3000/api
npm run dev               # http://localhost:5173
```
API server harus sudah berjalan di alamat `VITE_API_BASE_URL`. Jalankan API lebih dulu dengan `npm run dev` di folder `api`.

### Mode data dummy (khusus preview UI)
Selama REST API kelompok belum tersedia, tampilan bisa dipreview dengan data dummy:
```
# di file .env
VITE_USE_DUMMY_DATA=true
```
Saat mode ini aktif, muncul banner kuning **"MODE DATA DUMMY"** di setiap halaman. Request tidak dikirim ke server, data hanya disimpan di memori browser (hilang saat reload), dan **tidak boleh dipakai sebagai bukti integrasi API**. Untuk demo/UTS set `VITE_USE_DUMMY_DATA=false`.

Perintah lain: `npm run lint`, `npm run build`, `npm run preview`.

## Struktur folder
```
src/
  App.tsx          routing (React Router)
  App.css          gaya kerangka aplikasi (sidebar, topbar, konten, banner dummy)
  index.css        gaya global (impor styles/*)
  layouts/         AppLayout (sidebar + topbar + <Outlet/>)
  components/
    layout/        Sidebar, Topbar, breadcrumbs, navItems
    ui/            Button, IconButton, Badge, Card, StatCard, FormField, Select, SearchInput,
                   SearchSelect, Modal, ConfirmDialog, Toast, Pagination, Toggle, States, ...
    patients/      PatientForm, PatientTable, PatientRow
    doctors/       DoctorFormModal, DoctorTable, DoctorRow
    appointments/  AppointmentForm, AppointmentTable, AppointmentRow
  context/         ToastProvider + useToast
  hooks/           useApi (GET + reload), useDebounce, usePagination
  pages/           satu file per halaman
  services/        Axios instance + service per modul
    dummy/         ⚠️ data & adapter dummy untuk preview UI (VITE_USE_DUMMY_DATA=true)
  styles/          tokens.css (design token Figma), base.css, components.css, pages.css
  types/           interface data (Patient, Doctor, Appointment, ...)
  utils/           format tanggal dan label status, validasi form, galat API
```

## Acuan desain
Tampilan mengikuti desain Hi-Fi Figma **"MediCare Clinic — UI Design"** (warna, tipografi Inter, ukuran komponen, layout). Desktop ≥1200px memakai sidebar penuh, tablet 768–1199px memakai sidebar ikon, ponsel <768px memakai menu drawer.
