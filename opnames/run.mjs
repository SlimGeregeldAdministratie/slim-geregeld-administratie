// Gebruik: node opnames/run.mjs <scenario|alle> [uitvoermap]
// Neemt elk scenario op in 1080x1350 (LinkedIn 4:5) en maakt met ffmpeg:
//   <map>/<scenario>/<scenario>.mp4, <scenario>.gif en <scenario>.png (eerste beeld na het laden).
// Veiligheid: elk niet-GET-verzoek en al het verkeer naar n8n, Netlify Forms en analytics wordt
// geblokkeerd, zodat een opname nooit een formulier, lead of meting kan versturen.
import { chromium } from 'playwright';
import { readdirSync, mkdirSync, renameSync, rmSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CURSOR } from './lib.mjs';

const HIER = dirname(fileURLToPath(import.meta.url));
const keuze = process.argv[2] || 'alle';
const UIT = process.argv[3] || join(HIER, 'uitvoer');
const FFMPEG = process.env.FFMPEG || 'ffmpeg';
const W = 1080, H = 1350;
const BLOK = /n8n\.slim-geregeld\.nl|googletagmanager|google-analytics|analytics\.google|doubleclick|clarity\.ms|facebook|hotjar|cookiescript/i;

const alle = readdirSync(join(HIER, 'scenarios')).filter((f) => f.endsWith('.mjs')).map((f) => f.replace(/\.mjs$/, ''));
const lijst = keuze === 'alle' ? alle : keuze.split(',').map((s) => s.trim()).filter(Boolean);
for (const s of lijst) if (!alle.includes(s)) { console.error('Onbekend scenario: ' + s + ' (kies uit ' + alle.join(', ') + ')'); process.exit(1); }

const browser = await chromium.launch(process.env.CHROME_KANAAL ? { channel: process.env.CHROME_KANAAL } : {});
let fout = 0;
for (const naam of lijst) {
  const sc = await import(join(HIER, 'scenarios', naam + '.mjs'));
  const map = join(UIT, naam); rmSync(map, { recursive: true, force: true }); mkdirSync(map, { recursive: true });
  const tmp = join(map, 'tmp');
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, locale: 'nl-NL', recordVideo: { dir: tmp, size: { width: W, height: H } } });
  const t0 = Date.now();
  await ctx.route('**/*', (r) => {
    const q = r.request();
    if (q.method() !== 'GET' || BLOK.test(q.url())) return r.abort();
    return r.continue();
  });
  // cookiebanner overslaan: de opname gaat over de tool, niet over toestemming
  await ctx.addInitScript(() => { try { localStorage.setItem('sg_consent', JSON.stringify({ v: 'nee', t: Date.now() })); } catch (e) {} });
  await ctx.addInitScript(CURSOR);
  const page = await ctx.newPage();
  let start = 0;
  try {
    await page.goto(sc.url, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.addStyleTag({ content: '[class*=consent],[id*=consent],#cookiescript_injected{display:none!important}' });
    start = (Date.now() - t0) / 1000;
    await sc.speel(page);
    const duur = (Date.now() - t0) / 1000 - start;
    console.log(naam + ': ' + duur.toFixed(1) + ' s opgenomen');
  } catch (e) {
    fout++; console.error(naam + ' mislukt: ' + e.message);
  }
  await ctx.close();
  const webm = readdirSync(tmp).find((f) => f.endsWith('.webm'));
  const bron = join(map, naam + '.webm'); renameSync(join(tmp, webm), bron); rmSync(tmp, { recursive: true, force: true });
  const ss = Math.max(0, start - 0.1).toFixed(2);
  try {
    execFileSync(FFMPEG, ['-y', '-loglevel', 'error', '-ss', ss, '-i', bron, '-t', '20', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '23', '-movflags', '+faststart', '-r', '30', join(map, naam + '.mp4')]);
    execFileSync(FFMPEG, ['-y', '-loglevel', 'error', '-ss', ss, '-i', bron, '-t', '20', '-vf', 'fps=12,scale=540:-1:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4', join(map, naam + '.gif')]);
    execFileSync(FFMPEG, ['-y', '-loglevel', 'error', '-ss', (Number(ss) + 0.3).toFixed(2), '-i', bron, '-frames:v', '1', join(map, naam + '.png')]);
    rmSync(bron);
  } catch (e) {
    console.error('ffmpeg niet beschikbaar of mislukt, alleen ' + bron + ' bewaard: ' + e.message);
  }
}
await browser.close();
process.exit(fout ? 1 : 0);
