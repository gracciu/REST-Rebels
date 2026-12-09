interface MedicareLogoProps {
  className?: string;
  /** Warna simbol. */
  color?: string;
  /** Teks untuk pembaca layar. */
  label?: string;
}

/** Garis tepi tanda tambah (Design System v0.4): sudut luar membulat, sudut dalam melengkung halus. */
const PLUS_PATH =
  'M50 6H64A9 9 0 0 1 73 15V35A6 6 0 0 0 79 41H99A9 9 0 0 1 108 50V64A9 9 0 0 1 99 73H79A6 6 0 0 0 73 79V99A9 9 0 0 1 64 108H50A9 9 0 0 1 41 99V79A6 6 0 0 0 35 73H15A9 9 0 0 1 6 64V50A9 9 0 0 1 15 41H35A6 6 0 0 0 41 35V15A9 9 0 0 1 50 6Z';

/** Simbol MediCare sebagai SVG: garis biru muda dengan isi tipis, tetap tajam pada ukuran berapa pun. */
export function MedicareLogo({ className, color = '#7DD3FC', label = 'Logo MediCare' }: MedicareLogoProps) {
  return (
    <svg className={className} viewBox="0 0 114 114" role="img" aria-label={label} xmlns="http://www.w3.org/2000/svg">
      <path d={PLUS_PATH} fill={color} fillOpacity={0.14} stroke={color} strokeWidth="9" strokeLinejoin="round" />
    </svg>
  );
}
