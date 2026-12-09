import { useCallback, useState } from 'react';
import { Plus, SearchX, Stethoscope } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { SearchInput } from '../components/ui/SearchInput';
import { Pagination } from '../components/ui/Pagination';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState, ErrorState, TableSkeleton } from '../components/ui/States';
import { DoctorTable } from '../components/doctors/DoctorTable';
import { DoctorFormModal } from '../components/doctors/DoctorFormModal';
import { useApi } from '../hooks/useApi';
import { useDebounce } from '../hooks/useDebounce';
import { usePagination } from '../hooks/usePagination';
import { useToast } from '../context/useToast';
import { doctorService } from '../services/doctorService';
import type { Doctor, DoctorInput } from '../types/doctor';
import { errorMessage, toSubmitResult } from '../utils/apiErrors';

/** Data Dokter (HF-06): CRUD dokter dengan modal dan pencarian. */
export function DaftarDokter() {
  const { showToast } = useToast();
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search.trim());

  const fetcher = useCallback(() => doctorService.getAll({ search: debouncedSearch }), [debouncedSearch]);
  const { data, error, loading, reload } = useApi(fetcher);
  const doctors = data ?? [];
  const { page, setPage, pageItems, pageSize, total } = usePagination(doctors);

  // Modal form: undefined = tertutup, null = tambah, Doctor = ubah
  const [editing, setEditing] = useState<Doctor | null | undefined>(undefined);
  const [modalKey, setModalKey] = useState(0);
  const [toDelete, setToDelete] = useState<Doctor | null>(null);
  const [deleting, setDeleting] = useState(false);

  function openForm(doctor: Doctor | null) {
    setModalKey((k) => k + 1);
    setEditing(doctor);
  }

  async function handleSubmit(values: DoctorInput) {
    // Kolom email unik di database. Dicek lebih dulu di Web agar galat muncul langsung di field email.
    const email = values.email.trim();
    if (doctors.some((d) => d.email === email && d.id !== editing?.id)) {
      return { fieldErrors: { email: 'Email sudah digunakan dokter lain' } };
    }
    try {
      if (editing) {
        await doctorService.update(editing.id, values);
        showToast('success', 'Data dokter berhasil diperbarui', values.name.trim());
      } else {
        await doctorService.create(values);
        showToast('success', 'Dokter berhasil ditambahkan', values.name.trim());
      }
      setEditing(undefined);
      reload();
      return undefined;
    } catch (err) {
      return toSubmitResult(err);
    }
  }

  async function confirmDelete() {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await doctorService.remove(toDelete.id);
      showToast('success', 'Dokter berhasil dihapus', `Data ${toDelete.name} telah dihapus.`);
      reload();
    } catch (err) {
      showToast('error', 'Gagal menghapus dokter', errorMessage(err));
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  }

  const filtered = debouncedSearch !== '';

  let body;
  if (error) {
    body = <ErrorState message={error.message} onRetry={reload} />;
  } else if (!data) {
    body = <TableSkeleton columns={5} label="Memuat data dokter…" />;
  } else if (doctors.length === 0 && filtered) {
    body = (
      <EmptyState
        icon={SearchX}
        title="Dokter tidak ditemukan"
        message="Tidak ada dokter yang cocok dengan pencarian."
        action={
          <Button variant="secondary" onClick={() => setSearch('')}>
            Reset Pencarian
          </Button>
        }
      />
    );
  } else if (doctors.length === 0) {
    body = (
      <EmptyState
        title="Belum ada data dokter"
        message="Tambahkan dokter agar pasien dapat membuat janji temu."
        action={
          <Button icon={Plus} onClick={() => openForm(null)}>
            Tambah Dokter
          </Button>
        }
      />
    );
  } else {
    body = (
      <>
        <DoctorTable doctors={pageItems} onEdit={openForm} onDelete={setToDelete} />
        <Pagination page={page} pageSize={pageSize} total={total} noun="dokter" onPageChange={setPage} />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Data Dokter"
        subtitle="Kelola data dokter klinik"
        actions={
          <Button icon={Plus} onClick={() => openForm(null)}>
            Tambah Dokter
          </Button>
        }
      />

      <Card className="card--table doctor-list">
        <div className="table-toolbar list-toolbar">
          <SearchInput
            className="toolbar-search toolbar-search--doctor"
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            label="Cari dokter"
            placeholder="Cari nama, email, atau No. STR…"
          />
          <span className="table-toolbar__count list-count" aria-live="polite">
            {data && <Stethoscope size={14} aria-hidden />}
            {loading && data ? 'Memuat…' : data ? `${doctors.length} dokter` : ''}
          </span>
        </div>
        {body}
      </Card>

      {editing !== undefined && (
        <DoctorFormModal key={modalKey} doctor={editing} onClose={() => setEditing(undefined)} onSubmit={handleSubmit} />
      )}

      <ConfirmDialog
        open={toDelete !== null}
        title="Hapus dokter?"
        message={
          toDelete && <p>Data {toDelete.name} akan dihapus permanen dan tidak dapat dikembalikan.</p>
        }
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
