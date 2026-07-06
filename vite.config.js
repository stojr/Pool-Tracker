import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // IMPORTANT for GitHub Pages: this must match your repo name.
  // If your repo is https://github.com/<you>/pool-tracker, leave as-is.
  // For local dev this has no effect.
  base: '/Pool-Tracker/',
});
