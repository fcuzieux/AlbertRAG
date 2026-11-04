import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Configuration du proxy pour contourner les problèmes CORS avec Freebox
    // Toutes les requêtes vers /freebox-proxy/* seront proxyfiées vers https://ammace.freeboxos.fr/webhook/*
    proxy: {
      '/freebox-proxy': {
        target: 'https://ammace.freeboxos.fr/webhook',
        changeOrigin: true,
        secure: false, // Désactive la vérification SSL (nécessaire pour les certificats auto-signés de Freebox)
        rewrite: (path) => path.replace(/^\/freebox-proxy/, ''),
      },
    },
  },
});
