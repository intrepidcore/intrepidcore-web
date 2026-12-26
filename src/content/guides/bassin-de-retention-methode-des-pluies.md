---
titre: Calculer le volume d'un bassin de rétention par la méthode des pluies
titre_moteur: Bassin de rétention : volume par la méthode des pluies
resume: Comparer ce qui tombe et ce qui s'évacue, trouver la durée de pluie la plus défavorable et en déduire le volume à stocker.
metier: assainissement
ordre: 3
maj: 2026-12-26
calculateur: bassin
---
Un bassin de rétention retient l'orage et le rend lentement à l'aval. Son volume dépend de deux courbes : l'eau qui arrive et l'eau qu'on laisse sortir. La méthode des pluies cherche l'instant où elles sont le plus éloignées.

## 1. La surface active

Seule une partie du bassin versant envoie son eau au bassin de rétention :

```math
S_a = C_a \times S
```

Avec {{e.s}} ha et un coefficient d'apport de {{e.c}}, la surface active est de **{{sa}} ha**.

## 2. Le débit de fuite, en millimètres par heure

Le règlement local ou la capacité de l'aval fixe le débit de sortie. On le rapporte à la surface active pour le comparer à une pluie, avec $Q_f$ en L/s et $S_a$ en hectares :

```math
q_s = 0,36 \, \frac{Q_f}{S_a}
```

Pour {{e.f}} L/s, cela fait **{{fuite}} mm/h**. Toute pluie plus faible traverse le bassin sans le remplir.

## 3. La durée la plus défavorable

Une pluie courte est violente et tombe en petite quantité. Une pluie longue apporte beaucoup d'eau, mais laisse au bassin le temps de se vider. Entre les deux se trouve la pire. Avec une intensité $i = a \, t^{-b}$, en mm/h pour $t$ en minutes :

```math
t^* = \left( \frac{(1 - b) \, a}{q_s} \right)^{1/b}
```

Avec $a$ = {{e.a}} et $b$ = {{e.b}}, valeurs illustratives, cette durée est de **{{t}} minutes**. Il est tombé {{h}} mm.

## 4. Le volume

On multiplie par la surface la différence entre la pluie tombée et l'eau évacuée. Avec les hauteurs en millimètres et la surface en hectares, le facteur 10 donne des mètres cubes :

```math
V = 10 \, S_a \left( \frac{a \, t^{* \, 1 - b}}{60} - \frac{q_s \, t^*}{60} \right)
```

Le volume à stocker est de **{{vol}} m³**. Au débit de fuite, le bassin se vide en {{vide}} heures.

## Pourquoi la durée critique surprend

Elle est bien plus longue que le temps de concentration du bassin versant. L'orage qui remplit un collecteur dure quelques minutes ; celui qui remplit un bassin dure souvent des heures. Utiliser la pluie du collecteur pour le bassin donne un volume très insuffisant.

## Ce que la méthode simplifie

- **Un débit de fuite constant.** Un orifice débite peu quand le bassin est presque vide, et davantage quand il est plein. En réalité, le bassin se remplit donc un peu plus que prévu.
- **Une réponse immédiate.** Le trajet de l'eau jusqu'au bassin est ignoré.
- **Une seule pluie.** Deux orages le même jour ne sont pas pris en compte. Regardez le temps de vidange.

Pour un ouvrage important, vérifiez le volume par une simulation qui suit la hauteur d'eau pas à pas, avec la vraie loi de l'orifice.

## Les erreurs fréquentes

- **Des coefficients hors de leur domaine.** Les coefficients de Montana sont ajustés sur une plage, par exemple de 6 minutes à 2 heures. Si la durée critique en sort, prenez les coefficients de la plage suivante.
- **Pas de déversoir de sécurité.** Un jour, une pluie dépassera celle du projet. L'eau doit savoir où aller.
- **Oublier l'entretien.** Un orifice de petit diamètre se bouche. Prévoyez une grille, un accès et quelqu'un pour nettoyer.
