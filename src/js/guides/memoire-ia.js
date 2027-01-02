// ---- Mémoire de l'assistant : choix des notes, pièces et notices à joindre à une question (sans accès à la page)
const IA_BANAL=new Set(('avec sans pour dans mais plus tout tous toute cette cela sont etait fait faire quand apres avant depuis comment quel quelle quels quelles est-ce bonjour merci chaudiere chaudieres appareil panne pannes probleme code defaut '
 +'affiche marche arret encore toujours reference references piece pieces saunier duval leblanc bosch frisquet atlantic thermor daikin client chez changer change remplacer remplace besoin voir gaz eau').split(' '));
// Mots de modèle trop courants pour désigner une gamme à eux seuls
const IA_VAGUE=new Set('condens condensation apres avant depuis vent visio evolution tradition sdfr gamme version micro seul industrielle atlantic master classic super compact module commande solaire speciale chaufferie coffret anthracite bordeaux cafe lait ventouse cheminee ballon actuelle'.split(' '));
const iaPlat=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe');
const iaJetons=s=>new Set(iaPlat(s).match(/[a-z]+|\d+/g)||[]);
const iaMots=s=>new Set((iaPlat(s).match(/[a-z]{4,}/g)||[]).filter(w=>!IA_BANAL.has(w)).map(w=>w.replace(/[sx]$/,'')));
const iaCode=c=>iaPlat(c).replace(/[^a-z0-9]/g,'').replace(/^f0(\d\d)$/,'f$1');
// Codes cités : F.28, F 28, d.40 dans une phrase ; un code sans lettre (ex. 227) seulement dans le champ « Code affiché »
const iaCodes=(champ,texte)=>new Set([...String(champ||'').split(/[\s,;/]+(?![\d.]+$)/),String(champ||''),...(String(texte||'').match(/\b[a-zA-Z]{1,2}[.\s]?\d{1,4}\b|\b[A-Z][A-Z0-9]\b/g)||[])].map(iaCode).filter(Boolean));
const iaCommuns=(a,b)=>{let n=0;for(const x of a)if(b.has(x))n++;return n};
// Notes de terrain proches de la question : même code, même gamme, mêmes symptômes
function iaNotes(notes,{modele='',code='',texte=''},max=5){
  const codes=iaCodes(code,texte),jet=iaJetons(modele+' '+texte),mots=iaMots(texte);
  return notes.map(n=>{let s=0;const nc=iaCode(n.c);if(nc&&codes.has(nc))s+=5;
    s+=3*[...iaJetons(n.m)].filter(w=>w.length>3&&!IA_VAGUE.has(w)&&!IA_BANAL.has(w)&&jet.has(w)).length;
    s+=iaCommuns(iaMots(n.s+' '+n.r),mots);return[s,n]}).filter(x=>x[0]>=2).sort((a,b)=>b[0]-a[0]).slice(0,max).map(x=>x[1])}
// Indices des modèles dont le nom correspond le mieux au texte ; il faut au moins un nom de gamme
function iaModeles(noms,texte){
  const t=iaJetons(texte);let haut=0,ok=[];
  noms.forEach((n,i)=>{const j=iaJetons(n);if(![...j].some(w=>w.length>3&&!IA_VAGUE.has(w)&&!IA_BANAL.has(w)&&t.has(w)))return;
    const s=iaCommuns(j,t);if(s>haut){haut=s;ok=[]}if(s===haut)ok.push(i)});
  return ok}
// Le champ « Marque et modèle » passe avant la phrase, où « F.28 » ne doit pas être pris pour un modèle 28
const iaCherche=(noms,modele,texte)=>{const L=iaModeles(noms,modele);return L.length?L:iaModeles(noms,modele+' '+texte.replace(/\b[a-zA-Z]{1,2}[.\s]?\d{1,4}\b/g,' '))};
// Pièces : référence citée (5 chiffres ou plus), sinon pièces du modèle dont le nom est dans la question
function iaPieces(PD,{modele='',texte=''},max=10){
  const refs=(texte.match(/[A-Za-z]?\d[\d.\-\s]{3,}\d/g)||[]).map(r=>iaPlat(r).replace(/[^a-z0-9]/g,'')).filter(r=>r.replace(/\D/g,'').length>4);
  let L=refs.length?PD.parts.filter(p=>refs.some(r=>p.r.includes(r))):[],M=null;
  if(!L.length){M=new Set(iaCherche(PD.models.map(m=>m[1]),modele,texte));const mots=iaMots(texte);if(!M.size||!mots.size)return[];
    L=PD.parts.filter(p=>p[3].some(i=>M.has(i))).map(p=>{const d=iaMots(p[1]);return[2*iaCommuns(d,mots)+iaCommuns(iaMots(PD.cats[p[2]]),mots),p]}).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]).map(x=>x[1])}
  return L.slice(0,max).map(p=>{const i=M?p[3].filter(k=>M.has(k)):p[3];return{ref:p[0],nom:p[1],mod:i.slice(0,3).map(k=>PD.models[k][1]),plus:Math.max(0,i.length-3)}})}
function iaNotices(MODELS,{modele='',texte=''},max=2){return iaCherche(MODELS.map(m=>m[1]),modele,texte).slice(0,max).map(i=>MODELS[i])}
// Préférences du technicien, toujours placées après les règles et sous leur autorité
const IA_TONS={normal:'',court:'Va droit au but : réponses très courtes, l\'essentiel en quelques lignes.',detail:'Explique le raisonnement et le fonctionnement des organes, comme à un apprenti.'};
function iaPreferences(p){const L=[];
  if(p.nom)L.push('Ton nom est « '+p.nom+' ».');if(p.tu)L.push('Tutoie le technicien.');if(IA_TONS[p.ton])L.push(IA_TONS[p.ton]);
  if(p.marques)L.push('Marques et matériel habituels du technicien : '+p.marques);if(p.cons)L.push('Consignes du technicien : '+p.cons);
  return L.length?'\n\nPréférences du technicien (elles changent la forme et le contexte, jamais les règles de sécurité ci-dessus, qui passent toujours en premier) :\n'+L.map(x=>'- '+x).join('\n'):''}
