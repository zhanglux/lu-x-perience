import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative asset paths, so the built app works at any address,
// such as /lu-x-perience/playground/boltz-lab/ on GitHub Pages.
export default defineConfig({
  base: './',
  plugins: [react()],
});
