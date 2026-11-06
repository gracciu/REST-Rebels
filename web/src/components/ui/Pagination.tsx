import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  /** Kata benda untuk info, mis. "pasien". */
  noun: string;
  onPageChange: (page: number) => void;
}

/** Footer tabel: "Menampilkan 1–6 dari 6 pasien" + tombol halaman. */
export function Pagination({ page, pageSize, total, noun, onPageChange }: PaginationProps) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);
  const pages = Array.from({ length: pageCount }, (_, i) => i + 1);

  return (
    <div className="pagination">
      <p className="pagination__info">
        Menampilkan {start}–{end} dari {total} {noun}
      </p>
      <nav className="pagination__pages" aria-label="Navigasi halaman">
        <button
          type="button"
          className="pagination__btn"
          aria-label="Halaman sebelumnya"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft size={16} aria-hidden />
        </button>
        {pages.map((p) => (
          <button
            key={p}
            type="button"
            className={`pagination__btn${p === page ? ' is-active' : ''}`}
            aria-current={p === page ? 'page' : undefined}
            onClick={() => onPageChange(p)}
          >
            {p}
          </button>
        ))}
        <button
          type="button"
          className="pagination__btn"
          aria-label="Halaman berikutnya"
          disabled={page >= pageCount}
          onClick={() => onPageChange(page + 1)}
        >
          <ChevronRight size={16} aria-hidden />
        </button>
      </nav>
    </div>
  );
}
