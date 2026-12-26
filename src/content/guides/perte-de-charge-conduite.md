---
titre: Calculer la perte de charge d'une conduite et choisir son diamètre
titre_moteur: Perte de charge : formules, exemple et calculateur
resume: Hazen-Williams ou Darcy-Weisbach avec Colebrook, le même exemple traité par les deux formules, et la façon de choisir un diamètre.
metier: eau-potable
ordre: 2
maj: 2026-12-26
calculateur: perte-de-charge
sources:
  - EPANET 2.2, manuel de l'utilisateur, chapitres Network Model et Analysis Algorithms, US EPA, 2020 | https://epanet22.readthedocs.io/en/latest/12_analysis_algorithms.html
---
L'eau perd de l'énergie en frottant contre la conduite. Cette perte, exprimée en mètres de colonne d'eau, se retranche de la pression disponible. Deux formules servent partout, et elles ne donnent pas tout à fait le même nombre.

## La vitesse d'abord

```math
V = \frac{4 \, Q}{\pi \, D^2}
```

Pour {{e.q}} L/s dans un diamètre intérieur de {{e.d}} mm, la vitesse est de **{{v}} m/s**. Elle dit déjà si le diamètre est raisonnable : on vise couramment entre 0,5 et 1,5 m/s à l'heure de pointe.

Utilisez toujours le diamètre **intérieur**. Un tube en PEHD vendu en 160 mm est désigné par son diamètre extérieur : selon la pression nominale, il ne reste que 130 à 150 mm pour l'eau.

## Hazen-Williams, la plus rapide

En unités du système international, avec $Q$ en m³/s, $D$ et $L$ en mètres :

```math
h = 10,667 \, \frac{Q^{1,852}}{C^{1,852} \, D^{4,871}} \, L
```

Le coefficient $C$ décrit l'état de la paroi : autour de 140 à 150 pour un plastique neuf, 130 pour une fonte neuve, moins de 100 pour une vieille conduite entartrée. Avec $C$ = {{e.c}} et {{e.l}} m de longueur, la perte est de **{{hw}} m**, soit {{j}} m par kilomètre.

La formule est empirique. Elle vaut pour de l'eau à température ordinaire, en écoulement turbulent. N'en faites pas usage pour un autre liquide.

## Darcy-Weisbach, la plus générale

```math
h = \lambda \, \frac{L}{D} \, \frac{V^2}{2g}
```

Le coefficient $\lambda$ vient de l'équation de Colebrook-White, où il figure des deux côtés :

```math
\frac{1}{\sqrt{\lambda}} = -2 \log_{10}\left( \frac{k}{3,71 \, D} + \frac{2,51}{Re \sqrt{\lambda}} \right)
```

On la résout par essais successifs, en quelques tours. Pour l'exemple, le nombre de Reynolds vaut environ {{re}}, la rugosité {{e.k}} mm, et l'on trouve $\lambda$ = {{la}}. La perte est de **{{dw}} m**.

## Pourquoi deux résultats différents

Les deux formules décrivent la paroi autrement. L'écart ne vient pas d'une faute de calcul : $C$ = {{e.c}} suppose une conduite un peu plus rugueuse que {{e.k}} mm à ce débit. Choisissez une formule au début du projet, notez-la dans la note de calcul avec la valeur de $C$ ou de $k$, et n'en changez plus.

## Choisir le diamètre

1. Partez d'une vitesse visée, par exemple 1 m/s, et déduisez le diamètre théorique.
2. Prenez le diamètre commercial au-dessus.
3. Calculez la perte de charge, puis la pression au point le plus défavorable, le plus haut ou le plus loin.
4. Si la pression manque, agrandissez d'abord le tronçon qui perd le plus par kilomètre.

Le diamètre agit avec une puissance proche de 5. Passer de 150 à 200 mm divise la perte par quatre environ, pour le même débit. C'est presque toujours plus efficace que d'ajouter une pompe.

## Ce que ce calcul laisse de côté

- **Les pertes singulières** des coudes, tés et vannes. Sur une longue adduction, on les compte souvent pour 5 à 10 % des pertes linéaires. Dans une station de pompage, elles dominent et se calculent pièce par pièce.
- **Le vieillissement.** Une conduite neuve ne le reste pas. Refaites le calcul avec le $C$ attendu dans vingt ans.
- **Les régimes transitoires.** Le coup de bélier demande une autre étude.

Dans un réseau maillé, on ne connaît pas le débit de chaque conduite à l'avance. C'est l'objet de [la méthode de Hardy Cross](/guides/eau-potable/methode-hardy-cross).
