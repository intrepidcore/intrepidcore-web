---
titre: Calculer un débit de pointe pluvial par la méthode rationnelle
titre_moteur: Méthode rationnelle : calcul du débit de pointe pluvial
resume: Temps de concentration, intensité de pluie et coefficient de ruissellement, avec les bonnes unités et les limites de la méthode.
metier: assainissement
ordre: 1
maj: 2026-12-26
calculateur: rationnelle
sources:
  - Kirpich, Time of concentration of small agricultural watersheds, Civil Engineering, 1940
---
La méthode rationnelle répond à une question simple : quel débit arrive au bas d'un petit bassin versant pendant un orage donné ? Elle tient en une formule, et presque toutes les erreurs viennent de ce qu'on met dedans.

## La formule et ses unités

```math
Q = \frac{C \, i \, S}{360}
```

$Q$ est en m³/s, l'intensité $i$ en mm/h et la surface $S$ en **hectares**. Avec une surface en km², le diviseur devient 3,6. Écrivez les unités à côté de la formule : c'est l'erreur la plus courante.

## 1. Le temps de concentration

C'est le temps que met l'eau du point le plus éloigné pour atteindre l'exutoire. La formule de Kirpich l'estime, avec la longueur $L$ en mètres et la pente $I$ en m/m :

```math
t_c = 0,0195 \, L^{0,77} \, I^{-0,385}
```

Pour {{e.l}} m et {{e.p}} % de pente, on trouve **{{tc}} minutes**.

Kirpich a établi sa formule sur de petits bassins agricoles. En ville, où l'eau file dans les caniveaux, comparez-la avec un temps calculé par les vitesses d'écoulement.

## 2. L'intensité de la pluie

L'orage le plus défavorable dure autant que le temps de concentration. Plus court, tout le bassin ne contribue pas en même temps ; plus long, la pluie est moins intense. On lit l'intensité sur la courbe intensité, durée, fréquence de la station, souvent résumée par deux coefficients de Montana :

```math
i = a \, t_c^{-b}
```

Avec $a$ = {{e.a}} et $b$ = {{e.b}}, l'intensité est de **{{i}} mm/h**. Ces deux coefficients sont illustratifs. Les vôtres dépendent de la station, de la période de retour et des unités de la publication : certaines donnent $i$ en mm/min.

## 3. Le coefficient de ruissellement

C'est la part de la pluie qui ruisselle. Il va de 0,1 pour une zone végétalisée et perméable à 0,95 pour une toiture ou un parking. Pour un bassin mélangé, on pondère par les surfaces :

```math
C = \frac{\sum C_j \, S_j}{\sum S_j}
```

Prenez l'urbanisation **future**. Un quartier qui se construit passe facilement de 0,3 à 0,7 en dix ans, et le débit suit.

## 4. Le résultat

Pour {{e.s}} ha et $C$ = {{e.c}}, le débit de pointe est de **{{q}} m³/s**, soit {{qs}} L/s par hectare.

## Les limites

- **La taille.** Le domaine habituel s'arrête à quelques dizaines d'hectares, une centaine au plus. Au-delà, la pluie n'est plus uniforme et le stockage dans le réseau compte.
- **Un seul nombre.** La méthode donne la pointe, pas le volume ni la forme de la crue. Pour un bassin de rétention, il faut [la méthode des pluies](/guides/assainissement/bassin-de-retention-methode-des-pluies) ou une simulation.
- **Une période de retour supposée.** On admet qu'une pluie décennale donne un débit décennal. C'est commode, et approximatif.

## Et ensuite

Ce débit sert à [dimensionner le collecteur](/guides/assainissement/collecteur-manning-strickler).
