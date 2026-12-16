import { Platform, TextStyle } from 'react-native';
// Warna dan style yang dipakai di aplikasi
// Sebagian besar warna disamakan dengan Web

export const C = {
  // Warna utama
  navy: '#0B1E33',
  navyLight: '#16365A',
  accent: '#7DD3FC',
  onNavy: '#FFFFFF',
  onNavyMuted: '#C4D0DE',

  // Warna tombol
  primary: '#16365A', // kontras teks putih 12.28:1
  primaryPressed: '#0B1E33',
  primarySoft: '#E6EDF5',
  onPrimary: '#FFFFFF',
  link: '#0369A1', // tautan, sama dengan Web

  // Warna ikon
  sky: '#E0F2FE',
  skyText: '#075985',

  // Warna background
  page: '#F4F7FA',
  surface: '#FFFFFF',
  subtle: '#EEF3F7',
  border: '#E2E8EF',
  borderInput: '#7F8FA3',

  // Warna teks
  text: '#0F1C2B',
  text2: '#3D4F63',
  muted: '#5A6A7D',

  // Warna error
  error: '#B42318',
  errorSoft: '#FDECEA',
  overlay: 'rgba(8, 17, 30, 0.48)',
};

// Warna status janji temu
export const STATUS = {
  waiting: { label: 'Menunggu', bg: '#FCF1D9', fg: '#9A5B06' },
  called: { label: 'Dipanggil', bg: '#E0F2FE', fg: '#075985' },
  done: { label: 'Selesai', bg: '#E6F4EA', fg: '#166534' },
  cancelled: { label: 'Dibatalkan', bg: '#EEF2F6', fg: '#475569' },
} as const;

// Font judul dan isi
export const F = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  heading: 'PlusJakartaSans_700Bold',
  headingHeavy: 'PlusJakartaSans_800ExtraBold',
};

export const R = { sm: 8, md: 12, lg: 16, xl: 20, full: 999 };

// Tinggi minimal tombol
export const TOUCH = 48;

// Bayangan untuk card
export const SHADOW = {
  card: {
    shadowColor: '#0B1E33',
    shadowOpacity: 0.06,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  raised: {
    shadowColor: '#0B1E33',
    shadowOpacity: 0.12,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
} as const;

// Hilangkan outline input di web
// outlineStyle 'none' belum ada di tipe RN, jadi di-cast
export const NO_OUTLINE: TextStyle =
  Platform.OS === 'web' ? ({ outlineStyle: 'none', outlineWidth: 0 } as unknown as TextStyle) : {};
