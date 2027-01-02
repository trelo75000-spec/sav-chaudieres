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
/* Référence partielle : 3 caractères suffisent, à n'importe quelle position, espaces et tirets ignorés.
   score : 4 exacte, 3 début, 2 ailleurs dans la référence, 1 un des mots de la recherche est dans la référence */
X.refPart=q=>{const e=nr(q),w=nz(q).split(/\s+/).map(nr).filter(t=>t.length>2&&/\d/.test(t)),has=(p,t)=>t.length>2&&p.r.includes(t);
  const score=p=>has(p,e)?(p.r===e?4:p.r.startsWith(e)?3:2):w.some(t=>has(p,t))?1:0;
  const mark=p=>{const t=has(p,e)?e:w.find(t=>has(p,t)),m=t&&p[0].match(new RegExp([...t].map(c=>c.replace(/[^a-z0-9]/,'\\$&')).join('[\\s.\\-/]*'),'i'));
    return m?esc(p[0].slice(0,m.index))+'<mark>'+esc(m[0])+'</mark>'+esc(p[0].slice(m.index+m[0].length)):esc(p[0])};
  return {score,mark,sort:L=>L.map(p=>[score(p),p]).sort((x,y)=>y[0]-x[0]).map(x=>x[1])}};
let lim=40,res=[],ref=X.refPart('');
function run(){const q=$('pq').value.trim(),b=$('pb').value,c=$('pc').value,m=$('pm').value;ref=X.refPart(q);const words=nz(q).split(/\s+/).filter(Boolean);
  const wm=words.map(w=>{const s=new Set();MN.forEach((n,i)=>{if(n.includes(w))s.add(i)});return s});
  res=PD.parts.filter(p=>(!b||p.b.has(b))&&(c===''||p[2]===+c)&&(m===''||p[3].includes(+m))&&(!q||ref.score(p)>1||words.every((w,k)=>p.d.includes(w)||(nr(w)&&p.r.includes(nr(w)))||(wm[k].size&&p[3].some(i=>wm[k].has(i))))));
  res=ref.sort(res);
  lim=40;draw()}
function draw(){const n=res.filter(p=>ref.score(p)>1).length;$('pcount').textContent=(n&&n<res.length?n.toLocaleString('fr-FR')+(n>1?' références contiennent':' référence contient')+' « '+$('pq').value.trim()+' », en premier · ':'')+res.length.toLocaleString('fr-FR')+' pièce'+(res.length>1?'s':'')+' sur '+PD.parts.length.toLocaleString('fr-FR')+' · '+PD.models.length+' chaudières';
  $('plist').innerHTML=res.slice(0,lim).map(p=>`<article class="pc"><div class="r">${ref.mark(p)}</div><div class="dsg">${esc(p[1])}</div>${X.explHtml(p)}<div class="note" style="margin:2px 0 0">${esc(PD.cats[p[2]])} · ${[...p.b].map(x=>BN[x]).join(', ')}</div>
<details><summary>Compatible avec ${p[3].length} chaudière${p[3].length>1?'s':''}</summary><ul>${p[3].map(i=>`<li>${esc(mName(i))}</li>`).join('')}</ul></details>
<div class="act"><button type="button" class="btn" data-copy="${esc(p[0])}">Copier la référence</button><button type="button" class="btn" data-cam="${esc(p[0])}">${X.camTxt(p[0])}</button><a class="btn" href="https://www.piecesxpress.com/recherche/?q=${encodeURIComponent(p[0])}" target="_blank" rel="noopener" style="text-decoration:none;display:inline-flex;align-items:center">Prix et dispo</a></div></article>`).join('')||'<p>Aucune pièce trouvée. Essayez une partie de la référence ou un autre mot.</p>';
  $('pmore').hidden=res.length<=lim}
$('pmore').onclick=()=>{lim+=60;draw()};
$('plist').addEventListener('click',async e=>{const b=e.target.closest('[data-copy]');if(!b)return;try{await navigator.clipboard.writeText(b.dataset.copy);b.textContent='Copiée ✓'}catch(err){b.textContent=b.dataset.copy}});
let tq;$('pq').addEventListener('input',()=>{clearTimeout(tq);tq=setTimeout(run,200)});
$('pb').addEventListener('change',()=>{fillM();run()});$('pc').addEventListener('change',run);$('pm').addEventListener('change',run);
fillM();run();X.stockDessiner();
