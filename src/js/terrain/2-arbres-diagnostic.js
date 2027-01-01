/* ---------- Arbres de diagnostic ---------- */
const TREES_GAZ=[
{t:"Pas d'allumage, mise en sécurité",n:{
a:{q:"Le ventilateur démarre-t-il (et le contrôle d'air ou le pressostat valide-t-il) ?",i:"Chaudière étanche : écouter le ventilateur, lire sa vitesse dans le menu info si elle existe.",y:'b',n:'f1'},
f1:{e:"Ventilateur : contrôler l'alimentation depuis la carte (230 V, ou basse tension continue avec signal PWM selon le modèle), le connecteur et les roulements (le faire tourner à la main). Pas d'alimentation : carte ou sécurité en série. Alimentation présente et ventilateur arrêté : remplacer le ventilateur. Avec pressostat : tubes silicone, eau dans les tubes, prises encrassées."},
b:{q:"Y a-t-il des étincelles d'allumage ?",i:"Regarder par le hublot ou écouter le claquement. Écartement de l'électrode selon la notice (ex. Naema 2 Micro : 4,5 ± 0,5 mm).",y:'c',n:'f2'},
f2:{e:"Allumage : électrode (céramique fendue, écartement, encrassement), câble haute tension, transformateur d'allumage (sur la carte ou séparé), masse. Remplacer l'électrode avec son joint si elle est usée."},
c:{q:"Le gaz arrive-t-il au brûleur (pression dynamique correcte pendant la tentative) ?",i:"À l'entrée de la vanne : G20 20 mbar nominal (17 à 25 admis chez Saunier Duval), G25 25 mbar (20 à 30), propane 37 mbar (25 à 45). Une forte chute en dynamique signale une conduite ou un détendeur sous-dimensionné.",y:'d',n:'e'},
e:{q:"La pression statique en amont est-elle correcte ?",y:'f3',n:'f4'},
f4:{e:"Problème en amont : robinet du compteur, détendeur ou régulateur, conduite, réservoir de propane vide, coupure du réseau. Faire contrôler l'alimentation."},
f3:{e:"Pression correcte en amont mais pas de gaz au brûleur : vanne gaz non alimentée ou défaillante. Mesurer la tension aux bobines pendant la séquence (valeur selon le modèle, voir le schéma électrique), puis leur résistance hors tension. Tension présente et bobines bonnes : remplacer la vanne et refaire le réglage CO₂. Pas de tension : sécurités en série (surchauffe, pressostat, S.P.O.T.T.) ou carte."},
d:{q:"La flamme s'allume-t-elle puis s'éteint-elle en quelques secondes ?",y:'g',n:'f5'},
f5:{e:"Gaz et étincelle présents mais pas d'inflammation : mélange incorrect. Contrôler le réglage CO₂ de la vanne, l'injecteur ou le diaphragme (bon gaz ?), une recirculation des fumées dans la ventouse, l'entrée d'air, un siphon plein qui refoule."},
g:{e:"Cause la plus fréquente : défaut de détection de flamme. Contrôler le courant d'ionisation (repère elm leblanc : 5 µA ou plus brûleur en marche), l'électrode, la terre, la polarité phase/neutre sur les cartes sensibles. Voir aussi l'arbre « Flamme puis coupure »."}}},
{t:"Flamme puis coupure",n:{
a:{q:"La coupure arrive-t-elle dans les 5 à 10 secondes après l'allumage ?",y:'b',n:'e'},
b:{q:"Le courant d'ionisation est-il mesurable ?",i:"Multimètre en µA continu en série sur le fil d'ionisation, ou menu info de la chaudière.",y:'c',n:'d'},
d:{e:"Pas de courant : électrode d'ionisation (position, céramique, encrassement), câble, polarité phase/neutre, terre (mesurer la continuité châssis–terre), brûleur encrassé."},
c:{q:"Le courant est-il sous le seuil de la notice ?",y:'c2',n:'c3'},
c2:{e:"Courant faible : électrode encrassée ou oxydée (nettoyer ou remplacer), combustion déréglée (CO₂ hors plage : réglage), brûleur encrassé, recirculation des fumées."},
c3:{e:"Courant correct mais coupure : observer la séquence (vitesse du ventilateur, pressostat qui retombe, pression gaz qui chute, sécurité de surchauffe qui s'ouvre) et lire l'historique des défauts."},
e:{q:"La coupure arrive-t-elle quand la chaudière monte en puissance (eau chaude, forte demande) ?",y:'f',n:'g'},
f:{e:"Chute de pression gaz à pleine charge (mesurer en dynamique en Pmax), conduit ventouse trop long ou partiellement bouché, ventilateur fatigué, siphon de condensats. Faites le test de débit gaz au compteur (onglet Calculs)."},
g:{e:"Coupure aléatoire : terre, câblage, vent sur le terminal, sécurité de surchauffe (circulation insuffisante, échangeur entartré ou emboué). Chaudière à cheminée : voir l'arbre S.P.O.T.T."}}},
{t:"Pas d'eau chaude (chauffage OK)",n:{
a:{q:"En puisant, la chaudière détecte-t-elle la demande (symbole robinet, brûleur qui démarre) ?",i:"Tester à un seul robinet bien ouvert : le débit mini de détection est de l'ordre de 1,5 à 2,5 l/min selon les modèles.",y:'b',n:'c'},
c:{q:"Le débit d'eau froide entrant est-il suffisant (robinet d'arrivée ouvert, filtre propre) ?",y:'d',n:'c1'},
c1:{e:"Nettoyer le filtre d'entrée d'eau froide (souvent dans le raccord ou le débitmètre) et les mousseurs, vérifier le robinet d'arrivée et la pression du réseau."},
d:{e:"Détecteur de débit : turbine bloquée par le tartre, capteur à effet Hall (mesurer le signal selon la notice), ou membrane de valve hydraulique et microcontact sur les anciens modèles."},
b:{q:"Le brûleur fonctionne mais l'eau reste tiède ?",y:'e',n:'f'},
e:{q:"La vanne 3 voies bascule-t-elle bien côté sanitaire ?",i:"Pendant le puisage, les radiateurs ne doivent plus chauffer. S'ils chauffent, la vanne ne bascule pas.",y:'e1',n:'e2'},
e1:{e:"Échangeur à plaques entartré ou emboué, sonde ECS décalée (comparer à la courbe CTN), consigne trop basse, mitigeur thermostatique défaillant, eau chaude qui revient dans l'eau froide par un mitigeur."},
e2:{e:"Vanne 3 voies : moteur (contrôler sa tension d'alimentation selon la notice), cartouche ou clapet bloqué. Remplacer le moteur ou le corps."},
f:{e:"Demande détectée mais pas d'allumage en ECS seulement : mode ECS désactivé, sonde ECS en défaut, carte. Si le brûleur ne démarre jamais, voir l'arbre « Pas d'allumage »."}}},
{t:"Pas de chauffage (eau chaude OK)",n:{
a:{q:"La chaudière reçoit-elle une demande de chauffage ?",i:"Shunter le thermostat d'ambiance au bornier (contact sec), ou vérifier la communication bus (OpenTherm, eBUS, EMS…).",y:'b',n:'a1'},
a1:{e:"Thermostat d'ambiance : piles, appairage radio, programmation, câble. Régulation par bus : adresse, polarité. Vérifier aussi que le mode été n'est pas actif."},
b:{q:"Le circulateur tourne-t-il ?",i:"Vibration du moteur, voyant des circulateurs électroniques, vis de purge sur les anciens.",y:'c',n:'b1'},
b1:{e:"Circulateur : alimentation 230 V et signal PWM, rotor grippé (débloquer), roue cassée. En cas de remplacement, garder le même profil PWM (chauffage)."},
c:{q:"Les radiateurs restent-ils froids alors que le départ chaudière est chaud ?",y:'d',n:'e'},
d:{e:"Distribution : vanne 3 voies restée côté sanitaire, vannes d'isolement fermées, air (purger), embouage (désembouer, voir Calculs), robinets thermostatiques bloqués, équilibrage."},
e:{e:"La chaudière ne monte pas en température : puissance chauffage bridée, courbe de chauffe trop basse (voir Calculs), sonde extérieure en défaut, anti-court-cycle, pression d'eau trop basse."}}},
{t:"Pression d'eau qui baisse ou qui monte",n:{
a:{q:"La pression monte-t-elle toute seule, même chaudière à l'arrêt ?",y:'m',n:'b'},
m:{e:"Robinet de remplissage ou disconnecteur qui fuit, ou échangeur à plaques percé (l'eau du réseau passe dans le chauffage). Fermer le remplissage et observer : si la pression monte encore, remplacer l'échangeur sanitaire."},
b:{q:"La soupape de sécurité goutte-t-elle ?",y:'b1',n:'b2'},
b1:{q:"La pression dépasse-t-elle 2,5 bar en chauffe ?",y:'v',n:'s'},
v:{e:"Vase d'expansion dégonflé ou membrane percée : mesurer le gonflage, circuit vidangé côté chaudière (repère : hauteur statique + 0,3 bar ; Naema 2 Micro : 0,7 à 1,3 bar selon les étages). Eau à la valve : membrane percée, remplacer le vase."},
s:{e:"Soupape encrassée qui ne se referme plus : la manœuvrer, sinon la remplacer."},
b2:{e:"Fuite cachée : purgeur automatique, raccords, siphon, circulateur, radiateurs, plancher chauffant. Isoler la chaudière de l'installation pour savoir de quel côté se trouve la fuite."}}},
{t:"Surchauffe, bruit d'ébullition",n:{
a:{q:"Le circulateur tourne-t-il et l'installation est-elle purgée ?",y:'b',n:'a1'},
a1:{e:"Débloquer ou remplacer le circulateur, purger les points hauts, rétablir la pression."},
b:{q:"L'écart départ/retour dépasse-t-il 20 à 25 K à pleine puissance ?",i:"Mesurer départ et retour au thermomètre de contact.",y:'b1',n:'c'},
b1:{e:"Débit insuffisant : embouage (désembouer), filtre ou pot à boues plein, robinets thermostatiques tous fermés sans by-pass, vitesse du circulateur trop basse, échangeur primaire obstrué."},
c:{e:"Bruit de bouilloire avec un débit correct : échangeur entartré (rinçage, détartrage), sonde de départ décalée (comparer résistance et température), puissance trop forte pour l'installation (limiter la puissance chauffage)."}}},
{t:"Défaut ventilateur, fumées, pressostat (ventouse)",n:{
a:{q:"Le ventilateur atteint-il sa vitesse (menu info) ?",y:'b',n:'a1'},
a1:{e:"Ventilateur : alimentation, signal PWM, retour de vitesse (capteur Hall), roulements. Remplacer si la vitesse est instable."},
b:{q:"Le conduit ventouse est-il conforme ?",i:"Longueur maxi de la notice, pente vers la chaudière pour les condensats, terminal dégagé, emboîtures étanches.",y:'c',n:'b1'},
b1:{e:"Corriger le conduit : longueur, pente, nid ou givre au terminal, emboîture déboîtée (recirculation des fumées)."},
c:{e:"Pressostat : tubes silicone (eau, fissure), prises du venturi encrassées, contact (continuité au déclenchement). Siphon de condensats bouché."}}},
{t:"Chaudière à cheminée : S.P.O.T.T. qui déclenche",n:{
a:{q:"Le conduit tire-t-il correctement (pas de refoulement au coupe-tirage, chaudière en marche) ?",i:"Test au fumigène ou au miroir sur le coupe-tirage.",y:'b',n:'a1'},
a1:{e:"Conduit obstrué (nid, suie, effondrement), tubage absent ou inadapté, sortie de toit, refoulement par le vent, hotte ou VMC trop puissante, entrée d'air bouchée. Ne pas remettre en service tant que le refoulement persiste."},
b:{q:"La sonde S.P.O.T.T. est-elle bien en place et conforme (continuité à froid) ?",y:'b2',n:'b1'},
b1:{e:"Remplacer la sonde par la pièce d'origine. Ne jamais la shunter."},
b2:{e:"Déclenchement par chaleur excessive au coupe-tirage : puissance trop forte (pression au brûleur, injecteurs), conduit froid qui condense. VMC gaz : contrôler le DSC et l'extraction."}}}
];
const TREES_PAC=[
{t:"La PAC ne démarre pas",n:{
a:{q:"L'alimentation électrique est-elle présente (disjoncteur, délestage, contact heures creuses ou Tempo) ?",y:'b',n:'a1'},
a1:{e:"Rétablir l'alimentation ; vérifier le délesteur, le contact heures creuses ou le signal tarifaire qui peut bloquer le compresseur."},
b:{q:"Le débit d'eau est-il correct (circulateur, contrôleur de débit) ?",y:'c',n:'b1'},
b1:{e:"Débit insuffisant : filtre encrassé, air, vannes fermées, circulateur. La PAC ne démarre pas sans débit minimal."},
c:{q:"Un code défaut s'affiche-t-il ?",y:'c1',n:'c2'},
c1:{e:"Chercher le code dans la notice du modèle : la plupart concernent HP, BP, une sonde ou la communication entre unités. L'Assistant IA peut aider à l'interpréter."},
c2:{e:"Temporisation anti-court-cycle (souvent quelques minutes), consigne atteinte, loi d'eau trop basse, mode été actif."}}},
{t:"Défaut haute pression (HP)",n:{
a:{q:"Le défaut survient-il en mode chauffage ?",y:'b',n:'a1'},
a1:{e:"En froid, le condenseur est l'unité extérieure : batterie encrassée, ventilateur, recyclage d'air chaud, soleil direct."},
b:{q:"Le débit d'eau est-il suffisant (écart départ/retour ≤ 5 à 7 K) ?",y:'c',n:'b1'},
b1:{e:"Débit trop faible côté eau : filtre, embouage, robinets thermostatiques fermés, circulateur, air. En chauffage, le condenseur est l'échangeur à eau."},
c:{q:"La température de départ demandée est-elle très élevée ?",y:'c1',n:'c2'},
c1:{e:"Abaisser la loi d'eau et vérifier que les émetteurs conviennent à la PAC (basse ou moyenne température)."},
c2:{e:"Surcharge en fluide, incondensables, pressostat ou capteur HP défaillant : intervention d'un technicien titulaire de l'attestation d'aptitude."}}},
{t:"Défaut basse pression (BP), givrage",n:{
a:{q:"La batterie extérieure reste-t-elle prise en glace ?",y:'b',n:'c'},
b:{q:"Les cycles de dégivrage se lancent-ils ?",y:'b1',n:'b2'},
b1:{e:"Évacuation des condensats gelée (cordon chauffant), unité en cuvette ou exposée au vent, air recyclé."},
b2:{e:"Sonde de batterie ou de dégivrage, vanne 4 voies, paramètres de dégivrage."},
c:{q:"La batterie est-elle propre et le ventilateur tourne-t-il normalement ?",y:'c1',n:'c2'},
c1:{e:"Manque de fluide (fuite) ou détendeur électronique : mesurer la surchauffe, rechercher la fuite et faire le contrôle d'étanchéité (personne certifiée)."},
c2:{e:"Nettoyer la batterie à l'eau basse pression, contrôler le ventilateur et son moteur."}}},
{t:"Consommation élevée, appoint qui tourne",n:{
a:{q:"La loi d'eau est-elle bien réglée (pas trop haute) ?",y:'b',n:'a1'},
a1:{e:"Abaisser la courbe (onglet Calculs, courbe de chauffe). Le COP s'améliore quand la température de départ baisse."},
b:{q:"La bivalence et la temporisation de l'appoint sont-elles cohérentes ?",y:'c',n:'b1'},
b1:{e:"Relever le seuil et la temporisation : l'appoint électrique ne doit démarrer qu'en dessous de la température de bivalence."},
c:{q:"La PAC est-elle bien dimensionnée à la température de base ?",y:'c1',n:'c2'},
c1:{e:"Contrôler le débit, le filtre, le raccordement du ballon tampon (mélange), les sondes et la charge en fluide."},
c2:{e:"PAC sous-dimensionnée : l'appoint compense. Refaire le bilan des déperditions."}}}
];
function mountTree(el,trees){
  let ti=0,path=['a'];
  function draw(){
    const t=trees[ti],cur=t.n[path[path.length-1]];
    el.innerHTML=`<label>Symptôme<select class="tsel">${trees.map((x,i)=>`<option value="${i}"${i===ti?' selected':''}>${esc(x.t)}</option>`).join('')}</select></label>
<div class="tstep"><p class="tnum">Étape ${path.length}</p>${cur.e?`<p class="tend"><b>À contrôler / réparer</b><br>${esc(cur.e)}</p>`:`<p class="tq">${esc(cur.q)}</p>${cur.i?`<p class="ti">📏 ${esc(cur.i)}</p>`:''}<div><button type="button" class="btn pri" data-a="y">Oui</button><button type="button" class="btn" data-a="n">Non</button></div>`}
<div>${path.length>1?'<button type="button" class="btn" data-a="back">← Étape précédente</button>':''}${path.length>1?'<button type="button" class="btn" data-a="reset">Recommencer</button>':''}</div></div>`;
    el.querySelector('.tsel').onchange=e=>{ti=+e.target.value;path=['a'];draw()};
    el.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const a=b.dataset.a;if(a==='back')path.pop();else if(a==='reset')path=['a'];else path.push(cur[a]);draw()});
  }
  draw();
}
Object.assign(X,{mountTree,TREES_GAZ,TREES_PAC});mountTree($('tree_gaz'),TREES_GAZ);mountTree($('tree_pac'),TREES_PAC);
