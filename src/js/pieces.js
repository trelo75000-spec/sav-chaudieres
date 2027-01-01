const PD=__DATA__("pieces");
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const BN={sd:'Saunier Duval',elm:'elm leblanc / Bosch',bosch:'Bosch',fr:'Frisquet',at:'Atlantic'};
const nz=x=>String(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const nr=x=>String(x).toLowerCase().replace(/[\s.\-\/]/g,'');
const mName=i=>{const m=PD.models[i];return BN[m[0]]+' '+m[1]};
const MN=PD.models.map((m,i)=>nz(mName(i)));
PD.parts.forEach(p=>{p.d=nz(p[1]);p.r=nr(p[0]);p.b=new Set(p[3].map(i=>PD.models[i][0]))});
$('pc').innerHTML='<option value="">Toutes</option>'+PD.cats.map((c,i)=>`<option value="${i}">${esc(c)}</option>`).join('');
X.PD=PD;const ORD=PD.models.map((m,i)=>i).sort((a,c)=>mName(a).localeCompare(mName(c),'fr',{numeric:true}));
const fillM=()=>{const b=$('pb').value,v=$('pm').value;$('pm').innerHTML='<option value="">Toutes les chaudières</option>'+ORD.filter(i=>!b||PD.models[i][0]===b).map(i=>`<option value="${i}">${esc(mName(i))}</option>`).join('');$('pm').value=[...$('pm').options].some(o=>o.value===v)?v:''};
let lim=40,res=[];
function run(){const q=$('pq').value.trim(),b=$('pb').value,c=$('pc').value,m=$('pm').value;const qr=nr(q),words=nz(q).split(/\s+/).filter(Boolean);
  const wm=words.map(w=>{const s=new Set();MN.forEach((n,i)=>{if(n.includes(w))s.add(i)});return s});
  res=PD.parts.filter(p=>(!b||p.b.has(b))&&(c===''||p[2]===+c)&&(m===''||p[3].includes(+m))&&(!q||(qr.length>=4&&p.r.includes(qr))||words.every((w,k)=>p.d.includes(w)||p.r.includes(w)||(wm[k].size&&p[3].some(i=>wm[k].has(i))))));
  if(qr.length>=4)res.sort((x,y)=>(y.r===qr)-(x.r===qr)||(y.r.startsWith(qr))-(x.r.startsWith(qr)));
  lim=40;draw()}
function draw(){$('pcount').textContent=res.length.toLocaleString('fr-FR')+' pièce'+(res.length>1?'s':'')+' sur '+PD.parts.length.toLocaleString('fr-FR')+' · '+PD.models.length+' chaudières';
  $('plist').innerHTML=res.slice(0,lim).map(p=>`<article class="pc"><div class="r">${esc(p[0])}</div><div class="dsg">${esc(p[1])}</div><div class="note" style="margin:2px 0 0">${esc(PD.cats[p[2]])} · ${[...p.b].map(x=>BN[x]).join(', ')}</div>
<details><summary>Compatible avec ${p[3].length} chaudière${p[3].length>1?'s':''}</summary><ul>${p[3].map(i=>`<li>${esc(mName(i))}</li>`).join('')}</ul></details>
<div class="act"><button type="button" class="btn" data-copy="${esc(p[0])}">Copier la référence</button><a class="btn" href="https://www.piecesxpress.com/recherche/?q=${encodeURIComponent(p[0])}" target="_blank" rel="noopener" style="text-decoration:none;display:inline-flex;align-items:center">Prix et dispo</a></div></article>`).join('')||'<p>Aucune pièce trouvée. Essayez une partie de la référence ou un autre mot.</p>';
  $('pmore').hidden=res.length<=lim}
$('pmore').onclick=()=>{lim+=60;draw()};
$('plist').addEventListener('click',async e=>{const b=e.target.closest('[data-copy]');if(!b)return;try{await navigator.clipboard.writeText(b.dataset.copy);b.textContent='Copiée ✓'}catch(err){b.textContent=b.dataset.copy}});
let tq;$('pq').addEventListener('input',()=>{clearTimeout(tq);tq=setTimeout(run,200)});
$('pb').addEventListener('change',()=>{fillM();run()});$('pc').addEventListener('change',run);$('pm').addEventListener('change',run);
fillM();run();
