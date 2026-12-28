// Run from the repo root with "node scripts/share-card.js" to refresh the static link preview.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { chromium } from "playwright-core";
import sharp from "sharp";

const mark = readFileSync("public/lab-mark.svg", "utf8");
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1080 } });
  await page.setContent(`<!doctype html>
    <style>
      body {
        margin: 0; height: 100vh; color: #f5faff; text-align: center;
        background: #070f1c;
        font-family: "Segoe UI", sans-serif;
      }
      body::after {
        content: ""; position: absolute; inset: 0;
        background-image: linear-gradient(#6fdfff0b 1px, transparent 1px),
                          linear-gradient(90deg, #6fdfff0b 1px, transparent 1px);
        background-size: 54px 54px; background-position: center;
        mask-image: linear-gradient(#000, transparent 46%, transparent 67%, #000);
      }
      .circuit { position: absolute; inset: 0; }
      header { position: absolute; top: 339px; width: 100%; }
      header svg { width: 118px; filter: drop-shadow(0 0 24px #27e4ff42); }
      h1 { font-size: 108px; font-weight: 600; letter-spacing: -4px; line-height: 1.16; margin: 25px 0 24px; }
      p { display: flex; align-items: center; justify-content: center; gap: 21px;
          color: #afedfa; margin: 0; font: 600 38px/1.4 "Segoe UI", sans-serif; letter-spacing: 0.7px; }
      i { background: #48dff5; width: 9px; height: 9px; border-radius: 50%; }
    </style>
    <svg class="circuit" width="1080" height="1080" fill="none" stroke="#48dff5" stroke-width="2">
      <defs>
        <linearGradient id="wire" gradientUnits="userSpaceOnUse" x1="0" x2="440">
          <stop stop-color="#48dff5" stop-opacity=".04"/>
          <stop offset=".65" stop-color="#48dff5" stop-opacity=".3"/>
          <stop offset="1" stop-color="#48dff5" stop-opacity=".95"/>
        </linearGradient>
        <g id="board">
          <path stroke="url(#wire)" d="M0 269h130l135 135h164 M0 350h137l54 54h74
            M0 215h144l146 146h60 M0 447h100l60-60 M0 498h86l51-51h68
            M0 756h76l45-45v-64 M0 810h84l62-62h86
            M0 864h108l73-73h135"/>
          <circle cx="435" cy="404" r="6" fill="#48dff5"/>
          <g stroke-opacity=".45">
            <circle cx="355" cy="361" r="5"/><circle cx="210" cy="447" r="5"/>
            <circle cx="121" cy="642" r="5"/><circle cx="237" cy="748" r="5"/>
            <circle cx="321" cy="791" r="5"/>
          </g>
        </g>
      </defs>
      <use href="#board"/><use href="#board" transform="translate(1080 0) scale(-1 1)"/>
    </svg>
    <header>
      ${mark}
      <h1>Samarth Sharma</h1>
      <p>AI Engineer Trainee<i></i>Full-Stack Developer</p>
    </header>`);
  // Reduce near-identical shades before writing a full-colour RGBA card.
  const compact = await sharp(await page.screenshot())
    .png({ palette: true, colours: 192, dither: 0, effort: 9 })
    .toBuffer();
  const card = await sharp(compact).ensureAlpha()
    .png({ palette: false, compressionLevel: 9 }).toBuffer();
  // Immutable assets need a new URL whenever the artwork changes.
  const id = createHash("sha256").update(card).digest("hex").slice(0, 12);
  const url = `/og/samarth-${id}.png`;
  const html = readFileSync("index.html", "utf8");
  const previous = /\/og\/samarth-[a-f0-9]{12}\.png/g;
  if (html.match(previous)?.length !== 2)
    throw Error("Expected both the Open Graph and Twitter preview URLs.");
  mkdirSync("public/og", { recursive: true });
  writeFileSync("public" + url, card);
  writeFileSync("index.html", html.replace(previous, url));
  console.log(url, card.length, "bytes");
} finally {
  await browser.close();
}
