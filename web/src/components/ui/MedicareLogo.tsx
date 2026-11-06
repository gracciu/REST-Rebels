interface MedicareLogoProps {
  className?: string;
  /** Warna simbol. */
  color?: string;
  /** Teks untuk pembaca layar. */
  label?: string;
}

/** Garis tepi tanda tambah: lebar lengan 32, sudut luar membulat, sudut dalam melengkung halus. */
const PLUS_PATH =
  'M50 4H64A9 9 0 0 1 73 13V36A5 5 0 0 0 78 41H101A9 9 0 0 1 110 50V64A9 9 0 0 1 101 73H78A5 5 0 0 0 73 78V101A9 9 0 0 1 64 110H50A9 9 0 0 1 41 101V78A5 5 0 0 0 36 73H13A9 9 0 0 1 4 64V50A9 9 0 0 1 13 41H36A5 5 0 0 0 41 36V13A9 9 0 0 1 50 4Z';

/** Simbol MediCare sebagai SVG: transparan dan tetap tajam pada ukuran berapa pun. */
export function MedicareLogo({ className, color = '#7DD3FC', label = 'Logo MediCare' }: MedicareLogoProps) {
  return (
    <svg className={className} viewBox="0 0 114 114" role="img" aria-label={label} xmlns="http://www.w3.org/2000/svg">
      <path d={PLUS_PATH} fill="none" stroke={color} strokeWidth="8" />
    </svg>
  );
}
