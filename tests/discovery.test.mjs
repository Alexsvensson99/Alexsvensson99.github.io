import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {discoveryGuides} from '../scripts/discovery-data.mjs';
import {changedUrls,payload} from '../scripts/indexnow.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),origin='https://www.svensson.design';
const read=route=>fs.readFileSync(path.join(root,route,'index.html'),'utf8');
const knownExternal=new Set(JSON.parse(fs.readFileSync(path.join(root,'data/external-pages.json'),'utf8')));
test('five substantial static guides have source citations, one H1, reciprocal alternates and real internal links',()=>{
  assert.equal(discoveryGuides.length,5);
  for(const g of discoveryGuides){
    const html=read(g.route),meta=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    const article=meta['@graph'].find(x=>x['@type']==='Article');
    assert.equal(article.headline,g.title);assert.equal(article.url,origin+g.route);assert.equal(article.inLanguage,g.lang);assert.equal(article.author.name,'Alexander Svensson');
    assert.equal((html.match(/<h1\b/g)||[]).length,1);assert.ok(html.includes('rel="canonical" href="'+origin+g.route+'"'));
    assert.ok(html.includes('data-consent-settings'));assert.doesNotMatch(html,/aggregateRating|ratingValue|<meta[^>]+noindex/);
    assert.ok(g.sections.map(s=>s[2].replace(/<[^>]+>/g,' ')).join(' ').split(/\s+/).length>200);
    for(const [,url] of g.sources)assert.ok(html.includes(url));
    if(g.pair){const other=discoveryGuides.find(p=>p.route===g.pair);assert.ok(html.includes(`hreflang="${other.lang}" href="${origin+other.route}"`));assert.ok(read(other.route).includes(`hreflang="${g.lang}" href="${origin+g.route}"`));}
    for(const [,ref] of html.matchAll(/(?:href|src)="(\/[^"#?]*|#[^"#?]+)"/g)){
      if(ref.startsWith('#')){assert.ok(html.includes(`id="${ref.slice(1)}"`));continue;}
      if(knownExternal.has(ref))continue;
      assert.ok(fs.existsSync(path.join(root,ref,ref.endsWith('/')?'index.html':'')),g.route+' → '+ref);
    }
    assert.ok(read(g.lang==='sv'?'/guider/':'/guides/').includes(`href="${g.route}"`));
    if(g.productSlug!=='pkglift')assert.ok(read(g.productUrl).includes(`href="${g.route}"`));
  }
});
test('IndexNow limits the submission to changed, added or removed canonical pages on this site',()=>{
  const mk=routes=>'<urlset>'+routes.map(r=>`<url><loc>${origin+r}</loc></url>`).join('')+'</urlset>';
  const files=['apps/perfeggtion/index.html','tools/shotlattice/demo/index.html','css/style.css','index.html','PkgLift/index.html'];
  const urls=changedUrls(mk(['/','/apps/perfeggtion/','/old/','/PkgLift/']),mk(['/','/apps/perfeggtion/','/new/','/tools/shotlattice/demo/','/PkgLift/']),files);
  assert.deepEqual(urls,[origin+'/',origin+'/apps/perfeggtion/',origin+'/new/',origin+'/old/']);
  const data=payload(urls,'test-key-123');assert.equal(data.host,'www.svensson.design');assert.deepEqual(data.urlList,urls);
  for(const url of ['https://evil.example/','https://www.svensson.design/PkgLift/','https://www.svensson.design/tools/shotlattice/demo/','https://www.svensson.design/?q=private'])assert.throws(()=>payload([url],'test-key-123'));
  assert.throws(()=>payload(urls,'bad'));
});
