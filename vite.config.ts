import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');
  return {
    plugins: [react(), tailwindcss()],
    define: {
      'process.env.GEMINI_API_KEY':   JSON.stringify(env.GEMINI_API_KEY),
      // Configurable backend base URL.
      // Leave empty in development — the proxy below handles forwarding.
      // Set to the full backend URL (e.g. https://api.example.com) in production.
      'process.env.VITE_API_BASE_URL': JSON.stringify(env.VITE_API_BASE_URL ?? ''),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify — file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      proxy: {
        // Forward all /api/* requests to the Flask backend during development.
        // This avoids CORS entirely — the browser sees requests to the same
        // origin (localhost:3000); Vite transparently rewrites them to localhost:5000.
        // Set VITE_API_BASE_URL in Front/.env to override the backend target.
        '/api': {
          target: env.VITE_API_BASE_URL || 'http://localhost:5000',
          changeOrigin: true,
        },
        // Forward /static/* so avatar images served by Flask are reachable
        // from the Vite dev server without CORS issues.
        '/static': {
          target: env.VITE_API_BASE_URL || 'http://localhost:5000',
          changeOrigin: true,
        },
      },
    },
  };
});
