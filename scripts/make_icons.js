// Render the home-screen icons (gold ingot on maroon) with Playwright:
//   node scripts/make_icons.js
const { chromium } = require('playwright');
const path = require('path');
const out = path.join(__dirname, '..', 'icons');
const ingot = (w) => `<svg viewBox="0 0 240 150" width="${w}" xmlns="http://www.w3.org/2000/svg"><defs>
<linearGradient id="t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF1BF"/><stop offset="1" stop-color="#E9C870"/></linearGradient>
<linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9C062"/><stop offset="1" stop-color="#B0832A"/></linearGradient>
<linearGradient id="s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#C7962F"/><stop offset="1" stop-color="#8E6216"/></linearGradient></defs>
<polygon points="58,40 182,40 214,124 26,124" fill="url(#f)"/><polygon points="70,18 170,18 182,40 58,40" fill="url(#t)"/>
<polygon points="170,18 196,34 228,112 214,124 182,40" fill="url(#s)"/>
<path d="M76 24h46" stroke="#FFFBEA" stroke-width="4" stroke-linecap="round" opacity=".85"/></svg>`;
const page = (size, scale) => `<html><body style="margin:0"><div id="i" style="width:${size}px;height:${size}px;display:grid;place-items:center;background:radial-gradient(circle at 50% 35%,#7a1f2d,#4B0F19 70%)">${ingot(Math.round(size * scale))}</div></body></html>`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  for (const [name, size, scale] of [['icon-192.png', 192, .72], ['icon-512.png', 512, .72], ['apple-touch-icon.png', 180, .72], ['icon-maskable-512.png', 512, .56]]) {
    await p.setContent(page(size, scale));
    await (await p.$('#i')).screenshot({ path: path.join(out, name) });
  }
  await b.close();
  console.log('icons written to', out);
})();
