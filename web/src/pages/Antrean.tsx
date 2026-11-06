import { useCallback, useState } from 'react';
import { Check, CircleX, ListOrdered, Megaphone, RefreshCw, Stethoscope } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { AppointmentStatusBadge, Badge } from '../components/ui/Badge';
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
              <Skeleton height={72} />
              <Skeleton height={72} />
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
              <Stethoscope size={20} className="queue-column__icon" aria-hidden />
              <div className="queue-column__doctor">
                <span className="queue-column__name">{g.doctorName}</span>
                <span className="text-muted">{g.specialization}</span>
              </div>
              <span className="queue-column__count">{g.items.length} pasien</span>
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
        <div className="queue-chips" aria-label="Jumlah antrean per status">
          {counts.map(({ status, count }) => (
            <Badge key={status} tone={CHIP_TONE[status]}>
              {STATUS_LABEL[status]}: {count}
            </Badge>
          ))}
        </div>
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

function QueueCard({ appointment: a, busy, onCall, onDone, onCancel }: QueueCardProps) {
  const active = a.status === 'waiting' || a.status === 'called';
  return (
    <div className={`queue-card${a.status === 'called' ? ' queue-card--called' : ''}`}>
      <div className="queue-card__top">
        <span className="queue-card__number">{a.queue_number}</span>
        <div className="queue-card__info">
          <span className="queue-card__name">{a.patient_name}</span>
          <span className="queue-card__detail" title={a.complaint ?? undefined}>
            {a.medical_record_no}
            {a.complaint ? ` · ${a.complaint}` : ''}
          </span>
          <AppointmentStatusBadge status={a.status} />
        </div>
      </div>
      {active ? (
        <div className="queue-card__actions">
          <Button variant="secondary" size="sm" icon={CircleX} onClick={onCancel} disabled={busy}>
            Batalkan
          </Button>
          {a.status === 'waiting' ? (
            <Button size="sm" icon={Megaphone} onClick={onCall} loading={busy}>
              Panggil
            </Button>
          ) : (
            <Button variant="success" size="sm" icon={Check} onClick={onDone} loading={busy}>
              Selesai
            </Button>
          )}
        </div>
      ) : (
        <p className="queue-card__none">Tidak ada aksi untuk status ini</p>
      )}
    </div>
  );
}
