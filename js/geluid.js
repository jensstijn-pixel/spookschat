// Stem en effecten. Een enkel <audio>-element, want iOS geeft alleen toestemming aan het element dat
// tijdens een tik begon te spelen. <audio> klinkt ook als de telefoon op stil staat.
const el = new Audio(); el.preload = 'auto';
const STILTE = 'data:audio/wav;base64,UklGRjQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YRAAAAAAAAAAAAAAAAAAAAAAAAAA';
let monden = null, ctx = null, vrij = null, gezegend = false, bezig = null, opMond = () => {};
export const instel = { stem: true };

export async function laad() { try { monden = await (await fetch('audio/monden.json')).json(); } catch { monden = {}; } }
export const zetMond = (f) => { opMond = f; };
let opBlok = () => {}; export const bijBlokkade = (f) => { opBlok = f; };

// Aanroepen binnen de eerste tik van de gebruiker.
export function ontgrendel() {
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
  try { ctx ??= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== 'running') ctx.resume(); } catch {}
  // Werd de stem net geblokkeerd? Dan mag hij nu, binnen deze tik, alsnog.
  if (bezig?.geblokkeerd) { const b = bezig; b.geblokkeerd = false; el.play().then(() => { if (bezig === b) { gezegend = true; clearTimeout(b.klok); b.vangnet(); mondLus(b.id); } }).catch(() => { b.geblokkeerd = true; }); }
  if (gezegend) return;
  // Een tel stilte binnen de tik: daarna mag dit element op de iPhone ook uit zichzelf praten.
  if (!bezig) { el.src = STILTE; el.play().catch(() => {}); }
  if (!vrij) fetch('audio/vrij_fx.mp3').then((r) => r.arrayBuffer()).then((b) => ctx?.decodeAudioData(b, (x) => (vrij = x))).catch(() => {});
}

function mondLus(id) {
  const m = monden?.[id]?.m; if (!m) return;
  const stap = () => { if (bezig?.id !== id) return; const v = +(m[Math.floor(el.currentTime / 0.05)] ?? 0); opMond(v < 2 ? 'dicht' : v < 5 ? 'half' : 'open'); requestAnimationFrame(stap); };
  requestAnimationFrame(stap);
}

export function stil() { if (bezig) { const b = bezig; bezig = null; clearTimeout(b.klok); el.pause(); opMond('dicht'); b.klaar(false); } }

// Belofte: true als de clip helemaal is uitgesproken, false als hij is afgebroken.
export function zeg(id) {
  stil();
  return new Promise((klaar) => {
    const mijn = { id, klaar }; bezig = mijn;
    const af = (ok) => { if (bezig !== mijn) return; bezig = null; clearTimeout(mijn.klok); opMond('dicht'); klaar(ok); };
    const duur = monden?.[id]?.d ?? 6;
    // Zonder stem (uitgezet, of geluid mag niet starten) loopt het verhaal gewoon door op leestempo.
    const lees = () => { clearTimeout(mijn.klok); mijn.klok = setTimeout(() => af(true), duur * 1000); };
    if (!instel.stem) return lees();
    el.onended = () => af(true); el.onerror = lees;
    el.src = `audio/${id}.mp3`;
    mijn.vangnet = () => { mijn.klok = setTimeout(() => af(true), (duur + 6) * 1000); }; mijn.vangnet(); // als 'ended' nooit komt
    el.play().then(() => { gezegend = true; mondLus(id); }).catch((e) => { if (bezig !== mijn) return; lees(); if (e?.name === 'NotAllowedError') { mijn.geblokkeerd = true; opBlok(); } });
  });
}

function toon(freq, van, lang, { type = 'sine', vol = 0.16, naar = freq } = {}) {
  if (!ctx) return; const t = ctx.currentTime + van, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(naar, t + lang);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + lang);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + lang + 0.02);
}
export const fx = {
  tik: () => toon(620, 0, 0.07, { vol: 0.06 }),
  bubbel: () => { toon(260, 0, 0.16, { naar: 620, vol: 0.1 }); toon(330, 0.12, 0.16, { naar: 820, vol: 0.08 }); },
  goed: () => [523, 659, 784, 1047].forEach((f, i) => toon(f, i * 0.09, 0.42, { type: 'triangle' })),
  fout: () => { toon(210, 0, 0.2, { type: 'triangle', naar: 150 }); toon(160, 0.17, 0.3, { type: 'triangle', naar: 105 }); },
  tel: () => toon(880, 0, 0.09, { vol: 0.09 }),
  vinger: (n) => toon(330 * 1.189 ** n, 0, 0.3, { type: 'triangle', vol: 0.12 }),
};
// Loopt via WebAudio: de finale start door vasthouden, en dat telt op de iPhone niet als tik voor een nieuw <audio>-element.
export function vrijKlank() { if (!ctx || !vrij) return; const b = ctx.createBufferSource(), g = ctx.createGain(); b.buffer = vrij; g.gain.value = 0.7; b.connect(g).connect(ctx.destination); b.start(); }
