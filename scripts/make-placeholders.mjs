#!/usr/bin/env node
/** Qalereya üçün yer tutucu SVG şəkilləri yaradır (real foto olmadığı üçün). */
import { writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.join(root, "public/images");
mkdirSync(dir, { recursive: true });

const palettes = [
  ["#0b2427", "#17c3b2"],
  ["#e6f7f5", "#ff6b35"],
  ["#ff6b35", "#0b2427"],
  ["#17c3b2", "#0b2427"],
  ["#f7f7f7", "#17c3b2"],
  ["#0b2427", "#ff6b35"],
];

palettes.forEach(([a, b], i) => {
  const n = i + 1;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480" width="640" height="480" role="img" aria-label="Yumaq iş nümunəsi ${n}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${a}"/>
      <stop offset="100%" stop-color="${b}"/>
    </linearGradient>
  </defs>
  <rect width="640" height="480" fill="url(#g)"/>
  <g fill="rgba(255,255,255,0.18)">
    <circle cx="140" cy="150" r="46"/>
    <circle cx="196" cy="118" r="26"/>
    <circle cx="320" cy="120" r="34"/>
    <circle cx="372" cy="158" r="46"/>
    <circle cx="470" cy="140" r="28"/>
  </g>
  <text x="320" y="300" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="34" font-weight="700" fill="rgba(255,255,255,0.92)">Yumaq</text>
  <text x="320" y="342" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="19" fill="rgba(255,255,255,0.75)">iş nümunəsi ${n}</text>
</svg>
`;
  writeFileSync(path.join(dir, `gallery-${n}.svg`), svg);
});

console.log(`✔ ${palettes.length} yer tutucu şəkil yaradıldı: public/images/gallery-*.svg`);
