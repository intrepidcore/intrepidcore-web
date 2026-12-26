---
titre: Calculer une structure en béton armé, étape par étape
titre_moteur: Calcul de structure en béton armé : les étapes, avec exemples
resume: De la trame aux fondations, l'ordre des calculs d'un bâtiment courant et les contrôles à faire à la main avant de croire un logiciel.
maj: 2026-12-26
---
Un bâtiment courant se calcule en suivant les charges : du plancher à la poutre, de la poutre au poteau, du poteau au sol. Un logiciel va plus vite, mais il suit le même chemin. Savoir le parcourir à la main permet de repérer un résultat faux.

## 1. Poser la trame et prédimensionner

Avant tout calcul fin, on fixe des sections plausibles. Pour une poutre sur appuis simples, une hauteur d'un douzième à un dixième de la portée est un point de départ courant. Une trame régulière, avec des poteaux alignés d'un étage à l'autre, évite la moitié des difficultés.

## 2. Recenser les charges

On distingue les charges permanentes, l'exploitation, le vent et, selon la zone, le séisme. Chaque charge a une source : un poids volumique, une norme, une fiche de fabricant. Notez-la dès maintenant, le contrôleur la demandera.

## 3. Descendre les charges

On additionne, niveau par niveau, ce que porte chaque poteau. C'est aussi le contrôle le plus simple d'un modèle : la somme des réactions doit égaler la somme des charges.

[Faire une descente de charges sur un poteau](/guides/structures/descente-de-charges-poteau)

## 4. Calculer les efforts

Pour une poutre isolée, les formules de la résistance des matériaux suffisent. Pour une ossature, des voiles ou une dalle irrégulière, on passe aux éléments finis. Le maillage devient alors une hypothèse de calcul : affinez-le et vérifiez que le résultat ne bouge presque plus.

## 5. Dimensionner les sections

On calcule les aciers à l'état limite ultime, puis on vérifie la flèche et les fissures à l'état limite de service.

[Calculer le ferraillage d'une poutre à l'Eurocode 2](/guides/structures/ferraillage-poutre-eurocode-2)

## 6. Fonder

La charge du poteau et l'étude de sol donnent la semelle.

[Dimensionner une semelle isolée](/guides/structures/semelle-isolee)

## 7. Contrôler avant de signer

- La somme des réactions est égale à la somme des charges, cas par cas.
- Le moment à mi-portée d'une poutre choisie correspond à la formule, à quelques pour cent près.
- La déformée a l'allure attendue, sans pièce qui part dans le vide.
- Les sections d'acier restent proches de l'estimation à la main.
- Le règlement est le même du début à la fin, charges comprises.

## Ce que LCPI Structure prend en charge

LCPI Structure modélise ossatures, dalles, voiles et fondations en trois dimensions, les calcule par éléments finis et affiche le bilan d'équilibre avec les résultats. Sur [la page du module](/produits/lcpi/structure), un immeuble R+1 est construit, chargé et vérifié : 686,82 kN appliqués, 686,82 kN repris par les appuis.

Douze types d'analyse sont qualifiés techniquement. Aucun n'est encore approuvé : une autre personne doit refaire les mesures sur une autre machine. Une limite connue porte sur les fondations en sol frottant, où le calcul en éléments hexaédriques surestime la charge de ruine de 40 %. Elle est publiée avec nos autres [mesures et limites](/produits/lcpi/structure#mesures).
