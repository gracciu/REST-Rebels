import { useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CalendarCheck, CalendarPlus, Inbox, ListOrdered, Stethoscope, UserPlus, Users } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { Card, CardHeader } from '../components/ui/Card';
import { StatCard } from '../components/ui/StatCard';
import { AppointmentStatusBadge } from '../components/ui/Badge';
import { QueueNumber } from '../components/ui/QueueNumber';
import { EmptyState, ErrorState, Skeleton, TableSkeleton } from '../components/ui/States';
import { useApi } from '../hooks/useApi';
import { dashboardService } from '../services/dashboardService';
import { appointmentService } from '../services/appointmentService';
import type { AppointmentStatus } from '../types/appointment';
import { STATUS_LABEL, todayIso } from '../utils/format';

const QUEUE_ROWS: { status: AppointmentStatus; key: 'waiting' | 'called' | 'done' | 'cancelled'; color: string }[] = [
  { status: 'waiting', key: 'waiting', color: 'var(--color-warning)' },
  { status: 'called', key: 'called', color: 'var(--color-primary-600)' },
  { status: 'done', key: 'done', color: 'var(--color-success)' },
  { status: 'cancelled', key: 'cancelled', color: 'var(--color-text-muted)' },
];

/** Dashboard Admin (HF-01): ringkasan, janji temu hari ini, dan ringkasan antrean. */
export function Dashboard() {
  const navigate = useNavigate();
  const summaryFetcher = useCallback(() => dashboardService.getSummary(), []);
  const todayFetcher = useCallback(() => appointmentService.getAll({ date: todayIso() }), []);
  const summary = useApi(summaryFetcher);
  const today = useApi(todayFetcher);

  const s = summary.data;
  const queue = s?.today_queue;
  const todayRows = today.data?.slice(0, 8) ?? [];

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle="Ringkasan aktivitas klinik hari ini"
        actions={
          <>
            <Button variant="secondary" icon={CalendarPlus} onClick={() => navigate('/janji-temu/baru')}>
              Buat Janji Temu
            </Button>
            <Button icon={UserPlus} onClick={() => navigate('/pasien/baru')}>
              Tambah Pasien
            </Button>
          </>
        }
      />

      {summary.error ? (
        <Card>
          <ErrorState message={summary.error.message} onRetry={summary.reload} />
        </Card>
      ) : (
        <div className="stat-grid">
          {!s ? (
            Array.from({ length: 3 }, (_, i) => (
              <Card key={i} className="stat-card stat-card--loading">
                <Skeleton width={40} height={40} />
                <Skeleton width="45%" />
                <Skeleton width="15%" />
              </Card>
            ))
          ) : (
            <>
              <StatCard icon={Users} tone="primary" label="Total Pasien" value={s.total_patients} caption="Terdaftar di sistem" />
              <StatCard
                icon={Stethoscope}
                tone="primary"
                label="Total Dokter"
                value={s.total_doctors}
                caption={`${s.active_doctors} dokter aktif`}
              />
              <StatCard
                icon={CalendarCheck}
                tone="primary"
                label="Total Janji Temu"
                value={s.total_appointments}
                caption="Semua tanggal"
              />
            </>
          )}
        </div>
      )}

      <div className="dashboard-grid">
        <Card className="card--table dashboard-grid__main">
          <CardHeader
            title="Janji Temu Hari Ini"
            action={
              <Link to="/janji-temu" className="link">
                Lihat semua
              </Link>
            }
          />
          {today.error ? (
            <ErrorState message={today.error.message} onRetry={today.reload} />
          ) : !today.data ? (
            <TableSkeleton columns={4} label="Memuat janji temu…" />
          ) : today.data.length === 0 ? (
            <EmptyState
              icon={Inbox}
              title="Belum ada janji temu hari ini"
              message="Janji temu yang dibuat untuk hari ini akan tampil di sini."
              action={
                <Button icon={CalendarPlus} onClick={() => navigate('/janji-temu/baru')}>
                  Buat Janji Temu
                </Button>
              }
            />
          ) : (
            <>
              <div className="table-wrap dashboard-table">
                <table className="table">
                  <thead>
                    <tr>
                      <th style={{ width: 76 }}>No.</th>
                      <th style={{ width: '36%' }}>Pasien</th>
                      <th>Dokter</th>
                      <th style={{ width: 148 }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {todayRows.map((a) => (
                      <tr key={a.id}>
                        <td>
                          <QueueNumber value={a.queue_number} />
                        </td>
                        <td>
                          <span className="cell-main">{a.patient_name}</span>
                        </td>
                        <td>
                          <span className="cell-main">{a.doctor_name}</span>
                          <span className="cell-sub">{a.doctor_specialization}</span>
                        </td>
                        <td>
                          <AppointmentStatusBadge status={a.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {/* Ponsel: daftar ringkas, isi sama dengan tabel. */}
              <ul className="dashboard-list" aria-label="Janji temu hari ini">
                {todayRows.map((a) => (
                  <li key={a.id}>
                    <QueueNumber value={a.queue_number} />
                    <span className="cell-main">{a.patient_name}</span>
                    <span className="cell-sub">
                      {a.doctor_name} · {a.doctor_specialization}
                    </span>
                    <AppointmentStatusBadge status={a.status} />
                  </li>
                ))}
              </ul>
            </>
          )}
        </Card>

        <div className="dashboard-side">
          {summary.error ? null : !s ? (
            <Card className="stat-card stat-card--loading stat-card--loading-highlight">
              <Skeleton width={44} height={44} />
              <Skeleton width="50%" />
              <Skeleton width="35%" />
            </Card>
          ) : (
            <StatCard
              icon={ListOrdered}
              tone="primary"
              label="Antrean Hari Ini"
              value={s.today_queue.total}
              caption={`${s.today_queue.waiting} menunggu`}
              highlight
            />
          )}

          <Card className="queue-summary">
            <CardHeader title="Ringkasan Antrean Hari Ini" />
            <div className="queue-summary__body">
              <div
                className="queue-summary__bar"
                role="img"
                aria-label={
                  queue
                    ? QUEUE_ROWS.map(({ status, key }) => `${STATUS_LABEL[status]} ${queue[key]} pasien`).join(', ')
                    : 'Memuat ringkasan antrean'
                }
              >
                {queue &&
                  queue.total > 0 &&
                  QUEUE_ROWS.filter(({ key }) => queue[key] > 0).map(({ key, color }) => (
                    <span key={key} style={{ width: `${(queue[key] / queue.total) * 100}%`, background: color }} />
                  ))}
              </div>
              <ul className="queue-summary__list">
                {QUEUE_ROWS.map(({ status, key }) => (
                  <li key={status}>
                    <AppointmentStatusBadge status={status} />
                    <span className="queue-summary__count">{queue ? `${queue[key]} pasien` : '–'}</span>
                  </li>
                ))}
              </ul>
              <Button variant="secondary" icon={ListOrdered} block onClick={() => navigate('/antrean')} className="queue-summary__btn">
                Buka Halaman Antrean
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
