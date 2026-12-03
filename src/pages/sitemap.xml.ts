import type { APIRoute } from 'astro';
import { getSiteData, serviceSlug } from '../lib/site';
import { SITE_URL } from '../lib/seo';

/** XML sitemap generated from the live pages and services (so new services appear automatically). */
export const GET: APIRoute = () => {
  const { services } = getSiteData();
  const today = new Date().toISOString().slice(0, 10);

  const pages: { path: string; changefreq: string; priority: string }[] = [
    { path: '/', changefreq: 'weekly', priority: '1.0' },
    { path: '/services', changefreq: 'weekly', priority: '0.9' },
    ...services.map((s) => ({ path: `/services/${serviceSlug(s.id)}`, changefreq: 'monthly', priority: '0.8' })),
    { path: '/pricing', changefreq: 'weekly', priority: '0.9' },
    { path: '/about', changefreq: 'monthly', priority: '0.7' },
    { path: '/contact', changefreq: 'monthly', priority: '0.8' },
    { path: '/book-consultation', changefreq: 'monthly', priority: '0.7' },
    { path: '/refer', changefreq: 'monthly', priority: '0.5' },
    { path: '/privacy', changefreq: 'yearly', priority: '0.2' },
    { path: '/terms', changefreq: 'yearly', priority: '0.2' },
    { path: '/cookies', changefreq: 'yearly', priority: '0.2' },
  ];

  const body =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    pages
      .map(
        (p) =>
          `  <url>\n    <loc>${SITE_URL}${p.path === '/' ? '/' : p.path}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${p.changefreq}</changefreq>\n    <priority>${p.priority}</priority>\n  </url>`,
      )
      .join('\n') +
    '\n</urlset>\n';

  return new Response(body, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  });
};
