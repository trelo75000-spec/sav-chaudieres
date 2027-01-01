const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const gl={V:'Verrouillant',B:'Bloquant',R:'Info',D:'Défaut'};
let brand='all',gam='all',typ='d',favOnly=false,lim=40,fav=new Set();const G={all:'Toutes les gammes',c:'Condensation',o:'Cheminée, VMC et anciennes'};
const q=document.getElementById('q'),list=document.getElementById('list'),count=document.getElementById('count'),fb=document.getElementById('fb'),fg=document.getElementById('fg'),ft=document.getElementById('ft'),fv=document.getElementById('fav'),more=document.getElementById('more');
try{brand=localStorage.getItem('dc-brand')||'all';fav=new Set(JSON.parse(localStorage.getItem('dc-fav')||'[]'))}catch(e){}
fb.value=brand;
const saveFav=()=>{try{localStorage.setItem('dc-fav',JSON.stringify([...fav]))}catch(e){}};
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[.\s]/g,'');
rows.forEach(x=>{x.n=norm(x.c);x.h=norm(x.c+' '+x.t+' '+x.k+' '+x.p+' '+x.s.join(' '))});
function render(keep){
  if(!keep)lim=40;
  let t=norm(q.value);t=t.replace(/^f0(\d\d)$/,'f$1');const t2=/^f\d\d$/.test(t)?'f0'+t.slice(1):t;
  const r0=rows.filter(x=>(brand==='all'||x.b===brand)&&(gam==='all'||x.y===gam)&&(typ==='all'||x.m===typ||(t&&/^[sdlpt]\d/.test(t)))&&(!favOnly||fav.has(x.id))&&(!t||x.n.startsWith(t)||x.n.startsWith(t2)||x.h.includes(t)));
  let r=r0;if(t&&t.length<=4){const cm=r0.filter(x=>x.n.startsWith(t)||x.n.startsWith(t2));if(cm.length)r=cm}
  if(t)r.sort((a,b)=>(b.n.startsWith(t)||b.n.startsWith(t2))-(a.n.startsWith(t)||a.n.startsWith(t2)));
  count.textContent=(brand==='all'?'':B[brand]+' · '+scope[brand]+' · ')+r.length+' fiche'+(r.length>1?'s':'')+(favOnly?' en favoris':'');
  const shown=r.slice(0,lim);
  list.innerHTML=r.length?shown.map((x,i)=>`<details class="code" data-i="${rows.indexOf(x)}"><summary><span class="cd">${esc(x.c)}</span><span class="tt">${esc(x.t)}</span><span class="meta"><span class="tag ${x.g}">${gl[x.g]}</span>${esc(B[x.b])}${x.y==='o'?' · ancienne / cheminée':''} · ${esc(x.k)}</span></summary><div class="body"><button type="button" class="star" aria-pressed="${fav.has(x.id)}">${fav.has(x.id)?'★ En favori':'☆ Ajouter aux favoris'}</button>${x.p?`<p style="margin:0 0 8px"><b>Causes possibles :</b> ${esc(x.p)}</p>`:''}${x.s.length?`<ol>${x.s.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>`:''}${x.w?`<p class="warn">${esc(x.w)}</p>`:''}</div></details>`).join(''):(favOnly?'<p>Aucun favori pour l\'instant. Ouvrez une fiche et touchez « Ajouter aux favoris ».</p>':'<p>Aucun code trouvé. Essayez un autre filtre (Type : Tout), sans le point (F28), ou un mot-clé comme « flamme ».</p>');
  more.hidden=r.length<=lim;more.textContent='Afficher plus ('+(r.length-lim)+' restantes)';
  if(r.length===1)list.querySelector('details').open=true;
  if(typeof drawRec==='function')drawRec();
}
let rec=[];try{rec=JSON.parse(localStorage.getItem('dc-rec')||'[]')}catch(e){}
const recEl=document.getElementById('rec');
function drawRec(){const items=rec.map(id=>rows.find(x=>x.id===id)).filter(Boolean);recEl.hidden=!items.length||!!q.value||favOnly;recEl.innerHTML=items.length?'Récents :'+items.map(x=>`<button type="button" data-id="${esc(x.id)}">${esc(B[x.b])} ${esc(x.c)}</button>`).join(''):''}
recEl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const x=rows.find(r=>r.id===b.dataset.id);if(!x)return;brand=x.b;fb.value=x.b;typ='all';ft.value='all';gam='all';fg.value='all';q.value=x.c;render();const d=list.querySelector('details');if(d)d.open=true});
list.addEventListener('toggle',e=>{const d=e.target;if(!d.open||!d.dataset)return;const x=rows[+d.dataset.i];if(!x)return;rec=[x.id,...rec.filter(i=>i!==x.id)].slice(0,8);try{localStorage.setItem('dc-rec',JSON.stringify(rec))}catch(e){}},true);
list.addEventListener('click',e=>{const b=e.target.closest('.star');if(!b)return;const x=rows[+b.closest('details').dataset.i];if(fav.has(x.id))fav.delete(x.id);else fav.add(x.id);saveFav();const on=fav.has(x.id);b.setAttribute('aria-pressed',on);b.textContent=on?'★ En favori':'☆ Ajouter aux favoris'});
fb.addEventListener('change',()=>{brand=fb.value;try{localStorage.setItem('dc-brand',brand)}catch(e){}render()});
fg.addEventListener('change',()=>{gam=fg.value;render()});
ft.addEventListener('change',()=>{typ=ft.value;render()});
fv.addEventListener('click',()=>{favOnly=!favOnly;fv.setAttribute('aria-pressed',favOnly);render()});
more.addEventListener('click',()=>{lim+=60;render(true)});
let tm;q.addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(()=>render(),120)});
document.getElementById('qx').addEventListener('click',()=>{q.value='';render();q.focus()});
render();
addEventListener('claude:export',e=>e.detail.setRows('#list',rows.map(x=>({Marque:B[x.b],Gamme:G[x.y],Favori:fav.has(x.id)?'oui':'',Code:x.c,Signification:x.t,Type:gl[x.g],Cause:x.k,Causes:x.p,Méthode:x.s.join(' / '),Attention:x.w}))));
// Ouvre la rubrique Codes sur une fiche précise
X.openCode=(b,c)=>{X.go('codes');brand=fb.value=b;typ=ft.value='all';gam=fg.value='all';favOnly=false;fv.setAttribute('aria-pressed',false);q.value=c;render();const d=list.querySelector('details');if(d)d.open=true};
