import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      '@claude-orbit/shared': path.resolve(__dirname, '../../packages/shared/src'),
      '@claude-orbit/event-adapter': path.resolve(__dirname, '../../packages/event-adapter/src'),
      '@claude-orbit/design-system': path.resolve(__dirname, '../../packages/design-system/src'),
    },
  },
  build: {
    outDir: 'dist/renderer',
    emptyOutDir: true,
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5174',
        changeOrigin: true,
      },
    },
  },
});
