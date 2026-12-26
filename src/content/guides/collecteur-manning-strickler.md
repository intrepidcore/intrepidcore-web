---
titre: Dimensionner un collecteur avec Manning-Strickler
titre_moteur: Manning-Strickler : calcul d'un collecteur circulaire
resume: Débit à pleine section, hauteur d'eau, vitesse réelle et autocurage d'une conduite circulaire à surface libre.
metier: assainissement
ordre: 2
maj: 2026-12-26
calculateur: collecteur
---
Un collecteur gravitaire ne travaille pas sous pression. L'eau y coule comme dans un canal, avec de l'air au-dessus. On cherche donc trois choses : la conduite est-elle assez grande, à quelle hauteur l'eau monte, et va-t-elle assez vite pour emporter les dépôts.

## La formule

```math
Q = \frac{1}{n} \, A \, R_h^{2/3} \, \sqrt{I}
```

$A$ est la section occupée par l'eau, $R_h$ le rayon hydraulique, c'est-à-dire la section divisée par le périmètre mouillé, et $I$ la pente en m/m. Certains ouvrages emploient le coefficient de Strickler $K = 1/n$. Un $n$ de 0,013, courant pour le béton, correspond à un $K$ de 77.

## 1. La capacité à pleine section

Conduite pleine, le rayon hydraulique vaut le quart du diamètre :

```math
Q_p = \frac{1}{n} \, \frac{\pi D^2}{4} \left( \frac{D}{4} \right)^{2/3} \sqrt{I}
```

Un diamètre de {{e.d}} mm à {{e.p}} % de pente évacue **{{qp}} L/s**, à {{vp}} m/s.

## 2. Le diamètre minimal

On retourne la formule pour trouver le diamètre qui évacue exactement le débit voulu. Pour {{e.q}} L/s, il est de {{dmin}} mm. On prend le diamètre commercial au-dessus, soit {{e.d}} mm.

## 3. La hauteur d'eau et la vitesse réelles

La conduite n'est donc pas pleine. La hauteur d'eau qui correspond à {{e.q}} L/s se trouve par essais successifs : **{{y}} cm**, soit un remplissage de **{{t}} %**. La vitesse est de **{{v}} m/s**.

Elle dépasse la vitesse à pleine section, alors que la conduite n'est pas remplie. Ce n'est pas une erreur : au-delà d'un demi-remplissage, la section augmente plus vite que la paroi mouillée. La vitesse est maximale vers 80 % de remplissage, et le débit vers 94 %.

## 4. Les deux vitesses à respecter

- **Assez vite pour s'autocurer.** On vise en général au moins 0,6 m/s pour les petits débits fréquents. C'est là que le sable se dépose, pas pendant l'orage.
- **Pas trop vite.** Au-delà de 4 m/s environ, l'eau chargée de sable use la conduite. Sur une forte pente, on casse la chute avec des regards.

## Les erreurs fréquentes

- **Dimensionner à 100 % de remplissage.** Il ne reste aucune marge et l'air ne circule plus. Beaucoup de projets se limitent à 70 ou 80 %.
- **Réduire le diamètre vers l'aval** parce que la pente augmente. Le calcul l'autorise, l'exploitation non : ce qui passe dans le premier tuyau se bloque dans le second.
- **Oublier le niveau aval.** Si la rivière ou le bassin monte au-dessus de l'exutoire, l'eau reflue et la formule ne vaut plus.
- **Prendre la pente du terrain.** C'est la pente du radier qui compte, regard par regard.

## Quand passer à une simulation

La formule suppose un débit constant dans une conduite régulière. Dès que le réseau se met en charge, reflue ou stocke de l'eau, il faut un calcul en régime transitoire, comme celui de SWMM.
