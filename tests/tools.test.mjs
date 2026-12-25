import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {validateTools} from '../scripts/tool-data.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const origin='https://www.svensson.design';
const products=JSON.parse(fs.readFileSync(path.join(root,'data/tools.json'),'utf8'));
const store='https://itsjustmeal3x.gumroad.com/l/';
// Public Gumroad cards cross-checked against the published USD catalog, 2026-12-25.
const expected={
  'catalog-change-preview': {id:'i12f-etfPIxR1bZ-HQuz_Q==', name:'Catalog Change Preview', price:12},
  'chapter-cut-map': {id:'LlZeTnZCj1m2j3x644WDiA==', name:'Chapter Cut Map', price:9},
  'equipment-loan-desk': {id:'wFebgVJGYmvJcDcIDePHdg==', name:'Equipment Loan Desk', price:12},
  'sponsor-evidence-pack': {id:'V0rQHdlV1Sh6aRr2paPZUw==', name:'Sponsor Evidence Pack', price:9},
  'shift-coverage-audit': {id:'4fed649DpLr2rolgGAzEPg==', name:'Shift Coverage Audit', price:9},
  'app-store-copy-desk': {id:'_8lodg_vRJsX_n5U8nup6Q==', name:'App Store Copy Desk', price:12},
  'consignment-reconciliation': {id:'NKUOzyqgnKjUHutHxEU7dw==', name:'Consignment Reconciliation', price:12},
  'maker-batch-planner': {id:'q4oNBpLSZaYqn1tXpsAXtg==', name:'Maker Batch Planner', price:9},
  'portrait-run-list': {id:'sTzRNQdnxleXK700gj874w==', name:'Portrait Run List', price:9},
  'rundown-recovery': {id:'Iwuz6dzA2tlaSODYN6nQHw==', name:'Rundown Recovery', price:12},
  'two-ink-trap-lab': {id:'muUNUE-lDD_BAzocdl_VVw==', name:'Two Ink Trap Lab', price:8},
  'gpx-journey-atlas': {id:'mUIoCANaHYJsKSyXlAbkdQ==', name:'GPX Journey Atlas', price:9},
  'puzzle-reset-lab': {id:'cY6BiukBkbe6l163doF0EA==', name:'Puzzle Reset Lab', price:13},
  'jacket-tile-studio': {id:'xWGOnSiOdzywuzL-Hu2HyA==', name:'Jacket Tile Studio', price:11},
  'elective-choice-matcher': {id:'k7UdNhuPDu9Ksy4eHsc31g==', name:'Elective Choice Matcher', price:15},
  'stage-changeover-map': {id:'0ig1U3DHEowGjIqFYImIxw==', name:'Stage Changeover Map', price:9},
  'scene-continuity-check': {id:'QGjnU9ZdEc56kmbx8wPpAQ==', name:'Scene Continuity Check', price:12},
  'bakery-day-planner': {id:'NsJ99z8dZhyecLv7KkfAKg==', name:'Bakery Day Planner', price:12},
  'seat-renewal-planner': {id:'FTL_eI3Hs39W8ju7hx6Vpg==', name:'Seat Renewal Planner', price:12},
  'offcut-layout-planner': {id:'J09lcm1lovPQjlAfSwqkhA==', name:'Offcut Layout Planner', price:9},
  'captionweave': {id:'iw6e6yn_UaQB83NNHKoLsg==', name:'CaptionWeave', price:15},
  'overlayhearth': {id:'RTTvFlTbqRsMSU8B_OzQnA==', name:'OverlayHearth', price:12},
  'relayfolio': {id:'Z7v9MP2Y9YFyutZZLNMDfw==', name:'Relayfolio', price:19},
  'brieflattice': {id:'HE8iqtNsNADPfg336b4fIA==', name:'BriefLattice', price:29},
  'tendercairn': {id:'3DaGRxk1lotxZsXzYpK1Zg==', name:'TenderCairn', price:19},
  'shotlattice': {id:'Yf7jJJaR7CfTl63HFaz9bw==', name:'ShotLattice', price:29},
};
const macTools=new Set(['shotlattice','tendercairn','brieflattice','relayfolio','overlayhearth','captionweave']);
const routes=['/verktyg/','/tools/',...Object.keys(expected).flatMap(slug=>[`/verktyg/${slug}/`,`/tools/${slug}/`])];
const pages=new Map();
function read(url){
 if(!pages.has(url))pages.set(url,fs.readFileSync(path.join(root,url,'index.html'),'utf8'));
 return pages.get(url);
}
const text=html=>html.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
const decode=value=>value.replaceAll('&quot;','"').replaceAll('&#39;',"'")
 .replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&');
const attr=(tag,name)=>tag.match(new RegExp('\\s'+name+'="([^"]*)"'))?.[1];

// Read the encoded dimensions independently of the HTML and image filenames.
function webpSize(src){
 const bytes=fs.readFileSync(path.join(root,src));
 assert.equal(bytes.toString('ascii',8,12),'WEBP',src);
 switch(bytes.toString('ascii',12,16)){
  case 'VP8 ': return [bytes.readUInt16LE(26)&0x3fff,bytes.readUInt16LE(28)&0x3fff];
  case 'VP8X': return [bytes.readUIntLE(24,3)+1,bytes.readUIntLE(27,3)+1];
  case 'VP8L': {
   const packed=bytes.readUInt32LE(21);
   return [(packed&0x3fff)+1,((packed>>>14)&0x3fff)+1];
  }
  default: assert.fail('Unexpected WebP header for '+src);
 }
}

test('only the verified Gumroad listings appear in the manifest, with matching prices and images',()=>{
 validateTools(products,root);
 assert.equal(Object.keys(expected).length,26);
 assert.equal(products.filter(p=>p.compatibility==='mac-chrome-safari').length,6);
 assert.equal(products.filter(p=>p.compatibility==='desktop-chrome').length,20);
 assert.equal(products.filter(p=>p.license==='internal-use' && p.interfaceLanguage==='en').length,10);
 assert.deepEqual(products.map(p=>p.slug).sort(),Object.keys(expected).sort());
 assert.equal(new Set(products.map(p=>p.id)).size,Object.keys(expected).length);
 for(const p of products){
  const {slug,id,name,price}=p;
  assert.deepEqual({id,name,price},expected[slug],slug);
  assert.equal(p.status,'Published',slug);
  assert.equal(p.currency,'USD',slug);
  assert.equal(p.gumroadUrl,store+slug,slug);
  assert.equal(p.compatibility,macTools.has(slug)?'mac-chrome-safari':'desktop-chrome',slug);
  if(!macTools.has(slug))assert.equal(p.refundDays,undefined,slug);
  const png=fs.readFileSync(path.join(root,p.cover));
  assert.equal(png.toString('ascii',12,16),'IHDR',p.cover);
  assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[p.coverWidth,p.coverHeight],p.cover);
  assert.deepEqual(webpSize(p.thumbnail),[360,360],p.thumbnail);
  assert.deepEqual(webpSize(p.thumbnailLarge),[720,720],p.thumbnailLarge);
 }
});

test('catalog validation rejects duplicate, unpublished, incomplete or misdirected listings',()=>{
 const [first,second]=products.filter(p=>!macTools.has(p.slug));
 const invalid=[
  [{id:first.id},/duplicate Gumroad ID/],
  [{slug:first.slug},/duplicate slug/],
  [{status:'Draft'},/publication/],
  [{category:'mac'},/Mac category/],
  [{verifiedAt:undefined},/verification/],
  [{currency:'EUR'},/price/],
  [{price:0},/price/],
  [{price:1.234},/price/],
  [{gumroadUrl:first.gumroadUrl},/checkout/],
  [{gumroadUrl:'https://example.org/l/'+second.slug},/checkout/],
  [{thumbnail:first.thumbnail},/thumbnail/],
  [{cover:'/tools/assets/missing.png'},/cover/]
 ];
 for(const [change,reason] of invalid){
  assert.throws(()=>validateTools([first,{...second,...change}],root),reason,Object.keys(change)[0]);
 }
 assert.throws(()=>validateTools([first],path.join(root,'tests')),/thumbnail/,'missing image file');
});

test('the homepage shows the verified count and links each product name to its Swedish page once',()=>{
 const home=read('/');
 const count=Object.keys(expected).length;
 assert.match(text(home),new RegExp('\\b'+count+' offlineverktyg\\b'));
 const directory=home.match(/<!-- tools:directory -->([\s\S]*?)<!-- \/tools:directory -->/)?.[1];
 assert.ok(directory,'Missing product directory');
 const links=[...directory.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)]
  .filter(([,href])=>!href.startsWith('/verktyg/#'))
  .map(([,href,name])=>[href,text(name)]);
 const wanted=Object.entries(expected).map(([slug,p])=>['/verktyg/'+slug+'/',p.name]);
 assert.deepEqual(links.sort(),wanted.sort());
});

test('each catalog links to every localized product once per card and never directly to checkout',()=>{
 for(const prefix of ['/verktyg/','/tools/']){
  const html=read(prefix);
  const sv=prefix==='/verktyg/';
  const count=Object.keys(expected).length;
  assert.ok(text(html).includes(count+(sv?' offlineverktyg':' offline tools')),prefix);
  const mac=html.match(/<section\b[^>]*aria-labelledby="mac"[^>]*>([\s\S]*?)<\/section>/)?.[1];
  assert.ok(mac,prefix+' Mac category');
  const macLinks=[...mac.matchAll(/<article class="tool-card"[^>]*>([\s\S]*?)<\/article>/g)]
   .map(([,card])=>attr(card,'href'));
  assert.deepEqual(macLinks.sort(),[...macTools].map(slug=>prefix+slug+'/').sort(),prefix);
  assert.doesNotMatch(html,/<a\b[^>]*\shref="[^"]*gumroad\.com/i);
  const cards=[...html.matchAll(/<article class="tool-card"[^>]*>([\s\S]*?)<\/article>/g)].map(m=>m[1]);
  assert.equal(cards.length,products.length,prefix);
  assert.ok(html.includes('id="featured-title"'),prefix);
  const items=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]).mainEntity;
  assert.equal(items.numberOfItems,cards.length);
  assert.deepEqual(items.itemListElement.map(item=>item.url),cards.map(c=>origin+attr(c,'href')));
  assert.ok(cards.slice(4).every(c=>c.includes('loading="lazy"')));
  for(const category of new Set(products.map(p=>p.category))){
   assert.ok(html.includes('href="#'+category+'"') && html.includes('id="'+category+'"'));
   assert.ok(read('/').includes('href="/verktyg/#'+category+'"'));
  }
  for(const p of products){
   const url=prefix+p.slug+'/';
   const card=cards.find(c=>c.includes('href="'+url+'"'));
   assert.ok(card,url);
   assert.equal([...card.matchAll(/<a\b/g)].length,1,url);
   assert.match(card,/<h3\b[^>]*>\s*<a\b/,url);
   assert.ok(text(card).includes(p.name),url);
   assert.ok(text(card).includes('$'+expected[p.slug].price+' USD'),url);
   const img=card.match(/<img\b[^>]*>/)?.[0];
   assert.ok(img,url);
   assert.equal(attr(img,'src'),p.thumbnail,url);
   const sources=attr(img,'srcset')?.split(',').map(s=>s.trim().split(/\s+/)[0]);
   assert.deepEqual(sources,[p.thumbnail,p.thumbnailLarge],url);
   assert.ok(Number(attr(img,'width'))>0 && attr(img,'width')===attr(img,'height'),url);
   assert.ok(attr(img,'alt')?.includes(p.name),url);
   assert.match(attr(img,'alt'),sv?/förhandsvisning/i:/preview/i,url);
  }
 }
});

test('catalogs and product pages have unique search titles and descriptions in both languages',()=>{
 const titles=new Set(), descriptions=new Set();
 for(const url of routes){
  const html=read(url);
  const titleTags=[...html.matchAll(/<title>([^<]+)<\/title>/g)];
  const descriptionTags=[...html.matchAll(/<meta name="description" content="([^"]+)">/g)];
  assert.equal(titleTags.length,1,url);
  assert.equal(descriptionTags.length,1,url);
  const title=decode(titleTags[0][1]), description=decode(descriptionTags[0][1]);
  for(const [values,value] of [[titles,title],[descriptions,description]]){
   const key=value.trim().replace(/\s+/g,' ').toLowerCase();
   assert.ok(key && !values.has(key),url+' empty or duplicate metadata: '+value);
   values.add(key);
  }
  const [,prefix,slug]=url.split('/');
  if(!slug)continue;
  const lang=prefix==='verktyg'?'sv':'en';
  const copy=products.find(p=>p.slug===slug)[lang];
  assert.ok(title.includes(expected[slug].name),url);
  assert.equal(title,copy.title,url);
  assert.equal(description,copy.description,url);
 }
});

test('every tool page has readable static copy, one H1, self canonical and reciprocal languages',()=>{
 for(const url of routes){const html=read(url),sv=url.startsWith('/verktyg/'),alternate=url.replace(sv?'/verktyg/':'/tools/',sv?'/tools/':'/verktyg/');
  assert.equal((html.match(/<h1\b/g)||[]).length,1,url);
  assert.ok(html.includes(`<html lang="${sv?'sv':'en'}">`),url);
  assert.ok(html.includes(`rel="canonical" href="${origin}${url}"`),url);
  assert.ok(html.includes(`hreflang="${sv?'en':'sv'}" href="${origin}${alternate}"`),url);
  assert.ok(read(alternate).includes(`href="${origin}${url}"`),alternate);
  assert.match(html,/<meta name="robots" content="index, follow">/);
  assert.deepEqual([...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map(x=>x[1]), ["/js/analytics.js"]);
  assert.doesNotMatch(html,/<meta[^>]+noindex/);
  assert.doesNotMatch(html,/<form\b|\/Users\/|sourceDir|localhost|127\.0\.0\.1/);
  assert.match(html,/<meta name="description" content="[^\"]{60,220}">/);
 }
});

test('localized offer, cover, test environment and checkout buttons match each verified product',()=>{
 for(const p of products) for(const prefix of ['/verktyg/','/tools/']){
  const url=prefix+p.slug+'/', html=read(url);
  const lang=prefix==='/verktyg/'?'sv':'en';
  const {name,price}=expected[p.slug];
  const json=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  const app=json['@graph'].find(x=>x['@type']==='SoftwareApplication');
  assert.equal(app.name,name,url);
  assert.equal(app.url,origin+url,url);
  assert.equal(Number(app.offers.price),price,url);
  assert.equal(app.offers.priceCurrency,'USD',url);
  assert.equal(app.offers.url,store+p.slug,url);
  assert.equal(app.operatingSystem,macTools.has(p.slug)?'macOS':undefined,url);
  if(!macTools.has(p.slug))assert.match(app.softwareRequirements,/Google Chrome.*JavaScript/,url);
  assert.equal(app.aggregateRating,undefined);
  assert.equal(app.review,undefined);
  assert.equal(app.image,origin+p.cover,url);
  assert.ok(html.includes('property="og:image" content="'+app.image+'"'),url);
  const cover=[...html.matchAll(/<img\b[^>]*>/g)].map(m=>m[0]).find(tag=>attr(tag,'src')===p.cover);
  assert.ok(cover,url);
  assert.equal(Number(attr(cover,'width')),p.coverWidth,url);
  assert.equal(Number(attr(cover,'height')),p.coverHeight,url);
  assert.ok(attr(cover,'alt')?.trim(),url);
  assert.equal(decode(attr(cover,'alt')),p[lang].alt,url);
  for(const key of ['og:image:alt','twitter:image:alt']){
   assert.ok(html.includes(key+'" content="'+attr(cover,'alt')+'"'),url+' '+key);
  }
  const main=html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
  const visible=text(main);
  assert.ok(visible.includes('$'+price+' USD'),url);
  assert.match(visible,/\bChrome\b/,url);
  assert.match(visible,/\bMac(?:OS)?\b/i,url);
  if(macTools.has(p.slug)){
   assert.match(visible,/\bSafari\b/,url);
  }else{
   assert.match(visible,/Google Chrome.*JavaScript/,url);
   assert.ok(visible.includes(app.softwareRequirements),url);
   if(p.license==='internal-use'){
    assert.equal(app.inLanguage,'en',url);
    assert.match(visible,lang==='sv'?/guiderna är på engelska/:/guides are in English/,url);
    assert.match(visible,lang==='sv'?/Licens och projektfiler/:/License and project files/,url);
    assert.match(visible,lang==='sv'?/klartext/:/plain text/,url);
   }
   assert.doesNotMatch(visible,/\b30[\s‑–-]*(?:day|dag)/i,url);
  }
  const links=[...main.matchAll(/<a\b[^>]*\shref="([^"]*gumroad\.com[^"]*)"[^>]*>([\s\S]*?)<\/a>/gi)];
  assert.equal(links.length,2,url);
  for(const [index,[,link,label]] of links.entries()){
   const target=new URL(link.replaceAll('&amp;','&'));
   assert.equal(target.origin+target.pathname,store+p.slug,url);
   const position=index===0?'hero':'details';
   assert.equal(target.hash,'',url);
   assert.equal(target.searchParams.size,4,url);
   assert.deepEqual(Object.fromEntries(target.searchParams),{
    utm_source:'svensson-design',utm_medium:'website',utm_campaign:'tools_launch_2026_09',
    utm_content:[p.slug,lang,position].join('_')
   },url);
   assert.ok(text(label).includes(name),url);
   assert.match(text(label),lang==='sv'?/^Köp\b/:/^Buy\b/,url);
   if(target.searchParams.get('utm_content').endsWith('_details'))assert.ok(text(label).includes('$'+price+' USD'),url);
  }
  assert.doesNotMatch(html,/\$\$/);
 }
});

test('sitemap lists every canonical route, and home and catalog link to each tool',()=>{
 const xml=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
 const urls=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(x=>x[1]);
 assert.equal(new Set(urls).size,urls.length);
 assert.ok(urls.length >= routes.length);
 for(const url of routes)assert.ok(urls.includes(origin+url),url);
 assert.doesNotMatch(xml,/\/demo\//);
 const home=fs.readFileSync(path.join(root,'index.html'),'utf8');
 assert.ok(home.includes('href="/verktyg/"'));
 for(const slug of Object.keys(expected)){assert.ok(home.includes(`href="/verktyg/${slug}/"`));for(const prefix of ['/tools/','/verktyg/'])assert.ok(read(prefix).includes(`href="${prefix}${slug}/"`));}
 assert.match(fs.readFileSync(path.join(root,'robots.txt'),'utf8'),/Allow: \/\s/);
});

test('all page assets, internal links and in-page anchors resolve',()=>{
 for(const url of routes){const html=read(url);
  const refs=[...html.matchAll(/(?:href|src|poster)="([^\"]+)"/g)].map(x=>x[1]);
  for(const ref of refs){
   if(ref.startsWith('#')){assert.ok(html.includes(`id="${ref.slice(1)}"`),`${url} ${ref}`);continue;}
   if(!ref.startsWith('/'))continue;
   const [pathname,hash]=ref.split(/[?#]/);
   const file=path.join(root,pathname,pathname.endsWith('/')?'index.html':'');
   assert.ok(fs.existsSync(file),`${url}: missing ${ref}`);
   if(hash&&file.endsWith('.html'))assert.ok(fs.readFileSync(file,'utf8').includes(`id="${hash}"`),`${url}: missing #${hash}`);
  }
 }
});

test('public demo is explicitly limited, excluded from search, and cannot send files over the network',()=>{
 const html=read('/tools/shotlattice/demo/');
 assert.match(html,/<body data-demo="true">/);
 assert.match(html,/<meta name="robots" content="noindex, follow">/);
 assert.ok(html.includes("connect-src 'none'"));
 assert.ok(html.includes("form-action 'none'"));
 assert.match(html,/Free evaluation demo/);
 assert.doesNotMatch(html,/googletagmanager|google-analytics|<script[^>]+src=/);
 assert.ok(fs.existsSync(path.join(root,'tools/shotlattice/demo/THIRD_PARTY_NOTICES.md')));
 assert.ok(!fs.existsSync(path.join(root,'tools/shotlattice/START.html')),'Paid application must not be published');
});

test('Swedish ShotLattice links disclose the English-only demo and its return link is product information',()=>{
  for(const route of ['/','/verktyg/','/verktyg/shotlattice/']){
    const html=read(route);
    const labels=[...html.matchAll(/<a[^>]+href="\/prova\/shotlattice\/"[^>]*>([^<]+)<\/a>/g)].map(x=>x[1]);
    assert.ok(labels.length,route);
    assert.ok(labels.every(x=>x.includes('på engelska')),route);
  }
  const demo=read('/prova/shotlattice/');
  assert.match(demo, /lang="sv">Produktinfo på svenska<\/a>/);
  assert.match(demo, /<meta name="robots" content="noindex, follow">/);
  const sitemap=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
  assert.ok(!sitemap.includes('/prova/shotlattice/'));
});
