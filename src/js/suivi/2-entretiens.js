/* ---------- Écran Entretiens ---------- */
const ETAT={retard:['En retard','V',0],inconnu:['Date à renseigner','D',1],bientot:['Dans les 60 jours','B',2],rdv:['Rendez-vous pris','D',3],ajour:['À jour','R',4],sans:['Sans suivi','D',5]};
let enF='afaire';
const jourFr=d=>d?d.toLocaleDateString('fr-FR'):'';
const suiviTous=()=>CL.flatMap(c=>(c.apps||[]).map(a=>({c,a,s:echeance(a)}))).sort((x,y)=>ETAT[x.s.etat][2]-ETAT[y.s.etat][2]||(x.s.rdv||x.s.prevu||0)-(y.s.rdv||y.s.prevu||0));
const delai=s=>s.etat==='retard'?`depuis ${-s.jours} jour${s.jours<-1?'s':''}`:s.jours===0?'aujourd\'hui':s.jours===1?'demain':`dans ${s.jours} jours`;
function relance({c,a,s}){const pro=store.get('dc-pro',{}),pac=s.per===24||estPac(a);return `Bonjour${c.nom?' '+c.nom:''}, l'entretien de votre ${pac?'pompe à chaleur':'chaudière'} ${[a.marque,a.modele].filter(Boolean).join(' ')}`.trim()+`${s.prevu?(s.jours<0?' était à faire pour le ':' est à prévoir pour le ')+jourFr(s.prevu):' est à prévoir'}. Quelles sont vos disponibilités pour un rendez-vous ?`+(pro.nom?' '+pro.nom+(pro.tel?', '+pro.tel:''):'')}
function drawEntretiens(){
  const ouverts=new Set([...document.querySelectorAll('.en')].filter(k=>k.querySelector('details[open]')).map(k=>k.dataset.a));
  const T=suiviTous(),n=k=>T.filter(x=>x.s.etat===k).length;
  $('en_n').innerHTML=['retard','bientot','rdv','ajour'].map(k=>`<div><b>${n(k)}</b>${ETAT[k][0]}</div>`).join('');
  document.querySelectorAll('[data-enf]').forEach(b=>b.classList.toggle('on',b.dataset.enf===enF));
  const L=T.filter(x=>enF==='tous'||(enF==='rdv'?x.s.etat==='rdv':['retard','bientot','inconnu'].includes(x.s.etat)));
  $('en_l').innerHTML=L.map(({c,a,s})=>`<article class="sheet en" data-c="${esc(c.id)}" data-a="${esc(a.id)}"><p style="margin:0"><span class="tag ${ETAT[s.etat][1]}">${ETAT[s.etat][0]}</span></p><h3 style="margin:8px 0 2px">${esc(c.nom)}</h3>
<p class="note" style="margin:0">${esc(appLabel(a))}${c.ville?' · '+esc(c.ville):''}</p>
<p style="margin:8px 0">${s.etat==='rdv'?`<b>Rendez-vous le ${jourFr(s.rdv)}</b><br>`:''}${s.prevu?`À faire pour le <b>${jourFr(s.prevu)}</b> (${delai(s)})<br>Dernier entretien : ${jourFr(s.dernier)}`:s.etat==='sans'?'Aucune échéance suivie pour cet appareil.':'Dernier entretien inconnu : indiquez sa date ci-dessous.'}</p>
${c.tel?`<p style="margin:0 0 4px">Téléphone : <a href="tel:${esc(c.tel.replace(/[^\d+]/g,''))}">${esc(c.tel)}</a></p>`:''}
<div><button type="button" class="btn pri" data-en="att">Faire l'attestation</button><button type="button" class="btn" data-en="msg">Copier le message de relance</button></div>
<details class="plusd"${ouverts.has(a.id)?' open':''}><summary>Dates et périodicité</summary><div class="calc"><div class="row"><label>Dernier entretien<input type="date" data-k="ent" value="${s.dernier?isoDate(s.dernier):''}" max="${isoDate(new Date())}"></label><label>Rendez-vous<input type="date" data-k="rdv" value="${esc(a.rdv||'')}"></label><label>Périodicité<select data-k="per">${[[12,'Tous les ans'],[24,'Tous les 2 ans'],[6,'Tous les 6 mois'],[0,'Pas de suivi']].map(([v,t])=>`<option value="${v}"${v===s.per?' selected':''}>${t}</option>`).join('')}</select></label></div></div></details>
<p class="note" role="status" style="margin:4px 0 0"></p></article>`).join('')||`<p class="ei">${T.length?'Rien dans cette liste pour le moment.':'Ajoutez vos clients et leurs appareils dans Intervention, rubrique Clients : leurs échéances apparaîtront ici.'}</p>`;
  const u=n('retard')+n('bientot'),b=$('p_en');if(b)b.textContent=u?`${u} entretien${u>1?'s':''} à prévoir`:'Échéances, relances et rendez-vous';
}
document.querySelectorAll('[data-enf]').forEach(b=>b.onclick=()=>{enF=b.dataset.enf;drawEntretiens()});
const enDe=e=>{const k=e.target.closest('.en'),c=k&&CL.find(x=>x.id===k.dataset.c),a=c&&c.apps.find(x=>x.id===k.dataset.a);return a?{k,c,a,s:echeance(a)}:null};
$('en_l').addEventListener('change',e=>{const f=e.target.dataset.k,x=f&&enDe(e);if(!x)return;
  if(f==='per')x.a.per=+e.target.value;
  else if(f==='ent'&&e.target.value){const d=lireDate(e.target.value),h=(x.a.hist||[]).filter(h=>/entretien|mise en service|installation/i.test(h.type)).some(h=>lireDate(h.date)>d);if(h){x.k.querySelector('[role=status]').textContent='L\'historique contient déjà un entretien plus récent : c\'est lui qui compte.';return}x.a.ent=e.target.value}
  else x.a[f]=e.target.value;
  saveCL()});
$('en_l').addEventListener('click',async e=>{const b=e.target.closest('[data-en]'),x=b&&enDe(e);if(!x)return;
  if(b.dataset.en==='att'){X.go('interv');document.querySelector('[data-seg="att"]').click();$('a_type').value=estPac(x.a)?'pac':'ch';drawPts();$('a_cli').value=x.c.id;fillApp($('a_cli'),$('a_app'));$('a_app').value=x.a.id;preAtt()}
  else{const t=relance(x),m=x.k.querySelector('[role=status]');try{await navigator.clipboard.writeText(t);m.textContent='Message copié : '+t}catch(err){m.textContent=t}}});
$('en_ics').onclick=()=>{const L=suiviTous().filter(x=>x.s.rdv||['retard','bientot','ajour'].includes(x.s.etat)).map(({c,a,s})=>{const h=new Date(),t=new Date(h.getFullYear(),h.getMonth(),h.getDate());return{id:a.id,date:s.etat==='rdv'?s.rdv:s.prevu<t?t:s.prevu,titre:(s.etat==='rdv'?'Entretien ':'Entretien à prévoir : ')+c.nom,lieu:[c.adr,c.ville].filter(Boolean).join(', '),note:[appLabel(a),c.tel].filter(Boolean).join('\n')}});
  if(!L.length){$('en_m').textContent='Aucune échéance datée à exporter.';return}deliver(new Blob([versIcs(L)],{type:'text/calendar'}),'entretiens.ics',$('en_m'))};
X.onCli=drawEntretiens;drawEntretiens();
