/* ---------- Codes défaut PAC ---------- */
/* Familles ajoutées depuis les notices : [marque, gamme, type, source, [[code, sens, cause, contrôles]]]. À la fin : l'ordre fixe les adresses des fiches. */
{const NOTC=__DATA__("codes-notices"),PACC=[...__DATA__("codes-pac-clim-cet"),...NOTC.flatMap(([b,n,y,,L])=>L.map(r=>[b,n,...r,y]))],PB={elm:'elm leblanc',bosch:'Bosch',sd:'Saunier Duval',at:'Atlantic',th:'Thermor',dk:'Daikin'},PT={pac:'PAC',clim:'Clim',cet:'Chauffe-eau thermo',cb:'Chauffe-bain gaz'};
X.PACC=PACC;X.PSRC=Object.fromEntries(NOTC.map(f=>[f[1],f[3]]));const nz=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const nc=x=>nz(x).replace(/[.\s]/g,'');
const ex=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
PACC.forEach(r=>{r.n=nc(r[2]);r.h=nz(r.join(' '))});
let lim=40;
function pk(){const q=document.getElementById('pk_q').value.trim(),b=document.getElementById('pk_b').value,qc=nc(q),qw=nz(q).split(/\s+/).filter(Boolean);
 const ty=document.getElementById('pk_t').value;let L=PACC.filter(r=>(b==='all'||r[0]===b)&&(ty==='all'||r[6]===ty));
 if(q){const ex1=L.filter(r=>r.n===qc||r.n.replace(/^f0*/,'f')===qc.replace(/^f0*/,'f')||r.n.replace(/xx$/,'')===qc.replace(/\d+$/,'').replace(/\.$/,'')&&/xx$/.test(r.n));const oth=L.filter(r=>!ex1.includes(r)&&qw.every(w=>r.h.includes(w)));L=ex1.concat(oth)}
 document.getElementById('pk_n').textContent=L.length+' code'+(L.length>1?'s':'');
 document.getElementById('pk_list').innerHTML=L.slice(0,lim).map(r=>`<details class="code"><summary><span class="cd">${ex(r[2])}</span><span class="tt">${ex(r[3])}</span><span class="meta">${ex(PT[r[6]])} · ${ex(PB[r[0]])} · ${ex(r[1])}</span></summary><div class="body">${r[4]?(/^(Remise|Conséquence|Voyants|LED)/.test(r[4])?`<p style="margin:0 0 8px">${ex(r[4])}</p>`:`<p style="margin:0 0 8px"><b>Cause possible :</b> ${ex(r[4])}</p>`):''}${r[5].length?'<ol>'+r[5].map(a=>'<li>'+ex(a)+'</li>').join('')+'</ol>':'<p class="note" style="margin:0">Mode de secours : l\'appareil tente de redémarrer seul. Si le code revient, chercher le code F du même numéro.</p>'}</div></details>`).join('')+(L.length>lim?'<button type="button" class="more" id="pk_more">Afficher plus</button>':'');
 const m=document.getElementById('pk_more');if(m)m.onclick=()=>{lim+=60;pk()}}
document.getElementById('pk_q').addEventListener('input',()=>{lim=40;pk()});document.getElementById('pk_b').addEventListener('change',()=>{lim=40;pk()});document.getElementById('pk_t').addEventListener('change',()=>{lim=40;pk()});pk();}
