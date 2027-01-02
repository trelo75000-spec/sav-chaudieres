// ---- IA
const errTxt=c=>({no_key:'Ajoutez d\'abord votre clé API : rubrique Assistant IA, « Réglages de l\'IA ».',bad_key:'Clé API refusée. Vérifiez-la dans les réglages de l\'IA.',no_credit:'Crédit API insuffisant : rechargez votre compte sur platform.claude.com.',offline:'Pas de réseau : l\'assistant IA demande une connexion.',not_granted:'Autorisation refusée : l\'IA est désactivée pour cette session.',sampling_disabled:'Claude n\'est pas disponible pour ce compte.',rate_limited:'Trop de demandes ou limite d\'usage atteinte. Réessayez plus tard.',session_expired:'Reconnectez-vous à Claude.',image_rejected:'Image refusée (format ou taille). Essayez une autre photo.',refused:'Claude n\'a pas pu répondre à cette demande. Reformulez.',prompt_too_large:'Demande trop longue : raccourcissez ou commencez une nouvelle conversation.'}[c]||'Erreur de connexion. Réessayez.');
const RULES=`Tu es un formateur expert en dépannage de chaudières murales gaz en France (Saunier Duval, elm leblanc, Bosch, Frisquet, Atlantic), qui aide un professionnel qualifié sur le terrain. Réponds en français, de façon concise et concrète.
Méthode : propose les causes probables par ordre de probabilité, puis les contrôles à faire dans l'ordre, du plus simple au plus long, avec les mesures attendues (pression gaz, ionisation en µA, CO₂, résistance CTN, pression d'eau). Pose une ou deux questions précises si une information manque. Appuie-toi d'abord sur les fiches de l'application fournies ; si tu ajoutes une information qui n'y est pas, dis-le et invite à la vérifier dans la notice du modèle.
Notes de terrain : quand une note du technicien ressemble au cas, cite-la (« tu as déjà noté… » ou « vous avez déjà noté… »), mais vérifie qu'elle s'applique par une mesure : un même code peut avoir une autre cause.
Pièces : ne donne une référence que si elle figure dans les pièces fournies, et demande de confirmer le modèle exact sur la plaque signalétique. N'invente jamais de référence ni de page de notice.
Sécurité : rappelle d'arrêter l'appareil en cas d'odeur de gaz, de CO ou de refoulement ; ne propose jamais de shunter une sécurité.
Pas de Markdown lourd : phrases courtes et listes avec des tirets.`;
let ctlA=null,sample=null,imgLim=null;
// Gardé sur le téléphone : préférences, notes de terrain, conversations
const iaLire=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
const iaEcrire=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
const iaId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
let perso=iaLire('dc-ia-perso',{}),notes=iaLire('dc-ia-exp',[]),convs=iaLire('dc-ia-conv',[]);
const neuve=()=>({id:iaId(),date:Date.now(),m:'',c:'',turns:[]});
let conv=neuve();
// Éléments de l'application utiles à la question, sans répéter ceux déjà envoyés dans la conversation
function ctx(modele,code,m,deja){const txt=code+' '+m,hits=[];const codes=(txt.match(/\b[A-Za-z]{0,2}\.?\d{1,4}\b|\b[A-Z][A-Z0-9]\b/g)||[]).map(norm);for(const x of rows){const xn=x.n.replace(/^f0(\d\d)$/,'f$1');if(codes.some(c=>c&&(x.n===c||xn===c)))hits.push(x);if(hits.length>=6)break}
  const q={modele,code,texte:m},vus=[],blocs=[];
  const bloc=(titre,nom,L)=>{const n=L.length;L=L.filter(l=>!deja.includes(l));if(L.length)blocs.push(titre+' :\n'+L.join('\n'));if(n)vus.push(n+' '+(n>1?nom.replace(/(?= |$)/g,'s'):nom))};
  bloc('Fiches de l\'application','fiche',hits.map(x=>`[${B[x.b]} ${x.c}] ${x.t}. ${x.k}. ${x.p?'Causes : '+x.p+'. ':''}Contrôles : ${x.s.join(' ; ')}`));
  bloc('Notes de terrain du technicien (cas déjà résolus par lui)','note personnelle',iaNotes(notes,q).map(n=>`- ${[n.m,n.c&&'code '+n.c,n.date].filter(Boolean).join(', ')}${n.s?' ; symptôme : '+n.s:''} ; solution : ${n.r}`));
  bloc('Pièces du catalogue de l\'application (référence, nom, modèles)','pièce',(X.PD?iaPieces(X.PD,q):[]).map(p=>`- ${p.ref} : ${p.nom} (${p.mod.join(' ; ')}${p.plus?' et '+p.plus+' autres':''})`));
  const no=X.MODELS?iaNotices(X.MODELS,q):[];
  bloc('Notices disponibles dans l\'application','notice',no.flatMap(x=>x[3].map(([t,,d])=>`- ${x[1]} : ${t}${d?' ('+d+')':''}`)));
  return{texte:blocs.join('\n\n'),vus:vus.join(', '),liens:no.flatMap(x=>x[3].slice(0,2).map(([t,u])=>[x[1]+' : '+t,u]))}}
function bubble(cls,txt){const d=document.createElement('div');d.className=cls;d.textContent=txt;$('chat').append(d);$('chat').scrollTop=1e9;return d}
function appuis(vus,liens,out){if(!vus)return;const d=bubble('src','Éléments joints à la question : '+vus+'.');if(out)out.before(d);for(const[t,u]of liens||[]){const a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';a.textContent=t;d.append(a)}}
function garder(k){if(!k.turns.length)return;k.date=Date.now();convs=[k,...convs.filter(x=>x.id!==k.id)].slice(0,30);
  while(!iaEcrire('dc-ia-conv',convs)&&convs.length>1)convs.pop();drawConvs()}// mémoire pleine : les plus anciennes partent
async function send(){
  const m=$('ai_q').value.trim();if(!m||!sample||ctlA)return;
  const k=conv,turns=k.turns,ctl=ctlA=new AbortController();k.m=$('ai_m').value.trim();k.c=$('ai_c').value.trim();
  const head=(k.m?'Appareil : '+k.m+'\n':'')+(k.c?'Code affiché : '+k.c+'\n':'');
  const app=ctx(k.m,k.c,m,turns.slice(-11).map(t=>t.content).join('\n'));
  bubble('u',m);$('ai_q').value='';
  turns.push({role:'user',content:head+m+(app.texte?'\n\n'+app.texte:''),vu:m,vus:app.vus,liens:app.liens});
  const out=bubble('a','Réflexion…');$('ai_send').disabled=true;$('ai_stop').hidden=false;$('ai_msg').textContent='';
  try{const {text}=await sample([{role:'user',content:RULES+iaPreferences(perso)},...turns.slice(-12).map(({role,content})=>({role,content}))],{cache:false,signal:ctl.signal,onText:({text})=>{out.textContent=text;$('chat').scrollTop=1e9}});out.textContent=text;turns.push({role:'assistant',content:text});if(conv===k)appuis(app.vus,app.liens,out)}
  catch(e){out.textContent=e.text||'';if(e.code!=='cancelled')$('ai_msg').textContent=errTxt(e.code);if(e.text)turns.push({role:'assistant',content:e.text});else turns.pop()}
  finally{ctlA=null;$('ai_send').disabled=false;$('ai_stop').hidden=true;if(!k.jete)garder(k);$('ai_noter').hidden=!conv.turns.length}
}
$('ai_send').addEventListener('click',send);
$('ai_q').addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey))send()});
$('ai_stop').addEventListener('click',()=>ctlA?.abort());
function ouvrir(k){ctlA?.abort();conv=k;$('chat').textContent='';$('ai_msg').textContent='';$('ai_q').value='';
  k.turns.forEach((t,i)=>{if(t.role==='assistant'){const q=k.turns[i-1];appuis(q?.vus,q?.liens)}bubble(t.role==='user'?'u':'a',t.vu??t.content)});$('ai_noter').hidden=!k.turns.length}
$('ai_new').addEventListener('click',()=>ouvrir(neuve()));
// Conversations gardées
function drawConvs(){$('co_n').textContent=convs.length?'('+convs.length+')':'';$('co_del').hidden=!convs.length;
  $('co_l').innerHTML=convs.map(k=>`<li data-id="${esc(k.id)}"><div><b>${esc([k.m,k.c].filter(Boolean).join(' · ')||'Sans appareil')}</b><small>${new Date(k.date).toLocaleDateString('fr-FR')} · ${esc((k.turns[0]?.vu||'').slice(0,90))}</small></div><button type="button" class="btn" data-co="lire">Reprendre</button><button type="button" class="btn" data-co="sup">Supprimer</button></li>`).join('')||'<li class="note">Aucune conversation gardée.</li>'}
const sur=(b,t)=>{if(b.dataset.sure)return true;b.dataset.sure=1;b.dataset.t=b.textContent;b.textContent=t;setTimeout(()=>{delete b.dataset.sure;b.textContent=b.dataset.t},5000);return false};
function oublier(L){L.forEach(k=>{k.jete=true});if(L.includes(conv))ouvrir(neuve());convs=convs.filter(k=>!L.includes(k));iaEcrire('dc-ia-conv',convs);drawConvs()}
$('co_l').addEventListener('click',e=>{const b=e.target.closest('[data-co]');if(!b)return;const k=convs.find(x=>x.id===b.closest('li').dataset.id);if(!k)return;
  if(b.dataset.co==='sup'){if(sur(b,'Confirmer'))oublier([k]);return}
  ouvrir(k);$('ai_m').value=k.m||'';$('ai_c').value=k.c||'';$('co').open=false;$('ai_q').scrollIntoView({block:'center'})});
$('co_del').addEventListener('click',e=>{if(sur(e.target,'Confirmer : tout effacer'))oublier([...convs])});
// Mon expérience
let exId=null;
const EXF=['m','c','s','r'];
function exForm(n){exId=n?.id||null;EXF.forEach(k=>{$('ex_'+k).value=n?.[k]||''});$('ex_ok').textContent=exId?'Enregistrer la modification':'Ajouter la note';$('ex_non').hidden=!n;$('ex_msg').textContent=''}
function drawNotes(){const q=iaPlat($('ex_q').value),L=notes.filter(n=>!q||iaPlat(EXF.map(k=>n[k]).join(' ')).includes(q));
  $('ex_n').textContent=notes.length?'('+notes.length+')':'';
  $('ex_l').innerHTML=L.map(n=>`<li data-id="${esc(n.id)}"><div><b>${esc([n.m,n.c].filter(Boolean).join(' · ')||'Tous appareils')}</b><small>${esc(n.date)}${n.s?' · '+esc(n.s):''}</small><p>${esc(n.r)}</p></div><button type="button" class="btn" data-ex="mod">Modifier</button><button type="button" class="btn" data-ex="sup">Supprimer</button></li>`).join('')||`<li class="note">${notes.length?'Aucune note ne correspond.':'Aucune note pour le moment.'}</li>`}
$('ex_q').addEventListener('input',drawNotes);
$('ex_ok').addEventListener('click',()=>{const v={};EXF.forEach(k=>{v[k]=$('ex_'+k).value.trim()});if(!v.r){$('ex_msg').textContent='Écrivez ce qui a résolu la panne.';$('ex_r').focus();return}
  const av=notes,old=notes.find(n=>n.id===exId);notes=old?notes.map(n=>n===old?{...n,...v}:n):[{id:iaId(),date:new Date().toLocaleDateString('fr-FR'),...v},...notes];
  if(!iaEcrire('dc-ia-exp',notes)){notes=av;$('ex_msg').textContent='Mémoire pleine : la note n\'est pas enregistrée. Supprimez d\'anciennes conversations.';return}
  exForm();drawNotes();$('ex_msg').textContent='Note enregistrée : l\'assistant s\'en servira pour les cas semblables.'});
$('ex_non').addEventListener('click',()=>exForm());
$('ex_l').addEventListener('click',e=>{const b=e.target.closest('[data-ex]');if(!b)return;const n=notes.find(x=>x.id===b.closest('li').dataset.id);if(!n)return;
  if(b.dataset.ex==='sup'){if(!sur(b,'Confirmer'))return;notes=notes.filter(x=>x!==n);if(exId===n.id)exForm();iaEcrire('dc-ia-exp',notes);drawNotes()}else{exForm(n);$('ex_r').focus()}});
$('ai_noter').addEventListener('click',()=>{exForm({m:$('ai_m').value,c:$('ai_c').value,s:conv.turns[0]?.vu||''});$('ex_r').focus();$('ex_r').scrollIntoView({block:'center'})});
// Personnalisation
const nommer=()=>{$('ia_titre').textContent=perso.nom||'Assistant IA'};
function loadPerso(){['nom','marques','cons'].forEach(k=>{$('ip_'+k).value=perso[k]||''});$('ip_ton').value=IA_TONS[perso.ton]===undefined?'normal':perso.ton;$('ip_tu').checked=!!perso.tu;nommer()}
['nom','marques','cons','ton','tu'].forEach(k=>$('ip_'+k).addEventListener('input',()=>{perso={nom:$('ip_nom').value.trim(),marques:$('ip_marques').value.trim(),cons:$('ip_cons').value.trim(),ton:$('ip_ton').value,tu:$('ip_tu').checked};
  $('ip_msg').textContent=iaEcrire('dc-ia-perso',perso)?'Enregistré.':'Enregistrement impossible sur ce navigateur.';nommer()}));
// Les notes et les préférences suivent la sauvegarde des clients ; les conversations et la clé API n'y sont pas
X.iaSauver=()=>({perso,notes});
X.iaRestaurer=d=>{if(!d||typeof d!=='object')return 0;const ids=new Set(notes.map(n=>n.id)),add=(Array.isArray(d.notes)?d.notes:[]).filter(n=>n&&typeof n.r==='string'&&n.id&&!ids.has(n.id));
  const av=notes;notes=[...notes,...add];if(!iaEcrire('dc-ia-exp',notes)){notes=av;return 0}
  if(d.perso&&typeof d.perso==='object'&&!Object.values(perso).some(v=>v&&v!=='normal')){perso=d.perso;iaEcrire('dc-ia-perso',perso);loadPerso()}drawNotes();return add.length};
loadPerso();drawNotes();drawConvs();
// photos / video frames
let imgs=[];
function frames(file,n){return new Promise((res,rej)=>{const v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';v.src=URL.createObjectURL(file);const out=[];
v.onerror=()=>rej(new Error('video'));v.onloadedmetadata=async()=>{const d=v.duration||1,c=document.createElement('canvas'),k=Math.min(1,1280/Math.max(v.videoWidth,v.videoHeight));c.width=v.videoWidth*k;c.height=v.videoHeight*k;
for(let i=0;i<n;i++){await new Promise(r=>{v.onseeked=r;v.currentTime=d*(i+0.5)/n});c.getContext('2d').drawImage(v,0,0,c.width,c.height);out.push(await new Promise(r=>c.toBlob(r,'image/jpeg',0.85)))}URL.revokeObjectURL(v.src);res(out)}})}
$('nf_f').addEventListener('change',async e=>{const max=imgLim?.maxCount||5;imgs=[];$('nf_out').textContent='';
  for(const f of e.target.files){if(imgs.length>=max)break;if(f.type.startsWith('video/')){$('nf_out').textContent='Extraction d\'images de la vidéo…';try{imgs.push(...await frames(f,Math.min(4,max-imgs.length)))}catch(x){$('nf_out').textContent='Cette vidéo ne peut pas être lue ici. Envoyez des photos.'}}else imgs.push(f)}
  imgs=imgs.slice(0,max);$('nf_prev').innerHTML='';imgs.forEach(b=>{const i=document.createElement('img');i.alt='';i.src=URL.createObjectURL(b);$('nf_prev').append(i)});
  if($('nf_out').textContent.startsWith('Extraction'))$('nf_out').textContent='';$('nf_go').disabled=!imgs.length||!sample;
  if(e.target.files.length>max)$('nf_out').textContent='Seules les '+max+' premières images sont analysées.'});
let ctlN=null;
$('nf_go').addEventListener('click',async()=>{if(!imgs.length)return;ctlN=new AbortController();$('nf_go').disabled=true;$('nf_stop').hidden=false;$('nf_out').textContent='Analyse en cours…';
  const prompt=`Tu es un contrôleur expert des installations de chaudières gaz en habitation en France. Analyse les ${imgs.length} image(s) jointes (photos ou images extraites d'une vidéo) d'une installation.${$('nf_d').value?' Contexte donné par le technicien : '+$('nf_d').value+'.':''}
Appuie-toi sur ces repères réglementaires (résumé de l'application, à confirmer dans les textes en vigueur) :
${normText}
Réponds en français, sans Markdown lourd, avec ces rubriques :
1. Ce que je vois (type d'appareil probable : A, B ou C, éléments visibles).
2. Points qui semblent conformes.
3. Non-conformités possibles : pour chacune, ce qui est visible, le texte concerné, la gravité (danger immédiat / à corriger / à surveiller).
4. À vérifier sur place, car invisible sur les images (mesures, distances, documents).
Ne conclus jamais à la conformité à partir de photos : précise que c'est une aide visuelle et qu'un contrôle sur place reste nécessaire. Si une image ne permet pas de juger, dis-le.`;
  try{const {text}=await sample(prompt,{images:imgs,signal:ctlN.signal,onText:({text})=>{$('nf_out').textContent=text}});$('nf_out').textContent=text}
  catch(e){$('nf_out').textContent=(e.text?e.text+'\n\n':'')+(e.code==='cancelled'?'':errTxt(e.code))}
  finally{$('nf_go').disabled=false;$('nf_stop').hidden=true}});
$('nf_stop').addEventListener('click',()=>ctlN?.abort());
(async()=>{try{sample=await window.claude?.use?.('sample')}catch(e){sample=null}
  if(!sample){$('ia_off').hidden=false;$('ai_send').disabled=true;$('nf_go').disabled=true;return}
  imgLim=(await sample.limits().catch(()=>null))?.images||null;
  if(!imgLim){$('nf_out').textContent='L\'envoi d\'images n\'est pas disponible dans cette vue.';$('nf_f').disabled=true}})();
