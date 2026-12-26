---
titre: Dimensionner un réseau d'assainissement pluvial, étape par étape
titre_moteur: Assainissement pluvial : dimensionner un réseau, étape par étape
resume: Du relief à l'ouvrage de rétention, l'ordre des calculs d'un réseau pluvial et les données à réunir avant de commencer.
maj: 2026-12-26
---
Un réseau pluvial se calcule de l'amont vers l'aval. La pluie tombe, ruisselle, entre dans les collecteurs, puis se retrouve à l'exutoire. Chaque étape hérite des erreurs de la précédente, et les plus lourdes se font au tout début, sur le terrain et sur la pluie.

## 1. Réunir les données

- **Le relief**, par un levé ou un modèle numérique de terrain. À 0,3 % de pente, quelques centimètres d'erreur inversent un écoulement.
- **La pluie**, par les courbes intensité, durée, fréquence de la station la plus proche.
- **L'occupation du sol**, aujourd'hui et à l'horizon du projet.
- **L'exutoire**, avec son niveau en crue.

## 2. Délimiter les bassins versants

Chaque regard reçoit l'eau d'une surface. On la trace sur le relief, puis on corrige à la main : en ville, une route en remblai, un mur ou un caniveau décident du chemin de l'eau plus sûrement que les courbes de niveau. Une visite pendant la pluie vaut toutes les cartes.

## 3. Calculer les débits

Pour les petits bassins, la méthode rationnelle suffit.

[Calculer un débit de pointe pluvial](/guides/assainissement/methode-rationnelle-debit-de-pointe)

## 4. Dimensionner les collecteurs

On vérifie la capacité, la hauteur d'eau et la vitesse de chaque tronçon, avec sa pente réelle.

[Dimensionner un collecteur avec Manning-Strickler](/guides/assainissement/collecteur-manning-strickler)

## 5. Retenir quand l'aval ne suit pas

Si l'exutoire ne supporte pas le débit de pointe, on stocke l'orage et on le restitue lentement.

[Calculer un bassin de rétention](/guides/assainissement/bassin-de-retention-methode-des-pluies)

## 6. Simuler l'ensemble

Les formules traitent chaque tronçon à part. Une simulation montre ce qu'elles ne voient pas : la mise en charge, le reflux et les débordements, instant par instant. Le logiciel public SWMM de l'agence américaine de l'environnement sert de référence.

## 7. Penser à celui qui entretient

Un réseau calculé pour l'eau claire reçoit du sable et des déchets. Prévoyez des regards accessibles, des grilles, un point bas pour curer. Un collecteur ensablé jusqu'à mi-hauteur perd près des deux tiers de sa capacité.

## Ce que LCPI Assainissement prend en charge

LCPI Assainissement part d'un modèle de terrain, délimite les bassins versants, aide à dessiner le réseau et génère un modèle SWMM qu'il calcule. La [documentation](/documentation/construire-un-reseau-assainissement) décrit ces étapes.

Le module est expérimental. Nous n'avons publié aucune mesure de ses résultats. Contrôlez chaque valeur par un autre moyen, à commencer par les calculateurs de ces guides.
