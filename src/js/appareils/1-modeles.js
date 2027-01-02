const el=id=>document.getElementById(id);
const I={th:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8 14a4 4 0 1 1 8 0M12 14l2-3"/>',cam:'<path d="M2 6h12v11H2zM14 10h4l4 4v3h-8z"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',cal:'<path d="M4 6h16v15H4zM4 11h16M8 3v5M16 3v5M9 16l2 2 4-4"/>',mes:'<path d="M3 13h4l3-8 4 14 3-6h4"/>',code:'<path d="M12 3 2 20h20zM12 9v5M12 17v.5"/>',diag:'<path d="M5 3v6a4 4 0 0 0 8 0V3M9 13v3a5 5 0 0 0 10 0v-2"/><circle cx="19" cy="12" r="2"/>',not:'<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>',vue:'<path d="m12 3 8 4-8 4-8-4zM4 12l8 4 8-4M4 17l8 4 8-4"/>',pie:'<circle cx="12" cy="12" r="3.5"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l2.8 2.8M16.2 16.2 19 19M19 5l-2.8 2.8M7.8 16.2 5 19"/>',son:'<path d="M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0zM17 6h3M17 10h3"/>',reg:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',ent:'<path d="M9 4h6v3H9zM7 5H5v16h14V5h-2M9 14l2 2 4-4"/>',calc:'<path d="M5 3h14v18H5zM8 7h8M8 12h.5M12 12h.5M16 12h.5M8 16h.5M12 16h.5M16 16h.5"/>',ia:'<path d="M4 5h16v11H9l-5 4z"/>',nor:'<path d="M12 4v16M6 20h12M5 8h14M5 8l-3 6h6zM19 8l-3 6h6z"/>',cou:'<path d="m2 9 10-5 10 5-10 5zM6 11v5c4 3 8 3 12 0v-5"/>',rap:'<path d="M4 20h4L20 8l-4-4L4 16z"/>',met:'<path d="M14 6a4 4 0 0 0-5 5l-6 6 3 3 6-6a4 4 0 0 0 5-5l-3 3-3-3z"/>',pac:'<circle cx="12" cy="12" r="9"/><path d="M12 12c0-4 2-6 4-6M12 12c4 0 6 2 6 4M12 12c0 4-2 6-4 6M12 12c-4 0-6-2-6-4"/>',cl:'<path d="M12 2v20M3.5 7l17 10M20.5 7l-17 10"/>',ce:'<path d="M7 3h10v18H7zM10 21v2M14 21v2M12 8c-2 2.500-2 5 0 5s2-2.500 0-5z"/>',fl:'<path d="M12 22c-4 0-7-3-7-7 0-4 4-6 4-11 3 2 4 4 4 6 1-1 2-2 2-3 3 2 4 5 4 8 0 4-3 7-7 7z"/>'};
const ic=k=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
const plain=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const pl=(n,s)=>n.toLocaleString('fr-FR')+' '+s+(n>1?'s':'');
const BR={...B,th:'Thermor',dk:'Daikin'};
const TY={c:'Chaudière à condensation',o:'Chaudière cheminée, VMC ou ancienne',v:'Chaudière',pac:'Pompe à chaleur',clim:'Climatisation',cet:'Chauffe-eau thermodynamique',cb:'Chauffe-eau et chauffe-bain'};
const {MODELS,PD,PACC,REFS,mountTree,TREES_GAZ,TREES_PAC}=X;

/* Codes propres à chaque gamme : sources d'origine des fiches (src) et mots du champ « cas » */
const src=(...a)=>x=>a.includes(x.src);
const at2=x=>x.src==='at'&&!/^(?!.*Naema).*(Naia 3|Effinox 2)/.test(x.k);
const RULES=[
 ['sd','ThemaPlus Condens',src('sd'),/^themaplus.*condens/,0],
 ['sd','ThemaFast Condens',src('sdNew','sdMenu','sd'),/^themafast.*condens/,1],
 ['sd','SemiaFast Condens',src('sd'),/^semiafast condens/],
 ['sd','Isotwin M Condens',src('sdNew','sdMenu','sd'),/^isotwin (m-?condens|condens t)/,2],
 ['sd','Isotwin Condens F',x=>x.src==='sd'||(x.src==='sdOld'&&/^Isotwin Condens F/.test(x.k)),/^isotwin condens f/],
 ['sd','Isotwin C / V / F',x=>x.src==='sdOld'&&/^Isotwin C\/V\/F/.test(x.k),/^isotwin [cvf] ?(25|30)/],
 ['sd','Isomax Condens',src('sd'),/^isomax condens/],
 ['sd','Thema C / F',x=>x.src==='sdOld'&&(/^Thema (C|E)/.test(x.k)||x.c==='F.36'),/^thema [cf] (as )?25 (e|as)/],
 ['sd','ThemaClassic',x=>x.src==='sd'||(x.src==='sdOld'&&/^ThemaClassic/.test(x.k)),/^themaclassic [cvf] 25/],
 ['sd','ThemaPlus C / F',x=>x.src==='sd'||(x.src==='sdOld'&&(/ThemaPlus C\/V/.test(x.k)||x.c==='F.36')),/^themaplus [cf] 25 e/],
 ['elm','Mégalis Condens / Egalis',src('heat','ems'),/gva?s?c(14|24)( b\d+)? 5m|icondens|gv[as] ic/],
 ['elm','Mégalis / Egalis Condens GVAC 24',src('heat','ems'),/^gvac2[45] 1/],
 ['elm','Mégalis R',src('heat','ems'),/gvac21 6r/],
 ['elm','Egalis Ballon',src('heat','ems'),/^$/,4],
 ['elm','Cotronic NGLM',src('cot5','cot7'),/^nglm2[34]/],
 ['elm','Mégalis GLA',x=>x.src==='elmOld'&&/Mégalis|GLA/.test(x.k),/(ngla|cgla|ngva|cgva).*[345]h|^megalis n\/cg.a24-3$/],
 ['elm','Egalis GLM',x=>x.src==='elmOld'&&/Egalis GLM/.test(x.k),/^eg[lv]m2[38]|^egalis eg[lv]m/],
 ['bosch','Condens 8300i',src('heat','ems'),/^gc8300iw/,5],
 ['bosch','Condens 2300i',src('heat','ems'),/^gc2300/],
 ['bosch','Condens 7000i',src('heat','ems'),/^gc[79]000|cerapur/],
 ['fr','Hydromotrix Condensation',src('fr'),/^hydromotrix condensation visio/,6],
 ['fr','Hydroconfort Condensation',src('fr'),/^hydroconfort condensation visio/],
 ['fr','Prestige Condensation',src('fr'),/^prestige condensation visio/],
 ['fr','Hydromotrix / TGP',src('frOld'),/^tgp|^hydromotrix (23|32|45)/],
 ['fr','Hydromotrix Evolution',src('frV'),/^hydromotrix (vent\.)?evolution/,7],
 ['fr','Hydromotrix Tradition',src('frV'),/^hydromotrix tradition visio/],
 ['at','Naema 2 Micro',at2,/^naema 2 micro/,3],
 ['at','Naema 2 Duo',at2,/^naema 2 duo/],
 ['at','Naema 3',at2,/^naema 3/],
 ['at','Naia 2',at2,/^naia 2/],
 ['at','Naia 3',src('at'),/^naia 3/],
 ['at','Effinox 2',src('at'),/^effinox/],
 ['at','Perfinox 2',at2,/^perfinox/]];

const DEV={},G0=[],V0=[],P0=[];
MODELS.forEach((m,i)=>{const r=RULES.find(r=>r[0]===m[0]&&m[1].startsWith(r[1]));
 const d={id:'app-g'+i,kind:'g',b:m[0],n:m[1],y:m[2],m,r,vers:[]};DEV[d.id]=d;G0.push(d)});
PD.models.forEach((m,i)=>{const b=m[0]==='elm'&&/^GC\d/.test(m[1])?'bosch':m[0],n=plain(m[1]);
 const ex=G0.find(d=>d.m[4].some(l=>new RegExp('(nomenclature-|index=)'+m[2]+'(\\D|$)').test(l[1])));
 const g=G0.find(d=>d.b===b&&d.r&&d.r[3].test(n))||ex;
 let id='app-v'+m[2],k=0;while(DEV[id])id='app-v'+m[2]+'-'+(++k);
 const d={id,kind:'v',b,n:m[1].replace(/\s*@\s*(\S+)\s*>\s*(\S+)/,' (n° $1 à $2)').replace(/\s*@\s*(\S+)\s*>\s*$/,' (à partir du n° $1)').replace(/\s*@\s*(\S+)\s*-?\s*$/,' (n° $1)'),y:g?g.y:'v',pi:i,nom:m[2],g};DEV[d.id]=d;V0.push(d);if(g)g.vers.push(d)});
{const seen={};PACC.forEach(r=>{const k=r[6]+'|'+r[0]+'|'+r[1];if(!seen[k]){const d=seen[k]={id:'app-p'+P0.length,kind:'p',b:r[0],n:r[1],y:r[6],codes:[]};DEV[d.id]=d;P0.push(d)}seen[k].codes.push(r)})}
/* Modèles sans liste de pièces : nom, références et lien vers la vue éclatée ou la page du fabricant.
   Pas de rattachement par le nom chez Atlantic : Perfinox et Effinox Condens ne sont pas des Perfinox 2 et Effinox 2. */
const N0=[],CPL=__DATA__("modeles-complement");
CPL.gammes.forEach(([b,y,n,u])=>{const d={id:'app-o'+plain(b+n).replace(/\+/g,'plus').replace(/[^a-z0-9]/g,''),kind:'n',b,y,n,u,ids:[],rf:[]};DEV[d.id]=d;N0.push(d)});
CPL.modeles.forEach(([b,y,n,ids,rf])=>{const p=plain(n),g=b==='sd'&&/^(c|o|v)$/.test(y)&&G0.find(d=>d.b===b&&d.r&&d.r[3].test(p)),d={id:'app-v'+ids[0],kind:'n',b,y:g?g.y:y,n,ids,rf,g:g||undefined};DEV[d.id]=d;N0.push(d)});
Object.values(DEV).forEach(d=>d.h=plain(BR[d.b]+' '+d.n+' '+(d.m?d.m[5]:'')+' '+(d.rf?d.rf.join(' '):'')+' '+TY[d.y]));
/* Versions rattachées une par une à leur famille de codes : [marque, nom de version, filtre, niveau, d'où vient la liste]
   n = notice de ce modèle ou de sa série ; g = même génération d'électronique, déduit ; s = pas d'afficheur, voyants seulement */
const has=(...a)=>x=>a.includes(x.k),basN=/^F\.(0[0-3]|1[0-3]|2[0246-9]|23|33|36|49|6[1-5]|70|75|81|86)/,u=(...f)=>x=>f.some(g=>g(x));
const BASN=x=>(x.src==='sd'&&basN.test(x.c))||(x.src==='sdOld'&&(x.c==='F.36'||/^ThemaClassic/.test(x.k))),F2=x=>x.src==='sd'&&!/^F\.(26|33|42|52|53|54|56|57|76|81|82)/.test(x.c),T25=x=>x.src==='sdOld'&&/^Thema (C|E)/.test(x.k);
const HC=src('heat','ems','elmI'),H4=x=>x.src==='elmOld'&&/Mégalis|GLA|TA 211/.test(x.k),H6=src('elmH'),COT=x=>x.src==='elmOld'&&/NGLM/.test(x.k);
const K={k24:'Thema et ThemaClassic C/F 24 E (AS compris)',iso:'Isotwin C 24 E / C 24 EV / F 24 E',tp:'ThemaPlus C/F 24 E',sp:'Isosplit C/F 24 à 35',fa:'Isofast C/F 24 à 35 (1998)',ec:'Ecosy 24 E',v:'Thema C 19 / C 23 / F 23 et AS 14 / AS 23',p:'ThemaPlus C 23 E / F 23 E',t:'Thematek 18 / 24',h:'Themis'};
const FAM=[
 ['sd',/^(duomax|heliotwin) condens/,src('sd'),'n','Notice Duomax Condens et Heliotwin Condens'],
 ['sd',/^thema condens as (15|25) cs1/,src('sdNew','sdMenu'),'n','Notice Thema Condens AS 15-CS/1 et AS 25-CS/1 (2024), codes à 3 chiffres'],
 ['sd',/^(semia|thema) condens as (12|25)[ -]a/,F2,'n','Notice Semiafast Condens / Semia Condens AS 12-A et AS 25-A'],
 ['sd',/^isofast 21 condens/,F2,'n','Notice Isofast 21 Condens F 25 A (codes affichés sans point : F22, F28)'],
 ['sd',/^thema condens (f as (12|25)|f(25|30))/,F2,'g','Même génération que Isofast 21 Condens et Isotwin Condens F 25 A'],
 ['sd',/^thema(plus|classic) [cv] (ma )?18 24/,BASN,'n','Notice ThemaPlus bas NOx (MA 18/24)'],
 ['sd',/^(themafast [cv] (25|30)|thema c 10 as)/,BASN,'n','Notice Thema C10 AS et ThemaFast C25, V25, C30'],
 ['sd',/^themaclassic [cf] 25 (e|as)/,T25,'n','Notice Thema et ThemaClassic 25 E'],
 ['sd',/^themaplus ([cf] 25 e|[cf] 30 e)/,T25,'n','Notice ThemaPlus C/F 25 E et 30 E (F2, F3, F5) ; F1 comme sur Thema 25 E'],
 ['sd',/^themaplus [cf] 24 e/,has(K.tp),'n','Dossier de formation ThemaPlus 24 E'],
 ['sd',/^themaplus [cf] 23 e/,has(K.p),'s','Notice ThemaPlus C 23 E, C 23 EV, F 23 E'],
 ['sd',/^(themaclassic [cf] 24|thema [cf] (as )?24|thema c as 16)/,has(K.k24),'n','Notice Thema et ThemaClassic 24 E, AS compris'],
 ['sd',/^thema (c 19|[cf] (as )?23|c (as )?14)/,has(K.v),'s','Notice Thema C 19, C 23, AS 14 et AS 23'],
 ['sd',/^thematek/,has(K.t),'s','Notice Thematek'],
 ['sd',/^isotwin [cf] 24 (e|ev)( |$)(?!a)/,has(K.iso),'n','Notice Isotwin C 24 E, C 24 EV, F 24 E'],
 ['sd',/^isotwin [cf] 24/,has(K.iso),'g','Même génération que Isotwin 24 E'],
 ['sd',/^isosplit condens/,x=>x.k===K.sp&&/^2[13]$/.test(x.c),'n','Notice Isosplit Condens F 30 E et F 35 E (seuls codes détaillés)'],
 ['sd',/^isosplit/,has(K.sp),'n','Notice Isosplit C 24 EV, C 28 E, C 35 E, F 30 E, F 35 E'],
 ['sd',/^isofast [cf] ?(28|35) e( nox)?$/,has(K.fa),'n','Notice Isofast 1998 (codes détaillés par la notice)'],
 ['sd',/^isofast [cf] ?24 e/,has(K.fa),'g','Même série que Isofast 28 E et 35 E (1998)'],
 ['sd',/^ecosy 24 e/,has(K.ec),'n','Notice Ecosy 24 E'],
 ['sd',/^themis (?!twin)/,has(K.h),'s','Notices Themis'],
 ['elm',/^soltis s?condens elsc/,src('elsc'),'n','Notice Soltis Condens, codes à 2 caractères et numéro de cause'],
 ['elm',/ic ?24[ -]4[28]/,src('ems','iCond'),'n','Notice Egalis Ballon iCondens, codes à 3 et 4 chiffres'],
 ['elm',/^(gh[as] ?c|egalis ghsc|megalis ghac)/,HC,'g','Système hybride avec chaudière condensation Heatronic'],
 ['elm',/^acleis nglm2\d-5h/,src('cot5'),'n','Notice Acléis NGLM 24-5H, 24-5S, 23-5H5 (réf. 6 720 618 952, page 57)'],
 ['elm',/^acleis ngvm24-5h/,src('cotG'),'n','Notice Acléis NGVM 24-5H (réf. 6 720 618 952, page 57)'],
 ['elm',/^nglm2[34] 6h|^acleis glm v6/,src('cot5'),'n','Notice Acléis 6H (réf. 6 720 804 060, page 42)'],
 ['elm',/^ngvm24 6h|^acleis gvm v6/,src('cotG'),'n','Notice Acléis 6H (réf. 6 720 804 060, page 42)'],
 ['elm',/^nglm2[34] 7m/,src('cot7'),'n','Notice Acléis NGLM 7M (réf. 6 720 811 750, page 37)'],
 ['elm',/^nglm2[34][ -]7xn/,src('cot7'),'n','Notice Acléis bas NOx 7X (réf. 6 720 818 432, page 36)'],
 ['elm',/^nglm2[34][ -]8xn/,src('cot7'),'n','Notice Acléis bas NOx NGLM 23-8X.5 (réf. 6 720 883 919, page 37)'],
 ['elm',/^cglm2[34] [78]xn/,src('cot7'),'g','Même génération que Acléis bas NOx NGLM 24-7XN et 23-8XN5'],
 ['elm',/^(cg|ng)[lv]m23 [12]h|^acleis g[lv]m v1/,src('elmV'),'s','Notice Acléis GLM / GVM 23-1H et 23-2H'],
 ['elm',/^[bj]g[lv]m23 [12]h/,src('elmV'),'s','Même type que Acléis GLM / GVM 23-1H et 23-2H'],
 ['elm',/^(?!.* 2hn?$)(svb ?cs? ?(14|22|30)[ /](75|100|150|210)|stellis svb c)/,HC,'n','Notices Stellis Module condensation (codes Heatronic)'],
 ['elm',/^(gvsc35 1m|gvsc42 1h|gvtc24|odealis gvtc|gvbc24|egalis gvbc|egalis gvs c (14|24)|acleis gvm c 24)/,HC,'n','Notice de la série (codes Heatronic)'],
 ['elm',/^(svb ?c|svbcs|stellis (gv|svb)|gvs ?c|gvm ?c|egalis gvsc|acleis gvmc|agvm?ac|agvmc|axelis agvmc|agvac)/,HC,'g','Condensation à régulation Heatronic : mêmes codes à 2 caractères'],
 ['elm',/^[cn]g[lv]a2[34] 6[hs]|^megalis c\/ng[lv]a(23|24)-[56]|^egalis ng[lv]s(14|24)-5h/,H6,'n','Notice Mégalis / Egalis 5H et 6H'],
 ['elm',/^[cn]g[lv]b2[348]-4h|^egalis nglb\/ngvb4h/,H6,'n','Régulation Heatronic III selon la notice ; liste de la notice Mégalis 5H / 6H'],
 ['elm',/^ngva24-3r|^egalis ng[lv]s(28|35)-4h/,H4,'g','Même génération que Mégalis / Egalis 3H-4H'],
 ['elm',/^(odealis )?ng[lv]t/,H6,'g','Odéalis : afficheur Heatronic (A4 cité par sa notice) ; liste de la notice Mégalis 5H / 6H'],
 ['elm',/^[cn]g[lv]a2[348] [17]|^megalis n\/cg[lv]a24\/28|^[cn]g[lv]b2[348] [125]|^egalis nglb\/ngvb$/,H6,'g','Même afficheur Heatronic que Mégalis 5H / 6H'],
 ['bosch',/^gc(5300|5700|8700)iw/,src('ems','bosI'),'n','Notices Condens 5700i et 8700i, codes à 3 et 4 chiffres'],
 ['bosch',/^fbgc 25c r n$/,src('bosF'),'n','Notice Condens 3500 F'],
 ['bosch',/^fbgc 25c rd? c120/,src('bosF'),'g','Même corps que Condens 3500 F FBGC 25C R N'],
 ['fr',/condensation visio|solaire/,src('fr'),'n','Notice Frisquet Condensation Visio, messages en clair'],
 ['fr',/visio/,src('frV'),'n','Notice Hydromotrix Visio, messages en clair'],
 ['fr',/evolution|condensation/,src('frS'),'s','Notice Hydromotrix, Hydroconfort, Bicérame, Prestige à satellite'],
 ['fr',/ 2000$|^prestige 30 2000|^(hydromotrix|prestige) tradition/,src('frS'),'g','Modèles des années 2000 : même tableau à voyants que les versions à satellite'],
 ['fr',/^bicerame/,src('frS'),'s','Notice Hydromotrix, Hydroconfort, Bicérame, Prestige à satellite'],
 ['at',/^tweetie/,src('atT'),'n','Notice Tweetie'],
 ['at',/^(naema (20|duo 30|micro (25|30|35))|naia (12|duo 3[05]|micro (25|30|35)))/,at2,'g','1re génération : affichage « E » suivi du numéro, mêmes numéros que Naema 2 et Naia 2']];
/* Pourquoi rien n'est rattaché : dit clairement ce qu'on sait */
const NOF=[['fr',/^(?!utm|.*classic)/,'Chaudière d\'avant 2000, à voyants vert et rouge : pas de code à lire.'],['bosch',/^fbo/,'Chaudière au sol fioul : lire d\'abord le voyant du coffret du brûleur.'],['bosch',/^coffret/,'Accessoire de commande, pas une chaudière.'],['sd',/^module harmony/,'Accessoire, pas une chaudière.'],['elm',/^hestea|^cocineo|^elitis/,'Aucune notice de dépannage trouvée pour cet appareil.'],['sd',/^sd \d/,'Modèle d\'avant 1993 : aucune notice avec des codes trouvée.'],['at',/^idra/,'Les fiches « Idra 3224 V / SV et 3228 SV » sont les plus proches, sans confirmation pour cette version.']];
[...V0,...N0.filter(d=>/^[cov]$/.test(d.y))].forEach(d=>{const n=plain(d.n).replace(/ ?@.*| \(.*| - 77\d+.*| (apres|avant) \d.*| de 19\d\d.*/,'').trim(),f=FAM.find(f=>f[0]===d.b&&f[1].test(n));
 if(f&&(!d.g||/^(themaclassic|themaplus) [cf] 25 e|visio|evolution|^nglm2[34][ -][12678]/.test(n)))d.f=f;else if(!d.g){const w=NOF.find(f=>f[0]===d.b&&f[1].test(n));if(w)d.w=w[2]}});
/* Codes des modèles ajoutés (PAC, clim, chauffe-eau) : [marque, type, nom, gammes de codes, niveau, source] ; mêmes niveaux que FAM.
   Plusieurs gammes : la première fait foi, les suivantes complètent les codes absents. */
const RAD='Splits résidentiels Daikin (guide Après-vente)',A3E='Daikin Altherma 3 R F (unité extérieure)',A3I='Daikin Altherma 3 R F (unité intérieure)',FJ='Clim Atlantic (Fujitsu) : Takao M2 et gammes murales, consoles, gainables',FTX='Clim murale Daikin (FTXF, et splits domestiques de la même génération)';
const FAMN=[
 ['dk','clim',/^(ftxf|rxf)\d/,[FTX,RAD],'n','Notice Daikin FTXF, complétée par le guide Après-vente des splits résidentiels'],
 ['dk','clim',/^(rxys|rxmq|rxmlq)/,['VRV et mini VRV Daikin (guide Après-vente)'],'g','Guide Après-vente Daikin, colonne VRV'],
 ['dk','clim',/^(ftx|ctx|rx[a-z]{0,3}\d|arx|atx|rks|fvx|cvx|fdx|[2-5]mx)|^(stylish|emura|ururu|perfera|comfora|sensira|multi)/,[FTX,RAD],'g','Codes communs aux splits résidentiels Daikin (notice FTXF et guide Après-vente)'],
 ['dk','clim',/^(f[bhfadvnuc][a-z]{1,3}\d|rz|az)/,['Sky Air Daikin (guide Après-vente)'],'g','Guide Après-vente Daikin, colonne Sky Air'],
 ['dk','pac',/^(ehv[hxz]\d\dsu?\d\d[de]|erga)/,[A3E,A3I],'n','Guides de référence Daikin Altherma 3 R F (4P495248 et 4P596806)'],
 ['dk','pac',/^ehb[hx]\d\d[de]/,[A3E,A3I],'g','Même génération que Altherma 3 R F (ERGA + EHVH)'],
 ['dk','pac',/^(ehv[hx]0\dsu?\d\dcb|ehb[hx]0\dcb|erlq00)/,['Altherma basse température (ERLQ + EHVH, EHVX, EHBH, EHBX)'],'n','Guide de référence Daikin ERLQ004 à 008 (4P449975-1)'],
 ['dk','pac',/^(ehv[hxz]1\dsu?\d\dcb|ehb[hx]1\dcb|ehb[hx]\d\dca|er[lh]q01)/,['Altherma basse température (ERLQ + EHVH, EHVX, EHBH, EHBX)'],'g','Même série que ERLQ004 à 008 (versions CB) ; les codes intérieurs figurent aussi dans le guide ERHQ/ERLQ011 à 016'],
 ['dk','pac',/^ehs[hx]b?\d\dp\d\d(a|ba|bb|b|d)\d?$/,['Altherma ECH2O (EHSH, EHSX et versions B)'],'n','Notices Daikin Altherma ECH2O, séries A, B et D'],
 ['dk','pac',/^ehs[hx]b?\d\dp\d\dd/,['Altherma ECH2O (EHSH, EHSX et versions B)'],'g','Même gamme que la notice ECH2O série D'],
 ['at','clim',/^(asyg|aoyg|auxg|auyg|arxg|aryg|agyg|abyg)/,[FJ],'g','Notice Atlantic Takao M2 : codes Fujitsu à 2 caractères de la même génération'],
 ['at','pac',/extensa (duo )?ai .*r32/,['Alfea Extensa A.I. R32 (régulateur)','Alfea Extensa A.I. R32 / Excellia S (unité extérieure)'],'n','Notice Alféa Extensa A.I. R32'],
 ['at','pac',/^alfea excellia s( duo)?\+?$/,['Alfea Excellia S / Extensa M (afficheur)','Alfea Extensa A.I. R32 / Excellia S (unité extérieure)'],'n','Notice Alféa Excellia S'],
 ['at','cet',/^calypso (connecte|vs)/,['Chauffe-eau thermodynamique Atlantic Calypso'],'g','Notice Atlantic Calypso'],
 ['th','clim',/^niseko/,['Clim murales Atlantic Kazendo / Thermor Niseko (unité intérieure)','Clim murale Thermor Niseko (unité extérieure)'],'g','Notice Thermor Niseko'],
 ['th','cet',/^aeromax (5|split 3)/,['Chauffe-eau thermodynamique Thermor Aeromax 5 / Aeromax Split 3'],'n','Notices Thermor Aeromax 5 et Aeromax Split 3'],
 ['sd','cet',/^magna aqua (150|200|270)\/3/,['Chauffe-eau thermodynamique Saunier Duval Magna Aqua 150/3, 200/3, 270/3'],'n','Notice Magna Aqua 0020284997'],
 ['sd','pac',/^genia ?air (5|8|11|15)(\/| |$)/,['Genia Air 5, 8, 11 et 15 (avant 2020)'],'n'],
 ['sd','pac',/^genia ?(air|set) tek/,['GeniaAir Tek et GeniaSet Tek'],'n'],
 ['sd','pac',/^genia ?air split .*-5 os|^genia ?set split/,['Genia Air Split et GeniaAir Max'],'n','Notice Genia Air Split 8000017448'],
 ['sd','pac',/^genia ?air split ha \d-82/,['Genia Air Split (2024)','Genia Air Split et GeniaAir Max'],'n','Notice Genia Air Split (2024)'],
 ['sd','pac',/^genia ?air max ha \d+-6 /,['GeniaAir Max','Genia Air Split et GeniaAir Max'],'n','Notice GeniaAir Max'],
 ['sd','clim',/^sdh1 ?\d+mna/,['VivAir Multi (SDH1-040 à 120 MNA)'],'n'],
 ['sd','clim',/^sdh1 /,['VivAir Multi (SDH1-040 à 120 MNA)'],'g','Unité intérieure des multi-splits SDH1 : notice VivAir Multi'],
 ['sd','clim',/^sdhb1/,['VivAir Lite (SDHB1)'],'n'],
 ['sd','cb',/^opalia(plus)? (f ?1 ?4|f ?17 ?e|c 16)/,['Opalia F 14 E, OpaliaPLUS F 17 E et Opalia C 16 E'],'n'],
 ['sd','cb',/^opalia f 1[257]\/1/,['Opalia F bas NOx (F 12/1, F 15/1, F 17/1)'],'n'],
 ['bosch','clim',/^cl[35]000i/,['Climate 3000i et 5000i'],'n'],
 ['elm','cb',/^(lc1[257] 4 hfp|ondea hydrosmart$)/,['Ondéa Hydrosmart bas NOx LC12, LC15, LC17'],'n'],
 ['elm','cet',/^ondea pac split/,['Ondéa PAC Split 120, 200 et 300'],'n']];
{const G={};P0.forEach(d=>G[d.b+d.y+d.n]=d);FAMN.forEach(f=>{f.g=f[3].map(n=>{const g=G[f[0]+f[1]+n];if(!g)throw Error('Gamme de codes inconnue : '+n);return g});const vu=new Set();f.L=f.g.flatMap((g,i)=>{const n=g.codes.filter(r=>!vu.has(r[2]));g.codes.forEach(r=>vu.add(r[2]));return n})});
N0.forEach(d=>{const n=plain(d.n).replace(/ \((depuis|n°|a partir|\d{4}).*/,'').trim(),f=FAMN.find(f=>f[0]===d.b&&f[1]===d.y&&f[2].test(n));if(f){d.f=[,,,f[4],f[5]||X.PSRC[f[3][0]]];d.cx=f.L}
 else if(d.b==='fr'&&d.y==='pac')d.w='Aucun tableau de codes dans les notices Frisquet Teamao publiques. Le circulateur a ses propres voyants.'})}
const ALL=[...G0,...P0,...V0,...N0];
const codesOf=d=>d.cx||(d.kind==='p')?d.cx||d.codes:d.f?(d.f[2]?rows.filter(x=>x.b===d.b&&d.f[2](x)):[]):d.kind==='g'?(d.r?rows.filter(x=>x.b===d.b&&d.r[2](x)):[]):d.g?codesOf(d.g):d.kind==='n'?[]:rows.filter(x=>x.b===d.b&&x.m==='d');
const partsOf=d=>{const s=new Set((d.kind==='v'?[d]:d.vers||[]).map(v=>v.pi));return s.size?PD.parts.filter(p=>p[3].some(i=>s.has(i))):[]};
