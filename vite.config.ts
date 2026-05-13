import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import electron from 'vite-plugin-electron';
import renderer from 'vite-plugin-electron-renderer';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [
        react(),
        electron([
          {
            entry: 'electron/main.ts',
            // Добавляем настройки сборки для главного процесса
            vite: {
              build: {
                rollupOptions: {
                  // Указываем Vite НЕ упаковывать эти модули
                  external: [
                    '@prisma/client',
                    '.prisma/client',
                    'better-sqlite3',
                    '@prisma/adapter-better-sqlite3'
                  ]
                }
              }
            }
          },
          {
            entry: 'electron/preload.ts',
            onstart(options) {
              options.reload()
            },
          },
        ]),
        renderer(),
      ],
      define: {
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});