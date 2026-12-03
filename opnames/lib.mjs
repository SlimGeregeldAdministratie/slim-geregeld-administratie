// Gedeelde hulpfuncties voor de scenario's: nep-cursor (headless video toont geen muis),
// rustige muisbewegingen en typen met een menselijk tempo.

export const CURSOR = `(() => {
  if (window.__cursor) return; window.__cursor = 1;
  const c = document.createElement('div');
  c.style.cssText = 'position:fixed;left:0;top:0;width:22px;height:22px;z-index:2147483647;pointer-events:none;transform:translate(-100px,-100px);transition:transform .02s linear';
  c.innerHTML = '<svg width="22" height="22" viewBox="0 0 22 22"><path d="M3 2l14 8-6 1.6L8.4 18z" fill="#0b1220" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>';
  const zet = () => document.body && !c.isConnected && document.body.appendChild(c);
  document.addEventListener('DOMContentLoaded', zet); zet();
  addEventListener('mousemove', (e) => { c.style.transform = 'translate(' + (e.clientX - 3) + 'px,' + (e.clientY - 2) + 'px)'; }, true);
  addEventListener('mousedown', () => { c.firstChild.style.transform = 'scale(.85)'; }, true);
  addEventListener('mouseup', () => { c.firstChild.style.transform = ''; }, true);
})();`;

export const wacht = (ms) => new Promise((r) => setTimeout(r, ms));

let pos = { x: 540, y: 600 };

export async function naar(page, loc, { klik = false } = {}) {
  await loc.scrollIntoViewIfNeeded();
  await wacht(250);
  const b = await loc.boundingBox();
  if (!b) throw new Error('element niet zichtbaar');
  const x = b.x + b.width / 2, y = b.y + Math.min(b.height / 2, 22);
  const stappen = Math.max(18, Math.round(Math.hypot(x - pos.x, y - pos.y) / 14));
  await page.mouse.move(x, y, { steps: stappen });
  pos = { x, y };
  await wacht(200);
  if (klik) { await page.mouse.down(); await wacht(80); await page.mouse.up(); await wacht(250); }
}

export async function typ(page, loc, tekst) {
  await naar(page, loc, { klik: true });
  await loc.pressSequentially(tekst, { delay: 85 });
  await wacht(350);
}

export async function scrollNaar(page, loc) {
  await page.evaluate((el) => el.scrollIntoView({ behavior: 'smooth', block: 'center' }), await loc.elementHandle());
  await wacht(900);
}
