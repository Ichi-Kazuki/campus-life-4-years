import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // The game shell (React + Motion + all game data) is ~230 kB gzipped; charts load lazily.
    chunkSizeWarningLimit: 800,
  },
});
