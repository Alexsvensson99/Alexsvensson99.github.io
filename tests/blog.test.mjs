import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read = path => readFileSync(new URL('..'+path,import.meta.url),'utf8');
const sv = '/blogg/borja-med-problemet-inte-med-ai/';
const en = '/blog/start-with-the-problem-not-with-ai/';
for (const [lang,hub,route,other] of [['sv','/blogg/',sv,en],['en','/blog/',en,sv]]) {
  test('Published blog and translation: '+lang,()=>{
    const page=read(route+'index.html');
    const index=read(hub+'index.html');
    assert.ok(index.includes('href="'+route+'"'));
    assert.doesNotMatch(index,/Inga inlägg ännu|No posts yet/);
    assert.ok(page.includes('<html lang="'+lang+'">'));
    assert.ok(page.includes('href="'+other+'"'));
    assert.equal(page.match(/<h1>/g)?.length,1);
    assert.equal(page.includes('Translated from Swedish with the help of AI.'),lang==='en');
    assert.ok(page.includes('/img/borja-med-problemet.jpg'));
    assert.ok(page.includes('Clas Ohlson'));
    assert.doesNotMatch(page,/utkast för granskning|designförslag/i);
    assert.ok(page.includes(lang==='sv'?'köpa hammaren.':'buy the hammer.'));
  });
}
