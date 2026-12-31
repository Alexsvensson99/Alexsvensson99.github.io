import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

for (const [lang,route,other] of [['sv','blogg','blog'],['en','blog','blogg']]) {
  test('Empty blog hub: '+lang,()=>{
    const page=readFileSync(new URL('../'+route+'/index.html',import.meta.url),'utf8');
    assert.ok(page.includes('<html lang="'+lang+'">'));
    assert.ok(page.includes('href="/'+other+'/"'));
    assert.ok(page.includes('href="/'+route+'/" aria-current="page"'));
    assert.equal(page.match(/<h1>/g)?.length,1);
    assert.doesNotMatch(page,/<article|BlogPosting|data-filter|designförslag/i);
    assert.ok(page.includes(lang==='sv'?'Inga inlägg ännu.':'No posts yet.'));
  });
}
