/* Mémoire du téléphone */
const get=k=>{try{return JSON.parse(localStorage.getItem(k)||'[]')}catch(e){return[]}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let parc=get('dc-parc'),vus=get('dc-vus');

const sub=d=>BR[d.b]+' · '+(d.kind==='g'?[pl(codesOf(d).length,'code'),pl(d.m[3].length,'notice'),d.vers.length?pl(d.vers.length,'version'):''].filter(Boolean).join(' · '):d.kind==='p'?TY[d.y]+' · '+pl(d.codes.length,'code'):(d.f?(d.f[3]==='s'?'voyants, sans code':pl(codesOf(d).length,'code')):d.g?'gamme '+d.g.n:d.kind==='n'?TY[d.y]+(d.u?' · page du fabricant':' · vue éclatée')+(d.rf.length?' · réf. '+d.rf.slice(0,2).join(', '):''):'vue éclatée et pièces')+(DOCV[d.id]?' · '+pl(DOCV[d.id].length,'document'):''));
const btn=d=>`<button type="button" data-go="${d.id}">${esc(d.n)}<small>${esc(sub(d))}</small></button>`;
const dl=a=>`<div class="dl">${a.map(btn).join('')}</div>`;

/* Témoins de l'afficheur dessinés comme sur la chaudière */
const temo=c=>{const m=c.match(/^Témoins? ([\d° ]+)$/);if(!m)return'';const on=m[1].match(/\d+/g);return `<span class="tmo" role="img" aria-label="Clignotent : ${m[1]}">${[40,50,60,70,80].map(n=>`<i${on.includes(''+n)?' class="on"':''}>${n}°</i>`).join('')}</span>`};
/* Fiches codes, avec le même favori que la rubrique Codes */
function card(x,tag){if(Array.isArray(x))return `<details class="code"><summary><span class="cd">${esc(x[2])}</span><span class="tt">${esc(x[3])}</span><span class="meta">${esc((tag?BR[x[0]]+' · '+x[1]:TY[x[6]]))}</span></summary><div class="body">${x[4]?`<p style="margin:0 0 8px">${/^(Remise|Conséquence|Voyants|LED)/.test(x[4])?'':'<b>Cause possible :</b> '}${esc(x[4])}</p>`:''}${x[5].length?`<ol>${x[5].map(s=>`<li>${esc(s)}</li>`).join('')}</ol>`:'<p class="note" style="margin:0">Mode de secours : l\'appareil tente de redémarrer seul. Si le code revient, chercher le code F du même numéro.</p>'}</div></details>`;
 return `<details class="code" data-r="${rows.indexOf(x)}"><summary${temo(x.c)?' class="tms"':''}>${temo(x.c)||`<span class="cd${x.c.length>10?' lg':''}">${esc(x.c)}</span>`}<span class="tt">${esc(x.t)}</span><span class="meta"><span class="tag ${x.g}">${gl[x.g]}</span>${tag?esc(B[x.b])+' · ':''}${esc(x.k)}</span></summary><div class="body"><button type="button" class="star" data-st aria-pressed="${fav.has(x.id)}">${fav.has(x.id)?'★ En favori':'☆ Ajouter aux favoris'}</button>${x.p?`<p style="margin:0 0 8px"><b>Causes possibles :</b> ${esc(x.p)}</p>`:''}${x.s.length?`<ol>${x.s.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>`:''}${x.w?`<p class="warn">${esc(x.w)}</p>`:''}</div></details>`}
const key=x=>Array.isArray(x)?norm(x[2]):x.n,hay=x=>Array.isArray(x)?plain(x.slice(1,6).join(' ')):plain(x.c+' '+x.t+' '+x.k+' '+x.p+' '+x.s.join(' '));
const zero=s=>s.replace(/^([a-z])0+(?=\d)/,'$1');
function findCodes(L,q){const t=norm(q);if(!t)return L;const z=zero(t),w=plain(q).split(/\s+/).filter(Boolean),hit=x=>{const k=key(x);return k.startsWith(t)||zero(k).startsWith(z)},eq=x=>key(x)===t||zero(key(x))===z;
 const a=L.filter(hit).sort((m,n)=>eq(n)-eq(m));if(a.length&&/\d|^.{2}$/.test(t))return a;return[...a,...L.filter(x=>!a.includes(x)&&w.every(k=>hay(x).includes(k)))]}

/* Accueil */
const nb=b=>ALL.filter(d=>d.b===b&&d.kind!=='g').length;
el('e_mar').innerHTML=['sd','elm','bosch','fr','at','th','dk'].map(b=>`<button type="button" class="bt" data-go="marque-${b}">${BR[b]}<small>${pl(nb(b),'modèle')}</small></button>`).join('');
const TYP=[['c','fl','Condensation'],['o','fl','Cheminée, VMC, anciennes'],['pac','pac','Pompes à chaleur'],['clim','cl','Climatisation'],['cet','ce','Chauffe-eau thermo'],['cb','fl','Chauffe-bains gaz']];
el('e_typ').innerHTML=TYP.map(([k,i,n])=>`<button type="button" class="bt" data-go="type-${k}">${ic(i)}<span>${n}</span></button>`).join('');
const OUT=[['Dépanner',[['codes','code','Tous les codes défauts','Recherche par marque, gamme et type'],['diag','diag','Diagnostic pas à pas','Par symptôme, avec les valeurs repères'],['ia','ia','Assistant IA','Panne, photos et conformité'],['pac','pac','PAC, clim, hybrides','Codes, diagnostic, mise en service'],['thermostats','th','Thermostats d\'ambiance','Compatibilité, raccordement, pannes'],['mesures','mes','Mesures passerelle','EMS-ESP et ebusd'],['methodes','met','Méthodes et mesures','Combustion, ionisation, pressions']]],
['Documents et pièces',[['notices','not','Notices et vues éclatées','Classées par modèle'],['pieces','pie','Correspondance des pièces','Par référence, pièce ou chaudière'],['stock','cam','Stock du camion','Mes pièces, alerte et lecture par caméra'],['normes','nor','Normes gaz','Les textes et leurs points clés']]],
['Entretenir et rédiger',[['entretiens','cal','Entretiens à prévoir','Échéances, relances, rendez-vous'],['procedures','ent','Procédures','Check-list, mise en service, gaz'],['interv','rap','Intervention','Rapport, attestation, clients'],['calculs','calc','Calculs de terrain','Gaz, combustion, vase, radiateur']]],
['Se former',[['cours','cou','Cours CAP et Bac Pro','46 leçons avec suivi']]]];
const tile=([v,i,n,s])=>`<button type="button" class="bt" data-go="${v}">${ic(i)}<span>${n}</span><small>${s}</small></button>`;
el('o_l').innerHTML=OUT.map(([h,a])=>`<h2>${h}</h2><div class="tb4">${a.map(tile).join('')}</div>`).join('');
el('e_out').innerHTML=['diag','stock','entretiens','interv'].map(k=>tile(OUT.flatMap(o=>o[1]).find(t=>t[0]===k))).join('');
function drawVus(){const L=vus.map(i=>DEV[i]).filter(Boolean);el('e_vus').innerHTML=L.length?'<h2>Reprendre</h2>'+dl(L.slice(0,3)):'';el('p_v').innerHTML=L.length?dl(L):'<p class="ei">Les appareils que vous ouvrez apparaîtront ici.</p>';
 const P=parc.map(i=>DEV[i]).filter(Boolean);el('p_l').innerHTML=P.length?dl(P):'<p class="ei">Aucun appareil pour l\'instant. Ouvrez une fiche et touchez « ☆ Mon parc » pour la retrouver ici en un geste.</p>'}
const matchDev=(L,q)=>{const w=plain(q).split(/\s+/).filter(Boolean);return L.filter(d=>w.every(k=>d.h.includes(k)))};
function homeSearch(){const q=el('e_q').value.trim();el('e_home').hidden=!!q;el('e_res').hidden=!q;if(!q)return;
 const D=matchDev(ALL,q),C=findCodes([...rows,...PACC],q),codeFirst=C.length&&[...rows,...PACC].some(x=>zero(key(x))===zero(norm(q)))||!D.length;
 const a=D.length?`<h2>${pl(D.length,'appareil')}</h2>${dl(D.slice(0,12))}${D.length>12?'<p class="note">Précisez le modèle pour réduire la liste.</p>':''}`:'',c=C.length?`<h2>${pl(C.length,'code')}</h2><div class="cl">${C.slice(0,20).map(x=>card(x,1)).join('')}</div>${C.length>20?'<p class="note">Les 20 premiers sont affichés. Ouvrez l\'appareil pour ne voir que ses codes.</p>':''}`:'';
 el('e_res').innerHTML=(codeFirst?c+a:a+c)||'<p class="ei">Rien trouvé. Essayez une partie du nom, le code sans point (F28), ou photographiez la plaque.</p>'}
let ts;el('e_q').addEventListener('input',()=>{clearTimeout(ts);ts=setTimeout(homeSearch,150)});
