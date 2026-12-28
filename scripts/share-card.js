// Run from the repo root with "node scripts/share-card.js" to refresh the static link preview.
import { readFileSync } from "node:fs";
import { chromium } from "playwright-core";

const mark = readFileSync("public/lab-mark.svg", "utf8");
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(`<!doctype html>
    <style>
      body {
        margin: 0; height: 100vh; color: #f5faff; text-align: center;
        background: radial-gradient(ellipse at 50% 32%, #0b2838, #070f1c 48%, #040811 90%);
        font-family: "Segoe UI", sans-serif;
      }
      body::after {
        content: ""; position: absolute; inset: 0;
        background-image: linear-gradient(#6fdfff16 1px, transparent 1px),
                          linear-gradient(90deg, #6fdfff16 1px, transparent 1px);
        background-size: 42px 42px; background-position: center;
        mask-image: radial-gradient(ellipse, transparent 22%, #000 98%);
      }
      .circuit { position: absolute; inset: 0; }
      header { position: absolute; top: 163px; width: 100%; }
      header svg { width: 94px; filter: drop-shadow(0 0 19px #27e4ff42); }
      h1 { font-size: 78px; font-weight: 600; letter-spacing: -3.1px; line-height: 1.16; margin: 25px 0 22px; }
      p { display: flex; align-items: center; justify-content: center; gap: 19px;
          color: #afedfa; margin: 0; font: 22px/1.4 Consolas, monospace; letter-spacing: 1.3px; }
      i { background: #48dff5; width: 6px; height: 6px; border-radius: 50%; }
    </style>
    <svg class="circuit" width="1200" height="630" fill="none" stroke="#48dff5" stroke-width="2">
      <defs>
        <linearGradient id="wire" gradientUnits="userSpaceOnUse" x1="0" x2="521">
          <stop stop-color="#48dff5" stop-opacity=".04"/>
          <stop offset=".65" stop-color="#48dff5" stop-opacity=".3"/>
          <stop offset="1" stop-color="#48dff5" stop-opacity=".95"/>
        </linearGradient>
        <g id="board">
          <path stroke="url(#wire)" d="M0 130h130l85 85h291 M0 215h126l34 34h117l34-34
            M0 93h147l90 90h113 M0 292h120l43-43 M0 336h116l60-60h51
            M0 450h133l54-54v-56l33-33h57 M0 478h144l72-72v-50
            M0 507h182l70-70 M0 535h195l34-34h126"/>
          <circle cx="511" cy="215" r="5" fill="#48dff5"/>
          <g stroke-opacity=".45">
            <circle cx="355" cy="183" r="5"/><circle cx="282" cy="307" r="5"/>
            <circle cx="232" cy="276" r="5"/><circle cx="216" cy="351" r="5"/>
            <circle cx="256" cy="433" r="5"/><circle cx="360" cy="501" r="5"/>
          </g>
        </g>
      </defs>
      <use href="#board"/><use href="#board" transform="translate(1200 0) scale(-1 1)"/>
    </svg>
    <header>
      ${mark}
      <h1>Samarth Sharma</h1>
      <p>AI ENGINEER TRAINEE<i></i>FULL-STACK DEVELOPER</p>
    </header>`);
  await page.screenshot({
    path: "public/samarth-sharma-preview.jpg",
    type: "jpeg",
    quality: 92,
  });
} finally {
  await browser.close();
}
