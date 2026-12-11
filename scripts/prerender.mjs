import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { content, getMetadata, notFound, render, routes } from '../.prerender/entry-server.js';

const dist = 'dist';
const template = await readFile(join(dist, 'index.html'), 'utf8');
const organization = content.organization;

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function renderMetadata(route) {
  const meta = getMetadata(route);
  const preview = process.env.VERCEL_ENV === 'preview';
  const tags = [
    '<title>' + escapeHtml(meta.title) + '</title>',
    '<meta name="description" content="' + escapeHtml(meta.description) + '">',
    '<meta name="theme-color" content="#173f2c">',
    '<meta property="og:type" content="website">',
    '<meta property="og:locale" content="en_NG">',
    '<meta property="og:site_name" content="' + escapeHtml(organization.name) + '">',
    '<meta property="og:title" content="' + escapeHtml(meta.title) + '">',
    '<meta property="og:description" content="' + escapeHtml(meta.description) + '">',
    '<meta property="og:image" content="' + escapeHtml(meta.image) + '">',
    '<meta name="twitter:card" content="summary_large_image">',
  ];

  if (meta.canonical) {
    const canonical = escapeHtml(meta.canonical);
    tags.push('<link rel="canonical" href="' + canonical + '">');
    tags.push('<meta property="og:url" content="' + canonical + '">');
  }
  if (preview || !meta.canonical) tags.push('<meta name="robots" content="noindex, follow">');
  if (meta.structuredData) {
    const json = JSON.stringify(meta.structuredData).replaceAll('<', '\\u003c');
    tags.push('<script type="application/ld+json">' + json + '</script>');
  }
  return tags.join('\n    ');
}

function validateContent() {
  const skills = content.computerSkills.map((skill) => skill.id);
  const farms = content.farmingActivities.map((farm) => farm.id);
  const ids = [...skills, ...farms];
  if (new Set(ids).size !== ids.length || ids.some((id) => !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id))) {
    throw new Error('Use unique lowercase, hyphen-separated IDs in src/site-content.json.');
  }
  for (const [featured, catalog] of [
    [content.home.featuredSkillIds, skills],
    [content.home.featuredFarmIds, farms],
  ]) {
    if (featured.length !== 3 || new Set(featured).size !== 3 || featured.some((id) => !catalog.includes(id))) {
      throw new Error('Each homepage feature list must reference three distinct IDs from its catalogue.');
    }
  }
  if (content.home.slides.length === 0) throw new Error('Add at least one homepage slide in src/site-content.json.');
  if (content.contact.formEndpoint && new URL(content.contact.formEndpoint).protocol !== 'https:') {
    throw new Error('Use an HTTPS contact form endpoint or leave it blank for the email draft.');
  }
}

validateContent();
if (!template.includes('<!--page-metadata-->') || !template.includes('<!--page-content-->')) {
  throw new Error('The HTML template is missing its content or metadata marker.');
}

await Promise.all([...routes, notFound].map(async (route) => {
  const file = join(dist, route.path === '/' ? 'index.html' : route.path.slice(1) + '.html');
  const html = template
    .replace('<!--page-metadata-->', () => renderMetadata(route))
    .replace('<!--page-content-->', () => render(route));
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html);
}));

const sitemapLocations = routes.map((route) => {
  const url = escapeHtml(new URL(route.path, organization.siteUrl).href);
  return '  <url><loc>' + url + '</loc></url>';
});
const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...sitemapLocations,
  '</urlset>',
  '',
].join('\n');
const sitemapUrl = new URL('/sitemap.xml', organization.siteUrl).href;

await Promise.all([
  writeFile(join(dist, 'sitemap.xml'), sitemap),
  writeFile(join(dist, 'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: ' + sitemapUrl + '\n'),
]);
console.log('Rendered ' + routes.length + ' pages and a 404 page.');
