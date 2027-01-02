// Chaque désignation doit mener à la bonne fiche d'explication.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const lire = f => readFileSync(new URL('../src/' + f, import.meta.url), 'utf8');
const X = {};
new Function('X', 'esc', lire('js/explications.js').replace('__DATA__("pieces-explications")', () => lire('data/pieces-explications.json')))(X, s => s);
const fiche = (d, c = 15) => { const x = X.expliquer(['', d, c, []]); return x && x.f.id + (x.lie ? '>' + x.lie.id : ''); };

test('désignations courantes et pièges', () => {
  for (const [d, a] of Object.entries({
    "Vase d' expansion 8 l": 'vase', 'Bruleur 14 kwa/electrode': 'bruleur', "Joint (jeu d electrodes) (5x)": 'joint>electrode',
    'Thermostat de sécurité src': 'srck', 'Securite surch.fumees 107°': 'surch', "Sécurité manque d' eau": 'pressostat',
    'Transf.els17 n->b': 'transf', 'Transfo 220/24v 25va': 'transfo', 'Transformateur allumage idra 3224b': 'allum',
    'Ci de codage 1458': 'codage', 'Circuit imprime': 'relais', 'Moteur v3v + clapet': 'v3v', 'Moteur pompe chauffage 1300l/h': 'pompe',
    'Echangeur sanitaire, 12 plaques': 'echplaque', 'Echangeur thermique': 'echang', 'Récupérateur de condensats': 'siphon',
    'Limiteur de debit 12 l/m': 'diaphr', 'Limiteur de temperature': 'surch', 'Kit de maintenance ii': 'kitent', 'Sonde de pression': 'capteurp', 'Kit transformation gn vers bp': 'transf', 'Kit maintien chambre hv94.28->': 'foyer',
  })) assert.equal(fiche(d), a, d);
  assert.equal(fiche('Turbine', 3), 'ventilo'); assert.equal(fiche('Turbine', 11), 'debitmetre');
  assert.equal(fiche('Azb 931'), null, 'nom incompréhensible : aucune explication inventée');
});

test('au moins 98 % des pièces expliquées, fiches complètes', () => {
  const P = JSON.parse(lire('data/pieces.json')).parts;
  assert.ok(P.filter(p => X.expliquer(p)).length / P.length > .98);
  for (const f of JSON.parse(lire('data/pieces-explications.json')).fiches) assert.ok(f.length === 9 && f.slice(4).every(t => t.length > 20), f[0]);
});
