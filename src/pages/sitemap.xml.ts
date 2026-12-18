import type { APIRoute } from 'astro';
import { CLINIC_CONFIG } from '../data/clinicConfig';

const routes = [
  { path: '/', priority: '1.0', changefreq: 'weekly' },
  { path: '/layanan', priority: '0.9', changefreq: 'weekly' },
  { path: '/estimasi', priority: '0.8', changefreq: 'monthly' },
  { path: '/dokter', priority: '0.8', changefreq: 'monthly' },
  { path: '/reservasi', priority: '0.9', changefreq: 'monthly' },
];

export const GET: APIRoute = () => {
  const lastmod = new Date().toISOString().split('T')[0];
  const urls = routes
    .map((route) => {
      const loc = new URL(route.path, CLINIC_CONFIG.siteUrl).href;
      return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${route.changefreq}</changefreq>\n    <priority>${route.priority}</priority>\n  </url>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
