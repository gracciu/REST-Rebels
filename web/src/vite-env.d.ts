/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Alamat REST API, mis. http://localhost:3000/api */
  readonly VITE_API_BASE_URL?: string;
  /** "true" = pakai data dummy untuk preview UI (tidak menyentuh database). */
  readonly VITE_USE_DUMMY_DATA?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
