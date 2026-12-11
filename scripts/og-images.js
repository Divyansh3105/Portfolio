/**
 * Link-preview images for the case studies: public/og-<page>.png, 1200x630.
 *
 * Each case study used to share the home page's og.png, so a shared link to
 * /gravlang/ previewed as the home page. Run by hand when a title changes:
 *
 *   node scripts/og-images.js
 *
 * Not part of `npm run build`: it needs a browser, and the images change only
 * when the copy below does. Uses the Playwright the tests already install,
 * the site's own web geometry and the self-hosted fonts, so it matches og.png.
 */
import { readFileSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { chromium } from "playwright";
import { orbWeb } from "../src/lib/web.js";

const ROOT = resolve(import.meta.dirname, "..");

// Wording mirrors each page's og:title. Change both together.
const PAGES = {
  gravlang: { kicker: "Case study · Language design", title: "GravLang", line: "A language built from scratch." },
  talkspace: { kicker: "Case study · Real-time platform", title: "TalkSpace", line: "Decided piece by piece." },
  playdex: { kicker: "Case study · Desktop app", title: "Playdex", line: "Three launchers, one library." },
};

// Inlined: a page built with setContent is about:blank, which may not load
// file:// URLs, and a missing font would silently fall back to Arial.
const font = (file) =>
  `data:font/woff2;base64,${readFileSync(resolve(ROOT, "node_modules", file)).toString("base64")}`;

function web(cx, cy) {
  const { spokePaths, ringPaths } = orbWeb({ cx, cy, r: 300, spokes: 16, rings: 9, sag: 0.13, inner: 0.04 });
  return [...spokePaths, ...ringPaths].map((d) => `<path d="${d}"/>`).join("");
}

const html = ({ kicker, title, line }) => `<!doctype html><html><head><style>
  @font-face { font-family: Archivo; src: url(${font("@fontsource-variable/archivo/files/archivo-latin-wght-normal.woff2")}); font-weight: 100 900; }
  @font-face { font-family: Archivo; font-style: italic; src: url(${font("@fontsource-variable/archivo/files/archivo-latin-wght-italic.woff2")}); font-weight: 100 900; }
  @font-face { font-family: Plex; src: url(${font("@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2")}); }
  * { margin: 0; box-sizing: border-box; }
  body { width: 1200px; height: 630px; background: #f4f3f1; color: #0a0a0a; position: relative; overflow: hidden;
         display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
  svg { position: absolute; top: 15px; width: 600px; height: 600px; color: #c10f1b; opacity: .18; }
  .frame { position: absolute; inset: 30px; border: 1px solid #0a0a0a1f; }
  .kicker { font: 500 15px Plex; letter-spacing: .22em; text-transform: uppercase; color: #c10f1b; }
  h1 { font: 900 128px/0.9 Archivo; letter-spacing: -.035em; text-transform: uppercase; margin-top: 26px; }
  .line { font: italic 900 52px/1 Archivo; letter-spacing: -.03em; text-transform: uppercase; color: #c10f1b; margin-top: 14px; }
  .rule { width: 80px; height: 2px; background: #c10f1b; margin: 34px 0 24px; }
  .by { font: 500 17px Plex; letter-spacing: .22em; text-transform: uppercase; }
</style></head><body>
  <svg viewBox="0 0 600 600" style="left:-300px" fill="none" stroke="currentColor">${web(300, 300)}</svg>
  <svg viewBox="0 0 600 600" style="right:-300px" fill="none" stroke="currentColor">${web(300, 300)}</svg>
  <div class="frame"></div>
  <p class="kicker">${kicker}</p>
  <h1>${title}</h1>
  <p class="line">${line}</p>
  <div class="rule"></div>
  <p class="by">Divyansh Garg · Full-Stack Developer</p>
</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const [name, copy] of Object.entries(PAGES)) {
  await page.setContent(html(copy), { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  const out = resolve(ROOT, `public/og-${name}.png`);
  await writeFile(out, await page.screenshot({ type: "png" }));
  console.log(`og-images: ${out}`);
}
await browser.close();
