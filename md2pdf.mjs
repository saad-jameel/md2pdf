#!/usr/bin/env node
// Core converter shared by the bash and PowerShell wrappers.
// Usage: node md2pdf.mjs [--force] [--landscape|--portrait] --out <folder> <file.md> [more.md ...]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));

let out = null;
let force = false;
let orientation = 'auto';   // auto: landscape only if the document has a table with 6+ columns
const files = [];
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--out') out = argv[++i];
  else if (a === '--force') force = true;
  else if (a === '--landscape') orientation = 'landscape';
  else if (a === '--portrait') orientation = 'portrait';
  else files.push(a);
}

if (!out || files.length === 0) {
  console.error('Usage: md2pdf.mjs [--force] --out <folder> <file.md> [...]');
  process.exit(2);
}

const mod = await import('md-to-pdf');
const mdToPdf = mod.mdToPdf ?? mod.default?.mdToPdf ?? mod.default;

fs.mkdirSync(out, { recursive: true });

// On Windows, reuse the installed Chrome/Edge instead of downloading Chromium.
// Override with PUPPETEER_EXECUTABLE_PATH.
function findBrowser() {
  if (process.env.PUPPETEER_EXECUTABLE_PATH) return process.env.PUPPETEER_EXECUTABLE_PATH;
  if (process.platform !== 'win32') return undefined;
  const pf = process.env['ProgramFiles'] ?? 'C:\\Program Files';
  const pf86 = process.env['ProgramFiles(x86)'] ?? 'C:\\Program Files (x86)';
  const local = process.env['LOCALAPPDATA'] ?? '';
  return [
    `${pf}\\Google\\Chrome\\Application\\chrome.exe`,
    `${pf86}\\Google\\Chrome\\Application\\chrome.exe`,
    `${local}\\Google\\Chrome\\Application\\chrome.exe`,
    `${pf86}\\Microsoft\\Edge\\Application\\msedge.exe`,
    `${pf}\\Microsoft\\Edge\\Application\\msedge.exe`,
  ].find((p) => fs.existsSync(p));
}
const executablePath = findBrowser();

const options = {
  stylesheet: [path.join(here, 'md2pdf.css')],
  pdf_options: {
    format: 'A4',
    printBackground: true,
    margin: { top: '15mm', bottom: '15mm', left: '10mm', right: '10mm' },
  },
  // Needed when Chromium runs as root or inside WSL/containers.
  launch_options: { args: ['--no-sandbox'], ...(executablePath && { executablePath }) },
};

// Widest table in a markdown file = widest header-separator row, e.g. |---|:--:|---|
function widestTable(text) {
  let widest = 0;
  for (const line of text.split(/\r?\n/)) {
    if (!/^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(line)) continue;
    widest = Math.max(widest, line.split('|').filter((c) => c.trim() !== '').length);
  }
  return widest;
}

let failed = 0;
for (const src of files) {
  const name = path.basename(src).replace(/\.md$/i, '.pdf');
  const dest = path.join(out, name);
  if (!fs.existsSync(src)) {
    console.error(`MISSING  ${src}`);
    failed++;
    continue;
  }
  if (!force && fs.existsSync(dest) && fs.statSync(dest).mtimeMs >= fs.statSync(src).mtimeMs) {
    console.log(`skip     ${name}  (PDF is newer than the .md; use --force to redo)`);
    continue;
  }
  try {
    const wide = orientation === 'auto' && widestTable(fs.readFileSync(src, 'utf8')) >= 6;
    const land = orientation === 'landscape' || wide;
    await mdToPdf({ path: src }, { ...options, pdf_options: { ...options.pdf_options, landscape: land }, dest });
    console.log(`ok       ${dest}  (${land ? 'landscape' : 'portrait'}${wide ? ', wide table' : ''})`);
  } catch (e) {
    console.error(`FAILED   ${src}: ${e.message}`);
    failed++;
  }
}
process.exit(failed ? 1 : 0);
