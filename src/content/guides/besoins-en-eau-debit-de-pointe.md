---
titre: Calculer les besoins en eau et le débit de pointe
titre_moteur: Calcul des besoins en eau potable et du débit de pointe
resume: De la population au débit de l'heure de pointe : dotation, croissance, pertes et coefficients, avec un exemple complet et un calculateur.
metier: eau-potable
ordre: 1
maj: 2026-12-26
calculateur: besoins
sources:
  - Organisation mondiale de la santé, Domestic water quantity, service level and health, 2e édition, 2020 | https://www.who.int/publications/i/item/9789240015241
---
Tout le réseau dépend de ce calcul. Une erreur sur la population ou sur la dotation se retrouve dans la pompe, le réservoir et chaque diamètre. Il tient pourtant en quatre étapes.

## 1. Projeter la population

On dimensionne pour la fin de vie du projet, pas pour le jour de l'inauguration. Avec un taux de croissance annuel $a$ supposé constant :

```math
P_n = P_0 \, (1 + a)^n
```

L'exemple part de {{e.pop}} habitants, avec {{e.taux}} % par an pendant {{e.ans}} ans. On obtient **{{popf}} habitants**.

Prenez le taux du dernier recensement, puis comparez-le à ce que vous voyez sur place : un lotissement ou un marché change la réponse plus vite qu'une moyenne nationale.

## 2. Passer aux volumes du jour moyen

La dotation est le volume consommé par habitant et par jour. Elle dépend surtout du mode d'accès : une borne-fontaine en distribue bien moins qu'un branchement dans la maison. Le cahier des charges la fixe souvent. Sinon, relevez les compteurs d'un quartier comparable.

Ajoutez ensuite les autres usages : école, centre de santé, marché, petites industries. Avec la dotation $d$ en litres et la part $u$ des autres usages :

```math
V_{conso} = \frac{P_n \, d}{1000} \, (1 + u)
```

Avec {{e.dot}} litres par jour et {{e.autres}} % d'autres usages, la consommation moyenne est de **{{conso}} m³ par jour**.

## 3. Ajouter les pertes

Un réseau perd de l'eau. Le rendement $\eta$ compare le volume consommé au volume mis en distribution :

```math
V_{pertes} = \frac{V_{conso}}{\eta} - V_{conso}
```

Pour un rendement de {{e.rend}} %, il faut produire {{pertes}} m³ de plus chaque jour.

## 4. Appliquer les pointes

La consommation varie d'un jour à l'autre, puis d'une heure à l'autre. Deux coefficients en rendent compte, $K_j$ pour le jour et $K_h$ pour l'heure :

```math
V_{jour} = V_{conso} \, K_j + V_{pertes}
Q_{pointe} = \frac{V_{conso} \, K_j \, K_h + V_{pertes}}{24}
```

Avec $K_j$ = {{e.kj}} et $K_h$ = {{e.kh}}, le jour de pointe demande **{{jour}} m³** et l'heure de pointe **{{pointe}} m³/h, soit {{pointels}} L/s**.

## À quoi sert chaque débit

- **La ressource, la pompe et la conduite de refoulement** se calculent sur le volume du jour de pointe, divisé par la durée de pompage.
- **Le réservoir** absorbe l'écart entre ce pompage régulier et la demande qui varie.
- **Le réseau de distribution** se calcule sur le débit de l'heure de pointe.

Confondre les deux premiers avec le troisième conduit à une pompe deux fois trop grosse.

## Les erreurs fréquentes

- **Multiplier les pertes par le coefficient horaire.** Une fuite coule jour et nuit, presque au même débit. Lui appliquer la pointe gonfle le résultat sans raison.
- **Reprendre un coefficient de pointe de grande ville pour un village.** Plus la population est petite, plus les gestes se synchronisent, et plus la pointe est marquée.
- **Oublier la coupure.** Là où l'eau n'arrive que quelques heures, tout le monde remplit ses réserves en même temps. La pointe réelle dépasse alors celle du calcul.

## Et ensuite

Le volume du jour sert à [dimensionner le réservoir](/guides/eau-potable/volume-reservoir-eau-potable). Le débit de pointe sert à [choisir les diamètres](/guides/eau-potable/perte-de-charge-conduite).
