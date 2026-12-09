import { TriangleAlert } from 'lucide-react';

/** Penanda jelas bahwa aplikasi sedang memakai data dummy, bukan data database. */
export function DummyDataBanner() {
  return (
    <div className="dummy-banner" role="status">
      <TriangleAlert size={18} aria-hidden />
      <p>
        <strong>MODE DATA DUMMY</strong> — Data di halaman ini hanya contoh untuk preview tampilan dan{' '}
        <strong>tidak tersimpan di database</strong>. Set <code>VITE_USE_DUMMY_DATA=false</code> untuk memakai REST API.
      </p>
    </div>
  );
}
