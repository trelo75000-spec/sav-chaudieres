// Parcours complets dans Chromium. Ignorés si Playwright n'est pas installé.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { serveur } from '../scripts/serve.mjs';
let pw; for (const d of [import.meta.url, '/']) try { pw ??= createRequire(d)('playwright'); } catch {}
const opt = { skip: !pw && 'Playwright absent' };
let nav, url;
before(async () => { if (!pw) return; await new Promise(r => serveur.listen(0, r)); url = `http://localhost:${serveur.address().port}/`; nav = await pw.chromium.launch(); });
after(async () => { await nav?.close(); serveur.close(); });
const ouvrir = async (o = {}) => { const c = await nav.newContext({ viewport: { width: 390, height: 840 }, locale: 'fr-FR', ...o }); const p = await c.newPage(); p.erreurs = []; p.on('pageerror', e => p.erreurs.push(e.message)); await p.goto(url); return p; };
const fr = j => { const d = new Date(); d.setDate(d.getDate() + j); return d.toLocaleDateString('fr-FR'); };

test('recherche d\'un code et ouverture de toutes les rubriques sans erreur', opt, async () => {
  const p = await ouvrir();
  await p.fill('#e_q', 'F28'); await p.waitForSelector('#e_res details.code');
  for (const v of ['codes', 'parc', 'outils', 'diag', 'ia', 'interv', 'entretiens', 'mesures', 'pac', 'calculs', 'normes', 'pieces', 'stock', 'thermostats', 'cours', 'procedures', 'methodes', 'notices', 'marque-elm']) {
    await p.evaluate(h => { location.hash = h; }, v); await p.waitForTimeout(40);
    const [w, n] = await p.evaluate(() => [document.documentElement.scrollWidth, document.querySelectorAll('[data-v]:not([hidden])').length]);
    assert.ok(n, v + ' vide'); assert.ok(w <= 390, `${v} déborde : ${w}`);
  }
  assert.deepEqual(p.erreurs, []);
});

test('pièce retrouvée avec une partie de sa référence', opt, async () => {
  const p = await ouvrir(); p.setDefaultTimeout(5000); await p.evaluate(() => { location.hash = 'pieces'; });
  const cherche = async q => { await p.fill('#pq', q); await p.waitForTimeout(300); return p.locator('#plist .r').allInnerTexts(); };
  const milieu = await cherche('844'); // 3 chiffres au milieu de 0020084482
  assert.ok(milieu.length && milieu.every(r => r.includes('844')));
  assert.match((await cherche('084'))[0], /084/, 'les références passent avant les modèles');
  assert.match(await p.innerText('#pcount'), /références contiennent « 084 »/);
  assert.equal((await cherche('84-48'))[0].includes('8448'), true);
  assert.equal(await p.innerText('#plist .r mark >> nth=0'), '8448');
  assert.equal((await cherche('0020084482'))[0], '0020084482');
  assert.ok((await cherche('électrode isotwin')).length);
  // Même recherche dans la fiche d'un appareil
  await p.evaluate(() => { location.hash = 'marque-sd'; });
  await p.evaluate(() => { const b = [...document.querySelectorAll('[data-go^="app-v"]')][0]; b.click(); });
  await p.click('[data-tab=pie]');
  const r = (await p.innerText('#d_pl .r >> nth=0')).slice(3, 6);
  await p.fill('#d_pq', r);
  assert.equal(await p.innerText('#d_pl .r mark >> nth=0'), r);
  assert.deepEqual(p.erreurs, []);
});

test('entretien en retard, attestation, échéance remise à jour', opt, async () => {
  const p = await ouvrir();
  await p.evaluate(h => localStorage.setItem('dc-cli', JSON.stringify([
    { id: 'c1', nom: 'Client <b>A</b>', tel: '01 02 03 04 05', apps: [{ id: 'a1', marque: 'Saunier Duval', modele: 'Isotwin', loc: 'Cuisine', hist: [{ date: h, type: 'Entretien annuel' }] }] },
    { id: 'c2', nom: 'Client B', apps: [{ id: 'a2', marque: 'Atlantic', modele: 'Alfea', hist: [] }] }])), fr(-400));
  await p.goto(url + '#entretiens'); await p.reload();
  assert.match(await p.innerText('#en_n'), /1\s*En retard/);
  assert.match(await p.innerText('#en_l'), /Client <b>A<\/b>/);
  await p.click('[data-a=a1] [data-en=att]');
  assert.equal(await p.inputValue('#a_last'), fr(-400)); assert.equal(await p.inputValue('#a_loc'), 'Cuisine');
  await p.selectOption('#a_cli', 'c2');
  assert.equal(await p.inputValue('#a_last'), '', 'la date du client précédent ne doit pas rester');
  await p.selectOption('#a_cli', 'c1'); await p.click('#a_save');
  await p.evaluate(() => { location.hash = 'entretiens'; });
  await p.waitForFunction(() => /1\s*À jour/.test(document.getElementById('en_n').innerText));
  await p.click('[data-a=a2] summary'); const d = new Date(); d.setDate(d.getDate() + 5);
  await p.fill('[data-a=a2] [data-k=rdv]', d.toISOString().slice(0, 10));
  assert.match(await p.innerText('#en_n'), /1\s*Rendez-vous pris/);
  const [f] = await Promise.all([p.waitForEvent('download'), p.click('#en_ics')]); assert.equal(f.suggestedFilename(), 'entretiens.ics');
  assert.deepEqual(p.erreurs, []);
});

test('mesures : code ouvert dans les fiches, relevé reporté au rapport', opt, async () => {
  const p = await ouvrir(); await p.evaluate(() => { location.hash = 'mesures'; });
  await p.fill('#me_raw', 'bai FlowTemp = 38.5;ok\nbai WaterPressure = 0.4;ok\nbai currenterror = 22;-'); await p.click('#me_go');
  assert.match(await p.innerText('#me_a'), /Code F\.22/);
  await p.click('#me_rap'); assert.equal(await p.inputValue('#r_peau'), '0.4'); assert.equal(await p.inputValue('#r_code'), 'F.22');
  await p.evaluate(() => { location.hash = 'mesures'; }); await p.click('[data-mc]');
  assert.match(await p.innerText('#list'), /F\.22/); assert.deepEqual(p.erreurs, []);
});

test('hors ligne après une première visite', opt, async () => {
  const p = await ouvrir(); await p.evaluate(() => navigator.serviceWorker.ready);
  await p.context().setOffline(true); await p.reload();
  await p.fill('#e_q', 'EA'); await p.waitForSelector('#e_res details.code'); assert.deepEqual(p.erreurs, []);
});

test('assistant IA : sans clé, réponse en continu, clé refusée', opt, async () => {
  const p = await ouvrir({ serviceWorkers: 'block' }); await p.evaluate(() => { location.hash = 'ia'; });
  await p.fill('#ai_q', 'F.28 au démarrage'); await p.click('#ai_send');
  await p.waitForFunction(() => /clé API/.test(document.getElementById('ai_msg').textContent));
  let corps, refus = false; const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
  await p.route('https://api.anthropic.com/**', r => {
    if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 200, headers: cors });
    if (refus) return r.fulfill({ status: 401, headers: cors, contentType: 'application/json', body: '{"type":"error","error":{"type":"authentication_error","message":"invalid"}}' });
    corps = r.request().postDataJSON();
    const ev = [{ type: 'message_start', message: { id: 'm', type: 'message', role: 'assistant', model: corps.model, content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 1, output_tokens: 1 } } }, { type: 'content_block_start', index: 0, content_block: { type: 'text', text: '' } }, { type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text: 'Contrôler ' } }, { type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text: 'le gaz.' } }, { type: 'content_block_stop', index: 0 }, { type: 'message_delta', delta: { stop_reason: 'end_turn', stop_sequence: null }, usage: { output_tokens: 5 } }, { type: 'message_stop' }];
    return r.fulfill({ status: 200, headers: cors, contentType: 'text/event-stream', body: ev.map(e => `event: ${e.type}\ndata: ${JSON.stringify(e)}\n\n`).join('') });
  });
  await p.fill('#ia_key', 'sk-ant-essai-0123456789'); await p.click('#ia_save');
  await p.fill('#ai_q', 'F.28 au démarrage'); await p.click('#ai_send');
  await p.waitForFunction(() => /Contrôler le gaz\./.test(document.getElementById('chat').lastChild.textContent));
  assert.match(JSON.stringify(corps.messages), /Allumage infructueux/, 'les fiches de l\'application accompagnent la question');
  assert.equal(corps.model, 'claude-opus-5-6', 'Précis par défaut'); assert.equal(corps.fallbacks, 'default');
  await p.click('[data-iam=eco]'); await p.fill('#ai_q', 'question simple'); await p.click('#ai_send');
  await p.waitForFunction(() => document.querySelectorAll('#chat .a').length === 3 && /le gaz\./.test(document.getElementById('chat').lastChild.textContent));
  assert.equal(corps.model, 'claude-haiku-5-5'); assert.ok(!('fallbacks' in corps));
  await p.reload(); assert.equal(await p.getAttribute('[data-iam=eco]', 'aria-pressed'), 'true', 'choix gardé');
  refus = true; await p.fill('#ai_q', 'encore'); await p.click('#ai_send');
  await p.waitForFunction(() => /Clé API refusée/.test(document.getElementById('ai_msg').textContent)); assert.deepEqual(p.erreurs, []);
});

test('partage : lien envoyé au téléphone, copie et QR code', opt, async () => {
  const p = await ouvrir({ permissions: ['clipboard-read', 'clipboard-write'] });
  await p.addInitScript(() => { navigator.share = async d => { window.partage = d; }; });
  await p.goto(url + '#outils'); await p.reload();
  const lien = 'https://trelo75000-spec.github.io/sav-chaudieres/';
  await p.click('#pa_s'); assert.equal(await p.evaluate(() => window.partage.url), lien);
  await p.click('#pa_c'); await p.waitForFunction(() => /copié/.test(document.getElementById('pa_m').textContent));
  assert.equal(await p.evaluate(() => navigator.clipboard.readText()), lien);
  assert.ok(await p.locator('.qr svg').isVisible()); assert.deepEqual(p.erreurs, []);
});

test('modèles ajoutés : identifiants uniques, recherche par nom et référence, fiche', opt, async () => {
  const p = await ouvrir();
  const { gammes, modeles } = JSON.parse(readFileSync(new URL('../src/data/modeles-complement.json', import.meta.url)));
  // Chaque modèle de la liste a sa propre fiche, et toutes les fiches s'ouvrent
  const r = await p.evaluate(() => { const D = Object.values(window.__X.t.DEV); return { n: D.filter(d => d.kind === 'n').length, sans: D.filter(d => !d.h || !d.cp).length }; });
  assert.deepEqual(r, { n: gammes.length + modeles.length, sans: 0 });
  // Une génération ne prend pas les codes d'une autre
  assert.equal(await p.evaluate(() => Object.values(window.__X.t.DEV).filter(d => d.kind === 'n' && /^(Perfinox|Effinox) (Condens|\d{2,4} )/.test(d.n) && window.__X.t.codesOf(d).length).length), 0);
  await p.fill('#e_q', 'ftxm35r'); await p.waitForSelector('#e_res [data-go^="app-"]');
  await p.click('#e_res [data-go^="app-"]'); await p.click('[data-tab=vue]');
  assert.match(await p.getAttribute('#d_c a.lk', 'href'), /nomenclature\.php\?index=\d+/);
  await p.click('[data-tab=code]'); assert.match(await p.innerText('#d_c'), /Codes rattachés par génération/);
  for (const t of ['diag', 'not', 'pie', 'son', 'reg', 'ent']) await p.click(`[data-tab=${t}]`);
  await p.evaluate(() => { location.hash = 'accueil'; }); await p.click('[data-ref]:visible');
  await p.fill('#ref_q', '0010031695'); await p.waitForSelector('#ref_r [data-go]');
  assert.match(await p.innerText('#ref_r'), /GeniaAir Max HA 8-6/);
  for (const m of ['th', 'dk', 'at', 'bosch']) { await p.evaluate(h => { location.hash = h; }, 'marque-' + m); await p.waitForFunction(() => /Autres modèles/.test(document.getElementById('l_l').textContent)); }
  await p.evaluate(() => { location.hash = 'type-cb'; }); await p.fill('#l_q', 'opalia'); await p.waitForFunction(() => /Opalia/.test(document.getElementById('l_l').textContent));
  assert.deepEqual(p.erreurs, []);
});

test('assistant personnel : nom, note réutilisée, conversation reprise, sauvegarde', opt, async () => {
  const p = await ouvrir({ serviceWorkers: 'block' }); p.setDefaultTimeout(5000);
  await p.evaluate(() => { localStorage.setItem('dc-ia-cle', 'sk-ant-essai-0123456789'); location.hash = 'ia'; });
  const corps = []; const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
  await p.route('https://api.anthropic.com/**', r => {
    if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 200, headers: cors });
    const c = r.request().postDataJSON(); corps.push(c);
    const ev = [{ type: 'message_start', message: { id: 'm', type: 'message', role: 'assistant', model: c.model, content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 1, output_tokens: 1 } } }, { type: 'content_block_start', index: 0, content_block: { type: 'text', text: '' } }, { type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text: 'Réponse ' + corps.length } }, { type: 'content_block_stop', index: 0 }, { type: 'message_delta', delta: { stop_reason: 'end_turn', stop_sequence: null }, usage: { output_tokens: 1 } }, { type: 'message_stop' }];
    return r.fulfill({ status: 200, headers: cors, contentType: 'text/event-stream', body: ev.map(e => `event: ${e.type}\ndata: ${JSON.stringify(e)}\n\n`).join('') });
  });
  const demander = async q => { const n = corps.length + 1; await p.fill('#ai_q', q); await p.click('#ai_send'); await p.waitForFunction(n => !document.getElementById('ai_send').disabled && document.getElementById('chat').textContent.includes('Réponse ' + n), n); };
  await p.fill('#ip_nom', 'Léo <i>'); await p.check('#ip_tu'); assert.equal(await p.innerText('#ia_titre'), 'Léo <i>');
  await p.fill('#ex_m', 'Isotwin Condens'); await p.fill('#ex_c', 'F.28'); await p.click('#ex_ok'); assert.match(await p.innerText('#ex_msg'), /résolu/);
  await p.fill('#ex_r', 'siphon bouché <b>'); await p.click('#ex_ok'); assert.match(await p.innerText('#ex_n'), /1/);
  await p.reload(); assert.equal(await p.innerText('#ia_titre'), 'Léo <i>');
  await p.fill('#ai_m', 'Saunier Duval Isotwin Condens'); await demander('F.28, faut-il changer l\'électrode ?');
  let m = corps[0].messages; assert.match(m[0].content, /shunter[\s\S]*Léo[\s\S]*Tutoie/);
  for (const r of [/siphon bouché <b>/, /Allumage infructueux/, /Pièces du catalogue[\s\S]*lectrode/, /Notices disponibles/]) assert.match(m[1].content, r);
  assert.match(await p.innerText('#chat .src'), /1 note personnelle, \d+ pièces/); assert.ok(await p.locator('#chat .src a').count());
  await demander('toujours F.28'); m = corps[1].messages; assert.ok(!/siphon bouché/.test(m.at(-1).content), 'note envoyée une seule fois');
  assert.ok(m.every(x => Object.keys(x).join() === 'role,content'));
  // Après rechargement, la conversation reprend avec son contexte
  await p.reload(); await p.click('#co summary'); assert.equal(await p.locator('#co_l li').count(), 1); await p.click('[data-co=lire]');
  assert.equal(await p.inputValue('#ai_m'), 'Saunier Duval Isotwin Condens'); assert.equal(await p.locator('#chat .u').count(), 2);
  await demander('et ensuite ?'); assert.match(JSON.stringify(corps[2].messages), /Réponse 1[\s\S]*Réponse 2[\s\S]*et ensuite/);
  await p.click('#ai_noter'); assert.match(await p.inputValue('#ex_s'), /^F\.28/); await p.click('#ex_non');
  await p.click('#ai_new'); await demander('autre sujet'); assert.equal(corps[3].messages.length, 2); assert.equal(await p.locator('#co_l li').count(), 2);
  // Sauvegarde puis restauration sur un téléphone vide
  await p.evaluate(() => { location.hash = 'interv'; }); await p.click('[data-seg=cli]');
  const [f] = await Promise.all([p.waitForEvent('download'), p.click('#c_exp')]); const txt = readFileSync(await f.path(), 'utf8'); assert.ok(!/sk-ant/.test(txt));
  const p2 = await ouvrir(); await p2.evaluate(() => { location.hash = 'interv'; }); await p2.click('[data-seg=cli]');
  await p2.setInputFiles('#c_imp', { name: 's.json', mimeType: 'application/json', buffer: Buffer.from(txt) });
  await p2.waitForFunction(() => /1 note/.test(document.getElementById('c_msg').textContent));
  await p2.evaluate(() => { location.hash = 'ia'; }); assert.equal(await p2.innerText('#ia_titre'), 'Léo <i>');
  // Suppression
  await p.evaluate(() => { location.hash = 'ia'; }); await p.evaluate(() => { document.getElementById('co').open = true; }); await p.click('#co_del'); await p.click('#co_del');
  assert.equal(await p.evaluate(() => localStorage.getItem('dc-ia-conv')), '[]');
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth) <= 390);
  assert.deepEqual([...p.erreurs, ...p2.erreurs], []);
});

test('explication des pièces : résumé visible, détail à ouvrir, bon organe', opt, async () => {
  const p = await ouvrir(); p.setDefaultTimeout(5000); await p.evaluate(() => { location.hash = 'pieces'; });
  await p.fill('#pq', 'vase expansion 8l'); await p.waitForTimeout(300);
  const c = p.locator('#plist .pc', { has: p.locator('.dsg', { hasText: /^Vase/ }) }).first();
  assert.match(await c.locator('.exr').innerText(), /volume de l'eau/);
  assert.equal(await c.getByText('Signes de panne').isVisible(), false);
  await c.getByText('Explication détaillée').click();
  for (const t of ['Rôle', 'Signes de panne', 'Contrôle', 'Précautions']) assert.ok(await c.getByText(t, { exact: true }).isVisible(), t);
  await p.evaluate(() => { location.hash = 'marque-sd'; });
  await p.evaluate(() => document.querySelector('[data-go^="app-v"]').click()); await p.click('[data-tab=pie]');
  assert.ok(await p.locator('#d_pl .exr').count());
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth) <= 390);
  assert.deepEqual(p.erreurs, []);
});

test('codes des modèles ajoutés : bonne famille, source indiquée, pas de mélange', opt, async () => {
  const p = await ouvrir();
  const notices = JSON.parse(readFileSync(new URL('../src/data/codes-notices.json', import.meta.url)));
  for (const [b, n, y, src, L] of notices) {
    assert.ok(src.length > 15, n + ' sans source'); assert.ok(['sd', 'dk', 'elm', 'bosch'].includes(b) && ['pac', 'clim', 'cet', 'cb'].includes(y));
    for (const r of L) { assert.equal(r.length, 4, n + ' ' + r[0]); assert.ok(r[1] && r[3].length && r[3].every(Boolean), n + ' ' + r[0]); assert.doesNotMatch(JSON.stringify(r), /undefined|\$\{/); }
  }
  const r = await p.evaluate(() => { const { DEV, codesOf } = window.__X.t, D = Object.values(DEV).filter(d => d.kind === 'n');
    const c = re => { const d = D.find(d => re.test(d.n)); return [codesOf(d).map(x => x[2]), d.f?.[3], d.f?.[4]]; };
    return { vrv: c(/^RXYSQ/), split: c(/^FTXM35/), sky: c(/^RZAG/), eau: c(/^EHSX04P30B/), erga: c(/^ERGA04/), bosch: c(/^CL3000i 26/), elm: c(/^AWC 5S/), vieux: c(/^ASY9/), teamao: c(/^Teamao3 08/),
      sansSource: D.filter(d => d.cx && !d.f[4]).length, double: D.filter(d => d.cx && /^dk|^bosch/.test(d.b) && new Set(d.cx.map(x => x[1] + x[2])).size !== d.cx.length).length }; });
  assert.ok(r.vrv[0].includes('U6') && !r.split[0].includes('U6'), 'un code VRV ne va pas sur un split');
  assert.ok(r.split[0].includes('U4') && r.sky[0].includes('UF')); assert.equal(r.split[1], 'g');
  assert.ok(r.eau[0].includes('E9004 / 7H')); assert.ok(r.erga[0].includes('7H-01')); assert.ok(r.bosch[0].includes('EC 07')); assert.equal(r.bosch[1], 'n');
  for (const k of ['elm', 'vieux', 'teamao']) assert.equal(r[k][0].length, 0, k + ' : pas de preuve, pas de codes');
  assert.equal(r.sansSource, 0); assert.equal(r.double, 0); assert.deepEqual(p.erreurs, []);
});

test('stock du camion : ajout, alerte, liste à racheter, sauvegarde et restauration', opt, async () => {
  const p = await ouvrir({ permissions: ['clipboard-read', 'clipboard-write'] }); p.setDefaultTimeout(5000);
  await p.evaluate(() => { location.hash = 'pieces'; }); await p.fill('#pq', '0020084482'); await p.waitForFunction(() => document.querySelector('#plist .r').textContent === '0020084482'); await p.click('#plist [data-cam]');
  assert.match(await p.innerText('#plist [data-cam]'), /Mon camion : 1/);
  await p.evaluate(() => { location.hash = 'stock'; });
  await p.click('.stl summary'); await p.fill('[data-sf=m]', '3'); await p.press('[data-sf=m]', 'Tab');
  assert.match(await p.innerText('#st_bas'), /2 ×/); assert.match(await p.innerText('.stl'), /Stock bas/);
  await p.click('#st_env'); await p.waitForFunction(() => /copiée/.test(document.getElementById('st_env').textContent));
  assert.match(await p.evaluate(() => navigator.clipboard.readText()), /2 x 0020084482/);
  await p.click('.stl [data-sa="1"]'); await p.click('.stl [data-sa="1"]'); assert.ok(await p.isHidden('#st_bas'));
  // Recherche dans la base, puis pièce écrite à la main avec un nom piégé
  await p.fill('#st_q', '0010036507'); await p.click('[data-sp]');
  await p.click('#st_man summary'); await p.fill('#st_r', 'X-12'); await p.fill('#st_n', '<img src=x onerror=alert(1)>'); await p.click('#st_new');
  assert.equal(await p.locator('.stl').count(), 3); assert.equal(await p.locator('.stl img').count(), 0);
  await p.reload(); assert.equal(await p.locator('.stl').count(), 3, 'gardé après fermeture');
  await p.evaluate(() => { location.hash = 'interv'; }); await p.click('[data-seg=cli]');
  const [f] = await Promise.all([p.waitForEvent('download'), p.click('#c_exp')]); const copie = await f.path();
  assert.equal(JSON.parse(readFileSync(copie)).stock.length, 3);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.evaluate(() => { location.hash = 'interv'; }); await p.click('[data-seg=cli]');
  await p.setInputFiles('#c_imp', copie); await p.waitForFunction(() => /3 pièce\(s\) du camion/.test(document.getElementById('c_msg').textContent));
  assert.equal(await p.evaluate(() => JSON.parse(localStorage.getItem('dc-stock')).find(x => x.r === '0020084482').q), 3); assert.deepEqual(p.erreurs, []);
});

test('texte d\'étiquette : seules les références de la base sont reconnues', opt, async () => {
  const p = await ouvrir(); const lit = t => p.evaluate(t => { const r = window.__X.lireRefs(t); return [r.pieces.map(p => p[0]), r.autres]; }, t);
  assert.deepEqual(await lit('SAUNIER DUVAL\nRef. 0020084482\nMade in EU'), [['0020084482'], []]);
  assert.deepEqual((await lit('O02OO84482'))[0], ['0020084482'], 'O lu à la place de 0');
  assert.deepEqual((await lit('8 716 760 617 - 0'))[0], ['87167606170'], 'référence écrite en morceaux');
  assert.deepEqual(await lit('EN 13501 CE 0063 2021\n230 V 50 Hz IP X4D'), [[], []]);
  assert.deepEqual(await lit('0020999999'), [[], ['0020999999']]);
});

test('caméra : référence lue en direct sans réseau, refus expliqué', opt, async () => {
  // Une étiquette dessinée remplace l'image de la caméra ; le moteur de lecture, lui, est le vrai
  const faux = ok => `navigator.mediaDevices.getUserMedia = async () => { if (!${ok}) throw new DOMException('non', 'NotAllowedError'); const c = document.createElement('canvas'); c.width = 1280; c.height = 720; const g = c.getContext('2d'); setInterval(() => { g.fillStyle = '#fff'; g.fillRect(0, 0, 1280, 720); g.fillStyle = '#000'; g.font = 'bold 34px Arial'; g.fillText('Ref. 0020084482', 500, 320); }, 50); return window.flux = c.captureStream(20); }`;
  const p = await ouvrir(); await p.evaluate(() => navigator.serviceWorker.ready); await p.context().setOffline(true);
  await p.evaluate(() => { location.hash = 'stock'; }); await p.evaluate(faux(false)); await p.click('#st_scan');
  await p.waitForFunction(() => /Caméra refusée/.test(document.getElementById('st_msg').textContent)); assert.ok(await p.isHidden('#cam'));
  await p.evaluate(faux(true)); await p.click('#st_scan'); await p.waitForSelector('#st_res .stf', { timeout: 30000 });
  assert.match(await p.innerText('#st_res'), /0020084482/); assert.equal(await p.evaluate(() => window.flux.getTracks().every(t => t.readyState === 'ended')), true, 'caméra éteinte');
  await p.click('[data-sr="1"]'); assert.match(await p.innerText('.stl'), /0020084482/); assert.deepEqual(p.erreurs, []);
});

test('thermostats : marque, recherche, message d\'erreur, sources et fiche appareil', opt, async () => {
  const p = await ouvrir();
  const th = JSON.parse(readFileSync(new URL('../src/data/thermostats.json', import.meta.url)));
  for (const t of th.liste) { assert.equal(t.length, 13, t[0]); assert.ok(t[7] && t[8].length && t[6].length, t[2]); assert.ok(t[11].length && t[11].every(s => /^https:\/\/[^\s]+$/.test(s[1])), t[2] + ' sans source'); }
  assert.equal(new Set(th.liste.map(t => t[0])).size, th.liste.length); assert.equal(Object.keys(th.marques).length, 7);
  await p.evaluate(() => { location.hash = 'thermostats'; });
  await p.fill('#th_q', 'tybox 100'); assert.match(await p.innerText('.th >> nth=0'), /Tybox 100/);
  await p.click('.th >> nth=0'); assert.match(await p.innerText('.th >> nth=0'), /À confirmer/);
  await p.fill('#th_q', 'err 10'); assert.equal(await p.locator('.th').count(), 1); assert.match(await p.innerText('.th'), /Navilink/);
  await p.fill('#th_q', ''); await p.selectOption('#th_b', 'fr'); assert.match(await p.innerText('#th_m'), /satellite/); assert.match(await p.innerText('#th_r'), /Frisquet Connect/); assert.doesNotMatch(await p.innerText('#th_r'), /MiPro|Tybox/);
  const id = await p.evaluate(() => Object.values(window.__X.t.DEV).find(d => d.b === 'sd' && d.kind === 'v').id);
  await p.evaluate(i => { location.hash = i; }, id); await p.click('[data-tab=ent]'); await p.click('[data-th-b]');
  assert.equal(await p.inputValue('#th_b'), 'sd'); assert.match(await p.innerText('.th >> nth=0'), /Saunier Duval/); assert.deepEqual(p.erreurs, []);
});
