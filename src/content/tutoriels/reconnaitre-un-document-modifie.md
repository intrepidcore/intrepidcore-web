---
titre: Reconnaître un document modifié ou mal signé
resume: Changez un montant dans un document scellé, puis comparez les raisons pour lesquelles un sceau est refusé, fausse date comprise.
logiciel: ices
domaine: Vérification des calculs
niveau: Intermédiaire
duree: 20
maj: 2026-12-29
version: Format ICES 0.2
parcours: ices
ordre: 2
prerequis:
  - Avoir suivi « Vérifier un premier sceau ICES »
objectifs:
  - Provoquer un rejet en modifiant une seule valeur
  - Reconnaître une signature retirée et une date falsifiée
  - Savoir quoi demander à l'émetteur dans chaque cas
fichiers:
  - Une signature retirée | https://github.com/intrepidcore/intrepidcore-ices/blob/main/test-vectors/v0.2/one-signature.json
  - Clé volée et fausse date | https://github.com/intrepidcore/intrepidcore-ices/blob/main/test-vectors/v0.2/revoked-backdated.json
  - Clé révoquée, sceau antérieur prouvé | https://github.com/intrepidcore/intrepidcore-ices/blob/main/test-vectors/v0.2/revoked-proven.json
  - Document non scellé | https://github.com/intrepidcore/intrepidcore-ices/blob/main/test-vectors/v0.2/bundle.json
---
Un vérificateur n'est utile que s'il refuse. Vous allez provoquer des refus et apprendre à les distinguer.

## Modifier une seule valeur

1. Dans le dossier `test-vectors/v0.2`, copiez `example.json` sous le nom `essai.json`.
2. Ouvrez la copie dans un éditeur de texte et cherchez `capex_fcfa`, le coût du projet d'essai.
3. Remplacez `275931289.0` par `1`, puis enregistrez.

Lancez le contrôle sur votre copie :

```
verifier/rust/target/release/ices verify test-vectors/v0.2/essai.json --trust test-vectors/v0.2/trust.json --root test-vectors/v0.2/root.json
```

La réponse change. En voici le début et la fin :

```
Sceau ICES 0.2 ........................ REJETÉ
Projet ................................ DEMO-AEP
Signataire ............................ Ingénieur de démonstration
Motif ................................. condensat divergent : le document a changé après la signature
Motif ................................. signature invalide ou manquante
```

Un seul nombre a suffi. Recommencez en changeant la date ou le nom du projet : le résultat est le même.

## Retirer une signature

Contrôlez `one-signature.json`. Le contenu est intact, mais une des deux signatures a été enlevée. L'outil refuse : un faussaire qui saurait imiter une seule des deux ne pourrait pas se contenter de supprimer l'autre.

## Démasquer une fausse date

Contrôlez `revoked-backdated.json`. Voici l'histoire de ce fichier : la clé d'un ingénieur est volée, puis révoquée le 1er novembre. Le voleur signe un document en décembre et y écrit une date d'août.

```
Sceau ICES 0.2 ........................ REJETÉ
Signataire ............................ Ingénieur à la clé volée
Date déclarée et signée ............... 2026-08-01T09:00:00Z
Existait au plus tard le .............. 2026-12-01T00:00:00Z
Motif ................................. clé Ed25519 révoquée avant la date prouvée
```

La signature est exacte et la date paraît bonne. Le registre, lui, n'a vu ce sceau qu'en décembre.

Comparez avec `revoked-proven.json`, signé avec la même clé avant le vol. Il est conforme, car le registre prouve qu'il existait déjà le 1er octobre.

## Rencontrer un document non scellé

Contrôlez `bundle.json`. L'outil répond que la vérification est impossible. Il ne dit pas que le document est faux : il dit qu'il ne peut pas conclure.

## Savoir quoi faire ensuite

- **Document modifié ou signature manquante** : refusez-le et demandez l'original scellé.
- **Clé inconnue** : demandez à l'émetteur qui il est, par un autre canal, avant de le faire ajouter à la liste.
- **Clé révoquée** : demandez un nouveau sceau avec une clé en cours de validité.
- **Document non scellé** : demandez un envoi scellé.
- **Liste de confiance périmée** : demandez la liste suivante, puis recommencez.

Les codes de sortie, utiles pour automatiser ces contrôles, sont expliqués dans [Lire le verdict du vérificateur ICES](/documentation/verdicts-ices).
