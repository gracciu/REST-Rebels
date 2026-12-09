import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SearchX, UserPlus, Users } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { SearchInput } from '../components/ui/SearchInput';
import { Pagination } from '../components/ui/Pagination';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState, ErrorState, TableSkeleton } from '../components/ui/States';
import { PatientTable } from '../components/patients/PatientTable';
import { useApi } from '../hooks/useApi';
import { useDebounce } from '../hooks/useDebounce';
import { usePagination } from '../hooks/usePagination';
import { useToast } from '../context/useToast';
import { patientService } from '../services/patientService';
import type { Patient } from '../types/patient';
import { errorMessage } from '../utils/apiErrors';
import { patientLabel } from '../utils/format';

/** Data Pasien (HF-02): GET daftar pasien + pencarian di sisi Web, hapus dengan konfirmasi. */
export function DaftarPasien() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search.trim());
  const fetcher = useCallback(() => patientService.getAll(), []);
  const { data, error, loading, reload } = useApi(fetcher);
  // REST API saat ini belum mendukung pencarian, jadi data disaring di sisi Web (nama dan No. HP).
  const keyword = debouncedSearch.toLowerCase();
  const patients = (data ?? []).filter((p) => !keyword || `${p.name} ${p.phone ?? ''}`.toLowerCase().includes(keyword));
  const { page, setPage, pageItems, pageSize, total } = usePagination(patients);

  const [toDelete, setToDelete] = useState<Patient | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function confirmDelete() {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await patientService.remove(toDelete.id);
      showToast('success', 'Pasien berhasil dihapus', `Data ${patientLabel(toDelete)} telah dihapus.`);
      setToDelete(null);
      reload();
    } catch (err) {
      showToast('error', 'Gagal menghapus pasien', errorMessage(err));
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  }

  function onSearchChange(value: string) {
    setSearch(value);
    setPage(1);
  }

  let body;
  if (error) {
    body = <ErrorState message={error.message} onRetry={reload} />;
  } else if (!data) {
    body = <TableSkeleton columns={6} label="Memuat data pasien…" />;
  } else if (patients.length === 0 && debouncedSearch) {
    body = (
      <EmptyState
        icon={SearchX}
        title="Pasien tidak ditemukan"
        message={`Tidak ada pasien yang cocok dengan "${debouncedSearch}".`}
        action={
          <Button variant="secondary" onClick={() => onSearchChange('')}>
            Hapus Pencarian
          </Button>
        }
      />
    );
  } else if (patients.length === 0) {
    body = (
      <EmptyState
        title="Belum ada data pasien"
        message="Tambahkan pasien pertama untuk mulai mengelola data klinik."
        action={
          <Button icon={UserPlus} onClick={() => navigate('/pasien/baru')}>
            Tambah Pasien
          </Button>
        }
      />
    );
  } else {
    body = (
      <>
        <PatientTable
          patients={pageItems}
          onView={(p) => navigate(`/pasien/${p.id}`)}
          onEdit={(p) => navigate(`/pasien/${p.id}/ubah`)}
          onDelete={setToDelete}
        />
        <Pagination page={page} pageSize={pageSize} total={total} noun="pasien" onPageChange={setPage} />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Data Pasien"
        subtitle="Kelola data identitas pasien klinik"
        actions={
          <Button icon={UserPlus} onClick={() => navigate('/pasien/baru')}>
            Tambah Pasien
          </Button>
        }
      />

      <Card className="card--table patient-list">
        <div className="table-toolbar list-toolbar">
          <SearchInput
            className="toolbar-search toolbar-search--patient"
            value={search}
            onChange={onSearchChange}
            label="Cari pasien"
            placeholder="Cari nama atau No. HP…"
          />
          <span className="table-toolbar__count list-count" aria-live="polite">
            {data && <Users size={14} aria-hidden />}
            {loading && data ? 'Memuat…' : data ? `${patients.length} pasien` : ''}
          </span>
        </div>
        {body}
      </Card>

      <ConfirmDialog
        open={toDelete !== null}
        title="Hapus pasien?"
        message={
          toDelete && (
            <>
              <p>
                Data {patientLabel(toDelete)} akan dihapus permanen dan tidak dapat dikembalikan.
              </p>
              <p className="confirm__note">Pasien yang masih memiliki janji temu tidak dapat dihapus.</p>
            </>
          )
        }
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
