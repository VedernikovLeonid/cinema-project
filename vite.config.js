import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { copyFileSync, mkdirSync, readdirSync } from 'fs';
import { join } from 'path';

// Плагин для копирования HTML файлов
function copyHtmlPlugin() {
  return {
    name: 'copy-html-plugin',
    closeBundle() {
      const srcDir = 'src';
      const distDir = 'dist';
      const files = readdirSync(srcDir);

      files.forEach((file) => {
        if (file.endsWith('.html') && file !== 'index.html') {
          copyFileSync(join(srcDir, file), join(distDir, file));
        }
      });
    },
  };
}

export default defineConfig({
  root: 'src',
  build: {
    outDir: '../dist',
    emptyOutDir: true,
  },
  server: {
    port: 3000,
    open: true,
  },
  plugins: [react(), copyHtmlPlugin()],
});
