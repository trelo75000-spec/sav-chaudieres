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
