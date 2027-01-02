/* ---------- Dictée vocale ---------- */
{const $=i=>document.getElementById(i);
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const IDS=['r_const','r_diag','r_trav','r_pieces','r_obs','a_ano','a_cons','ai_q','nf_d','ex_s','ex_r','ip_cons'];
const MIC='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
let rec=null,cur=null,base='';
function tip(el,msg){let n=el.parentElement.querySelector('.mictip');if(!n){n=document.createElement('small');n.className='mictip';el.parentElement.append(n)}n.textContent=msg;clearTimeout(n._t);n._t=setTimeout(()=>n.remove(),9000)}
function stop(){try{rec&&rec.stop()}catch(e){}}
function start(ta,btn){if(!SR){tip(ta,'Dictée non disponible dans cette vue : touchez le champ puis le micro du clavier (Gboard).');return}
 if(cur===ta){stop();return}stop();
 rec=new SR();rec.lang='fr-FR';rec.continuous=true;rec.interimResults=true;cur=ta;base=ta.value?ta.value.replace(/\s*$/,' '):'';btn.classList.add('on');btn.setAttribute('aria-pressed','true');
 let fin='';
 rec.onresult=e=>{let inter='';for(let i=e.resultIndex;i<e.results.length;i++){const t=e.results[i][0].transcript;if(e.results[i].isFinal)fin+=t+' ';else inter+=t}ta.value=base+fin+inter;ta.dispatchEvent(new Event('input',{bubbles:true}))};
 rec.onerror=e=>{if(e.error==='not-allowed'||e.error==='service-not-allowed'||e.error==='audio-capture')tip(ta,'Micro bloqué ici : touchez le champ puis le micro du clavier (Gboard), ou autorisez le micro.');else if(e.error!=='no-speech'&&e.error!=='aborted')tip(ta,'Dictée interrompue ('+e.error+').')};
 rec.onend=()=>{btn.classList.remove('on');btn.setAttribute('aria-pressed','false');if(cur===ta){cur=null;ta.value=ta.value.replace(/\s+$/,'');ta.dispatchEvent(new Event('input',{bubbles:true}))}};
 try{rec.start()}catch(e){tip(ta,'Dictée impossible : utilisez le micro du clavier.');btn.classList.remove('on')}}
IDS.forEach(id=>{const ta=$(id);if(!ta)return;const w=document.createElement('div');w.className='micw';ta.before(w);w.append(ta);const b=document.createElement('button');b.type='button';b.className='micb';b.title='Dicter';b.setAttribute('aria-label','Dicter ce champ');b.setAttribute('aria-pressed','false');b.innerHTML=MIC;b.onclick=e=>{e.preventDefault();start(ta,b)};w.append(b)});
// Mise au propre du rapport
let smp=null;(async()=>{try{smp=await window.claude?.use?.('sample')}catch(e){smp=null}})();
const btn=$('r_clean');if(btn)btn.addEventListener('click',async()=>{const F=['r_const','r_diag','r_trav','r_obs'],src={};F.forEach(i=>src[i]=$(i).value.trim());const msg=$('r_clean_m');
 if(!F.some(i=>src[i])){msg.textContent='Dictez ou tapez d\'abord le constat, le diagnostic ou les travaux.';return}
 if(!smp){msg.textContent='La mise au propre par l\'IA ne marche que dans l\'application ouverte sur claude.ai.';return}
 btn.disabled=true;msg.textContent='Mise au propre…';
 const P=`Tu mets au propre le texte d'un rapport d'intervention de chauffagiste, dicté sur le terrain. Corrige l'orthographe, la ponctuation et les mots mal reconnus par la dictée (vocabulaire chauffage : chaudière, électrode, ionisation, vase d'expansion, circulateur, F.28, CO₂, mbar…), garde le sens exact, n'ajoute aucun fait, aucune mesure ni aucune pièce. Style professionnel, phrases courtes, compréhensible par le client. Réponds UNIQUEMENT en JSON avec les mêmes clés : {"r_const":"…","r_diag":"…","r_trav":"…","r_obs":"…"} (chaîne vide si le champ est vide).\n\n`+JSON.stringify(src);
 try{const {text}=await smp(P,{cache:false});const j=JSON.parse(text.slice(text.indexOf('{'),text.lastIndexOf('}')+1));F.forEach(i=>{if(typeof j[i]==='string'&&src[i]){$(i).value=j[i];$(i).dispatchEvent(new Event('input',{bubbles:true}))}});msg.textContent='Texte mis au propre : relisez avant d\'enregistrer.'}
 catch(e){msg.textContent='La mise au propre a échoué, réessayez.'}finally{btn.disabled=false}});
}

{const o=document.getElementById('offn'),u=()=>{o.hidden=navigator.onLine!==false};addEventListener('online',u);addEventListener('offline',u);u()}
