/* ---------- Lecture de plaque signalétique ---------- */
{const $=i=>document.getElementById(i),ex=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const nz=x=>String(x||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const BK={'saunier duval':'sd','elm leblanc':'elm','bosch':'bosch','frisquet':'fr','atlantic':'at'},BL={sd:'Saunier Duval',elm:'elm leblanc',bosch:'Bosch',fr:'Frisquet',at:'Atlantic'};
let smp=null,ctl=null,last=null;
(async()=>{try{smp=await window.claude?.use?.('sample')}catch(e){smp=null}})();
async function jpeg(file,max=1600){const url=URL.createObjectURL(file);try{const img=await new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=ko;i.src=url});const k=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(img.naturalWidth*k);c.height=Math.round(img.naturalHeight*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);return await new Promise(r=>c.toBlob(r,'image/jpeg',0.88))}finally{URL.revokeObjectURL(url)}}
const P=`Tu lis la plaque signalétique d'un appareil de chauffage (chaudière gaz, pompe à chaleur ou chauffe-eau) photographiée par un chauffagiste en France.
Réponds UNIQUEMENT par un objet JSON, sans texte autour, avec ces clés (null si illisible ou absent, n'invente rien) :
{"lisible":true|false,"marque":"Saunier Duval|elm leblanc|Bosch|Frisquet|Atlantic|autre marque en clair","modele":"désignation commerciale exacte, ex. ThemaPlus Condens F 25","reference":"code article ou référence produit, ex. 0010015595","serie":"numéro de série","annee":"année ou date de fabrication si lisible ou déductible","appareil":"chaudière|pompe à chaleur|chauffe-eau|autre","condensation":true|false|null,"gaz":"gaz et pression, ex. G20 20 mbar, G31 37 mbar","categorie":"catégorie gaz, ex. II2Esi3P","evacuation":"types d'évacuation, ex. C13 C33 B23P","puissance":"puissance utile ou nominale en kW","pms":"pression maxi chauffage en bar","electrique":"tension et puissance électrique","fluide":"fluide frigorigène et charge si pompe à chaleur","remarque":"tout ce qui est utile au dépannage, en une phrase, ou null"}
Si l'image n'est pas une plaque signalétique ou si elle est trop floue, mets "lisible":false et explique dans "remarque" comment refaire la photo.`;
const F=[['marque','Marque'],['modele','Modèle'],['reference','Référence'],['serie','N° de série'],['annee','Année'],['appareil','Appareil'],['gaz','Gaz'],['categorie','Catégorie'],['evacuation','Évacuation'],['puissance','Puissance'],['pms','Pression maxi'],['electrique','Électrique'],['fluide','Fluide'],['remarque','Remarque']];
function brandKey(m){const n=nz(m);for(const k in BK)if(n.includes(k))return BK[k];if(n.includes('elm'))return 'elm';if(n.includes('saunier'))return 'sd';return ''}
function matchParts(d,b){const pb=$('pb'),pm=$('pm');if(!pb||!pm)return[];pb.value=b==='elm'||b==='bosch'||b==='sd'||b==='fr'||b==='at'?b:'';pb.dispatchEvent(new Event('change'));
 const ref=String(d.reference||'').replace(/\D/g,''),toks=nz(d.modele).replace(/[^a-z0-9]+/g,' ').split(' ').filter(t=>t.length>1&&!['de','la','le','et','chaudiere','gaz'].includes(t));
 const sc=[...pm.options].filter(o=>o.value).map(o=>{const t=nz(o.textContent).replace(/[^a-z0-9]+/g,' ');let s=0;if(ref.length>=7&&t.replace(/ /g,'').includes(ref))s+=50;toks.forEach(k=>{if((' '+t+' ').includes(' '+k+' '))s+=k.length>2?3:2;else if(t.includes(k))s+=1});return [s,o]}).filter(x=>x[0]>=3).sort((a,b)=>b[0]-a[0]);return sc.slice(0,4)}
function go(h){location.hash=h;try{history.replaceState(null,'',h)}catch(e){}window.dispatchEvent(new HashChangeEvent('hashchange'))}
function show(d){last=d;const ok=d&&d.lisible!==false;
 $('plq_res').innerHTML=ok?'<dl class="plqt">'+F.filter(([k])=>d[k]!=null&&d[k]!==''&&typeof d[k]!=='boolean').map(([k,l])=>`<dt>${l}</dt><dd>${ex(d[k])}</dd>`).join('')+'</dl>':`<p class="warn" style="margin:0">Plaque illisible. ${ex(d?.remarque||'Reprenez la photo bien en face, sans reflet, plaque entière dans le cadre.')}</p><button type="button" class="btn" data-ref aria-expanded="false" style="margin:12px 0 0">Écrire la référence</button>`;
 const A=$('plq_act');A.innerHTML='';if(!ok)return;const b=brandKey(d.marque);
 const add=(t,f,pri)=>{const x=document.createElement('button');x.type='button';x.className='btn'+(pri?' pri':'');x.textContent=t;x.onclick=f;A.append(x)};
 const cand0=matchParts(d,b);if(cand0[0])add('Ouvrir la fiche de l\'appareil',()=>X.openPart(cand0[0][1].value),true);if(b&&d.appareil!=='pompe à chaleur')add('Codes '+BL[b],()=>{$('fb').value=b;if(d.condensation===true)$('fg').value='c';else if(d.condensation===false)$('fg').value='o';$('fb').dispatchEvent(new Event('change',{bubbles:true}));$('fg').dispatchEvent(new Event('change',{bubbles:true}));$('q').focus()},true);
 if(d.appareil==='pompe à chaleur')add('Codes PAC',()=>{go('#pac');document.querySelector('[data-pseg=codesp]')?.click();const pb=$('pk_b');if(pb&&(b==='sd'||b==='at')){pb.value=b;pb.dispatchEvent(new Event('change'))}},true);
 add('Notice et vue éclatée',()=>{const mq=$('mq');go('#notices');if(mq){const t=nz(d.modele).split(/\s+/).filter(w=>w.length>3)[0]||'';mq.value=t;mq.dispatchEvent(new Event('input'))}});
 const cand=cand0;
 add('Pièces de ce modèle',()=>{go('#pieces');if(cand[0]){$('pm').value=cand[0][1].value;$('pm').dispatchEvent(new Event('change'))}});
 add('Demander à l\'IA',()=>{const m=$('ai_m');if(m)m.value=[d.marque,d.modele,d.reference?'réf. '+d.reference:'',d.gaz,d.evacuation].filter(Boolean).join(' · ');go('#ia')});
 add('Copier',async()=>{const t=F.filter(([k])=>d[k]!=null&&d[k]!==''&&typeof d[k]!=='boolean').map(([k,l])=>l+' : '+d[k]).join('\n');try{await navigator.clipboard.writeText(t)}catch(e){}});
 const m=document.createElement('div');m.className='plqm';
 m.innerHTML=cand.length?'Base pièces : '+cand.slice(0,3).map((c,i)=>`<button type="button" class="chip2${i?'':' on'}" data-pmv="${c[1].value}">${ex(c[1].textContent)}</button>`).join(''):'<span style="color:var(--mut)">Modèle pas trouvé dans la base pièces : choisissez-le dans Pièces, liste « Ma chaudière ».</span>';
 m.onclick=e=>{const c=e.target.closest('[data-pmv]');if(!c)return;X.openPart(c.dataset.pmv)};A.after(m);document.querySelectorAll('.plqm').forEach(x=>{if(x!==m)x.remove()})}
$('plq_f').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
 const sec=$('plq');sec.hidden=false;$('plq_act').innerHTML='';document.querySelectorAll('.plqm').forEach(x=>x.remove());
 let img;try{img=await jpeg(f)}catch(x){$('plq_res').textContent='Image illisible.';return}
 $('plq_img').src=URL.createObjectURL(img);window.scrollTo(0,0);
 if(!smp){$('plq_res').innerHTML='<p class="warn" style="margin:0">La lecture par l\'IA ne marche que dans l\'application ouverte sur claude.ai, pas dans le fichier hors ligne.</p><button type="button" class="btn" data-ref aria-expanded="false" style="margin:12px 0 0">Écrire la référence</button>';return}
 $('plq_res').textContent='Lecture de la plaque…';ctl?.abort();ctl=new AbortController();
 try{const {text}=await smp(P,{images:[img],cache:false,signal:ctl.signal});const j=text.slice(text.indexOf('{'),text.lastIndexOf('}')+1);let d;try{d=JSON.parse(j)}catch(x){d={lisible:false,remarque:'Réponse illisible, réessayez.'}}show(d)}
 catch(err){if(err.code!=='cancelled')$('plq_res').textContent=(typeof errTxt==='function'?errTxt(err.code):'Erreur, réessayez.')}});
$('plq_x').addEventListener('click',()=>{ctl?.abort();$('plq').hidden=true});
window.__plqShow=show;}
