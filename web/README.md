# MediCare Clinic — Web Client (Admin)

Web Admin MediCare Clinic dibuat dengan **React + TypeScript + Vite**. Aplikasi ini mengambil dan menyimpan data melalui REST API Node.js (satu API dan satu database untuk Web, Mobile, dan Desktop).

## Fitur
| Halaman | Rute | Operasi API |
|---|---|---|
| Dashboard | `/` | `GET /dashboard/summary`, `GET /appointments?date=` |
| Data Pasien | `/pasien` | `GET /patients?search=`, `DELETE /patients/:id` |
| Tambah / Ubah Pasien | `/pasien/baru`, `/pasien/:id/ubah` | `POST /patients`, `GET`/`PUT /patients/:id` |
| Detail Pasien | `/pasien/:id` | `GET /patients/:id`, `GET /appointments?patient_id=` |
| Data Dokter (modal) | `/dokter` | `GET /doctors`, `POST`, `PUT /doctors/:id`, `DELETE /doctors/:id` |
| Janji Temu | `/janji-temu` | `GET /appointments?date=&status=&doctor_id=`, `PATCH /appointments/:id/status`, `DELETE /appointments/:id` |
| Buat / Ubah Janji Temu | `/janji-temu/baru`, `/janji-temu/:id/ubah` | `POST /appointments`, `PUT /appointments/:id` |
| Antrean | `/antrean` | `GET /appointments?date=`, `PATCH /appointments/:id/status` |

> Kontrak endpoint di atas masih **PROVISIONAL** sampai API final kelompok selesai dan diuji dengan Postman.

## Menjalankan
```bash
cd web
npm install
cp .env.example .env      # opsional, default http://localhost:3000/api
npm run dev               # http://localhost:5173
```
API server harus sudah berjalan di alamat `VITE_API_BASE_URL`.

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
  utils/           format tanggal/NIK, validasi form, galat API
```

## Acuan desain
Tampilan mengikuti desain Hi-Fi Figma **"MediCare Clinic — UI Design"** (warna, tipografi Inter, ukuran komponen, layout). Desktop ≥1200px memakai sidebar penuh, tablet 768–1199px memakai sidebar ikon, ponsel <768px memakai menu drawer.
