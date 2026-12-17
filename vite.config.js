import { jobsMobileDB } from '@jobs/mobile-db/vite';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  base: './',
  plugins: [vue(), jobsMobileDB({ demo: true })],
});
