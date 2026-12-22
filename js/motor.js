// De spelmotor: puur rekenwerk, geen scherm en geen geluid. Daardoor los te testen (test/motor.test.mjs).
import { KLUSSEN, SYMBOLEN } from './inhoud.js';

// Aannames over tempo, in seconden. Nog niet gemeten op echte feestjes: het testverslag aan het
// eind van een spel is er om deze getallen bij te stellen.
export const TEMPO = { intro: 75, ronde: 150, eind: 165, wissel: 3 };
export const DUUR = { min: 20, max: 45, stap: 5 };
const MIN_RONDES = 4;

export const aantalBriefjes = (duur) => (duur >= 30 ? 8 : 6);

export function schud(lijst, rng = Math.random) {
  const a = [...lijst];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export function maakRoute(plekken, schat, aantal, rng = Math.random) {
  const vrij = schud(plekken.filter((p) => p !== schat), rng);
  if (vrij.length < aantal) throw new Error(`te weinig plekken: ${vrij.length} van ${aantal}`);
  const sym = schud(SYMBOLEN.map((s) => s.id), rng);
  return vrij.slice(0, aantal).map((plek, i) => ({ plek, symbool: sym[i], status: 'open' }));
}

export function nieuwSpel({ route, schat, namen = [], niveau = 'klein', eind, nu, demo = false }) {
  return {
    v: 1, demo, route: route.map((r) => ({ ...r, status: 'open' })), schat, niveau, namen: [...namen], start: nu, eind,
    i: 0, fase: 'intro', beurt: null, beurten: Object.fromEntries(namen.map((n) => [n, { k: 0, z: 0 }])),
    rondeStart: null, rondes: [], klusTempo: [], gedaan: [], wachtrij: [], hints: 0, fout: 0, klaar: null,
  };
}

export const over = (s) => s.route.filter((r) => r.status === 'open').length;
export const gevonden = (s) => s.route.filter((r) => r.status !== 'open').length;

// Gemiddelde rondetijd: begint bij de aanname en schuift naar wat dit feestje laat zien.
// Uitschieters (iemand moest plassen) tellen maar deels mee, anders slaat de planning op hol.
export function rondeTijd(s) {
  const w = 1.5; const v = s.rondes.map((t) => Math.min(t, TEMPO.ronde * 2));
  return (w * TEMPO.ronde + v.reduce((a, b) => a + b, 0)) / (w + v.length);
}
export function klusFactor(s) {
  const v = s.klusTempo.map((f) => Math.min(2, Math.max(0.5, f)));
  return (2 + v.reduce((a, b) => a + b, 0)) / (2 + v.length);
}

// Klussen met een timer duren altijd even lang; de rest hangt van de groep af.
const klusDuur = (s, k) => (k.timer ? k.sec : k.sec * klusFactor(s)) + TEMPO.wissel;
export const nodig = (s) => over(s) * rondeTijd(s) + TEMPO.eind;
export const prognose = (s, nu) => {
  const klussen = s.wachtrij.reduce((a, id) => a + klusDuur(s, KLUSSEN.find((k) => k.id === id)), 0);
  return nu + (nodig(s) + klussen) * 1000;
};

function besteKlussen(s, budget, rng) {
  const kinderen = s.namen.length || 99;
  const vrij = schud(KLUSSEN.filter((k) => !s.gedaan.includes(k.id) && kinderen >= (k.min || 1)), rng).map((k) => ({ id: k.id, t: klusDuur(s, k) }));
  let best = { ids: [], fout: Math.abs(budget) };
  const probeer = (ids, som) => { const fout = Math.abs(budget - som); if (fout < best.fout - 1) best = { ids, fout }; };
  for (let a = 0; a < vrij.length; a++) {
    probeer([vrij[a].id], vrij[a].t);
    for (let b = a + 1; b < vrij.length; b++) {
      probeer([vrij[a].id, vrij[b].id], vrij[a].t + vrij[b].t);
      // Drie klussen achter elkaar alleen als er echt veel tijd over is.
      if (budget > 240) for (let c = b + 1; c < vrij.length; c++) probeer([vrij[a].id, vrij[b].id, vrij[c].id], vrij[a].t + vrij[b].t + vrij[c].t);
    }
  }
  return best.ids;
}

// Na elke ronde: hoeveel lucht zit er nog in de planning? Te veel: klussen erbij. Te weinig: een briefje eraf.
export function plan(s, nu, rng = Math.random) {
  if (s.demo) return { laatVallen: 0, klussen: s.gedaan.length ? [] : ['storm'] };
  let laatVallen = 0;
  const lucht = () => (s.eind - nu) / 1000 - nodig(s) + laatVallen * rondeTijd(s);
  const rondesGedaan = s.route.filter((r) => r.status === 'gevonden').length;
  while (lucht() < -0.6 * rondeTijd(s) && over(s) - laatVallen > 0 && rondesGedaan + over(s) - laatVallen > MIN_RONDES && laatVallen < 2) laatVallen++;
  if (laatVallen) return { laatVallen, klussen: [] };
  return { laatVallen: 0, klussen: besteKlussen(s, lucht() / (over(s) + 1), rng) };
}

// Wie is er aan de beurt? Altijd wie het minst aan bod kwam, zodat niemand wordt overgeslagen.
export function kiesBeurt(s, rng = Math.random) {
  if (!s.namen.length) return null;
  const som = (n) => s.beurten[n].k + s.beurten[n].z;
  const volgorde = schud(s.namen, rng);
  const kapitein = [...volgorde].sort((a, b) => s.beurten[a].k - s.beurten[b].k || som(a) - som(b))[0];
  const zoekers = volgorde.filter((n) => n !== kapitein).sort((a, b) => som(a) - som(b) || s.beurten[a].z - s.beurten[b].z).slice(0, 2);
  s.beurten[kapitein].k++; zoekers.forEach((n) => s.beurten[n].z++);
  return { kapitein, zoekers };
}

export function verwerkGevonden(s, nu) {
  s.route[s.i].status = 'gevonden';
  if (s.rondeStart) s.rondes.push(Math.round((nu - s.rondeStart) / 1000));
  s.rondeStart = null;
}

// Laat briefjes vervallen (achteraan beginnen) en geef terug welke dat waren.
export function laatVervallen(s, n) {
  const weg = [];
  for (let j = s.route.length - 1; j >= 0 && weg.length < n; j--) if (s.route[j].status === 'open' && j !== s.i) { s.route[j].status = 'zak'; weg.push(s.route[j]); }
  return weg;
}

export function volgendeRonde(s) {
  const j = s.route.findIndex((r) => r.status === 'open');
  if (j < 0) return false;
  s.i = j; return true;
}
