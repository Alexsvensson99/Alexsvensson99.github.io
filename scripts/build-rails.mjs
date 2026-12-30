import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {navigation, navigationStyle} from './navigation.mjs';
import {railsLanding as p} from './rails-data.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const origin='https://www.svensson.design';
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const canonical=origin+p.route;
const title=p.title+' | Svensson.design';
const image=origin+p.image;
if(!fs.existsSync(path.join(root,p.image))||!fs.existsSync(path.join(root,p.gameUrl,'index.html'))) {
  throw new Error('Rails landing page requires the verified gameplay image and original game');
}
const author={'@type':'Person','@id':origin+'/#alexander',name:'Alexander Svensson',url:origin+'/'};
const structured={
  '@context':'https://schema.org',
  '@graph':[
    {'@type':'WebPage','@id':canonical+'#page',name:p.title,description:p.description,url:canonical,inLanguage:p.language,primaryImageOfPage:image,author,mainEntity:{'@id':canonical+'#game'}},
    {'@type':'VideoGame','@id':canonical+'#game',name:'Rails in Your Wake',description:p.description,url:canonical,image,author,genre:'Puzzle',gamePlatform:'Web browser',inLanguage:'en',sameAs:[p.galleryUrl]},
    {'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Svensson.design',item:origin+'/'},{'@type':'ListItem',position:2,name:'Rails in Your Wake',item:canonical}]}
  ]
};
const html=`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark"><meta name="theme-color" media="(prefers-color-scheme: dark)" content="#0c1523"><meta name="theme-color" content="#10233f"><meta name="referrer" content="strict-origin-when-cross-origin">
<title>${esc(title)}</title><meta name="description" content="${esc(p.description)}"><meta name="author" content="Alexander Svensson"><meta name="robots" content="index, follow"><link rel="canonical" href="${canonical}">
<meta property="og:type" content="website"><meta property="og:locale" content="en_US"><meta property="og:site_name" content="Svensson.design"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(p.description)}"><meta property="og:url" content="${canonical}"><meta property="og:image" content="${image}"><meta property="og:image:width" content="${p.imageWidth}"><meta property="og:image:height" content="${p.imageHeight}"><meta property="og:image:alt" content="${esc(p.imageAlt)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(p.description)}"><meta name="twitter:image" content="${image}"><meta name="twitter:image:alt" content="${esc(p.imageAlt)}">
<link rel="icon" href="/img/favicon.ico"><link rel="stylesheet" href="/css/style.css">${navigationStyle}<link rel="stylesheet" href="/css/tools.css"><link rel="stylesheet" href="/css/guides.css">
<script type="application/ld+json">${JSON.stringify(structured).replace(/</g,'\\u003c')}</script><script src="/js/analytics.js" defer></script></head>
<body class="tools-page guides-page rails-landing"><a class="skip-link" href="#main">Skip to content</a>${navigation(p.route,p.language)}
<main id="main">
<nav class="shell breadcrumbs" aria-label="Breadcrumbs"><a href="/">Svensson.design</a><span aria-hidden="true">/</span><span>Rails in Your Wake</span></nav>
<section class="shell product-hero" aria-labelledby="rails-title">
  <div><p class="eyebrow">Original interactive 3D puzzle · Astra Games</p><h1 id="rails-title">Rails in Your Wake</h1>
    <p class="product-benefit">The ferry leaves the rails. You build the crossing.</p>
    <p class="tools-lead">Lift a ferry’s wake into a curved railway bridge in a fictional Swedish archipelago. Shape a crossing that lets a red train travel above the water and the same ferry return safely underneath.</p>
    <div class="tool-actions"><a class="button button-primary" href="${p.gameUrl}" data-analytics-placement="hero">Play the browser game →</a><a class="button button-quiet" href="${p.galleryUrl}" data-analytics-placement="hero">Official Astra Games entry ↗</a></div>
    <p class="purchase-note">English-language playable demo. No account is required. The game is separate from this presentation page.</p>
  </div>
  <figure class="rails-landing-image"><img class="product-cover" src="${p.image}" alt="${esc(p.imageAlt)}" width="${p.imageWidth}" height="${p.imageHeight}" fetchpriority="high" decoding="async"><figcaption class="subtle">Actual gameplay captured from the submitted 1.0.6 build.</figcaption></figure>
</section>
<section class="shell product-detail" aria-labelledby="how-to-play"><div class="detail-copy">
<section><h2 id="how-to-play">How the puzzle works</h2>
  <ol class="step-list"><li><span aria-hidden="true">01</span><p>Raise the ferry’s wake to shape a bridge.</p></li><li><span aria-hidden="true">02</span><p>Check clearance and adjust the bridge so the train and ferry can pass.</p></li><li><span aria-hidden="true">03</span><p>Release to cross, inspect the result from different viewpoints and try another cove.</p></li></ol></section>
<section><h2>Three coves, one living harbour</h2><p>The crossings take place in an imagined Swedish coastal landscape, with rocky islands, timber buildings, water reflections and changing light. Each crossing is a different puzzle. The challenge is to make the bridge work for both the railway and the waterway, rather than simply making the highest arc.</p></section>
<section><h2>How it was made</h2><p>Created by Alexander Svensson with OpenAI Codex and Astra 6.3. The locations, railway, ferry and buildings are fictional. The game uses original geometry and non-musical sound effects, with Three.js as its rendering library.</p>
  <ul><li><a href="${p.gameUrl}credits.html">Credits, dependency notice and rights</a></li><li><a href="${p.gameUrl}prompt-history.html">Condensed and sanitized design and engineering history</a></li></ul>
  <p>The standalone game does not load external assets, require an account or include analytics or telemetry.</p></section>
</div><aside class="purchase-panel"><h2>Explore the game</h2><p>Try the original playable submission in your browser or view its official competition listing. The same submitted build remains at its existing address.</p><a class="button button-primary" href="${p.gameUrl}" data-analytics-placement="details">Play Rails in Your Wake →</a><a class="button button-quiet" href="${p.galleryUrl}" data-analytics-placement="details">View the competition entry ↗</a><p><a href="/#rails-in-your-wake">Back to the featured project</a></p></aside></section>
</main><footer class="tools-footer"><div class="shell"><p>Created by Alexander Svensson</p><a href="/">Svensson.design</a><a href="/tools/">Tools and 4K videos</a><button type="button" class="footer-button" data-consent-settings>Cookie settings</button></div></footer></body></html>
`;
const dest=path.join(root,p.route,'index.html');
fs.mkdirSync(path.dirname(dest),{recursive:true});
fs.writeFileSync(dest,html);
console.log('Generated Rails in Your Wake landing page.');
