/* Navigation : un écran par adresse, le bouton Retour du téléphone fonctionne */
const views=[...document.querySelectorAll('[data-v]')],tabs=[...document.querySelectorAll('.tabs [data-t]')],topA=[...document.querySelectorAll('nav:not(.tabs) a')],navEl=document.querySelector('nav');
const setNh=()=>document.documentElement.style.setProperty('--nh',navEl.offsetHeight+'px');setNh();if(window.ResizeObserver){const roNav=new ResizeObserver(setNh);roNav.observe(navEl)}
const VALID=['accueil','codes','parc','outils','diag','ia','interv','pac','calculs','normes','pieces','cours','procedures','methodes','notices','entretiens','mesures','stock','thermostats'];
var cur=null;const scr={};
function show(h,keep){let m,v=h;if((m=/^(marque|type)-(\w+)$/.exec(h))&&openListe(m[1],m[2]))v='liste';else if(/^app-/.test(h)&&openDev(h))v='appareil';else if(!VALID.includes(h))v=h='accueil';
 if(cur!==null)scr[cur]=scrollY;cur=h;views.forEach(e=>e.hidden=!e.dataset.v.split(' ').includes(v));drawVus();
 const t={accueil:'accueil',liste:'accueil',appareil:'accueil',codes:'codes',parc:'parc',ia:'ia'}[v]||'outils';
 tabs.forEach(a=>{a.classList.toggle('on',a.dataset.t===t);a.toggleAttribute('aria-current',a.dataset.t===t)});topA.forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+(v==='liste'||v==='appareil'?'accueil':v)));
 try{scrollTo(0,keep?scr[h]||0:0)}catch(e){}setNh()}
function go(h,back){if(h===cur)return;show(h,back);try{if(location.hash.slice(1)!==h)location.hash=h}catch(e){}}
addEventListener('hashchange',()=>{const h=location.hash.slice(1)||'accueil';if(h!==cur)show(h,true)});
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a)return;const v=a.getAttribute('href').slice(1);if(!VALID.includes(v))return;e.preventDefault();go(v)});
show(location.hash.slice(1)||'accueil');
X.go=go;X.t={DEV,G0,V0,P0,codesOf,partsOf};
X.stockTuile();
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-th-b]');if(b){X.thermostats(b.dataset.thB);go('thermostats')}});
