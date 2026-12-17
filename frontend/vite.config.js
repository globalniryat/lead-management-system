import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

const vendorChunk = (name, packages) => ({ name, test: new RegExp(`node_modules[\\\\/](${packages.join('|')})[\\\\/]`) });

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', 'VITE_');
  if (mode === 'production' && !env.VITE_API_URL) {
    throw new Error('VITE_API_URL is not set. Set it to the API base URL (for example https://api.example.com/api/v1) before building.');
  }

  return {
    plugins: [react()],
    server: { port: 5173 },
    build: {
      // Keep every asset a real file so a strict CSP (img-src/font-src 'self') needs no data: URIs.
      assetsInlineLimit: 0,
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              vendorChunk('react', ['react', 'react-dom', 'react-router', 'react-router-dom', 'scheduler']),
              vendorChunk('mui', ['@mui', '@emotion']),
              vendorChunk('axios', ['axios']),
            ],
          },
        },
      },
    },
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: './tests/setup.js',
      testTimeout: 15000,
      include: ['tests/**/*.test.{js,jsx}'],
    },
  };
});
