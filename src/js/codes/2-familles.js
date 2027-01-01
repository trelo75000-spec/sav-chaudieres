const scope={sd:'ThemaPlus Condens, Isomax Condens, ThemaFast, Isotwin, Semia ; anciennes Thema C/F/V E, ThemaClassic',elm:'Mégalis/Egalis Condens, Acléa, Nectra ; anciennes Mégalis GLA/GVA, Egalis GLM/GVM, Cotronic NGLM',bosch:'Condens 2300 / 2500 / 5300 / 7000i (électronique EMS) ; les chaudières cheminée du groupe vendues en France sont sous la marque elm leblanc',fr:'Prestige, Hydromotrix, Hydroconfort Condensation Visio ; anciennes Hydromotrix/TGP cheminée',at:'Naema 2 / 3, Naia 2 (n° < 100 auto, > 100 réarmement manuel) ; aucune chaudière murale cheminée trouvée dans la documentation Atlantic actuelle'};
/* Codes et voyants ajoutés par famille de modèles. Une ligne : [code, titre, gravité, famille ou cause, [contrôles], avertissement] */
const NX=(()=>{
const GAZ=['Robinet gaz, compteur, pression d\'alimentation.','Électrodes d\'allumage et d\'ionisation, câbles, terre, polarité.','Mécanisme gaz et allumeur.'],
CH=['Contrôler le conduit (obstruction, tirage, chapeau) et l\'aération du local.','Mesurer le CO ambiant.','Thermostats de refoulement : continuité à froid.'],
AIR=['Ventouse : terminal, longueur, obstruction.','Extracteur, pressostat, tubes et prise de pression.'],
SUR=['Pression, purge, circulateur, vannes de radiateurs, by-pass.','Thermostat bilame à réarmement manuel : chercher la cause avant de réarmer.','Corps de chauffe entartré ou embué.'],
EAU=['Remettre l\'installation entre 1 et 2 bar.','Appoints répétés : chercher la fuite, contrôler vase et soupape.'],
CT=['Mesurer la CTN débranchée et comparer à la table de la notice.','Contrôler le câble et le connecteur.'],
W1='Ne jamais shunter une sécurité fumées ou VMC. Défaut répété = risque de CO.',
el=['Contrôler connecteurs, câbles et humidité.','Réarmer une fois, puis remplacer la carte si le défaut revient.'];
const K1='Thema et ThemaClassic C/F 24 E (AS compris)',K2='Isotwin C 24 E / C 24 EV / F 24 E',K3='ThemaPlus C/F 24 E',K4='Isosplit C/F 24 à 35',K5='Isofast C/F 24 à 35 (1998)',K6='Ecosy 24 E',KV='Thema C 19 / C 23 / F 23 et AS 14 / AS 23',KP='ThemaPlus C 23 E / F 23 E',KT='Thematek 18 / 24',KH='Themis';
const sdFam=[
['F1',"Coupure de gaz, mise en sécurité",'V',K1,GAZ],['F4',"Coupure de gaz, mise en sécurité",'V',K1,GAZ],
['F2',"Évacuation des fumées (C) ou débit d'air (F)",'B',K1,['C : conduit obstrué, redémarrage automatique après environ 15 min.',...CH.slice(0,2),...AIR],W1],
['F3',"Refoulement de cheminée",'B',K1,['Redémarrage automatique après environ 15 min.',...CH],W1],
['F9',"Surchauffe, ou sécurité VMC individuelle",'V',K1,[...SUR,'Version V : contrôler aussi l\'extraction VMC.'],W1],
['Voyant rouge + pression',"Manque d'eau (les deux clignotent)",'B',K1,EAU],
['Pression clignotante',"Trop de pression (plus de 2,5 bar)",'R',K1,['Purger un radiateur pour faire baisser la pression.','Contrôler le disconnecteur, le robinet de remplissage et le vase.']],
['F1',"Coupure de gaz, mise en sécurité",'V',K2,GAZ],['F4',"Coupure de gaz, mise en sécurité",'V',K2,GAZ],
['F2',"Évacuation des fumées (C) ou débit d'air (F)",'B',K2,['C : redémarrage automatique après environ 15 min.',...CH.slice(0,2),...AIR],W1],
['F3',"Refoulement de cheminée",'B',K2,CH,W1],['F5',"Surchauffe, ou sécurité VMC individuelle",'V',K2,SUR,W1],
['Voyant rouge + pression',"Manque d'eau (les deux clignotent)",'B',K2,EAU],
['01',"Défaut d'allumage",'V',K3,GAZ],['04',"Défaut d'allumage",'V',K3,GAZ],
['02',"Défaut d'air (ventouse, pressostat) ou refoulement",'B',K3,['Réarmement automatique après 15 min.',...AIR,CH[0]],W1],
['03',"Défaut d'air répétitif",'V',K3,AIR,W1],
['05',"Boucle de sécurité ouverte : surchauffe",'V',K3,SUR],
['06',"Sonde chauffage (CTN2)",'B',K3,CT],['08',"Sonde ballon (CTN3)",'B',K3,CT],
['09',"Capteur de pression d'eau",'B',K3,['Connecteur, câble et tension du capteur.','Comparer avec un manomètre.']],
['11',"Pas de réception par la carte principale",'V',K3,['Nappe entre interface et carte principale.',...el]],
['12',"Interface utilisateur ou commande déportée",'V',K3,['Liaison interface / commande déportée.',...el]],
['13',"Circuit principal",'V',K3,el],
['14',"Température de départ supérieure à 95 °C",'B',K3,SUR],
['15',"Moteur pas à pas du mécanisme gaz",'V',K3,['Câblage du moteur, puis mécanisme gaz.']],
['16',"Étanchéité de l'électrovanne de sécurité gaz",'V',K3,['Couper le gaz, contrôler l\'étanchéité interne, remplacer le mécanisme gaz.'],'Gaz coupé pendant l\'intervention.'],
['17',"Tension secteur inférieure à 170 V",'B',K3,['Mesurer la tension à la chaudière, en charge.']],
['18',"Carte interface",'V',K3,el],['19',"CTN2 débranchée pendant une demande sanitaire",'B',K3,CT],
['20',"Interface non compatible",'V',K3,['Vérifier la référence de la carte remplacée.']],
['21',"Manque d'eau (moins de 0,5 bar)",'B',K3,EAU],['22',"Trop d'eau (plus de 2,7 bar)",'B',K3,['Purger, contrôler le remplissage et le vase.']],
['01',"Défaut d'allumage",'V',K4,GAZ],['04',"Défaut d'allumage",'V',K4,GAZ],
['02',"Conduit de cheminée (C) ou débit d'air (F)",'B',K4,['C : redémarrage automatique après 15 min.',CH[0],...AIR],W1],
['03',"Défaut cité par la notice sans détail",'V',K4,['Voir la notice d\'installation du modèle exact.']],
['05',"Surchauffe, réarmement manuel",'V',K4,SUR],['21',"Pression chauffage trop basse",'B',K4,EAU],
['23',"Débit chauffage insuffisant",'V',K4,['Circulateur, filtre, vannes, embouage.','Purger l\'installation.']],
['05',"Surchauffe : thermostat bilame à réarmement manuel",'V',K5,SUR],['09',"Pas de flamme ou coupure de gaz (« 09 FF »)",'V',K5,GAZ],
['03',"Manque d'eau (« 03 FF », pression basse)",'B',K5,EAU],
['Pictogramme téléphone',"Défaut à traiter par le professionnel",'V',K5,['Relever le nombre affiché avec le pictogramme, puis voir la notice d\'installation.']],
['12',"Manque d'eau (clignotant, moins de 1 bar)",'B',K6,EAU],['9',"Chaudière en sécurité",'V',K6,['Coupure de gaz : contrôler l\'alimentation puis appuyer sur le bouton de réarmement.',...GAZ.slice(1)]],
['Témoin 1',"Manque d'eau (clignote)",'B',KV,EAU],['Témoin 2',"Refoulement de cheminée",'B',KV,CH,W1],['Témoin 3',"Défaut à traiter par le professionnel",'V',KV,[...GAZ,...SUR.slice(0,2)]],
['Sans témoin',"C 23 et C 23 V sans « E » : arrêt sans indication",'V',KV,['Aucun témoin sur ces versions.','Contrôler le thermostat de surchauffe à réarmement manuel, puis allumage et gaz.']],
['Voyant manque d\'eau',"Pression trop basse (clignote)",'B',KP,EAU],['Voyant refoulement',"C : refoulement de cheminée",'B',KP,CH,W1],['Voyant air',"F : débit d'air",'B',KP,AIR,W1],
['Voyant gaz',"Pas de flamme après 3 essais",'V',KP,GAZ],['Voyant surchauffe',"Thermostat bilame à réarmement manuel",'V',KP,SUR],
['Voyant rouge',"Clignote : mise en sécurité",'V',KT,['Regarder d\'abord l\'indicateur de pression.',GAZ[0],GAZ[1],'C : tirage et conduit. F : ventouse et extracteur. Puis surchauffe.'],W1],
['Voyant refoulement',"Refoulement de cheminée",'B',KH,['Thermostat à réarmement manuel, sauf 23 ME : automatique après environ 20 min.',...CH],W1],
['Voyant flamme',"Contrôle de flamme : brûleur en sécurité",'V',KH,GAZ],['Arrêt sans voyant',"Surchauffe : thermostat bilame à réarmement manuel",'V',KH,SUR]];

const H='Mégalis et Egalis 5H / 6H (Heatronic)';
const elmH=[
['A2',"Fuite de gaz brûlés à la chambre de combustion",'V',H,['Corps de chauffe encrassé : contrôler et nettoyer.'],W1],
['A3',"Sonde de fumées du coupe-tirage non détectée",'V',H,CT],
['A4',"Débordement au coupe-tirage (cheminée ou VMC)",'B',H,CH.slice(0,2).concat('VMC : vérifier l\'extraction.'),W1],
['A6',"Sonde de la chambre de combustion non détectée",'V',H,CT],['A7',"Sonde d'eau chaude sanitaire",'B',H,CT],
['A8',"Communication BUS coupée",'B',H,['Câbles des éléments raccordés au BUS.']],['A9',"Sonde d'eau chaude mal montée",'B',H,['Contrôler le montage et le contact.']],
['Ad',"Sonde du ballon non reconnue",'B',H,CT],['b1',"Circuit de codage non détecté",'V',H,['Remboîter le circuit de codage, le remplacer si besoin.']],
['b2',"Erreur de données internes",'V',H,el],['b3',"Air dans le circuit, purgeur fermé ou sonde départ mal montée",'B',H,['Purger, ouvrir le bouchon du purgeur, contrôler la sonde départ.']],
['C1',"Pressostat ouvert en fonctionnement",'V',H,AIR,W1],['C3',"Fuite de gaz brûlés à la chambre de combustion",'V',H,['Corps de chauffe encrassé : contrôler et nettoyer.'],W1],
['C4',"Le pressostat ne s'ouvre pas au repos",'V',H,AIR],['C6',"Le pressostat ne se ferme pas",'V',H,AIR,W1],['C7',"Le ventilateur ne tourne pas",'V',H,['Câbles, connecteurs, puis ventilateur.']],
['CC',"Sonde extérieure non détectée",'R',H,CT],['d3',"Bornes 8-9 ouvertes",'B',H,['Fiche, shunt, ou limiteur de sécurité déclenché.']],
['d4',"Montée en température trop rapide",'B',H,['Pompe, by-pass, conduites, pression.']],['d5',"Sonde de la bouteille de découplage",'B',H,CT],
['d7',"Vanne de modulation gaz",'V',H,['Câble, puis bloc gaz.']],['E2',"Sonde de départ chauffage",'V',H,CT],['E4',"Sonde d'eau froide",'B',H,CT],
['E9',"Thermostat de surchauffe déclenché",'V',H,['Pression, purge, pompe, sonde départ, fusible de la carte.']],['EA',"Flamme non détectée",'V',H,GAZ],
['F0',"Défaut interne",'V',H,el],['F1',"Erreur de données internes",'V',H,el],['F7',"Flamme détectée brûleur arrêté",'V',H,['Jeu d\'électrodes, évacuation des fumées, humidité.']],
['FA',"Flamme détectée après coupure du gaz",'V',H,['Contrôler le bloc gaz et les électrodes.'],'Bloc gaz fuyard possible : couper le gaz.'],['Fd',"Touche reset appuyée sans défaut",'R',H,['Appuyer de nouveau sur reset.']]];
const G='Acléis GLM / GVM 23-1H et 23-2H';
const elmV=[
['Chauffage lent',"Défaut gaz (sanitaire fixe ou éteint)",'V',G,GAZ],['Chauffage lent + sanitaire lent',"Surchauffe",'V',G,['Thermostat de surchauffe, circulateur, CTN chauffage, faisceau.']],
['Chauffage rapide',"Sonde coupée ou en court-circuit",'V',G,['CTN chauffage et sanitaire, S.P.O.T.T. (GLM), faisceau, codage.']],
['Sanitaire rapide',"Évacuation des fumées",'V',G,['GVM : pressostat, extracteur, ventouse.','GLM : tirage, buse, conduit.'],W1],
['Chauffage lent + sanitaire rapide',"Défaut VMC",'V',G,['Débit VMC, sonde VMC, faisceau.'],W1],
['Chauffage rapide + sanitaire rapide',"Marche forcée active",'R',G,['Remettre le sélecteur sur « Norm ».']],
['Sanitaire 2 fois par seconde',"Limiteur sanitaire",'B',G,['CTN sanitaire et détecteur de débit.']]];
const A='Messages d\'état (condensation Heatronic)';
const elmI=[['In',"Entretien de l'appareil nécessaire",'R',A,['Faire l\'entretien puis remettre le compteur à zéro.']],['Lo',"Touches verrouillées",'R',A,['Déverrouiller selon la notice d\'emploi.']],['do',"Séchage de dalle en cours",'R',A,['Fonction lancée depuis la régulation.']]];
const Z='Soltis Condens ELSC',z=(c,t,g,s,w)=>[c,t,g,Z,s,w];
const elsc=[z('CE',"Pression d'eau trop basse ou sans variation (207, 266, 329)",'B',EAU),z('CF',"Capteur de pression d'eau (288, 289)",'V',['Connecteur, câble, capteur.']),
z('E9',"Surchauffe, sonde de sécurité ou fumées (210, 219 à 221, 224, 276, 285, 316)",'V',[SUR[0],'Sonde de sécurité et thermostat des fumées.']),
z('E5',"Température de départ trop élevée (218, 332)",'B',[SUR[0]]),z('E2',"Sonde de départ (222, 223, 350, 351)",'V',CT),z('D1',"Sonde de retour ou retour trop chaud (240, 241, 286)",'V',CT),
z('D4',"Écart ou hausse de température trop élevés (213, 271, 341, 342)",'B',[SUR[0]]),z('A1',"Pompe bloquée ou en air (281)",'V',['Purger, débloquer ou remplacer la pompe.']),z('H5',"Pas de retour de la pompe (282)",'V',['Câble de commande de la pompe.']),
z('C7',"Ventilateur arrêté ou sans air (214, 217)",'V',['Câbles, alimentation, ventilateur.']),z('C6',"Ventilateur trop rapide ou trop lent (215, 216)",'V',['Évacuation des fumées, ventilateur, câble.']),z('C4',"Arrivée d'air présente depuis 24 h (237, 273)",'B',['Arrêt de contrôle : la chaudière redémarre.']),
z('EA',"Allumage ou perte de flamme (227, 229, 230, 234, 269)",'V',[...GAZ,'Siphon et évacuation des condensats.']),z('F7',"Flamme détectée avant démarrage (228)",'V',['Électrodes, humidité, carte.']),z('FA',"Flamme après arrêt, bloc gaz EV2 (306, 364)",'V',['Contrôler l\'étanchéité du bloc gaz.'],'Couper le gaz pendant le contrôle.'),z('FB',"Bloc gaz EV1, étanchéité (365)",'V',['Contrôler l\'étanchéité du bloc gaz.'],'Couper le gaz pendant le contrôle.'),
z('FD',"Coupure ou défaut de tension secteur (231)",'B',['Contrôler l\'alimentation, réarmer.']),z('D3',"Contact de coupure externe ouvert (232)",'B',['Thermostat de sécurité, pont, câblage.']),z('9U',"Module de codage HCM (233)",'V',['Remboîter ou remplacer le module.']),
z('F0',"Erreur interne, bloc gaz ou relais (238, 239, 267, 272, 278 à 280, 287, 338)",'V',el),z('B7',"Erreur interne (257)",'V',['Remplacer le panneau de commande.']),z('A3',"Sonde de fumées en court-circuit (317)",'V',CT),z('A7',"Sonde d'eau chaude (808)",'B',CT),z('A8',"Communication EMS (323)",'B',['Câblage du bus et de la régulation.']),z('CC',"Sonde extérieure (800)",'R',CT),z('E4',"Sonde de préchauffage (375, 376)",'B',CT),
z('E3',"Retour plus chaud que le départ (347)",'B',['Sens de circulation, sondes départ et retour interverties.']),z('8C',"Blocage renforcé après défauts répétés (373, 374)",'V',['Lire l\'historique et traiter la cause : surchauffe ou pertes d\'ionisation.'])];

const Q='Bosch 5300i, 5700i, 8700i',q=(c,t,g,s,w)=>[c,t,g,Q,s,w],cle=['Remboîter puis remplacer le module d\'identification / la clé de codage.'];
const bosI=[q('360 / 362',"Module d'identification ou électronique",'V',cle),q('363',"Défaut système (8700i)",'V',['Remplacer l\'automate de combustion.']),q('815',"Sonde de la bouteille de découplage",'R',['Vérifier la configuration hydraulique et la sonde.']),q('1010',"Pas de communication BUS",'R',['Corriger le câblage, couper puis remettre la régulation.']),q('1018',"Intervalle de maintenance écoulé",'R',['Faire l\'entretien, remettre le compteur à zéro.']),q('1019',"Pompe non reconnue",'R',['Câblage et type de pompe.']),q('1021 / 1022',"Sonde d'eau chaude ou du ballon",'R',CT),q('1037 / 1068',"Sonde extérieure",'R',CT),q('1065',"Capteur de pression d'eau",'R',['Connecteur, câble, capteur.']),q('1075 / 1076',"Sonde du corps de chauffe : court-circuit ou pas de signal",'R',CT),
q('2910',"Système d'évacuation des fumées",'V',['Contrôler le montage du conduit de fumées.'],W1),q('2920',"Contrôle de flamme",'V',['Contrôler puis remplacer l\'appareil de commande.']),q('2927',"Pas de flamme ou flamme éteinte",'B',GAZ),q('2946',"Mauvaise clé de codage",'V',cle),q('2948 / 2950',"Pas de flamme à faible puissance ou après l'allumage",'B',['Redémarrage automatique après purge.','Si répétition : gaz, électrodes, réglage combustion.']),q('2951',"Trop de pertes de flamme",'V',GAZ),q('2955',"Configuration hydraulique incohérente",'B',['Vérifier les réglages hydrauliques.']),q('2961',"Pas de signal du ventilateur",'V',['Câble, tension secteur, ventilateur.']),q('2963',"Sondes départ ou corps de chauffe",'B',CT),q('2965',"Départ trop chaud",'B',[SUR[0]]),q('2966',"Hausse de température trop rapide",'B',[SUR[0]]),q('2968',"Remplissage automatique en cours",'R',['Rien à faire si la pression remonte.']),q('2970',"Chute de pression rapide",'B',['Chercher une fuite.']),q('2971',"Pression de service trop faible",'B',EAU),q('2972',"Tension secteur trop faible",'B',['Il faut au moins 196 V.'])];
const L='Bosch Condens 3500 F',l=(c,t,g,s,w)=>[c,t,g,L,s,w];
const bosF=[l('10',"Sonde extérieure",'R',CT),l('20',"Sonde départ chaudière",'V',CT),l('28',"Sonde de fumées",'B',CT),l('32',"Sonde départ circuit 2",'B',CT),l('40',"Sonde retour",'V',CT),l('50 / 52',"Sonde eau chaude 1 ou 2",'B',CT),l('57',"Sonde de bouclage eau chaude",'R',CT),l('60 / 65 / 68',"Sonde d'ambiance 1, 2 ou 3",'R',['Vérifier que la sonde est reconnue et raccordée.']),l('73',"Sonde du capteur solaire",'R',CT),l('82 / 84',"Deux adresses identiques (LPB ou BSB)",'R',['Corriger l\'adressage, ligne 40.']),l('83',"Court-circuit du fil BSB",'B',['Contrôler le câble et les connexions.']),l('85',"Communication radio BSB",'R',['Attendre quelques minutes, contrôler piles et antenne, refaire l\'association.']),l('91',"Perte de données EEPROM",'V',['Remplacer le LMS.']),l('98 / 99',"Module d'extension 1 ou 2",'B',['Nappe entre module et LMS, couper puis remettre.']),l('105',"Message de maintenance",'R',['Lire le code de maintenance.']),l('110',"Sécurité surchauffe (plancher chauffant)",'V',['Sans plancher : vérifier le shunt sur X18.','Avec plancher : sonde de sécurité et réglages du circuit.']),l('119',"Surchauffe du corps de chauffe",'V',['Purge, débit, circulateur, thermostat bimétal, sonde départ.']),l('127',"Température anti-légionelles non atteinte",'R',['Vérifier la ligne 1646.']),l('128',"Perte de flamme en fonctionnement",'V',['Vanne gaz et électrode d\'ionisation.']),l('130',"Température de fumées trop élevée",'V',['Surcharge ou échangeur encrassé.']),l('133',"Pas de flamme après le temps de sécurité",'V',['Pression gaz, vanne gaz, transformateur, câbles, électrode, courant d\'ionisation.']),l('151',"Erreur interne du LMS",'V',el),l('152',"Paramétrage du LMS",'V',['Vérifier le code interne.']),l('153',"Appareil verrouillé",'V',['Appuyer sur Reset au tableau de commande.']),l('160',"Ventilateur",'V',['Câblage, puis rotation du ventilateur.']),l('171 / 172',"Contact d'alarme H1 ou H5 actif",'R',['Contrôler l\'appareil raccordé sur cette entrée.']),l('324 à 327',"Entrées BX ou modules réglés deux fois",'R',['Corriger les lignes 5930 à 5933, 6020 à 6022, 6040 à 6043.']),l('330 à 333',"Sonde BX sans fonction",'R',['Vérifier que la sonde est reconnue et réglée.'])];

const V='Frisquet Visio (Evolution, Tradition, Compact)',v=(c,t,g,s,w)=>[c,t,g,V,s,w];
const frV=[v('Sécurité brûleur',"« OK pour réarmer »",'V',GAZ),v('Manque d\'eau',"Pression insuffisante",'B',EAU),v('Pression eau trop élevée',"Trop de pression",'B',['Purger, contrôler le remplissage et le vase.']),v('Surchauffe corps de chauffe',"Surchauffe",'V',[SUR[0]]),v('Anomalie évacuation gaz brûlés',"Refoulement ou conduit",'B',CH.slice(0,2),W1),v('Circuit air / gaz brûlés',"Ventouse ou circuit d'air",'B',['Terminal, conduit, ventilateur.'],W1),v('Anomalie sonde sanitaire',"Sonde eau chaude",'B',CT),v('Anomalie sonde corps de chauffe',"Sonde du corps",'V',CT),v('Anomalie sonde départ chauffage',"Sonde départ",'B',CT),v('Anomalie sonde gaz brûlés',"Sonde de fumées",'V',CT),v('Anomalie ventilateur',"Ventilateur",'V',['Câble, alimentation, ventilateur.']),v('Anomalie vanne 4 voies',"Vanne 4 voies",'B',['Lancer le test de vanne dans Fonctions avancées / SAV.','Moteur, câble, vanne grippée.']),v('Configuration erronée',"Réglage de la carte",'V',['Vérifier la configuration après remplacement de carte.']),v('Anomalie carte électronique',"Carte",'V',el),v('Capteur pression d\'eau',"Capteur de pression",'V',['Connecteur, câble, capteur.'])];
const Y='Frisquet avec satellite (sans écran Visio)',y=(c,t,g,s,w)=>[c,t,g,Y,s,w];
const frS=[y('Voyant rouge fixe',"Brûleur en sécurité : pas de flamme",'V',['Réarmer avec le bouton.','Brancher la chaudière directement sur la prise, sans multiprise.',...GAZ]),y('Rouge + voyants du thermomètre',"Surchauffe",'V',[SUR[0]]),y('Voyant vert clignotant',"Gaz brûlés mal évacués ou air obstrué",'B',['Cheminée : tirage et conduit. Ventouse : terminal extérieur.'],W1),y('Pression : rouge fixe',"Pression insuffisante",'B',EAU),y('Pression : jaune clignotant + rouge',"Pression trop élevée, brûleur bloqué",'B',['Purger un radiateur jusqu\'à ne garder que le vert.']),y('Tous les voyants clignotent',"Défaut grave",'V',el),y('T1 clignotant',"Sonde sanitaire",'B',CT),y('M clignotant',"Radio du satellite non reçue",'R',['Changer les piles du satellite.','Refaire l\'initialisation radio si besoin.']),y('AUTO clignotant',"Régulation RIF 5000",'B',['Contrôler la régulation et sa liaison.'])];

const T='Tweetie',t=(c,x,g,s,w)=>[c,x,g,T,s,w];
const atT=[t('E01',"Pas de flamme",'V',['Déblocage : sélecteur 2 quelques secondes.',...GAZ,'Carte électronique.']),t('E02',"Surchauffe",'V',['Vannes de radiateurs, circulateur, purge.','Thermostat de sécurité et son câble.']),t('E03',"Fumées ou tirage insuffisant",'V',['Conduit, ventouse, extracteur.','Thermostat de fumées ou pressostat et son câble.'],W1),t('E04',"Pression d'eau insuffisante",'B',[...EAU,'Pressostat d\'eau débranché.']),t('E05',"Sonde chauffage : la chaudière s'arrête",'V',CT),t('E06',"Sonde sanitaire : chauffage seul",'B',CT),t('E12',"Sonde ballon : Aqua Premium désactivé",'B',CT),t('E16',"Modulateur de la vanne gaz : puissance minimum",'B',['Câble du modulateur, puis vanne gaz.']),t('E22',"Commande à distance non reconnue",'R',['Câblage de la commande.']),t('E23',"Sonde extérieure",'R',CT)];
const I='Idra 3224 V / SV et 3228 SV',i=(c,x,g,s,w)=>[c,x,g,I,s,w];
const atI=[i('01',"Absence de flamme",'V',GAZ),i('02',"Thermostat limite (plus de 105 °C)",'V',[SUR[0]]),i('03',"Évacuation des fumées ou ventilateur",'V',AIR,W1),i('04',"Manque d'eau",'B',EAU),i('06',"Sonde sanitaire",'B',CT),i('07',"Sonde chauffage",'V',CT)];
/* Acléis à tableau Cotronic : témoins 40° à 80° de l'afficheur qui clignotent, avec le témoin de fonctionnement.
   Table des notices 6 720 618 952 (5H, p. 57), 6 720 804 060 (6H, p. 42), 6 720 811 750 (7M, p. 37), 6 720 818 432 (7X, p. 36) */
const RS='Réarmer : maintenir la touche reset jusqu\'à ce que la température s\'affiche sans clignoter.',TM=(...n)=>'Témoin'+(n.length>1?'s':'')+' '+n.map(x=>x+'°').join(' ');
const F20='L\'appareil se bloque environ 20 min puis redémarre seul. Couper et remettre l\'interrupteur principal supprime ce délai.';
const cot=(k,L)=>L.map(([c,x,g,s,w])=>[c,x,g,k,s,w]);
const cotC=[[TM(40),"Thermostat de surchauffe déclenché sur le départ",'V',['Pression de l\'installation entre 1 et 2 bar, purge.','Sonde de température et fonctionnement de la pompe.','Fusible de la carte électronique.',RS]],
[TM(50),"Flamme non détectée",'V',['Robinet de gaz ouvert, pression de raccordement.','Raccordement secteur (phase, neutre, terre).','Électrode d\'allumage et son câble.','Électrode d\'ionisation et son câble.',RS]]];
const cotS=[[TM(40,50),"Sonde de départ chauffage défectueuse",'V',['Contrôler la sonde et son raccordement.']],[TM(60,70),"Sonde d'eau chaude sanitaire défectueuse",'V',['Contrôler la sonde et son raccordement.']],
[TM(40,50,60),"Température de départ qui monte trop vite",'B',['Le chauffage s\'arrête deux minutes puis reprend.','Pompe, by-pass, conduites et pression de l\'installation.']]];
const cotB=[TM(40,50,60,70),"Fuite de gaz brûlés à la chambre de combustion, ou sonde de la chambre non détectée",'V',['Corps de chauffe : chercher un encrassement et nettoyer.','Sonde de la chambre de combustion et son câble : chercher une coupure.'],W1];
const cotI=[TM(40,50,60,70,80),"Mauvaise position des interrupteurs de la carte",'V',['Remettre le bloc d\'interrupteurs dans la bonne position selon la notice.']];
const cotV=['Tous les témoins éteints',"Extraction VMC collective en défaut",'B',['Appareils VMC : la sécurité collective a coupé l\'alimentation de la chaudière. Elle redémarre seule au retour de l\'extraction.','Sinon, vérifier l\'alimentation secteur et l\'interrupteur principal.'],W1];
const cot5=cot('Acléis NGLM 5H et 6H (témoins 40° à 80°)',[...cotC,[TM(60),"Débordement des fumées au coupe-tirage, ou sonde de fumées non détectée",'B',['Conduit de fumées : obstruction, tirage, aération du local.','VMC : vérifier l\'extraction.','Sonde de fumées du coupe-tirage et son câble : chercher une coupure.',F20],W1],...cotS,cotB,cotI,cotV]);
const cotG=cot('Acléis NGVM 5H et 6H, ventouse (témoins 40° à 80°)',[...cotC,[TM(60),"Pressostat ouvert en fonctionnement",'V',['Pressostat et ses tubes.','Évacuation des fumées et ventouse.'],W1],[TM(70),"Pressostat fermé au démarrage",'V',['Pressostat et ses tubes.','Évacuation des fumées et ventouse.']],...cotS,cotI]);
const cot7=cot('Acléis NGLM 7M, 7X et 8X (témoins 40° à 80°)',[...cotC,[TM(60),"Débordement des fumées au coupe-tirage",'B',['Conduit de fumées : obstruction, tirage, aération du local.','VMC : vérifier l\'extraction.'],W1],[TM(70),"Sonde de fumées du coupe-tirage non détectée",'V',['Sonde de fumées et son câble : chercher une coupure.']],...cotS,cotB,cotI,
[TM(40,70),"Circulateur qui tourne sans eau",'V',['Remplir et purger l\'installation.','Vérifier que le purgeur est ouvert.']],[TM(50,70),"Circulateur bloqué",'V',['Dévisser l\'obturateur à l\'avant du circulateur et le débloquer au tournevis.']],[TM(50,60),"Circulateur non reconnu",'V',['Remplacer le circulateur par une pièce d\'origine.']],
[TM(50,60,70),"Touche reset bloquée, ou appuyée trop longtemps",'B',['Relâcher ou débloquer la touche.',RS]],['Témoin flamme clignotant',"Flamme détectée alors que le brûleur est arrêté",'V',['Contrôler le jeu d\'électrodes.','Contrôler le conduit de fumées.']],cotV]);
return{cot5,cotG,cot7,sdFam,elmH,elmV,elmI,elsc,bosI,bosF,frV,frS,atT,atI}})();
const iCond=__DATA__("codes-icondens");
const rows=[],SRC=new Map(Object.entries({sd,heat,fr,at,sdNew,sdOld,elmOld,ems,frOld,sdMenu,iCond,...NX}).map(([k,a])=>[a,k]));
const add=(b,arr,y='c',m='d')=>arr.forEach(r=>rows.push({b,y,m,src:SRC.get(arr),c:r[0],t:r[1],g:r[2],k:r[3],s:r[4],w:r[5]||'',p:r[6]||'',id:b+'|'+r[0]+'|'+r[3]}));
add('sd',sd);add('elm',heat);add('bosch',heat);add('fr',fr);add('at',at);
add('sd',sdNew);add('sd',sdOld,'o');add('elm',elmOld,'o');add('elm',ems);add('bosch',ems);add("elm",iCond);add('fr',frOld,'o');add('sd',sdMenu,'c','m');add('sd',NX.sdFam,'o');add('elm',NX.elmH,'o');add('elm',NX.elmV,'o');add('elm',NX.elmI);for(const k of ['cot5','cotG','cot7'])add('elm',NX[k],'o');add('elm',NX.elsc);add('bosch',NX.bosI);add('bosch',NX.bosF);add('fr',NX.frV,'o');add('fr',NX.frS,'o');add('at',NX.atT,'o');add('at',NX.atI,'o');
