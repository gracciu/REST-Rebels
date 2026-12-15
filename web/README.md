# MediCare Clinic — Web Client (Admin)

Web Admin MediCare Clinic dibuat dengan **React + TypeScript + Vite**. Aplikasi ini mengambil dan menyimpan data melalui REST API Node.js (satu API dan satu database untuk Web, Mobile, dan Desktop).

## Fitur dan integrasi API

Semua alamat di bawah relatif terhadap `VITE_API_BASE_URL` (default `http://localhost:3000/api`). Dokumentasi lengkap API ada di [`api/README.md`](../api/README.md).

| Halaman | Rute | Operasi API yang dipanggil Web | Status |
|---|---|---|---|
| Login | `/login` | *(API belum punya endpoint login, akun dicek di Web)* | Berjalan dengan akun sementara |
| Dashboard | `/` | `GET /dashboard/summary`, `GET /appointments/filter?date=` | Berjalan |
| Data Pasien | `/pasien` | `GET /patients` (pencarian disaring di Web), `DELETE /patients/:id` | Berjalan |
| Tambah / Ubah Pasien | `/pasien/baru`, `/pasien/:id/ubah` | `POST /patients`, `GET /patients/:id`, `PUT /patients/:id` | Berjalan |
| Detail Pasien | `/pasien/:id` | `GET /patients/:id`, `GET /appointments/filter` (riwayat disaring per pasien di Web), `DELETE /patients/:id` | Berjalan |
| Data Dokter (modal) | `/dokter` | `GET /doctors` (pencarian disaring di Web), `POST /doctors`, `PUT /doctors/:id`, `DELETE /doctors/:id` | Berjalan |
| Buat Janji Temu | `/janji-temu/baru` | `GET /patients`, `GET /doctors`, `POST /appointments` | Berjalan. Keluhan wajib diisi |
| Janji Temu | `/janji-temu` | `GET /appointments/filter?date=&status=&doctor_id=`, `PATCH /appointments/:id/status` | Berjalan |
| Ubah Janji Temu | `/janji-temu/:id/ubah` | `GET /appointments/:id`, `PUT /appointments/:id` | Berjalan. Hanya janji temu berstatus Menunggu yang bisa diubah, selain itu hanya bisa dilihat |
| Antrean | `/antrean` | `GET /appointments/filter?date=`, `PATCH /appointments/:id/status` | Berjalan (Panggil, Selesai, Batal) |

Status janji temu yang dipakai Web dan API: `waiting` (Menunggu), `called` (Dipanggil), `done` (Selesai), `cancelled` (Dibatalkan).

### Catatan
- **Login masih sementara.** API belum punya endpoint autentikasi, jadi akun admin dicek di Web. Lihat bagian *Login admin* di bawah.

## Menjalankan
```bash
cd web
npm install
cp .env.example .env      # opsional, default http://localhost:3000/api
npm run dev               # http://localhost:5173
```
API server harus sudah berjalan di alamat `VITE_API_BASE_URL`. Jalankan API lebih dulu dengan `npm run dev` di folder `api`.

### Login admin (sementara)
Semua halaman hanya bisa dibuka setelah login di `/login`. API belum punya endpoint login, jadi untuk sementara akun dicek di Web (`src/services/authService.ts`). **Ini hanya untuk demo, bukan pengamanan sungguhan.**

| Nama Pengguna | Kata Sandi |
|---|---|
| `admin` | `medicare2026` |

Sesi disimpan di `sessionStorage`: tetap masuk saat halaman di-refresh, dan hilang sendiri saat tab atau browser ditutup. Tombol **Keluar** ada di bagian bawah sidebar. Kalau endpoint `POST /auth/login` sudah tersedia di API, cukup ganti isi `authService.login()`.

### Mode data dummy (khusus preview UI)
Tampilan bisa dipreview tanpa API dengan data dummy:
```
# di file .env
VITE_USE_DUMMY_DATA=true
```
Saat mode ini aktif, muncul banner kuning **"MODE DATA DUMMY"** di setiap halaman. Request tidak dikirim ke server, data hanya disimpan di memori browser (hilang saat reload), dan **tidak boleh dipakai sebagai bukti integrasi API**. Untuk demo set `VITE_USE_DUMMY_DATA=false`.

Perintah lain: `npm run lint`, `npm run build`, `npm run preview`.

## Struktur folder
```
src/
  App.tsx          routing (React Router)
  App.css          gaya kerangka aplikasi (sidebar, topbar, konten, banner dummy)
  index.css        gaya global (impor styles/*)
  layouts/         AppLayout (sidebar + topbar + <Outlet/>)
  components/
    auth/          RequireAuth (halaman wajib login)
    layout/        Sidebar, Topbar, ThemeToggle, breadcrumbs, navItems
    ui/            Button, IconButton, Badge, Card, StatCard, FormField, Select, SearchInput,
                   SearchSelect, Modal, ConfirmDialog, Toast, Pagination, Toggle, States, ...
    patients/      PatientForm, PatientTable, PatientRow
    doctors/       DoctorFormModal, DoctorTable, DoctorRow
    appointments/  AppointmentForm, AppointmentTable, AppointmentRow
  context/         ToastProvider + useToast, AuthProvider + useAuth (login admin)
  hooks/           useApi (GET + reload), useDebounce, usePagination
  pages/           satu file per halaman (termasuk Login)
  services/        Axios instance + service per modul, authService (login sementara)
    dummy/         data & adapter dummy untuk preview UI (VITE_USE_DUMMY_DATA=true)
  styles/          tokens.css (design token Figma), base.css, components.css, pages.css
  types/           interface data (Patient, Doctor, Appointment, AdminSession, ...)
  utils/           format tanggal dan label status, validasi form, galat API
```

## Acuan desain
Tampilan mengikuti desain Figma **"MediCare Clinic — UI Design"** (halaman `web - lofi` dan `web - hifi`), termasuk halaman Login. Desktop ≥1200px memakai sidebar penuh, tablet 768–1199px memakai sidebar ikon, ponsel <768px memakai menu drawer.

Web selalu dibuka dengan tema terang. Tema gelap bisa dipilih lewat tombol bulan di pojok kanan atas (halaman Login dan topbar). Pilihan tema tidak disimpan, jadi kembali ke terang saat halaman di-refresh.
