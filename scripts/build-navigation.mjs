import fs from 'node:fs';
import {navigation, navigationStyle} from './navigation.mjs';

// The app, tool and guide generators call navigation() directly. The remaining
// hand-authored pages keep their content and a delimited static header slot.
const routes = ['/', '/tintward/', '/tintward/en/', '/tintward/privacy/',
  '/tintward/privacy/en/', '/prova/shotlattice/', '/tools/shotlattice/demo/'];
const css = fs.readFileSync(new URL('../css/navigation.css', import.meta.url), 'utf8');

function fill(html, name, content) {
  const start = `<!-- ${name} -->`, end = `<!-- /${name} -->`;
  const before = html.split(start), after = html.split(end);
  if (before.length !== 2 || after.length !== 2 || !before[1].includes(end)) {
    throw new Error(`Expected exactly one ${name} slot`);
  }
  return before[0] + start + '\n' + content + '\n' + end + after[1];
}

for (const route of routes) {
  const file = new URL(`..${route}index.html`, import.meta.url);
  const html = fs.readFileSync(file, 'utf8');
  const lang = html.match(/<html lang="([^"]+)"/)[1];
  // The self-contained editor forbids external resources. Show the same header
  // on direct visits, leaving its parent in charge when opened in an iframe.
  const editor = route === '/tools/shotlattice/demo/';
  const style = editor ? `<style data-site-navigation>\n${css}</style>` : navigationStyle;
  const content = navigation(route,lang) + (editor
    ? '\n<script>if (window.self !== window.top) document.querySelector("[data-site-header]").remove();</script>'
    : '');
  const updated = fill(fill(html, 'site-navigation-style', style), 'site-navigation', content);
  if (updated !== html) fs.writeFileSync(file, updated);
}
