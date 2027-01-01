/* ---------- Échéances d'entretien (calcul seul, testé dans tests/) ---------- */
// Dates écrites dans l'historique : « 03/11/2026 » ; champs date : « 2026-11-03 »
function lireDate(s){const t=String(s||'');let m=/^(\d{4})-(\d\d)-(\d\d)/.exec(t);if(m)return new Date(+m[1],m[2]-1,+m[3]);m=/^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(t);return m?new Date(+m[3],m[2]-1,+m[1]):null}
const isoDate=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
function plusMois(d,n){const r=new Date(d.getFullYear(),d.getMonth()+n,1),fin=new Date(r.getFullYear(),r.getMonth()+1,0).getDate();r.setDate(Math.min(d.getDate(),fin));return r}
const estPac=a=>/\bpac\b|pompe|clim|altherma|alfea|genia/i.test([a.energie,a.marque,a.modele].join(' '))&&!/hybrid|chaudi/i.test([a.energie,a.modele].join(' '));
// Chaudière : 12 mois (arrêté du 15/09/2009). PAC 4 à 70 kW : 24 mois (arrêté du 24/07/2020). a.per remplace la valeur, 0 = pas de suivi.
const periode=a=>a.per===0||a.per?+a.per:estPac(a)?24:12;
function echeance(a,auj=new Date()){
  const j0=new Date(auj.getFullYear(),auj.getMonth(),auj.getDate()),per=periode(a);if(!per)return{etat:'sans',per};
  const faits=(a.hist||[]).filter(h=>/entretien|mise en service|installation/i.test(h.type)).map(h=>lireDate(h.date)).concat(lireDate(a.ent)).filter(Boolean);
  const dernier=faits.length?new Date(Math.max(...faits)):null,prevu=dernier&&plusMois(dernier,per),jours=prevu&&Math.round((prevu-j0)/864e5);
  const rdv=lireDate(a.rdv);
  if(rdv&&rdv>=j0&&(!dernier||rdv>dernier))return{etat:'rdv',per,dernier,prevu,jours,rdv};
  return{etat:!dernier?'inconnu':jours<0?'retard':jours<=60?'bientot':'ajour',per,dernier,prevu,jours};
}
function versIcs(L,now=new Date()){
  const e=s=>String(s||'').replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\r?\n/g,'\\n'),d=x=>isoDate(x).replace(/-/g,''),fold=l=>{let o='',n=0;for(const c of l){const k=new TextEncoder().encode(c).length;if(n+k>73){o+='\r\n ';n=1}o+=c;n+=k}return o};
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//SAV Chaudiere//FR',...L.flatMap(x=>['BEGIN:VEVENT','UID:'+x.id+'@sav-chaudiere','DTSTAMP:'+now.toISOString().replace(/[-:]|\.\d+/g,''),'DTSTART;VALUE=DATE:'+d(x.date),'SUMMARY:'+e(x.titre),'LOCATION:'+e(x.lieu),'DESCRIPTION:'+e(x.note),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+e(x.titre),'TRIGGER:-P1D','END:VALARM','END:VEVENT']),'END:VCALENDAR',''].map(fold).join('\r\n');
}
