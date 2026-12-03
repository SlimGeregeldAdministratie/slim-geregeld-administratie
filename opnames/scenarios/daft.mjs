// DAFT-aanvraag: stap 1 en een deel van stap 2 invullen met duidelijk fictieve gegevens.
// Nooit versturen; run.mjs blokkeert daarnaast elk POST-verzoek en alle verkeer naar n8n.
import { naar, typ, wacht, scrollNaar } from '../lib.mjs';

export const url = 'https://slim-geregeld.nl/daft/';

export async function speel(page) {
  await wacht(500);
  const naam = page.locator('#d-naam');
  await scrollNaar(page, page.locator('#daftform'));
  await typ(page, naam, 'Jane Example');
  await typ(page, page.locator('#d-email'), 'jane@example.com');
  const nat = page.locator('#d-nationaliteit');
  await naar(page, nat);
  const opties = await nat.locator('option').evaluateAll((o) => o.map((x) => x.value).filter(Boolean));
  if (opties.length) { await nat.selectOption(opties[0]); await wacht(500); }
  await naar(page, page.locator('#d-verder'), { klik: true });
  await wacht(1200);
  await typ(page, page.locator('#d-bedrijf'), 'Example BV');
  await naar(page, page.locator('#d-kvk-done'), { klik: true });
  await naar(page, page.locator('#d-bank-done'), { klik: true });
  await naar(page, page.locator('#d-deposit-done'), { klik: true });
  await wacht(1200);
}
