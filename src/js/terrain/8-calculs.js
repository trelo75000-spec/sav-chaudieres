/* ---------- Calculs ---------- */
function bindCalc(ids,fn){const run=()=>{try{fn()}catch(e){}};ids.forEach(i=>{const el=$(i);el&&el.addEventListener('input',run);el&&el.addEventListener('change',run)});run()}
bindCalc(['rd_s','rd_h','rd_g','rd_ti','rd_te','rd_pn','rd_dr'],()=>{
  const V=num('rd_s')*num('rd_h'),dT=num('rd_ti')-num('rd_te'),P=+$('rd_g').value*V*dT;
  const [d,r]=String($('rd_dr').value).split('/').map(x=>parseFloat(x.replace(',','.')));
  const dTr=(d+r)/2-num('rd_ti'),Pr=num('rd_pn')*Math.pow(Math.max(dTr,0)/50,1.3);
  $('rd_o').innerHTML=`<b>${fr(P,0)} W</b>Besoin de la pièce (volume ${fr(V,1)} m³, ΔT ${fr(dT,0)} K).<br>Le radiateur donne ${fr(Pr,0)} W à ${fr(d,0)}/${fr(r,0)} °C (ΔT ${fr(dTr,1)} K) : ${Pr>=P?'suffisant ✔':'insuffisant ✘'}.`});
bindCalc(['ds_p','ds_e','ds_v','ds_d'],()=>{
  const v=isFinite(num('ds_v'))?num('ds_v'):num('ds_p')*+$('ds_e').value,dose=v*num('ds_d')/100;
  $('ds_o').innerHTML=`<b>≈ ${fr(v,0)} l d'eau</b>Produit à ${fr(num('ds_d'),1)} % : ${fr(dose,1)} l. Rinçage : prévoir au moins 3 fois le volume, soit ${fr(v*3,0)} l, jusqu'à eau claire.`});
bindCalc(['lc_te','lc_td','lc_ti','lc_tx'],()=>{
  const te=num('lc_te'),td=num('lc_td'),ti=num('lc_ti'),p=(td-ti)/(ti-te),f=x=>ti+p*(ti-x);
  $('lc_o').innerHTML=`<b>Pente ${fr(p,2)}</b>Départ conseillé à ${fr(num('lc_tx'),0)} °C extérieur : ${fr(f(num('lc_tx')),0)} °C.`;
  let h='<table class="tb"><tr><th>T° ext.</th>';const xs=[-10,-5,0,5,10,15];h+=xs.map(x=>`<td>${x} °C</td>`).join('')+'</tr><tr><th>Départ</th>'+xs.map(x=>`<td>${fr(Math.max(f(x),ti),0)} °C</td>`).join('')+'</tr></table>';$('lc_tab').innerHTML=h});
bindCalc(['pc_q','pc_d','pc_r','pc_e'],()=>{const P=1.163*num('pc_q')/1000*(num('pc_d')-num('pc_r')),c=P/num('pc_e');$('pc_o').innerHTML=`<b>${fr(P,2)} kW sur l'eau</b>COP instantané : ${fr(c,2)} (P = 1,163 × débit en m³/h × ΔT).`});
bindCalc(['pq_p','pq_dt'],()=>{const q=num('pq_p')/(1.163*num('pq_dt'));$('pq_o').innerHTML=`<b>${fr(q*1000,0)} l/h</b>soit ${fr(q,2)} m³/h pour ${fr(num('pq_p'),1)} kW à ΔT ${fr(num('pq_dt'),0)} K.`});
bindCalc(['eq_f','eq_kg'],()=>{$('eq_o').innerHTML=eqTxt(+$('eq_f').value,num('eq_kg'))});
bindCalc(['hy_e','hy_g','hy_r'],()=>{const c=num('hy_e')/(num('hy_g')/(num('hy_r')/100));$('hy_o').innerHTML=`<b>COP seuil ${fr(c,2)}</b>Au-dessus de ce COP, la PAC coûte moins cher que la chaudière ; en dessous, la chaudière est plus économique.`});
