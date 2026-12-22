// Alle teksten van het avontuur. `stem` is wat de kapitein zegt; [tags] sturen alleen de stem
// en worden voor het scherm weggehaald met `schoon()`.
export const schoon = (s) => s.replace(/\[[^\]]+\]\s*/g, '').trim();

export const SYMBOLEN = [
  { id: 'ster', naam: 'ster' }, { id: 'maan', naam: 'maan' }, { id: 'vis', naam: 'vis' }, { id: 'anker', naam: 'anker' },
  { id: 'sleutel', naam: 'sleutel' }, { id: 'kroon', naam: 'kroon' }, { id: 'oog', naam: 'oog' }, { id: 'bliksem', naam: 'bliksem' },
];

// klein = 4 t/m 6 jaar, groot = 7 t/m 9 jaar. `schat`: geschikt als plek voor de schat zelf.
export const PLEKKEN = [
  { id: 'koelkast', naam: 'Koelkast', de: 'de koelkast', plak: 'Op de deur, op kinderhoogte', hint: 'Daar staan de melk en de kaas.',
    klein: '[shivering] Brrr! Ergens in dit huis staat een kast waar het altijd winter is. De melk woont er. En de kaas. Waar is die kast?',
    groot: '[curious] Ik zag een kast waar het altijd winter is. Doe je hem open, dan gaat er vanzelf een lampje aan. Doe je hem dicht, dan weet niemand of het nog brandt. Zoek daar!' },
  { id: 'wasmachine', naam: 'Wasmachine', de: 'de wasmachine', plak: 'Op de voorkant, naast het raampje', hint: 'Daar gaan je vieze kleren in.',
    klein: '[scared] Pas op, een monster! Het heeft één groot rond oog en het eet vieze sokken. Daarna draait het rondjes, tot alles schoon is.',
    groot: '[scared] In dit huis woont een zeemonster. Het drinkt emmers water, slikt sokken door en draait rond tot het beeft. En van elk paar sokken geeft het er soms maar één terug.' },
  { id: 'bank', naam: 'Bank', de: 'de bank', plak: 'Achter een kussen', hint: 'Daar kun je lekker op ploffen.', schat: 'Achter of onder de bank',
    klein: '[dreamy] Ik zoek een zacht eiland. Er liggen kussens op, en je kunt er met z\'n allen op ploffen.',
    groot: '[curious] Ik ken een eiland met armen, maar zonder handen. Het heeft een rug, maar het staat nooit op. In de kieren vind je kruimels, muntjes en soms de afstandsbediening.' },
  { id: 'kapstok', naam: 'Kapstok', de: 'de kapstok', plak: 'Op of onder een jas die laag hangt', hint: 'Wat trek je aan als het koud is?',
    klein: '[scared] Daar hangen ze! Allemaal lege mensen, zonder hoofd en zonder benen. [relieved] O wacht. Het zijn jassen! Waar hangen die?',
    groot: '[scared] Ik schrok me een hoedje. Een hele rij mannen zonder hoofd, stil tegen de muur. Ze hebben mouwen, maar geen armen. Alleen als het koud is, mogen ze mee naar buiten.' },
  { id: 'eettafel', naam: 'Eettafel', de: 'de eettafel', plak: 'Aan de onderkant van het blad, bij een hoek', hint: 'Daar staan borden op.', schat: 'Onder de eettafel, met een kleed erover',
    klein: '[playful] Het heeft vier poten, maar het kan niet lopen. En jullie eten er elke dag van! Kruip er eens onder.',
    groot: '[playful] Dit beest heeft poten, maar geen knieën. Elke avond zetten jullie borden op zijn rug, en het zegt nooit au. Kijk maar eens aan de onderkant.' },
  { id: 'boekenkast', naam: 'Boekenkast', de: 'de boekenkast', plak: 'Tussen twee boeken, half zichtbaar', hint: 'Daar staan de voorleesverhalen.',
    klein: '[whispers] Hier slapen heel veel verhalen, netjes naast elkaar. Ze worden pas wakker als je ze openslaat.',
    groot: '[whispers] Hier wonen draken, prinsessen en een paar van mijn oude vijanden. Allemaal plat, en rug aan rug. Ze maken geen geluid, tot iemand ze openslaat.' },
  { id: 'spiegel', naam: 'Spiegel', de: 'de spiegel', plak: 'Op de rand van het glas', hint: 'Daar zie je jezelf.',
    klein: '[amazed] Daar woont een kind dat alles nadoet! Steek je je tong uit, dan doet het dat ook. Waar woont dat kind?',
    groot: '[playful] Ik keek erin en zag niemand. Logisch, ik ben een spook. Maar jullie zien daar iemand die je heel goed kent. Alleen zwaait die altijd met de verkeerde hand.' },
  { id: 'douche', naam: 'Douche', de: 'de douche', plak: 'Op de buitenkant van de deur of de muur ernaast', hint: 'Daar word je nat en schoon.', schat: 'In de douche (kraan dicht!)',
    klein: '[amazed] Hier regent het binnen! Lekker warm. En daarna ruiken jullie naar shampoo.',
    groot: '[amazed] Op zee gaat het regenen wanneer de wolken zin hebben. Maar jullie hebben een hokje waar je de regen zelf aanzet. Warm nog wel! En sommige mensen gaan er zingen.' },
  { id: 'wc', naam: 'Wc', de: 'de wc', plak: 'Op de binnenkant van de deur', hint: 'Daar ga je heen als je moet plassen.', schat: 'Op de wc, naast de pot',
    klein: '[laughs] Op mijn schip deden we het gewoon overboord. Maar jullie hebben er een stoel voor, met een gat erin. En dan... whoesj!',
    groot: '[laughs] Hier zit de koning, hier zit de boef, en allebei met hun broek op hun enkels. Druk op de knop, en er komt een kleine waterval.' },
  { id: 'bed', naam: 'Bed', de: 'het bed', plak: 'Onder het kussen', hint: 'Daar slaap je.',
    klein: '[whispers] Sssst. Hier wordt elke nacht gedroomd. Er ligt een deken, en er ligt een kussen. Kijk daar maar eens onder.',
    groot: '[dreamy] Dit schip vaart elke nacht uit, met lakens in plaats van zeilen. \'s Ochtends ligt het weer precies op dezelfde plek. Voel eens onder het kussen.' },
  { id: 'schoenen', naam: 'Schoenen', de: 'de schoenen', plak: 'In een kinderschoen, half zichtbaar', hint: 'Die doe je aan je voeten.',
    klein: '[playful] Ze hebben een tong, maar ze praten niet. Ze wonen met z\'n tweeën, en jullie stoppen er je voeten in. [disgusted] Knijp je neus maar dicht!',
    groot: '[playful] Ze hebben een tong, maar ze zeggen niets. Ze hebben een neus, maar ze ruiken niets. [disgusted] Al ruik je hén soms wel. Ze gaan altijd met z\'n tweeën op reis.' },
  { id: 'televisie', naam: 'Televisie', de: 'de televisie', plak: 'Op het meubel eronder', hint: 'Daar kijk je filmpjes op.',
    klein: '[curious] Dat is een raar raam. Als het uit is, is het zwart. Als het aan is, komen er tekenfilms uit!',
    groot: '[curious] Op mijn schip keken we naar de sterren. Jullie kijken met z\'n allen naar een zwarte plaat, en maken ruzie over wie de knopjes mag vasthouden.' },
  { id: 'plant', naam: 'Plant', de: 'de plant', plak: 'Op de pot', hint: 'Hij is groen en krijgt water.',
    klein: '[curious] Hij is groen, hij woont in een pot, en hij drinkt alleen water. Praten doet hij niet. Ik heb het geprobeerd.',
    groot: '[curious] Hij woont in een pot, maar het is geen soep. Hij drinkt, maar hij heeft geen mond. En als jullie hem vergeten, laat hij van verdriet zijn blaadjes hangen.' },
  { id: 'trap', naam: 'Trap', de: 'de trap', plak: 'Op de onderste tree', hint: 'Zo kom je boven.', trap: true,
    klein: '[playful] Stap, stap, stap! Zo kom je naar boven zonder te vliegen. Kijk bij de allereerste stap. En niet rennen, matrozen!',
    groot: '[playful] Hij gaat naar boven en naar beneden, en toch staat hij altijd stil. Zoek bij de onderste. En denk erom: hier wordt niet gerend, door niemand.' },
  { id: 'voordeur', naam: 'Voordeur', de: 'de voordeur', plak: 'Op de binnenkant, op kinderhoogte', hint: 'Daar gaat de bel.',
    klein: '[excited] Ding dong! Wie is daar? Hier komt iedereen binnen die op het feestje mag.',
    groot: '[proud] Mijn schip had een loopplank. Jullie hebben een plank die rechtop staat en opendraait. Vrienden mogen erdoor, boeven niet. En als er pizza komt, rent iedereen ernaartoe.' },
  { id: 'gordijn', naam: 'Gordijn', de: 'het gordijn', plak: 'Aan de achterkant, laag', hint: 'Het hangt voor het raam.', schat: 'Achter het gordijn',
    klein: '[playful] Overdag gaan ze open, en \'s avonds gaan ze dicht. En je kunt je er heel goed achter verstoppen. Boe!',
    groot: '[excited] Ik dacht: eindelijk, zeilen! [disappointed] Maar ze hangen voor een raam, en jullie varen nergens heen. \'s Avonds hijs je ze niet, je schuift ze dicht.' },
  { id: 'prullenbak', naam: 'Prullenbak', de: 'de prullenbak', plak: 'Op de buitenkant, niet erin', hint: 'Daar gooi je papiertjes in.',
    klein: '[disgusted] Bah! Deze bak eet alles wat niemand meer wil. Bananenschillen, papiertjes, snot. Kijk aan de buitenkant. Niet erin!',
    groot: '[disgusted] Dit beest eet alleen wat jullie niet meer willen. Het klaagt nooit, maar het stinkt wel. Zoek aan de buitenkant, want in zijn buik wil je niet zijn.' },
  { id: 'deurmat', naam: 'Deurmat', de: 'de deurmat', plak: 'Onder de mat', hint: 'Daar veeg je je voeten.',
    klein: '[playful] Hier vegen jullie je voeten. Veeg, veeg, veeg! Wat zou eronder liggen?',
    groot: '[sad] Iedereen die binnenkomt, veegt zijn voeten aan hem af. En hij zegt er nooit iets van. Til hem eens op, de stakker.' },
  { id: 'kledingkast', naam: 'Kledingkast', de: 'de kledingkast', plak: 'Op de binnenkant van de deur', hint: 'Daar liggen je broeken en truien.', schat: 'Onderin de kledingkast',
    klein: '[playful] Achter deze deur wonen je broek, je trui en je onderbroek. Als het goed is, netjes opgevouwen!',
    groot: '[mischievous] Broeken op een stapel, truien in het donker, en ergens onderin die ene van oma. Achter welke deur wonen al jullie kleren?' },
  { id: 'fiets', naam: 'Fiets', de: 'de fiets', plak: 'Op het zadel', hint: 'Hij heeft twee wielen en een bel.', schat: 'In een fietstas of krat', buiten: true,
    klein: '[excited] Twee wielen, een bel, en trappen maar! Tring tring! Waar staat hij?',
    groot: '[curious] Een paard zonder hoofd. Het eet geen hooi, het hinnikt niet, het zegt alleen tring. En sta je stil zonder je voet neer te zetten, dan valt het om.' },
];

// `sec` = hoe lang een opdracht in het echt ongeveer duurt, inclusief uitleg en gegiechel.
// `timer` = de kapitein roept zelf stop. Zonder timer drukt de volwassene op Klaar.
// sec = verwachte duur. Met timer: uitleg + timer + afronding. min = minstens zoveel kinderen nodig.
export const KLUSSEN = [
  { id: 'storm', naam: 'Storm op zee', sec: 43, timer: 30, stem: '[excited] Storm op zee! Iedereen gaat op één been staan. Wie omvalt, mag meteen weer meedoen. Volhouden, tot ik stop zeg!' },
  { id: 'stil', naam: 'Vijandelijk schip', sec: 43, timer: 30, stem: '[whispers] Sssst! Er vaart een vijandelijk schip langs. Iedereen plat op de grond, en muisstil. Wie hoor ik daar lachen?' },
  { id: 'dek', naam: 'Dek schrobben', sec: 37, timer: 25, stem: '[excited] Het dek moet geschrobd! Allemaal op je knieën, en poetsen met je mouw. Harder! Ik wil mijn baard erin kunnen zien!' },
  { id: 'schip', naam: 'Maak een schip', sec: 90, min: 3, stem: '[excited] Maak samen één groot schip. Iemand is de mast, iemand is het anker, en iemand is de meeuw. Klaar? Dan roepen jullie: schip ahoi!' },
  { id: 'lied', naam: 'Zing voor de kapitein', sec: 56, timer: 45, stem: '[scared] Het is hier zo donker. Zingen jullie iets voor me? Het maakt niet uit wat, als het maar hard is!' },
  { id: 'haaien', naam: 'Haaien', sec: 35, timer: 20, stem: '[scared] De haaien komen! Niemand mag de vloer nog raken. Zoek snel een kussen of een kleed om op te staan. Vijf, vier, drie, twee, één!' },
  { id: 'rij', naam: 'Van klein naar groot', sec: 75, min: 3, stem: '[whispers] Ga op een rij staan, van klein naar groot. Maar zonder te praten! Want de papegaai luistert mee.' },
  { id: 'krab', naam: 'Krabbenloop', sec: 52, timer: 40, stem: '[playful] Laat eens zien hoe een krab loopt. Nee, zijwaarts! Allemaal naar de overkant van de kamer, en weer terug.' },
  { id: 'groet', naam: 'Geheime groet', sec: 95, min: 2, stem: '[mischievous] Een echte bemanning heeft een geheime groet. Verzin er samen een. Met je handen, met je ellebogen, of met je billen. Dat maakt mij niet uit!' },
  { id: 'kring', naam: 'Zonder handen', sec: 90, min: 3, stem: '[playful] Pak een knuffel of een sok, en ga in een kring staan. Geef hem de hele kring rond. Maar niemand mag zijn handen gebruiken!' },
  { id: 'vies', naam: 'Het allervieste', sec: 105, stem: '[curious] Vertel me eens. Wat is het allervieste dat jullie ooit gegeten hebben? Om de beurt. Ik begin: [disgusted] scheepsbeschuit, met wormen.' },
  { id: 'spook', naam: 'Spookgeluid', sec: 60, stem: '[mischievous] Wie kan het langst spoken? In één adem! Doe mij maar na. Oeoeoeoeoe!' },
  { id: 'vlot', naam: 'Bouw een vlot', sec: 103, timer: 90, stem: '[excited] Ik heb een vlot nodig! Pak kussens, en bouw er samen een. Groot genoeg voor iedereen. En niemand valt in het water!' },
  { id: 'na', naam: 'Doe mij na', sec: 87, timer: 75, min: 2, stem: '[playful] Eén matroos doet een gekke beweging voor. De rest doet hem na. En dan is de volgende aan de beurt. Ik doe ook mee!' },
  { id: 'fluister', naam: 'Doorfluisteren', sec: 100, min: 4, stem: '[whispers] Ga in een kring zitten. De kapitein van dienst fluistert iets geks in het oor van een matroos. Zo gaat het de hele kring rond. Wat komt eruit?' },
  { id: 'blauw', naam: 'Maak een zee', sec: 87, timer: 75, stem: '[moved] Ik mis de zee zo. Zoeken jullie allemaal iets blauws? Leg het hier op de grond. Dan maken we samen een zee.' },
  { id: 'dier', naam: 'Dieren raden', sec: 133, timer: 120, min: 2, stem: '[curious] Op mijn schip reisden allerlei dieren mee. Doe om de beurt een dier na, maar zonder geluid. De rest mag raden!' },
  { id: 'roei', naam: 'Roeien', sec: 59, timer: 45, stem: '[excited] Allemaal achter elkaar zitten, in één lange boot. En roeien! En één, en twee! En één, en twee! Sneller, er komt een walvis aan!' },
  { id: 'stoelen', naam: 'Stoelen tellen', sec: 80, stem: '[curious] Ik wil iets weten. Hoeveel stoelen zijn er op dit schip? Tel ze allemaal, en kom het mij vertellen. Maar wel lopen, niet rennen!' },
  { id: 'mop', naam: 'Vertel een mop', sec: 80, stem: '[playful] Ik heb al driehonderd jaar geen mop meer gehoord. Wie weet er een? Vertel hem hier, lekker hard. Slechte moppen mogen ook!' },
];

export const VERHAAL = {
  proef: '[whispers] Hallo? Is daar iemand? [excited] Ahoi! Niet schrikken, hoor. Ik schrik zelf al genoeg voor ons allemaal. Ik ben Kapitein Kraakbeen, en ik zit vast in deze telefoon!',
  intro1: '[whispers] Hallo? Is daar iemand? [excited] Ahoi! Niet schrikken, hoor. Ik schrik zelf al genoeg voor ons allemaal.',
  intro2: '[proud] Ik ben Kapitein Kraakbeen. Driehonderdtwaalf jaar oud, en al heel lang spook. Vannacht zag ik een lichtje branden. Een vuurtoren, dacht ik! Dus ik vloog erop af, en... plop. [sad] Nu zit ik vast in deze telefoon.',
  intro3: '[hopeful] Er is maar één manier om hier uit te komen. Ik heb mijn merktekens nodig. Die ben ik vannacht in jullie huis verloren, één voor één. Willen jullie ze voor me zoeken? Roep dan allemaal, zo hard als je kunt: ja, kapitein!',
  regels: '[laughs] Potverdikkie, wat een bemanning! Eén ding nog. Er wordt niet geduwd, en er wordt niet gerend op de trap. Zo. Aan het werk!',
  beurt1: '[excited] Wisselen van de wacht! Wie is de nieuwe kapitein? Kijk maar op het scherm.',
  beurt2: '[playful] Nieuwe ronde, nieuwe matrozen! Wie is er nu aan de beurt?',
  goed1: '[excited] Ja, dat is hem! Ik voel mijn tenen weer! O nee. Ik heb geen tenen.',
  goed2: '[excited] Ja, hoera! Zien jullie dat? Ik word groter!',
  goed3: '[moved] Mijn merkteken. Ach, wat heb ik je gemist.',
  goed4: '[laughs] Raak! Er kriebelt iets in mijn baard. Dat is een goed teken.',
  goed5: '[proud] Jullie zijn beter dan mijn oude bemanning. Die kon nog geen schip vinden in een badkuip.',
  goed6: '[excited] Prachtig! Nog even, en ik pas niet meer in dit ding.',
  fout1: '[thoughtful] Hmm, nee. Dat is wel een merkteken, maar niet het goede. Leg het precies terug waar het lag, en zoek verder.',
  fout2: '[playful] Nee, nee, nee. Die is het niet! Kijk nog eens heel goed naar het briefje.',
  stop1: '[excited] En... stop! Goed volgehouden, matrozen.',
  stop2: '[laughs] Stop maar! Ik lach me een kriek, en ik heb niet eens een buik.',
  zak: '[surprised] Wacht eens even. Dit merkteken zit gewoon in mijn broekzak! Dan hoeven we dat niet meer te zoeken.',
  eind1: '[excited] Dat waren ze allemaal! Ik voel het. Het glas wordt zacht! Nu moeten jullie me bevrijden. Leg allemaal één vinger op het scherm, en laat niet los!',
  eind2: '[straining] Ja... jaaa... nog heel even... niet loslaten...',
  eind3: '[shouting] Ik ben vrij! [laughs] Ik ben vrij! Ik kan mijn baard weer strekken!',
  eind4: '[warm] Een belofte is een belofte. Mijn schat is voor jullie. Luister goed naar het allerlaatste raadsel.',
  schat: '[moved] Jullie hebben mijn schat gevonden! Zo lang bewaard, en nu is hij van jullie. Eerlijk delen, hè? Dag, matrozen. En laat vannacht een lichtje aan. Dan weet ik dat jullie er nog zijn.',
};

export const REST_DOET = [
  'De rest trommelt op de knieën', 'De rest telt hardop tot dertig', 'De rest houdt de wacht en fluistert',
  'De rest doet zeegeluiden', 'De rest staat klaar als standbeeld', 'De rest zwaait met denkbeeldige vlaggen',
  'De rest roeit mee op de grond', 'De rest neuriet een zeemanslied',
];

// Elke clip die opgenomen moet worden: { id: tekst }
export function alleClips() {
  const c = {};
  for (const [k, v] of Object.entries(VERHAAL)) c[k] = v;
  for (const k of KLUSSEN) c['klus_' + k.id] = k.stem;
  for (const p of PLEKKEN) { c[`r_${p.id}_klein`] = p.klein; c[`r_${p.id}_groot`] = p.groot; }
  return c;
}
