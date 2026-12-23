// Maakt een poster.jpg bij elke eigen nieuwsvideo die er nog geen heeft en zet hem
// in content/nieuws/nieuws.json (media.poster). Google eist een thumbnail bij een
// VideoObject; zonder poster valt de site terug op het standaard deelbeeld.
// Draait in .github/workflows/nieuws-posters.yml na elke push van de LinkedIn-planner
// (n8n), en lokaal met: node scripts/nieuws-posters.mjs [contentmap]
// Vereist ffmpeg en ffprobe. Geeft op stdout het aantal nieuwe posters.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const CONTENT = process.argv[2] || 'content';
const BESTAND = join(CONTENT, 'nieuws', 'nieuws.json');
const ruw = readFileSync(BESTAND, 'utf8');
const posts = JSON.parse(ruw);
const MEDIA = /^\/nieuws\/media\/([^/]+)\/[^/]+\.mp4$/;
let nieuw = 0;

for (const p of posts) {
  const m = p.media;
  if (!m || m.type !== 'video' || m.poster || !MEDIA.test(m.src || '')) continue;
  const video = join(CONTENT, m.src);
  if (!existsSync(video)) { console.error(`video ontbreekt: ${video}`); continue; }
  const posterUrl = m.src.replace(/[^/]+\.mp4$/, 'poster.jpg');
  const poster = join(CONTENT, posterUrl);
  if (!existsSync(poster)) {
    // Frame op 1 s (de titel staat dan in beeld), bij een kortere video halverwege.
    const duur = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', video]).toString()) || 0;
    const t = duur > 2 ? 1 : duur / 2;
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(t), '-i', video, '-frames:v', '1', '-q:v', '3', poster]);
  }
  m.poster = posterUrl;
  nieuw++;
  console.error(`poster: ${posterUrl}`);
}

if (nieuw) writeFileSync(BESTAND, JSON.stringify(posts, null, 2) + (ruw.endsWith('\n') ? '\n' : ''));
console.log(nieuw);
