import { Platform } from 'react-native';

// Khusus versi web (browser HP / laptop).
// Saat teks atau gambar ditekan lama, browser biasanya memblok teks dan
// memunculkan "bayangan" yang bisa diseret, jadi teks terlihat terbang.
// Di sini fitur itu dimatikan, kecuali untuk kolom input supaya tetap bisa diketik.
if (Platform.OS === 'web' && typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = `
    * {
      -webkit-user-select: none;
      user-select: none;
      -webkit-touch-callout: none;
      -webkit-tap-highlight-color: transparent;
    }
    input, textarea {
      -webkit-user-select: text;
      user-select: text;
    }
    img {
      -webkit-user-drag: none;
      pointer-events: none;
    }
  `;
  document.head.appendChild(style);
  // cegah teks atau gambar diseret
  document.addEventListener('dragstart', (e) => e.preventDefault());
}
