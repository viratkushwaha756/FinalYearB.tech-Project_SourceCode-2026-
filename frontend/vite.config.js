import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@components': path.resolve(__dirname, './src/components'),
      '@pages': path.resolve(__dirname, './src/pages'),
      '@utils': path.resolve(__dirname, './src/utils'),
      '@context': path.resolve(__dirname, './src/context'),
      '@assets': path.resolve(__dirname, './src/assets'),
    },
  },
  server: {
    port: 5173,
    open: true,
    host: '127.0.0.1',
    cors: true,
    strictPort: true,
    
    // Proxy configuration
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:5000',
        changeOrigin: true,
        secure: false,
      },
      // NOTE:
      // Do NOT proxy `/properties` through Vite.
      // That path is used by the React router for the Properties listing page.
      // Keeping it here would cause the browser to hit the backend directly
      // and show raw JSON instead of the React UI.
      '/uploads': {
        target: 'http://127.0.0.1:5000',
        changeOrigin: true,
        secure: false,
      }
    },
    
    hmr: {
      host: '127.0.0.1',
      port: 5173,
      protocol: 'ws',
      overlay: true,
    },
    
    watch: {
      usePolling: false,
      ignored: ['**/node_modules/**', '**/.git/**'],
    },
    
    fs: {
      strict: false,
      allow: ['..'],
    },
  },
  
  build: {
    outDir: 'dist',
    sourcemap: true,
    minify: 'esbuild',
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'ui-vendor': ['axios', 'react-toastify'],
        },
      },
    },
    chunkSizeWarningLimit: 1000,
  },
  
  define: {
    'process.env': {},
  },
  
  preview: {
    port: 5173,
    host: '127.0.0.1',
    strictPort: true,
  },
  
  css: {
    devSourcemap: true,
    modules: {
      localsConvention: 'camelCase',
    },
  },
  
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-router-dom'],
  },
  
  clearScreen: false,
});