import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { CLINIC_CONFIG } from './src/data/clinicConfig';

export default defineConfig({
  site: CLINIC_CONFIG.siteUrl,
  output: 'static',
  vite: { plugins: [tailwindcss()] },
});
