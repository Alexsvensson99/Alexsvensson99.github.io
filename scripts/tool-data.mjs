import fs from 'node:fs';
import path from 'node:path';

export const categories = {
  print: {sv:'Tryck och hantverk', en:'Print and craft'},
  planning: {sv:'Planering', en:'Planning'},
  production: {sv:'Scen, film och spel', en:'Stage, film and games'},
  publishing: {sv:'Foto och publicering', en:'Photo and publishing'},
  inventory: {sv:'Lager och försäljning', en:'Stock and sales'},
  team: {sv:'Test och support', en:'Testing and support'},
  mac: {sv:'Mac-verktyg', en:'Mac tools'},
  video: {sv:'4K-filmer', en:'4K videos'},
  water: {sv:'Vatten · 4K-filmer', en:'Water · 4K videos'},
  computer: {sv:'Datorinteriörer · 4K-filmer', en:'Computer interiors · 4K videos'},
  models: {sv:'3D-modeller', en:'3D models'}
};

export const previousSlugs = Object.freeze({
  "handoffquay": "relayfolio",
  "rosterquay": "shift-coverage-audit",
  "localeslate": "app-store-copy-desk",
  "seatcairn": "seat-renewal-planner"
});
export const checkoutAliases = Object.freeze({
  "rosterquay": "tfpqp",
  "localeslate": "tynsos",
  "seatcairn": "ngdoe",
  "handoffquay": "apoyl",
  "skerry-and-timber": "xeghs",
  "stillwater-atlas": "fnzhfc",
  "tidal-horizon": "osqnsy",
  "rain-and-glass": "hlhecx",
  "river-and-ice": "ixwfvkq",
  "liquid-geometry": "grgupx",
  "silicon-city": "cvbaa",
  "thermal-flow": "inyllp",
  "circuit-depths": "rwsifx",
  "storage-and-signal": "wprktl",
  "inside-the-machine": "nsvydz"
});
export const videoCategories = ['video', 'water', 'computer'];
export function checkoutPath(slug) { return Object.hasOwn(checkoutAliases,slug) ? checkoutAliases[slug] : slug; }

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const present = value => typeof value === 'string' && value.trim().length > 0;

export function validateTools(products, root) {
  if (!Array.isArray(products) || !products.length) throw new Error('Empty tool catalog');
  const ids = new Set(), slugs = new Set();
  for (const p of products) {
    const {id, slug, name, category, price, verifiedAt} = p;
    function check(ok, field) {
      if (!ok) throw new Error(`Invalid ${field} for tool ${slug}`);
    }
    check(present(id) && !ids.has(id), 'or duplicate Gumroad ID');
    check(present(slug) && slugPattern.test(slug) && !Object.hasOwn(Object.prototype, slug)
      && !slugs.has(slug), 'or duplicate slug');
    ids.add(id);
    slugs.add(slug);
    check(present(name) && Object.hasOwn(categories, category), 'name or category');
    check(p.status === 'Published' && present(verifiedAt) && verifiedAt.endsWith('Z')
      && Date.parse(verifiedAt) <= Date.now(), 'publication or verification date');
    check(p.currency === 'USD' && Number.isFinite(price) && price > 0 && Number(price.toFixed(2)) === price, 'price');
    check(p.gumroadUrl === 'https://itsjustmeal3x.gumroad.com/l/' + checkoutPath(slug), 'checkout');
    check((category === 'mac') === (p.compatibility === 'mac-chrome-safari'), 'Mac category');
    const video = p.kind === 'video';
    const models = p.kind === 'models';
    check(models === (category === 'models'), '3D category');
    check((p.kind === undefined || video || models) && video === videoCategories.includes(category), 'product type');
    if (models) {
      check(p.compatibility === 'blend-glb-fbx' && p.format === 'ZIP' && p.license === 'end-products'
        && p.entryPoint === undefined && p.interfaceLanguage === undefined, '3D package');
    } else if (video) {
      check(p.compatibility === 'mp4-4k' && p.format === 'MP4' && p.license === 'private-household'
        && p.entryPoint === undefined && p.interfaceLanguage === undefined, 'video package');
    } else {
      check(['mac-chrome-safari','desktop-chrome'].includes(p.compatibility)
        && p.format === 'ZIP' && p.entryPoint === 'START.html', 'package');
      check(p.interfaceLanguage === undefined || p.interfaceLanguage === 'en', 'interface language');
      check(p.license === undefined || p.license === 'internal-use', 'license');
    }
    check(p.refundDays === undefined || p.refundDays === 30, 'refund policy');
    const assets = {
      thumbnail: `/tools/assets/thumbnails/${slug}-360.webp`,
      thumbnailLarge: `/tools/assets/thumbnails/${slug}-720.webp`,
      cover: `/tools/assets/${slug}-cover.${video || models ? 'jpg' : 'png'}`,
      ...(video ? {screenCover: `/tools/assets/${slug}-cover.webp`} : {})
    };
    for (const [field, url] of Object.entries(assets)) {
      check(p[field] === url && fs.existsSync(path.join(root, url)), field);
    }
    check([p.coverWidth, p.coverHeight].every(n => Number.isInteger(n) && n > 0), 'cover dimensions');
    for (const lang of ['sv', 'en']) {
      const copy = p[lang];
      for (const key of ['title','description','short','alt','headline','intro','audience']) {
        check(present(copy?.[key]), `${lang}.${key}`);
      }
      for (const key of ['benefits','steps','included','limits']) {
        check(Array.isArray(copy[key]) && copy[key].length && copy[key].every(present), `${lang}.${key}`);
      }
      if (copy.faq) check(copy.faq.every(f => present(f.q) && present(f.a)), `${lang}.faq`);
    }
  }
}

export function loadTools(root) {
  const products = JSON.parse(fs.readFileSync(path.join(root, 'data/tools.json'), 'utf8'));
  validateTools(products, root);
  return products;
}
