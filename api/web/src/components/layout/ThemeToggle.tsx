import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

type Theme = 'light' | 'dark';

const DARK_QUERY = '(prefers-color-scheme: dark)';

function deviceTheme(): Theme {
  return window.matchMedia(DARK_QUERY).matches ? 'dark' : 'light';
}

/**
 * Tombol tema terang/gelap di topbar.
 * Awalnya mengikuti pengaturan perangkat. Pilihan hanya disimpan di state
 * selama halaman terbuka (tidak ada penyimpanan permanen).
 */
export function ThemeToggle() {
  const [chosen, setChosen] = useState<Theme | null>(null);
  const [device, setDevice] = useState<Theme>(deviceTheme);
  const theme = chosen ?? device;

  // Selama pengguna belum memilih, tema ikut berubah bila pengaturan perangkat berubah.
  useEffect(() => {
    const media = window.matchMedia(DARK_QUERY);
    const onChange = () => setDevice(media.matches ? 'dark' : 'light');
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.dataset.theme = 'dark';
    else delete root.dataset.theme;
  }, [theme]);

  const isDark = theme === 'dark';
  const label = isDark ? 'Ganti ke tema terang' : 'Ganti ke tema gelap';

  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label={label}
      onClick={() => setChosen(isDark ? 'light' : 'dark')}
    >
      {isDark ? <Sun size={18} aria-hidden /> : <Moon size={18} aria-hidden />}
    </button>
  );
}
