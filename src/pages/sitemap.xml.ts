// The list of pages for search engines: every page in every language, each pointing to its translations.
import type { APIRoute } from 'astro';
import { defaultLang, langCodes, localPath } from '../i18n';
import { caseStudies } from '../lib/work';

export const GET: APIRoute = async ({ site }) => {
  const studies = [...(await caseStudies(defaultLang))].filter(([, entry]) => !entry.data.draft);
  const paths = ['/', ...studies.map(([id]) => `/work/${id}`)];
  const url = (path: string, lang: (typeof langCodes)[number]) => new URL(localPath(path, lang), site).href;
  const entries = paths.flatMap((path) => {
    const links = [
      ...langCodes.map((code) => `    <xhtml:link rel="alternate" hreflang="${code}" href="${url(path, code)}"/>`),
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${url(path, defaultLang)}"/>`,
    ].join('\n');
    return langCodes.map((code) => `  <url>\n    <loc>${url(path, code)}</loc>\n${links}\n  </url>`);
  });
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
};
