/* ---------- Hors ligne ---------- */
const offBtn=$('offdl');
if(offBtn)offBtn.onclick=async()=>{$('offmsg').textContent='Préparation…';try{let t=await (await fetch(location.href,{cache:'no-store'})).text();t=t.replace(/<!-- frame-runtime -->[\s\S]*?(?=<meta charset)/i,'');if(!/S\.A\.V Chaudière/.test(t))throw new Error('contenu inattendu');deliver(new Blob([t],{type:'text/html'}),'sav-chaudiere.html',$('offmsg'))}catch(e){$('offmsg').textContent='Copie impossible ici ('+e.message+').'}};
