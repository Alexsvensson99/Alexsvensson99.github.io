import fs from 'node:fs';

const labels = JSON.parse(fs.readFileSync(new URL('../data/navigation.json', import.meta.url), 'utf8'));
const escape = value => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export const navigationStyle = '<link rel="stylesheet" href="/css/navigation.css">';

// The tools, guide and blog libraries have separate Swedish and English hubs.
// Use their English landing pages when the document has no matching hub.
export function navigation(route, language) {
  const lang = language.toLowerCase();
  const t = labels[lang];
  if (!t) throw new Error(`Missing navigation translation: ${lang}`);
  const links = [
    ['cv', '/#experience'],
    ['apps', '/apps/'],
    ['tools', lang === 'sv' ? '/verktyg/' : '/tools/'],
    ['guides', lang === 'sv' ? '/guider/' : '/guides/'],
    ['blog', lang === 'sv' ? '/blogg/' : '/blog/'],
    ['source', '/#projects'],
    ['contact', '/#contact']
  ];
  const section = {
    blogg:'blog', blog:'blog', apps:'apps', tintward:'apps', verktyg:'tools', tools:'tools',
    prova:'tools', guider:'guides', guides:'guides'
  }[route.split('/')[1]];
  const anchors = links.map(([key, href]) => {
    const current = key === section ? ` aria-current="${route === href ? 'page' : 'location'}"` : '';
    const action = key === 'contact' ? ' class="nav-contact"' : '';
    return `<a${action} href="${href}"${current}>${escape(t[key])}</a>`;
  });
  return `<header class="site-header" data-site-header>
  <div class="site-nav-inner">
    <a class="brand" href="/">
      <span dir="ltr">Alexander Svensson</span>
      <small>${escape(t.role)}</small>
    </a>
    <button class="menu-toggle" type="button" aria-controls="primary-navigation" popovertarget="primary-navigation" data-menu-toggle>
      <span class="menu-toggle-label">${escape(t.menu)}</span>
      <span class="menu-toggle-lines" aria-hidden="true"><span></span><span></span></span>
    </button>
    <nav class="primary-navigation" id="primary-navigation" aria-label="${escape(t.label)}" data-navigation popover="auto">
      ${anchors.join('\n      ')}
    </nav>
  </div>
</header>`;
}
