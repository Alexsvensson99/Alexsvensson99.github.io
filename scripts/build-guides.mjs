import {discoveryGuides} from './discovery-data.mjs';
import {navigation, navigationStyle} from './navigation.mjs';
import {loadTools} from './tool-data.mjs';
import {loadGuides} from './guide-data.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const origin = 'https://www.svensson.design';
const published = '2026-09-07';
const guides = loadGuides(root);
const products = loadTools(root);
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const absolute = url => new URL(url, origin).href;
const route = guide => `/guides/${guide.slug}/`;
const write = (url, html) => { const file = path.join(root, url, 'index.html'); fs.mkdirSync(path.dirname(file), {recursive:true}); fs.writeFileSync(file, html); };

for (const g of guides) {
  if (!/^[a-z0-9-]+$/.test(g.slug) || !products.some(p => p.slug === g.product)) throw new Error(`Invalid guide: ${g.slug}`);
  const ids = g.sections.map(s => s.id);
  if (new Set(ids).size !== ids.length || ids.some(id => !/^[a-z0-9-]+$/.test(id))) throw new Error(`Invalid section IDs: ${g.slug}`);
  for (const s of g.sections) {
    if (/<(?:script|iframe|form|style|h1|h2)\b|\bon\w+\s*=|javascript:/i.test(s.html)) throw new Error(`Unsupported guide markup: ${g.slug}`);
  }
}

function head(title, description, url, image, schema, article = false) {
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#0c1523">
<meta name="theme-color" content="#10233f"><meta name="referrer" content="strict-origin-when-cross-origin">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}">
<meta name="author" content="Alexander Svensson"><meta name="robots" content="index, follow">
<link rel="canonical" href="${origin}${url}">
<meta property="og:type" content="${article ? 'article' : 'website'}"><meta property="og:locale" content="en_US"><meta property="og:site_name" content="Svensson.design">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${origin}${url}"><meta property="og:image" content="${origin}${image}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(description)}"><meta name="twitter:image" content="${origin}${image}">
<link rel="icon" href="/img/favicon.ico"><link rel="stylesheet" href="/css/style.css">${navigationStyle}<link rel="stylesheet" href="/css/tools.css"><link rel="stylesheet" href="/css/guides.css">
<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>
<script src="/js/analytics.js" defer></script>
</head><body class="tools-page guides-page"><a class="skip-link" href="#main">Skip to content</a>
${navigation(url,'en')}`;
}

const foot = `<footer class="tools-footer"><div class="shell"><p>Practical guides by Alexander Svensson · Tools sold as Svensson.design on Gumroad</p><a href="/guides/">All guides</a><a href="/tools/">Tools</a><a href="/guider/" lang="sv">Svenska guider</a><a href="/#about-tools">About Alexander</a><a href="/">Svensson.design</a><button class="footer-button" type="button" data-consent-settings>Cookie settings</button></div></footer></body></html>\n`;
const card = g => `<article class="guide-card"><p class="eyebrow">${esc(products.find(p => p.slug === g.product).name)} workflow</p><h3><a href="${route(g)}">${esc(g.title)}</a></h3><p>${esc(g.summary)}</p><a class="text-link" href="${route(g)}">Read the guide<span class="visually-hidden">: ${esc(g.title)}</span> →</a></article>`;

const discoveryCards=discoveryGuides.filter(g=>g.lang==='en').map(g=>`<article class="guide-card"><p class="eyebrow">${esc(g.product)} workflow</p><h3><a href="${g.route}">${esc(g.title)}</a></h3><p>${esc(g.description)}</p><a class="text-link" href="${g.route}">Read the guide →</a></article>`).join('');
const hubTitle = 'Practical guides for apps, design and website handovers';
const hubDescription = 'Practical walkthroughs for app screenshots, website handovers, egg timers and accessible color palettes, including free resources.';
const hubSchema = {'@context':'https://schema.org','@type':'CollectionPage',name:hubTitle,description:hubDescription,url:origin+'/guides/',inLanguage:'en',mainEntity:{'@type':'ItemList',itemListElement:[...guides.map(g=>({title:g.title,url:route(g)})),...discoveryGuides.filter(g=>g.lang==='en').map(g=>({title:g.title,url:g.route}))].map((g,i)=>({'@type':'ListItem',position:i+1,name:g.title,url:origin+g.url}))}};
write('/guides/', head(hubTitle,hubDescription,'/guides/','/tools/assets/shotlattice-cover.png',hubSchema)+`
<main id="main"><section class="shell guides-intro"><p class="eyebrow">Workflows &amp; free resources</p><h1>Make the next handoff easier.</h1><p class="tools-lead">From App Store screenshot sets to a client’s first website update. Work through a concrete example, take a template, and adapt it to your own project.</p><p class="subtle">Written by <a href="/#about-tools">Alexander Svensson</a>, creator of the tools used in these guides.</p></section>
${products.filter(p=>guides.some(g=>g.product===p.slug)).map(p=>`<section class="shell guide-catalog" aria-labelledby="${p.slug}-guides">${p.slug==='handoffquay'?'<span id="relayfolio-guides"></span>':''}<h2 id="${p.slug}-guides">${esc(p.slug==='shotlattice'?'Prepare your app’s screenshot set':p.slug==='handoffquay'?'Give your client a usable handover':p.en.headline)}</h2><div class="guide-grid">${guides.filter(g=>g.product===p.slug).map(card).join('')}</div></section>`).join('')}
<section class="shell guide-catalog"><h2>Choose and use an app</h2><div class="guide-grid">${discoveryCards}</div></section><section class="shell guide-open-source"><p class="eyebrow">For native Xcode projects</p><h2>Moving from CocoaPods to Swift Package Manager?</h2><p>PkgLift’s documentation covers migration planning, compatibility and verification for supported native Xcode projects.</p><p><a class="text-link" href="/PkgLift/cocoapods-to-swiftpm/">Read the CocoaPods to SwiftPM guide →</a></p><p><a href="/PkgLift/case-study/">Explore the documented case study</a> · <a href="/PkgLift/troubleshooting/">Troubleshoot a migration</a></p></section>
</main>`+foot);

function handoverResources(p) {
  return `
<section class="guide-downloads" aria-labelledby="quick-resources">
  <h2 id="quick-resources">Get the free checklist and example</h2>
  <div class="tool-actions">
    <a class="button button-primary" href="/guides/assets/website-handover-checklist.md" download>Download free checklist (Markdown) ↓</a>
    <a class="button button-secondary" href="/guides/assets/website-handover-checklist.docx" download>Download free checklist (Word) ↓</a>
    <a class="button button-secondary" href="/guides/website-handover-example/">Read the filled example →</a>
  </div>
  <p>Use the checklist on its own, or build a client ZIP offline with <a href="/tools/handoffquay/" data-analytics-placement="guide_demo">HandoffQuay for Mac</a>. One-time purchase: $${p.price} ${esc(p.currency)}.</p>
  <h3>Three entries from the fictional Harbor Loop Garden handover</h3>
  <ul><li><strong>Ownership:</strong> Garden committee approves major content and manages supplier relationships.</li><li><strong>Access:</strong> Operations contact receives supplier notices and requests access through the supplier’s support route.</li><li><strong>Open task:</strong> Volunteer coordinator provides the final autumn workshop date and ticket wording by 25 September 2026.</li></ul>
  <p><a href="/guides/website-handover-example/">Read the full fictional handover example</a>.</p>
  <div class="handover-demo" id="handoffquay-demo">
    <video id="relayfolio-demo" controls playsinline preload="none" width="960" height="720" poster="/guides/assets/handoffquay-handover.webp"
      aria-label="HandoffQuay demo, from a blank checklist to a client ZIP" aria-describedby="demo-format">
      <source src="/guides/assets/handoffquay-handover.mp4" type="video/mp4">
      <track kind="captions" src="/guides/assets/handoffquay-handover.vtt" srclang="en" label="English">
      <a href="/guides/assets/handoffquay-handover.mp4">Download the HandoffQuay demo (MP4)</a>
    </video>
    <div>
      <p class="eyebrow" id="demo-format">Silent demo · 54 seconds</p>
      <h3>What does the client get?</h3>
      <p>For Harbor Loop Garden, a fictional site, I exported one ZIP with four files.</p>
      <ul>
        <li><code>START-HANDBOOK.html</code> — offline handbook</li>
        <li><code>handoff.md</code> — editable copy</li>
        <li><code>checklist.csv</code> — tasks and owners</li>
        <li><code>CONTENTS.md</code> — file list</li>
      </ul>
      <p>The client can see which task is still open. My internal comment and team reminder stayed in the private project file.</p>
    </div>
    <details>
      <summary>Read the demo step by step</summary>
      <ol>
        <li>Open <code>START.html</code> in HandoffQuay and choose <strong>New project</strong>. The launch checklist is empty. Enter Harbor Loop Garden, its website address and the handover date in Project overview.</li>
        <li>Add “Confirm the form recipient” and assign it to the garden committee. In this example the shared inbox received the test message, so I manually chose <strong>Confirmed</strong> and added the result as a client comment. HandoffQuay does not test the site.</li>
        <li>Put the studio review in the internal comment. Add “Approve the autumn photos” for the photo editor and leave it <strong>Unchecked</strong>.</li>
        <li>Add the team reminder under Internal notes. Use <strong>Save project</strong> to keep the private JSON on your device.</li>
        <li>In <strong>Client preview</strong>, check that only Project overview and Launch checklist are selected. Review Package files, then choose <strong>Export client ZIP</strong>.</li>
        <li>Extract <code>Harbor Loop Garden-client.zip</code> and open <code>START-HANDBOOK.html</code>. Check both tasks and review all four files before sharing. Keep the project JSON private.</li>
      </ol>
    </details>
  </div>
</section>`;
}

for (const g of guides) {
  const p = products.find(p=>p.slug===g.product);
  const url = route(g);
  const image = g.product === 'shotlattice' ? '/tools/assets/shotlattice-cover.png' : '/tools/assets/handoffquay-preview.webp';
  const wordCount = g.sections.map(s=>s.title+' '+s.html.replace(/<[^>]+>/g,' ')).join(' ').split(/\s+/).length;
  const schema = {'@context':'https://schema.org','@graph':[
    {'@type':'Article','@id':origin+url+'#article',headline:g.title,description:g.seoDescription ?? g.description,url:origin+url,mainEntityOfPage:origin+url,inLanguage:'en',datePublished:published,dateModified:g.modified || published,image:[origin+image],author:{'@type':'Person','@id':origin+'/#alexander',name:'Alexander Svensson',url:origin+'/#about-tools'},publisher:{'@type':'Person','@id':origin+'/#alexander',name:'Alexander Svensson',url:origin+'/'},wordCount},
    {'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Guides',item:origin+'/guides/'},{'@type':'ListItem',position:2,name:g.title,item:origin+url}]}
  ]};
  write(url,head(g.seoTitle ?? g.title+' | Svensson.design',g.seoDescription ?? g.description,url,image,schema,true)+`
<main id="main"><div class="shell breadcrumbs"><a href="/guides/">Guides</a><span aria-hidden="true">/</span><span>${esc(p.name)}</span></div>
<article class="shell guide-article"><header class="guide-heading"><p class="eyebrow">${esc(p.name)} workflow</p><h1>${esc(g.title)}</h1><p class="tools-lead">${esc(g.summary)}</p><p class="guide-byline">By <a href="/#about-tools">Alexander Svensson</a> · <time datetime="${published}">7 September 2026</time>${g.modified ? ` · Updated <time datetime="${esc(g.modified)}">${esc(g.modified)}</time>` : ''} · ${Math.ceil(wordCount/180)} min read</p></header>${g.slug==='website-handover-checklist' ? handoverResources(p) : ''}
<div class="guide-layout"><aside class="guide-toc"><nav aria-label="On this page"><h2>On this page</h2><ol>${g.sections.map(s=>`<li><a href="#${s.id}">${esc(s.title)}</a></li>`).join('')}<li><a href="#downloads">Free resources</a></li></ol></nav></aside>
<div class="guide-body">${g.sections.map(s=>`<section id="${s.id}"><h2>${esc(s.title)}</h2>${s.html}</section>`).join('')}
<section id="downloads" class="guide-downloads"><p class="eyebrow">Keep a working copy</p><h2>Free resources</h2><p>Download, adapt and use these examples in your own work. No signup is needed.</p><ul>${g.downloads.map(d=>`<li><a href="${esc(d.url)}" download>${esc(d.label)} ↓</a></li>`).join('')}</ul></section>
<aside class="guide-product"><p class="eyebrow">Continue with ${esc(p.name)}</p><h2>${esc(p.en.headline)}</h2><p>${esc(p.en.intro)}</p><p>One-time purchase: $${p.price} USD. Review the supported workflow, compatibility and purchase terms on the product page.</p><div class="tool-actions"><a class="button button-primary" href="/tools/${p.slug}/">Explore ${esc(p.name)} →</a>${p.slug==='shotlattice'?'<a class="button button-secondary" href="/prova/shotlattice/">Try the limited demo</a>':''}</div><p class="subtle">I built ${esc(p.name)} and sell it through my Svensson.design Gumroad store.</p></aside>
${g.sources.length?`<section class="guide-sources" aria-labelledby="sources-title"><h2 id="sources-title">References</h2><ul>${g.sources.map(s=>`<li><a href="${esc(absolute(s.url))}">${esc(s.title)}</a></li>`).join('')}</ul></section>`:''}
</div></div></article>
<section class="shell guide-catalog"><h2>Keep going</h2><div class="guide-grid">${guides.filter(s=>s.product===g.product&&s.slug!==g.slug).map(card).join('')}</div></section></main>`+foot);
}
console.log(`Generated ${guides.length} guides and the guide library.`);
