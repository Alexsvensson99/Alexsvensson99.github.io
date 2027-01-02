import {navigation, navigationStyle} from './navigation.mjs';
import {buildToolTracking} from './build-tool-tracking.mjs';
import {categories, checkoutAliases, loadTools, previousSlugs} from './tool-data.mjs';
import {loadGuides} from './guide-data.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const products = loadTools(root);
const origin = 'https://www.svensson.design';
const guides = loadGuides(root);
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const route = (lang, slug = '') => `/${lang === 'sv' ? 'verktyg' : 'tools'}/${slug ? slug + '/' : ''}`;
const write = (url, html) => { const file = path.join(root, url, 'index.html'); fs.mkdirSync(path.dirname(file), {recursive:true}); fs.writeFileSync(file, html); };
const text = {
  "sv": {
    "all": "Alla verktyg",
    "about": "Om Alexander",
    "lang": "English",
    "other": "en",
    "buy": "Köp",
    "once": "Engångsköp",
    "tax": "Grundpris i USD. Gumroad visar slutpriset i kassan, inklusive eventuell valutaomräkning och skatt.",
    "demo": "Prova gratis demo (på engelska)",
    "learn": "Visa detaljer",
    "who": "Vem passar det för?",
    "benefits": "Det här hjälper verktyget dig med",
    "steps": "Så fungerar det",
    "included": "Det här ingår",
    "limits": "Bra att veta före köp",
    "faq": "Vanliga frågor",
    "related": "Fler verktyg i samma kategori",
    "purchase": "Köp och leverans",
    "purchaseBody": "Köpet och nedladdningen hanteras av Gumroad under butiksnamnet Svensson.design. Läs fullständig licens, supportinformation och villkor på produktsidan innan du köper.",
    "refund": "30 dagars pengarna tillbaka-garanti enligt villkoren på Gumroad.",
    "example": "Färdiga exporter från det medföljande fiktiva exemplet.",
    "demoText": "Prova ett exempel med en bild, ett språk och ett iPhone-format direkt i webbläsaren. Dina filer behandlas i din webbläsare. Fullversionen köps separat.",
    "sample": "Ladda ned exempel på färdiga exporter",
    "watch": "Se den korta genomgången",
    "overviewTitle": "Digitala verktyg, mallar och 4K-filmer | Svensson.design",
    "overviewDescription": "Hitta lokala verktyg, mallar, 3D-modeller och tysta 4K-filmer. Sök och filtrera efter behov, jämför filformat och se pris före köp på Gumroad.",
    "headline": "Verktyg och 4K-filmer",
    "intro": "Arbeta lokalt i webbläsaren eller ladda ner tysta filmer för privat visning. Engångsköp via Gumroad.",
    "eyebrow": "digitala produkter · Svensson.design",
    "footer": "Byggt av Alexander Svensson · Säljs som Svensson.design på Gumroad",
    "on": "på",
    "categories": "Kategorier",
    "demoName": "Prova ShotLattice gratis (på engelska)",
    "mac": "Testat på Mac i Chrome och Safari.",
    "language": "Verktyget och guiderna är på engelska.",
    "license": "Licens och projektfiler",
    "terms": "Köpet gäller den levererade versionen för en person eller en organisation. Du får använda färdiga arbeten av eget material kommersiellt, även för kunder. Behåll verktyget, exemplen och guiderna för internt bruk. Du får inte sälja dem vidare eller erbjuda verktyget som webbtjänst.",
    "files": "I ZIP-filen finns också ett redigerbart exempel, en snabbguide i PDF, en fullständig guide och licensvillkor. Spara projektet innan du stänger fliken. Projektfilen kan innehålla dina uppgifter i klartext. Håll den privat.",
    "chrome": "Kräver en aktuell version av Google Chrome på dator med JavaScript och lokala nedladdningar aktiverade. Testat på macOS. Övriga system, webbläsare och mobiler är inte verifierade.",
    "package": "Packa upp hela ZIP-filen och öppna START.html i webbläsaren. Verktyget fungerar offline."
  },
  "en": {
    "all": "All tools",
    "about": "About Alexander",
    "lang": "Svenska",
    "other": "sv",
    "buy": "Buy",
    "once": "One-time purchase",
    "tax": "Base price in USD. Gumroad shows the final price at checkout, including any currency conversion and tax.",
    "demo": "Try the free demo",
    "learn": "View details",
    "who": "Who is it for?",
    "benefits": "What you can do",
    "steps": "How it works",
    "included": "What is included",
    "limits": "Before you buy",
    "faq": "Frequently asked questions",
    "related": "More tools in this category",
    "purchase": "Purchase and delivery",
    "purchaseBody": "Gumroad handles checkout and downloads under the store name Svensson.design. Read the full license, support information and terms on the product page before purchasing.",
    "refund": "30-day money-back guarantee under the terms on Gumroad.",
    "example": "Actual exports from the included fictional example.",
    "demoText": "Try one example image, one language and one iPhone format in your browser. Your files are processed in your browser. The full version is sold separately.",
    "sample": "Download sample screenshot exports",
    "watch": "Watch the short walkthrough",
    "overviewTitle": "Offline tools and 4K video loops | Svensson.design",
    "overviewDescription": "Compare offline tools for print, planning and support, or choose silent 4K video loops for private viewing. Check formats and prices before buying on Gumroad.",
    "headline": "Tools and 4K videos",
    "intro": "Work offline in your browser or download silent films for private viewing. Buy once on Gumroad.",
    "eyebrow": "digital products · Svensson.design",
    "footer": "Built by Alexander Svensson · Sold as Svensson.design on Gumroad",
    "on": "on",
    "categories": "Categories",
    "demoName": "Try ShotLattice free",
    "mac": "Tested on Mac in Chrome and Safari.",
    "language": "The tool and guides are in English.",
    "license": "License and project files",
    "terms": "One purchase covers the delivered version for one person or one organization. You can use finished work made from your own material commercially, including for clients. Keep the tool, examples and guides for internal use. You may not resell them or host the tool as a service.",
    "files": "The ZIP also contains an editable example, a PDF quick start, the full guide and license terms. Save your project before closing the tab. Project files can contain your data in plain text. Keep them private.",
    "chrome": "Requires current desktop Google Chrome with JavaScript and local downloads enabled. Tested on macOS. Other systems, browsers and phones are unverified.",
    "package": "Extract the entire ZIP and open START.html in your browser. The tool works offline."
  }
};

const modelText = {
  sv: {
    all:'Alla produkter', benefits:'Byggdelar och material', steps:'Så kommer du igång',
    requirements:'Blender 4.3.2 eller kompatibel version för scenerna. Enskilda modeller kan importeras i program med stöd för GLB eller FBX.',
    package:'ZIP, cirka 420 MB. En köpare får använda och anpassa modellerna i egna privata och kommersiella slutprodukter utan ensamrätt. Dela eller sälj inte källfiler, modeller eller texturer separat, inte heller i ändrad form.'
  },
  en: {
    all:'All products', benefits:'Building blocks and materials', steps:'Getting started',
    requirements:'Use Blender 4.3.2 or a compatible version for the scenes. Individual models require a GLB or FBX importer.',
    package:'ZIP, about 420 MB. One purchaser may use and adapt the assets in their own personal and commercial end products under a non-exclusive licence. Do not share or resell source files, models or textures separately, even if modified.'
  }
};

const videoText = {
  sv: {
    all: 'Alla produkter', benefits: 'Filmerna i kollektionen', steps: 'Så spelar du upp filmerna',
    related: 'Fler 4K-filmer',
    playback: 'Manuell uppspelning i en kompatibel 4K-spelare. Ingen installerbar skärmsläckare, app för levande bakgrundsbilder eller Apple TV-app ingår.',
    package: 'Nedladdning för privat visning på egna enheter inom hushållet. Du får inte dela filerna utanför hushållet, sälja dem vidare, publicera, strömma eller visa dem offentligt. Kommersiell användning kräver en separat skriftlig licens.'
  },
  en: {
    all: 'All products', benefits: 'Films in the collection', steps: 'How to play the films',
    related: 'More 4K videos',
    playback: 'Manual playback in a compatible 4K player. No installable screensaver, live wallpaper app or Apple TV app is included.',
    package: 'Download for private household viewing on personal devices only. Do not share files outside your household, resell, publish, stream or display them publicly. Commercial use requires a separate written license.'
  }
};

function buyLink(p, lang, position='page') {
 const url=new URL(p.gumroadUrl);
 url.search=new URLSearchParams({utm_source:'svensson-design',utm_medium:'website',utm_campaign:p.kind==='video' && Object.hasOwn(checkoutAliases,p.slug)?'4k_launch_2026_12':'tools_launch_2026_09',utm_content:`${previousSlugs[p.slug] ?? p.slug}_${lang}_${position}`});
 return esc(url.href);
}
function head(lang, title, description, url, product, schema) {
 const image = product.cover, alt = esc(product[lang].alt);
 const alternate=url.replace(lang==='sv'?'/verktyg/':'/tools/',lang==='sv'?'/tools/':'/verktyg/');
 return `<!doctype html>\n<html lang="${lang}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#0c1523">
<meta name="theme-color" content="#10233f"><meta name="referrer" content="strict-origin-when-cross-origin">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}">
<meta name="robots" content="index, follow"><link rel="canonical" href="${origin}${url}">
<link rel="alternate" hreflang="${lang}" href="${origin}${url}"><link rel="alternate" hreflang="${text[lang].other}" href="${origin}${alternate}"><link rel="alternate" hreflang="x-default" href="${origin}${lang==='en'?url:alternate}">
<meta property="og:type" content="website"><meta property="og:locale" content="${lang==='sv'?'sv_SE':'en_US'}"><meta property="og:site_name" content="Svensson.design">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${origin}${url}"><meta property="og:image" content="${origin}${image}">
<meta property="og:image:alt" content="${alt}"><meta property="og:image:width" content="${product.coverWidth}"><meta property="og:image:height" content="${product.coverHeight}">
<meta name="twitter:image:alt" content="${alt}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(description)}"><meta name="twitter:image" content="${origin}${image}">
<link rel="icon" href="/img/favicon.ico"><link rel="stylesheet" href="/css/style.css">${navigationStyle}<link rel="stylesheet" href="/css/tools.css">
<script type="application/ld+json">${JSON.stringify(schema).replace(/</g,'\\u003c')}</script>
<script src="/js/analytics.js" defer></script>
</head><body class="tools-page"><a class="skip-link" href="#main">${lang==='sv'?'Hoppa till innehållet':'Skip to content'}</a>
${navigation(url,lang)}
<div class="shell language-row"><a class="language-link" href="${alternate}" lang="${text[lang].other}" hreflang="${text[lang].other}">${text[lang].lang}</a></div>`;
}
const foot = (lang, label) => `<footer class="tools-footer"><div class="shell"><p>${text[lang].footer}</p><a href="${route(lang)}">${label}</a><a href="/#about-tools">${text[lang].about}</a>${lang==='sv'?`<a href="/guides/" lang="en">Guides in English</a>`:''}<a href="/">Svensson.design</a><button class="footer-button" type="button" data-consent-settings>${lang==='sv'?'Cookieinställningar':'Cookie settings'}</button></div></footer></body></html>\n`;
function exportsExample(lang) {
 return `<figure class="shot-art"><div class="export-strip">${['headline','side','subtitle'].map(layout=>`<img src="/tools/assets/shotlattice-export-${layout}.png" alt="${lang==='sv'?'Exempel på exporterad skärmbild':'Exported screenshot example'}: ${layout}" width="1320" height="2868" loading="lazy" decoding="async">`).join('')}</div><figcaption>${text[lang].example}</figcaption></figure>`;
}

const groups = Object.entries(categories).map(([id, names]) => ({
  id, names, items: products.filter(product => product.category === id)
})).filter(group => group.items.length);

function card(p, lang, columns, {first = false, catalogCard = false} = {}) {
  // Keep the original ShotLattice fragment available to inbound links.
  const legacyAnchor = p.slug === 'shotlattice' && catalogCard ? ' id="featured-title"' : '';
  const size = columns === 4 ? '(min-width: 1240px) 280px, (min-width: 1001px) 24vw'
                             : '(min-width: 1240px) 382px, (min-width: 1001px) 32vw';
  return `<article class="tool-card">
  <img src="${p.thumbnail}" srcset="${p.thumbnail} 360w, ${p.thumbnailLarge} 720w"
    sizes="${size}, (min-width: 601px) 48vw, 100vw"
    alt="${esc(p.name)} – ${lang === 'sv' ? 'förhandsvisning' : 'preview'}" width="360" height="360"
    ${first ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">
  <div class="card-copy">
    <h3${legacyAnchor}><a href="${route(lang,p.slug)}">${esc(p.name)}</a></h3>
    <p>${esc(p[lang].short)}</p>
    <div class="card-bottom"><span>$${p.price} <small>${p.currency}</small></span><span class="card-more" aria-hidden="true">${text[lang].learn} →</span></div>
  </div>
</article>`;
}

function catalog(lang) {
  const t = text[lang], url = route(lang);
  const items = groups.flatMap(group => group.items);
  const schema = {
    '@context':'https://schema.org', '@type':'CollectionPage', name:t.overviewTitle,
    description:t.overviewDescription, url:origin+url, inLanguage:lang,
    mainEntity:{
      '@type':'ItemList', numberOfItems:items.length,
      itemListElement:items.map((p,i) => ({
        '@type':'ListItem', position:i+1, name:p.name, url:origin+route(lang,p.slug)
      }))
    }
  };
  const nav = groups.map(g => `<a href="#${g.id}">${g.names[lang]} <span>${g.items.length}</span></a>`).join('\n');
  const sections = groups.map((group, i) => {
    const cols = group.items.length <= 3 || group.items.length % 3 === 0 ? 3 : 4;
    return `<section class="shell tool-catalog" aria-labelledby="${group.id}">
  <div class="category-heading">
    <h2 id="${group.id}" tabindex="-1">${group.names[lang]}</h2>
${i ? `<a href="#catalog-title">${t.categories} ↑</a>` : ''}
  </div>
${group.id === 'mac' ? `<p class="category-note">${t.mac} <a href="/prova/shotlattice/">${t.demoName}&#160;→</a></p>` : ''}
  <div class="tools-grid cols-${cols}">
    ${group.items.map(p => card(p, lang, cols, {first:p === items[0], catalogCard:true})).join('\n')}
  </div>
</section>`;
  }).join('\n');
  write(url, head(lang, t.overviewTitle, t.overviewDescription, url, items[0], schema) + `
<main id="main">
  <section class="shell tools-intro" aria-labelledby="catalog-title">
    <p class="eyebrow">${items.length} ${t.eyebrow}</p>
    <h1 id="catalog-title" tabindex="-1">${t.headline}</h1>
    <p class="tools-lead">${t.intro} <a href="/prova/shotlattice/">${t.demoName}&#160;→</a></p>
    <p class="category-note"><a href="${route(lang,'stillwater-atlas/sample')}">${lang==='sv'?'Prova en gratis 4K-film från Stillwater Atlas':'Try a free Stillwater Atlas 4K film'} →</a></p>
    <p class="category-note">${lang==='sv'?'Upptäck nya visuella kollektioner:':'Explore new visual collections:'} <a href="#water">${categories.water[lang]}</a> · <a href="#computer">${categories.computer[lang]}</a></p>
    <nav class="tool-jumps" aria-label="${t.categories}">${nav}</nav>
    <div class="catalog-filter" hidden>
      <label for="catalog-query">${lang==='sv'?'Sök produkter':'Search products'}</label>
      <input id="catalog-query" type="search" autocomplete="off" placeholder="${lang==='sv'?'Namn eller användningsområde':'Name or use case'}">
      <label for="catalog-category">${lang==='sv'?'Kategori':'Category'}</label>
      <select id="catalog-category"><option value="">${lang==='sv'?'Alla kategorier':'All categories'}</option>${groups.map(g=>`<option value="${g.id}">${g.names[lang]}</option>`).join('')}</select>
      <button class="button button-quiet" id="catalog-reset" type="button">${lang==='sv'?'Rensa':'Clear'}</button>
      <p role="status" id="catalog-result" data-suffix="${lang==='sv'?'produkter':'products'}"></p>
    </div>
    <script src="/js/catalog-filter.js" defer></script>
  </section>
  ${sections}
  <p class="shell subtle catalog-note">${t.tax}</p>
</main>` + foot(lang, videoText[lang].all));
}

function buildHome() {
  const file = path.join(root, 'index.html');
  let html = fs.readFileSync(file, 'utf8');
  function replace(name, value) {
    const start = `<!-- tools:${name} -->`, end = `<!-- /tools:${name} -->`;
    const before = html.split(start), after = html.split(end);
    if (before.length !== 2 || after.length !== 2 || !before[1].includes(end)) {
      throw new Error(`Expected a single home placeholder for ${name}`);
    }
    html = before[0] + start + value + end + after[1];
  }
  replace('count', products.length);
  replace('directory', groups.map(g => `
                <div>
                    <h3><a href="/verktyg/#${g.id}">${g.names.sv}</a></h3>
                    <ul>${g.items.map(p => `<li><a href="${route('sv',p.slug)}">${esc(p.name)}</a></li>`).join('')}</ul>
                </div>`).join('') + '\n                ');
  fs.writeFileSync(file, html);
}

function cover(p, lang) {
  const responsive = p.screenCover ? ` srcset="${p.screenCover} 1200w" sizes="(max-width: 720px) 100vw, 50vw"` : '';
  return `<img class="product-cover"${responsive} src="${p.cover}" alt="${esc(p[lang].alt)}" width="${p.coverWidth}" height="${p.coverHeight}" fetchpriority="high" decoding="async">`;
}

function compatibility(p, lang) {
  if (p.kind === 'models') return modelText[lang].requirements;
  if (p.kind === 'video') return videoText[lang].playback;
  const t = text[lang];
  return p.compatibility === 'mac-chrome-safari' ? t.mac : t.chrome;
}

function productPage(p, lang) {
  const video = p.kind === 'video';
  const models = p.kind === 'models';
  const t = models ? {...text[lang], ...modelText[lang]} : video ? {...text[lang], ...videoText[lang], ...(p.category === 'video' ? {benefits:lang==='sv'?'De fem filmerna':'The five films'} : {})} : text[lang];
  const c = p[lang], url = route(lang,p.slug);
  const product = {
    '@type':video || models ? 'Product' : 'SoftwareApplication',
    '@id':origin+url+(video || models ? '#product' : '#software'),
    name:p.name, description:c.intro, url:origin+url, image:origin+p.cover,
    ...(!video && !models && {
      ...(p.compatibility === 'mac-chrome-safari' ? {operatingSystem:'macOS'} : {softwareRequirements:t.chrome}),
      ...(p.interfaceLanguage ? {inLanguage:p.interfaceLanguage} : {}),
      applicationCategory:'UtilitiesApplication'
    }),
    offers:{'@type':'Offer',price:String(p.price),priceCurrency:p.currency,url:p.gumroadUrl,availability:'https://schema.org/InStock'}
  };
  const schema = {'@context':'https://schema.org','@graph':[product,{
    '@type':'BreadcrumbList',itemListElement:[
      {'@type':'ListItem',position:1,name:t.all,item:origin+route(lang)},
      {'@type':'ListItem',position:2,name:p.name,item:origin+url}
    ]
  }]};
  const related = products.filter(x => x.category === p.category && x !== p).slice(0,3);
  const purchase = `${t.buy} ${esc(p.name)} ${t.on} Gumroad`;
  write(url,head(lang,c.title,c.description,url,p,schema)+`
<main id="main">
<div class="shell breadcrumbs"><a href="${route(lang)}">${t.all}</a><span aria-hidden="true">/</span><span>${esc(p.name)}</span></div>
<section class="shell product-hero">
  <div>
    <a class="eyebrow" href="${route(lang)}#${p.category}">${categories[p.category][lang]}</a>
    <h1>${esc(p.name)}</h1>
    <p class="product-benefit">${esc(c.headline)}</p>
    <p class="tools-lead">${esc(c.intro)}</p>
    <p class="product-price">$${p.price} <span>${p.currency} · ${t.once.toLowerCase()}</span></p>
    <div class="tool-actions"><a class="button button-primary" href="${buyLink(p,lang,'hero')}">${purchase} ↗</a>${p.slug==='shotlattice'?`<a class="button button-secondary" href="/prova/shotlattice/">${t.demo}</a>`:''}${p.slug==='stillwater-atlas'?`<a class="button button-secondary" href="${route(lang,'stillwater-atlas/sample')}">${lang==='sv'?'Ladda ner gratisprov':'Download free sample'}</a>`:''}${p.slug==='handoffquay'?`<a class="button button-secondary" href="/guides/website-handover-checklist/#handoffquay-demo" hreflang="en">${lang==='sv'?'Se demon på engelska (54 s)':'Watch the demo (54 s)'}</a>`:''}</div>
    <p class="purchase-note">${t.tax}</p>
    <p class="subtle">${p.interfaceLanguage === 'en' ? `<strong>${t.language}</strong> ` : ''}${compatibility(p,lang)}</p>
  </div>
  ${cover(p,lang)}
</section>
<section class="shell product-detail"><div class="detail-copy">${p.slug==='offcut-layout-planner'?`<section><h2>${lang==='sv'?'Räkneexempel: kaplista och spill':'Worked example: cut list and waste'}</h2><p>${lang==='sv'?'En bräda på 2 400 mm, tre längder på 700 mm och ett sågspår på 3 mm per kap. Förutsätt raka användbara ändar.':'One 2,400 mm board, three 700 mm pieces and a 3 mm blade kerf per cut. Assume square, usable ends.'}</p><ul><li>3 × 700 mm = 2 100 mm</li><li>${lang==='sv'?'Sågspår':'Kerf'}: 3 × 3 mm = 9 mm</li><li>${lang==='sv'?'Restbit':'Offcut'}: 2 400 − 2 100 − 9 = 291 mm</li></ul><p>${lang==='sv'?'Spara 291 mm om biten är användbar. Sågspåren förbrukar 9 mm. Om resten inte kan användas är den totala outnyttjade längden 300 mm. Kontrollera alltid faktiska mått och kapförutsättningar i verkstaden.':'Save the 291 mm offcut if useful. Kerf consumes 9 mm; if the remainder cannot be reused, total unused length is 300 mm. Check actual measurements and cutting conditions in your workshop.'}</p></section>`:''}<section><p class="eyebrow">${t.who}</p><p class="audience">${esc(c.audience)}</p></section><section><h2>${t.benefits}</h2><ul class="benefit-list">${c.benefits.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></section><section><h2>${t.steps}</h2><ol class="step-list">${c.steps.map((x,i)=>`<li><span aria-hidden="true">0${i+1}</span><p>${esc(x)}</p></li>`).join('')}</ol></section>
${p.license === 'internal-use' ? `<section><h2>${t.license}</h2><p>${t.terms}</p><p>${t.files}</p></section>
` : ''}${p.slug==='shotlattice'?`<section class="demo-section"><h2>${t.demo}</h2><p>${t.demoText}</p>${exportsExample(lang)}<a class="button button-primary" href="/prova/shotlattice/">${t.demo} →</a><p><a href="/tools/assets/shotlattice-sample-exports.zip" download>${t.sample} (.zip)</a></p><h3>${t.watch}</h3><video controls preload="none" poster="/tools/assets/shotlattice-cover.png" width="1280" height="720"><source src="/tools/assets/shotlattice-walkthrough.mp4" type="video/mp4"><track kind="captions" src="/tools/assets/shotlattice-walkthrough-${lang}.vtt" srclang="${lang}" label="${lang==='sv'?'Svenska':'English'}" default></video><p class="subtle">${lang==='sv'?'Stegvis genomgång med verkliga bilder från den begränsade demon.':'Step-by-step walkthrough using actual captures of the limited demo.'}</p></section>`:''}
${guides.some(g=>g.product===p.slug)?`<section class="product-guides"><h2>${lang==='sv'?'Guider och fria mallar':'Guides and free resources'}</h2><p>${lang==='sv'?'Praktiska genomgångar på engelska med exempel att använda i ditt eget arbete.':'Work through an example and take a template for your own project.'}</p><ul>${guides.filter(g=>g.product===p.slug).map(g=>`<li><a href="/guides/${g.slug}/" lang="en">${esc(g.title)}</a></li>`).join('')}</ul></section>`:''}
${c.faq?.length?`<section><h2>${t.faq}</h2><div class="faq-list">${c.faq.map(f=>`<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</div></section>`:''}</div>
<aside class="purchase-panel"><h2>${t.included}</h2><p>${t.package}</p><ul>${c.included.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><h2>${t.limits}</h2><ul>${c.limits.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><h2>${t.purchase}</h2><p>${t.purchaseBody}</p>${p.refundDays===30?`<p>${t.refund}</p>`:''}<a class="button button-primary" href="${buyLink(p,lang,'details')}">${purchase} · $${p.price} ${p.currency}</a></aside></section>

${related.length ? `<section class="shell tool-catalog"><h2>${t.related}</h2><div class="tools-grid">${related.map(item=>card(item,lang,3)).join('')}</div></section>` : ''}
</main>` + foot(lang, t.all));
}

function samplePage(lang) {
 const p=products.find(product=>product.slug==='stillwater-atlas');
 const url=route(lang,'stillwater-atlas/sample'), sv=lang==='sv';
 const title=sv?'Gratis 4K-film för privat visning – Stillwater Atlas':'Free 4K film for private viewing – Stillwater Atlas';
 const description=sv?'Ladda ner ett 20 sekunder långt vattenmärkt prov i 4K utan ljud. Ingen registrering krävs. Prova på din egen skärm innan du köper Stillwater Atlas.':'Download a watermarked, silent 20-second 4K film without signing up. Try it on your own display before buying Stillwater Atlas.';
 const asset='/tools/assets/stillwater-atlas-free-sample-4k.mp4', license='/tools/assets/stillwater-atlas-sample-license.txt';
 const schema={'@context':'https://schema.org','@type':'WebPage',name:title,description,url:origin+url,inLanguage:lang,isPartOf:origin+route(lang,p.slug)};
 write(url,head(lang,title,description,url,p,schema)+`
<main id="main">
<div class="shell breadcrumbs"><a href="${route(lang)}">${videoText[lang].all}</a><span aria-hidden="true">/</span><a href="${route(lang,p.slug)}">Stillwater Atlas</a><span aria-hidden="true">/</span><span>${sv?'Gratisprov':'Free sample'}</span></div>
<section class="shell product-hero">
 <div><p class="eyebrow">${sv?'Gratis nedladdning · Ingen registrering':'Free download · No sign-up'}</p><h1>${sv?'Prova Stillwater Atlas':'Try Stillwater Atlas'}</h1>
 <p class="product-benefit">${sv?'En tyst 4K-film, gratis att prova.':'One silent 4K film, free to try.'}</p>
 <p class="tools-lead">${description}</p>
 <div class="tool-actions"><a class="button button-primary" href="${asset}" download data-analytics-placement="hero">${sv?'Ladda ner MP4 (10,7 MB)':'Download MP4 (10.7 MB)'}</a><a class="button button-secondary" href="${buyLink(p,lang,'sample')}">${sv?'Köp hela kollektionen':'Buy the complete collection'} · $12 USD ↗</a></div>
 <p class="purchase-note">${text[lang].tax}</p><p><a href="${license}" download>${sv?'Läs provets licensvillkor (engelska)':'Read the sample license'}</a></p></div>
 <div class="demo-section"><video controls preload="none" width="3840" height="2160" aria-label="${sv?'Vattenmärkt 4K-film utan ljud':'Watermarked 4K film without audio'}"><source src="${asset}" type="video/mp4"></video><p class="subtle">${sv?'Tyst film med diskret provmärkning.':'Silent film with a discreet sample marking.'}</p></div>
</section>
<section class="shell product-detail"><div class="detail-copy"><section><h2>${sv?'Vad ingår?':'What is included?'}</h2><ul class="benefit-list"><li>3840 × 2160 · H.264 · 24 fps · SDR BT.709</li><li>${sv?'20 sekunder, utan ljud.':'20 seconds, no audio.'}</li><li>${sv?'Spela upp filen i en kompatibel spelare och aktivera loop om den stöds.':'Play in a compatible player and enable looping if supported.'}</li></ul></section><section><h2>${sv?'Licens för gratisprovet':'Free sample license'}</h2><p>${sv?'För privat, icke-kommersiell visning på dina egna enheter. Filen får inte delas vidare, säljas, publiceras, läggas in i en produkt eller befrias från provmärkningen. Kommersiell eller offentlig visning kräver separat skriftligt tillstånd. Det är en videofil, inte en installerbar skärmsläckare.':'Personal, non-commercial display on your own devices only. Do not redistribute, resell, repost publicly, include the file in another product or remove the sample marking. Commercial or public display requires separate written permission. This is a video file, not an installable screensaver.'}</p></section></div>
<aside class="purchase-panel"><h2>${sv?'Hela Stillwater Atlas':'The full Stillwater Atlas'}</h2><p>${sv?'Tio originalfilmer i 4K utan ljud, 20 sekunder vardera, för privat uppspelning.':'Ten original silent 4K films, 20 seconds each, for private playback.'}</p><a class="button button-primary" href="${buyLink(p,lang,'sample_details')}">${sv?'Köp Stillwater Atlas':'Buy Stillwater Atlas'} · $12 USD ↗</a><p><a href="${route(lang,p.slug)}">${sv?'Se alla tio filmer och fullständig produktinformation':'See all ten films and complete product details'}</a></p></aside></section>
</main>`+foot(lang,videoText[lang].all));
}

buildToolTracking(root, products);
buildHome();
for (const lang of ['sv','en']) {
  catalog(lang);
  samplePage(lang);
  for (const product of products) productPage(product,lang);
  // Serve the full page at old bookmarks, keeping its new canonical URL.
  for (const [slug, previous] of Object.entries(previousSlugs)) {
    write(route(lang,previous), fs.readFileSync(path.join(root,route(lang,slug),'index.html'),'utf8'));
  }
}
console.log(`Generated ${2 * (products.length + 1)} static product and catalog pages.`);
