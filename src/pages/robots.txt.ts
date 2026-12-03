import type { APIRoute } from 'astro';
export const GET: APIRoute = () => new Response(
  import.meta.env.VERCEL_ENV === 'preview' || import.meta.env.SITE_PREVIEW === 'true'
    ? 'User-agent: *\nDisallow: /\n'
    : 'User-agent: *\nAllow: /\nSitemap: https://shan-shan-dar.github.io/sitemap-index.xml\n',
  { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
);
