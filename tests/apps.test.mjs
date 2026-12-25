import test from 'node:test';
import {verifiedOffer} from '../scripts/app-offers.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const origin='https://www.svensson.design';
const apps=JSON.parse(fs.readFileSync(path.join(root,'data/apps.json'),'utf8'));
const routes=['/apps/','/guider/','/guider/koka-agg-olika-konsistens/','/guider/svenskt-ordspel-utan-reklam/',...apps.map(app=>`/apps/${app.slug}/`)];
const read=route=>fs.readFileSync(path.join(root,route,'index.html'),'utf8');

test('app routes have Swedish accessibility, metadata and truthful app schemas',()=>{
  for(const app of apps){const route=`/apps/${app.slug}/`,html=read(route);assert.match(html,/<html lang="sv">/);assert.match(html,/<a class="skip-link" href="#main">Hoppa till innehållet<\/a>/);assert.ok(html.includes(`rel="canonical" href="${origin}${route}"`));if(app.availability==='coming-soon'){assert.doesNotMatch(html,/Hämta på App Store|Öppna App Store/);assert.match(html,/Coming Soon/);assert.ok(html.includes(app.supportUrl));assert.ok(html.includes(app.privacyUrl));}else{assert.ok(html.includes(app.storeUrl));assert.ok(html.includes(app.guide));}assert.ok(html.includes('data-consent-settings'));assert.doesNotMatch(html,/aggregateRating|ratingValue|reviewCount/);const schema=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);const application=schema['@graph'].find(x=>x['@type']==='SoftwareApplication');assert.equal(application.name,app.name);assert.equal(application.downloadUrl,app.availability==='coming-soon'?undefined:app.storeUrl);assert.equal(application.url,origin+route);}
});
test('app pages and guides are substantive, linked and locally resolvable',()=>{
  for(const route of routes){const html=read(route);assert.equal((html.match(/<h1\b/g)||[]).length,1,route);assert.ok(html.includes('href="/apps/"'));assert.ok(html.includes('href="/verktyg/"'));assert.ok(html.includes('href="/guides/"'));for(const ref of [...html.matchAll(/href="(\/[^"]+)"/g)].map(x=>x[1])){const pathname=ref.split('#')[0];if(pathname.endsWith('/'))assert.ok(fs.existsSync(path.join(root,pathname,'index.html')),`${route}: missing ${ref}`);}}
  for(const app of apps)assert.ok(fs.existsSync(path.join(root,'apps/assets',`${app.slug}-icon.jpg`)));
  for(const route of routes.filter(route=>route.startsWith('/guider/')&&route!=='/guider/')){const html=read(route),schema=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]),article=schema['@graph'].find(x=>x['@type']==='Article');assert.ok(article.wordCount>350,route);assert.equal(article.datePublished,undefined);assert.equal(article.dateModified,undefined);}
});

test('Tintward is discoverable, locally illustrated and truthfully awaiting launch',()=>{const app=apps.find(x=>x.slug==='tintward');assert.ok(app);const html=read('/apps/tintward/');assert.match(html,/Planerat pris: 9 kr/);assert.match(html,/Kontrastkontrollen bedömer specifika färgpar/);for(const shot of app.screenshots){assert.ok(fs.existsSync(path.join(root,shot)),shot);assert.ok(html.includes(shot));}assert.ok(read('/apps/').includes('/apps/tintward/'));assert.ok(read('/').includes('/apps/tintward/'));assert.ok(fs.readFileSync(path.join(root,'sitemap.xml'),'utf8').includes(origin+'/apps/tintward/'));});

test('all ten Tintward Store locales have reciprocal links, localized copy, verified assets, and no premature download',()=>{
  const locales=JSON.parse(fs.readFileSync(path.join(root,'data/tintward-localizations.json'),'utf8'));
  const route=locale=>'/apps/tintward/'+(locale.route?locale.route+'/':'');
  assert.deepEqual(locales.map(l=>l.locale),['sv','en-US','de-DE','fr-FR','es-ES','it','pt-BR','ja','ko','zh-Hans']);
  const sitemap=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
  for(const locale of locales){
    const url=route(locale),html=read(url);
    assert.ok(html.includes('<html lang="'+locale.locale+'">'));
    assert.ok(html.includes('rel="canonical" href="'+origin+url+'"'));
    assert.ok(html.includes('<loc>')===false);
    assert.ok(sitemap.includes('<loc>'+origin+url+'</loc>'));
    assert.equal((html.match(/<h1\b/g)||[]).length,1);
    assert.match(html,/Coming Soon/); assert.doesNotMatch(html,/href="https:\/\/apps\.apple\.com/);
    const schema=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    assert.equal(schema['@graph'][0].downloadUrl,undefined);
    assert.equal((html.match(/rel="alternate" hreflang=/g)||[]).length,11);
    for(const other of locales) assert.ok(html.includes('rel="alternate" hreflang="'+other.locale+'" href="'+origin+route(other)+'"'));
    assert.ok(html.includes('href="'+url+'" lang="'+locale.locale+'" hreflang="'+locale.locale+'" aria-current="page"'));
    assert.equal(locale.screenshots.length,5);
    for(const shot of locale.screenshots){assert.ok(fs.existsSync(path.join(root,shot.src)));assert.ok(html.includes(shot.src));}
    if(locale.route){assert.ok(html.includes(locale.labels.pending));assert.ok(html.includes('/tintward/privacy/en/'));assert.ok(html.includes('/tintward/en/'));assert.ok(html.includes(locale.subtitle));}
    assert.ok(html.includes('data-consent-settings'));
  }
});

test('Perfeggtion has every published language variant and Bokstavsbrus does not misrepresent gameplay language or availability',()=>{
  const sv={locale:'sv',route:''};
  const expected={perfeggtion:['sv','en','de','fr','es','it','pt-BR','pt-PT','ja','ko','zh-Hans','zh-Hant','da','nb','fi','ar','cs','id','nl','pl','th','tr','vi'],bokstavsbrus:['sv','fi','nb','da']};
  const sitemap=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
  for(const [slug,languages] of Object.entries(expected)){
    const locales=[sv,...JSON.parse(fs.readFileSync(path.join(root,'data',slug+'-localizations.json'),'utf8'))];
    const route=l=>'/apps/'+slug+'/'+(l.route?l.route+'/':'');
    assert.deepEqual(locales.map(l=>l.locale),languages);
    for(const locale of locales){
      const url=route(locale),html=read(url);
      assert.ok(html.includes('<html lang="'+locale.locale+'"'+(locale.locale==='ar'?' dir="rtl"':'')+'>'),url);
      assert.ok(html.includes('rel="canonical" href="'+origin+url+'"'),url);
      assert.ok(sitemap.includes('<loc>'+origin+url+'</loc>'),url);
      assert.equal((html.match(/<h1\b/g)||[]).length,1,url);
      assert.equal((html.match(/rel="alternate" hreflang=/g)||[]).length,languages.length+1,url);
      for(const other of locales) assert.ok(html.includes('rel="alternate" hreflang="'+other.locale+'" href="'+origin+route(other)+'"'),url);
      assert.ok(html.includes('href="'+url+'" lang="'+locale.locale+'" hreflang="'+locale.locale+'" aria-current="page"'),url);
      assert.ok(html.includes('data-consent-settings'),url);
      const schema=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
      const application=schema['@graph'].find(x=>x['@type']==='SoftwareApplication');
      assert.ok(application.downloadUrl.includes(slug==='perfeggtion'?'6757096463':'6757083326'),url);
      assert.doesNotMatch(html,/Coming Soon|aggregateRating|ratingValue/);
      if(slug==='bokstavsbrus'){
        assert.equal(application.inLanguage,'sv');
        assert.ok(html.includes('app-language-notice'));
        if(locale.route){assert.ok(html.includes(locale.disclosure));assert.ok(html.includes(locale.availabilityNotice));assert.ok(locale.storeUrl.includes('/se/'));}
      }
      if(locale.route){
        assert.ok(html.includes(locale.screenshots[0]));assert.ok(html.includes(locale.caption));
        for(const shot of locale.screenshots){assert.ok(fs.existsSync(path.join(root,shot)),shot);assert.ok(html.includes(shot));}
      }
    }
  }
});

test('store offers match the verified Swedish storefront and visible price, without implying a review or a foreign price',()=>{
  const basePrices={bokstavsbrus:0,perfeggtion:9};
  const getApp=route=>JSON.parse(read(route).match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'].find(x=>x['@type']==='SoftwareApplication');
  for(const [slug,price] of Object.entries(basePrices)){
    const app=apps.find(x=>x.slug===slug),base=getApp('/apps/'+slug+'/');
    assert.equal(base.offers.price,price);
    assert.equal(base.offers.priceCurrency,'SEK');
    assert.equal(base.offers.url,app.storeUrl);
    const locales=JSON.parse(fs.readFileSync(path.join(root,'data',slug+'-localizations.json'),'utf8'));
    for(const locale of locales){
      const application=getApp('/apps/'+slug+'/'+locale.route+'/');
      if(slug==='bokstavsbrus') assert.deepEqual(application.offers,{'@type':'Offer',price:0,priceCurrency:'SEK',url:locale.storeUrl});
      else assert.equal(application.offers,undefined,'Do not copy the Swedish price to another storefront');
    }
  }
  for(const locale of JSON.parse(fs.readFileSync(path.join(root,'data/tintward-localizations.json'),'utf8'))){
    assert.equal(getApp('/apps/tintward/'+(locale.route?locale.route+'/':'')).offers,undefined);
  }
});

test('a price or storefront change without a matching verification record suppresses the optional Offer',()=>{
  const paid=apps.find(x=>x.slug==='perfeggtion'),free=apps.find(x=>x.slug==='bokstavsbrus');
  const fi=JSON.parse(fs.readFileSync(path.join(root,'data/bokstavsbrus-localizations.json'),'utf8'))[0];
  assert.ok(verifiedOffer(paid).offers);
  assert.ok(verifiedOffer(free,fi).offers);
  for(const changed of [
    {...paid,price:'19,00 kr'},
    {...paid,price:'Pris anges i App Store'},
    {...paid,storeUrl:paid.storeUrl.replace('/se/','/us/')},
    {...paid,availability:'coming-soon'},
    {...paid,verifiedStorePrice:undefined},
    {...paid,verifiedStorePrice:{...paid.verifiedStorePrice,amount:19}},
    {...paid,verifiedStorePrice:{...paid.verifiedStorePrice,verifiedAt:undefined}},
    {...free,price:'9,00 kr'}
  ]) assert.deepEqual(verifiedOffer(changed),{});
  assert.deepEqual(verifiedOffer(free,{...fi,price:'9,00 kr'}),{});
  assert.deepEqual(verifiedOffer(free,{...fi,storeUrl:fi.storeUrl.replace('/se/','/fi/')}),{});
  assert.deepEqual(verifiedOffer(free,{...fi,locale:'xx'}),{});
});

test('the Bokstavsbrus hero uses the real puzzle rather than the obsolete 700-level overview',()=>{
  for(const route of ['/apps/bokstavsbrus/','/apps/bokstavsbrus/fi/','/apps/bokstavsbrus/nb/','/apps/bokstavsbrus/da/']){
    const html=read(route);
    const hero=html.match(/<figure class="app-shot">[\s\S]*?<\/figure>/)?.[0];
    assert.match(hero,/src="\/apps\/assets\/bokstavsbrus-sv-02\.webp"/);
    assert.match(hero,/alt="[^"]*501[^"]*"/);
    assert.doesNotMatch(html,/bokstavsbrus-sv-01\.webp/);
    assert.ok(html.includes('app-language-notice'));
  }
  assert.doesNotMatch(read('/guider/svenskt-ordspel-utan-reklam/'),/bokstavsbrus-sv-01\.webp/);
});
test('Perfeggtion Swedish and English heroes lead with the actual Smart Batch screenshot and accurate capacity',()=>{
  for(const [route,asset,capacity] of [
    ['/apps/perfeggtion/','perfeggtion-sv-03.webp',/upp till åtta ägg fördelade på högst fyra grupper/],
    ['/apps/perfeggtion/en/','perfeggtion-en-03.webp',/up to eight eggs across up to four groups/]
  ]){
    const html=read(route);
    const hero=html.match(/<section class="shell app-hero">[\s\S]*?<\/section>/)?.[0];
    assert.ok(hero.includes('src="/apps/assets/'+asset+'"'));
    assert.match(hero,capacity);
    assert.match(hero,/alt="[^"]*(?:Batchkokning|Smart Batch)[^"]*"/);
    assert.doesNotMatch(hero,/1\.5\.2/);
  }
});
