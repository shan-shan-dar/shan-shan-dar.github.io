import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { resolve, join, extname } from 'node:path';
import assert from 'node:assert/strict';
import { load } from 'cheerio';
import matter from 'gray-matter';
import { hasBody } from '../src/lib/projects.ts';
const root = resolve('dist');
const files = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? files(join(dir, e.name)) : [join(dir, e.name)]);
const allFiles = files(root);
const htmlFiles = allFiles.filter(f => extname(f) === '.html');
const preview = process.env.EXPECTED_PREVIEW === 'true' || process.env.SITE_PREVIEW === 'true' || process.env.VERCEL_ENV === 'preview';
const settings = JSON.parse(readFileSync('src/data/site.json', 'utf8'));
const publicRecords = [];
const origin = 'https://shan-shan-dar.github.io';
function localTarget(pathname) {
  const p = resolve(root, '.' + decodeURIComponent(pathname));
  assert(p.startsWith(root + '/') || p === root, `Path escapes build: ${pathname}`);
  if (existsSync(p) && statSync(p).isDirectory()) return join(p, 'index.html');
  return p;
}
for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  const $ = load(html);
  assert.equal($('h1').length, 1, `${file}: one page heading`);
  assert.equal($('html').attr('lang'), 'en');
  assert($('title').text().includes('Darshan Shah'));
  assert($('meta[name="description"]').attr('content'));
  assert(!/Lorem ipsum|your\.email@example|href=["']#(?:["'])|figma\.com\/api\/mcp\/asset/.test(html), `${file}: placeholder leakage`);
  assert.equal($('link[rel="canonical"]').attr('href'), origin + file.slice(root.length).replace(/index\.html$/, ''));
  const noindex = $('meta[name="robots"]').attr('content')?.includes('noindex');
  assert.equal(Boolean(noindex), preview || file.endsWith('/404.html'), `${file}: correct indexing policy`);
  for (const el of $('a[href],link[href],img[src],script[src]').toArray()) {
    const href = $(el).attr('href') ?? $(el).attr('src');
    if (/^(mailto:|https:|data:)/.test(href)) continue;
    assert(!/^javascript:|^\/\//.test(href));
    const url = new URL(href, origin + file.slice(root.length));
    const target = localTarget(url.pathname);
    assert(existsSync(target), `${file}: missing ${href}`);
    assert(statSync(target).size > 0, `Empty asset ${target}`);
    if (url.hash && extname(target) === '.html') {
      const dest = load(readFileSync(target, 'utf8'));
      const id = decodeURIComponent(url.hash.slice(1));
      assert(dest('[id]').toArray().some(n => dest(n).attr('id') === id), `${file}: missing anchor ${href}`);
    }
  }
}
for (const css of allFiles.filter(f => extname(f) === '.css')) {
  for (const m of readFileSync(css, 'utf8').matchAll(/url\(["']?(\/[^\s)"']+)["']?\)/g)) assert(existsSync(localTarget(m[1])), `Missing CSS asset ${m[1]}`);
}
const projectFiles = readdirSync('src/content/projects').filter(f => f.endsWith('.md'));
const ids = new Set();
for (const file of projectFiles) {
  const { data, content } = matter(readFileSync(join('src/content/projects', file), 'utf8'));
  assert(!ids.has(data.slug), `Duplicate project slug ${data.slug}`); ids.add(data.slug);
  if (data.published) publicRecords.push(data);
  const detailExpected = data.published && data.detailEnabled && hasBody(content);
  assert.equal(existsSync(join(root, 'projects', data.slug, 'index.html')), Boolean(detailExpected));
}
const home = load(readFileSync(join(root, 'index.html'), 'utf8'));
assert.deepEqual(home('[data-project]').toArray().map(n => home(n).attr('data-project')), publicRecords.filter(p => p.featured).sort((a,b) => a.homeOrder - b.homeOrder || a.slug.localeCompare(b.slug)).map(p => p.slug));
assert.equal(home(`a[href="mailto:${settings.email}"]`).length, 2);
assert(home('body').text().includes('GPA 4.0/4.0'));
const about = matter(readFileSync('src/content/pages/about.md', 'utf8'));
assert.equal(existsSync(join(root, 'about/index.html')), Boolean(about.data.published && hasBody(about.content)));
const robots = readFileSync(join(root, 'robots.txt'), 'utf8');
assert(robots.includes(preview ? 'Disallow: /' : 'Allow: /'));
const sitemap = readFileSync(join(root, 'sitemap-0.xml'), 'utf8');
for (const p of publicRecords) {
  assert.equal(sitemap.includes(origin + '/projects/' + p.slug + '/'), existsSync(join(root, 'projects', p.slug, 'index.html')));
}
assert(!sitemap.includes('/404'));
assert.equal(sitemap.includes('/about/'), Boolean(about.data.published && hasBody(about.content)));
console.log(`Build verified: ${htmlFiles.length} pages; local links, anchors, assets, canonical URLs, visibility, contact and sitemap passed.`);
