const patients = [
     {
    id: 1, 
    name: "Gigi Hadid",
    phone: "081234567801",
    birth_date: "1995-04-23",
    gender: "P",
    address: "Jl. Anggrek No. 10, Jakarta"
  },
  {
    id: 2,
    name: "Kendall Jenner",
    phone: "081234567802",
    birth_date: "1995-11-03",
    gender: "P",
    address: "Jl. Melati No. 14, Bandung"
  },
  {
    id: 3,
    name: "Hailey Bieber",
    phone: "081234567803",
    birth_date: "1996-11-22",
    gender: "P",
    address: "Jl. Mawar No. 5, Surabaya"
  },
  {
    id: 4,
    name: "Selena Gomez",
    phone: "081234567804",
    birth_date: "1992-07-22",
    gender: "P",
    address: "Jl. Kenanga No. 20, Yogyakarta"
  },
  {
    id: 5,
    name: "Bella Hadid",
    phone: "081234567805",
    birth_date: "1996-10-09",
    gender: "P",
    address: "Jl. Flamboyan No. 8, Medan"
  }
];

const doctors = [
     {
    id: 1,
    name: "dr. Ahmad Suhendra",
    email: "ahmad.suhendra@klinik.com",
    phone: "081234567901",
    str_number: "STR-19850423-01"
  },
  {
    id: 2,
    name: "dr. Siti Rahmawati",
    email: "siti.rahmawati@klinik.com",
    phone: "081234567902",
    str_number: "STR-19881103-02"
  },
  {
    id: 3,
    name: "dr. Budi Kusuma",
    email: "budi.kusuma@klinik.com",
    phone: "081234567903",
    str_number: "STR-19821122-03"
  },
  {
    id: 4,
    name: "dr. Dian Permatasari",
    email: "dian.permatasari@klinik.com",
    phone: "081234567904",
    str_number: "STR-19900722-04"
  },
  {
    id: 5,
    name: "dr. Hendra Wijaya",
    email: "hendra.wijaya@klinik.com",
    phone: "081234567905",
    str_number: "STR-19861009-05"
  }
];


const Appointments = [
    {
    Queue: 1,
    patients_id: "670001",
    doctors_id: "DOC001",
    appointment_date: "2026-11-10",
    appointment_time: "09:00:00",
    complaint: "Batuk pilek disertai demam tinggi sejak 2 hari yang lalu.",
    status: "Menunggu Konfirmasi"
  },
  {
    Queue: 2,
    patients_id: "780002",
    doctors_id: "DOC003",
    appointment_date: "2026-11-10",
    appointment_time: "10:30:00",
    complaint: "Nyeri pada persendian lutut saat berjalan.",
    status: "Dikonfirmasi"
  },
  {
    Queue: 3,
    patients_id: "890003",
    doctors_id: "DOC002",
    appointment_date: "2026-11-11",
    appointment_time: "14:00:00",
    complaint: "Kontrol rutin pasca pemeriksaan minggu lalu.",
    status: "Menunggu Konfirmasi"
  },
  {
    Queue: 4,
    patients_id: "900004",
    doctors_id: "DOC004",
    appointment_date: "2026-11-12",
    appointment_time: "11:00:00",
    complaint: "Kulit wajah mengalami gatal-gatal dan kemerahan.",
    status: "Dikonfirmasi"
  },
  {
    Queue: 5,
    patients_id: "010005",
    doctors_id: "DOC005",
    appointment_date: "2026-11-12",
    appointment_time: "16:00:00",
    complaint: "Migrain atau sakit kepala sebelah yang tidak kunjung reda.",
    status: "Dibatalkan"
  }
];
