/* ---------- Rapport ---------- */
const today=()=>new Date().toISOString().slice(0,10);
$('r_date').value=today();$('a_date').value=today();
let photos=[];
async function toJpeg(file,max=1280){const url=URL.createObjectURL(file);try{const img=await new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=ko;i.src=url});const s=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight));const c=document.createElement('canvas');c.width=Math.round(img.naturalWidth*s);c.height=Math.round(img.naturalHeight*s);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);return{d:c.toDataURL('image/jpeg',0.75),w:c.width,h:c.height}}finally{URL.revokeObjectURL(url)}}
function drawPhotos(){$('r_phs').innerHTML=photos.map((p,i)=>`<figure><img src="${p.d}" alt="Photo ${i+1}"><button type="button" class="btn" data-rm="${i}">Retirer</button></figure>`).join('')}
$('r_ph').onchange=async e=>{for(const f of e.target.files){try{photos.push(await toJpeg(f))}catch(err){}}e.target.value='';drawPhotos()};
$('r_phs').onclick=e=>{const b=e.target.closest('[data-rm]');if(b){photos.splice(+b.dataset.rm,1);drawPhotos()}};
const RF=['date','type','code','const','diag','trav','pieces','pgs','pgd','co2','cof','coa','peau','tps','tech','obs','signom'];
const rv=k=>$('r_'+k).value.trim();
function curCliApp(cs,as){const c=CL.find(x=>x.id===$(cs).value);return{c,a:c&&c.apps.find(x=>x.id===$(as).value)}}
const frDate=s=>s?new Date(s+'T12:00').toLocaleDateString('fr-FR'):'';
$('r_save').onclick=()=>{const{c,a}=curCliApp('r_cli','r_app');if(!a){$('r_msg').textContent='Choisissez un client et un appareil (onglet Clients) pour enregistrer l\'historique.';return}
  (a.hist=a.hist||[]).push({date:frDate(rv('date')),type:rv('type'),code:rv('code'),txt:[rv('diag'),rv('trav')].filter(Boolean).join(' — ').slice(0,300)});saveCL();$('r_msg').textContent='Intervention ajoutée à l\'historique de '+c.nom+'.'};
$('r_new').onclick=()=>{RF.forEach(k=>{if(!['type','tech','date'].includes(k))$('r_'+k).value=''});$('r_date').value=today();photos=[];drawPhotos();rsig.clear();$('r_msg').textContent=''};
$('r_pdf').onclick=()=>{try{const{c,a}=curCliApp('r_cli','r_app');const d=pdfMake();pdfHeader(d,'Rapport d\'intervention');
  d.kv('Date',frDate(rv('date')));d.kv('Type',rv('type'));d.kv('Technicien',rv('tech'));
  if(c){d.h('Client');d.kv('Nom',c.nom);d.kv('Adresse',[c.adr,c.ville].filter(Boolean).join(', '));d.kv('Téléphone',c.tel)}
  if(a){d.h('Appareil');d.kv('Appareil',[a.marque,a.modele].filter(Boolean).join(' '));d.kv('N° de série',a.serie);d.kv('Mise en service',a.annee);d.kv('Puissance',a.puissance&&a.puissance+' kW');d.kv('Énergie',a.energie)}
  d.h('Intervention');d.kv('Code défaut',rv('code'));[['Constat',rv('const')],['Diagnostic',rv('diag')],['Travaux réalisés',rv('trav')],['Pièces remplacées',rv('pieces')]].forEach(([k,v])=>{if(v){d.text(k,{bold:true});d.text(v)}});
  const m=[['Pression gaz statique',rv('pgs'),'mbar'],['Pression gaz dynamique',rv('pgd'),'mbar'],['CO₂',rv('co2'),'%'],['CO fumées',rv('cof'),'ppm'],['CO ambiant',rv('coa'),'ppm'],['Pression d\'eau',rv('peau'),'bar']].filter(x=>x[1]);
  if(m.length){d.h('Mesures');m.forEach(([k,v,u])=>d.kv(k,v+' '+u))}
  d.kv('Temps passé',rv('tps'));if(rv('obs')){d.h('Observations et conseils');d.text(rv('obs'))}
  if(photos.length){d.h('Photos');photos.forEach(p=>d.img(p.d,p.w,p.h,300,220))}
  d.h('Signature du client');d.kv('Nom',rv('signom'));if(rsig.has())d.img(rsig.jpeg(),rsig.w,rsig.h,220,74);else d.text('(non signée)',{size:9});
  deliver(d.build(),'rapport-'+(c?c.nom.replace(/[^\w-]+/g,'_')+'-':'')+rv('date')+'.pdf',$('r_msg'))}catch(err){$('r_msg').textContent='Le PDF n\'a pas pu être créé : '+err.message}};
