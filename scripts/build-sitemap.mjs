import {discoveryRoutes} from './discovery-data.mjs';
import {railsLanding} from './rails-data.mjs';
import {loadTools} from './tool-data.mjs';
import {loadGuides} from './guide-data.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const origin = 'https://www.svensson.design';
const products = loadTools(root);
const guides = loadGuides(root);
const apps = JSON.parse(fs.readFileSync(path.join(root, 'data/apps.json'), 'utf8'));
const external = JSON.parse(fs.readFileSync(path.join(root, 'data/external-pages.json'), 'utf8'));
const tintwardLocales = JSON.parse(fs.readFileSync(path.join(root, 'data/tintward-localizations.json'), 'utf8'));
const otherAppLocales=['perfeggtion','bokstavsbrus'].flatMap(slug=>JSON.parse(fs.readFileSync(path.join(root,'data/'+slug+'-localizations.json'),'utf8')).map(locale=>`/apps/${slug}/${locale.route}/`));
const local = ['/', '/apps/', ...otherAppLocales, ...tintwardLocales.filter(x=>x.route).map(x=>`/apps/tintward/${x.route}/`), ...apps.map(app=>`/apps/${app.slug}/`), '/guider/', '/guider/koka-agg-olika-konsistens/', '/guider/svenskt-ordspel-utan-reklam/', ...['tools','verktyg'].flatMap(prefix => [`/${prefix}/`, ...products.map(p=>`/${prefix}/${p.slug}/`)]), '/guides/', ...guides.map(g=>`/guides/${g.slug}/`)];
local.push('/blogg/openai-i-sverige/','/blog/openai-in-sweden/','/blogg/', '/blog/','/blogg/borja-med-problemet-inte-med-ai/','/blog/start-with-the-problem-not-with-ai/','/blogg/perfeggtion/','/blog/perfeggtion/','/blogg/bokstavsbrus/','/blog/bokstavsbrus/', railsLanding.route, "/tools/stillwater-atlas/sample/", "/verktyg/stillwater-atlas/sample/", ...discoveryRoutes, '/tintward/', '/tintward/en/', '/tintward/privacy/', '/tintward/privacy/en/');
for (const url of local) {
  const html = fs.readFileSync(path.join(root, url, 'index.html'), 'utf8');
  if (!html.includes(`rel="canonical" href="${origin}${url}"`) || /<meta[^>]+(?:name="robots"[^>]+content="[^"]*noindex|content="[^"]*noindex[^>]+name="robots")/i.test(html)) throw new Error(`Page is not self-canonical and indexable: ${url}`);
}
for (const url of external) if (!/^\/PkgLift\/(?:[a-z0-9-]+\/)?$/.test(url)) throw new Error(`Unexpected external project route: ${url}`);
const urls = [...local, ...external];
if (urls.length !== new Set(urls).size) throw new Error('Duplicate sitemap URL');
// lastmod is optional. Omit it rather than reporting rebuild dates as content changes.
fs.writeFileSync(path.join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(url=>`  <url><loc>${origin}${url}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log(`Generated sitemap with ${local.length} local pages and ${external.length} project pages.`);
