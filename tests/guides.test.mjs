import {discoveryRoutes} from '../scripts/discovery-data.mjs';
import {loadGuides} from '../scripts/guide-data.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const origin = 'https://www.svensson.design';
const guides = loadGuides(root);
const external = JSON.parse(fs.readFileSync(path.join(root,'data/external-pages.json'),'utf8'));
const routes = ['/guides/',...guides.map(g=>`/guides/${g.slug}/`)];
const read = url => fs.readFileSync(path.join(root,url,'index.html'),'utf8');

test('guides are complete static articles with consistent author, dates and canonical metadata',()=>{
  assert.ok(guides.length >= 4);
  for(const g of guides){
    const route=`/guides/${g.slug}/`, html=read(route);
    assert.equal((html.match(/<h1\b/g)||[]).length,1,route);
    assert.match(html,/<html lang="en">/);
    assert.ok(html.includes(`rel="canonical" href="${origin}${route}"`));
    assert.match(html,/<meta name="robots" content="index, follow">/);
  assert.deepEqual([...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map(x=>x[1]), ["/js/analytics.js"]);
    assert.doesNotMatch(html,/<form\b|<meta[^>]+noindex|hreflang="sv"|googletagmanager|google-analytics/);
    const schema=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    const article=schema['@graph'].find(x=>x['@type']==='Article');
    assert.equal(article.mainEntityOfPage,origin+route);
    assert.equal(article.headline,g.title);
    assert.equal(article.author['@id'],origin+'/#alexander');
    assert.ok(html.includes(`datetime="${article.datePublished}"`));
    assert.ok(article.wordCount>400,'Substantial content must survive rendering');
    for(const s of g.sections){assert.ok(html.includes(`id="${s.id}"`));assert.ok(html.includes(s.html));}
    assert.ok(html.includes(`/tools/${g.product}/`));
  }
});

test('guide navigation, local images, downloads and fragments resolve without exposing paid assets',()=>{
  for(const route of routes){
    const html=read(route), ids=[...html.matchAll(/\sid=["']([^"']+)["']/g)].map(x=>x[1]);
    assert.equal(ids.length,new Set(ids).size,route);
    const refs=[...html.matchAll(/(?:href|src|poster)=["']([^"']+)["']/g)].map(x=>x[1]);
    for(const ref of refs){
      if(!ref.startsWith('/')&&!ref.startsWith('#'))continue;
      const target=new URL(ref,origin+route), pathname=decodeURIComponent(target.pathname);
      if(external.includes(pathname))continue;
      const file=path.join(root,pathname,pathname.endsWith('/')?'index.html':'');
      assert.ok(fs.existsSync(file),`${route}: missing ${ref}`);
      if(target.hash){const dest=fs.readFileSync(file,'utf8');assert.ok(new RegExp(`id=["']${target.hash.slice(1)}["']`).test(dest),`${route}: missing ${ref}`);}
    }
    assert.doesNotMatch(html,/\/Users\/|localhost|127\.0\.0\.1|href=["'][^"']*START\.html|href=["'][^"']*handoffpack-1\.0\.0/);
  }
  for(const g of guides)for(const d of g.downloads){
    assert.ok(d.url.startsWith('/guides/assets/'));
    const content=fs.readFileSync(path.join(root,d.url),'utf8');
    assert.ok(content.trim().length>50);
    assert.doesNotMatch(content,/\/Users\/|google-site-verification|BEGIN PRIVATE KEY/);
  }
});

test('the single sitemap contains all local pages and reviewed project pages, with no duplicate or demo route',()=>{
  const products=JSON.parse(fs.readFileSync(path.join(root,'data/tools.json'),'utf8'));
  const apps=JSON.parse(fs.readFileSync(path.join(root,'data/apps.json'),'utf8'));
  const localized=JSON.parse(fs.readFileSync(path.join(root,'data/tintward-localizations.json'),'utf8')).filter(x=>x.route).map(x=>`/apps/tintward/${x.route}/`);
  const others=['perfeggtion','bokstavsbrus'].flatMap(slug=>JSON.parse(fs.readFileSync(path.join(root,'data/'+slug+'-localizations.json'),'utf8')).map(x=>`/apps/${slug}/${x.route}/`));
  const tintward=['/tintward/','/tintward/en/','/tintward/privacy/','/tintward/privacy/en/'];
  const expected=['/','/blogg/','/blog/','/blogg/openai-i-sverige/','/blog/openai-in-sweden/','/blogg/borja-med-problemet-inte-med-ai/','/blog/start-with-the-problem-not-with-ai/','/blogg/perfeggtion/','/blog/perfeggtion/','/blogg/bokstavsbrus/','/blog/bokstavsbrus/','/rails-in-your-wake/','/tools/stillwater-atlas/sample/','/verktyg/stillwater-atlas/sample/',...localized,...others,...['tools','verktyg'].flatMap(prefix=>[`/${prefix}/`,...products.map(p=>`/${prefix}/${p.slug}/`)]),...routes,'/apps/',...apps.map(app=>`/apps/${app.slug}/`),'/guider/','/guider/koka-agg-olika-konsistens/','/guider/svenskt-ordspel-utan-reklam/',...tintward,...discoveryRoutes,...external].map(p=>origin+p);
  const xml=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
  const actual=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(x=>x[1]);
  assert.deepEqual([...actual].sort(),[...expected].sort());
  assert.equal(new Set(actual).size,actual.length);
  assert.doesNotMatch(xml,/\/demo\/|\/assets\/|work-preview|google-site-verification/);
});

test('home, product pages and the guide library provide reciprocal discoverable links',()=>{
  const home=read('/'),hub=read('/guides/');
  assert.ok(home.includes('id="about-tools"'));
  assert.ok(home.includes('href="/guides/"'));
  for(const g of guides){
    const link=`href="/guides/${g.slug}/"`;
    assert.ok(hub.includes(link));
    for(const prefix of ['tools','verktyg'])assert.ok(read(`/${prefix}/${g.product}/`).includes(link));
  }
});

test('the handover guide puts the free checklist and sample ahead of the long article and makes the optional paid tool explicit',()=>{
  const html=read('/guides/website-handover-checklist/');
  const quick=html.match(/<section class="guide-downloads" aria-labelledby="quick-resources">[\s\S]*?<\/section>/)?.[0];
  assert.ok(quick);
  assert.ok(html.indexOf(quick)<html.indexOf('<div class="guide-layout">'));
  assert.ok(quick.includes('href="/guides/assets/website-handover-checklist.md" download'));
  assert.ok(quick.includes('href="/guides/website-handover-example/"'));
  assert.ok(quick.includes('href="/tools/handoffquay/"'));
  assert.match(quick,/One-time purchase: \$19 USD/);
  for(const name of ['website-handover-checklist','website-handover-example']){
    const md=fs.readFileSync(path.join(root,'guides/assets',name+'.md'),'utf8');
    assert.match(md,/\[HandoffQuay\]\(https:\/\/www\.svensson\.design\/tools\/handoffquay\/\)/);
    assert.doesNotMatch(md,/HandoffQuay:\s*\/tools/);
  }
  assert.doesNotMatch(read('/guides/website-handover-example/'),/id="quick-resources"/);
});

test('the checklist demo stays local, optional and reachable from both HandoffQuay pages', () => {
  const route = '/guides/website-handover-checklist/';
  const html = read(route);
  const cta = '<a href="/tools/handoffquay/" data-analytics-placement="guide_demo">';
  assert.equal(html.split(cta).length, 2);
  assert.match(html.slice(0, html.indexOf(cta)), /download>Download free checklist/);
  assert.ok(html.indexOf(cta) < html.indexOf('id="handoffquay-demo"'));
  assert.ok(html.indexOf('id="handoffquay-demo"') < html.indexOf('class="guide-layout"'));
  const player = html.match(/<video\b[\s\S]*?<\/video>/)?.[0];
  assert.ok(player);
  for (const token of ['controls', 'playsinline', 'preload="none"', 'width="960"', 'height="720"',
    'poster="/guides/assets/handoffquay-handover.webp"', 'type="video/mp4"', 'kind="captions"', 'srclang="en"']) {
    assert.ok(player.includes(token), token);
  }
  assert.doesNotMatch(player, /autoplay|\bloop\b|https?:/);
  assert.match(html, /<details>\s*<summary>Read the demo step by step/);
  for (const file of ['START-HANDBOOK.html', 'handoff.md', 'checklist.csv', 'CONTENTS.md']) {
    assert.ok(html.includes(`<code>${file}</code>`));
  }
  const base = path.join(root, 'guides/assets/handoffquay-handover');
  assert.ok(fs.statSync(base + '.mp4').size < 1_500_000);
  assert.ok(fs.statSync(base + '.webp').size < 80_000);
  assert.match(fs.readFileSync(base + '.vtt', 'utf8'), /^WEBVTT\s+00:00:00\.000[\s\S]*--> 00:00:54\.000/);
  for (const prefix of ['tools', 'verktyg']) {
    assert.ok(read(`/${prefix}/handoffquay/`).includes(`href="${route}#handoffquay-demo" hreflang="en"`));
  }
  assert.doesNotMatch(read('/guides/website-handover-example/'), /handoffquay-handover\.mp4/);
});

test('legacy handover links serve the full canonical product and retain fragment targets', () => {
  for (const prefix of ['tools','verktyg']) {
    assert.equal(read('/'+prefix+'/relayfolio/'),read('/'+prefix+'/handoffquay/'));
  }
  assert.ok(read('/guides/').includes('id="relayfolio-guides"'));
  assert.ok(read('/guides/website-handover-checklist/').includes('id="relayfolio-demo"'));
});

test('the checklist has targeted title and description consistently across search and share metadata',()=>{
 const html=read('/guides/website-handover-checklist/');
 const title='Website Handover Checklist: Free Document Template &amp; Example';
 const description='Download a free, editable website handover document template in Markdown. See a filled-in example covering client access, ownership, support and open tasks.';
 for(const expected of [
  '<title>'+title+'</title>',
  '<meta name="description" content="'+description+'">',
  '<meta property="og:title" content="'+title+'">',
  '<meta property="og:description" content="'+description+'">',
  '<meta name="twitter:title" content="'+title+'">',
  '<meta name="twitter:description" content="'+description+'">'
 ]) assert.ok(html.includes(expected),expected);
 const schema=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
 assert.equal(schema['@graph'].find(x=>x['@type']==='Article').description,description);
 assert.ok(read('/guides/website-handover-example/').includes(' | Svensson.design</title>'));
});
