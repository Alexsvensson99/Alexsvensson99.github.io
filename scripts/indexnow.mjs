// Dry run by default. After approval/deploy only, --submit verifies the live sitemap and key.
import {execFileSync} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
export const host='www.svensson.design';
const origin='https://'+host;
const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8'});
export function sitemapUrls(xml){
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([,s])=>s).filter(url=>{
    const u=new URL(url);return u.origin===origin&&u.href===origin+u.pathname&&u.pathname.endsWith('/')&&!u.pathname.includes('/demo/')&&!u.pathname.includes('/assets/')&&!u.pathname.startsWith('/PkgLift/');
  });
}
export function changedUrls(beforeXml,afterXml,files){
  const before=new Set(sitemapUrls(beforeXml)),after=new Set(sitemapUrls(afterXml));
  const changed=new Set(files.filter(f=>f==='index.html'||f.endsWith('/index.html')).map(f=>origin+'/'+f.replace(/index\.html$/,'')));
  return [...new Set([...before,...after])].filter(url=>before.has(url)!==after.has(url)||changed.has(url)).sort();
}
export function payload(urls,key){
  if(!/^[A-Za-z0-9-]{8,128}$/.test(key))throw new Error('Provide a valid INDEXNOW_KEY for this site.');
  if(!urls.length||urls.length>10000||new Set(urls).size!==urls.length||urls.some(url=>{const u=new URL(url);return u.origin!==origin||u.href!==origin+u.pathname||!u.pathname.endsWith('/')||u.pathname.startsWith('/PkgLift/')||u.pathname.includes('/demo/')||u.pathname.includes('/assets/');}))throw new Error('Unsafe or empty URL list');
  return {host,key,keyLocation:origin+'/'+key+'.txt',urlList:urls};
}
async function main(){
  const args=process.argv.slice(2),submit=args.includes('--submit'),revs=args.filter(x=>x!=='--submit');
  if(revs.length!==2||revs.some(x=>x.startsWith('-')))throw new Error('Usage: node scripts/indexnow.mjs <previous-live-commit> <new-commit> [--submit]');
  const [base,head]=revs.map(x=>git('rev-parse','--verify',x+'^{commit}').trim());
  const before=git('show',base+':sitemap.xml'),after=git('show',head+':sitemap.xml');
  const urls=changedUrls(before,after,git('diff','--name-only','--no-renames',base,head,'--').trim().split('\n'));
  console.log(JSON.stringify({mode:submit?'submit':'dry-run',base,head,urlList:urls},null,2));
  if(!submit||!urls.length)return;
  const data=payload(urls,process.env.INDEXNOW_KEY||'');
  const keyResponse=await fetch(data.keyLocation,{redirect:'error',signal:AbortSignal.timeout(15000)});
  if(!keyResponse.ok||(await keyResponse.text()).trim()!==data.key)throw new Error('Live ownership key not verified. Nothing submitted.');
  const sitemapResponse=await fetch(origin+'/sitemap.xml',{redirect:'error',signal:AbortSignal.timeout(15000)});
  if(!sitemapResponse.ok||await sitemapResponse.text()!==after)throw new Error('Live sitemap does not match the reviewed release. Nothing submitted.');
  // Verify exact changed HTML bytes for additions/updates; removed routes must be absent.
  const newUrls=new Set(sitemapUrls(after));
  for(const url of urls){
    const response=await fetch(url,{redirect:'manual',signal:AbortSignal.timeout(15000)});
    if(newUrls.has(url)){
      const file=new URL(url).pathname.slice(1)+'index.html';
      if(!response.ok||await response.text()!==git('show',head+':'+file))throw new Error('Live page does not match reviewed release: '+url);
    }else if(![404,410,301,302,307,308].includes(response.status))throw new Error('Removed route still responds with content: '+url);
  }
  const response=await fetch('https://api.indexnow.org/indexnow',{method:'POST',headers:{'Content-Type':'application/json; charset=utf-8'},body:JSON.stringify(data),signal:AbortSignal.timeout(20000),redirect:'error'});
  if(![200,202].includes(response.status))throw new Error('IndexNow returned HTTP '+response.status+'. Inspect the failure before retrying.');
  console.log('IndexNow accepted '+urls.length+' URLs (HTTP '+response.status+'); not a guarantee of indexing.');
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)main().catch(error=>{console.error(error.message);process.exitCode=1;});
