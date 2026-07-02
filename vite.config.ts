import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/transformer-quest/',
  plugins: [react()],
  test: {
    environment: 'node',
    globals: true
  }
});
