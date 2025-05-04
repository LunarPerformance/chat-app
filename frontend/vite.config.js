import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  server: {
    port: '3000',
    proxy: {
      '/foo': 'http://localhost:5000',
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        rewrite: path => path.replace(/^\/api/, ''),
      },
    },
  },
  test: {
    environment: 'happy-dom', // Or 'jsdom'
    globals: true,
    setupFiles: ['./tests/setup.ts'], // Optional: for setup tasks
  },
  plugins: [react()],
});
