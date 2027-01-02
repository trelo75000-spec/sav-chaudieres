/* Thermostats d'ambiance : choix par marque, raccordement, mise en service et pannes.
   thermostats.json : [id, fabricant, nom, références, liaison, alimentation, marques, compatibilité, raccordement, mise en service, pannes, sources, niveau]
   Niveau : n = lu dans la notice ou la documentation du fabricant ; c = à confirmer sur la notice du produit. */
const TH=__DATA__("thermostats"),$=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pl=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const NM={sd:'Saunier Duval',elm:'elm leblanc',bosch:'Bosch',fr:'Frisquet',at:'Atlantic',th:'Thermor',dk:'Daikin'};
const LI={sec:'Contact sec (tout ou rien)',ebus:'Bus eBUS (modulant)',ems:'Bus EMS (modulant)',ot:'OpenTherm (modulant)',io:'Liaison Atlantic (modulant)',frr:'Radio Frisquet (modulant)',dk:'Bus Daikin'};
TH.liste.forEach(t=>{const p=pl([t[1],t[2],t[3],t[7],LI[t[4]],...t[6].map(b=>NM[b]),...t[10].map(x=>x[0])].join(' '));t.h=p+' '+p.replace(/[\s.\-]/g,'')});
const ol=a=>`<ol>${a.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`;
const carte=t=>`<details class="code th" data-th="${t[0]}"><summary><span class="tt">${esc(t[2])}</span><span class="meta">${esc(t[1])} · ${LI[t[4]]}</span></summary><div class="body">
<p><b>Compatible :</b> ${esc(t[7])}</p><p>${t[6].map(b=>`<span class="tag">${NM[b]}</span>`).join(' ')}</p>${t[3]?`<p><b>Références :</b> ${esc(t[3])}</p>`:''}<p><b>Alimentation :</b> ${esc(t[5])}</p>
${t[8].length?'<h4>Raccordement</h4>'+ol(t[8]):''}${t[9].length?'<h4>Mise en service</h4>'+ol(t[9]):''}${t[10].length?`<h4>Pannes et messages</h4><dl>${t[10].map(x=>`<dt>${esc(x[0])}</dt><dd>${esc(x[1])}</dd>`).join('')}</dl>`:''}
<p class="note">${t[12]==='n'?'Source : ':'À confirmer sur la notice du produit. '}${t[11].map(s=>`<a href="${esc(s[1])}" target="_blank" rel="noopener">${esc(s[0])}</a>`).join(', ')}</p></div></details>`;
function draw(){const b=$('th_b').value,l=$('th_l').value,w=pl($('th_q').value).split(/\s+/).filter(Boolean),L=TH.liste.filter(t=>(!b||t[6].includes(b))&&(!l||(l==='sec')===(t[4]==='sec'))&&w.every(k=>t.h.includes(k)));
 // avec une marque choisie, ses propres régulations passent devant les thermostats universels
 if(b)L.sort((x,y)=>x[6].length-y[6].length);
 $('th_m').hidden=!b;if(b)$('th_m').innerHTML=`<h3>Sur un appareil ${NM[b]}</h3><ul>${TH.marques[b].map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`;
 $('th_n').textContent=L.length+(L.length>1?' thermostats':' thermostat');$('th_r').innerHTML=L.map(carte).join('')||'<p class="ei">Aucun thermostat trouvé. Essayez une partie du nom (tybox, mipro, navilink) ou retirez un filtre.</p>'}
['th_q','th_b','th_l'].forEach(i=>$(i).addEventListener('input',draw));
X.thermostats=b=>{$('th_b').value=NM[b]?b:'';$('th_q').value=$('th_l').value='';draw()};draw();
