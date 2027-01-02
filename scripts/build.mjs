// Assemble src/ en deux versions :
//   dist/claude/index.html  un seul fichier, à publier comme artifact sur claude.ai
//   dist/pwa/               application installable (téléphone, hors ligne), à héberger en HTTPS
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { build as bundle } from 'esbuild';
import qrcode from 'qrcode-generator';

const root = path.resolve(import.meta.dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const list = d => fs.readdirSync(path.join(root, d)).sort();

// Ordre de chargement. Tous les fichiers partagent la même portée ;
// { bloc: [...] } isole un groupe dont les noms ($, esc, D...) se répètent ailleurs.
const ORDRE = [
  'codes', 'guides/calculs-combustion', 'guides/normes', 'guides/memoire-ia', 'guides/assistant-ia', 'guides/fiches-mesure', 'guides/notices',
  { bloc: ['terrain', 'intervention', 'suivi'] },
  { bloc: ['cours'] },
  { bloc: ['explications', 'stock', 'pieces'] },
  { bloc: ['thermostats'] },
  'documents',
  { bloc: ['appareils'] },
];
const VUES = ['barre', 'accueil', 'liste', 'appareil', 'parc', 'outils', 'codes', 'codes-recherche', 'codes-2', 'ia', 'normes',
  'calculs', 'procedures', 'methodes', 'notices', 'diag', 'interv', 'entretiens', 'mesures', 'pac', 'pieces', 'stock', 'thermostats', 'cours', 'pied', 'onglets'];

const files = n => fs.existsSync(path.join(root, 'src/js', n + '.js')) ? [n + '.js'] : list('src/js/' + n).map(f => n + '/' + f);
const source = n => files(n).map(f => `/* ==== ${f} ==== */\n` + read('src/js/' + f)).join('\n');
const data = js => js.replace(/__DATA__\("([\w-]+)"\)/g, (_, n) => read(`src/data/${n}.json`).trim().replaceAll('</', '<\\/'));
const js = data('{\n' + ORDRE.map(x => typeof x === 'string' ? source(x) : '{\n' + x.bloc.map(source).join('\n') + '\n}').join('\n') + '\n}');
new Function(js); // arrête le build sur une erreur de syntaxe

const css = list('src/styles').map(f => read('src/styles/' + f)).join('\n');
// Adresse partagée (package.json > homepage) et son QR code, dessiné ici pour marcher sans réseau
const adresse = JSON.parse(read('package.json')).homepage;
const qr = qrcode(0, 'M');
qr.addData(adresse);
qr.make();

const page = read('src/index.html')
  .replace('/*@styles*/', () => css)
  .replace('<!--@views-->', () => VUES.map(v => read(`src/views/${v}.html`)).join('\n'))
  .replaceAll('/*@adresse*/', adresse)
  .replace('/*@qr*/', () => qr.createSvgTag({ cellSize: 4, margin: 16, scalable: true }))
  .replace('/*@demarrage*/', () => read('pwa/demarrage.js'))
  .replace('/*@js*/', () => js);

// <!--pwa--> … <!--/pwa--> : seulement dans l'application installable ; <!--claude--> : seulement sur claude.ai
const only = (html, keep, drop) => html
  .replace(new RegExp(`<!--${drop}-->[\\s\\S]*?<!--/${drop}-->`, 'g'), '')
  .replace(new RegExp(`<!--/?${keep}-->`, 'g'), '');

const out = (f, c) => { const p = path.join(root, 'dist', f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, c); };
fs.rmSync(path.join(root, 'dist'), { recursive: true, force: true });
out('claude/index.html', only(page, 'claude', 'pwa'));

if (fs.existsSync(path.join(root, 'pwa/manifest.webmanifest'))) {
  out('pwa/index.html', only(page, 'pwa', 'claude'));
  const pwa = f => path.join(root, 'dist/pwa', f);
  for (const f of ['manifest.webmanifest', 'fonts.css']) fs.copyFileSync(path.join(root, 'pwa', f), pwa(f));
  fs.cpSync(path.join(root, 'pwa/icons'), pwa('icons'), { recursive: true });
  for (const n of ['inter', 'archivo']) fs.copyFileSync(path.join(root, `node_modules/@fontsource-variable/${n}/files/${n}-latin-wght-normal.woff2`), pwa(n + '.woff2'));
  await bundle({ entryPoints: [path.join(root, 'pwa/ia-locale.js')], outfile: pwa('ia-locale.js'), bundle: true, format: 'esm', platform: 'browser', minify: true, legalComments: 'none' });
  // Lecture des références par la caméra, sans réseau : moteur (wasm) et modèle de caractères
  const nm = f => path.join(root, 'node_modules', f);
  fs.mkdirSync(pwa('lecture'));
  fs.copyFileSync(nm('tesseract.js/dist/tesseract.esm.min.js'), pwa('lecture/tesseract.js'));
  fs.copyFileSync(nm('tesseract.js/dist/worker.min.js'), pwa('lecture/worker.js'));
  fs.copyFileSync(nm('tesseract.js-core/tesseract-core-simd-lstm.wasm.js'), pwa('lecture/moteur.js'));
  fs.copyFileSync(nm('@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz'), pwa('lecture/eng.traineddata.gz'));
  const all = fs.readdirSync(pwa(''), { recursive: true }).map(String).filter(f => fs.statSync(pwa(f)).isFile()).sort();
  const h = createHash('sha256'); all.forEach(f => h.update(f).update(fs.readFileSync(pwa(f))));
  const sw = read('pwa/sw.js'), lec = all.filter(f => f.startsWith('lecture'));
  const hl = createHash('sha256'); lec.forEach(f => hl.update(fs.readFileSync(pwa(f))));
  out('pwa/sw.js', sw.replace('__VERSION__', h.update(sw).digest('hex').slice(0, 12)).replace('__FICHIERS__', JSON.stringify(['./', ...all.filter(f => f !== 'index.html' && !lec.includes(f))])).replace('__LECTURE__', hl.digest('hex').slice(0, 12)).replace('__FICHIERS_LECTURE__', JSON.stringify(lec)));
}
console.log('dist/ :', fs.readdirSync(path.join(root, 'dist')).join(', '), `(${(page.length / 1e6).toFixed(2)} Mo)`);
