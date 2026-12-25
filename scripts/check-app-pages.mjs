#!/usr/bin/env node
// Read-only checks for the current static portfolio and release mappings.
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { join } from 'node:path';
const read = p => readFileSync(p, 'utf8');
const failures = [];
const check = (condition, message) => { if (!condition) failures.push(message); };
const checkAiNotice = (page, lang, file) => {
  const sections = [...page.matchAll(/<section\b([^>]*\bclass="[^"]*\bai-detail\b[^"]*"[^>]*)>([\s\S]*?)<\/section>/g)];
  const heading = lang === 'de' ? 'KI-gestützte Entwicklung' : 'AI-assisted development';
  const [section] = sections;
  const paragraphs = section && [...section[2].matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)];
  const hasText = paragraphs?.some(([, text]) => text.replace(/<[^>]+>/g, '').trim() !== heading && text.replace(/<[^>]+>/g, '').trim().length > 0);
  check(sections.length === 1 && !/\b(?:hidden(?=\s|=|$)|aria-hidden="true")/.test(section?.[1] || '')
    && section?.[2].includes('>' + heading + '<') && hasText, `Missing visible AI-assistance notice: ${file}`);
};
const object = (source, pattern, label) => {
  const match = source.match(pattern);
  if (!match) { failures.push(`Missing mapping: ${label}`); return {}; }
  try { return runInNewContext(`(${match[1]})`, Object.create(null), { timeout: 1000 }); }
  catch { failures.push(`Invalid mapping: ${label}`); return {}; }
};
// Check all public HTML, not only the listed product pages. This is a syntax check;
// the weekly watch separately verifies remote image targets and semantic metadata.
function* htmlFiles(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const path = join(directory, entry.name);
    if (entry.isDirectory()) yield* htmlFiles(path);
    else if (entry.isFile() && path.endsWith('.html')) yield path;
  }
}
for (const file of htmlFiles('.')) {
  const html = read(file);
  for (const [tag] of html.matchAll(/<meta\b[^>]*>/gi)) {
    if (!/\b(?:property|name)="(?:og:image|twitter:image)"/i.test(tag)) continue;
    const value = tag.match(/\bcontent="([^"]*)"/i)?.[1];
    let valid = false;
    try {
      const url = new URL(value);
      valid = url.protocol === 'https:' && (value.match(/https?:\/\//gi) || []).length === 1;
    } catch { /* reported below */ }
    check(valid, `Invalid preview image URL: ${file}: ${value || '(missing)'}`);
  }
  if (file.startsWith('de/')) {
    check(!/<div class="status-pill">Development<\/div>/.test(html), `Untranslated status badge: ${file}`);
  }
}
const sitemapUrls = new Set(Array.from(read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g), m => m[1]));
const homes = { en: read('index.html'), de: read('de/index.html') };
const mappings = Object.fromEntries(Object.entries(homes).map(([lang, html]) => [lang, object(html, /repoBySlug=(\{[^}]*\})/, `${lang} home`)]));
const staticNames = object(read('assets/static-app.js'), /const names=(\{[^}]*\})/, 'static-app');
const syncNames = object(read('scripts/sync-static-releases.cjs'), /const slugs=(\{[^}]*\})/, 'release sync');
const status = JSON.parse(read('release-status.json'));
const workflow = read('.github/workflows/refresh-release-status.yml');
const repositories = workflow.match(/const repositories = \[([\s\S]*?)\];/);
check(!!repositories, 'Missing release workflow repository list');
const repoNames = new Set(Array.from((repositories?.[1] || '').matchAll(/"([^"]+)"/g), m => m[1]));
const collections = new Set(Array.from(homes.en.matchAll(/<a href="\/Portfolio\/apps\/([^/]+)\/index\.html" class="app-card"[\s\S]*?<div class="card-topline"><span>([^<]+)<\/span>[\s\S]*?<\/a>/g)).filter(m => m[2] === 'Collection').map(m => m[1]));
const cards = {};
for (const [lang, html] of Object.entries(homes)) {
  const prefix = lang === 'de' ? '/Portfolio/de/apps/' : '/Portfolio/apps/';
  cards[lang] = Array.from(html.matchAll(/<a href="([^" ]+)" class="app-card"/g), m => m[1]).filter(h => h.startsWith(prefix)).map(h => h.slice(prefix.length).replace(/\/index\.html$/, ''));
  const heroCount = html.match(/class="hero-meta"><span><b>(\d+)<\/b>/);
  check(Number(heroCount?.[1]) === cards[lang].length, 'Wrong ' + lang + ' hero project count');
  const filterCount = html.match(/<p role="status"[^>]*>([\s\S]*?)<\/p>/)?.[1]
    .replace(/<!--[\s\S]*?-->/g, '').match(/^(\d+)\s+(?:of|von)\s+(\d+)\s/);
  check(Number(filterCount?.[1]) === cards[lang].length && Number(filterCount?.[2]) === cards[lang].length,
    'Wrong ' + lang + ' initial project filter count');
  try {
    const structured = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1]);
    const list = structured.mainEntity;
    const matches = cards[lang].every((slug, index) => {
      const item = list.itemListElement[index];
      return item?.position === index + 1 && item.url === 'https://schrotty74.github.io' + prefix + slug + '/index.html';
    });
    check(list.numberOfItems === cards[lang].length && list.itemListElement.length === cards[lang].length && matches,
      'Wrong ' + lang + ' structured project list');
  } catch {
    check(false, 'Invalid ' + lang + ' structured project list');
  }
  check(new Set(cards[lang]).size === cards[lang].length, `Duplicate ${lang} cards`);
  check(cards[lang].length > 0, `No ${lang} project cards found`);
  check(Object.keys(mappings[lang]).length === cards[lang].length, `${lang} card and repository mapping counts differ`);
  for (const slug of cards[lang]) {
    const repo = mappings[lang][slug];
    check(!!repo, `Missing ${lang} home mapping: ${slug}`);
    check(repo === mappings.en[slug], `Conflicting home mapping: ${lang}/${slug}`);
    check(repoNames.has(repo), `Missing release workflow repository: ${slug}`);
    check(Object.hasOwn(status, repo), `Missing release status: ${slug}`);
    if (!collections.has(slug)) {
      check(staticNames[slug] === repo, `Missing or inconsistent static-app mapping: ${slug}`);
      check(syncNames[repo] === slug, `Missing or inconsistent release sync mapping: ${slug}`);
    }
    const file = `${lang === 'de' ? 'de/' : ''}apps/${slug}/index.html`;
    const sitemapPage = `https://schrotty74.github.io${prefix}${slug}/`;
    check(sitemapUrls.has(sitemapPage), `Missing project or collection in sitemap: ${sitemapPage}`);
    const technicalFile = file.replace(/index\.html$/, 'technical/index.html');
    if (existsSync(technicalFile)) check(sitemapUrls.has(sitemapPage + 'technical/'), `Missing technical page in sitemap: ${sitemapPage}technical/`);
    if (!existsSync(file)) { failures.push(`Missing ${lang} page: ${slug}`); continue; }
    const page = read(file);
    checkAiNotice(page, lang, file);
    const itemDirectory = file.replace(/index\.html$/, 'items');
    if (existsSync(itemDirectory)) {
      for (const item of readdirSync(itemDirectory, { withFileTypes: true }).filter(entry => entry.isDirectory())) {
        const itemPage = `${itemDirectory}/${item.name}/index.html`;
        check(existsSync(itemPage), `Missing collection item page: ${itemPage}`);
        if (existsSync(itemPage)) checkAiNotice(read(itemPage), lang, itemPage);
      }
    }
    check(page.includes(`lang="${lang}"`), `Missing language: ${file}`);
    for (const asset of ['styles.css', 'dark-theme.css', 'light-theme.css', 'color-theme.css', 'static-app.js']) check(page.includes(`assets/${asset}`), `Missing ${asset}: ${file}`);
    check(page.includes('detail-shell'), `Missing detail shell: ${file}`);
    check(page.includes('data-motion-toggle'), `Missing motion control: ${file}`);
    const other = `${lang === 'de' ? '' : 'de/'}apps/${slug}`;
    check(page.includes(`/Portfolio/${other}`), `Missing language counterpart link: ${file}`);
    const releaseSource = status[repo];
    const hasDownloads = [releaseSource?.final, releaseSource?.beta].some(release =>
      Object.values(release?.assets || {}).some(Boolean));
    if (!collections.has(slug) && hasDownloads) {
      const releases = `https://github.com/Schrotty74/${repo}/releases`;
      check(page.includes(`href="${releases}"`), `Missing all-releases fallback: ${file}`);
      check(!page.includes(`href="${releases}/download/`), `Versioned static download bypasses fallback: ${file}`);
    }
  }
}
check([...cards.en].sort().join('|') === [...cards.de].sort().join('|'), 'English and German project cards differ');
for (const slug of Object.keys(staticNames)) check(cards.en.includes(slug), `Static-app mapping has no card: ${slug}`);
for (const [repo, slug] of Object.entries(syncNames)) check(mappings.en[slug] === repo, `Release sync mapping has no matching card: ${repo}`);
if (failures.length) { console.error('Portfolio validation FAILED:\n' + failures.map(f => ` - ${f}`).join('\n')); process.exitCode = 1; }
else console.log(`Portfolio validation OK: ${cards.en.length} project/collection cards and ${cards.en.length * 2} localized pages; release mappings checked.`);
