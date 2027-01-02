# S.A.V Chaudière

Application de dépannage pour chauffagistes : codes défauts, diagnostic pas à pas, pièces, notices, mesures,
rapports et attestations PDF, clients, entretiens à prévoir, assistant IA.

## Commandes (Node 22)

    npm install
    npm start      # construit puis ouvre http://localhost:8080
    npm test       # calculs + parcours dans Chromium (ignorés si Playwright est absent)

`npm run build` produit deux versions :

- `dist/claude/index.html` : un seul fichier, à publier comme artifact sur claude.ai (IA via le compte Claude) ;
- `dist/pwa/` : application installable sur téléphone, utilisable hors ligne. À héberger en HTTPS.

## Installer sur un téléphone

1. Mettre le projet sur GitHub, puis Settings > Pages > Source : « GitHub Actions ». Le fichier
   `.github/workflows/publier.yml` teste et publie à chaque envoi sur `main`. L'adresse obtenue est publique.
2. Ouvrir l'adresse dans Chrome, menu ⋮, « Installer l'application ».

Les clients enregistrés dans la version claude.ai ne suivent pas : Intervention > Clients > Sauvegarder, puis
Restaurer dans l'application installée.

## Organisation

| Dossier | Contenu |
| --- | --- |
| `src/data/` | Données JSON : codes, pièces, notices, documents |
| `src/views/` | Un fichier HTML par écran |
| `src/styles/` | Feuilles de style, chargées dans l'ordre des numéros |
| `src/js/codes/` | Tables de codes, recherche, favoris |
| `src/js/terrain/` | Diagnostic, valeurs, PAC, plaque signalétique, dictée, calculs |
| `src/js/intervention/` | Échéances, PDF, clients, rapport, attestation |
| `src/js/suivi/` | Écrans Entretiens et Mesures |
| `src/js/appareils/` | Accueil, fiches par appareil, navigation |
| `pwa/` | Mode hors ligne, icônes, accès à l'IA avec une clé API |
| `scripts/build.mjs` | Assemblage et ordre de chargement |

Les fichiers de `src/js` sont assemblés dans une portée commune : ce ne sont pas des modules ES.
`__DATA__("nom")` y insère `src/data/nom.json`.

Un code s'écrit `[code, titre, gravité, famille ou cause, [contrôles], avertissement, causes]`, avec la gravité
V (verrouillant), B (bloquant), R (info) ou D (défaut).

## Données et confidentialité

Clients, rapports et réglages restent dans le navigateur du téléphone (`localStorage`, clés `dc-…`) : sauvegarder
régulièrement. Dans l'application installée, l'IA (Claude Opus 5.6 en mode Précis, Claude Haiku 5.5 en mode Économique) utilise la clé API saisie par le technicien,
gardée sur le téléphone : ne jamais mettre de clé dans le code.

## Assistant personnel

Dans la rubrique IA, le technicien donne un nom, un style et des consignes à l'assistant, et note ses pannes résolues.
`src/js/guides/memoire-ia.js` choisit ce qui accompagne chaque question : fiches, notes proches, pièces du modèle,
notices. Seuls ces éléments partent à l'IA. Notes et préférences suivent Intervention > Clients > Sauvegarder ; les
30 dernières conversations restent sur l'appareil.

## Modèles sans liste de pièces

`src/data/modeles-complement.json` complète la liste des appareils : nom, références et lien vers la vue éclatée (Pièces Express) ou la page du fabricant. Les listes de pièces ne sont pas recopiées. Pour mettre à jour :

```
curl -o nom.xml https://www.piecesxpress.com/sitemap-nomenclatures.xml
node scripts/modeles-complement.mjs nom.xml
```

Les gammes officielles sont dans `scripts/gammes-officielles.json`, relevées à la main.

## Explication des pièces

`src/data/pieces-explications.json` contient une fiche par type de pièce (résumé, rôle, pannes, contrôle, précautions). `src/js/explications.js` choisit la fiche d'après la désignation ; l'ordre des fiches compte. Une pièce au nom incompréhensible n'a pas d'explication.
