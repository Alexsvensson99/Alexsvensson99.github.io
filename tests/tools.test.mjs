import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {validateTools} from '../scripts/tool-data.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const origin='https://www.svensson.design';
const products=JSON.parse(fs.readFileSync(path.join(root,'data/tools.json'),'utf8'));
const store='https://itsjustmeal3x.gumroad.com/l/';
// Public Gumroad cards cross-checked against the published USD catalog, 2026-12-27.
const expected={
  'skerry-and-timber': {id:'WBLxVQ5vcWrvLAxEaef4Jg==',name:'Skerry & Timber – Nordic Harbor Kit',price:19},
  'stillwater-atlas': {id:'fXzf4JQNwvhAdH4GjWC8eQ==', name:'Stillwater Atlas', price:12},
  'tidal-horizon': {id:'0KmUNxM2_2XgDpDqTjxwaA==', name:'Tidal Horizon', price:12},
  'rain-and-glass': {id:'aUWu3FRa2ZvWO4-8D6RFzQ==', name:'Rain & Glass', price:12},
  'river-and-ice': {id:'7vdT6T8XRcuthz_aHYQ8bw==', name:'River & Ice', price:12},
  'liquid-geometry': {id:'uijmun56it100APN8FB1QA==', name:'Liquid Geometry', price:12},
  'silicon-city': {id:'-alxV_8knNbsUv_iDXzKDA==', name:'Silicon City', price:9},
  'thermal-flow': {id:'0se0Orqm42PC3P8pMkvVDQ==', name:'Thermal Flow', price:9},
  'circuit-depths': {id:'ChwdZas8e-r5nheaJC4gxw==', name:'Circuit Depths', price:9},
  'storage-and-signal': {id:'nVsP7f-qBqeXhvTEfJFcfA==', name:'Storage & Signal', price:9},
  'inside-the-machine': {id:'IVi3waVYkUq2iPuClBYwHg==', name:'Inside the Machine', price:9},
  'picture-book-rehearsal': {id:'p8RkCl0TmrTk0WkAEcxcEA==', name:'Picture Book Rehearsal', price:12},
  'print-crop-proofs': {id:'vQurwRoE5_fplJdYGbJvyA==', name:'Print Crop Proofs', price:9},
  'usability-test-studio': {id:'njpNcQWCwtCX--kEHoBKlw==', name:'Usability Test Studio', price:12},
  'workshop-rotation-cards': {id:'NMOZDmnAEiRKKiSzPjwA7A==', name:'Workshop Rotation Cards', price:7},
  'hst-quilt-studio': {id:'oT-_2qgkuE6JwRSiFA7naw==', name:'HST Quilt Studio', price:9},
  'backlog-triage-desk': {id:'UM6OTEHUszOEu2JYjGBInA==', name:'Backlog Triage Desk', price:9},
  'photo-pick-review': {id:'rQ6AGkaPjwaq_SYsxa-U1Q==', name:'Photo Pick Review', price:9},
  'support-desk-drills': {id:'pT33v_tDg1Em6pR5DJOWeg==', name:'Support Desk Drills', price:17},
  'shared-market-booth': {id:'qX3NowVxhzbqH_6KwN6sPQ==', name:'Shared Market Booth', price:7},
  'locale-review-exchange': {id:'bkk3uOKykhHMkp0wEyr1cQ==', name:'Locale Review Exchange', price:12},
  'the-slow-meridian-five-earth-loops': {id:'M8_RReChjVL6OSen95BEbQ==', name:'The Slow Meridian', price:9},
  'european-capitals-4k': {id:'STff6pZcaAdbmhSKbbWfaQ==', name:'European Capitals', price:9},
  'catalog-change-preview': {id:'i12f-etfPIxR1bZ-HQuz_Q==', name:'Catalog Change Preview', price:12},
  'chapter-cut-map': {id:'LlZeTnZCj1m2j3x644WDiA==', name:'Chapter Cut Map', price:9},
  'equipment-loan-desk': {id:'wFebgVJGYmvJcDcIDePHdg==', name:'Equipment Loan Desk', price:12},
  'sponsor-evidence-pack': {id:'V0rQHdlV1Sh6aRr2paPZUw==', name:'Sponsor Evidence Pack', price:9},
  'rosterquay': {id:'4fed649DpLr2rolgGAzEPg==', name:'RosterQuay', price:9},
  'localeslate': {id:'_8lodg_vRJsX_n5U8nup6Q==', name:'LocaleSlate', price:12},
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
  'seatcairn': {id:'FTL_eI3Hs39W8ju7hx6Vpg==', name:'SeatCairn', price:12},
  'offcut-layout-planner': {id:'J09lcm1lovPQjlAfSwqkhA==', name:'Offcut Layout Planner', price:9},
  'captionweave': {id:'iw6e6yn_UaQB83NNHKoLsg==', name:'CaptionWeave', price:15},
  'overlayhearth': {id:'RTTvFlTbqRsMSU8B_OzQnA==', name:'OverlayHearth', price:12},
  'handoffquay': {id:'Z7v9MP2Y9YFyutZZLNMDfw==', name:'HandoffQuay', price:19},
  'brieflattice': {id:'HE8iqtNsNADPfg336b4fIA==', name:'BriefLattice', price:29},
  'tendercairn': {id:'3DaGRxk1lotxZsXzYpK1Zg==', name:'TenderCairn', price:19},
  'shotlattice': {id:'Yf7jJJaR7CfTl63HFaz9bw==', name:'ShotLattice', price:29},
};
const macTools=new Set(['shotlattice','tendercairn','brieflattice','handoffquay','overlayhearth','captionweave']);
const water=new Set(["stillwater-atlas", "tidal-horizon", "rain-and-glass", "river-and-ice", "liquid-geometry"]);
const computer=new Set(["silicon-city", "thermal-flow", "circuit-depths", "storage-and-signal", "inside-the-machine"]);
const legacyVideo=new Set(['the-slow-meridian-five-earth-loops','european-capitals-4k']);
const previousSlugs={"handoffquay": "relayfolio", "rosterquay": "shift-coverage-audit", "localeslate": "app-store-copy-desk", "seatcairn": "seat-renewal-planner"};
const checkoutAliases={"rosterquay": "tfpqp", "localeslate": "tynsos", "seatcairn": "ngdoe","handoffquay":"apoyl","skerry-and-timber":"xeghs", "stillwater-atlas": "fnzhfc", "tidal-horizon": "osqnsy", "rain-and-glass": "hlhecx", "river-and-ice": "ixwfvkq", "liquid-geometry": "grgupx", "silicon-city": "cvbaa", "thermal-flow": "inyllp", "circuit-depths": "rwsifx", "storage-and-signal": "wprktl", "inside-the-machine": "nsvydz"};
const destination=slug=>store+(Object.hasOwn(checkoutAliases,slug)?checkoutAliases[slug]:slug);
const videos=new Set([...legacyVideo,...water,...computer]);
const internalTools=new Set([
 'picture-book-rehearsal','print-crop-proofs',
 'usability-test-studio','workshop-rotation-cards','hst-quilt-studio','backlog-triage-desk',
 'photo-pick-review','support-desk-drills','shared-market-booth','locale-review-exchange',
 'catalog-change-preview','chapter-cut-map','equipment-loan-desk','sponsor-evidence-pack',
 'rosterquay','localeslate','consignment-reconciliation','maker-batch-planner',
 'portrait-run-list','rundown-recovery'
]);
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

function coverSize(src){
 if(src.endsWith('.webp'))return webpSize(src);
 const bytes=fs.readFileSync(path.join(root,src));
 if(src.endsWith('.png')){
  assert.equal(bytes.toString('ascii',12,16),'IHDR',src);
  return [bytes.readUInt32BE(16),bytes.readUInt32BE(20)];
 }
 // Baseline and progressive JPEG frames carry height followed by width.
 assert.equal(bytes.readUInt16BE(0),0xffd8,src);
 for(let i=2;i+8<bytes.length && bytes[i]===0xff;){
  const marker=bytes[i+1];
  if([0xc0,0xc1,0xc2].includes(marker))return [bytes.readUInt16BE(i+7),bytes.readUInt16BE(i+5)];
  if(marker===0xda || marker===0xd9)break;
  i+=2+bytes.readUInt16BE(i+2);
 }
 assert.fail('Missing JPEG frame dimensions for '+src);
}

test('only the verified Gumroad listings appear in the manifest, with matching prices and images',()=>{
 validateTools(products,root);
 assert.equal(Object.keys(expected).length,49);
 assert.equal(products.filter(p=>p.compatibility==='mac-chrome-safari').length,6);
 assert.equal(products.filter(p=>p.compatibility==='desktop-chrome').length,30);
 assert.equal(products.filter(p=>p.kind==='video').length,12);
 assert.equal(products.filter(p=>p.license==='internal-use' && p.interfaceLanguage==='en').length,20);
 assert.deepEqual(products.map(p=>p.slug).sort(),Object.keys(expected).sort());
 assert.equal(new Set(products.map(p=>p.id)).size,Object.keys(expected).length);
 for(const p of products){
  const {slug,id,name,price}=p;
  assert.deepEqual({id,name,price},expected[slug],slug);
  assert.equal(p.status,'Published',slug);
  assert.equal(p.currency,'USD',slug);
  assert.equal(p.gumroadUrl,destination(slug),slug);
  assert.equal(p.kind==='video',videos.has(slug),slug);
  assert.equal(['video','water','computer'].includes(p.category),videos.has(slug),slug);
  if(water.has(slug))assert.equal(p.category,'water');
  if(computer.has(slug))assert.equal(p.category,'computer');
  assert.equal(p.license==='internal-use',internalTools.has(slug),slug);
  if(videos.has(slug)){
   assert.equal(p.compatibility,'mp4-4k',slug);
   assert.equal(p.format,'MP4',slug);
   assert.equal(p.license,'private-household',slug);
   assert.notEqual(p.entryPoint,'START.html',slug);
  }else if(slug==='skerry-and-timber'){
   assert.deepEqual([p.kind,p.category,p.format,p.license,p.compatibility],['models','models','ZIP','end-products','blend-glb-fbx']);
  }else{
   assert.equal(p.compatibility,macTools.has(slug)?'mac-chrome-safari':'desktop-chrome',slug);
   assert.equal(p.format,'ZIP',slug);
   assert.equal(p.entryPoint,'START.html',slug);
   if(internalTools.has(slug))assert.equal(p.interfaceLanguage,'en',slug);
  }
  if(!macTools.has(slug))assert.equal(p.refundDays,undefined,slug);
  if(videos.has(slug)){
   assert.equal(p.screenCover,'/tools/assets/'+slug+'-cover.webp');
   assert.deepEqual(webpSize(p.screenCover),[1200,675],slug);
  }
  assert.deepEqual(coverSize(p.cover),[p.coverWidth,p.coverHeight],p.cover);
  assert.deepEqual(webpSize(p.thumbnail),[360,360],p.thumbnail);
  assert.deepEqual(webpSize(p.thumbnailLarge),[720,720],p.thumbnailLarge);
 }
});

test('catalog validation rejects duplicate, unpublished, incomplete or misdirected listings',()=>{
 const [first,second]=products.filter(p=>p.compatibility==='desktop-chrome');
 const film=products.find(p=>p.kind==='video');
 for(const change of [{kind:'app'},{category:'print'},{format:'ZIP'},{entryPoint:'START.html'},{license:'internal-use'},{screenCover:first.cover}]){
  assert.throws(()=>validateTools([{...film,...change}],root),/product type|video package|screenCover/);
 }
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

function checkCount(html,sv){
 const visible=text(html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1]);
 assert.match(visible,sv?/\b49 digitala produkter\b/i:/\b49 digital products\b/i);
 assert.doesNotMatch(visible,/\b(?:26|36|38) (?:offlineverktyg|verktyg|tools|offline tools)\b/i);
}

test('the homepage shows the verified count and links each product name to its Swedish page once',()=>{
 const home=read('/');
 checkCount(home,true);
 const directory=home.match(/<!-- tools:directory -->([\s\S]*?)<!-- \/tools:directory -->/)?.[1];
 assert.ok(directory,'Missing product directory');
 const links=[...directory.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)]
  .filter(([,href])=>!href.startsWith('/verktyg/#'))
  .map(([,href,name])=>[href,decode(text(name))]);
 const wanted=Object.entries(expected).map(([slug,p])=>['/verktyg/'+slug+'/',p.name]);
 assert.deepEqual(links.sort(),wanted.sort());
});

test('each catalog links to every localized product once per card and never directly to checkout',()=>{
 for(const prefix of ['/verktyg/','/tools/']){
  const html=read(prefix);
  const sv=prefix==='/verktyg/';
  checkCount(html,sv);
  for(const [category,slugs] of [['mac',macTools],['video',legacyVideo],['water',water],['computer',computer]]){
   const section=[...html.matchAll(/<section\b([^>]*)>([\s\S]*?)<\/section>/g)]
    .find(([,tag])=>attr(' '+tag,'aria-labelledby')===category);
   assert.ok(section,prefix+' '+category);
   const links=[...section[2].matchAll(/<article class="tool-card"[^>]*>([\s\S]*?)<\/article>/g)]
    .map(([,card])=>attr(card,'href'));
   assert.deepEqual(links.sort(),[...slugs].map(slug=>prefix+slug+'/').sort(),prefix+' '+category);
  }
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
   assert.ok(decode(text(card)).includes(p.name),url);
   assert.ok(text(card).includes('$'+expected[p.slug].price+' USD'),url);
   const img=card.match(/<img\b[^>]*>/)?.[0];
   assert.ok(img,url);
   assert.equal(attr(img,'src'),p.thumbnail,url);
   const sources=attr(img,'srcset')?.split(',').map(s=>s.trim().split(/\s+/)[0]);
   assert.deepEqual(sources,[p.thumbnail,p.thumbnailLarge],url);
   assert.ok(Number(attr(img,'width'))>0 && attr(img,'width')===attr(img,'height'),url);
   assert.ok(decode(attr(img,'alt')).includes(p.name),url);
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

const slugForFilter=url=>['/verktyg/','/tools/'].includes(url);
test('every tool page has readable static copy, one H1, self canonical and reciprocal languages',()=>{
 for(const url of routes){const html=read(url),sv=url.startsWith('/verktyg/'),alternate=url.replace(sv?'/verktyg/':'/tools/',sv?'/tools/':'/verktyg/');
  assert.equal((html.match(/<h1\b/g)||[]).length,1,url);
  assert.ok(html.includes(`<html lang="${sv?'sv':'en'}">`),url);
  assert.ok(html.includes(`rel="canonical" href="${origin}${url}"`),url);
  assert.ok(html.includes(`hreflang="${sv?'en':'sv'}" href="${origin}${alternate}"`),url);
  assert.ok(read(alternate).includes(`href="${origin}${url}"`),alternate);
  assert.match(html,/<meta name="robots" content="index, follow">/);
  assert.deepEqual([...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map(x=>x[1]), slugForFilter(url) ? ["/js/analytics.js", "/js/catalog-filter.js"] : ["/js/analytics.js"]);
  assert.doesNotMatch(html,/<meta[^>]+noindex/);
  assert.doesNotMatch(html,/<form\b|\/Users\/|sourceDir|localhost|127\.0\.0\.1/);
  assert.match(html,/<meta name="description" content="[^\"]{60,220}">/);
 }
});

test('the only hosted video files are approved walkthroughs and one watermarked free sample',()=>{
 function* media(dir){
  for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
   if(entry.name==='.git' || entry.name==='node_modules')continue;
   const file=path.join(dir,entry.name);
   if(entry.isDirectory())yield* media(file);
   if(entry.isFile() && /\.(?:mp4|mov|webm|m4v|mkv)$/i.test(entry.name))yield path.relative(root,file);
  }
 }
 assert.deepEqual([...media(root)].sort(),[
  path.join('guides','assets','handoffquay-handover.mp4'),
  path.join('guides','assets','relayfolio-handover.mp4'),
  path.join('tools','assets','shotlattice-walkthrough.mp4'),
  path.join('tools','assets','stillwater-atlas-free-sample-4k.mp4')
 ]);
});

function checkFilm(main,lang,url){
 const visible=decode(text(main));
 assert.doesNotMatch(main,/<(?:video|source|iframe)\b|(?:href|src)="[^"]*\.(?:mp4|zip)\b/i,url);
 assert.doesNotMatch(visible,/\b(?:Chrome|Safari|JavaScript|START\.html)\b/i,url);
 for(const term of [/\bZIP\b/,/\bMP4\b/i,/\b4K\b/i,/QuickTime/i,/Apple TV/i])assert.match(visible,term,url);
 const sv=lang==='sv';
 assert.match(visible,sv?/manuell/i:/manual/i,url);
 assert.match(visible,sv?/privat/i:/private/i,url);
 assert.match(visible,sv?/hushåll/i:/household/i,url);
 const screensaver=sv?/skärmsläckare/i:/screen\s*saver/i;
 const excluded=sv?/\b(?:ingen|inga|inte|ej|utan)\b/i:/\b(?:no|not|without)\b|n['’]t\b/i;
 assert.ok(visible.split(/[.!?]/).some(line=>screensaver.test(line) && excluded.test(line)),
  url+' must explicitly rule out an installable screensaver');
}

test('localized offer, cover, test environment and checkout buttons match each verified product',()=>{
 for(const p of products) for(const prefix of ['/verktyg/','/tools/']){
  const url=prefix+p.slug+'/', html=read(url);
  const lang=prefix==='/verktyg/'?'sv':'en';
  const {name,price}=expected[p.slug];
  const json=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  const video=videos.has(p.slug), models=p.slug==="skerry-and-timber";
  const entries=json['@graph'].filter(x=>['Product','SoftwareApplication'].includes(x['@type']));
  assert.equal(entries.length,1,url);
  const [app]=entries;
  assert.equal(app['@type'],video||models?'Product':'SoftwareApplication',url);
  assert.equal(app.name,name,url);
  assert.equal(app.url,origin+url,url);
  assert.equal(app.offers['@type'],'Offer',url);
  assert.equal(app.offers.availability,'https://schema.org/InStock',url);
  assert.equal(Number(app.offers.price),price,url);
  assert.equal(app.offers.priceCurrency,'USD',url);
  assert.equal(app.offers.url,destination(p.slug),url);
  assert.equal(app.operatingSystem,macTools.has(p.slug)?'macOS':undefined,url);
  if(video||models){
   assert.equal(app.softwareRequirements,undefined,url);
   assert.equal(app.applicationCategory,undefined,url);
  }else if(!macTools.has(p.slug))assert.match(app.softwareRequirements,/Google Chrome.*JavaScript/,url);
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
  if(!video&&!models){
   assert.match(visible,/\bChrome\b/,url);
   assert.match(visible,/\bMac(?:OS)?\b/i,url);
  }
  if(video){
   checkFilm(main,lang,url);
   assert.equal(attr(cover,'srcset'),p.screenCover+' 1200w',url);
  }else if(models){
   assert.match(visible,/Blender 4.3.2/);
   assert.match(visible,/kommersiella slutprodukter|commercial end products/);
   assert.doesNotMatch(visible,/START.html|Chrome|JavaScript|4K/);
  }else if(macTools.has(p.slug)){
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
   assert.equal(target.origin+target.pathname,destination(p.slug),url);
   const position=index===0?'hero':'details';
   assert.equal(target.hash,'',url);
   assert.equal(target.searchParams.size,4,url);
   assert.deepEqual(Object.fromEntries(target.searchParams),{
    utm_source:'svensson-design',utm_medium:'website',utm_campaign:video && Object.hasOwn(checkoutAliases,p.slug)?'4k_launch_2026_12':'tools_launch_2026_09',
    utm_content:[previousSlugs[p.slug] ?? p.slug,lang,position].join('_')
   },url);
   assert.ok(decode(text(label)).includes(name),url);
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

test('the localized free sample links only to its exact verified web export, license and Stillwater checkout',()=>{
 const asset='/tools/assets/stillwater-atlas-free-sample-4k.mp4';
 const license='/tools/assets/stillwater-atlas-sample-license.txt';
 const sha=pathname=>createHash('sha256').update(fs.readFileSync(path.join(root,pathname))).digest('hex');
 assert.equal(sha(asset),'fe07d91bad7c3d4bc1c9ac83a477b74087b85fc550ea968417b55d068269f488');
 assert.equal(sha(license),'ef2c11d8b4d87530e3fa1e51028d93143f32d0f0fb881c81eb0f581db500c6fc');
 for(const [lang,prefix] of [['sv','/verktyg/'],['en','/tools/']]){
  const url=prefix+'stillwater-atlas/sample/';
  const html=read(url);
  assert.ok(html.includes('rel="canonical" href="'+origin+url+'"'));
  assert.ok(html.includes('href="'+asset+'" download'));
  assert.ok(html.includes('src="'+asset+'" type="video/mp4"'));
  assert.ok(html.includes('href="'+license+'" download'));
  assert.ok(read(prefix).includes('href="'+url+'"'));
  assert.ok(read(prefix+'stillwater-atlas/').includes('href="'+url+'"'));
  assert.ok(fs.readFileSync(path.join(root,'sitemap.xml'),'utf8').includes(origin+url));
  for(const [,link] of html.matchAll(/href="([^"]*gumroad\.com[^"]*)"/g)){
   const target=new URL(decode(link));
   assert.equal(target.origin+target.pathname,destination('stillwater-atlas'));
   assert.equal(target.searchParams.get('utm_campaign'),'4k_launch_2026_12');
   assert.match(target.searchParams.get('utm_content'),new RegExp('^stillwater-atlas_'+lang+'_sample(?:_details)?$'));
  }
  assert.doesNotMatch(html,/<video[^>]*autoplay/);
 }
});

test('old product URLs serve the current localized page and stay out of the sitemap',()=>{
 const sitemap=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
 for(const [slug,old] of Object.entries(previousSlugs)){
  for(const section of ['tools','verktyg']){
   const legacy='/'+section+'/'+old+'/';
   assert.equal(read(legacy),read('/'+section+'/'+slug+'/'));
   assert.ok(!sitemap.includes(legacy));
  }
 }
});
