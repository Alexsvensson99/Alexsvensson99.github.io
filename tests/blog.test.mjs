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
for(const [slug,id] of [['perfeggtion','6757096463'],['bokstavsbrus','6757083326']]){
  for(const [lang,hub,other] of [['sv','/blogg/','/blog/'],['en','/blog/','/blogg/']]){
    test(slug+' article '+lang,()=>{
      const route=hub+slug+'/';
      const page=read(route+'index.html');
      assert.ok(read(hub+'index.html').includes('href="'+route+'"'));
      assert.ok(page.includes('hreflang="'+(lang==='sv'?'en':'sv')+'" href="'+other+slug+'/"'));
      assert.equal(page.includes('Translated from Swedish with the help of AI.'),lang==='en');
      assert.equal(page.match(/<figure>/g)?.length,2);
      assert.ok(page.includes('mailto:alex@svensson.design?subject='));
      assert.ok(page.includes('/app/'+slug+'/id'+id+'"'));
      assert.doesNotMatch(page,/FILE:|#top|utkast/i);
    });
  }
}
for(const [hub,path,other] of [['/blogg/','/blogg/openai-i-sverige/','/blog/openai-in-sweden/'],['/blog/','/blog/openai-in-sweden/','/blogg/openai-i-sverige/']]){
  test('Dots launch essay '+hub,()=>{
    const page=read(path+'index.html');
    assert.ok(read(hub+'index.html').includes('href="'+path+'"'));
    assert.ok(page.includes('href="'+other+'"'));
    assert.equal(page.split('Translated from Swedish').length,hub==='/blog/'?2:1);
    assert.equal(page.split('<a href="https://openai.com/index/').length,3);
    assert.ok(page.includes('datetime="2027-01-02"') && page.includes('Grok') && page.includes('/js/analytics.js'));
    assert.doesNotMatch(page,/Utkast|Draft|\]\(https/);
  });
}
