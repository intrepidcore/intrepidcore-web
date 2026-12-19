---
titre: Vérifier un document scellé ICES
resume: La commande du vérificateur public et les contrôles qu'elle effectue.
rubrique: ices
produit: ices
ordre: 1
maj: 2026-12-19
version: Spécification ICES v0.1
mots: sceau, vérificateur, python, rust, signature, clés de confiance
---
Le vérificateur est public et gratuit. Il travaille sans connexion, sur votre ordinateur.

## La commande

Avec Python 3 et la bibliothèque PyNaCl, depuis le dossier du [dépôt public](https://github.com/intrepidcore/intrepidcore-ices) :

```
pip install pynacl
python verifier/python/ices_verify.py document.json --trusted-keys cles.json
```

- `document.json` est le document scellé que vous avez reçu.
- `cles.json` est la liste des clés auxquelles vous faites confiance. Sans cette liste, le vérificateur refuse par défaut.

Deux options utiles : `--json` donne une sortie lisible par un programme ; `--integrity-only` contrôle seulement que le contenu n'a pas changé.

Un vérificateur écrit en Rust donne les mêmes contrôles dans un programme autonome.

## Pour apprendre par la pratique

Le tutoriel [Vérifier un premier sceau ICES](/university/verifier-un-premier-sceau-ices) déroule la manipulation avec les fichiers d'essai publics.
