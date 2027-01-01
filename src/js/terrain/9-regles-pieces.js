/* ---------- Correspondance des pièces ---------- */
const PIE=[
['Groupe Vaillant : Saunier Duval ↔ Vaillant','Les gammes récentes partagent de nombreux composants (références 0020…, S10…) : ventilateurs, vannes gaz, échangeurs, sondes. Vérifier la référence gravée sur la pièce : deux chaudières proches peuvent différer d\'une version.'],
['Groupe Bosch : elm leblanc ↔ Bosch (↔ Buderus)','Électronique et composants communs, références à 10 ou 11 chiffres (87…). Le catalogue de pièces Bosch (lien dans Notices) donne les vues éclatées par référence d\'appareil.'],
['Groupe Atlantic : Atlantic ↔ Guillot, Ygnis','Références à 6 chiffres sur les chaudières et PAC Atlantic. Les PAC Atlantic, Thermor et Sauter partagent des plateformes : comparer les références.'],
['Frisquet','Pièces propres à la marque (références F3AA…). Peu d\'équivalences hors marque.'],
['Sondes CTN','Interchangeables seulement si la courbe est identique (valeur à 25 °C et coefficient B). Une sonde 10 kΩ d\'une autre courbe fausse la régulation. Comparer avec le tableau de l\'onglet Diagnostic.'],
['Circulateurs','Remplacer par le même modèle, ou un moteur de rechange du même fabricant (Wilo, Grundfos…) avec le même entraxe, la même hauteur manométrique et le même profil PWM (chauffage, pas solaire).'],
['Électrodes','Propres à chaque brûleur. Les kits « universels » demandent de respecter exactement l\'écartement et la position de la notice ; toujours changer le joint.'],
['Vase d\'expansion','Un vase plat ou rond de même capacité et même raccord convient s\'il tient dans l\'habillage ; régler le prégonflage.'],
['Échangeur à plaques','Même nombre de plaques, même entraxe et mêmes joints. Pas d\'équivalence entre groupes sans comparer les cotes.'],
['Soupape, purgeur, robinetterie','Soupape 3 bar, purgeur automatique 3/8″, robinets : pièces standards, interchangeables à filetage égal.'],
['Cartes électroniques, vannes gaz, ventilateurs','Jamais universels : référence exacte uniquement. Après une vanne gaz, refaire le réglage CO₂ et sceller.']];
$('pgrid').innerHTML=PIE.map(([h,t])=>`<article class="sheet"><h3>${esc(h)}</h3><p>${esc(t)}</p></article>`).join('');
