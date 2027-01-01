/* ---------- Écran Mesures ---------- */
const MEX={e:'{"curflowtemp":61.4,"rettemp":44.8,"syspress":0.7,"flamecurr":0,"curburnpow":0,"burnstarts":18452,"servicecode":"6A","servicecodenumber":227}',s:'bai FlowTemp = 38.5;ok\nbai ReturnTemp = 36.9;ok\nbai WaterPressure = 0.42;ok\nbai currenterror = 22;-;-;-;-'};
let mesR=null;
function fichesDe(c,sd){const k=norm(c);return rows.filter(x=>x.b===(sd?'sd':'elm')&&x.n===k).slice(0,1)}
function drawMesures(){const raw=$('me_raw').value,ex=raw===MEX.e||raw===MEX.s;let err='';mesR=null;
  if(raw.trim())try{mesR=lirePasserelle(raw);if(!mesR.ok){mesR=null;err='Aucune mesure reconnue dans ce texte.'}}catch(e){err='Le texte n\'est pas un JSON complet. Recopiez toute la réponse de la passerelle.'}
  $('me_m').textContent=err||(ex?'Exemple simulé : ce ne sont pas les valeurs d\'une vraie chaudière.':mesR?'Valeurs importées de votre passerelle.':'');
  const r=mesR;$('me_rap').hidden=!r||ex;
  const V=r?[['Départ',r.dep,'°C',1],['Retour',r.ret,'°C',1],['Écart',r.dep!=null&&r.ret!=null?r.dep-r.ret:null,'K',1],['Pression d\'eau',r.pre,'bar',2],['Ionisation',r.ion,'µA',1],['Puissance brûleur',r.pui,'%',0],['Démarrages brûleur',r.dem,'',0]].filter(x=>x[1]!=null):[];
  $('me_v').innerHTML=V.map(([n,v,u,d])=>`<div><b>${fr(v,d)}${u?' '+u:''}</b>${n}</div>`).join('');
  let h='';if(r){
    if(r.pre!=null&&r.pre<1)h+=`<p class="warn">Pression d'eau basse : remplir à 1–1,5 bar à froid, puis chercher la fuite si elle rechute.</p>`;
    if(r.pre!=null&&r.pre>2.5)h+=`<p class="warn">Pression d'eau élevée : contrôler le vase d'expansion et le robinet de remplissage.</p>`;
    if(r.pui>0&&r.ion!=null&&r.ion<5&&!r.sd)h+=`<p class="warn">Ionisation inférieure à 5 µA brûleur en marche (repère de la notice Egalis iCondens) : contrôler électrode, câble et terre.</p>`;
    h+=r.codes.map(c=>{const x=fichesDe(c,r.sd)[0];return `<article class="sheet" style="margin-top:10px"><h3>Code ${esc(c)}</h3><p style="margin:0">${x?esc(x.t):'Code absent des fiches : vérifiez dans la notice du modèle.'}</p>${x?`<button type="button" class="btn" data-mc="${esc(c)}">Ouvrir les contrôles</button>`:''}</article>`}).join('')}
  $('me_a').innerHTML=h;store.set('dc-mes',ex?'':raw.slice(0,3e5))}
$('me_raw').value=store.get('dc-mes','');
$('me_go').onclick=()=>{drawMesures();$('me_v').scrollIntoView({block:'center'})};
$('me_e').onclick=()=>{$('me_raw').value=MEX.e;drawMesures()};$('me_s').onclick=()=>{$('me_raw').value=MEX.s;drawMesures()};
$('me_x').onclick=()=>{$('me_raw').value='';drawMesures()};
$('me_f').onchange=async e=>{const f=e.target.files[0];if(f){$('me_raw').value=(await f.text()).slice(0,3e5);drawMesures()}e.target.value=''};
$('me_a').onclick=e=>{const b=e.target.closest('[data-mc]');if(b)X.openCode(mesR.sd?'sd':'elm',b.dataset.mc)};
$('me_rap').onclick=()=>{const r=mesR;if(!r)return;if(r.pre!=null)$('r_peau').value=r.pre;if(r.codes[0])$('r_code').value=r.codes[0];
  const t=[r.dep!=null&&'départ '+fr(r.dep)+' °C',r.ret!=null&&'retour '+fr(r.ret)+' °C',r.ion!=null&&'ionisation '+fr(r.ion)+' µA'].filter(Boolean).join(', ');if(t)$('r_diag').value=($('r_diag').value.trim()+'\nRelevé passerelle : '+t+'.').trim();
  X.go('interv');document.querySelector('[data-seg="rap"]').click()};
drawMesures();
