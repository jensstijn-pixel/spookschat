import { PLEKKEN, KLUSSEN, SYMBOLEN, VERHAAL, REST_DOET, schoon } from './inhoud.js';
import * as M from './motor.js';
import { laad, zeg, stil, ontgrendel, fx, vrijKlank, instel, bijBlokkade } from './geluid.js';
import { laadSpook, plaatsSpook, verwijderSpook, gevoel } from './spook.js';

const app = document.getElementById('app'), paneel = document.getElementById('paneel');
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const ic = (n, k = '') => `<svg class="lijn ${k}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const brief = (sym) => `<span class="briefje"><svg aria-hidden="true" viewBox="0 0 100 100"><use href="#i-${sym}"/></svg></span>`;
const plek = (id) => PLEKKEN.find((p) => p.id === id);
const klokVan = (min) => `${String(Math.floor((((min % 1440) + 1440) % 1440) / 60)).padStart(2, '0')}:${String(((min % 60) + 60) % 60).padStart(2, '0')}`;
const minVan = (ms) => { const d = new Date(ms); return d.getHours() * 60 + d.getMinutes(); };
const klokMs = (ms) => klokVan(minVan(ms));
const wacht = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------- Bewaren ---------- */
const SLEUTEL = 'spookschat.v1';
const standaard = () => ({ duur: 40, eind: Math.ceil((minVan(Date.now()) + 55) / 5) * 5 % 1440, namen: [], niveau: 'klein', schat: 'kledingkast',
  plekken: ['koelkast', 'wasmachine', 'kapstok', 'eettafel', 'boekenkast', 'spiegel', 'wc', 'schoenen', 'voordeur', 'plant'], route: null, hangt: [] });
let bewaard = {}; try { bewaard = JSON.parse(localStorage.getItem(SLEUTEL)) || {}; } catch {}
let opzet = { ...standaard(), ...(bewaard.opzet || {}) };
let spel = bewaard.spel || null;
let bewaartNiet = false;
const opslaan = () => { try { localStorage.setItem(SLEUTEL, JSON.stringify({ opzet, spel })); bewaartNiet = false; } catch { bewaartNiet = true; } };

/* ---------- Fases: wie een nieuwe fase start, breekt alles van de vorige af ---------- */
let beurtnr = 0; const nieuweFase = () => { stil(); clearInterval(teller); vingersUit(); return ++beurtnr; };
let teller = 0;

/* ---------- Ouderkant ---------- */
const kopbalk = (stap, terug) => `<header><button class="teruglink" data-doe="${terug}" aria-label="Terug">${ic('terug')}</button><div class="merk">${ic('stralen', 'stralen')}Spookschat${ic('stralen', 'stralen')}</div><span>${stap} / 5</span></header>
  <div class="stappen" aria-hidden="true">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= stap ? 'vol' : ''}"></i>`).join('')}</div>`;
const verder = (doe, tekst = 'Verder', uit = false) => `<div class="onder"><button class="knop door" data-doe="${doe}" ${uit ? 'disabled' : ''}>${tekst}${ic('volgende')}</button></div>`;
function ouder(id, html) { nieuweFase(); verwijderSpook(); laatLos(); document.body.className = 'licht'; themaKleur(id === 'start' ? '#def9ed' : '#f8fcf8'); app.innerHTML = `<section id="${id}" class="ouder">${html}</section>`; window.scrollTo(0, 0); }

const schermen = {
  start() {
    const loopt = spel && !spel.klaar && !spel.demo && Date.now() - spel.start < 6 * 36e5;
    ouder('start', `<h1 class="merk">${ic('stralen', 'stralen')}Spookschat${ic('stralen', 'stralen')}</h1>
      <div class="kust"><div class="spookvak"></div>${brief('ster')}</div>
      <h2>Er zit een spook in je telefoon. En een schat in je huis.</h2>
      <p>Een speurtocht voor je kinderfeestje. Geen printer, alleen plakbriefjes en een stift. En de schat wordt gevonden rond de tijd die jij kiest.</p>
      <div class="onder">${loopt ? `<button class="knop door" data-doe="hervat">Verder met de speurtocht${ic('volgende')}</button><button class="knop tweede" data-doe="opnieuw">Nieuwe klaarzetten</button>`
        : opzet.route ? `<button class="knop door" data-doe="briefjes">Verder met klaarzetten${ic('volgende')}</button><button class="knop tweede" data-doe="opnieuw">Opnieuw beginnen</button>`
        : `<button class="knop door" data-doe="tijd">Speurtocht klaarzetten${ic('volgende')}</button>`}
      <div class="duo"><button class="knop tweede" data-doe="hoor">${ic('geluid')}Hoor de kapitein</button>${loopt ? '' : `<button class="knop tweede" data-doe="demo">${ic('zoek')}Proefrondje</button>`}</div></div>`);
    plaatsSpook($('.spookvak')); gevoel('gewoon');
  },
  tijd() {
    const start = opzet.eind - opzet.duur;
    ouder('tijd', `${kopbalk(1, 'start')}<h2>Hoe laat mag de schat gevonden worden?</h2>
      <div class="klok"><button data-doe="eind" data-n="-5" aria-label="5 minuten eerder">${ic('min')}</button><output>${klokVan(opzet.eind)}</output><button data-doe="eind" data-n="5" aria-label="5 minuten later">${ic('plus')}</button></div>
      <div class="route"><img src="img/route.svg" alt=""><div class="balk"></div><div class="tijden"><span>${klokVan(start)}</span><strong>${opzet.duur} min</strong><span>${klokVan(opzet.eind)}</span></div></div>
      <div class="keuzerij" role="group" aria-label="Hoe lang duurt de speurtocht">${[20, 30, 40, 45].map((d) => `<button data-doe="duur" data-n="${d}" aria-pressed="${d === opzet.duur}">${d} min</button>`).join('')}</div>
      <p class="toelichting">Begin dan om <b>${klokVan(start)}</b>. De kapitein houdt de klok in de gaten. Gaat het te snel, dan verzint hij een extra klus. Loopt het uit, dan slaat hij iets over.</p>${verder('kinderen')}`);
  },
  kinderen() {
    ouder('kinderen', `${kopbalk(2, 'tijd')}<h2>Wie doen er mee?</h2>
      <form class="naamveld" data-form="naam"><input id="naam" maxlength="14" autocomplete="off" autocapitalize="words" enterkeyhint="done" placeholder="Naam" aria-label="Naam van een kind"><button class="toe" aria-label="Naam toevoegen">${ic('plus')}</button></form>
      <div class="namen">${opzet.namen.map((n, i) => `<button data-doe="naamweg" data-n="${i}" aria-label="${esc(n)} weghalen">${esc(n)}${ic('kruis')}</button>`).join('') || '<p>Geen zin om namen in te vullen? Dan bedenkt de kapitein zelf wie er aan de beurt is.</p>'}</div>
      <h3>Hoe oud zijn de meesten?</h3>
      <div class="keuzerij twee" role="group"><button data-doe="niveau" data-n="klein" aria-pressed="${opzet.niveau === 'klein'}">4 t/m 6 jaar</button><button data-doe="niveau" data-n="groot" aria-pressed="${opzet.niveau === 'groot'}">7 t/m 9 jaar</button></div>
      <p class="toelichting">Ieder kind krijgt een eigen beurt. De namen blijven op deze telefoon.</p>${verder('schat')}`);
  },
  schat() {
    ouder('schat', `${kopbalk(3, 'kinderen')}<h2>Waar verstop je de schat?</h2><p class="intro">Een doos of tas met de traktaties is genoeg. Zorg dat niemand hem vooraf ziet staan.</p>
      <div class="rijen" role="radiogroup">${PLEKKEN.filter((p) => p.schat).map((p) => `<button role="radio" data-doe="schatplek" data-n="${p.id}" aria-checked="${opzet.schat === p.id}">${ic(p.naam)}<span>${p.schat}</span><i class="vak">${ic('vink')}</i></button>`).join('')}</div>${verder('plekken')}`);
  },
  plekken() {
    const nodig = M.aantalBriefjes(opzet.duur), n = opzet.plekken.filter((p) => p !== opzet.schat).length;
    ouder('plekken', `${kopbalk(4, 'schat')}<h2>Waar mogen briefjes hangen?</h2>
      <div class="plekken">${PLEKKEN.map((p) => { const s = p.id === opzet.schat; return `<button data-doe="plek" data-n="${p.id}" ${s ? 'disabled' : ''} aria-pressed="${!s && opzet.plekken.includes(p.id)}">${ic(s ? 'kist' : p.naam)}${s ? 'De schat' : p.naam}<span class="vak">${ic('vink')}</span></button>`; }).join('')}</div>
      <div class="onder vast"><p class="teller ${n < nodig ? 'tekort' : ''}" aria-live="polite">${ic('vink')}<span>${n} ${n === 1 ? 'plek' : 'plekken'} gekozen, ${nodig} nodig</span></p><button class="knop door" data-doe="briefjes" ${n < nodig ? 'disabled' : ''}>Verder${ic('volgende')}</button></div>`);
  },
  briefjes() {
    const nodig = M.aantalBriefjes(opzet.duur), kan = opzet.plekken.filter((p) => p !== opzet.schat);
    if (kan.length < nodig) return schermen.plekken();
    const klopt = opzet.route && opzet.route.length === nodig && opzet.route.every((r) => kan.includes(r.plek));
    if (!klopt) { opzet.route = M.maakRoute(kan, opzet.schat, nodig); opzet.hangt = []; opslaan(); }
    const op = opzet.route.length - opzet.hangt.length;
    ouder('briefjes', `${kopbalk(5, 'plekken')}<h2>Teken en plak ${nodig} briefjes</h2><p class="intro">Plakbriefjes en een dikke stift. Mooi hoeft niet, herkenbaar wel.</p>
      <div class="lijst">${opzet.route.map((r) => { const p = plek(r.plek); return `<label><input type="checkbox" data-hangt="${r.plek}" ${opzet.hangt.includes(r.plek) ? 'checked' : ''} aria-label="${r.symbool} bij ${p.naam}">${brief(r.symbool)}<span><b>${p.naam}</b>${p.plak}</span><span class="vak">${ic('vink')}</span></label>`; }).join('')}
      <label class="kistrij"><input type="checkbox" data-hangt="schat" ${opzet.hangt.includes('schat') ? 'checked' : ''} aria-label="De schat ligt klaar">${ic('kist', 'kist')}<span><b>De schat</b>${plek(opzet.schat).schat}</span><span class="vak">${ic('vink')}</span></label></div>
      <div class="onder vast"><button class="knop door" data-doe="gereed" ${op + 1 > 0 ? 'disabled' : ''}>${op + 1 > 0 ? `Nog ${op + 1} te gaan` : 'Alles hangt'}${ic('volgende')}</button></div>`);
  },
  gereed() {
    const nu = Date.now(), rest = Math.round((eindMs() - nu) / 60000), kan = tijdKan(), voorstel = Math.ceil((minVan(nu) + opzet.duur) / 5) * 5 % 1440;
    ouder('gereed', `<header><button class="teruglink" data-doe="briefjes" aria-label="Terug">${ic('terug')}</button><div class="merk">${ic('stralen', 'stralen')}Spookschat${ic('stralen', 'stralen')}</div><span></span></header>
      <h2>Roep de kinderen maar</h2>
      <div class="klok klein"><button data-doe="eind" data-n="-5" aria-label="5 minuten eerder">${ic('min')}</button><div><small>De schat rond</small><output>${klokVan(opzet.eind)}</output></div><button data-doe="eind" data-n="5" aria-label="5 minuten later">${ic('plus')}</button></div>
      ${kan ? `<p class="mid">Het is nu ${klokMs(nu)}, dus nog ${rest} minuten.</p>` : `<div class="letop"><p>Het is nu ${klokMs(nu)}. ${rest < 0 ? 'Die tijd is al voorbij.' : rest > 55 ? `Je bent mooi op tijd. Begin rond ${klokVan(opzet.eind - opzet.duur)}, of begin nu meteen.` : 'Dat wordt te krap.'}</p><button class="knop tweede" data-doe="voorstel" data-n="${voorstel}">Maak er ${klokVan(voorstel)} van</button></div>`}
      <ul class="check"><li>${ic('geluid')}<span><b>Geluid hard.</b> <button class="link" data-doe="hoor">Test de stem</button></span></li><li>${ic('ouder')}<span><b>Jij loopt mee.</b> Zeker bij de trap en in de keuken.</span></li><li>${ic('vinger')}<span><b>Hulp nodig?</b> Houd tijdens het spel het schildje rechtsboven ingedrukt.</span></li><li id="offline">${ic('kopie')}<span><b>Even kijken</b> of alles op de telefoon staat.</span></li>${bewaartNiet ? `<li>${ic('kruis')}<span><b>Laat de app open.</b> Deze browser bewaart niets, dus na afsluiten begin je opnieuw. Staat privénavigatie aan?</span></li>` : ''}</ul>
      ${verder('begin', 'Begin de speurtocht', !kan)}`);
    offlineCheck();
  },
};
async function offlineCheck() {
  let ok = false; try { ok = !!navigator.serviceWorker?.controller && !!(await caches.match('audio/schat.mp3')) && !!(await caches.match('audio/r_fiets_groot.mp3')); } catch {}
  const li = $('#offline span'); if (li) li.innerHTML = ok ? '<b>Alles staat op de telefoon.</b> Internet is niet meer nodig.' : '<b>Houd wifi aan.</b> Nog niet alles staat op de telefoon.';
}
// De gekozen kloktijd als moment: vandaag, of net over middernacht.
const tijdKan = () => { const rest = Math.round((eindMs() - Date.now()) / 60000); return rest >= 15 && rest <= 55; };
const ververs = () => { if ($('#gereed') && !document.hidden) schermen.gereed(); };
setInterval(ververs, 30000); document.addEventListener('visibilitychange', ververs);
function eindMs() { const d = new Date(); d.setHours(0, opzet.eind, 0, 0); let t = +d; if (t < Date.now() - 6 * 36e5) t += 864e5; return t; }

/* ---------- Scherm wakker houden ---------- */
let slot = null, wilWakker = false;
async function houdWakker() { wilWakker = true; try { slot = await navigator.wakeLock?.request('screen'); } catch {} }
function laatLos() { wilWakker = false; try { slot?.release(); } catch {} slot = null; }
document.addEventListener('visibilitychange', () => { if (!document.hidden && wilWakker) houdWakker(); });
const themaKleur = (k) => $('meta[name=theme-color]').setAttribute('content', k);

/* ---------- Kinderkant ---------- */
function kind(fase, html, { licht = false, meter = true, stem = 'gewoon' } = {}) {
  const g = nieuweFase(); spel.fase = fase; opslaan(); document.body.className = licht ? 'licht' : 'donker'; themaKleur(licht ? '#def9ed' : '#052b36');
  let k = $('.kind'); if (!k) { app.innerHTML = `<section class="kind"><div class="bovenbalk"></div><div class="spookvak"></div><div class="inhoud"></div></section>`; k = $('.kind'); if (!wilWakker) houdWakker(); }
  if (k.dataset.fase !== fase) faseTijd = performance.now();
  k.dataset.fase = fase; k.classList.toggle('overdag', licht);
  const af = M.gevonden(spel), tot = spel.route.length; k.style.setProperty('--p', tot ? af / tot : 0);
  $('.bovenbalk').innerHTML = `${meter ? `<div class="meter" aria-label="${af} van ${tot} briefjes"><div>${spel.route.map((_, i) => `<i>${i < af ? ic('vink') : ''}</i>`).join('')}</div><span>${af} van ${tot}</span></div>` : '<span></span>'}<button class="schild" aria-label="Voor de volwassene: houd ingedrukt">${ic('ouder')}</button>`;
  $('.inhoud').innerHTML = html; $('.inhoud').scrollTop = 0; plaatsSpook($('.spookvak')); gevoel(stem); meet(); if (!paneel.hidden) openPaneel(); return g;
}
let faseTijd = 0;
const meet = () => { const i = $('.inhoud'); i?.classList.toggle('scrolt', i.scrollHeight > i.clientHeight + 4); };
addEventListener('resize', meet);
function groot(tekst) { const t = schoon(tekst), m = t.match(/^(.{4,44}?[.!?])\s+(.+)$/s); const lang = t.length > 125 ? ' lang' : ''; return `<h2 class="zeg${lang}">${m ? `<em>${esc(m[1])}</em> ${esc(m[2])}` : esc(t)}</h2>`; }
const nogmaals = (id) => `<button class="knop tweede" data-doe="nogmaals" data-n="${id}">${ic('opnieuw')}Nog een keer</button>`;
const door = (doe, t) => `<button class="knop door" data-doe="${doe}">${t}${ic('volgende')}</button>`;

async function faseIntro() {
  let g = 0;
  for (const id of ['intro1', 'intro2', 'intro3']) { g = kind('intro', `${groot(VERHAAL[id])}<div class="onder">${id === 'intro3' ? door('jakapitein', 'Ja, kapitein!') : `<button class="knop tweede" data-doe="introverder">Verder</button>`}</div>`, { meter: false, stem: id === 'intro1' ? 'bang' : 'gewoon' });
    const uit = await Promise.race([zeg(id), new Promise((r) => (introDoor = () => r('door')))]); if (g !== beurtnr) return; if (uit === 'door') stil(); if (id !== 'intro3') await wacht(250); if (g !== beurtnr) return; }
}
let introDoor = () => {};
async function faseRegels() { const g = kind('regels', groot(VERHAAL.regels), { meter: false, stem: 'blij' }); fx.bubbel(); await zeg('regels'); if (g === beurtnr) naarRonde(); }

const NAAMLOOS = [['Het jongste kind', 'Kies samen twee zoekers'], ['Wie jarig is of het laatst jarig was', 'Twee kinderen links daarvan'], ['Wie de langste haren heeft', 'Twee kinderen met iets blauws aan'], ['Het oudste kind', 'Twee kinderen die nog niet gezocht hebben'], ['Wie de gekste sokken aanheeft', 'Twee kinderen die nog niet gezocht hebben'], ['Wie het langst is', 'Twee kinderen die nog niet gezocht hebben'], ['Wie een huisdier heeft', 'Twee kinderen die nog niet gezocht hebben'], ['Wie het hardst kan fluisteren', 'Twee kinderen die nog niet gezocht hebben']];
function naarRonde() { if (!M.volgendeRonde(spel)) return faseEind(); spel.hints = 0; spel.beurt = M.kiesBeurt(spel); spel.rondeStart = Date.now(); faseBeurt(); }
async function faseBeurt() {
  const nr = M.gevonden(spel), b = spel.beurt || { kapitein: NAAMLOOS[nr % 8][0], los: NAAMLOOS[nr % 8][1], zoekers: [] };
  const lang = b.los ? 'zin' : b.kapitein.length > 8 ? 'smal' : '';
  const rest = spel.namen.length === 0 || spel.namen.length > 1 + b.zoekers.length;
  const g = kind('beurt', `<p class="rol">Kapitein van dienst</p><strong class="kop noor ${lang}" style="--n:${b.kapitein.length}">${ic('stralen', 'stralen')}<span>${esc(b.kapitein)}</span>${ic('stralen', 'stralen')}</strong><p class="taak">houdt de telefoon vast</p>
    ${b.los || b.zoekers.length ? `<div class="golf" aria-hidden="true">${brief('ster')}</div><p class="rol">${b.zoekers.length === 1 ? 'Zoeker' : 'Zoekers'}</p><strong class="kop zoekers ${b.los ? 'zin' : ''}">${b.los ? esc(b.los) : b.zoekers.map(esc).join(' en ')}</strong>` : ''}
    ${rest ? `<div class="trommen">${ic('trom')}${REST_DOET[nr % REST_DOET.length]}</div>` : ''}<div class="onder">${door('raadsel', 'Wij zijn klaar')}</div>`, { stem: 'blij' });
  if (nr > 0) { await zeg(nr % 2 ? 'beurt1' : 'beurt2'); } else fx.bubbel(); if (g !== beurtnr) return;
}
const raadselId = (id) => `r_${id}_${spel.niveau}`;
function hintRij(p) { const h = spel.hints; return `<div class="hint" aria-live="polite">${h === 0 ? '' : `<p>${h === 1 ? p.hint : h === 2 ? `Het begint met de <b>${p.naam[0].toUpperCase()}</b>.` : `Kijk eens bij ${p.de}.`}</p>`}</div>`; }
async function faseRaadsel(opnieuw = true) {
  const r = spel.route[spel.i], p = plek(r.plek), id = raadselId(p.id);
  const g = kind('raadsel', `${groot(p[spel.niveau])}${hintRij(p)}<div class="onder"><div class="duo">${nogmaals(id)}${spel.hints < 3 ? `<button class="knop tweede" data-doe="hint">${ic('lamp')}Hint</button>` : ''}</div>${door('kiezen', 'Gevonden!')}</div>`, { stem: /scared/.test(p[spel.niveau]) ? 'bang' : 'gewoon' });
  if (opnieuw) { await wacht(250); if (g === beurtnr) zeg(id); }
}
function faseKiezen() {
  kind('kiezen', `<h2>Wat staat er op het briefje?</h2>${spel.demo ? `<p class="proef">In dit proefrondje hangt er niets. Op dit briefje zou ${{ oog: 'een oog', ster: 'een ster' }[spel.route[spel.i].symbool]} staan.</p>` : ''}<div class="keuze n${spel.route.length}">${[...spel.route].sort((a, b) => volgordeVan(a) - volgordeVan(b)).map((r) => { const af = r.status !== 'open'; return `<button data-doe="kies" data-n="${r.symbool}" ${af ? 'disabled' : ''} aria-label="${r.symbool}${af ? ', al gevonden' : ''}">${brief(r.symbool)}${af ? `<span class="vak">${ic('vink')}</span>` : ''}</button>`; }).join('')}</div><div class="onder"><button class="knop tweede" data-doe="terugraadsel">${ic('terug')}Terug naar het raadsel</button></div>`);
}
const volgordeVan = (r) => SYMBOLEN.findIndex((s) => s.id === r.symbool);
async function kies(sym, knop) {
  if (sym !== spel.route[spel.i].symbool) { spel.fout++; opslaan(); fx.fout(); knop.classList.remove('mis'); void knop.offsetWidth; knop.classList.add('mis'); navigator.vibrate?.(60); zeg(spel.fout % 2 ? 'fout1' : 'fout2'); return; }
  M.verwerkGevonden(spel, Date.now()); navigator.vibrate?.([30, 40, 80]); faseGoed(sym);
}
async function faseGoed(sym) {
  const n = M.gevonden(spel), id = 'goed' + (((n - 1) % 6) + 1);
  const g = kind('goed', `<div class="vlieg">${brief(sym)}</div>${groot(VERHAAL[id])}<div class="onder"><button class="knop tweede" data-doe="nagoed">Verder</button></div>`, { stem: 'blij' });
  fx.goed(); await wacht(450); if (g !== beurtnr) return; await zeg(id); await wacht(350); if (g === beurtnr) naGoed();
}
function naGoed() {
  const { laatVallen, klussen } = M.plan(spel, Date.now()); spel.wachtrij = klussen; opslaan();
  if (laatVallen) return faseZak(M.laatVervallen(spel, laatVallen)); volgendeKlus();
}
async function faseZak(weg) {
  const g = kind('zak', `<div class="vlieg samen">${weg.map((r) => brief(r.symbool)).join('')}</div>${groot(VERHAAL.zak)}<div class="onder"><button class="knop tweede" data-doe="nazak">Verder</button></div>`, { stem: 'blij' });
  await zeg('zak'); await wacht(300); if (g === beurtnr) volgendeKlus();
}
function volgendeKlus() { const id = spel.wachtrij[0]; if (!id) return naarRonde(); faseKlus(id); }
async function faseKlus(id) {
  const k = KLUSSEN.find((x) => x.id === id); spel.klusStart ??= Date.now(); const sec = spel.demo ? 8 : k.timer, loopt = !!spel.klusEind;
  const g = kind('klus', `<p class="rol">Extra klus voor iedereen</p>${groot(k.stem)}${k.timer ? `<div class="ring" style="--deel:1"><b>${sec}</b></div>` : ''}<div class="onder">${loopt ? '' : nogmaals('klus_' + id)}${k.timer ? '' : door('klusklaar', 'Gelukt!')}</div>`, { stem: id === 'haaien' || id === 'lied' ? 'bang' : 'gewoon' });
  if (!loopt) { fx.bubbel(); await wacht(300); if (g !== beurtnr) return; await zeg('klus_' + id); if (g !== beurtnr || !k.timer) return; $('.onder [data-doe=nogmaals]')?.remove(); spel.klusEind = Date.now() + sec * 1000; opslaan(); }
  const eind = spel.klusEind; let vorige = sec; clearInterval(teller);
  teller = setInterval(async () => {
    const rest = Math.max(0, (eind - Date.now()) / 1000), n = Math.ceil(rest), ring = $('.ring'); if (!ring) return clearInterval(teller);
    ring.style.setProperty('--deel', rest / sec); if (n !== vorige) { vorige = n; $('b', ring).textContent = n; if (n <= 5 && n > 0) fx.tel(); }
    if (rest <= 0) { clearInterval(teller); gevoel('blij'); await zeg(spel.gedaan.length % 2 ? 'stop2' : 'stop1'); if (g === beurtnr) klusKlaar(); }
  }, 100);
}
function klusKlaar(overgeslagen = false) {
  const id = spel.wachtrij.shift(); if (id) { spel.gedaan.push(id); const k = KLUSSEN.find((x) => x.id === id); if (!overgeslagen && spel.klusStart && !k.timer) spel.klusTempo.push(+((Date.now() - spel.klusStart) / 1000 / k.sec).toFixed(2)); }
  spel.klusStart = null; spel.klusEind = null; opslaan(); volgendeKlus();
}

/* Bevrijden: tellen hoeveel vingers er tegelijk op het glas liggen. Een iPhone volgt er hoogstens vijf;
   bij de zesde breekt iOS alle aanrakingen af (pointercancel). Dat telt hier dus als 'iedereen drukt'. */
let vingerStop = null; function vingersUit() { vingerStop?.(); vingerStop = null; }
async function faseEind() {
  const raak = navigator.maxTouchPoints || 0, nodig = raak ? Math.min(spel.namen.length || 4, raak, 4) : 1;
  const g = kind('eind', `<h2>${nodig === 1 ? 'Leg een vinger op het glas.' : 'Allemaal een vinger op het glas.'} <em>Niet loslaten!</em></h2><div class="tellers" aria-hidden="true">${'<i></i>'.repeat(nodig)}</div><div class="onder nood" hidden><button class="knop tweede" data-doe="bevrijd">Lukt het niet? Tik hier</button></div><div class="sporen"></div>`, { meter: false, stem: 'bang' });
  const vak = $('.kind'), sporen = $('.sporen'), punten = new Map(); let vol = 0, piek = 0, piekTijd = 0, overvol = false, gezegd = false, vorige = performance.now(), leeft = true;
  const teken = () => { $$('.tellers i').forEach((e, i) => e.classList.toggle('aan', overvol || i < punten.size)); };
  const neer = (e) => { if (e.target.closest('.knop,.schild')) return; const d = document.createElement('span'); d.className = 'spoor'; d.style.left = e.clientX + 'px'; d.style.top = e.clientY + 'px'; sporen.append(d); punten.set(e.pointerId, d); fx.vinger(punten.size); if (punten.size >= piek) { piek = punten.size; piekTijd = performance.now(); } teken(); };
  const beweeg = (e) => { const d = punten.get(e.pointerId); if (d) { d.style.left = e.clientX + 'px'; d.style.top = e.clientY + 'px'; } };
  const op = (e) => { const d = punten.get(e.pointerId); if (!d) return; if (e.type === 'pointercancel' && piek >= Math.min(4, nodig) && performance.now() - piekTijd < 2500) overvol = true; d.remove(); punten.delete(e.pointerId); if (!punten.size) piek = 0; teken(); };
  const lus = (t) => { if (!leeft) return; const dt = Math.min(100, t - vorige); vorige = t; const goed = overvol || punten.size >= nodig;
    if (goed && !gezegd) { gezegd = true; zeg('eind2'); navigator.vibrate?.(40); }
    vol = Math.max(0, Math.min(1, vol + (goed ? dt / 4200 : -dt / 6000))); vak.style.setProperty('--druk', vol); if (vol >= 1) return bevrijd(); requestAnimationFrame(lus); };
  const rem = (e) => { if (!e.target.closest('.knop,.schild')) e.preventDefault(); }; vak.addEventListener('touchstart', rem, { passive: false }); vak.addEventListener('touchmove', rem, { passive: false });
  const af = [['pointerdown', neer], ['pointermove', beweeg], ['pointerup', op], ['pointercancel', op]]; af.forEach(([n, f]) => vak.addEventListener(n, f));
  const nood = setTimeout(() => { const n = $('.nood'); if (n) n.hidden = false; }, 24000);
  vingerStop = () => { leeft = false; clearTimeout(nood); af.forEach(([n, f]) => vak.removeEventListener(n, f)); vak.removeEventListener('touchstart', rem); vak.removeEventListener('touchmove', rem); vak.style.removeProperty('--druk'); };
  requestAnimationFrame(lus); await zeg('eind1'); if (g !== beurtnr) return;
}
async function bevrijd() {
  const g = kind('vrij', `<h2 class="zeg"><em>Ik ben vrij!</em></h2>`, { meter: false, stem: 'blij' }); vrijKlank(); fx.goed(); navigator.vibrate?.([60, 40, 60, 40, 200]);
  await wacht(700); if (g !== beurtnr) return; await zeg('eind3'); if (g !== beurtnr) return;
  const h = kind('belofte', `${groot(VERHAAL.eind4)}<div class="onder"><button class="knop tweede" data-doe="schatraadsel">Verder</button></div>`, { licht: true, meter: false, stem: 'blij' }); await zeg('eind4'); await wacht(300); if (h === beurtnr) { spel.hints = 0; faseSchat(); }
}
async function faseSchat(opnieuw = true) {
  const p = plek(spel.schat), id = raadselId(p.id);
  const g = kind('schatraadsel', `<p class="rol">Het allerlaatste raadsel</p>${groot(p[spel.niveau])}${hintRij(p)}<div class="onder"><div class="duo">${nogmaals(id)}${spel.hints < 3 ? `<button class="knop tweede" data-doe="hint">${ic('lamp')}Hint</button>` : ''}</div>${door('klaar', 'De schat!')}</div>`, { licht: true, meter: false });
  if (opnieuw) { await wacht(250); if (g === beurtnr) zeg(id); }
}
const PIRATEN = ['Golfbreker', 'Zoutneus', 'Stormvogel', 'Kwalvanger', 'Ankerknuist', 'Zeebonk', 'Haaienschrik', 'Kanonskogel', 'Wiervoet', 'Donderteen', 'Oesterkraker', 'Meeuwenoor', 'Touwklimmer', 'Kraaiennest', 'Roerdraaier', 'Zeilscheurder', 'Schelpenzoeker', 'Golvenbijter', 'Inktvinger', 'Krabbenkriebel', 'Vlaggenvanger', 'Modderlaars', 'Bliksemvlecht', 'Walvisroeper', 'Beschuitbijter'];
export function piratennamen(namen) { const op = new Set(); return namen.map((n) => { let h = 0; for (const c of n) h = (h * 31 + c.codePointAt(0)) % 9973; while (op.has(h % PIRATEN.length) && op.size < PIRATEN.length) h++; op.add(h % PIRATEN.length); return PIRATEN[h % PIRATEN.length]; }); }
async function faseKlaar() {
  spel.klaar ??= Date.now(); const pn = piratennamen(spel.namen), hoe = Math.round((spel.klaar - spel.eind) / 60000);
  const rij = spel.namen.map((n, i) => `<li><b>${pn[i]}</b><span>${esc(n)}</span></li>`).join('');
  const g = kind('klaar', `<h2><em>De schat is van jullie!</em></h2>${rij ? `<p class="rol">Jullie piratennamen</p><ul class="crew">${rij}</ul>` : ''}
    <div class="onder">${spel.demo ? `<p class="toelichting">Dat was het proefrondje. In het echt hangen er ${M.aantalBriefjes(40)} briefjes in je huis en komen er meer klussen langs.</p>${door('tijd', 'Speurtocht klaarzetten')}` : `<button class="knop door" data-doe="deel">${ic('deel')}Stuur naar de ouders</button><p class="toelichting klein">Om ${klokMs(spel.klaar)} gevonden${hoe === 0 ? ', precies op tijd' : `, ${Math.abs(hoe)} min ${hoe < 0 ? 'eerder' : 'later'} dan gekozen`}. <button class="link" data-doe="verslag">Kopieer testverslag</button></p>`}<button class="knop tweede" data-doe="einde">Naar het begin</button></div>`, { licht: true, meter: false, stem: 'blij' });
  laatLos(); await wacht(400); if (g === beurtnr) zeg('schat');
}

/* ---------- Delen: alleen piratennamen, nooit de echte namen ---------- */
async function oorkonde() {
  await document.fonts.ready; const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const x = c.getContext('2d');
  const gr = x.createLinearGradient(0, 0, 0, 1350); gr.addColorStop(0, '#def9ed'); gr.addColorStop(1, '#f8fcf8'); x.fillStyle = gr; x.fillRect(0, 0, 1080, 1350);
  const beeld = (src) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
  const [kust, spook] = await Promise.all([beeld('img/kust.svg'), beeld('img/spook.svg')]); if (kust) x.drawImage(kust, 0, 90, 1080, 872); if (spook) x.drawImage(spook, 290, 60, 500, 600);
  x.textAlign = 'center'; x.fillStyle = '#092b36'; const kop = (t, y, m) => { x.font = `750 ${m}px Fraunces, serif`; x.fillText(t, 540, y); };
  x.fillStyle = '#f8fcf8'; x.fillRect(0, 730, 1080, 620); x.fillStyle = '#092b36'; kop('Kapitein Kraakbeen', 770, 74); kop('is bevrijd!', 850, 74);
  const n = piratennamen(spel.namen); x.font = '700 38px Figtree, sans-serif'; x.fillStyle = '#006d60';
  if (n.length) { const kol = n.length > 6 ? 2 : 1, per = Math.ceil(n.length / kol), h = Math.min(56, 330 / per); n.forEach((t, i) => x.fillText(t, kol === 1 ? 540 : 300 + Math.floor(i / per) * 480, 940 + (i % per) * h)); }
  x.fillStyle = '#334e54'; x.font = '600 30px Figtree, sans-serif'; x.fillText(new Date(spel.klaar || Date.now()).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' }), 540, 1290);
  return new Promise((r) => c.toBlob(r, 'image/png'));
}
async function deel() {
  const tekst = `Vandaag zat er een spookpiraat vast in mijn telefoon. ${spel.namen.length ? `${spel.namen.length} matrozen hebben` : 'De bemanning heeft'} hem bevrijd en de schat gevonden. Vraag thuis maar naar de piratennaam!`;
  const url = location.href.split(/[?#]/)[0]; const blob = await oorkonde(), bestand = new File([blob], 'spookschat.png', { type: 'image/png' });
  try { if (navigator.canShare?.({ files: [bestand] })) return await navigator.share({ files: [bestand], text: `${tekst} ${url}` }); if (navigator.share) return await navigator.share({ text: tekst, url }); } catch (e) { if (e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'spookschat.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); try { await navigator.clipboard.writeText(`${tekst} ${url}`); melding('Plaatje bewaard, tekst gekopieerd'); } catch { melding('Plaatje bewaard'); }
}
async function verslag() {
  const s = spel, t = ['Spookschat testverslag (zonder namen)', `Kinderen: ${s.namen.length || 'niet ingevuld'}, niveau: ${s.niveau}`, `Gestart ${klokMs(s.start)}, gekozen ${klokMs(s.eind)}, gevonden ${klokMs(s.klaar)}`, `Rondes in seconden: ${s.rondes.join(', ')}`, `Klussen: ${s.gedaan.join(', ') || 'geen'} (tempo ${s.klusTempo.join(', ') || '-'})`, `Briefjes uit de broekzak: ${s.route.filter((r) => r.status === 'zak').length}, foute briefjes: ${s.fout}`].join('\n');
  try { await navigator.clipboard.writeText(t); melding('Testverslag gekopieerd'); } catch { melding('Kopiëren lukt niet op dit toestel'); }
}
let meldKlok = 0; function melding(t) { $('.melding')?.remove(); const d = document.createElement('div'); d.className = 'melding'; d.setAttribute('role', 'status'); d.textContent = t; document.body.append(d); clearTimeout(meldKlok); meldKlok = setTimeout(() => d.remove(), 2600); }

/* ---------- Ouderpaneel ---------- */
function openPaneel() {
  const f = spel.fase, r = spel.route[spel.i], zoekt = ['beurt', 'raadsel', 'kiezen'].includes(f), naStart = f !== 'eind' && !['vrij', 'belofte', 'schatraadsel', 'klaar'].includes(f), p = plek(naStart ? r.plek : spel.schat);
  paneel.innerHTML = `<div class="waas" data-doe="paneeldicht"></div><div class="blad" role="dialog" aria-modal="true" aria-label="Voor de volwassene"><h2>Voor de volwassene</h2>
    <div class="nu">${naStart ? brief(r.symbool) : ic('kist', 'kist')}<span><b>${naStart ? p.naam : 'De schat'}</b>${naStart ? p.plak : p.schat}</span></div>
    ${naStart && !spel.demo ? `<div class="klok klein"><button data-doe="speltijd" data-n="-5" aria-label="5 minuten eerder">${ic('min')}</button><div><small>De schat rond</small><output>${klokMs(spel.eind)}</output><small>In dit tempo: ${klokMs(M.prognose(spel, Date.now()))}</small></div><button data-doe="speltijd" data-n="5" aria-label="5 minuten later">${ic('plus')}</button></div>` : ''}
    <div class="acties">${zoekt ? `<button data-doe="zoekgeraakt">${ic('volgende')}Briefje kwijt? Tel het als gevonden</button>` : ''}${f === 'klus' ? `<button data-doe="klusover">${ic('volgende')}Deze klus overslaan</button>` : ''}${naStart ? `<button data-doe="naarbevrijding">${ic('vinger')}Direct naar de bevrijding</button>` : ''}
    <button data-doe="stem">${ic('geluid')}${instel.stem ? 'Stem uit, ik lees zelf voor' : 'Stem weer aan'}</button><button data-doe="stoppen">${ic('kruis')}Speurtocht stoppen</button></div><button class="knop" data-doe="paneeldicht">Terug naar het spel</button></div>`;
  paneel.hidden = false; $('.blad .knop', paneel).focus({ preventScroll: true });
}
const sluitPaneel = () => { paneel.hidden = true; paneel.innerHTML = ''; };

/* ---------- Starten en hervatten ---------- */
function begin() { if (!tijdKan()) return schermen.gereed(); spel = M.nieuwSpel({ route: opzet.route, schat: opzet.schat, namen: opzet.namen, niveau: opzet.niveau, eind: eindMs(), nu: Date.now() }); faseIntro(); }
function demo() { spel = M.nieuwSpel({ demo: true, niveau: opzet.niveau, namen: ['Noor', 'Sem', 'Yara'], schat: 'bank', eind: Date.now() + 3 * 6e4, nu: Date.now(), route: [{ plek: 'wasmachine', symbool: 'oog' }, { plek: 'koelkast', symbool: 'ster' }] }); faseIntro(); }
function hervat() { ({ intro: faseIntro, regels: faseRegels, beurt: faseBeurt, raadsel: faseRaadsel, kiezen: faseRaadsel, goed: naGoed, zak: volgendeKlus, klus: volgendeKlus, eind: faseEind, vrij: bevrijd, belofte: doe.schatraadsel, schatraadsel: faseSchat, klaar: faseKlaar }[spel.fase] || schermen.start)(); }

/* ---------- Alle knoppen op een plek ---------- */
const doe = {
  ...schermen, begin, demo, hervat, deel, verslag, bevrijd, paneeldicht: sluitPaneel, raadsel: () => faseRaadsel(), kiezen: faseKiezen, terugraadsel: () => faseRaadsel(false), jakapitein: faseRegels, introverder: () => introDoor(), nagoed: naGoed, nazak: volgendeKlus, klusklaar: () => klusKlaar(), klaar: faseKlaar,
  schatraadsel: () => { spel.hints = 0; faseSchat(); },
  einde: () => { spel = null; opzet.route = null; opzet.hangt = []; opslaan(); schermen.start(); },
  tijd() { if ($('#start') || $('.kind')) opzet.eind = standaard().eind; if (spel?.demo) spel = null; opslaan(); schermen.tijd(); },
  opnieuw() { spel = null; opzet.route = null; opzet.hangt = []; doe.tijd(); },
  async hoor() { gevoel('gewoon'); const k = $('[data-doe=hoor]'); k?.classList.add('praat'); await zeg('proef'); k?.classList.remove('praat'); },
  eind(n) { opzet.eind = (opzet.eind + +n + 1440) % 1440; opslaan(); schermen[$('.ouder').id](); }, voorstel(n) { opzet.eind = +n; opslaan(); schermen.gereed(); },
  duur(n) { opzet.duur = +n; opslaan(); schermen.tijd(); }, niveau(n) { opzet.niveau = n; opslaan(); schermen.kinderen(); },
  naamweg(n) { opzet.namen.splice(+n, 1); opslaan(); schermen.kinderen(); },
  schatplek(n) { if (n !== opzet.schat) opzet.hangt = opzet.hangt.filter((x) => x !== 'schat'); opzet.schat = n; opslaan(); schermen.schat(); },
  plek(n) { const i = opzet.plekken.indexOf(n); i < 0 ? opzet.plekken.push(n) : opzet.plekken.splice(i, 1); opslaan(); const y = scrollY; schermen.plekken(); scrollTo(0, y); },
  nogmaals: (n) => (spel.fase === 'klus' ? faseKlus(spel.wachtrij[0]) : zeg(n)), hint() { spel.hints++; opslaan(); fx.bubbel(); spel.fase === 'schatraadsel' ? faseSchat(false) : faseRaadsel(false); }, kies,
  speltijd(n) { spel.eind += +n * 6e4; opslaan(); openPaneel(); }, stem() { instel.stem = !instel.stem; stil(); openPaneel(); },
  zoekgeraakt() { sluitPaneel(); const s = spel.route[spel.i].symbool; M.verwerkGevonden(spel, Date.now()); faseGoed(s); }, klusover() { sluitPaneel(); klusKlaar(true); },
  naarbevrijding() { sluitPaneel(); spel.route.forEach((r) => { if (r.status === 'open') r.status = 'zak'; }); spel.wachtrij = []; faseEind(); },
  stoppen() { sluitPaneel(); spel = null; opslaan(); schermen.start(); },
};
document.addEventListener('click', (e) => { const k = e.target.closest('[data-doe]'); if (!k || k.disabled) return; ontgrendel();
  if (k.closest('.kind') && performance.now() - faseTijd < 350) return; // kinderen tikken dubbel
  if (!k.closest('.kind') || !k.classList.contains('door')) fx.tik(); doe[k.dataset.doe]?.(k.dataset.n, k); });
document.addEventListener('change', (e) => { const p = e.target.dataset?.hangt; if (!p) return; opzet.hangt = e.target.checked ? [...new Set([...opzet.hangt, p])] : opzet.hangt.filter((x) => x !== p); opslaan(); const y = scrollY; schermen.briefjes(); scrollTo(0, y); $(`[data-hangt="${p}"]`)?.focus({ preventScroll: true }); });
document.addEventListener('submit', (e) => { e.preventDefault(); if (e.target.dataset.form !== 'naam') return; const v = $('#naam').value.trim().replace(/\s+/g, ' '); if (v && opzet.namen.length < 12) { let n = v, i = 2; while (opzet.namen.some((x) => x.toLowerCase() === n.toLowerCase())) n = `${v} ${i++}`; opzet.namen.push(n); opslaan(); } else if (v) melding('Twaalf kinderen is het maximum'); schermen.kinderen(); $('#naam').focus(); });
// Het schildje opent pas na driekwart seconde vasthouden, zodat kinderen er niet per ongeluk in komen.
let houd = 0; document.addEventListener('pointerdown', (e) => { const s = e.target.closest('.schild'); if (!s) return; ontgrendel(); s.classList.add('vast'); houd = setTimeout(() => { s.classList.remove('vast'); openPaneel(); }, 750); });
for (const n of ['pointerup', 'pointercancel']) document.addEventListener(n, () => { if (!$('.schild.vast')) return; clearTimeout(houd); $('.schild').classList.remove('vast'); melding('Volwassene? Houd het schildje ingedrukt'); });
bijBlokkade(() => melding('Tik op het scherm voor geluid')); document.addEventListener('touchend', ontgrendel, { passive: true });
document.addEventListener('contextmenu', (e) => { if (e.target.closest('.kind')) e.preventDefault(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !paneel.hidden) sluitPaneel(); if (e.target.closest?.('.schild') && e.key === 'Enter') openPaneel(); });

// Een nieuwe versie neemt het alleen over op het startscherm, nooit midden in een speurtocht.
if ('serviceWorker' in navigator) {
  const had = !!navigator.serviceWorker.controller; let ververst = false;
  const neemOver = (w) => { if (had && w && $('#start')) w.postMessage('neem-over'); };
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !ververst && $('#start')) { ververst = true; location.reload(); } });
  navigator.serviceWorker.register('sw.js').then((r) => { neemOver(r.waiting); r.addEventListener('updatefound', () => { const w = r.installing; w?.addEventListener('statechange', () => { if (w.state === 'installed') neemOver(w); }); }); }).catch(() => {});
}
await Promise.all([laad(), laadSpook()]); schermen.start();
