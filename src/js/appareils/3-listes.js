/* Liste par marque ou par type */
let LS=[],lmax=40;
function drawListe(){const q=el('l_q').value,L=matchDev(LS,q),g=L.filter(d=>d.kind!=='v'),v=L.filter(d=>d.kind==='v').sort((a,b)=>a.n.localeCompare(b.n,'fr',{numeric:true}));
 el('l_l').innerHTML=(g.length?`<h2>Gammes avec codes défauts</h2>${dl(g)}`:'')+(v.length?`<h2 style="margin-top:26px">Versions exactes, avec vue éclatée et pièces</h2>${dl(v.slice(0,lmax))}${v.length>lmax?`<button type="button" class="more" data-lm>Afficher plus (${v.length-lmax} restantes)</button>`:''}`:'')||'<p class="ei">Aucun modèle trouvé.</p>'}
el('l_q').addEventListener('input',()=>{lmax=40;drawListe()});
function openListe(k,v){const L=k==='marque'?ALL.filter(d=>d.b===v):ALL.filter(d=>d.y===v);if(!L.length)return false;if(LS.k!==k+v){el('l_q').value='';lmax=40}LS=L;LS.k=k+v;
 el('l_t').textContent=k==='marque'?BR[v]:TYP.find(t=>t[0]===v)[2];el('l_s').textContent='Choisissez l\'appareil : tout ce qui le concerne est sur sa fiche.';drawListe();return true}
