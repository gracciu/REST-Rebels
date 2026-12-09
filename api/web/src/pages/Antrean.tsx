import { useCallback, useState } from 'react';
import { Check, CircleX, ListOrdered, Megaphone, RefreshCw, Stethoscope } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { AppointmentStatusBadge } from '../components/ui/Badge';
import { QueueNumber } from '../components/ui/QueueNumber';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState, ErrorState, Skeleton } from '../components/ui/States';
import { useApi } from '../hooks/useApi';
import { useToast } from '../context/useToast';
import { appointmentService } from '../services/appointmentService';
import type { Appointment, AppointmentStatus } from '../types/appointment';
import { STATUS_LABEL, formatLongDate, todayIso } from '../utils/format';
import { errorMessage } from '../utils/apiErrors';

interface DoctorQueue {
  doctorId: number;
  doctorName: string;
  specialization: string;
  items: Appointment[];
}

function groupByDoctor(list: Appointment[]): DoctorQueue[] {
  const groups = new Map<number, DoctorQueue>();
  [...list]
    .sort((a, b) => a.doctor_id - b.doctor_id || a.queue_number - b.queue_number)
    .forEach((a) => {
      const g = groups.get(a.doctor_id) ?? {
        doctorId: a.doctor_id,
        doctorName: a.doctor_name,
        specialization: a.doctor_specialization,
        items: [],
      };
      g.items.push(a);
      groups.set(a.doctor_id, g);
    });
  return [...groups.values()];
}

/** Warna titik ringkasan status, sama dengan warna badge status. */
const CHIP_TONE = { waiting: 'warning', called: 'info', done: 'success', cancelled: 'neutral' } as const;
const STATUSES: AppointmentStatus[] = ['waiting', 'called', 'done', 'cancelled'];

/** Antrean Hari Ini (HF-11): panggil, selesaikan, atau batalkan antrean per dokter. */
export function Antrean() {
  const { showToast } = useToast();
  const fetcher = useCallback(() => appointmentService.getAll({ date: todayIso() }), []);
  const { data, error, loading, reload } = useApi(fetcher);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [toCancel, setToCancel] = useState<Appointment | null>(null);

  async function changeStatus(a: Appointment, status: AppointmentStatus) {
    setBusyId(a.id);
    try {
      await appointmentService.updateStatus(a.id, status);
      const titles: Partial<Record<AppointmentStatus, string>> = {
        called: 'Pasien dipanggil',
        done: 'Pemeriksaan selesai',
        cancelled: 'Janji temu dibatalkan',
      };
      showToast(status === 'called' ? 'info' : 'success', titles[status] ?? 'Status diperbarui', `No. ${a.queue_number} · ${a.patient_name}`);
      reload();
    } catch (err) {
      showToast('error', 'Gagal mengubah status antrean', errorMessage(err));
    } finally {
      setBusyId(null);
      setToCancel(null);
    }
  }

  const list = data ?? [];
  const groups = groupByDoctor(list);
  const counts = STATUSES.map((s) => ({ status: s, count: list.filter((a) => a.status === s).length }));

  let body;
  if (error) {
    body = (
      <Card>
        <ErrorState message={error.message} onRetry={reload} />
      </Card>
    );
  } else if (!data) {
    body = (
      <div className="queue-board">
        {[0, 1, 2].map((i) => (
          <Card key={i} className="queue-column">
            <div className="queue-column__header">
              <Skeleton width="60%" />
            </div>
            <div className="queue-column__body">
              <Skeleton height={96} />
              <Skeleton height={96} />
            </div>
          </Card>
        ))}
      </div>
    );
  } else if (groups.length === 0) {
    body = (
      <Card>
        <EmptyState
          icon={ListOrdered}
          title="Belum ada antrean hari ini"
          message="Antrean terbentuk otomatis saat janji temu untuk hari ini dibuat."
        />
      </Card>
    );
  } else {
    body = (
      <div className="queue-board">
        {groups.map((g) => (
          <Card key={g.doctorId} className="queue-column">
            <div className="queue-column__header">
              <span className="queue-column__icon" aria-hidden>
                <Stethoscope size={20} />
              </span>
              <div className="queue-column__doctor">
                <span className="queue-column__name" title={g.doctorName}>
                  {g.doctorName}
                </span>
                {g.specialization && <span className="queue-column__spec">{g.specialization}</span>}
              </div>
              <span className="list-count queue-column__count">{g.items.length} pasien</span>
            </div>
            <div className="queue-column__body">
              {g.items.map((a) => (
                <QueueCard
                  key={a.id}
                  appointment={a}
                  busy={busyId === a.id}
                  onCall={() => changeStatus(a, 'called')}
                  onDone={() => changeStatus(a, 'done')}
                  onCancel={() => setToCancel(a)}
                />
              ))}
            </div>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <>
      <PageHeader
        title="Antrean Hari Ini"
        subtitle={formatLongDate()}
        actions={
          <Button variant="secondary" icon={RefreshCw} onClick={reload} loading={loading && Boolean(data)}>
            Muat Ulang
          </Button>
        }
      />
      {data && (
        <Card className="queue-sum" role="group" aria-label="Jumlah antrean per status">
          {counts.map(({ status, count }) => (
            <div key={status} className="queue-sum__item">
              <span className={`queue-sum__dot queue-sum__dot--${CHIP_TONE[status]}`} aria-hidden />
              <span className="queue-sum__label">{STATUS_LABEL[status]}</span>
              <span className="queue-sum__count">{count}</span>
            </div>
          ))}
        </Card>
      )}
      {body}

      <ConfirmDialog
        open={toCancel !== null}
        title="Batalkan janji temu?"
        icon={CircleX}
        confirmLabel="Ya, Batalkan"
        message={toCancel && <p>Antrean No. {toCancel.queue_number} atas nama {toCancel.patient_name} akan dibatalkan.</p>}
        loading={toCancel !== null && busyId === toCancel.id}
        onConfirm={() => toCancel && changeStatus(toCancel, 'cancelled')}
        onCancel={() => setToCancel(null)}
      />
    </>
  );
}

interface QueueCardProps {
  appointment: Appointment;
  busy: boolean;
  onCall: () => void;
  onDone: () => void;
  onCancel: () => void;
}

/** Kartu antrean. Selesai/Dibatalkan tampil ringkas satu baris tanpa keluhan. */
function QueueCard({ appointment: a, busy, onCall, onDone, onCancel }: QueueCardProps) {
  const active = a.status === 'waiting' || a.status === 'called';
  const tone = a.status === 'called' ? ' queue-card--called' : active ? '' : ' queue-card--closed';
  return (
    <div className={`queue-card${tone}`}>
      <QueueNumber value={a.queue_number} />
      {/* Nama lengkap, tidak dipotong, agar tidak salah panggil. */}
      <span className="queue-card__name">{a.patient_name}</span>
      <AppointmentStatusBadge status={a.status} />
      {a.complaint && (
        <p className="queue-card__detail" title={a.complaint}>
          {a.complaint}
        </p>
      )}
      {active ? (
        <div className="queue-card__actions">
          <Button variant="secondary" icon={CircleX} onClick={onCancel} disabled={busy}>
            Batalkan
          </Button>
          {a.status === 'waiting' ? (
            <Button icon={Megaphone} onClick={onCall} loading={busy}>
              Panggil
            </Button>
          ) : (
            <Button variant="success" icon={Check} onClick={onDone} loading={busy}>
              Selesai
            </Button>
          )}
        </div>
      ) : (
        <p className="queue-card__none sr-only">Tidak ada aksi untuk status ini</p>
      )}
    </div>
  );
}
