---
titre: Vérifier un premier sceau ICES
resume: Contrôlez vous-même un document scellé, sur votre ordinateur, avec le vérificateur public et un fichier d'essai.
logiciel: ices
domaine: Vérification des calculs
niveau: Découverte
duree: 25
maj: 2026-12-29
version: Format ICES 0.2
parcours: ices
ordre: 1
prerequis:
  - Savoir ouvrir un terminal et taper une commande
  - Pouvoir installer un programme sur l'ordinateur
objectifs:
  - Préparer le vérificateur public
  - Contrôler un document scellé
  - Distinguer la date déclarée et la date prouvée
fichiers:
  - Document scellé valide | https://github.com/intrepidcore/intrepidcore-ices/blob/main/test-vectors/v0.2/example.json
  - Liste de confiance | https://github.com/intrepidcore/intrepidcore-ices/blob/main/test-vectors/v0.2/trust.json
  - Clés de la racine | https://github.com/intrepidcore/intrepidcore-ices/blob/main/test-vectors/v0.2/root.json
---
Un bureau d'études vous remet une note de calcul scellée. Comment savoir qu'elle n'a pas changé depuis sa signature, sans avoir à croire son auteur sur parole ? C'est ce que vous allez faire ici, avec un document d'essai public.

## Récupérer le vérificateur

Le vérificateur est dans le [dépôt public d'ICES](https://github.com/intrepidcore/intrepidcore-ices). Sur cette page, cliquez sur **Code**, puis sur **Download ZIP**, et décompressez le dossier.

L'outil est écrit en Rust. Installez Rust depuis [rustup.rs](https://rustup.rs) en gardant les choix proposés. Sous Windows, l'installateur peut demander d'ajouter les outils de compilation de Microsoft : acceptez.

Ouvrez un terminal dans le dossier décompressé (sous Windows, PowerShell) et construisez l'outil :

```
cd verifier/rust
cargo build --release --locked
cd ../..
```

La construction prend quelques minutes, une seule fois. La connexion ne sert plus à partir d'ici.

## Lancer le contrôle

Tapez cette commande sur une seule ligne :

```
verifier/rust/target/release/ices verify test-vectors/v0.2/example.json --trust test-vectors/v0.2/trust.json --root test-vectors/v0.2/root.json
```

Le premier fichier est le document scellé. Le deuxième est la liste des signataires et des registres auxquels vous faites confiance. Le troisième contient les clés qui authentifient cette liste.

## Lire le verdict

Voici le début de la réponse :

```
Sceau ICES 0.2 ........................ CONFORME
Projet ................................ DEMO-AEP
Signataire ............................ Ingénieur de démonstration
Condensat SHA3-256 .................... ab4515beb69c5e8a8e9cdf2995ac269b1aa7a73e10f2f2a246be1b88b34baf80
Date déclarée et signée ............... 2026-09-15T09:00:00Z
Existait au plus tard le .............. 2026-10-01T00:00:00Z
```

Quatre lignes suffisent pour décider :

- **Sceau.** Conforme : le document entier est intact et ses deux signatures sont exactes.
- **Signataire.** Le nom vient de votre liste de confiance, et non du document.
- **Date déclarée.** Celle que l'ingénieur a écrite et signée, ici le 15 septembre.
- **Existait au plus tard le.** Celle qu'un registre a prouvée, ici le 1er octobre. Un faux fabriqué plus tard ne pourrait pas l'obtenir.

## Comprendre ce que vous venez de prouver

Vous savez que le document est intact, qui l'a signé et depuis quand il existe. Vous ne savez pas encore si le calcul est juste : un sceau ne remplace pas la vérification de l'ingénieur.

## S'exercer

Relancez la commande sans la fin, à partir de `--trust`. Le vérificateur refuse : sans liste de confiance, il ne fait confiance à personne. C'est voulu.

Continuez avec [Reconnaître un document modifié ou mal signé](/academy/reconnaitre-un-document-modifie).
