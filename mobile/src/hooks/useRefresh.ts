import { useCallback, useState } from 'react';
import { useApp } from '../context/AppContext';
import { success } from '../utils/haptics';

// Tarik ke bawah untuk refresh: ambil ulang data dokter dan janji temu dari API
export default function useRefresh() {
  const { reload } = useApp();
  const [refreshing, setRefreshing] = useState(false);
  const [tick, setTick] = useState(0);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await reload();
    // tick dipakai supaya jadwal (hari ini / besok) dihitung ulang
    setTick((t) => t + 1);
    setRefreshing(false);
    success();
  }, [reload]);

  return { refreshing, onRefresh, tick };
}
