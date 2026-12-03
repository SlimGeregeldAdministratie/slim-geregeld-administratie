// NettoCheck: vijf vragen invullen met voorbeeldbedragen. De berekening komt per mail
// (n8n), dus de opname eindigt bij de knop zonder te versturen.
import { naar, typ, wacht, scrollNaar } from '../lib.mjs';

export const url = 'https://slim-geregeld.nl/nettocheck';

export async function speel(page) {
  await wacht(1200);
  const omzet = page.locator('#omzet');
  await scrollNaar(page, omzet);
  await typ(page, omzet, '45000');
  const schuif = page.locator('#kosten-schuif');
  await naar(page, schuif);
  const b = await schuif.boundingBox();
  await page.mouse.down();
  await page.mouse.move(b.x + b.width * 0.42, b.y + b.height / 2, { steps: 30 });
  await page.mouse.up();
  await wacht(500);
  await naar(page, page.locator('input[name=urencriterium][value=ja]'), { klik: true });
  await naar(page, page.locator('input[name=startende][value=nee]'), { klik: true });
  await scrollNaar(page, page.locator('#geen'));
  await naar(page, page.locator('#geen'), { klik: true });
  await typ(page, page.locator('#naam'), 'Voorbeeld');
  await typ(page, page.locator('#email'), 'voorbeeld@example.com');
  await naar(page, page.locator('form.nc button[type=submit]'));
  await wacht(1800);
}
