import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

type Theme = 'light' | 'dark';

const DARK_QUERY = '(prefers-color-scheme: dark)';

function deviceTheme(): Theme {
  return window.matchMedia(DARK_QUERY).matches ? 'dark' : 'light';
}

// Tombol ganti tema terang / gelap.
// Awalnya ikut tema perangkat, pilihan tidak disimpan permanen
export function ThemeToggle() {
  const [chosen, setChosen] = useState<Theme | null>(null);
  const [device, setDevice] = useState<Theme>(deviceTheme);
  const theme = chosen ?? device;

  // kalau user belum pilih, tema ikut pengaturan perangkat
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
