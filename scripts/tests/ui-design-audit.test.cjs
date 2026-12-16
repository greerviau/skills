const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const audit = path.join(__dirname, '../../skills/engineering/ui-design/scripts/audit.js');

// The cache that references/render-check.md installs into, unless BROWSER names a binary.
function findBrowser() {
  if (process.env.BROWSER) return process.env.BROWSER;
  const walk = dir => {
    for (const entry of fs.existsSync(dir) ? fs.readdirSync(dir, { withFileTypes: true }) : []) {
      const full = path.join(dir, entry.name);
      if (entry.isFile() && entry.name === 'chrome-headless-shell') return full;
      const found = entry.isDirectory() && walk(full);
      if (found) return found;
    }
  };
  return walk(path.join(os.tmpdir(), 'ui-design-browsers'));
}
const browser = findBrowser();

function cramped(t, body, css = '') {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ui-design-audit-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const page = path.join(dir, 'page.html');
  // The stub replaces axe-core, which the audit otherwise fetches from a CDN.
  fs.writeFileSync(page, `<!doctype html><meta charset="utf-8"><style>
    *{box-sizing:border-box} body{margin:0;background:#fff;color:#222;font:14px/20px Arial}
    button{font:inherit;color:inherit;background:none;border:0;padding:0}
    ${css}</style><body>${body}
    <script>window.axe={run:async()=>({violations:[]})}</script>
    <script src="file://${audit}"></script>`);
  const run = spawnSync(browser, ['--no-sandbox', '--window-size=800,900', '--virtual-time-budget=5000', '--dump-dom', `file://${page}`], { encoding: 'utf8', maxBuffer: 2 ** 26 });
  const json = /<pre id="audit">(.*?)<\/pre>/s.exec(run.stdout);
  assert.ok(json, run.stderr);
  const result = JSON.parse(json[1].replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'));
  assert.equal(result.error, undefined);
  return result.cramped.map(c => c.element);
}

const options = { skip: !browser && 'chrome-headless-shell is not installed' };

test('flags a transparent button whose label fills the box its hover state shows', options, t => {
  assert.deepEqual(cramped(t, `
    <button class="bare">Show earlier messages</button>
    <button class="min">Revoke</button>
    <button class="padded">Show earlier messages</button>
    <button class="filled">Save</button>`, `
    button{min-width:48px;min-height:44px;border-radius:12px} button:hover{background:#eee}
    .padded{padding:0 12px} .filled{padding:0 16px;background:#060;color:#fff}`),
  ['button.bare', 'button.min']);
});

test('measures icons, and flags a rounded link but not a text link', options, t => {
  assert.deepEqual(cramped(t, `
    <button class="tight"><svg width="24" height="24"></svg></button>
    <button class="icon"><svg width="20" height="20"></svg></button>
    <button class="lead"><svg width="20" height="20"></svg> Photo library</button>
    <nav><a class="pill" href="#">Docs</a><a class="text" href="#">Terms</a></nav>
    <p>Read the <a class="inline" href="#">guide</a></p>`, `
    button,nav{display:flex;align-items:center;justify-content:center} .tight{width:28px;height:28px}
    .icon{width:44px;height:44px} .lead{height:44px;padding:0 12px 0 2px} .pill{border-radius:8px;height:32px} .inline{border-radius:4px}`),
  ['button.tight', 'button.lead', 'a.pill']);
});

test('flags cards, badges, and fields that show a box, and ignores ones that show none', options, t => {
  assert.deepEqual(cramped(t, `
    <div class="card tightcard"><p>Queued messages</p><p>Two are waiting</p></div>
    <div class="card okcard"><p>Queued messages</p><p>Two are waiting</p></div>
    <span class="badge tightbadge">New</span> <span class="badge okbadge">New</span>
    <div class="same"><p>Same colour as the page</p></div>
    <div class="divider"><p>Only a rule under it</p></div>
    <input class="tightfield" value="a"> <input class="okfield" value="a"> <input class="bare" value="a">`, `
    p{margin:0} .card{border:1px solid #ccc;border-radius:8px} .tightcard{padding:12px 4px} .okcard{padding:16px}
    .badge{background:#def;border-radius:4px} .tightbadge{padding:2px} .okbadge{padding:2px 6px}
    .same{background:#fff} .divider{border-bottom:1px solid #ccc;padding-bottom:8px}
    input{font:inherit;height:40px;border:1px solid #888} .tightfield{padding:0 2px} .okfield{padding:0 12px} .bare{border:0;padding:0}`),
  ['div.card.tightcard', 'span.badge.tightbadge', 'input.tightfield']);
});

test('skips content that scrolls, is visually hidden, or is not rendered', options, t => {
  assert.deepEqual(cramped(t, `
    <pre class="code">${'const value = 1; '.repeat(20)}</pre>
    <button class="icon"><svg width="20" height="20"></svg><span class="sr">Close the settings dialog</span></button>
    <button class="cut"><span>${'A long label '.repeat(10)}</span></button>
    <button class="gone">Hidden</button>`, `
    .code{background:#eee;padding:12px;overflow:auto;width:300px} .icon{position:relative;width:44px;height:44px}
    .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)} .gone{display:none}
    .cut{width:160px;height:44px;padding:0 12px} .cut span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}`),
  []);
});

test('measures content a wrapper or clipping box could hide from it', options, t => {
  assert.deepEqual(cramped(t, `
    <button class="contents"><span>Save changes</span></button>
    <button class="clipped"><svg width="20" height="20"></svg> Photo library</button>
    <button class="image"><img width="20" height="20" alt="" src="data:image/gif;base64,R0lGODlhAQABAAAAACw="></button>`, `
    .contents span{display:contents} .clipped{display:flex;overflow:hidden;padding:0 16px} .clipped svg{margin-left:-16px}
    .image{display:grid;place-items:center;width:24px;height:24px}`),
  ['button.contents', 'button.clipped', 'button.image']);
});

test('ignores faded overlays, hidden fields, and gradient text', options, t => {
  assert.deepEqual(cramped(t, `
    <button class="copy">Copy<span class="tip">Copy to the clipboard</span></button>
    <input class="sr"><button class="gradient"><span>Upgrade plan</span></button>`, `
    button{display:inline-flex;align-items:center;height:44px;padding:0 16px;position:relative}
    .tip{position:absolute;top:48px;left:0;opacity:0;white-space:nowrap}
    .sr{position:absolute;width:1px;height:1px;padding:0;overflow:hidden;clip-path:inset(50%)}
    .gradient span{display:block;color:transparent;background:linear-gradient(90deg,red,blue);background-clip:text}`),
  []);
});

test('finishes on a box with many text nodes', options, t => {
  assert.deepEqual(cramped(t, `<div class="log"></div>
    <script>document.querySelector('.log').innerHTML = '<span>a </span>'.repeat(70000)</script>`,
  '.log{background:#eee;padding:16px}'), []);
});
