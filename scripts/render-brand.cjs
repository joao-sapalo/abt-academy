// Gera PNG a partir dos SVG oficiais (ícones PWA e logótipos para os PDF). Uso: node scripts/render-brand.cjs
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const jobs = [
  ['public/brand/abt-academy_icone-app.svg', 'public/icons/icon-192.png', 192, 192],
  ['public/brand/abt-academy_icone-app.svg', 'public/icons/icon-512.png', 512, 512],
  ['public/brand/abt-academy_light.svg', 'assets/pdf/academy-light.png', 1760, 558],
  ['public/brand/abt-foundation_light.svg', 'assets/pdf/foundation-light.png', 0, 0],
  ['public/brand/abt-academy_symbole_clair.svg', 'assets/pdf/symbol.png', 840, 600],
  ['public/brand/abt-academy_malachite.svg', 'assets/pdf/academy-malachite.png', 1760, 558],
];
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  for (const [src, out, w0, h0] of jobs) {
    const svg = fs.readFileSync(path.join(root, src), 'utf8');
    const m = svg.match(/width="([\d.]+)" height="([\d.]+)"/);
    const w = w0 || Math.round(+m[1]), h = h0 || Math.round(+m[2]);
    await p.setViewportSize({ width: w, height: h });
    await p.setContent(`<html><body style="margin:0;background:transparent">${svg.replace(/width="[\d.]+" height="[\d.]+"/, `width="${w}" height="${h}"`)}</body></html>`);
    await p.screenshot({ path: path.join(root, out), omitBackground: true, clip: { x: 0, y: 0, width: w, height: h } });
    console.log('ok', out);
  }
  await b.close();
})();
