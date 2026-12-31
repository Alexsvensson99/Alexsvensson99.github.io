import fs from 'node:fs';
import {navigation, navigationStyle} from './navigation.mjs';

const origin = 'https://www.svensson.design';
for (const lang of ['sv', 'en']) {
  const sv = lang === 'sv';
  const route = sv ? '/blogg/' : '/blog/';
  const name = sv ? 'Blogg' : 'Blog';
  const title = name + ' | Alexander Svensson';
  const lead = sv
    ? 'Här skriver jag om att bygga appar, använda AI och driva en digital verksamhet.'
    : 'I write about building apps, working with AI and running a digital business.';
  const dir = new URL('..' + route, import.meta.url);
  fs.mkdirSync(dir, {recursive:true});
  fs.writeFileSync(new URL('index.html', dir), `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <title>${title}</title>
  <meta name="description" content="${lead}">
  <meta name="author" content="Alexander Svensson">
  <link rel="canonical" href="${origin}${route}">
  <link rel="alternate" hreflang="sv" href="${origin}/blogg/">
  <link rel="alternate" hreflang="en" href="${origin}/blog/">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${lead}">
  <meta property="og:url" content="${origin}${route}">
  <meta property="og:image" content="${origin}/img/og-image.jpg">
  <link rel="icon" href="/img/favicon.ico">
  <link rel="stylesheet" href="/css/style.css">
  ${navigationStyle}
  <link rel="stylesheet" href="/css/blog.css">
  <script src="/js/analytics.js" defer></script>
</head>
<body>
<a class="skip-link" href="#main">${sv ? 'Hoppa till innehållet' : 'Skip to content'}</a>
${navigation(route,lang)}
<main id="main" class="shell journal">
  <div class="journal-top">
    <p class="eyebrow">Svensson.design / ${name}</p>
    <a lang="${sv?'en':'sv'}" hreflang="${sv?'en':'sv'}" href="${sv?'/blog/':'/blogg/'}">${sv?'English':'Svenska'}</a>
  </div>
  <h1>${sv?'Från idé till verklighet.':'From idea to reality.'}</h1>
  <p class="journal-lead">${lead}</p>
  <section class="journal-panel">
    <div>
      <h2>${sv?'Inga inlägg ännu.':'No posts yet.'}</h2>
      <p>${sv?'Medan du väntar kan du läsa mina guider eller se vad jag bygger.':'In the meantime, explore my guides or see what I’m building.'}</p>
      <a href="${sv?'/guider/':'/guides/'}">${sv?'Läs guiderna':'Explore guides'}</a>
      <a href="${sv?'/verktyg/':'/tools/'}">${sv?'Se verktyg':'Browse tools'}</a>
    </div>
    <img src="/img/blog-coast.svg" width="520" height="320" alt="">
  </section>
</main>
<footer class="site-footer"><div class="shell footer-inner">Alexander Svensson · Svensson.design
  <button type="button" class="footer-button" data-consent-settings>${sv?'Cookieinställningar':'Cookie settings'}</button>
</div></footer>
</body></html>
`);
}
