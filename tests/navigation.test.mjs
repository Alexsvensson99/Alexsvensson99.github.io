import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const labels = JSON.parse(read('data/navigation.json'));
const oldRoutes={"relayfolio": "handoffquay", "shift-coverage-audit": "rosterquay", "app-store-copy-desk": "localeslate", "seat-renewal-planner": "seatcairn"};
const editor = '/tools/shotlattice/demo/';

// Discover the real pages independently of both the generators and sitemap.
function* routes(dir = '/') {
  for (const entry of fs.readdirSync(path.join(root, dir), {withFileTypes: true})) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue;
    if (entry.isDirectory()) yield* routes(dir + entry.name + '/');
    if (entry.isFile() && entry.name === 'index.html') yield dir;
  }
}
const pages = new Map([...routes()].map(route => [route, read(route + 'index.html')]));
// This single audited full-viewport game is shipped byte-for-byte, with its own UI.
// Every other index page must still meet the shared-header requirements.
const standaloneGame = '/games/rails-in-your-wake/';
const sitePages = new Map([...pages].filter(([route]) => route !== standaloneGame));

// These static components never nest another element of their own type.
function attrs(source) {
  const pairs = source.matchAll(/([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g);
  return Object.fromEntries([...pairs].map(([, key, a, b, c]) => [key, a ?? b ?? c ?? '']));
}
function elements(html, tag) {
  const pattern = new RegExp(`<${tag}\\b([^>]*)>([\\s\\S]*?)</${tag}>`, 'gi');
  return [...html.matchAll(pattern)].map(([outer, attributes, body]) => ({
    outer, body, attrs: attrs(attributes)
  }));
}
function one(items, message) {
  assert.equal(items.length, 1, message);
  return items[0];
}
const text = html => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
  .replaceAll('&amp;', '&').replaceAll('&#39;', "'").replaceAll('&quot;', '"');
const headerFor = (route, html) => one(elements(html, 'header').filter(h =>
  'data-site-header' in h.attrs || h.attrs.class === 'site-header'), route + ' site header');

// Compare the actual opening and closing tags, including classes, in document order.
// Translation, destination and current section are checked separately below.
function structure(html) {
  return [...html.matchAll(/<(\/?[\w-]+)([^>]*)>/g)].map(([, tag, source]) => {
    const attributes = attrs(source);
    for (const key of ['aria-label', 'aria-current', 'href', 'lang', 'dir']) delete attributes[key];
    return [tag, attributes];
  });
}

test('all site-managed pages include the same header and one native menu control', () => {
  assert.ok(pages.size >= 136, 'Expected all local pages, including support pages and demos');
  for (const route of ['/', '/prova/shotlattice/', editor]) assert.ok(pages.has(route), route);
  const reference = structure(headerFor('/', pages.get('/')).outer);
  for (const [route, html] of sitePages) {
    const header = headerFor(route, html);
    assert.equal(header.attrs.class, 'site-header', route);
    assert.ok('data-site-header' in header.attrs, route);
    assert.deepEqual(structure(header.outer), reference, route);
    assert.doesNotMatch(header.outer, /<(?:script|style|link|iframe)\b|\s(?:on\w+|style|src)\s*=/i, route);
    assert.equal(elements(header.body, 'a').length, 8, route);
    const brand = one(elements(header.body, 'a').filter(a => a.attrs.class === 'brand'), route);
    assert.equal(brand.attrs.href, '/', route);
    const button = one(elements(header.body, 'button'), route);
    assert.ok('data-menu-toggle' in button.attrs, route);
    assert.equal(button.attrs['aria-controls'], 'primary-navigation', route);
    assert.equal(button.attrs.popovertarget, 'primary-navigation', route);
    assert.equal([...html.matchAll(/\bid=["']primary-navigation["']/g)].length, 1, route);
  }
});

test('seven localized links point to the right hubs and identify the current section', () => {
  for (const [route, html] of sitePages) {
    const lang = attrs(html.match(/<html\b([^>]*)>/i)[1]).lang.toLowerCase();
    const copy = labels[lang];
    assert.ok(copy, route + ' missing translations for ' + lang);
    const header = headerFor(route, html).body;
    assert.ok(text(elements(header, 'a')[0].body).includes(copy.role), route + ' role');
    assert.equal(text(one(elements(header, 'button'), route).body), copy.menu, route + ' menu');
    const nav = one(elements(header, 'nav'), route);
    assert.equal(nav.attrs.class, 'primary-navigation', route);
    assert.equal(nav.attrs.id, 'primary-navigation', route);
    assert.ok('data-navigation' in nav.attrs, route);
    assert.equal(nav.attrs.popover, 'auto', route);
    assert.equal(nav.attrs['aria-label'], copy.label, route);

    const tools = lang === 'sv' ? '/verktyg/' : '/tools/';
    const guides = lang === 'sv' ? '/guider/' : '/guides/';
    const expected = [
      ['/#experience', copy.cv], ['/apps/', copy.apps], [tools, copy.tools],
      [guides, copy.guides], [lang === 'sv' ? '/blogg/' : '/blog/', copy.blog], ['/#projects', copy.source], ['/#contact', copy.contact]
    ];
    const links = elements(nav.body, 'a');
    assert.deepEqual(links.map(a => [a.attrs.href, text(a.body)]), expected, route);
    const section = route.replace(/^\/tintward\//, '/apps/').replace(/^\/prova\//, '/tools/');
    for (const {attrs: a} of links) {
      const current = route === a.href ? 'page' : section.startsWith(a.href) ? 'location' : undefined;
      assert.equal(a['aria-current'], current, route + ' → ' + a.href);
    }
  }
});

test('the isolated editor embeds the shared navigation styles and keeps its network restrictions', () => {
  const css = read('css/navigation.css').trim();
  assert.match(css, /\.primary-navigation\b/);
  for (const [route, html] of sitePages) {
    const styles = [...html.matchAll(/<link\b([^>]*)>/gi)].map(m => attrs(m[1]))
      .filter(a => a.rel === 'stylesheet' && a.href === '/css/navigation.css');
    const inline = elements(html, 'style').filter(s => 'data-site-navigation' in s.attrs);
    assert.equal(styles.length, route === editor ? 0 : 1, route);
    assert.equal(inline.length, route === editor ? 1 : 0, route);
    if (route === editor) {
      assert.equal(inline[0].body.trim(), css, route);
      assert.match(html, /connect-src 'none'/);
      assert.match(html, /form-action 'none'/);
      assert.doesNotMatch(html, /<script\b[^>]*\ssrc\s*=/i);
    }
    if (route.startsWith('/tintward/')) {
      assert.match(html, /script-src 'none'/);
      assert.match(html, /connect-src 'none'/);
    }
  }
});

test('tool catalogs and detail pages keep reciprocal local language links outside the header', () => {
  for (const [route, html] of sitePages) {
    if (!/^\/(tools|verktyg)\//.test(route) || route === editor) continue;
    const sv = route.startsWith('/verktyg/');
    const lang = sv ? 'en' : 'sv';
    const target = route.replace(/^\/(tools|verktyg)\//, sv ? '/tools/' : '/verktyg/').replace(/\/([^/]+)\/$/, (path,slug) => oldRoutes[slug] ? '/'+oldRoutes[slug]+'/' : path);
    assert.ok(pages.has(target), target);
    const outside = html.replace(headerFor(route, html).outer, '');
    const alternate = elements(outside, 'a').find(a => a.attrs.href === target
      && a.attrs.lang === lang && a.attrs.hreflang === lang);
    assert.ok(alternate, route + ' → ' + target);
    assert.equal(text(alternate.body), sv ? 'English' : 'Svenska', route);
  }
});
