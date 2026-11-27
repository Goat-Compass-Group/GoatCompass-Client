/// <reference types="vite/client" />

/** Khai báo kiểu cho biến môi trường trong .env, để dùng import.meta.env có kiểm tra kiểu. */
interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
