---
titre: Lire le verdict du vérificateur ICES
resume: Conforme, rejeté ou non vérifiable, ce que chaque réponse veut dire.
rubrique: ices
produit: ices
ordre: 2
maj: 2026-12-19
version: Spécification ICES v0.1
mots: conforme, rejeté, code de sortie, clé révoquée, intégrité
---
## Conforme (code de sortie 0)

Le contenu n'a pas changé depuis la signature, et la clé du signataire figure dans votre liste de confiance, sans être révoquée à cette date.

## Rejeté (code 1)

Une raison est donnée :

- **intégrité en échec** : le contenu a changé après la signature ;
- **clé non enrôlée** : la signature est valide, mais vous n'avez pas déclaré ce signataire digne de confiance ;
- **clé révoquée** : la clé n'était plus valable à la date de signature.

## Vérification impossible (code 2)

Le fichier est incomplet ou illisible : un champ obligatoire manque.

## Ce qu'un sceau ne dit pas

Un sceau conforme ne prouve pas que le calcul est juste. Il prouve que le document n'a pas été modifié et qui l'a signé. La date est celle que déclare le signataire. La justesse reste la responsabilité de l'ingénieur.
