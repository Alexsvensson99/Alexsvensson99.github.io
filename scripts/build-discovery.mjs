import {navigation,navigationStyle} from './navigation.mjs';
import {discoveryGuides} from './discovery-data.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const origin='https://www.svensson.design';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const author={'@type':'Person','@id':origin+'/#alexander',name:'Alexander Svensson',url:origin+'/'};
for(const g of discoveryGuides){
  const sv=g.lang==='sv', hub=sv?'/guider/':'/guides/', label=sv?'Guider':'Guides', title=g.title+' | Svensson.design';
  const pair=discoveryGuides.find(p=>p.route===g.pair);
  if(g.pair && (!pair||pair.pair!==g.route||pair.lang===g.lang))throw new Error('Invalid reciprocal guide translation');
  if(!g.route.startsWith(hub)||new Set(g.sections.map(s=>s[0])).size!==g.sections.length)throw new Error('Invalid guide route/sections');
  const alternates=pair?[g,pair].map(p=>`<link rel="alternate" hreflang="${p.lang}" href="${origin+p.route}">`).join(''):'';
  const schema={'@context':'https://schema.org','@graph':[
    {'@type':'Article','@id':origin+g.route+'#article',headline:g.title,description:g.description,url:origin+g.route,mainEntityOfPage:origin+g.route,inLanguage:g.lang,image:[origin+g.image],author,publisher:author,about:{'@type':'SoftwareApplication',name:g.product,url:origin+g.productUrl},citation:g.sources.map(([,url])=>url)},
    {'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:label,item:origin+hub},{'@type':'ListItem',position:2,name:g.title,item:origin+g.route}]}]};
  const html=`<!doctype html>
<html lang="${g.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light dark"><meta name="theme-color" media="(prefers-color-scheme: dark)" content="#0c1523"><meta name="theme-color" content="#10233f"><meta name="referrer" content="strict-origin-when-cross-origin">
<title>${esc(title)}</title><meta name="description" content="${esc(g.description)}"><meta name="author" content="Alexander Svensson"><meta name="robots" content="index, follow"><link rel="canonical" href="${origin+g.route}">${alternates}
<meta property="og:type" content="article"><meta property="og:locale" content="${sv?'sv_SE':'en_US'}"><meta property="og:site_name" content="Svensson.design"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(g.description)}"><meta property="og:url" content="${origin+g.route}"><meta property="og:image" content="${origin+g.image}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(g.description)}"><meta name="twitter:image" content="${origin+g.image}">
<link rel="icon" href="/img/favicon.ico"><link rel="stylesheet" href="/css/style.css">${navigationStyle}<link rel="stylesheet" href="/css/tools.css"><link rel="stylesheet" href="/css/guides.css"><script type="application/ld+json">${JSON.stringify(schema).replace(/</g,'\\u003c')}</script><script src="/js/analytics.js" defer></script></head>
<body class="tools-page guides-page"><a class="skip-link" href="#main">${sv?'Hoppa till innehållet':'Skip to content'}</a>${navigation(g.route,g.lang)}
<main id="main"><nav class="shell breadcrumbs" aria-label="${sv?'Brödsmulor':'Breadcrumbs'}"><a href="${hub}">${label}</a><span aria-hidden="true">/</span><span>${esc(g.product)}</span></nav>
<article class="shell guide-article"><header class="guide-heading"><p class="eyebrow">${sv?'Praktisk guide':'Practical guide'} · ${esc(g.product)}</p><h1>${esc(g.title)}</h1><p class="tools-lead">${esc(g.description)}</p><p class="guide-byline">${sv?'Av':'By'} <a href="/#about-tools">Alexander Svensson</a> · ${sv?'Utvecklar verktyget som beskrivs':'Developer of the featured tool'}</p>${pair?`<p><a href="${pair.route}" lang="${pair.lang}" hreflang="${pair.lang}">${sv?'Read in English':'Läs på svenska'}</a></p>`:''}</header>
<div class="guide-layout"><aside class="guide-toc"><nav aria-label="${sv?'På sidan':'On this page'}"><h2>${sv?'På sidan':'On this page'}</h2><ol>${g.sections.map(([id,text])=>`<li><a href="#${id}">${esc(text)}</a></li>`).join('')}</ol></nav></aside><div class="guide-body">${g.sections.map(([id,text,content])=>`<section id="${id}"><h2>${esc(text)}</h2>${content}</section>`).join('')}
<aside class="guide-product"><h2>${sv?'Läs mer om':'Learn more about'} ${esc(g.product)}</h2><p>${sv?'Se produktens funktioner, begränsningar och aktuella tillgänglighet.':'Check the product details, limitations and current availability.'}</p><a class="button button-primary" href="${g.productUrl}">${esc(g.product)} →</a></aside>
<section class="guide-sources"><h2>${sv?'Källor och vidare läsning':'References and further reading'}</h2><ul>${g.sources.map(([label,url])=>`<li><a href="${esc(url)}">${esc(label)}</a></li>`).join('')}</ul></section></div></div></article></main>
<footer class="tools-footer"><div class="shell"><p>${sv?'Praktiska guider av Alexander Svensson':'Practical guides by Alexander Svensson'}</p><a href="${hub}">${label}</a><a href="/apps/">${sv?'Appar':'Apps'}</a><a href="${sv?'/verktyg/':'/tools/'}">${sv?'Verktyg':'Tools'}</a><a href="/">Svensson.design</a><button type="button" class="footer-button" data-consent-settings>${sv?'Cookieinställningar':'Cookie settings'}</button></div></footer></body></html>\n`;
  const file=path.join(root,g.route,'index.html');fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,html);
}
console.log(`Generated ${discoveryGuides.length} problem-focused guides.`);
