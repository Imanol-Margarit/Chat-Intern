import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // En desenvolupament, les crides a /api es redirigeixen al backend
      '/api': 'http://localhost:4000',
    },
  },
});
