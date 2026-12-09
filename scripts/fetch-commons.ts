/**
 * Downloads the lead image of each listed Wikipedia article from Wikimedia Commons,
 * converts it to WebP (≤1280px, ~200 KB) and records author/licence in src/content/assets.json.
 * Needs internet access to *.wikipedia.org / *.wikimedia.org (runs in GitHub Actions).
 * Only images not downloaded yet are fetched (re-fetching all of them trips the API rate limit
 * and can swap reviewed picks); set FETCH_ALL=1 to refresh everything.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import sharp from 'sharp';

interface Entry { assetId: string; article?: string; match?: string; search?: string; file?: string; dest: string; alt: string; width?: number; kind?: string }
const UA = 'travelmap-build/1.0 (https://github.com/loolos/travelmap)';
const cfg = JSON.parse(readFileSync('scripts/commons-images.json', 'utf8')) as { images: Entry[] };
const assetsPath = 'src/content/assets.json';
const assets = JSON.parse(readFileSync(assetsPath, 'utf8')) as Record<string, unknown>[];

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const api = async (host: string, params: Record<string, string>) => {
  const url = `https://${host}/w/api.php?` + new URLSearchParams({ format: 'json', formatversion: '2', ...params });
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url, { headers: { 'User-Agent': UA } });
    // Wikimedia answers 429 when several branches fetch at once: wait and retry.
    if (res.status === 429 && attempt < 5) {
      await sleep(5000 * (attempt + 1));
      continue;
    }
    if (!res.ok) throw new Error(`${res.status} ${url}`);
    return res.json();
  }
};
const strip = (html = '') => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const FREE = /^(cc0|cc[ -]by|public domain|pd|cc-by-sa|attribution|no restrictions|copyrighted free use)/i;

// A downloaded image has a source URL (a map may be re-labelled kind 'illustration').
// To re-pick one, delete its file under public/.
const fetchAll = process.env.FETCH_ALL === '1';
const have = (e: Entry) =>
  existsSync(join('public', e.dest)) && assets.some((a) => a.id === e.assetId && a.path === e.dest && a.sourceUrl);

let failures = 0;
let skipped = 0;
for (const e of cfg.images) {
  if (!fetchAll && have(e)) {
    skipped++;
    continue;
  }
  try {
    await sleep(600); // stay under the Wikimedia API rate limit
    let file: string | undefined = e.file?.replace(/^File:/, '');
    if (file) {
      // exact Commons file name given
    } else if (e.search) {
      // full-text search on Commons (bitmap files only); first hit wins
      const res = await api('commons.wikimedia.org', {
        action: 'query', list: 'search', srsearch: `filetype:bitmap ${e.search}`, srnamespace: '6', srlimit: '5',
      });
      file = (res.query.search as { title: string }[])[0]?.title.replace(/^File:/, '');
    } else if (e.match) {
      const re = new RegExp(e.match, 'i');
      const imgs = await api('en.wikipedia.org', { action: 'query', prop: 'images', imlimit: '100', titles: e.article ?? '', redirects: '1' });
      const hit = ((imgs.query.pages[0]?.images ?? []) as { title: string }[]).find((r) => re.test(r.title));
      file = hit?.title.replace(/^File:/, '');
    } else {
      const page = await api('en.wikipedia.org', { action: 'query', prop: 'pageimages', piprop: 'name', titles: e.article ?? '', redirects: '1' });
      file = page.query.pages[0]?.pageimage as string | undefined;
    }
    if (!file) throw new Error('no lead image');
    const info = await api('commons.wikimedia.org', {
      action: 'query', prop: 'imageinfo', titles: `File:${file}`, iiprop: 'url|extmetadata', iiurlwidth: '1280',
    });
    const ii = info.query.pages[0]?.imageinfo?.[0];
    if (!ii) throw new Error(`File:${file} not on Commons`);
    const md = ii.extmetadata ?? {};
    const license = strip(md.LicenseShortName?.value);
    if (!FREE.test(license)) throw new Error(`licence not free: ${license}`);
    const img = await fetch(ii.thumburl ?? ii.url, { headers: { 'User-Agent': UA } });
    if (!img.ok) throw new Error(`download ${img.status}`);
    const out = join('public', e.dest);
    mkdirSync(dirname(out), { recursive: true });
    await sharp(Buffer.from(await img.arrayBuffer()))
      .resize({ width: e.width ?? 1280, height: e.width ?? 1280, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 72 })
      .toFile(out);
    const rec = {
      id: e.assetId,
      path: e.dest,
      alt: e.alt,
      credit: strip(md.Artist?.value) || 'Wikimedia Commons',
      license,
      sourceUrl: ii.descriptionurl,
      kind: e.kind ?? 'photo',
      essential: true,
    };
    const i = assets.findIndex((a) => a.id === e.assetId);
    if (i >= 0) assets[i] = rec;
    else assets.push(rec);
    console.log(`✓ ${e.assetId} ← ${file} (${license})`);
  } catch (err) {
    failures++;
    console.error(`✗ ${e.assetId} (${e.article ?? e.search ?? e.file}): ${(err as Error).message}`);
  }
}
writeFileSync(assetsPath, JSON.stringify(assets, null, 2) + '\n');
console.log(`${skipped} image(s) already present, skipped.`);
if (failures) console.warn(`${failures} image(s) kept their previous version.`);
