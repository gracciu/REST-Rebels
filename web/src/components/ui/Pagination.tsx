import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  /** Kata benda untuk info, mis. "pasien". */
  noun: string;
  onPageChange: (page: number) => void;
}

type PageItem = number | 'gap-start' | 'gap-end';

/** Nomor halaman ringkas: 1 … 4 5 6 … 30. Semua nomor tampil bila halaman sedikit. */
function pageItems(page: number, pageCount: number): PageItem[] {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, i) => i + 1);
  let from = Math.max(2, Math.min(page - 1, pageCount - 4));
  let to = Math.min(pageCount - 1, Math.max(page + 1, 5));
  // Tanda … hanya dipakai bila menggantikan lebih dari satu nomor.
  if (from === 3) from = 2;
  if (to === pageCount - 2) to = pageCount - 1;
  const items: PageItem[] = [1];
  if (from > 2) items.push('gap-start');
  for (let p = from; p <= to; p += 1) items.push(p);
  if (to < pageCount - 1) items.push('gap-end');
  items.push(pageCount);
  return items;
}

/** Footer tabel: "Menampilkan 1–6 dari 6 pasien" + tombol halaman. Di ponsel: "Halaman x dari y". */
export function Pagination({ page, pageSize, total, noun, onPageChange }: PaginationProps) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);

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
        {pageItems(page, pageCount).map((p) =>
          typeof p === 'number' ? (
            <button
              key={p}
              type="button"
              className={`pagination__btn pagination__num${p === page ? ' is-active' : ''}`}
              aria-current={p === page ? 'page' : undefined}
              onClick={() => onPageChange(p)}
            >
              {p}
            </button>
          ) : (
            <span key={p} className="pagination__gap" aria-hidden>
              …
            </span>
          ),
        )}
        <span className="pagination__label">
          Halaman <b>{page}</b> dari <b>{pageCount}</b>
        </span>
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
