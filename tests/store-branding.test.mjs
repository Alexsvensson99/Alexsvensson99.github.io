import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const products=JSON.parse(read('data/tools.json'));
const guides=['data/guides-handoffquay.json','data/guides-shotlattice.json'].flatMap(file=>JSON.parse(read(file)));
const oldSeller='Vox'+'lessa';

test('store seller text is consistently Svensson.design on product pages and discovery routes',()=>{
  const sellers=[
    ['index.html','Verktyg och 4K-filmer · Svensson.design'],
    ['index.html','under namnet Svensson.design på Gumroad'],
    ['tools/index.html','digital products · Svensson.design'],
    ['verktyg/index.html','digitala produkter · Svensson.design'],
    ['tools/stillwater-atlas/sample/index.html','Sold as Svensson.design on Gumroad'],
    ['verktyg/stillwater-atlas/sample/index.html','Säljs som Svensson.design på Gumroad'],
    ['prova/shotlattice/index.html','Sold as Svensson.design on Gumroad'],
    ['guides/index.html','Tools sold as Svensson.design on Gumroad'],
    ['README.md','Köp sker hos Svensson.design på Gumroad']
  ];
  for(const [file,expected] of sellers){
    const text=read(file);
    assert.ok(text.includes(expected),file+' missing '+expected);
    assert.ok(!text.includes(oldSeller),file+' obsolete store seller label');
  }
  for(const p of products){
    const en=read('tools/'+p.slug+'/index.html');
    const sv=read('verktyg/'+p.slug+'/index.html');
    assert.ok(en.includes('under the store name Svensson.design'),p.slug);
    assert.ok(en.includes('Sold as Svensson.design on Gumroad'),p.slug);
    assert.ok(sv.includes('under butiksnamnet Svensson.design'),p.slug);
    assert.ok(sv.includes('Säljs som Svensson.design på Gumroad'),p.slug);
    assert.ok(!en.includes(oldSeller)&&!sv.includes(oldSeller),p.slug);
  }
  for(const g of guides){
    const html=read('guides/'+g.slug+'/index.html');
    assert.ok(html.includes('Tools sold as Svensson.design on Gumroad'),g.slug);
    assert.ok(html.includes('through my Svensson.design Gumroad store'),g.slug);
    assert.ok(!html.includes(oldSeller),g.slug);
  }
});
