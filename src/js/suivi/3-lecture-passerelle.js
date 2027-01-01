/* ---------- Lecture des données d'une passerelle (calcul seul, testé dans tests/) ---------- */
// EMS-ESP (elm leblanc, Bosch) : JSON. ebusd (Saunier Duval) : lignes « bai FlowTemp = 38.5;ok ».
function lirePasserelle(txt){const o={},t=String(txt||'').trim();if(!t)return null;
  if(/^[\[{]/.test(t)){const w=(x,k)=>{if(x&&typeof x==='object'){if('value' in x)return w(x.value,k||x.name);for(const j in x)w(x[j],j)}else if(k&&!(k.toLowerCase() in o))o[k.toLowerCase()]=x};w(JSON.parse(t))}
  else for(const l of t.split('\n')){const m=l.match(/^\s*(?:\S+\s+)?([\w.]+)\s*=\s*(.+)$/);if(m)o[m[1].toLowerCase()]=m[2]}
  const n=(...k)=>{for(const i of k)if(o[i]!=null){const v=parseFloat(String(o[i]).replace(',','.'));if(isFinite(v))return v}return null};
  const sd='flowtemp' in o||'waterpressure' in o||'currenterror' in o;
  const r={sd,dep:n('curflowtemp','flowtemp'),ret:n('rettemp','returntemp'),pre:n('syspress','waterpressure'),ion:n('flamecurr'),pui:n('curburnpow'),dem:n('burnstarts'),codes:[]};
  const add=c=>{c=String(c??'').trim().toUpperCase();if(c&&/[1-9A-Z]/.test(c)&&!r.codes.includes(c))r.codes.push(c)};
  if(sd)for(const m of String(o.currenterror??'').match(/\d+/g)||[])add('F.'+m.padStart(2,'0'));
  else{add(o.servicecodenumber);add(o.servicecode);for(const m of String(o.lastcode??'').split(/\s/)[0].match(/[A-Z0-9]+/gi)||[])add(m)}
  r.ok=[r.dep,r.ret,r.pre,r.ion,r.pui,r.dem].some(v=>v!=null)||r.codes.length>0;return r}
