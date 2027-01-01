// Modèles qui n'ont pas de liste de pièces dans l'application : nom, références et lien vers la vue éclatée.
// Usage : node scripts/modeles-complement.mjs sitemap-nomenclatures.xml
// Le plan du site est public : https://www.piecesxpress.com/sitemap-nomenclatures.xml
// Seuls les noms et les liens sont repris, jamais les listes de pièces.
import { readFileSync, writeFileSync } from 'node:fs';

const lire = f => JSON.parse(readFileSync(new URL(f, import.meta.url)));
const deja = new Set(lire('../src/data/pieces.json').models.map(m => String(m[2])));
const urls = [...readFileSync(process.argv[2], 'utf8').matchAll(/<loc>[^<]*nomenclature-(\d+)-\d+-pieces-detachees-([^<]*)\.htm/g)];

const MARQUE = [['at', /^(?:(.*?)-)?atlantic(?:-guillot|-climatisation-et-ventilation)?-(.+)$/], ['th', /^(?:(.*?)-)?thermor-(.+)$/],
  ['sd', /^(.*?)-saunier-duval-(.+)$/], ['elm', /^(.*?)-elm-leblanc-(?:bosch-)?(.+)$/], ['elm', /^(chaudiere)-elm-(.+)$/],
  ['fr', /^(.*?)-frisquet-(.+)$/], ['dk', /^(.*?)-daikin-(.+)$/]];

// Type d'appareil, ou rien quand ce n'est pas un appareil à dépanner (accessoire, ballon, radiateur…)
function type(b, t, n) {
  if (!t || /^(accessoire|bruleur|seche|poele|purificateur|preparateur|accumulateur)/.test(t) || /sauter|godin|ecoflam/.test(t)) return;
  if (b === 'dk') {
    if (t === 'ballon') return /^ekhwet/.test(n) ? 'cet' : undefined;
    return /^(e[a-z]|fwx)/.test(n) ? 'pac' : 'clim';
  }
  if (b === 'sd') {
    if (t === 'ballon') return /^magna/.test(n) ? 'cet' : undefined;
    if (/isomax/.test(n) || t === 'chaudiere') return 'v';
    if (/^chauffe-eau/.test(t)) return 'cb';
    return /^(groupe|pompe|unite)/.test(t) ? (/^sdh|^sd-/.test(n) ? 'clim' : 'pac') : undefined;
  }
  if (b === 'elm') {
    if (/ondea-pac/.test(n)) return 'cet';
    if (/^chauffe-(bain|eau-chauffe-bain)/.test(t) || /^(lm-9|ondea-lm)/.test(n)) return 'cb';
    if (t === 'chaudiere') return 'v';
    return /^(pompe|unite)/.test(t) ? (/^cl\d/.test(n) ? 'clim' : 'pac') : undefined;
  }
  if (b === 'fr') return /^(pompe|unite)/.test(t) ? 'pac' : /^hydroconfort/.test(n) ? 'v' : undefined;
  // Atlantic et Thermor
  if (/^(kit|regulation|mag-|pad-|remplissage|neutre)|^module-(pac|fioul)-?\d*$/.test(n)) return;
  if (/(calypso|odyssee|aquacosy|explorer|egeo|aeromax|airlis)/.test(n) && /^(chauffe-eau|unite)/.test(t)) return 'cet';
  if (t === 'chaudiere') return /condens(?!agaz)|naema|naia/.test(n) ? 'c' : 'v';
  if (/^(pompe|module)/.test(t)) return /^ambiance/.test(n) ? undefined : /^aoy/.test(n) ? 'clim' : 'pac';
  if (/^(unite|groupe|console)/.test(t)) return /aerolia|ixtra|^woy|^wpy/.test(n) ? 'pac' : 'clim';
}

const MOT = { et: 'et', avec: 'avec', sans: 'sans', de: 'de', pour: 'pour', sur: 'sur', robinet: 'robinet', alfea: 'Alféa', odyssee: 'Odyssée', ondea: 'Ondéa', aclea: 'Acléa', geniaair: 'GeniaAir', geniaset: 'GeniaSet',
  genia: 'Genia', magnaaqua: 'Magna Aqua', kw: 'kW', connecte: 'connecté', interieur: 'intérieur', exterieure: 'extérieure', hydraulique: 'hydraulique', hydrauliq: 'hydraulique', hydro: 'hydraulique', module: 'Module', unite: 'Unité',
  mono: 'mono', bi: 'bi', tri: 'tri', quadri: 'quadri', penta: 'penta', postes: 'postes', gainable: 'gainable', cassette: 'cassette', console: 'console', evolution: 'Evolution', inverter: 'Inverter', litres: 'litres', themaplus: 'ThemaPlus', opaliaplus: 'OpaliaPlus',
  mh: 'Module hydraulique', ue: 'Unité extérieure', iu: 'Unité intérieure', ui: 'Unité intérieure', pac: 'PAC', alf: 'Alféa', extens: 'Extensa', duo: 'Duo', eco: 'Eco', gaz: 'gaz', fioul: 'fioul', sol: 'sol', isomax: 'Isomax', neo: 'Neo', max: 'Max', tek: 'Tek', evo: 'Evo', sun: 'Sun', ciao: 'Ciao', idra: 'Idra', naia: 'Naia', suna: 'Suna', twin: 'Twin', olio: 'Olio', air: 'Air', set: 'Set', geo: 'Geo', son: 'Son', split: 'Split', nox: 'NOx', hp: 'HP', erp: 'ErP' };

function nom(b, y, s) {
  let n = s.replace(/(\d)-gt-(\d)/, '$1 > $2').replace(/-gt$/, ' >');
  const notes = [], refs = [];
  if (b === 'fr') { // numéros de série collés au nom
    const m = /^(.*?)[ -]?(\d{7})(?:(?: >|-)\s?(\d{7})| >)?(?:fr\d+)?$/.exec(n);
    if (m) { n = m[1]; notes.push(m[3] ? `n° ${m[2]} à ${m[3]}` : `à partir du n° ${m[2]}`); }
  }
  n = n.replace(/-?(depuis|avant|apres)-((?:19|20)\d\d|\d\dv\d{5})/, (_, a, d) => { notes.push(`${a === 'apres' ? 'après' : a} ${d.toUpperCase()}`); return ''; });
  n = n.replace(/-((?:19|20)\d\d)-((?:19|20)\d\d)(?=-|$)/, (_, a, d) => { notes.push(a === d ? a : `${a} à ${d}`); return ''; });
  if (b === 'sd' || b === 'elm') n = n.replace(/-(20[12]\d)$/, (_, a) => { notes.push(a); return ''; });
  if (b !== 'fr') n = n.replace(/-(\d{6}|\d{10}|\d{7}[a-z])(?=-|$)|(?<=[a-z])(0[27]\d{4}|70\d{4}|52\d{4})$/g, (_, a, c) => { refs.push((a || c).toUpperCase()); return ''; });
  if (b === 'at') n = n.replace(/^(perfinox-40\d\d)(\d{7}z)/, '$1-$2').replace(/-(c?\d{7}z?)$/, (_, a) => { refs.push(a.toUpperCase()); return ''; });
  const code = /^(aoy|asy|auy|aby|agy|ary|arx|aux|abh|aoh|amm|acm|asm|arg|sdh|e[a-z]{2,}\d|[fcr][a-z]+\d|\d)/;
  if (y === 'clim' || b === 'dk') n = n.replace(/^(a[a-z]{2})-(?=[a-z]?\d)/, '$1');
  n = n.split(/[- ]+/).filter(Boolean).map((w, i) => MOT[w] && !(w === 'bi' && y === 'v') && !(y === 'clim' && i && /^(ue|ui)$/.test(w)) ? MOT[w]
    : /^\d+w$/.test(w) ? w.slice(0, -1) + ' W' : /^\d+l$/.test(w) ? w.slice(0, -1) + ' L' : /^\d+kw$/.test(w) ? +w.slice(0, -2) + ' kW' : /^\d+(mb|mbar)$/.test(w) ? w.replace(/\D+/, '') + ' mbar'
    : w === 'r1' ? 'R1' : /\d/.test(w) || w.length < 4 || !/[aeiou]/.test(w) || /^(woy|wpy|l[a-z]{3}$|ctdr)/.test(w) || (i === 0 && code.test(w)) ? w.toUpperCase().replace(/^(CL\d{4}|GC\d{4})I/, '$1i') : w[0].toUpperCase() + w.slice(1)).join(' ')
    .replace(/R O (?=INV|RLV|\d)/, 'R/O ').replace(/\b230V\b/, '230 V').replace(/(\d) mbar (\d)B\b/, '$1 mbar $2 bar').replace(/^Unité PAC/, 'Unité extérieure PAC')
    .replace(/ 61013\b/, ' 6/10/13').replace(/ 6101316\b/, ' 6/10/13/16').replace(/ 6810\b/, ' 6/8/10').replace(/ 1316\b/, ' 13/16').replace(/^PAC O O/, 'PAC O/O').replace(/^(PAC )?TEAMAO(\d)/, '$1Teamao$2').replace(/ BAR\b/g, ' bar').replace(/ Mbar\b/g, ' mbar').replace(/ BAS NOx/, ' bas NOx').replace(/\b125 kW\b/, '12,5 kW')
    .replace(/\b(HA|SD) (\d+) (\d+)\b/, '$1 $2-$3').replace(/^(Magna Aqua \d+|Opalia [CF] \d\d|Genia Air \d+) ([123])(?= |$)/, '$1/$2').replace(/^(Genia)(Air|Set)/, '$1$2');
  n = n[0].toUpperCase() + n.slice(1);
  return [n + (notes.length ? ` (${notes.join(', ')})` : ''), refs];
}

const out = new Map();
for (const [, id, s] of urls) {
  if (deja.has(id)) continue;
  for (const [b0, re] of MARQUE) {
    const m = re.exec(s); if (!m) continue;
    const y = type(b0, m[1], m[2]); if (!y) break;
    const b = b0 === 'elm' && /^(cs\d|cl\d|aw-\d+-ors|olio|gwhc)/.test(m[2]) ? 'bosch' : b0;
    const f = b0 === 'th' && /^(console|unite-(?:cassette|gainable))/.exec(m[1]); // même nom pour plusieurs formes d'unité
    const [n, refs] = nom(b0, y, m[2] + (f ? '-' + f[1].replace('unite-', '') : '')), k = b + n.toLowerCase().replace(/[^a-z0-9]/g, '');
    const e = out.get(k) || [b, y, n, [], []];
    if (e[1] === 'v' || !e[1]) e[1] = y;
    e[3].push(+id); refs.forEach(r => e[4].includes(r) || e[4].push(r));
    out.set(k, e); break;
  }
}
const modeles = [...out.values()].sort((a, c) => a[0].localeCompare(c[0]) || a[2].localeCompare(c[2], 'fr', { numeric: true }));
const gammes = lire('./gammes-officielles.json');
writeFileSync(new URL('../src/data/modeles-complement.json', import.meta.url),
  `{"gammes":[\n${gammes.map(g => JSON.stringify(g)).join(',\n')}\n],\n"modeles":[\n${modeles.map(m => JSON.stringify(m)).join(',\n')}\n]}\n`);
const c = {}; for (const m of modeles) c[m[0] + ' ' + m[1]] = (c[m[0] + ' ' + m[1]] || 0) + 1;
console.log(modeles.length, 'modèles,', gammes.length, 'gammes', c);
