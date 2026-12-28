// Run from the repo root with "node scripts/share-card.js" to refresh the static link preview.
import { chromium } from "playwright-core";

const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1080 } });
  await page.setContent(`<!doctype html>
    <style>
      body {
        margin: 0;
        height: 100vh;
        display: grid;
        place-items: center;
        background: #000;
        color: #fff;
        font: 400 108px/1.2 "Segoe UI", sans-serif;
        text-align: center;
      }
      header::before {
        content: "";
        display: block;
        width: 96px;
        height: 5px;
        margin: 0 auto 27px;
        background: currentColor;
      }
      h1 { font: inherit; letter-spacing: -2px; margin: 0; }
      p {
        margin: 21px 0 0;
        padding-left: 6px;
        font-size: 37px;
        letter-spacing: 6px;
        color: #e5e5e5;
      }
    </style>
    <header>
      <h1>Samarth Sharma</h1>
      <p>FULL-STACK DEVELOPER</p>
    </header>`);
  await page.screenshot({ path: "public/samarth-sharma-black.png" });
} finally {
  await browser.close();
}
