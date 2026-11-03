-- 1. Tabel Pasien (Menyimpan data pengguna/pasien)
CREATE TABLE IF NOT EXISTS  patients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT UNIQUE,
    birth_date DATE,
    gender TEXT CHECK(gender IN ('L', 'P')), 
    address TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);


-- 3. Tabel Dokter
CREATE TABLE IF NOT EXISTS  doctors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    specialization TEXT NOT NULL,
    phone TEXT,
    is_active INTEGER DEFAULT 1
    
);


-- 5. Tabel Janji Temu 
CREATE TABLE IF NOT EXISTS appointments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_id INTEGER NOT NULL,
    doctor_id INTEGER NOT NULL,
    appointment_date DATE NOT NULL, 
    appointment_time TIME NOT NULL, 
    queue_number INTEGER,           
    complaint TEXT,                 
    status TEXT DEFAULT 'Pending' CHECK(status IN ('Pending', 'Confirmed', 'Cancelled', 'Completed')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id),
    FOREIGN KEY (doctor_id) REFERENCES doctors(id)
);