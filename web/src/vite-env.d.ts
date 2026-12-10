/// <reference types="vite/client" />

interface ImportMetaEnv {
  // alamat API
  readonly VITE_API_BASE_URL?: string;
  // "true" = pakai data dummy
  readonly VITE_USE_DUMMY_DATA?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
