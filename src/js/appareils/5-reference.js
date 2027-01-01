/* Référence écrite à la main : même résultat que la photo de plaque, et marche hors ligne */
const cp=s=>plain(s).replace(/[^a-z0-9]/g,''),cut=s=>plain(s).match(/[a-z]+|\d+/g)||[];
V0.concat(G0,P0,N0).forEach(d=>d.cp=cp(d.n));
const serie=s=>{const y=+s.slice(0,2);return(y>=70?1900+y:2000+y)*1e5+ +s.slice(2,7)};
function inSerie(d,q){let m;if(d.b==='fr'&&q.length>=7&&q.length<=9){const x=serie(q);if((m=/n° (\d{7})\d* à (\d{7})/.exec(d.n)))return x>=serie(m[1])&&x<=serie(m[2]);if((m=/à partir du n° (\d{7})/.exec(d.n)))return x>=serie(m[1])}
 if(d.b==='sd'&&/^(0[1-9]|1\d)\d{8}$/.test(q)){const n=plain(d.n),x=+q;if((m=/de (0\d{9}) a (0\d{9})/.exec(n)))return x>=+m[1]&&x<=+m[2];if((m=/avant (0\d{9})/.exec(n)))return x<+m[1];if((m=/apres (0\d{9})/.exec(n)))return x>=+m[1]}return false}
function findRef(q,b){const L=ALL.filter(d=>!b||d.b===b),c=cp(q);if(c.length<2)return{L:[]};
 let R=L.filter(d=>d.cp.includes(c)||c.length>4&&d.rf&&d.rf.some(r=>r.toLowerCase().startsWith(c))).sort((x,y)=>(y.cp===c)-(x.cp===c)||y.cp.startsWith(c)-x.cp.startsWith(c)||x.cp.length-y.cp.length);if(R.length)return{L:R,t:'Modèles trouvés'};
 if(/^\d{7,10}$/.test(c)){R=L.filter(d=>inSerie(d,c));if(R.length)return{L:R,t:'Modèles dont les numéros de série correspondent'}}
 const w=cut(q);R=L.filter(d=>{const h=cut(BR[d.b]+' '+d.n);return w.every(k=>h.some(x=>/\d/.test(k)?x===k:x.startsWith(k)))});if(R.length)return{L:R.sort((x,y)=>x.n.length-y.n.length),t:'Modèles trouvés'};
 // rien d'exact : les modèles qui commencent pareil, présentés comme proches
 for(let n=c.length-1;n>=4&&n>=c.length*.55;n--){const p=c.slice(0,n);if(/^\d+$/.test(p)&&n<8)break;R=L.filter(d=>d.cp.includes(p));if(R.length)return{L:R,t:'Pas de référence identique. Les plus proches',near:1}}
 return{L:[]}}
el('ref_b').innerHTML='<option value="">Toutes les marques</option>'+['sd','elm','bosch','fr','at','th','dk'].map(b=>`<option value="${b}">${BR[b]}</option>`).join('');
let rmax=12;
function drawRef(){const q=el('ref_q').value.trim(),b=el('ref_b').value,r=findRef(q,b);el('ref_r').innerHTML=cp(q).length<2?'':r.L.length?`${r.near?'<p class="warn" style="margin:0">Vérifiez bien le modèle sur la plaque avant de choisir.</p>':''}<h2>${r.t} (${r.L.length})</h2>${dl(r.L.slice(0,rmax))}${r.L.length>rmax?'<button type="button" class="more" data-rm>Afficher la suite</button>':''}`:`<p class="ei" style="margin:0 0 10px">Référence introuvable dans la base. Vérifiez les caractères (O et 0, I et 1), ou écrivez seulement le nom du modèle, sans la fin.</p><div class="dl">${b?`<button type="button" data-go="marque-${b}">Voir tous les modèles ${esc(BR[b])}<small>Liste complète à filtrer</small></button>`:''}<button type="button" data-rai>Demander à l'IA<small>Avec cette référence, en ligne seulement</small></button></div>`}
let rt;el('ref_q').addEventListener('input',()=>{rmax=12;clearTimeout(rt);rt=setTimeout(drawRef,150)});el('ref_b').onchange=()=>{rmax=12;drawRef()};
el('ref_q').addEventListener('keydown',e=>{if(e.key!=='Enter')return;clearTimeout(rt);drawRef();const r=findRef(el('ref_q').value,el('ref_b').value);if(r.L.length===1&&!r.near)go(r.L[0].id);else e.target.blur()});
const refBtns=()=>document.querySelectorAll('[data-ref]').forEach(b=>b.setAttribute('aria-expanded',!el('refp').hidden));
function openRef(){el('plq').hidden=true;el('refp').hidden=false;if(cur==='codes')el('rec').before(el('refp'));else{el('e_q').value='';homeSearch();el('e_plq').after(el('refp'))}refBtns();el('refp').scrollIntoView({block:'nearest'});el('ref_q').focus()}
el('ref_x').onclick=()=>{el('refp').hidden=true;refBtns()};
document.addEventListener('click',e=>{const t=e.target.closest('[data-ref],[data-rm],[data-rai]');if(!t)return;if('ref' in t.dataset){if(el('refp').offsetParent&&!t.closest('#plq'))el('ref_x').click();else openRef()}else if('rm' in t.dataset){rmax+=40;drawRef()}else{el('ai_m').value=((BR[el('ref_b').value]||'')+' '+el('ref_q').value).trim();go('ia')}});

/* Photo de plaque : le résultat s'affiche sur l'écran en cours et propose la fiche de l'appareil */
el('plq_f').addEventListener('change',()=>{el('refp').hidden=true;refBtns();if(cur==='accueil'){el('e_q').value='';homeSearch();el('e_plq').append(el('plq'))}else el('rec').before(el('plq'))},true);
X.openPart=i=>go(V0.find(d=>d.pi===+i).id);
