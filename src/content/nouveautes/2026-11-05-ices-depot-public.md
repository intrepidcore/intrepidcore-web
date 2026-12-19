---
titre: Le vérificateur ICES est public, avec une version autonome en Rust
date: 2026-11-05
produit: ices
version: Spécification v0.1, livre blanc v4.0
type: Nouvelle version
lien: https://github.com/intrepidcore/intrepidcore-ices
lien_texte: Ouvrir le dépôt public
---
Le dépôt public réunit la spécification, le livre blanc, deux vérificateurs et six fichiers d'essai.

- Un programme autonome en Rust, en plus de la version Python, avec les mêmes contrôles et les mêmes codes de sortie.
- Un test de parité entre les deux versions, qui a permis de trouver et de corriger deux écarts de lecture des nombres.
- Une correction du livre blanc : la signature compte 64 octets, et non 32.

**Limites connues.** Le contrôle du manifeste de projet et le journal de transparence ne sont pas encore réalisés. Aucun audit cryptographique indépendant n'a eu lieu.
