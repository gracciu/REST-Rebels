import React, { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { getErrorMessage } from '../api/axiosClient';
import { appointmentService, AppointmentInput } from '../services/appointmentService';
import { doctorService } from '../services/doctorService';
import { patientService, PatientInput } from '../services/patientService';
import { Appointment, Doctor, Patient } from '../types';

type Result = { ok: true } | { ok: false; message: string };

interface AppState {
  user: Patient | null;
  isLoggedIn: boolean;
  register: (data: PatientInput & { password: string }) => Promise<Result>;
  login: (phone: string, password: string) => Promise<Result>;
  logout: () => void;
  // data dokter dari API
  doctors: Doctor[];
  doctorsError: string;
  findDoctor: (id: number) => Doctor | undefined;
  // data janji temu milik pasien yang login
  appointments: Appointment[];
  appointmentsError: string;
  // ambil ulang data dokter dan janji temu (dipakai saat tarik untuk refresh)
  reload: () => Promise<void>;
  addAppointment: (a: AppointmentInput) => Promise<Result>;
  cancelAppointment: (id: number) => Promise<Result>;
  // ubah jadwal janji temu
  updateAppointment: (id: number, changes: Pick<Appointment, 'appointment_date' | 'appointment_time' | 'complaint'>) => Promise<Result>;
  // ubah data profil
  updateProfile: (data: PatientInput) => Promise<Result>;
}

const AppContext = createContext<AppState | undefined>(undefined);

// Hapus spasi dan tanda - di nomor HP
const normalizePhone = (p: string) => p.replace(/[\s-]/g, '');

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Patient | null>(null);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [doctorsError, setDoctorsError] = useState('');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [appointmentsError, setAppointmentsError] = useState('');
  // Sementara: API belum punya login, jadi kata sandi hanya dicek
  // untuk akun yang dibuat di HP ini selama aplikasi terbuka.
  // Nanti diganti POST /auth/login + token di AsyncStorage.
  const passwords = useRef<Record<string, string>>({});

  const loadDoctors = useCallback(async () => {
    try {
      setDoctors(await doctorService.getAll());
      setDoctorsError('');
    } catch (err) {
      setDoctorsError(getErrorMessage(err));
    }
  }, []);

  const loadAppointments = useCallback(async (patientId: number) => {
    try {
      setAppointments(await appointmentService.getByPatient(patientId));
      setAppointmentsError('');
    } catch (err) {
      setAppointmentsError(getErrorMessage(err));
    }
  }, []);

  const userId = user?.id;

  // ambil data dokter dan janji temu waktu login
  useEffect(() => {
    if (userId === undefined) return;
    loadDoctors();
    loadAppointments(userId);
  }, [userId, loadDoctors, loadAppointments]);

  const value = useMemo<AppState>(() => {
    const fail = (err: unknown): Result => ({ ok: false, message: getErrorMessage(err) });

    return {
      user,
      isLoggedIn: user !== null,
      register: async ({ password, ...data }) => {
        try {
          const phone = normalizePhone(data.phone);
          if (await patientService.findByPhone(phone)) {
            return { ok: false, message: 'Nomor HP ini sudah terdaftar. Silakan masuk.' };
          }
          const created = await patientService.create({ ...data, phone });
          passwords.current[phone] = password;
          setUser(created);
          return { ok: true };
        } catch (err) {
          return fail(err);
        }
      },
      login: async (phone, password) => {
        try {
          const clean = normalizePhone(phone);
          const found = await patientService.findByPhone(clean);
          if (!found) return { ok: false, message: 'Nomor HP ini belum terdaftar. Silakan buat akun terlebih dahulu.' };
          const saved = passwords.current[clean];
          if (saved !== undefined && saved !== password) {
            return { ok: false, message: 'Nomor HP atau kata sandi salah.' };
          }
          setUser(found);
          return { ok: true };
        } catch (err) {
          return fail(err);
        }
      },
      logout: () => {
        setUser(null);
        setAppointments([]);
      },
      doctors,
      doctorsError,
      findDoctor: (id) => doctors.find((d) => d.id === id),
      appointments,
      appointmentsError,
      reload: async () => {
        await loadDoctors();
        if (user) await loadAppointments(user.id);
      },
      addAppointment: async (a) => {
        if (!user) return { ok: false, message: 'Silakan masuk terlebih dahulu.' };
        try {
          const created = await appointmentService.create(user.id, a);
          setAppointments((prev) => [...prev, created]);
          return { ok: true };
        } catch (err) {
          return fail(err);
        }
      },
      updateAppointment: async (id, changes) => {
        try {
          const updated = await appointmentService.update(id, changes);
          setAppointments((prev) => prev.map((x) => (x.id === id ? updated : x)));
          return { ok: true };
        } catch (err) {
          return fail(err);
        }
      },
      cancelAppointment: async (id) => {
        try {
          const updated = await appointmentService.cancel(id);
          setAppointments((prev) => prev.map((x) => (x.id === id ? updated : x)));
          return { ok: true };
        } catch (err) {
          return fail(err);
        }
      },
      updateProfile: async (data) => {
        if (!user) return { ok: false, message: 'Akun tidak ditemukan.' };
        try {
          const phone = normalizePhone(data.phone);
          if (phone !== normalizePhone(user.phone)) {
            const other = await patientService.findByPhone(phone);
            if (other && other.id !== user.id) return { ok: false, message: 'Nomor HP ini sudah dipakai akun lain.' };
          }
          const updated = await patientService.update(user.id, { ...data, phone });
          // pindahkan kata sandi kalau nomor HP diganti
          const old = normalizePhone(user.phone);
          if (passwords.current[old] !== undefined && old !== phone) {
            passwords.current[phone] = passwords.current[old];
            delete passwords.current[old];
          }
          setUser(updated ?? { ...user, ...data, phone });
          return { ok: true };
        } catch (err) {
          return fail(err);
        }
      },
    };
  }, [user, doctors, doctorsError, appointments, appointmentsError, loadDoctors, loadAppointments]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp harus dipakai di dalam AppProvider');
  return ctx;
}
