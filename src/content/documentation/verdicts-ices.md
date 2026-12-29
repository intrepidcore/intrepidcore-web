---
titre: Lire le verdict du vérificateur ICES
resume: Conforme, rejeté, non vérifiable ou à mettre à jour, ce que chaque réponse veut dire.
rubrique: ices
produit: ices
ordre: 2
maj: 2026-12-29
version: Format ICES 0.2
mots: conforme, rejeté, code de sortie, clé révoquée, intégrité, registre, date prouvée
---
## Conforme (code de sortie 0)

Le document entier, date et projet compris, n'a pas changé depuis la signature. Les deux signatures sont exactes. Le signataire figure dans votre liste de confiance.

## Rejeté (code 1)

L'outil donne ses motifs. Les plus courants :

- **condensat divergent** : le document a changé après la signature ;
- **signature invalide ou manquante** : une des deux signatures est fausse ou a été retirée ;
- **clé non enrôlée** : vous n'avez pas déclaré ce signataire digne de confiance ;
- **clé révoquée avant la date prouvée** : la clé avait été retirée quand le sceau est entré au registre, quelle que soit la date écrite sur le document ;
- **clé révoquée, et aucun registre ne prouve que le sceau existait avant** : sans preuve de date, le sceau est refusé.

## Vérification impossible (code 2)

Le fichier est incomplet, illisible ou non scellé, ou bien il manque la liste de confiance.

## Outil à mettre à jour (code 3)

Le sceau est exact, mais votre liste de confiance a dépassé sa date limite. Demandez la liste suivante avant de conclure.

## Deux dates à ne pas confondre

- **Date déclarée et signée** : celle qu'écrit le signataire. Un tiers ne peut plus la modifier, mais elle reste sa parole.
- **Existait au plus tard le** : la date prouvée par un registre. Si l'outil écrit « non prouvé », le sceau n'a pas été daté.

## Ce qu'un sceau ne dit pas

Un sceau conforme ne prouve pas que le calcul est juste. Il prouve que le document n'a pas été modifié et qui l'a signé. La justesse reste la responsabilité de l'ingénieur.
