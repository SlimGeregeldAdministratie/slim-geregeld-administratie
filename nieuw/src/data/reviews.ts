// Reviews en scores. De gegevens staan in reviews.json, zodat de n8n-flow
// "Site: reviews bijwerken" ze elke maand kan bijwerken zonder code te raken
// (afgesproken uitzondering op deploy-na-akkoord: alleen dat ene bestand).
// Teksten letterlijk van Google en de Moneybird-expertpagina. 'vertaling' is de
// Engelse vertaling van Google zelf; die tonen we op Engelse pagina's met het
// label "Translated by Google".
// Niet tonen (lijst 'uitgesloten' in reviews.json, de flow leest die ook):
// Serena Arendzen (partner), de anonieme Moneybird-review van 26-10-2026
// (familie), Iona Susanto (4 sterren, kanttekening), Santino Heij (gaat over
// NettoCheck, niet de dienst) en Sri Kurniati (moeder van Edwin Postma van Make
// Bouw, die zelf al een review gaf).
import data from './reviews.json';

export type Review = {
  naam: string;
  bedrijf?: string;   // alleen als het iets toevoegt aan de naam
  branche?: string;   // wat voor ondernemer, kort
  tekst: string;
  sterren: number;
  bron: 'google' | 'moneybird';
  foto?: string;
  link?: string;
  datum?: string;
  taal: 'nl' | 'en';
  vertaling?: string; // Engelse vertaling door Google, voor Engelse pagina's
};

export const google: { score: string; aantal: number; profiel: string } = data.google;
export const moneybird: { adviser: string; score: string; aantal: number; profiel: string } = data.moneybird;
export const reviews: Review[] = data.reviews as Review[];
// Plaatsing per pagina (pad, bijvoorbeeld "/tarieven/"): welke reviews vooraan
// komen. Wordt elke maand bijgewerkt door de Claude-routine "reviews plaatsen"
// (via n8n, alleen dit bestand). Ontbreekt een pagina, dan geldt de keuze in de code.
export const plaatsing: Record<string, string[]> = ((data as any).plaatsing ?? {}) as Record<string, string[]>;
// Namen die bij dezelfde persoon horen (bijvoorbeeld Google- en Moneybird-naam).
// Van zo'n groep komt per pagina maar één review in beeld.
export const zelfdePersoon: string[][] = ((data as any).zelfde_persoon ?? []) as string[][];
