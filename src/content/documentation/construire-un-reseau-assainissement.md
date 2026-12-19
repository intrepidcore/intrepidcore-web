---
titre: Construire et calculer un réseau d'assainissement
resume: Terrain, bassins versants, réseau, pluie de projet et calcul.
rubrique: guides
produit: assainissement
ordre: 5
maj: 2026-12-19
version: Version de la bêta
mots: mnt, bassin versant, regard, collecteur, exutoire, swmm, pluie
---
Le module Assainissement est expérimental : aucune de ses mesures n'est encore publiée. Contrôlez chaque résultat.

## Préparer le terrain

Dans l'onglet **Données**, attachez un modèle numérique de terrain avec **MNT** (fichier GeoTIFF) et vos couches avec **Couche SIG**. Réglez la **Référence spatiale** du projet.

## Délimiter les bassins versants

**D8 · délimitation** calcule les bassins à partir du terrain. Comparez leurs contours et leurs surfaces à la carte.

## Dessiner le réseau

Placez les regards, les conduites, l'exutoire et les sous-bassins, puis les ouvrages : pompe, orifice, déversoir. Contrôlez les pentes et les cotes.

## Définir la pluie et calculer

1. Dans l'onglet **Hydrologie**, réglez la **Pluie de projet**, puis **Pertes et ruissellement**.
2. Dans l'onglet **Scénarios**, cliquez sur **Générer le modèle SWMM**.
3. Cliquez sur **Lancer le calcul**.
