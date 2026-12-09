import { useCallback, useEffect, useState } from 'react';
import type { ApiError } from '../types/api';
import { isApiError } from '../services/api';

interface Result<T> {
  fetcher: () => Promise<T>;
  version: number;
  data?: T;
  error?: ApiError;
}

/**
 * Mengambil data dari API dan menyimpannya di state React.
 * - `fetcher` harus dibungkus useCallback agar request hanya diulang saat parameternya berubah.
 * - `reload()` mengambil ulang data (dipakai setelah tambah/ubah/hapus).
 */
export function useApi<T>(fetcher: () => Promise<T>) {
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState<Result<T> | null>(null);

  useEffect(() => {
    let active = true;
    fetcher().then(
      (data) => {
        if (active) setResult({ fetcher, version, data });
      },
      (err: unknown) => {
        if (!active) return;
        const error: ApiError = isApiError(err)
          ? err
          : { status: 0, message: 'Terjadi kesalahan yang tidak terduga.', fieldErrors: {} };
        setResult({ fetcher, version, error });
      },
    );
    return () => {
      active = false;
    };
  }, [fetcher, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);

  // Sedang memuat jika hasil terakhir belum sesuai dengan request yang aktif.
  const loading = !result || result.fetcher !== fetcher || result.version !== version;
  // Data terakhir tetap ditampilkan saat memuat ulang (mis. saat mengetik pencarian).
  return { data: result?.data, error: loading ? undefined : result?.error, loading, reload };
}
