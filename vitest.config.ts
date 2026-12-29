import { defineConfig } from 'vitest/config';

// Каждый пакет со своими настройками: у клиента — алиас @/ из его vite.config.ts.
export default defineConfig({
  test: { projects: ['backend', 'client'] },
});
