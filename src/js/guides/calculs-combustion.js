const $=i=>document.getElementById(i),nv=i=>parseFloat(String($(i).value).replace(',','.'));
const f=(x,d=1)=>isFinite(x)?x.toLocaleString('fr-FR',{maximumFractionDigits:d,minimumFractionDigits:d}):'—';
function calc(){
  const v=nv('cg_v'),t=nv('cg_t'),pci=nv('cg_g'),m=v/1000/t*3600;
  $('cg_o').innerHTML=`<b>${f(m,3)} m³/h</b>soit environ ${f(m*pci,1)} kW de débit calorifique (PCI)`;
  const o=nv('cc_o'),co=nv('cc_c'),cm=nv('cc_g'),l=20.9/(20.9-o);
  $('cc_o2').innerHTML=o>=20.9||o<0?'O₂ entre 0 et 20,9 %':`<b>λ = ${f(l,2)}</b>excès d'air ${f((l-1)*100,0)} % · CO₂ calculé ${f(cm*(20.9-o)/20.9,1)} % · CO non dilué ${f(co*l,0)} ppm`;
  const r=nv('ct_r'),tt=nv('ct_t'),T=1/(1/298.15+Math.log(r/10)/3977)-273.15,R=10*Math.exp(3977*(1/(tt+273.15)-1/298.15));
  $('ct_o').innerHTML=`<b>${f(T,1)} °C</b>pour ${f(r,2)} kΩ · à ${f(tt,0)} °C la sonde doit lire ≈ ${f(R,2)} kΩ`;
  const V=nv('cv_v'),h=nv('cv_h'),e=nv('cv_t'),sp=nv('cv_s'),pi=h/10+0.3,pf=sp-0.5,vn=V*e/(1-(pi+1)/(pf+1));
  $('cv_o').innerHTML=pf<=pi?'Hauteur trop grande pour ce tarage de soupape':`<b>≥ ${f(vn,1)} L</b>pré-gonflage ${f(pi,1)} bar · pression finale ${f(pf,1)} bar`;
  const qq=nv('cp_q'),dt=nv('cp_d'),pp=nv('cp_p');
  $('cp_o').innerHTML=`<b>${f(qq*dt*1.163/1000,1)} kW</b>transmis · pour ${f(pp,0)} kW à ΔT ${f(dt,0)} K il faut ≈ ${f(pp*1000/(1.163*dt),0)} L/h`;
}
document.querySelectorAll('.calc input,.calc select').forEach(e=>e.addEventListener('input',calc));calc();
const CK=['Interroger l\'usager (pannes, bruits, odeurs) et lire l\'historique des défauts','Pression d\'eau à froid 1–1,5 bar, purge','Vase d\'expansion : pré-gonflage contrôlé','Brûleur et échangeur côté fumées inspectés, nettoyés si besoin (joints neufs)','Électrodes : état et écart','Siphon de condensats nettoyé et rempli','Ventouse ou conduit : état, étanchéité, terminal dégagé','Sécurités testées (S.P.O.T.T. / VMC sur appareils non étanches, soupape)','Étanchéité gaz et pression d\'alimentation','Analyse de combustion Pmax et Pmin (CO₂ ou O₂, CO, température des fumées)','CO ambiant (appareils non étanches)','Chauffage, eau chaude et régulation testés','Compteur d\'entretien remis à zéro (SD I.003, Bosch H13)','Attestation d\'entretien remise sous 15 jours'];
let ck=[];try{ck=JSON.parse(localStorage.getItem('dc-chk')||'[]')}catch(e){}
$('chk').innerHTML=CK.map((t,i)=>`<label><input type="checkbox" id="ck${i}" data-k="${i}"${ck.includes(i)?' checked':''}><span>${esc(t)}</span></label>`).join('');
$('chk').addEventListener('change',()=>{ck=[...$('chk').querySelectorAll('input:checked')].map(e=>+e.dataset.k);try{localStorage.setItem('dc-chk',JSON.stringify(ck))}catch(e){}});
$('chk_reset').addEventListener('click',()=>{ck=[];$('chk').querySelectorAll('input').forEach(e=>e.checked=false);try{localStorage.removeItem('dc-chk')}catch(e){}$('chk_msg').textContent='Check-list remise à zéro.'});
$('chk_copy').addEventListener('click',async()=>{const d=new Date(),txt='Entretien chaudière du '+d.toLocaleDateString('fr-FR')+'\n'+CK.map((t,i)=>(ck.includes(i)?'[x] ':'[ ] ')+t).join('\n');try{await navigator.clipboard.writeText(txt);$('chk_msg').textContent='Compte rendu copié.'}catch(e){$('chk_msg').textContent='Copie refusée par le navigateur.'}});
