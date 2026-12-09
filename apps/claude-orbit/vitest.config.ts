import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.test.ts', 'tests/**/*.test.tsx'],
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      '@claude-orbit/shared': path.resolve(__dirname, '../../packages/shared/src'),
      '@claude-orbit/event-adapter': path.resolve(__dirname, '../../packages/event-adapter/src'),
      '@claude-orbit/design-system': path.resolve(__dirname, '../../packages/design-system/src'),
    },
  },
});
