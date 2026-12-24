import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite-plus';

export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/hhkb-typist/' : '/',
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 600,
  },
  fmt: {
    singleQuote: true,
    arrowParens: 'avoid',
    printWidth: 110,
    trailingComma: 'all',
    ignorePatterns: ['dist/', 'node_modules/', 'pnpm-lock.yaml'],
  },
  lint: {
    ignorePatterns: ['dist/', 'node_modules/'],
    plugins: ['oxc', 'unicorn', 'typescript', 'react'],
    rules: {
      'react/exhaustive-deps': 'error',
      'vite-plus/prefer-vite-plus-imports': 'off',
    },
  },
}));
