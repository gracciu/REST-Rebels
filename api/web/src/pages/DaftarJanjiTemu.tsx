import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarCheck, CalendarPlus, CircleX, RefreshCw, SearchX } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { DateInput } from '../components/ui/DateInput';
import { Select } from '../components/ui/Select';
import { Pagination } from '../components/ui/Pagination';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState, ErrorState, TableSkeleton } from '../components/ui/States';
import { AppointmentTable } from '../components/appointments/AppointmentTable';
import { useApi } from '../hooks/useApi';
import { usePagination } from '../hooks/usePagination';
import { useToast } from '../context/useToast';
import { appointmentService } from '../services/appointmentService';
import { doctorService } from '../services/doctorService';
import type { Appointment, AppointmentStatus } from '../types/appointment';
import { STATUS_OPTIONS, isValidIsoDate, todayIso } from '../utils/format';
import { errorMessage } from '../utils/apiErrors';

/** Janji Temu (HF-09): daftar janji temu dengan filter tanggal, status, dan dokter. */
export function DaftarJanjiTemu() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [date, setDate] = useState(todayIso());
  // Teks di kolom tanggal. Filter baru diterapkan saat tanggal lengkap atau dikosongkan.
  const [dateInput, setDateInput] = useState(todayIso());
  const [status, setStatus] = useState<AppointmentStatus | ''>('');
  const [doctorId, setDoctorId] = useState<number | ''>('');

  const fetcher = useCallback(
    () => appointmentService.getAll({ date, status, doctor_id: doctorId }),
    [date, status, doctorId],
  );
  const { data, error, loading, reload } = useApi(fetcher);
  const doctorsFetcher = useCallback(() => doctorService.getAll(), []);
  const doctors = useApi(doctorsFetcher);

  const appointments = data ?? [];
  const { page, setPage, pageItems, pageSize, total } = usePagination(appointments);

  const [toCancel, setToCancel] = useState<Appointment | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const isDefault = dateInput === todayIso() && status === '' && doctorId === '';

  function onDateChange(value: string) {
    setDateInput(value);
    if (value === '' || isValidIsoDate(value)) {
      setDate(value);
      setPage(1);
    }
  }

  function resetFilter() {
    setDate(todayIso());
    setDateInput(todayIso());
    setStatus('');
    setDoctorId('');
    setPage(1);
  }

  async function confirmCancel() {
    if (!toCancel) return;
    setCancelling(true);
    try {
      await appointmentService.updateStatus(toCancel.id, 'cancelled');
      showToast('success', 'Janji temu dibatalkan', `${toCancel.patient_name} · No. antrean ${toCancel.queue_number}`);
      reload();
    } catch (err) {
      showToast('error', 'Gagal membatalkan janji temu', errorMessage(err));
    } finally {
      setCancelling(false);
      setToCancel(null);
    }
  }

  let body;
  if (error) {
    body = <ErrorState message={error.message} onRetry={reload} />;
  } else if (!data) {
    body = <TableSkeleton columns={7} label="Memuat janji temu…" />;
  } else if (appointments.length === 0) {
    body = isDefault ? (
      <EmptyState
        title="Belum ada janji temu hari ini"
        message="Buat janji temu untuk mendaftarkan pasien ke dokter."
        action={
          <Button icon={CalendarPlus} onClick={() => navigate('/janji-temu/baru')}>
            Buat Janji Temu
          </Button>
        }
      />
    ) : (
      <EmptyState
        icon={SearchX}
        title="Janji temu tidak ditemukan"
        message="Tidak ada janji temu yang sesuai dengan filter."
        action={
          <Button variant="secondary" icon={RefreshCw} onClick={resetFilter}>
            Reset Filter
          </Button>
        }
      />
    );
  } else {
    body = (
      <>
        <AppointmentTable
          appointments={pageItems}
          onEdit={(a) => navigate(`/janji-temu/${a.id}/ubah`)}
          onCancel={setToCancel}
        />
        <Pagination page={page} pageSize={pageSize} total={total} noun="janji temu" onPageChange={setPage} />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Janji Temu"
        subtitle="Daftar janji temu pasien beserta nomor antreannya"
        actions={
          <Button icon={CalendarPlus} onClick={() => navigate('/janji-temu/baru')}>
            Buat Janji Temu
          </Button>
        }
      />

      <Card className="card--table appointment-list">
        <div className="table-toolbar table-toolbar--filters list-toolbar">
          <div className="toolbar-field toolbar-field--date">
            <label className="toolbar-field__label" htmlFor="filter-date">
              Tanggal
            </label>
            <DateInput id="filter-date" value={dateInput} onChange={onDateChange} />
          </div>
          <div className="toolbar-field toolbar-field--status">
            <label className="toolbar-field__label" htmlFor="filter-status">
              Status
            </label>
            <Select
              id="filter-status"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value as AppointmentStatus | '');
                setPage(1);
              }}
            >
              <option value="">Semua status</option>
              {STATUS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          </div>
          <div className="toolbar-field toolbar-field--doctor">
            <label className="toolbar-field__label" htmlFor="filter-doctor">
              Dokter
            </label>
            <Select
              id="filter-doctor"
              value={doctorId}
              onChange={(e) => {
                setDoctorId(e.target.value ? Number(e.target.value) : '');
                setPage(1);
              }}
            >
              <option value="">Semua dokter</option>
              {(doctors.data ?? []).map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </Select>
          </div>
          <Button variant="ghost" icon={RefreshCw} onClick={resetFilter} disabled={isDefault} className="toolbar-reset">
            Reset filter
          </Button>
          <span className="table-toolbar__count list-count" aria-live="polite">
            {data && <CalendarCheck size={14} aria-hidden />}
            {loading && data ? 'Memuat…' : data ? `${appointments.length} janji temu` : ''}
          </span>
        </div>
        {body}
      </Card>

      <ConfirmDialog
        open={toCancel !== null}
        title="Batalkan janji temu?"
        icon={CircleX}
        confirmLabel="Ya, Batalkan"
        message={
          toCancel && (
            <>
              <p>
                Janji temu {toCancel.patient_name} dengan {toCancel.doctor_name} (No. antrean {toCancel.queue_number}) akan
                dibatalkan.
              </p>
              <p className="confirm__note">Janji temu yang dibatalkan tetap tersimpan sebagai riwayat.</p>
            </>
          )
        }
        loading={cancelling}
        onConfirm={confirmCancel}
        onCancel={() => setToCancel(null)}
      />
    </>
  );
}
