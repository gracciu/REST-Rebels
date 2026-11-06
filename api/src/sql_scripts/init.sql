    -- 1. Tabel Pasien (Menyimpan data pengguna/pasien)
    CREATE TABLE IF NOT EXISTS  patients (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        phone TEXT NOT NULL,
        birth_date DATE,
        gender TEXT CHECK(gender IN ('L', 'P')), 
        address TEXT 
    );


    -- 3. Tabel Dokter
    CREATE TABLE IF NOT EXISTS  doctors (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        phone TEXT,
        str_number TEXT NOT NULL
        
    );


-- 5. Tabel Janji Temu 
CREATE TABLE IF NOT EXISTS appointments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    Queue TEXT NULL,
    patients_id TIME NOT NULL,
    doctors_id TEXT NOT NULL,
    appointment_date DATE NOT NULL, 
    appointment_time TIME NOT NULL,           
    complaint TEXT NOT NULL,                 
    status TEXT DEFAULT 'Menunggu Konfirmasi' CHECK(status IN ('Menunggu Konfirmasi', 'Dikonfirmasi', 'Dibatalkan', 'Selesai')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patients_id) REFERENCES patients(id),
    FOREIGN KEY (doctors_id) REFERENCES doctors(id)
);