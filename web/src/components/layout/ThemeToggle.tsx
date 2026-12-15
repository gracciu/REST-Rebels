import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

type Theme = 'light' | 'dark';

// Tombol ganti tema terang / gelap.
// Awalnya selalu terang, pilihan tidak disimpan permanen
// (hilang saat halaman di-refresh)
export function ThemeToggle() {
  // ikut tema yang sedang dipakai, mis. setelah pindah dari halaman login
  const [theme, setTheme] = useState<Theme>(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');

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
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
    >
      {isDark ? <Sun size={18} aria-hidden /> : <Moon size={18} aria-hidden />}
    </button>
  );
}
