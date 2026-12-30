import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const dir=path.join(root,'games/rails-in-your-wake');
const read=name=>fs.readFileSync(path.join(dir,name),'utf8');
test('Rails standalone demo exactly matches the privately validated 1.0.6 artifact',()=>{
 const html=fs.readFileSync(path.join(dir,'index.html'));
 assert.equal(html.length,3100059);
 assert.equal(createHash('sha256').update(html).digest('hex'),'e1a716a51a0cf32c7787a0e460852478c61f3b8c2951a5578853e08306fba2e0');
 assert.match(html.toString('utf8'), /<title>Rails in Your Wake<\/title>/);
 assert.doesNotMatch(html.toString('utf8'), /src="\/js\/analytics\.js"|data-site-header|data-consent-banner/);
 assert.match(html.toString('utf8'), /Permission is hereby granted, free of charge/);
});
test('Rails publishes only the approved demo, provenance and dependency notice',()=>{
 assert.deepEqual(fs.readdirSync(dir).sort(),['THREE-LICENSE.txt','credits.html','index.html','prompt-history.html']);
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
