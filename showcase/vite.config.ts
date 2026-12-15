import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

const configuration = defineConfig({
    root: fileURLToPath(new URL('.', import.meta.url)),
    base: './',
    publicDir: fileURLToPath(new URL('../assets/public', import.meta.url)),
    plugins: [react()],
    resolve: { dedupe: ['react', 'react-dom'] },
    // Keep native Bootstrap custom-property values and alpha precision intact.
    build: { outDir: 'dist', emptyOutDir: true, cssMinify: 'esbuild' },
});

export default configuration;
