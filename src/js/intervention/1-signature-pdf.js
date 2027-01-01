/* ---------- Signature ---------- */
function sigPad(cv){const ctx=cv.getContext&&cv.getContext('2d');if(!ctx)return{clear(){},has:()=>false,jpeg:()=>'',w:cv.width,h:cv.height};let dr=false,last=null,has=false;
  const clear=()=>{ctx.fillStyle='#fff';ctx.fillRect(0,0,cv.width,cv.height);has=false};clear();
  const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]};
  cv.addEventListener('pointerdown',e=>{dr=true;last=pos(e);cv.setPointerCapture(e.pointerId);e.preventDefault()});
  cv.addEventListener('pointermove',e=>{if(!dr)return;const p=pos(e);ctx.strokeStyle='#0b1433';ctx.lineWidth=3;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(...last);ctx.lineTo(...p);ctx.stroke();last=p;has=true;e.preventDefault()});
  ['pointerup','pointercancel','pointerleave'].forEach(t=>cv.addEventListener(t,()=>dr=false));
  return{clear,has:()=>has,jpeg:()=>cv.toDataURL('image/jpeg',0.85),w:cv.width,h:cv.height}}
const rsig=sigPad($('r_sig')),asig=sigPad($('a_sig'));
$('r_sigc').onclick=rsig.clear;$('a_sigc').onclick=asig.clear;

/* ---------- PDF minimal (texte + JPEG) ---------- */
function pdfMake(){
  const W=595.28,H=841.89,M=42;let pages=[],ops,y,imgs=[];
  const map={'€':128,'‚':130,'„':132,'…':133,'•':149,'–':150,'—':151,'‘':145,'’':146,'“':147,'”':148,'œ':156,'Œ':140,'Š':138,'š':154,'Ÿ':159,'ž':158,'Ž':142};
  const rep={'₂':'2','≥':'>=','≤':'<=','Ω':'Ohm','Δ':'Delta ','λ':'lambda','→':'->','←':'<-','✔':'OK','✘':'X','≈':'~','×':'x','·':'-','″':'"','′':"'",'↔':'<->','\u202f':' ','\u00a0':' '};
  const enc=s=>{let o='';for(const ch of String(s??'')){let c=rep[ch]!==undefined?rep[ch]:ch;for(const k of c){let code=map[k]??k.charCodeAt(0);if(code>255)code=63;const ch2=String.fromCharCode(code);o+=(ch2==='('||ch2===')'||ch2==='\\')?'\\'+ch2:ch2}}return o};
  const newPage=()=>{ops=[];pages.push(ops);y=H-M};newPage();
  const need=h=>{if(y-h<M){newPage()}};
  const wrap=(s,size,maxW)=>{const out=[];String(s??'').split('\n').forEach(par=>{let line='';par.split(/\s+/).forEach(w=>{const t=line?line+' '+w:w;if(t.length*size*0.5>maxW&&line){out.push(line);line=w}else line=t});out.push(line)});return out};
  const api={
    text(s,{size=10,bold=false,x=M,maxW=W-2*M,color}={}){wrap(s,size,maxW-(x-M)).forEach(l=>{need(size*1.35);y-=size*1.35;ops.push(`BT ${color||'0 0 0'} rg /${bold?'F2':'F1'} ${size} Tf ${x.toFixed(1)} ${y.toFixed(1)} Td (${enc(l)}) Tj ET`)})},
    gap(h=6){y-=h},
    line(){need(8);y-=4;ops.push(`0.8 0.8 0.8 RG 0.7 w ${M} ${y.toFixed(1)} m ${(W-M).toFixed(1)} ${y.toFixed(1)} l S`);y-=4},
    title(s){api.text(s,{size:16,bold:true,color:'0.04 0.12 0.36'});api.gap(4)},
    h(s){api.gap(6);api.text(s,{size:11.5,bold:true,color:'0.04 0.12 0.36'})},
    kv(k,v){if(v===undefined||v===null||v==='')return;api.text(k+' : '+v,{size:10})},
    img(dataUrl,w,h,maxW=W-2*M,maxH=260){const b=atob(dataUrl.split(',')[1]);const bytes=new Uint8Array(b.length);for(let i=0;i<b.length;i++)bytes[i]=b.charCodeAt(i);const s=Math.min(maxW/w,maxH/h,1);const dw=w*s,dh=h*s;need(dh+6);y-=dh;imgs.push({bytes,w,h});ops.push(`q ${dw.toFixed(1)} 0 0 ${dh.toFixed(1)} ${M} ${y.toFixed(1)} cm /Im${imgs.length} Do Q`);y-=6},
    build(){
      const chunks=[],offs=[];let len=0;
      const push=x=>{const u=typeof x==='string'?Uint8Array.from(x,c=>c.charCodeAt(0)&255):x;chunks.push(u);len+=u.length};
      const obj=(n,body)=>{offs[n]=len;push(`${n} 0 obj\n`);body.forEach(push);push('\nendobj\n')};
      push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
      const nP=pages.length,firstPage=5,firstImg=firstPage+2*nP;
      obj(1,['<< /Type /Catalog /Pages 2 0 R >>']);
      obj(2,[`<< /Type /Pages /Kids [${pages.map((_,i)=>`${firstPage+2*i} 0 R`).join(' ')}] /Count ${nP} >>`]);
      obj(3,['<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>']);
      obj(4,['<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>']);
      const xo=imgs.map((_,i)=>`/Im${i+1} ${firstImg+i} 0 R`).join(' ');
      pages.forEach((p,i)=>{const n=firstPage+2*i;const content=p.join('\n')+`\nBT 0.5 0.5 0.5 rg /F1 8 Tf ${W-M-40} 22 Td (${i+1}/${nP}) Tj ET`;
        obj(n,[`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> /XObject << ${xo} >> >> /Contents ${n+1} 0 R >>`]);
        obj(n+1,[`<< /Length ${content.length} >>\nstream\n`,content,'\nendstream'])});
      imgs.forEach((im,i)=>obj(firstImg+i,[`<< /Type /XObject /Subtype /Image /Width ${im.w} /Height ${im.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${im.bytes.length} >>\nstream\n`,im.bytes,'\nendstream']));
      const total=firstImg+imgs.length,xref=len;
      push(`xref\n0 ${total}\n0000000000 65535 f \n`);for(let i=1;i<total;i++)push(String(offs[i]).padStart(10,'0')+' 00000 n \n');
      push(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
      const out=new Uint8Array(len);let o=0;chunks.forEach(c=>{out.set(c,o);o+=c.length});return new Blob([out],{type:'application/pdf'})}};
  return api}
let DLP=null;try{DLP=window.claude?.use?.('downloads')}catch(e){}
async function deliver(blob,name,msgEl){
  let dl=null;try{dl=DLP?await Promise.race([DLP,new Promise(r=>setTimeout(()=>r(null),4000))]):null}catch(e){}
  if(dl){try{await dl.save({filename:name,data:blob});msgEl.textContent='Fichier enregistré : '+name+'.';return}catch(e){
    const c=e&&e.code;if(c==='declined'){msgEl.textContent='Enregistrement annulé.';return}
    if(c==='rate_limited'){msgEl.textContent='Une demande est déjà ouverte : réessayez dans un instant.';return}
    if(c==='host_unavailable'){msgEl.textContent='Cette version de l\'application Claude ne peut pas enregistrer de fichier. Ouvrez l\'application dans un navigateur (Chrome) ou utilisez la copie hors ligne pour enregistrer le PDF.';return}}}
  try{const url=URL.createObjectURL(blob);msgEl.innerHTML=`Fichier prêt : <a href="${url}" download="${esc(name)}">enregistrer ${esc(name)}</a>`;const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove()}catch(e){msgEl.textContent='Enregistrement impossible ici.'}
}
const pdfHeader=(d,title)=>{const p=store.get('dc-pro',{});if(p.nom)d.text(p.nom,{size:12,bold:true});[p.adr,[p.tel,p.mail].filter(Boolean).join(' · '),p.siret?'SIRET '+p.siret:'',p.qual].filter(Boolean).forEach(l=>d.text(l,{size:9,color:'0.3 0.3 0.3'}));d.gap(8);d.title(title);d.line()};
