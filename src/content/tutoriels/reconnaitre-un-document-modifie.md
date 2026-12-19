---
titre: Reconnaître un document modifié ou mal signé
resume: Changez un montant dans un document scellé, puis comparez les quatre raisons pour lesquelles un sceau est refusé.
logiciel: ices
domaine: Vérification des calculs
niveau: Intermédiaire
duree: 20
maj: 2026-12-19
version: Spécification ICES v0.1
parcours: ices
ordre: 2
prerequis:
  - Avoir suivi « Vérifier un premier sceau ICES »
objectifs:
  - Provoquer un rejet en modifiant une seule valeur
  - Distinguer un contenu modifié, une clé inconnue et une clé révoquée
  - Savoir quoi demander à l'émetteur dans chaque cas
fichiers:
  - Clé absente de la liste | https://github.com/intrepidcore/intrepidcore-ices/blob/main/test-vectors/unenrolled-bundle.json
  - Clé révoquée | https://github.com/intrepidcore/intrepidcore-ices/blob/main/test-vectors/revoked-bundle.json
  - Fichier incomplet | https://github.com/intrepidcore/intrepidcore-ices/blob/main/test-vectors/malformed-bundle.json
---
Un vérificateur n'est utile que s'il refuse. Vous allez provoquer les quatre refus et apprendre à les distinguer.

## Modifier une seule valeur

1. Dans le dossier `test-vectors`, copiez `example-bundle.json` sous le nom `essai.json`.
2. Ouvrez la copie dans un éditeur de texte et cherchez `capex_fcfa`, le coût du projet d'essai.
3. Remplacez `275931289.0` par `1`, puis enregistrez.

Lancez le contrôle sur votre copie :

```
python verifier/python/ices_verify.py test-vectors/essai.json --trusted-keys test-vectors/trusted-keys.json
```

La réponse change :

```
Sceau ICES ............................ REJETÉ
Intégrité (recalcul) .................. ÉCHEC : le contenu a changé après la signature
Signature Ed25519 ..................... VALIDE
Signataire ............................ demo-aep-01 (clé enrôlée)
```

La signature est toujours bonne et le signataire toujours connu. C'est le contenu qui ne correspond plus à ce qui a été signé. Un seul nombre a suffi.

## Rencontrer une clé inconnue

Contrôlez maintenant `unenrolled-bundle.json`. Le contenu est intact et la signature valide, mais le verdict est un rejet : la clé n'est pas enrôlée. N'importe qui peut fabriquer une clé et signer. Votre liste de confiance dit qui vous acceptez.

## Rencontrer une clé révoquée

Contrôlez `revoked-bundle.json`. La clé est connue, mais elle avait été retirée avant la date de signature. Un document signé ensuite avec elle ne vaut plus rien.

## Rencontrer un fichier incomplet

Contrôlez `malformed-bundle.json`. Le vérificateur répond que la vérification est impossible, car un champ obligatoire est absent. Il ne dit pas que le document est faux : il dit qu'il ne peut pas conclure.

## Savoir quoi faire ensuite

- **Contenu modifié** : refusez le document et demandez l'original scellé.
- **Clé inconnue** : demandez à l'émetteur qui il est, par un autre canal, avant d'ajouter sa clé à votre liste.
- **Clé révoquée** : demandez un document signé avec une clé en cours de validité.
- **Fichier incomplet** : demandez un nouvel envoi.

Les codes de sortie, utiles pour automatiser ces contrôles, sont expliqués dans [Lire le verdict du vérificateur ICES](/documentation/verdicts-ices).
