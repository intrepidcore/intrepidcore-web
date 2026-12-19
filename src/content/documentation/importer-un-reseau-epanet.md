---
titre: Importer un réseau EPANET
resume: Partir d'un fichier .inp et lire le rapport d'import avant de créer le projet.
rubrique: guides
produit: aep
ordre: 1
maj: 2026-12-19
version: Version de la bêta
mots: inp, epanet, import, conduites, nœuds, unités
---
## Choisir le fichier

1. Sur l'écran d'accueil, choisissez **Ouvrir**, puis **EPANET (.inp)**. Vous pouvez aussi passer par **Nouveau**, module AEP, étape **Source initiale**.
2. Choisissez **Importer un fichier EPANET INP** et sélectionnez le fichier.
3. Attendez la fin de l'analyse.

## Lire le rapport d'import

Avant toute création, LCPI affiche un **Rapport d'import**. Contrôlez-y :

- le nombre de jonctions, de réservoirs, de bâches, de tronçons, de pompes et de vannes ;
- le nombre de nœuds avec des coordonnées réelles ;
- les unités et la formule de perte de charge du fichier ;
- les avertissements, un par un.

Comparez ces nombres à votre fichier d'origine. Une différence se règle avant l'import, pas après.

## Créer le projet

Cochez la case qui confirme que vous avez vérifié le rapport, terminez l'assistant, puis cliquez sur **Créer le projet**.

Vous pouvez ensuite [lancer une simulation](/documentation/lancer-une-simulation-hydraulique).
