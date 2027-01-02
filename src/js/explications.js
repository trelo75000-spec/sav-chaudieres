/* À quoi sert chaque pièce : fiche choisie d'après la désignation du fabricant.
   Les premiers mots comptent le plus ; un accessoire (joint, câble, support...) indique aussi l'organe auquel il est lié. */
const EXF=__DATA__("pieces-explications").fiches.map(([id,nom,motif,acc,res,role,panne,ctrl,prec])=>({id,nom,acc,res,role,panne,ctrl,prec,re:new RegExp('^(?:'+motif+')(?![a-z0-9])')}));
const exMots=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim().split(' ');
const exTrouve=(m,de,n,ok)=>{for(let i=de;i<Math.min(n,m.length);i++){const s=m.slice(i).join(' '),f=EXF.find(f=>ok(f)&&f.re.test(s));if(f)return f}return null};
/* Motifs trop vagues pour dire à quel organe un accessoire est lié */
const EXVAGUE=/^(doc|graisse|hydro|inter|divers|deflect|bruit|moteur)$/;
X.expliquer=p=>{if(p.x!==undefined)return p.x;const m=exMots(p[1]);
  const f=m[0]==='turbine'&&p[2]===3?EXF.find(f=>f.id==='ventilo'):exTrouve(m,0,6,()=>true);
  return p.x=f?{f,lie:f.acc?exTrouve(m,1,9,g=>!g.acc&&!EXVAGUE.test(g.id)):null}:null};
X.explHtml=p=>{const x=X.expliquer(p);if(!x)return '<p class="exr exn">Pas d\'explication pour cette pièce : son nom ne permet pas de savoir à quoi elle sert.</p>';
  const {f,lie}=x,l=(t,v)=>`<dt>${t}</dt><dd>${esc(v)}</dd>`;
  return `<p class="exr">${esc(f.res)}${lie?` <span>Liée à : ${esc(lie.nom.toLowerCase())}.</span>`:''}</p><details class="exd"><summary>Explication détaillée</summary><h4>${esc(f.nom)}</h4><dl>${l('Rôle',f.role)}${lie?l('Organe lié : '+lie.nom.toLowerCase(),lie.res):''}${l('Signes de panne',f.panne)}${l('Contrôle',f.ctrl)}${l('Précautions',f.prec)}</dl><p class="note">Explication générale pour ce type de pièce, choisie d'après son nom. Pour les valeurs et le démontage, suivez la notice du modèle.</p></details>`};
