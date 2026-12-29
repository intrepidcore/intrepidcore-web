---
titre: Vérifier un document scellé ICES
resume: La commande du vérificateur public et les contrôles qu'elle effectue.
rubrique: ices
produit: ices
ordre: 1
maj: 2026-12-29
version: Format ICES 0.2
mots: sceau, vérificateur, rust, signature, SLH-DSA, registre, liste de confiance
---
Le vérificateur est public et gratuit. Il travaille sans connexion, sur votre ordinateur.

## Préparer l'outil

L'outil est écrit en Rust. Installez [Rust](https://rustup.rs), puis, depuis le dossier du [dépôt public](https://github.com/intrepidcore/intrepidcore-ices) :

```
cd verifier/rust
cargo build --release --locked
```

Le programme `ices` se trouve ensuite dans `verifier/rust/target/release`. La connexion ne sert plus.

## La commande

```
ices verify document.json --trust liste.json --root racine.json
```

- `document.json` est le document scellé que vous avez reçu.
- `liste.json` est la liste de confiance : signataires acceptés, clés révoquées, registres reconnus. Elle porte une date limite.
- `racine.json` contient les clés qui authentifient cette liste. Vous le recevez une fois, avec l'outil, par un canal sûr.

Sans ces deux fichiers, le vérificateur refuse par défaut. L'option `--json` donne une sortie lisible par un programme.

## Mettre à jour sur un chantier sans réseau

La liste de confiance est signée. Elle peut donc arriver par clé USB : l'outil détecte une liste modifiée en route. Quand sa date limite est dépassée, il demande la suivante.

## Vérifier un ancien sceau, format 0.1

```
ices verify document.json --trusted-keys cles.json
```

L'outil reconnaît le format tout seul. Il rappelle que la date et le nom du projet n'y sont pas protégés, et refuse toute clé révoquée.

## Pour apprendre par la pratique

Le tutoriel [Vérifier un premier sceau ICES](/academy/verifier-un-premier-sceau-ices) déroule la manipulation avec les fichiers d'essai publics.
