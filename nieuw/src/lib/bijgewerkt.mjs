// Zichtbare wijzigingsdatum onder de veelgestelde vragen van de verdragspagina's.
// De datum komt uit dateModified in het schema van dezelfde pagina, zodat
// zichtbare datum en schema altijd gelijk lopen. De regel staat er alleen als
// de wijziging minder dan drie maanden oud is op het moment van bouwen; een
// oudere datum helpt bezoekers en zoekmachines niet en blijft alleen in het schema.
import { readFileSync } from 'node:fs';

const MAX_DAGEN = 92;

export function metDatum(html, paginaBestand, taal = 'en') {
  const bron = readFileSync(paginaBestand, 'utf8');
  const m = bron.match(/\\"dateModified\\":\s*\\"(\d{4}-\d{2}-\d{2})\\"/);
  if (!m) return html;
  const datum = new Date(m[1] + 'T12:00:00');
  const dagen = (Date.now() - datum.getTime()) / 86400000;
  if (dagen > MAX_DAGEN) return html;
  const tekst = taal === 'ja'
    ? `このページの最終更新日：${datum.toLocaleDateString('ja-JP', { year: 'numeric', month: 'long', day: 'numeric' })}`
    : `This page was last updated on ${datum.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}.`;
  const start = html.indexOf('<div class="faq">');
  if (start < 0) return html;
  const eind = html.indexOf('\n      </div>', start);
  if (eind < 0) return html;
  const na = eind + '\n      </div>'.length;
  return html.slice(0, na) + `\n      <p class="bijgewerkt"><time datetime="${m[1]}">${tekst}</time></p>` + html.slice(na);
}
