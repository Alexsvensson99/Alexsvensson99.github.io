import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const dir=path.join(root,'games/rails-in-your-wake');
const read=name=>fs.readFileSync(path.join(dir,name),'utf8');
test('Rails web build preserves the privately validated 1.0.6 artifact',()=>{
 const page=read('index.html');
 const script=read('game-2b8e0d744542.js');
 const tag='<script type="module" src="./game-2b8e0d744542.js"></script>';
 const link='    <a class="textAction" href="/rails-in-your-wake/" style="display:inline-flex;align-items:center;min-height:44px">About Rails in Your Wake</a>\n';
 assert.ok(Buffer.byteLength(page)<200000);
 assert.ok(page.includes(tag) && page.includes(link));
 assert.ok(fs.existsSync(path.join(root,'rails-in-your-wake/index.html')));
 // Reassemble the original release and compare every byte, including the license.
 const html=Buffer.from(page.replace(tag,()=>'<script type="module">'+script+'</script>').replace(link,''));
 assert.equal(html.length,3100059);
 assert.equal(createHash('sha256').update(html).digest('hex'),'e1a716a51a0cf32c7787a0e460852478c61f3b8c2951a5578853e08306fba2e0');
 assert.match(html.toString('utf8'), /<title>Rails in Your Wake<\/title>/);
 assert.doesNotMatch(html.toString('utf8'), /src="\/js\/analytics\.js"|data-site-header|data-consent-banner/);
 assert.match(html.toString('utf8'), /Permission is hereby granted, free of charge/);
});
test('Rails publishes only the approved demo, provenance and dependency notice',()=>{
 assert.deepEqual(fs.readdirSync(dir).sort(),['THREE-LICENSE.txt','credits.html','game-2b8e0d744542.js','index.html','prompt-history.html']);
 for (const f of ['credits.html','prompt-history.html']) {
  const html=read(f);
  assert.match(html, /<html lang="en">/);
  assert.match(html, /<a href="\.\/">Play the game<\/a>/);
  assert.doesNotMatch(html,/<script\b|<iframe\b|\b(?:src|href)="https?:|libfile_|\/Users\/|BEGIN PRIVATE KEY|sk-proj-/i);
 }
 assert.match(read('credits.html'), /Three\.js 0\.180\.0 under the MIT license/);
 assert.match(read('credits.html'), /No general public license/);
 assert.match(read('prompt-history.html'), /sanitized|English reconstructions/i);
 assert.match(read('prompt-history.html'), /not.*verbatim conversation/i);
 assert.match(read('THREE-LICENSE.txt'), /Permission is hereby granted, free of charge/);
});

test('home features the official competition entry before the discovery catalog and offers the standalone game second',()=>{
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const block=html.match(/<section class="rails-feature" id="rails-in-your-wake"[\s\S]*?<\/section>/)?.[0];
 assert.ok(block);
 assert.ok(html.indexOf(block)<html.indexOf('id="discover"'));
 assert.match(block, /<h2 id="rails-feature-title" lang="en">Rails in Your Wake<\/h2>/);
 const links=[...block.matchAll(/<a class="button ([^"]+)" href="([^"]+)"/g)].map(([,style,url])=>[style,url]);
 assert.deepEqual(links,[
  ['button-primary','https://astra-games.ycombinator.com/g/rails-in-your-wake-2l9'],
  ['button-quiet','/games/rails-in-your-wake/']
 ]);
 assert.doesNotMatch(block,/<script\b|<iframe\b|<video\b|src=|github\.com|utm_/i);
 assert.match(block,/hreflang="en"/);
});

test('Rails presentation is separately indexable and uses the verified game screenshot',()=>{
 const html=fs.readFileSync(path.join(root,'rails-in-your-wake/index.html'),'utf8');
 const url='https://www.svensson.design/rails-in-your-wake/';
 const image='/img/rails-in-your-wake-gameplay.jpg';
 const picture=fs.readFileSync(path.join(root,image));
 assert.equal(createHash('sha256').update(picture).digest('hex'),'119ebc5761aeafe6ab77ade089416e90cced753746a727c11e285ea698aab89e');
 assert.equal(picture.readUInt16BE(0),0xffd8);
 let size;
 for(let i=2;i+8<picture.length && picture[i]===0xff;){
   const marker=picture[i+1];
   if([0xc0,0xc1,0xc2].includes(marker)){size=[picture.readUInt16BE(i+7),picture.readUInt16BE(i+5)];break;}
   if(marker===0xda || marker===0xd9)break;
   i+=2+picture.readUInt16BE(i+2);
 }
 assert.deepEqual(size,[1200,675]);
 assert.match(html,/<html lang="en">/);
 assert.equal([...html.matchAll(/<h1\b/g)].length,1);
 assert.match(html,/<h1 id="rails-title">Rails in Your Wake<\/h1>/);
 assert.match(html,/<title>Rails in Your Wake – 3D railway bridge puzzle \| Svensson.design<\/title>/);
 assert.match(html,/<meta name="description" content="[^"]{90,200}">/);
 assert.ok(html.includes('rel="canonical" href="'+url+'"'));
 assert.match(html,/<meta name="robots" content="index, follow">/);
 assert.ok(html.includes('property="og:url" content="'+url+'"'));
 assert.ok(html.includes('property="og:image" content="https://www.svensson.design'+image+'"'));
 assert.match(html,/property="og:image:width" content="1200"/);
 assert.match(html,/property="og:image:height" content="675"/);
 assert.match(html,/property="og:image:alt" content="Actual gameplay:/);
 assert.ok(html.includes('src="'+image+'"'));
 assert.ok(html.includes('width="1200" height="675"'));
 assert.match(html,/Actual gameplay captured from the submitted 1\.0\.6 build/);
 const schema=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
 const game=schema['@graph'].find(x=>x['@type']==='VideoGame');
 assert.equal(game.name,'Rails in Your Wake');
 assert.equal(game.url,url);
 assert.deepEqual(game.sameAs,['https://astra-games.ycombinator.com/g/rails-in-your-wake-2l9']);
 assert.equal(game.aggregateRating,undefined);
 assert.equal(game.review,undefined);
 assert.match(html,/How the puzzle works/);
 assert.match(html,/Three coves, one living harbour/);
 assert.doesNotMatch(html,/<iframe\b|<video\b|<form\b|src="https?:|<meta[^>]+noindex/i);
 assert.deepEqual([...html.matchAll(/<script\b[^>]+src="([^"]+)"/g)].map(([,s])=>s),['/js/analytics.js']);
 assert.match(html,/data-consent-settings/);
 const sitemap=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
 assert.equal([...sitemap.matchAll(/<loc>https:\/\/www\.svensson\.design\/rails-in-your-wake\/<\/loc>/g)].length,1);
 assert.doesNotMatch(sitemap,/<loc>https:\/\/www\.svensson\.design\/games\/rails-in-your-wake\//);
});

test('Rails presentation keeps game and competition destinations exact and every local resource resolves',()=>{
 const html=fs.readFileSync(path.join(root,'rails-in-your-wake/index.html'),'utf8');
 const main=html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
 const actions=[...main.matchAll(/<a class="button ([^"]+)" href="([^"]+)"/g)].map(([,style,url])=>[style,url]);
 assert.deepEqual(actions,[
  ['button-primary','/games/rails-in-your-wake/'],
  ['button-quiet','https://astra-games.ycombinator.com/g/rails-in-your-wake-2l9'],
  ['button-primary','/games/rails-in-your-wake/'],
  ['button-quiet','https://astra-games.ycombinator.com/g/rails-in-your-wake-2l9']
 ]);
 for(const [,value] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
  if(value.startsWith('#')){assert.ok(html.includes('id="'+value.slice(1)+'"'));continue;}
  if(!value.startsWith('/'))continue;
  const [pathname,fragment]=value.split('#');
  const file=path.join(root,pathname,pathname.endsWith('/')?'index.html':'');
  assert.ok(fs.existsSync(file),value);
  if(fragment)assert.ok(fs.readFileSync(file,'utf8').includes('id="'+fragment+'"'),value);
 }
});
