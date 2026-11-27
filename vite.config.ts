import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  // Đọc .env của thư mục này (cấu hình Vite chạy trước khi import.meta.env có giá trị)
  const env = loadEnv(mode, fileURLToPath(new URL('.', import.meta.url)), 'VITE_');

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    server: {
      port: 5173,
      // /api được chuyển tiếp sang backend: trình duyệt chỉ gọi cùng origin, không cần CORS khi dev
      proxy: {
        '/api': env.VITE_DEV_PROXY_TARGET || 'http://localhost:8081',
      },
    },
  };
});
