// Generates the link-preview images (og-pt.jpg, og-en.jpg, og-es.jpg, 1200x627).
// Needs Playwright (not needed for the normal build). Run from the repo root: node _build/og.js
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const photo = "data:image/jpeg;base64," + fs.readFileSync(path.join(root, "retrato.jpg")).toString("base64");
const TITLES = {
  pt: 'Complexidade vira <b>clareza</b><span class="p">.</span>',
  en: 'Complexity into <b>clarity</b><span class="p">.</span>',
  es: 'Complejidad en <b>claridad</b><span class="p">.</span>',
};
const page = (title) => `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,300;6..72,400&family=IBM+Plex+Mono:wght@400&display=block" rel="stylesheet">
<style>
*{box-sizing:border-box}html,body{margin:0}
body{width:1200px;height:627px;background:#F1ECE3;color:#171615;display:grid;grid-template-columns:minmax(0,1fr) 400px;overflow:hidden}
.txt{display:flex;flex-direction:column;justify-content:space-between;padding:76px 56px 64px 80px}
.name{font:400 40px/1 "Newsreader",serif;letter-spacing:-.01em}
h1{margin:0;font:300 78px/1.06 "Newsreader",serif;letter-spacing:-.02em}
h1 b{font-weight:400;color:#2F4A3A}.p{color:#C8321F}
.url{font:400 18px/1 "IBM Plex Mono",monospace;letter-spacing:.06em;color:#6A645B}
.ph{background:url(${photo}) 30% 35%/cover;filter:grayscale(1) sepia(.25) brightness(.97)}
</style></head><body><div class="txt"><div class="name">Raquel Lemos</div><h1>${title}</h1><div class="url">ofhs.com.br</div></div><div class="ph"></div></body></html>`;
(async () => {
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 1200, height: 627 } });
  for (const [code, t] of Object.entries(TITLES)) {
    await pg.setContent(page(t), { waitUntil: "networkidle" });
    await pg.evaluate(() => document.fonts.ready);
    await pg.screenshot({ path: path.join(root, `og-${code}.jpg`), type: "jpeg", quality: 88 });
    console.log("ok og-" + code + ".jpg");
  }
  await b.close();
})();
