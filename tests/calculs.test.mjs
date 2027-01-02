import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const charge = (f, noms) => new Function(fs.readFileSync(new URL('../src/js/' + f, import.meta.url), 'utf8') + `\nreturn {${noms}}`)();
const { echeance, plusMois, isoDate, versIcs, estPac } = charge('intervention/0-echeances.js', 'echeance,plusMois,isoDate,versIcs,estPac');
const { lirePasserelle } = charge('suivi/3-lecture-passerelle.js', 'lirePasserelle');
const auj = new Date(2027, 0, 1, 15);
const h = (date, type = 'Entretien annuel') => ({ date, type });

test('échéance d\'une chaudière : 12 mois après le dernier entretien', () => {
  const s = echeance({ hist: [h('15/02/2025'), h('20/01/2026'), h('01/12/2026', 'Dépannage')] }, auj);
  assert.equal(isoDate(s.prevu), '2027-01-20'); assert.equal(s.etat, 'bientot'); assert.equal(s.jours, 19);
});
test('états en retard, à jour, inconnu, sans suivi', () => {
  assert.equal(echeance({ hist: [h('31/12/2025')] }, auj).etat, 'retard');
  assert.equal(echeance({ hist: [h('01/01/2026')] }, auj).jours, 0);
  assert.equal(echeance({ hist: [h('01/12/2026')] }, auj).etat, 'ajour');
  assert.equal(echeance({ hist: [h('01/12/2026', 'Note')] }, auj).etat, 'inconnu');
  assert.equal(echeance({}, auj).etat, 'inconnu');
  assert.equal(echeance({ per: 0 }, auj).etat, 'sans');
});
test('pompe à chaleur : 24 mois ; une hybride reste à 12 mois', () => {
  assert.equal(echeance({ energie: 'PAC', hist: [h('10/06/2025')] }, auj).per, 24);
  assert.ok(!estPac({ modele: 'PAC hybride gaz' }));
  assert.ok(!estPac({ marque: 'Saunier Duval', modele: 'Isotwin Condens' }));
});
test('un rendez-vous passe devant, puis s\'efface une fois l\'entretien fait', () => {
  assert.equal(echeance({ rdv: '2027-01-08', hist: [h('01/01/2026')] }, auj).etat, 'rdv');
  assert.equal(echeance({ rdv: '2026-12-20', hist: [h('20/12/2026')] }, auj).etat, 'ajour');
});
test('fin de mois et année bissextile', () => {
  assert.equal(isoDate(plusMois(new Date(2028, 1, 29), 12)), '2029-02-28');
  assert.equal(isoDate(plusMois(new Date(2026, 7, 31), 6)), '2027-02-28');
});
test('fichier agenda : échappement et lignes de 75 octets', () => {
  const t = versIcs([{ id: 'a', date: new Date(2027, 0, 8), titre: 'Entretien Léa, Ève ; ' + 'é'.repeat(80), lieu: '', note: 'x\ny' }]);
  assert.match(t, /DTSTART;VALUE=DATE:20270108/); assert.match(t, /Léa\\, Ève \\;/); assert.match(t, /x\\ny/);
  for (const l of t.split('\r\n')) assert.ok(Buffer.byteLength(l) <= 75);
});
test('EMS-ESP : JSON simple et JSON imbriqué', () => {
  const r = lirePasserelle('{"boiler":{"curflowtemp":61.4,"rettemp":{"name":"rettemp","value":44.8},"servicecode":"6A","servicecodenumber":227,"lastcode":"--"}}');
  assert.equal(r.dep, 61.4); assert.equal(r.ret, 44.8); assert.deepEqual(r.codes, ['227', '6A']); assert.equal(r.sd, false);
});
test('ebusd : température, pression et code défaut', () => {
  const r = lirePasserelle('bai FlowTemp = 38,5;ok\nbai WaterPressure = 0.42;ok\nbai currenterror = 22;-;-;-;-');
  assert.equal(r.dep, 38.5); assert.equal(r.pre, 0.42); assert.deepEqual(r.codes, ['F.22']);
  assert.ok(!lirePasserelle('bonjour = oui').ok); assert.throws(() => lirePasserelle('{"a":'));
});

const ia = charge('guides/memoire-ia.js', 'iaNotes,iaModeles,iaPieces,iaNotices,iaPreferences');
const lot = n => JSON.parse(fs.readFileSync(new URL(`../src/data/${n}.json`, import.meta.url)));
test('assistant : notes de terrain retrouvées par code, gamme ou symptôme', () => {
  const N = [{ id: 1, m: 'Isotwin Condens', c: 'F.28', s: '', r: 'bloc gaz' }, { id: 2, m: 'Hydromotrix', c: '', s: 'claquement au démarrage', r: 'brûleur encrassé' }, { id: 3, m: 'Condens 7000i', c: '227', s: '', r: 'électrode' }];
  const t = (q, max) => ia.iaNotes(N, q, max).map(n => n.id);
  assert.deepEqual(t({ texte: 'j\'ai un F028 qui revient' }), [1]);
  assert.deepEqual(t({ texte: 'f 28 ce matin' }), [1]);
  assert.deepEqual(t({ code: '227' }), [3]);
  assert.deepEqual(t({ modele: 'Frisquet Hydromotrix 23', texte: 'bruit' }), [2]);
  assert.deepEqual(t({ texte: 'un claquement, brûleur sale ?' }), [2]);
  assert.deepEqual(t({ modele: 'Naema 2 Condens', texte: 'bonjour, la chaudière Saunier Duval est en panne' }), []);
});
test('assistant : pièces du bon modèle seulement, ou par référence', () => {
  const PD = lot('pieces'); PD.parts.forEach(p => { p.r = p[0].toLowerCase().replace(/[\s.\-/]/g, ''); });
  const L = ia.iaPieces(PD, { modele: 'Saunier Duval Isotwin Condens', texte: 'quelle électrode ?' });
  assert.ok(L.length); assert.ok(L.every(p => p.mod.every(m => /isotwin/i.test(m)))); assert.match(L[0].nom, /[ée]lectrode/i);
  assert.ok(ia.iaPieces(PD, { modele: 'Isotwin Condens', texte: 'F.28, changer l\'électrode ?' }).length, 'F.28 n\'est pas un modèle 28');
  assert.ok(ia.iaPieces(PD, { texte: 'F.28 sur une isotwin, quelle électrode ?' }).length);
  assert.equal(ia.iaPieces(PD, { texte: 'référence 0020084482 ?' })[0].ref, '0020084482');
  assert.deepEqual(ia.iaPieces(PD, { texte: 'quelle électrode pour une chaudière à condensation ?' }), []);
  assert.match(ia.iaNotices(lot('notices-par-modele'), { modele: 'Hydroconfort condensation' })[0][1], /^Hydroconfort/);
});
test('assistant : les préférences restent sous les règles de sécurité', () => {
  assert.equal(ia.iaPreferences({}), ''); assert.match(ia.iaPreferences({ nom: 'Léo', ton: 'court' }), /jamais les règles de sécurité[\s\S]*Léo[\s\S]*très courtes/);
});
