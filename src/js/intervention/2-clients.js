/* ---------- Clients ---------- */
let CL=store.get('dc-cli',[]);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const saveCL=()=>{if(!store.set('dc-cli',CL)){$('c_msg').textContent='Mémoire pleine : faites une sauvegarde puis supprimez d\'anciens clients.'}refreshSelects();X.onCli?.()};
const appLabel=a=>[a.marque,a.modele,a.serie?'n° '+a.serie:''].filter(Boolean).join(' ')||'Appareil';
function fillCli(sel,keep){const v=keep??sel.value;sel.innerHTML='<option value="">— Sans fiche client —</option>'+CL.map(c=>`<option value="${c.id}">${esc(c.nom)}${c.ville?' · '+esc(c.ville):''}</option>`).join('');sel.value=CL.some(c=>c.id===v)?v:''}
function fillApp(cliSel,appSel){const c=CL.find(x=>x.id===cliSel.value);const v=appSel.value;appSel.innerHTML='<option value="">—</option>'+(c?c.apps.map(a=>`<option value="${a.id}">${esc(appLabel(a))}</option>`).join(''):'');if(c&&c.apps.some(a=>a.id===v))appSel.value=v;else if(c&&c.apps.length===1)appSel.value=c.apps[0].id}
function refreshSelects(){fillCli($('r_cli'));fillApp($('r_cli'),$('r_app'));fillCli($('a_cli'));fillApp($('a_cli'),$('a_app'));drawCli()}
$('r_cli').onchange=()=>fillApp($('r_cli'),$('r_app'));$('a_cli').onchange=()=>{fillApp($('a_cli'),$('a_app'));preAtt()};$('a_app').onchange=preAtt;
function drawCli(){const q=($('c_q').value||'').toLowerCase();
  $('c_list').innerHTML=CL.filter(c=>!q||JSON.stringify(c).toLowerCase().includes(q)).map(c=>`<article class="sheet cli" data-id="${c.id}"><h3>${esc(c.nom)}</h3><p class="note" style="margin:0">${esc([c.adr,c.ville].filter(Boolean).join(', '))}${c.tel?' · <a href="tel:'+esc(c.tel)+'">'+esc(c.tel)+'</a>':''}</p>
${c.notes?`<p style="white-space:pre-wrap">${esc(c.notes)}</p>`:''}
${c.apps.map(a=>`<div class="app"><b>${esc(appLabel(a))}</b>${a.annee?' · '+esc(a.annee):''}${a.puissance?' · '+esc(a.puissance)+' kW':''}${a.loc?' · '+esc(a.loc):''}
<ul class="hist">${(a.hist||[]).slice().reverse().map(h=>`<li><b>${esc(h.date)}</b> ${esc(h.type)}${h.code?' · code '+esc(h.code):''}${h.txt?' : '+esc(h.txt):''}</li>`).join('')||'<li>Aucune intervention enregistrée.</li>'}</ul>
<button type="button" class="btn" data-act="rap" data-app="${a.id}">Rapport</button><button type="button" class="btn" data-act="att" data-app="${a.id}">Attestation</button><button type="button" class="btn" data-act="note" data-app="${a.id}">Ajouter une note</button><button type="button" class="btn" data-act="delapp" data-app="${a.id}">Supprimer l'appareil</button></div>`).join('')}
<div><button type="button" class="btn" data-act="addapp">Ajouter un appareil</button><button type="button" class="btn" data-act="edit">Modifier</button><button type="button" class="btn" data-act="del">Supprimer le client</button></div>
<div class="cform" hidden></div></article>`).join('')||'<p class="note">Aucun client pour le moment.</p>'}
$('c_q').addEventListener('input',drawCli);
function form(el,fields,vals,onOk){el.hidden=false;el.innerHTML=fields.map(([k,l,t])=>`<label>${l}${t==='ta'?`<textarea data-k="${k}" rows="2">${esc(vals[k]||'')}</textarea>`:`<input data-k="${k}" type="text" value="${esc(vals[k]||'')}">`}</label>`).join('')+'<div><button type="button" class="btn pri" data-ok>Enregistrer</button><button type="button" class="btn" data-ko>Annuler</button></div>';
  el.querySelector('[data-ok]').onclick=()=>{const o={};el.querySelectorAll('[data-k]').forEach(i=>o[i.dataset.k]=i.value.trim());onOk(o)};el.querySelector('[data-ko]').onclick=()=>{el.hidden=true;el.innerHTML=''}}
const CF=[['nom','Nom du client'],['adr','Adresse'],['ville','Code postal et ville'],['tel','Téléphone'],['mail','E-mail'],['notes','Notes (accès, digicode, préférences…)','ta']];
const AF=[['marque','Marque'],['modele','Modèle'],['serie','N° de série'],['annee','Année de mise en service'],['puissance','Puissance (kW)'],['energie','Énergie (G20, propane, PAC…)'],['loc','Emplacement']];
$('c_add').onclick=()=>{const tmp=document.createElement('article');tmp.className='sheet';$('c_list').prepend(tmp);form(tmp,CF,{},o=>{if(!o.nom){o.nom='Client sans nom'}CL.unshift({id:uid(),...o,apps:[]});saveCL()})};
$('c_list').addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const card=b.closest('.cli'),c=CL.find(x=>x.id===card.dataset.id),f=card.querySelector('.cform'),act=b.dataset.act,a=c&&c.apps.find(x=>x.id===b.dataset.app);
  if(act==='edit')form(f,CF,c,o=>{Object.assign(c,o);saveCL()});
  else if(act==='addapp')form(f,AF,{},o=>{c.apps.push({id:uid(),...o,hist:[]});saveCL()});
  else if(act==='note')form(f,[['txt','Note ou panne constatée','ta'],['code','Code défaut']],{},o=>{(a.hist=a.hist||[]).push({date:new Date().toLocaleDateString('fr-FR'),type:'Note',code:o.code,txt:o.txt});saveCL()});
  else if(act==='del'){if(b.dataset.sure){CL=CL.filter(x=>x!==c);saveCL()}else{b.dataset.sure=1;b.textContent='Confirmer la suppression'}}
  else if(act==='delapp'){if(b.dataset.sure){c.apps=c.apps.filter(x=>x!==a);saveCL()}else{b.dataset.sure=1;b.textContent='Confirmer'}}
  else if(act==='rap'||act==='att'){const segB=document.querySelector(`[data-seg="${act}"]`);segB.click();const cs=$(act==='rap'?'r_cli':'a_cli'),as=$(act==='rap'?'r_app':'a_app');cs.value=c.id;fillApp(cs,as);as.value=a.id;if(act==='att')preAtt();window.scrollTo(0,0)}});
$('c_exp').onclick=()=>deliver(new Blob([JSON.stringify({v:1,date:new Date().toISOString(),clients:CL,pro:store.get('dc-pro',{}),ia:X.iaSauver?.(),stock:X.stockSauver?.()},null,1)],{type:'application/json'}),'sauvegarde-clients-'+new Date().toISOString().slice(0,10)+'.json',$('c_msg'));
$('c_imp').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const d=JSON.parse(await f.text());if(!Array.isArray(d.clients))throw 0;const ids=new Set(CL.map(c=>c.id));let n=0;d.clients.forEach(c=>{if(!ids.has(c.id)){CL.push(c);n++}});if(d.pro&&!store.get('dc-pro',null))store.set('dc-pro',d.pro);saveCL();loadPro();const k=X.iaRestaurer?.(d.ia)||0,s=X.stockRestaurer?.(d.stock)||0;$('c_msg').textContent=n+' client(s) restauré(s)'+(k?', '+k+' note(s) de l\'assistant IA':'')+(s?', '+s+' pièce(s) du camion':'')+'.'}catch(err){$('c_msg').textContent='Fichier de sauvegarde non reconnu.'}e.target.value=''};

/* ---------- Mon entreprise ---------- */
const PF=['nom','adr','tel','mail','siret','qual','tech'];
function loadPro(){const p=store.get('dc-pro',{});PF.forEach(k=>$('p_'+k).value=p[k]||'');if(p.tech){if(!$('r_tech').value)$('r_tech').value=p.tech;if(!$('a_tech').value)$('a_tech').value=p.tech}}
PF.forEach(k=>$('p_'+k).addEventListener('input',()=>{const p={};PF.forEach(j=>p[j]=$('p_'+j).value);store.set('dc-pro',p);$('p_msg').textContent='Enregistré.'}));
loadPro();
