---
titre: Vérifier un premier sceau ICES
resume: Contrôlez vous-même un document scellé, sur votre ordinateur, avec le vérificateur public et un fichier d'essai.
logiciel: ices
domaine: Vérification des calculs
niveau: Découverte
duree: 15
maj: 2026-12-19
version: Spécification ICES v0.1
parcours: ices
ordre: 1
prerequis:
  - Savoir ouvrir un terminal et taper une commande
  - Python 3 installé sur l'ordinateur
objectifs:
  - Installer le vérificateur public
  - Contrôler un document scellé
  - Lire les trois informations qui comptent dans le verdict
fichiers:
  - Document scellé valide | https://github.com/intrepidcore/intrepidcore-ices/blob/main/test-vectors/example-bundle.json
  - Liste de clés de confiance | https://github.com/intrepidcore/intrepidcore-ices/blob/main/test-vectors/trusted-keys.json
---
Un bureau d'études vous remet une note de calcul scellée. Comment savoir qu'elle n'a pas changé depuis sa signature, sans avoir à croire son auteur sur parole ? C'est ce que vous allez faire ici, avec un document d'essai public.

## Récupérer le vérificateur

Le vérificateur est dans le [dépôt public d'ICES](https://github.com/intrepidcore/intrepidcore-ices). Sur cette page, cliquez sur **Code**, puis sur **Download ZIP**, et décompressez le dossier.

Ouvrez ensuite un terminal dans ce dossier et installez la seule bibliothèque nécessaire, qui sert à contrôler les signatures :

```
pip install pynacl
```

La connexion ne sert plus à partir d'ici.

## Lancer le contrôle

Tapez cette commande sur une seule ligne :

```
python verifier/python/ices_verify.py test-vectors/example-bundle.json --trusted-keys test-vectors/trusted-keys.json
```

Le premier fichier est le document scellé. Le second est la liste des signataires auxquels vous faites confiance.

## Lire le verdict

Voici le début de la réponse :

```
Sceau ICES ............................ CONFORME
Condensat SHA3-256 .................... 2028f4be7a414290a3f69884489f734bc95ec787d67cd9ab25e9c324f3e40331
Intégrité (recalcul) .................. OK
Signature Ed25519 ..................... VALIDE
Signataire ............................ demo-aep-01 (clé enrôlée)
```

Trois lignes suffisent pour décider :

- **Intégrité.** Le vérificateur a recalculé l'empreinte du contenu. Elle est égale à celle qui a été signée : rien n'a changé.
- **Signature.** La signature correspond bien à cette empreinte.
- **Signataire.** La clé figure dans votre liste de confiance.

## Comprendre ce que vous venez de prouver

Vous savez que le document est intact et qui l'a signé. Vous ne savez pas encore si le calcul est juste : un sceau ne remplace pas la vérification de l'ingénieur.

La date affichée est celle que déclare le signataire. Le vérificateur le rappelle sur la ligne de l'horodatage.

## S'exercer

Relancez la commande sans la fin, à partir de `--trusted-keys`. Le vérificateur refuse : sans liste de confiance, il ne fait confiance à personne. C'est voulu.

Continuez avec [Reconnaître un document modifié ou mal signé](/university/reconnaitre-un-document-modifie).
