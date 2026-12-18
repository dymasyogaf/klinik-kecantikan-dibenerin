import type { APIRoute } from 'astro';
import { CLINIC_CONFIG } from '../data/clinicConfig';

export const GET: APIRoute = () => {
  const body = CLINIC_CONFIG.isDemoMode
    ? '# Demo mode blocks indexing. Set CLINIC_CONFIG.isDemoMode = false for production.\nUser-agent: *\nDisallow: /\n'
    : `User-agent: *\nAllow: /\n\nSitemap: ${new URL('/sitemap.xml', CLINIC_CONFIG.siteUrl).href}\n`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
