# MEDICARE CLINIC

Monorepo proyek MEDICARE CLINIC. Setiap platform memakai satu REST API dan satu database yang sama.

## Struktur

| Folder | Isi | Penanggung jawab |
| --- | --- | --- |
| `api/` | REST API Node.js, Express, dan SQLite | Role A |
| `web/` | Web Admin React, TypeScript, dan Vite | Role B |
| `mobile/` | Aplikasi React Native dan TypeScript (belum ada di repository) | Role C |
| `desktop/` | Aplikasi C# WinForms (belum ada di repository) | Role D |
| `docs/` | Dokumentasi proyek | Role E |

## Menjalankan REST API

```bash
cd api
npm install
npm run dev
```

API berjalan di `http://localhost:3000`. Port dapat diubah lewat `PORT` pada file `api/.env`. Data disimpan di `api/database.sqlite`.

## Menjalankan Web Admin

Jalankan REST API lebih dulu, lalu buka terminal baru:

```bash
cd web
npm install
npm run dev
```

Web memakai alamat API `http://localhost:3000/api`. Untuk mengubahnya, salin `web/.env.example` menjadi `web/.env`.

## Aturan Kerja

- Buat branch untuk setiap perubahan, lalu ajukan pull request ke `main`.
- Jangan melakukan force push ke `main`.
- Jangan meng-commit `node_modules`, `dist`, atau file `.env`.
