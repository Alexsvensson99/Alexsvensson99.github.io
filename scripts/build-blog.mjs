import fs from 'node:fs';
import {navigation, navigationStyle} from './navigation.mjs';

const origin = 'https://www.svensson.design';
const body = JSON.parse(fs.readFileSync(new URL('../data/blog-ai.json', import.meta.url),'utf8'));
const dots = JSON.parse(fs.readFileSync(new URL('../data/blog-dots.json', import.meta.url),'utf8'));
const aiCover = '/img/borja-med-problemet.jpg';
const aiPaths = {sv:'/blogg/borja-med-problemet-inte-med-ai/', en:'/blog/start-with-the-problem-not-with-ai/'};
const escape = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const apps = JSON.parse(fs.readFileSync(new URL('../data/blog-apps.json',import.meta.url),'utf8'));
for (const lang of ['sv', 'en']) {
  const sv = lang === 'sv';
  const hub = sv ? '/blogg/' : '/blog/';
  const name = sv ? 'Blogg' : 'Blog';
  const aiHeadline = sv ? 'Börja med problemet, inte med AI' : 'Start with the problem, not with AI';
  const date = '<time datetime="2026-12-31">' + (sv ? '31 december 2026' : '31 December 2026') + '</time>';
  const aiExcerpt = sv ? 'När hjälper AI mig att skriva kod och sortera mejl, och när gör jag hellre jobbet själv?' : 'When does AI help me write code and sort email, and when would I rather do the work myself?';
  const alt = sv ? 'En hammare framför en tavla med skärgårdsmotiv. På väggen sitter redan en krok.' : 'A hammer in front of a framed coastal landscape. There is already a hook on the wall.';
  const aiImage = `<img src="${aiCover}" width="1672" height="941" alt="${alt}" fetchpriority="high">`;
  const aiText = body[lang].map(t=>'<p>'+escape(t).replace(/^\*(.+)\*$/, '<em>$1</em>')+'</p>').join('\n');
  const entries = Object.entries(apps).map(([slug, versions]) => {
    const {title, excerpt, blocks} = versions[lang];
    const cover = blocks.find(b=>b.startsWith('<figure>')).match(/src="([^"]+)"/)[1];
    return {headline:title, excerpt, cover, image:'', paragraphs:blocks.join('\n'),
      posts:{sv:`/blogg/${slug}/`,en:`/blog/${slug}/`},
      thumbnail:`<img class="app-preview" src="${cover}" alt="" width="598" height="1300">`};
  });
  const ai = {headline:aiHeadline,excerpt:aiExcerpt,cover:aiCover,image:aiImage,paragraphs:aiText,posts:aiPaths,thumbnail:aiImage};
  entries.push(ai);
  const dotsCover = '/img/dots-inbox.svg';
  const illustration = `<img src="${dotsCover}" width="1200" height="675" alt="${sv?'Kalenderblad med siffran 64 och en hög kuvert.':'A calendar showing 64 and a stack of envelopes.'}">`;
  const post = dots[lang];
  entries.unshift({
    headline:post.title, excerpt:post.excerpt, cover:dotsCover, image:illustration, thumbnail:illustration,
    published:`<time datetime="2027-01-02">${sv?'2 januari 2027':'2 January 2027'}</time>`,
    posts:{sv:'/blogg/openai-i-sverige/',en:'/blog/openai-in-sweden/'},
    paragraphs:post.paras.map(t=>'<p>'+escape(t).replace(/\[([^\]]+)\]\((https:\/\/openai\.com\/index\/[a-z-]+\/)\)/g,'<a href="$2">$1</a>')+'</p>').join('\n')
  });
  const panels = entries.map(({headline,excerpt,posts,thumbnail,published}) => `
  <section class="journal-panel">
    <div>
      <p>${published ?? date}</p>
      <h2>${headline}</h2>
      <p>${excerpt}</p>
      <a href="${posts[lang]}" aria-label="${sv?'Läs':'Read'}: ${headline}">${sv?'Läs inlägget':'Read the post'}</a>
    </div>
    ${thumbnail}
  </section>`).join('');
  for (const entry of [null,...entries]) {
  const article = Boolean(entry);
  const {posts,headline,excerpt,cover,image,paragraphs} = entry ?? ai;
  const route = article ? posts[lang] : hub;
  const paths = article ? posts : {sv:'/blogg/',en:'/blog/'};
  const title = (article ? headline : name) + ' | Alexander Svensson';
  const lead = article ? excerpt : sv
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
  <link rel="alternate" hreflang="sv" href="${origin}${paths.sv}">
  <link rel="alternate" hreflang="en" href="${origin}${paths.en}">
  <meta property="og:type" content="${article?'article':'website'}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${lead}">
  <meta property="og:url" content="${origin}${route}">
  <meta property="og:image" content="${origin}${cover}">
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
    <p class="eyebrow">Svensson.design / <a href="${hub}">${name}</a></p>
    <a lang="${sv?'en':'sv'}" hreflang="${sv?'en':'sv'}" href="${sv?paths.en:paths.sv}">${sv?'English':'Svenska'}</a>
  </div>
  ${article ? `<article class="journal-post">
    <h1>${headline}</h1>
${sv?'':'<p class="translation">Translated from Swedish with the help of AI.</p>'}
    <p class="byline">Alexander Svensson · ${entry.published ?? date}</p>
${image ? "    " + image : ""}
    <div class="journal-copy">${paragraphs}</div>
    <a href="${hub}">${sv?'Tillbaka till bloggen':'Back to the blog'}</a>
  </article>` : `<h1>${sv?'Från idé till verklighet.':'From idea to reality.'}</h1>
  <p class="journal-lead">${lead}</p>
${panels}`}
</main>
<footer class="site-footer"><div class="shell footer-inner">Alexander Svensson · Svensson.design
  <button type="button" class="footer-button" data-consent-settings>${sv?'Cookieinställningar':'Cookie settings'}</button>
</div></footer>
</body></html>
`);
}
}
