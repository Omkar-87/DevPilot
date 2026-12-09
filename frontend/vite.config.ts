import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Point this at the Spring Boot backend once the UI is wired to real data.
    proxy: { '/api': 'http://localhost:8080' },
  },
});
