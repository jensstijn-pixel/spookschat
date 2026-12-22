// Kapitein Kraakbeen: een SVG die leeft. Er staat er altijd hooguit een in de pagina (vaste id's).
import { zetMond } from './geluid.js';
let bron = null, el = null, knipper = null, stemming = 'gewoon';
const MONDEN = ['dicht', 'half', 'open', 'bang', 'blij'];
export async function laadSpook() { try { const r = await fetch('img/spook.svg'); if (!r.ok) throw 0; bron = (await r.text()).replace(/<style>[\s\S]*?<\/style>/, ''); } catch { bron = ''; } }

function mond(m) {
  if (!el) return; const rust = stemming === 'bang' ? 'bang' : stemming === 'blij' ? 'blij' : 'dicht'; const wil = m === 'dicht' ? rust : m;
  for (const x of MONDEN) { const g = el.querySelector('#mond-' + x); if (g) g.style.display = x === wil ? 'inline' : 'none'; }
}
export function plaatsSpook(vak) {
  if (el && vak.contains(el)) return el;
  verwijderSpook(); const d = document.createElement('div'); d.className = 'spook-leeft'; d.innerHTML = bron; vak.append(d); el = d; zetMond(mond); mond('dicht');
  const doe = () => { if (!el) return; const lid = [...el.querySelectorAll('#ooglid-l,#ooglid-r')]; lid.forEach((l) => (l.style.opacity = 1)); setTimeout(() => lid.forEach((l) => (l.style.opacity = 0)), 130);
    const x = (Math.random() * 12 - 9).toFixed(1), y = (Math.random() * 8 - 3).toFixed(1); el.querySelectorAll('#pupil-l,#pupil-r').forEach((p) => (p.style.transform = `translate(${x}px,${y}px)`));
    knipper = setTimeout(doe, 1800 + Math.random() * 2800); };
  knipper = setTimeout(doe, 900); return d;
}
export function verwijderSpook() { clearTimeout(knipper); el?.remove(); el = null; }
export function gevoel(g) { stemming = g; if (el) { el.dataset.gevoel = g; mond('dicht'); } }
