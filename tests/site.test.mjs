import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const site = fileURLToPath(new URL('../site/', import.meta.url));
const pages = readdirSync(site, { recursive: true }).filter((file) => file.endsWith('.html'));
const read = (file) => readFileSync(join(site, file), 'utf8');
const attributes = (html, name) =>
  [...html.matchAll(new RegExp(`\\s${name}="([^"]*)"`, 'g'))].map((match) => match[1]);
const text = (html) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

const tagManager = 'https://www.googletagmanager.com/gtm.js?id=GTM-5VBWR4TC';
const analytics = ['<script src="/js/analytics.js"></script>', `<script async src="${tagManager}"></script>`];

// The file that Azure serves for a path such as /support
function fileFor(path) {
  const direct = join(site, path);
  return [join(direct, 'index.html'), direct].find((file) => existsSync(file));
}

test('the pages Apple and players need exist', () => {
  for (const path of ['/', '/support', '/privacy', '/games/bitgolf', '/games/bitbaseball', '/games/bitbowling', '/games/bittower', '/games/bittown', '/games/onehundredcookies']) {
    assert.ok(fileFor(path)?.endsWith('index.html'), `${path} is missing`);
  }
});

for (const page of pages) {
  const html = read(page);

  test(`${page}: has a language, title, description and one h1`, () => {
    assert.match(html, /<html lang="en">/);
    assert.match(html, /<title>[^<]+<\/title>/);
    assert.match(html, /<meta name="description" content="[^"]+">/);
    assert.equal(html.match(/<h1[ >]/g)?.length, 1);
  });

  test(`${page}: internal links and files exist`, () => {
    for (const url of [...attributes(html, 'href'), ...attributes(html, 'src')]) {
      if (/^(https:|mailto:)/.test(url)) continue;
      assert.match(url, /^\/|^#/, `${url} should start with /`);
      const [path, id] = url.split('#');
      const target = path ? fileFor(path) : join(site, page);
      assert.ok(target, `${url} doesn't exist`);
      if (id) assert.ok(attributes(readFileSync(target, 'utf8'), 'id').includes(id), `${url} has no target`);
    }
  });

  test(`${page}: runs only the analytics scripts and loads nothing else from other sites`, () => {
    assert.deepEqual(html.match(/<script[\s\S]*?<\/script>/g), analytics);
    assert.doesNotMatch(html, /<iframe|<style|\sstyle="|\son\w+="/i);
    const loaded = [...attributes(html, 'src'), ...attributes(html, 'srcset')];
    for (const [tag] of html.matchAll(/<link [^>]+>/g)) {
      if (!tag.includes('rel="canonical"')) loaded.push(...attributes(tag, 'href'));
    }
    for (const url of loaded.filter((url) => url !== tagManager)) assert.match(url, /^\/(?!\/)/, `${url} isn't on this site`);
  });

  test(`${page}: images have a size and alternative text`, () => {
    for (const [tag] of html.matchAll(/<img [^>]+>/g)) {
      for (const name of ['width', 'height', 'alt']) assert.match(tag, new RegExp(`\\s${name}="`), tag);
    }
  });

  test(`${page}: shares the home page's header and footer`, () => {
    for (const part of ['header', 'footer']) {
      const find = (source) => source.match(new RegExp(`<${part} class="site-${part}">[\\s\\S]*?</${part}>`))?.[0];
      assert.ok(find(html), `no ${part}`);
      assert.equal(find(html), find(read('index.html')));
    }
  });
}

test('styles load nothing from other sites', () => {
  const css = read('css/site.css');
  assert.doesNotMatch(css, /@import/);
  for (const [, url] of css.matchAll(/url\(["']?([^"')]+)/g)) {
    assert.match(url, /^\/(?!\/)/);
    assert.ok(existsSync(join(site, url)), `${url} doesn't exist`);
  }
});

test('home sections are in the agreed order', () => {
  const ids = attributes(read('index.html'), 'id');
  assert.deepEqual(ids.filter((id) => ['games', 'connect', 'about'].includes(id)), ['games', 'connect', 'about']);
});

test('support shows the address and links to it', () => {
  const html = read('support/index.html');
  assert.ok(attributes(html, 'href').includes('mailto:support@flamingent.com'));
  assert.ok(text(html).includes('support@flamingent.com'));
  for (const id of ['purchases', 'bitgolf', 'bitbaseball', 'bitbowling', 'bittower', 'bittown', 'onehundredcookies']) assert.ok(attributes(html, 'id').includes(id), `no ${id} section`);
});

test('the privacy policy covers what Apple asks for', () => {
  const html = read('privacy/index.html');
  assert.match(text(html), /Effective \w+ \d{1,2}, \d{4}/);
  assert.ok(attributes(html, 'href').includes('mailto:support@flamingent.com'));
  assert.match(text(html), /This site has no ads\. It uses Google Analytics/);
  const ids = attributes(html, 'id');
  for (const id of ['games', 'purchases', 'children', 'deleting', 'bitgolf', 'device', 'icloud', 'bitbaseball', 'bitbaseball-device', 'bitbaseball-icloud', 'bitbowling', 'bitbowling-device', 'bitbowling-icloud', 'bittower', 'bittower-device', 'bittower-game-center', 'bittown', 'bittown-device', 'onehundredcookies', 'onehundredcookies-device', 'email', 'website', 'changes', 'contact']) {
    assert.ok(ids.includes(id), `no ${id} section`);
  }
});

test('Azure shows our 404 page and allows outside content only from Google Analytics', () => {
  const config = JSON.parse(read('staticwebapp.config.json'));
  assert.equal(config.responseOverrides['404'].rewrite, '/404.html');
  assert.ok(existsSync(join(site, '404.html')));
  const policy = config.globalHeaders['Content-Security-Policy'];
  assert.match(policy, /default-src 'none'/);
  assert.match(policy, /script-src 'self' https:\/\/\*\.googletagmanager\.com;/);
  assert.doesNotMatch(policy, /unsafe|http:/);
  for (const [, host] of policy.matchAll(/https:\/\/([^\s;]+)/g)) {
    assert.match(host, /^\*\.(googletagmanager|google-analytics|analytics\.google)\.com$/);
  }
});

test('our own files for the home page are under 1 MB', () => {
  const html = read('index.html');
  const files = ['/index.html', '/css/site.css', '/fonts/figtree.woff2', ...attributes(html, 'src').filter((url) => url !== tagManager)];
  const bytes = files.reduce((total, file) => total + statSync(join(site, file)).size, 0);
  assert.ok(bytes < 1_000_000, `${bytes} bytes`);
});

const games = { bitgolf: 'BitGolf', bitbaseball: 'BitBaseball', bitbowling: 'BitBowling', bittower: 'BitTower', bittown: 'BitTown', onehundredcookies: 'One Hundred Cookies' };

test('Google Analytics gets no ad consent anywhere and no cookie consent in Europe', () => {
  const calls = [];
  const window = { dataLayer: { push: (args) => calls.push([...args]) } };
  new Function('window', 'dataLayer', read('js/analytics.js'))(window, window.dataLayer);
  const [everywhere, europe, start] = calls;
  assert.deepEqual(everywhere, ['consent', 'default', {
    ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted',
  }]);
  assert.deepEqual(europe.slice(0, 2), ['consent', 'default']);
  assert.equal(europe[2].analytics_storage, 'denied');
  const eu = 'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE'.split(' ');
  for (const country of [...eu, 'IS', 'LI', 'NO', 'CH', 'GB']) assert.ok(europe[2].region.includes(country), country);
  assert.equal(start[0], 'js');
});

test('the home page shows an icon and name for each game, linked to its page', () => {
  const html = read('index.html');
  const section = html.match(/<section class="section" id="games">[\s\S]*?<\/section>/)[0];
  assert.deepEqual(attributes(section, 'src'), Object.keys(games).map((game) => `/images/${game}/icon.png`));
  assert.deepEqual([...section.matchAll(/<span>([^<]+)<\/span>/g)].map((match) => match[1]), Object.values(games));
  assert.deepEqual(attributes(section, 'href'), Object.keys(games).map((game) => `/games/${game}`));
});

for (const [game, name] of Object.entries(games)) {
  test(`${name}: is in the Games menu`, () => {
    const menu = read('index.html').match(/<nav [\s\S]*?<\/nav>/)[0];
    assert.ok(menu.includes(`<a href="/games/${game}">${name}</a>`));
  });

  test(`${name}: its page has iPhone and iPad screenshots`, () => {
    const html = read(`games/${game}/index.html`);
    const images = attributes(html, 'src');
    for (const device of ['iphone', 'ipad']) {
      assert.equal(images.filter((src) => src.startsWith(`/images/${game}/${device}-`)).length, 3, device);
    }
  });

  test(`${name}: its page ends with an App Store button`, () => {
    const main = read(`games/${game}/index.html`).match(/<main[\s\S]*?<\/main>/)[0];
    const button = main.match(/<p class="store">\s*<(a|span) class="store-(?:badge|button)"([^>]*)>[\s\S]*?<\/\1>\s*<\/p>\s*<\/main>$/);
    assert.ok(button, 'no button at the end');
    // Until the game is released, the button says so and links nowhere
    if (button[1] === 'a') {
      assert.ok(button[0].includes(`<img src="/images/app-store-badge.svg" width="180" height="60" alt="Download ${name} on the App Store">`), 'no App Store badge');
      const link = button[2].match(/href="(https:\/\/apps\.apple\.com\/app\/[^"]*id\d+)"/);
      assert.ok(link, 'no App Store link');
      assert.equal(attributes(main, 'href').filter((href) => href === link[1]).length, 2, 'the line at the top has the same link');
      assert.doesNotMatch(read(`games/${game}/index.html`), /in development|coming soon/i);
      assert.ok(!read('support/index.html').includes(`${name} is still in development`));
    }
    else assert.match(text(button[0]), /Coming soon/);
  });
}

test('no page uses an id twice', () => {
  for (const page of pages) {
    const ids = attributes(read(page), 'id');
    assert.equal(new Set(ids).size, ids.length, page);
  }
});
