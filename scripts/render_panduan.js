// Render the two install infographics: node scripts/render_panduan.js
const { chromium } = require('playwright');
const path = require('path');
const root = path.join(__dirname, '..');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 1400 } });
  await p.goto('file://' + path.join(root, 'panduan', 'infografik.html'));
  await p.waitForTimeout(1500);
  await p.evaluate(() => document.fonts.ready);
  for (const id of ['iphone', 'android']) {
    await (await p.$('#' + id)).screenshot({ path: path.join(root, `tabung-emas-pasang-${id}.png`) });
  }
  await b.close();
  console.log('rendered');
})();
