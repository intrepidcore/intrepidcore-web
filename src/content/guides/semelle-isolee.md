---
titre: Dimensionner une semelle isolée sous un poteau
titre_moteur: Calcul d'une semelle isolée : dimensions et ferraillage
resume: Surface au sol, hauteur et armatures par la méthode des bielles, pour une semelle carrée sous charge centrée.
metier: structures
ordre: 3
maj: 2026-12-26
calculateur: semelle
sources:
  - EN 1997-1, Eurocode 7, calcul géotechnique, règles générales
  - EN 1992-1-1, Eurocode 2, calcul des structures en béton
---
Une semelle étale la charge d'un poteau sur une surface que le sol peut porter. Trois grandeurs la définissent : son côté, sa hauteur et ses aciers. Elles se calculent dans cet ordre.

## Avant tout, une étude de sol

La contrainte admissible n'est pas une donnée qu'on choisit. Elle vient de sondages faits **sur la parcelle**, à la profondeur de la fondation. Une valeur reprise du chantier voisin est la première cause de tassements et de fissures. Le calculateur n'y change rien : avec une mauvaise contrainte, il donne une mauvaise semelle.

## 1. Le côté

La contrainte sous la semelle, poids propre compris, reste sous la valeur admissible en service :

```math
\frac{N_{ser}}{B^2} + 25 \, h \leq \sigma_{sol}
```

Le poteau de [la descente de charges](/guides/structures/descente-de-charges-poteau) apporte {{e.ns}} kN en service. Avec {{e.q}} kPa admissibles et des côtés arrondis à 5 cm, il faut **{{cote}} m**. La contrainte atteint {{sigma}} kPa.

## 2. La hauteur

La méthode des bielles suppose que la charge descend dans le béton par des bielles inclinées. Pour qu'elle reste valable, la semelle doit être assez haute :

```math
d \geq \frac{B - b}{4}
```

Avec un poteau de {{e.c}} cm et {{e.enr}} cm jusqu'à l'axe des barres, la hauteur retenue est de **{{h}} cm**. La semelle pèse {{poids}} kN.

## 3. Les armatures

Les bielles poussent vers l'extérieur. L'acier du bas les retient, dans chaque direction :

```math
A_s = \frac{N_u \, (B - b)}{8 \, d \, f_{yd}}
```

Avec un effort ultime de {{e.nu}} kN, il faut **{{as}} cm² par direction**, répartis sur toute la largeur.

## Contrainte admissible ou Eurocode 7

Beaucoup de rapports de sol donnent encore une contrainte admissible en service, qui contient déjà un coefficient de sécurité. L'Eurocode 7 raisonne autrement, avec des charges et des résistances majorées ou réduites. Lisez dans le rapport de quelle valeur il s'agit. Comparer un effort ultime à une contrainte admissible de service compte la sécurité deux fois.

## Ce que ce calcul laisse de côté

- **Le tassement.** Sur une argile molle, il décide avant la portance. Il se calcule avec les essais œdométriques.
- **Le moment en pied.** Vent, séisme ou poteau excentré déplacent la charge. La contrainte n'est plus uniforme et la semelle s'allonge.
- **Le poinçonnement**, à vérifier pour les semelles minces ou très chargées.
- **La nappe.** Sous l'eau, la portance d'un sable baisse et le béton demande une protection.

## Les erreurs fréquentes

- **Fonder sur un remblai récent.** Aucune formule de portance ne vaut pour un sol déposé depuis peu.
- **Oublier la semelle de limite de propriété.** Elle ne peut pas être centrée : il faut une poutre de redressement.
- **Poser les aciers à même le sol.** Un béton de propreté et des cales garantissent l'enrobage.
