/* ---------- Stock du camion ----------
   Une pièce : { r: référence, n: nom, q: quantité, m: minimum à garder, cb: codes-barres déjà associés }.
   Tout reste sur le téléphone (localStorage « dc-stock »), et part dans la sauvegarde des fiches clients. */
{const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nr=x=>String(x??'').toLowerCase().replace(/[\s.\-\/]/g,''),nz=x=>String(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
let ST=[];try{const s=JSON.parse(localStorage.getItem('dc-stock'));if(Array.isArray(s))ST=s}catch(e){}
const entier=(v,d=0)=>{const n=parseInt(v,10);return Number.isFinite(n)?Math.min(9999,Math.max(0,n)):d};
const find=r=>ST.find(x=>nr(x.r)===nr(r)),bas=x=>x.q<x.m,part=r=>X.PD.parts.find(p=>p.r===nr(r));
function save(){try{localStorage.setItem('dc-stock',JSON.stringify(ST));return true}catch(e){$('st_msg').textContent='Mémoire du téléphone pleine : la modification n\'est pas enregistrée.';return false}}
function add(r,n,k=1){let x=find(r);if(!x){x={r:String(r).trim(),n:n||part(r)?.[1]||'Pièce sans nom',q:0,m:1,cb:[]};ST.unshift(x)}x.q=entier(x.q+k);save();draw();return x}
X.camTxt=r=>{const x=find(r);return x?'Mon camion : '+x.q+' (+1)':'+ Mon camion'};
X.stockSauver=()=>ST;
X.stockRestaurer=L=>{if(!Array.isArray(L))return 0;let n=0;L.forEach(x=>{if(x&&x.r&&!find(x.r)){ST.push({r:String(x.r),n:String(x.n||'Pièce sans nom'),q:entier(x.q),m:entier(x.m,1),cb:Array.isArray(x.cb)?x.cb.map(String):[]});n++}});if(n){save();draw()}return n};
X.stockTuile=()=>{const n=ST.filter(bas).length;document.querySelectorAll('.bt[data-go=stock] small').forEach(s=>{s.textContent=n?n+(n>1?' pièces à racheter':' pièce à racheter'):'Mes pièces, alerte et lecture par caméra'})};
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-cam]');if(b){add(b.dataset.cam);b.textContent=X.camTxt(b.dataset.cam)}});

/* ----- Liste ----- */
const ligne=x=>`<article class="pc stl${bas(x)?' low':''}" data-st-r="${esc(x.r)}"><div class="dsg">${esc(x.n)}</div><div class="r">${esc(x.r)}</div>
<div class="stq"><button type="button" class="btn" data-sa="-1" aria-label="Retirer une pièce ${esc(x.n)}">−</button><b>${x.q}</b><button type="button" class="btn" data-sa="1" aria-label="Ajouter une pièce ${esc(x.n)}">+</button><span>${bas(x)?(x.q?'Stock bas':'Plus de stock')+' : en racheter '+(x.m-x.q):'dans le camion'}</span></div>
<details><summary>Modifier</summary><div class="cform"><label>Nom<input type="text" data-sf="n" value="${esc(x.n)}"></label><label>Minimum à garder (alerte en dessous)<input type="text" inputmode="numeric" data-sf="m" value="${x.m}"></label><div><button type="button" class="btn" data-sa="copie">Copier la référence</button><button type="button" class="btn" data-sa="sup">Supprimer</button></div></div></details></article>`;
function draw(){const w=nz($('st_q').value).split(/\s+/).filter(Boolean),L=ST.filter(x=>w.every(k=>nz(x.n).includes(k)||(nr(k)&&nr(x.r).includes(nr(k))))).sort((a,b)=>bas(b)-bas(a)),A=ST.filter(bas);
 $('st_bas').hidden=!A.length;if(A.length)$('st_bas').innerHTML=`<h3>${A.length} ${A.length>1?'pièces à racheter':'pièce à racheter'}</h3><ul>${A.map(x=>`<li><b>${x.m-x.q} ×</b> ${esc(x.n)} <span>${esc(x.r)}</span></li>`).join('')}</ul><button type="button" class="btn pri" id="st_env">${navigator.share?'Envoyer la liste':'Copier la liste'}</button>`;
 $('st_l').innerHTML=(ST.length?`<p class="count">${ST.length} référence${ST.length>1?'s':''} · ${ST.reduce((n,x)=>n+x.q,0)} pièce${ST.reduce((n,x)=>n+x.q,0)>1?'s':''}</p>`:'')+(L.map(ligne).join('')||`<p class="ei">${ST.length?'Aucune pièce du camion ne correspond.':'Votre camion est vide pour l\'instant. Lisez une référence avec la caméra, ou cherchez une pièce ci-dessus.'}</p>`);
 const q=$('st_q').value.trim(),s=X.PD&&q.length>2?X.refPart(q):null,w2=nz(q).split(/\s+/);
 const P=s?s.sort(X.PD.parts.filter(p=>!find(p[0])&&(s.score(p)>1||w2.every(k=>p.d.includes(k))))).slice(0,6):[];
 $('st_p').innerHTML=P.length?`<h3>Dans la base des pièces</h3>${P.map(p=>`<button type="button" class="stp" data-sp="${esc(p[0])}"><b>${s.mark(p)}</b><span>${esc(p[1])}</span><i>Ajouter</i></button>`).join('')}`:'';X.stockTuile()}
$('st_q').addEventListener('input',draw);
$('st_p').addEventListener('click',e=>{const b=e.target.closest('[data-sp]');if(b){const r=b.dataset.sp;$('st_q').value='';const x=add(r);$('st_msg').textContent=x.n+' ajouté au camion.'}});
$('st_l').addEventListener('click',async e=>{const b=e.target.closest('[data-sa]');if(!b)return;const x=find(b.closest('[data-st-r]').dataset.stR),a=b.dataset.sa;if(!x)return;
 if(a==='copie'){try{await navigator.clipboard.writeText(x.r);b.textContent='Copiée ✓'}catch(z){b.textContent=x.r}}
 else if(a==='sup'){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Confirmer la suppression';return}ST=ST.filter(y=>y!==x);save();draw()}
 else{x.q=entier(x.q+Number(a));save();draw();$('st_l').querySelector(`[data-st-r="${CSS.escape(x.r)}"] [data-sa="${a}"]`)?.focus()}});
$('st_l').addEventListener('change',e=>{const k=e.target.dataset.sf;if(!k)return;const x=find(e.target.closest('[data-st-r]').dataset.stR);x[k]=k==='m'?entier(e.target.value,1):e.target.value.trim()||x.n;save();draw()});
$('st_bas').addEventListener('click',async e=>{if(e.target.id!=='st_env')return;const t='Pièces à racheter :\n'+ST.filter(bas).map(x=>`${x.m-x.q} x ${x.r} ${x.n}`).join('\n');
 try{if(navigator.share)await navigator.share({title:'Pièces à racheter',text:t});else{await navigator.clipboard.writeText(t);e.target.textContent='Liste copiée ✓'}}catch(z){if(z.name!=='AbortError')$('st_msg').textContent='Envoi impossible ici.'}});
$('st_new').onclick=()=>{const r=$('st_r').value.trim();if(nr(r).length<3){$('st_msg').textContent='Écrivez la référence, 3 caractères au moins.';$('st_r').focus();return}
 const x=add(r,$('st_n').value.trim(),entier($('st_k').value,1));if(vu){assoc(x);vu=null}x.m=entier($('st_m').value,1);save();draw();$('st_msg').textContent=x.n+' : '+x.q+' dans le camion.';$('st_r').value=$('st_n').value='';$('st_k').value=$('st_m').value='1';$('st_man').open=false};

/* ----- Reconnaître une référence dans un texte lu -----
   Le texte d'une étiquette est lu avec des erreurs (O pour 0, I pour 1). On ne garde que ce qui existe dans la base :
   les deux côtés sont ramenés aux mêmes caractères avant la comparaison. */
const pli=s=>nr(s).toUpperCase().replace(/[OQ]/g,'0').replace(/[IL]/g,'1').replace(/S/g,'5').replace(/B/g,'8').replace(/Z/g,'2');
let IDX=null;const idx=()=>{if(!IDX){IDX=new Map();X.PD.parts.forEach(p=>{const k=pli(p[0]);if(!IDX.has(k))IDX.set(k,p)})}return IDX};
X.lireRefs=txt=>{const I=idx(),P=new Set(),A=new Set();
 String(txt).split(/[\n\r]+/).forEach(l=>{const t=l.toUpperCase().split(/[^A-Z0-9.\-\/]+/).filter(x=>/[A-Z0-9]/.test(x));
  for(let i=0;i<t.length;i++)for(let n=1;n<=5&&i+n<=t.length;n++){const s=t.slice(i,i+n).join('');
   // un mot seul : 6 caractères et 5 chiffres ; plusieurs morceaux recollés : 8 caractères
   [s,s.replace(/^[A-Z]+[.\-\/]*/,'')].forEach(v=>{const k=pli(v),d=(nr(v).match(/\d/g)||[]).length;if(k.length>=(n>1?8:6)&&d>=Math.min(5,k.length-1)&&I.has(k)){P.add(I.get(k))}
    else if(/^(00\d{8}|8[67]\d{8,9}|7[67]\d{8})$/.test(k)&&d>=8)A.add(k)})}});
 const L=[...P].filter(p=>![...P].some(o=>o!==p&&pli(o[0]).includes(pli(p[0]))));return {pieces:L,autres:L.length?[]:[...A]}};

/* ----- Résultat d'une lecture ----- */
let vu=null; // dernier code-barres inconnu : associé à la pièce choisie, il sera reconnu la fois suivante
const assoc=x=>{x.cb=x.cb||[];if(vu&&!x.cb.includes(vu))x.cb.push(vu);save()};
function montrer(L,autre,msg){const Z=$('st_res');Z.hidden=false;
 Z.innerHTML=(L.length?L.slice(0,4).map(([r,n])=>{const x=find(r);return `<div class="stf"><b class="r">${esc(r)}</b><span>${esc(n)}</span><small>${x?x.q+' dans le camion':'Pas encore dans le camion'}</small><div><button type="button" class="btn pri" data-sr="1" data-r="${esc(r)}" data-n="${esc(n)}">Ajouter 1</button>${x&&x.q?`<button type="button" class="btn" data-sr="-1" data-r="${esc(r)}" data-n="${esc(n)}">Retirer 1</button>`:''}<button type="button" class="btn" data-sr="fiche" data-r="${esc(r)}">Voir la pièce</button></div></div>`}).join(''):`<p>${esc(msg)}</p>`)
 +(autre?`<button type="button" class="btn pri" data-sr="main" data-r="${esc(autre)}">Ajouter ${esc(autre)} à la main</button>`:'')+'<button type="button" class="btn" data-sr="encore">Lire une autre pièce</button>';
 Z.scrollIntoView({block:'nearest'})}
$('st_res').addEventListener('click',e=>{const b=e.target.closest('[data-sr]');if(!b)return;const a=b.dataset.sr,r=b.dataset.r;
 if(a==='encore')return ouvrir();
 if(a==='fiche'){X.go('pieces');$('pq').value=r;$('pq').dispatchEvent(new Event('input'));return}
 if(a==='main'){$('st_man').open=true;$('st_r').value=r;$('st_n').focus();return}
 const x=add(r,b.dataset.n,Number(a));assoc(x);montrer([[x.r,x.n]]);$('st_msg').textContent=x.n+' : '+x.q+' dans le camion.'});
function trouver(txt){const c=nr(txt);const s=c&&ST.find(x=>nr(x.r)===c||(x.cb||[]).includes(txt));if(s)return [[s.r,s.n]];
 const L=X.lireRefs(txt).pieces.map(p=>[p[0],p[1]]);
 if(!L.length)ST.forEach(x=>{const k=pli(x.r);if(k.length>=6&&pli(String(txt).replace(/[^\w.\-\/\s]/g,'')).includes(k))L.push([x.r,x.n])});return L}

/* ----- Caméra ----- */
let flux=null,tour=0,BD=null;
const codeBarres=async src=>{try{if(!('BarcodeDetector' in window))return[];BD??=new BarcodeDetector();return (await BD.detect(src)).map(x=>x.rawValue).filter(Boolean)}catch(e){return[]}};
const etat=t=>{$('cam_t').textContent=t};
function fermer(){tour++;flux?.getTracks().forEach(t=>t.stop());flux=null;$('cam_v').srcObject=null;if(!$('cam').hidden){$('cam').hidden=true;$('st_scan').focus()}document.documentElement.classList.remove('camon')}
/* Zone du cadre à l'écran, ramenée aux pixels de la vidéo, en gris et agrandie pour la lecture */
function cadre(){const v=$('cam_v'),b=v.getBoundingClientRect(),f=$('cam_f').getBoundingClientRect(),W=v.videoWidth,H=v.videoHeight,k=Math.max(b.width/W,b.height/H),ox=(W*k-b.width)/2,oy=(H*k-b.height)/2,x=(f.left-b.left+ox)/k,y=(f.top-b.top+oy)/k,w=f.width/k,h=f.height/k,z=Math.min(3,1400/w),c=document.createElement('canvas');c.width=Math.round(w*z);c.height=Math.round(h*z);const g=c.getContext('2d');g.filter='grayscale(1) contrast(1.3)';g.drawImage(v,x,y,w,h,0,0,c.width,c.height);return c}
async function ouvrir(){$('st_res').hidden=true;$('st_msg').textContent='';vu=null;
 if(!navigator.mediaDevices?.getUserMedia||!window.lireTexte&&!('BarcodeDetector' in window))return $('st_photo').click();
 const moi=++tour;$('cam').hidden=false;document.documentElement.classList.add('camon');$('cam_x').focus();etat('Ouverture de la caméra…');$('cam_l').hidden=true;
 try{const f=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1080}}});if(moi!==tour){f.getTracks().forEach(t=>t.stop());return}flux=f;
  $('cam_v').srcObject=f;await $('cam_v').play();
  const t=f.getVideoTracks()[0],c=t.getCapabilities?.()||{};if(c.focusMode?.includes('continuous'))t.applyConstraints({advanced:[{focusMode:'continuous'}]}).catch(()=>{});
  $('cam_l').hidden=!c.torch;$('cam_l').setAttribute('aria-pressed','false');$('cam_l').onclick=()=>{const on=$('cam_l').getAttribute('aria-pressed')!=='true';t.applyConstraints({advanced:[{torch:on}]}).then(()=>$('cam_l').setAttribute('aria-pressed',on)).catch(()=>{})}}
 catch(e){if(moi!==tour)return;fermer();$('st_msg').textContent=e.name==='NotAllowedError'?'Caméra refusée. Autorisez-la dans les réglages du navigateur pour ce site, ou touchez « Prendre une photo ».':'Caméra indisponible ici. Touchez « Prendre une photo ».';return}
 etat('Placez la référence ou le code-barres dans le cadre');
 const fin=(L,a,m)=>{if(moi!==tour)return;navigator.vibrate?.(60);fermer();montrer(L,a,m)};
 (async()=>{while(moi===tour){for(const c of await codeBarres($('cam_v'))){if(moi!==tour)return;const L=trouver(c);if(L.length)return fin(L);vu=c;etat('Code-barres lu, mais inconnu. Visez la référence écrite.')}await new Promise(r=>setTimeout(r,250))}})();
 if(!window.lireTexte)return;
 const lus={};let rien=0;
 while(moi===tour){let txt='';try{txt=await window.lireTexte(cadre())}catch(e){if(moi!==tour)return;etat('Lecture du texte pas encore téléchargée : ouvrez cet écran une fois avec du réseau. Les codes-barres marchent.');return}
  if(moi!==tour)return;const L=trouver(txt),{autres}=X.lireRefs(txt);
  // la même référence doit être lue deux fois de suite avant d'être proposée, trois fois si elle est inconnue
  for(const k of L.map(x=>x[0]))if((lus[k]=(lus[k]||0)+1)>1)return fin(L.filter(x=>lus[x[0]]>1));
  for(const k of autres)if((lus[k]=(lus[k]||0)+1)>2)return fin([],k,'Référence lue : '+k+'. Elle n\'est pas dans la base des pièces. Comparez-la avec l\'étiquette.');
  if(++rien===8)etat('Rapprochez-vous, à plat et sans reflet. Allumez la lampe s\'il fait sombre.');await new Promise(r=>setTimeout(r,60))}}
$('st_scan').onclick=ouvrir;$('cam_x').onclick=fermer;$('cam_p').onclick=()=>{fermer();$('st_photo').click()};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('cam').hidden)fermer()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!$('cam').hidden)fermer()});addEventListener('hashchange',()=>{if(!$('cam').hidden)fermer()});

/* ----- Photo : quand la caméra en direct n'est pas possible (page ouverte dans claude.ai, par exemple) ----- */
async function toile(file,max=2000){const u=URL.createObjectURL(file);try{const i=await new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=ko;i.src=u}),k=Math.min(1,max/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(i.naturalWidth*k);c.height=Math.round(i.naturalHeight*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);return c}finally{URL.revokeObjectURL(u)}}
$('st_photo').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const m=$('st_msg');$('st_res').hidden=true;vu=null;m.textContent='Lecture de la photo…';
 let c;try{c=await toile(f)}catch(x){m.textContent='Image illisible, reprenez la photo.';return}
 for(const b of await codeBarres(c)){const L=trouver(b);if(L.length){m.textContent='';return montrer(L)}vu=b}
 let txt='';try{if(window.lireTexte)txt=await window.lireTexte(c);else{const s=await window.claude?.use?.('sample');if(!s){m.textContent='La lecture de photo n\'est pas disponible ici. Écrivez la référence.';return}
   txt=(await s('Photo d\'une pièce détachée de chauffage ou de son étiquette. Recopie toutes les références et tous les numéros imprimés, un par ligne, exactement comme ils sont écrits. Si rien n\'est lisible, réponds RIEN. Aucun autre texte.',{images:[await new Promise(r=>c.toBlob(r,'image/jpeg',0.88))],cache:false})).text}}
 catch(x){m.textContent='Lecture impossible pour le moment. Réessayez, ou écrivez la référence.';return}
 m.textContent='';const L=trouver(txt),a=X.lireRefs(txt).autres[0];montrer(L,L.length?'':a,a?'Référence lue : '+a+'. Elle n\'est pas dans la base des pièces. Comparez-la avec l\'étiquette.':'Aucune référence reconnue. Reprenez la photo de plus près, sans reflet, ou écrivez la référence.')});
X.stockDessiner=draw;}
