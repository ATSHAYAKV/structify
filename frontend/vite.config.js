import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        // Don't throw errors if backend is down
        configure: (proxy) => {
          proxy.on('error', (err) => {
            console.log('[proxy] Backend not available (this is OK during frontend-only development)');
          });
        }
      },
      '/socket.io': {
        target: 'http://localhost:5000',
        ws: true,
        // Don't throw errors if backend is down
        configure: (proxy) => {
          proxy.on('error', (err) => {
            // Silently ignore WebSocket proxy errors when backend is down
          });
        }
      }
    }
  }
});