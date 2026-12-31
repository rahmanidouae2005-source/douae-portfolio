import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const requestedBase = process.env.VITE_BASE;
const base = requestedBase
  ? requestedBase.replace(/\/*$/, '') + '/'
  : process.env.VERCEL ? '/' : '/douae-portfolio/';

export default defineConfig({
  base,
  plugins: [
    react(),
    {
      name: 'public-font-base',
      enforce: 'pre',
      transform(code, id) {
        if (id.split('?')[0].endsWith('/src/index.css')) {
          return { code: code.replaceAll('%BASE_URL%', base), map: null };
        }
      },
    },
  ],
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'lucide-react'],
          motion: ['gsap', 'lenis']
        }
      }
    }
  }
});
