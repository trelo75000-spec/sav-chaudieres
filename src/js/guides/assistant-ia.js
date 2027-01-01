// ---- IA
const errTxt=c=>({no_key:'Ajoutez d\'abord votre clé API : rubrique Assistant IA, « Réglages de l\'IA ».',bad_key:'Clé API refusée. Vérifiez-la dans les réglages de l\'IA.',no_credit:'Crédit API insuffisant : rechargez votre compte sur platform.claude.com.',offline:'Pas de réseau : l\'assistant IA demande une connexion.',not_granted:'Autorisation refusée : l\'IA est désactivée pour cette session.',sampling_disabled:'Claude n\'est pas disponible pour ce compte.',rate_limited:'Trop de demandes ou limite d\'usage atteinte. Réessayez plus tard.',session_expired:'Reconnectez-vous à Claude.',image_rejected:'Image refusée (format ou taille). Essayez une autre photo.',refused:'Claude n\'a pas pu répondre à cette demande. Reformulez.',prompt_too_large:'Demande trop longue : raccourcissez ou commencez une nouvelle conversation.'}[c]||'Erreur de connexion. Réessayez.');
const RULES=`Tu es un formateur expert en dépannage de chaudières murales gaz en France (Saunier Duval, elm leblanc, Bosch, Frisquet, Atlantic), qui aide un professionnel qualifié sur le terrain. Réponds en français, de façon concise et concrète.
Méthode : propose les causes probables par ordre de probabilité, puis les contrôles à faire dans l'ordre, du plus simple au plus long, avec les mesures attendues (pression gaz, ionisation en µA, CO₂, résistance CTN, pression d'eau). Pose une ou deux questions précises si une information manque. Appuie-toi d'abord sur les fiches de l'application fournies ; si tu ajoutes une information qui n'y est pas, dis-le et invite à la vérifier dans la notice du modèle.
Sécurité : rappelle d'arrêter l'appareil en cas d'odeur de gaz, de CO ou de refoulement ; ne propose jamais de shunter une sécurité.
Pas de Markdown lourd : phrases courtes et listes avec des tirets.`;
let turns=[],ctlA=null,sample=null,imgLim=null;
function ctx(txt){const t=norm(txt),hits=[];const codes=(txt.match(/\b[A-Za-z]{0,2}\.?\d{1,4}\b|\b[A-Z][A-Z0-9]\b/g)||[]).map(norm);for(const x of rows){const xn=x.n.replace(/^f0(\d\d)$/,'f$1');if(codes.some(c=>c&&(x.n===c||xn===c)))hits.push(x);if(hits.length>=6)break}
return hits.map(x=>`[${B[x.b]} ${x.c}] ${x.t}. ${x.k}. ${x.p?'Causes : '+x.p+'. ':''}Contrôles : ${x.s.join(' ; ')}`).join('\n')}
function bubble(cls,txt){const d=document.createElement('div');d.className=cls;d.textContent=txt;$('chat').append(d);$('chat').scrollTop=1e9;return d}
async function send(){
  const m=$('ai_q').value.trim();if(!m||!sample)return;
  const head=($('ai_m').value?'Appareil : '+$('ai_m').value+'\n':'')+($('ai_c').value?'Code affiché : '+$('ai_c').value+'\n':'');
  const fiches=ctx($('ai_c').value+' '+m);
  bubble('u',m);$('ai_q').value='';
  turns.push({role:'user',content:head+m+(fiches?'\n\nFiches de l\'application :\n'+fiches:'')});
  const out=bubble('a','Réflexion…');ctlA=new AbortController();$('ai_send').disabled=true;$('ai_stop').hidden=false;$('ai_msg').textContent='';
  try{const {text}=await sample([{role:'user',content:RULES},...turns.slice(-12)],{cache:false,signal:ctlA.signal,onText:({text})=>{out.textContent=text;$('chat').scrollTop=1e9}});out.textContent=text;turns.push({role:'assistant',content:text})}
  catch(e){out.textContent=e.text||'';if(e.code!=='cancelled')$('ai_msg').textContent=errTxt(e.code);if(e.text)turns.push({role:'assistant',content:e.text});else turns.pop()}
  finally{$('ai_send').disabled=false;$('ai_stop').hidden=true}
}
$('ai_send').addEventListener('click',send);
$('ai_q').addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey))send()});
$('ai_stop').addEventListener('click',()=>ctlA?.abort());
$('ai_new').addEventListener('click',()=>{ctlA?.abort();turns=[];$('chat').textContent='';$('ai_msg').textContent=''});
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
