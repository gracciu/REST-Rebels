import { useState } from 'react';

/** Pagination di sisi klien. Halaman otomatis dibatasi jika jumlah data berkurang. */
export function usePagination<T>(items: T[], pageSize = 10) {
  const [page, setPage] = useState(1);
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const current = Math.min(page, pageCount);
  const pageItems = items.slice((current - 1) * pageSize, current * pageSize);
  return { page: current, setPage, pageItems, pageSize, total: items.length };
}
