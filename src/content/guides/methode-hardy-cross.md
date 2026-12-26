---
titre: Équilibrer un réseau maillé par la méthode de Hardy Cross
titre_moteur: Méthode de Hardy Cross : exemple résolu pas à pas
resume: Le principe, la formule de correction et une maille résolue à la main, puis ce que font les logiciels actuels à la place.
metier: eau-potable
ordre: 3
maj: 2026-12-26
calculateur: hardy-cross
demo: boucles
sources:
  - Hardy Cross, Analysis of flow in networks of conduits or conductors, University of Illinois Bulletin n° 286, 1936
  - Todini et Pilati, A gradient algorithm for the analysis of pipe networks, 1988
---
Dans un réseau ramifié, chaque conduite porte la somme des débits en aval : une addition suffit. Dans un réseau maillé, l'eau a plusieurs chemins et se répartit seule. Hardy Cross a publié en 1936 une méthode qui trouve cette répartition à la main.

## Deux lois à respecter

- **Aux nœuds**, ce qui entre est égal à ce qui sort.
- **Autour d'une maille**, la somme des pertes de charge est nulle. Deux chemins entre les mêmes points perdent la même énergie.

La méthode part de débits qui respectent la première loi, puis les corrige jusqu'à respecter la seconde.

## La correction

On choisit un sens de parcours. Une perte est positive quand l'eau va dans ce sens, négative dans l'autre. Avec Hazen-Williams, l'exposant $n$ vaut 1,852 :

```math
\Delta Q = - \frac{\sum h}{n \sum \left| \frac{h}{Q} \right|}
```

On ajoute $\Delta Q$ à chaque conduite de la maille, avec son signe. L'équilibre des nœuds reste vrai, puisque la même correction traverse chacun d'eux.

## Une maille résolue

Une maille A, B, C, D reçoit 40 L/s en A. Les nœuds B, C et D consomment 10, 20 et 10 L/s. Les conduites AB et DC mesurent 500 m, BC et AD 400 m, avec $C$ = 130. Les diamètres sont de {{e.ab}} mm pour AB, {{e.bc}} pour BC, {{e.ad}} pour AD et {{e.dc}} pour DC.

1. **Départ.** On partage l'eau en deux : 20 L/s dans AB, 10 dans BC, 20 dans AD, 10 dans DC. Chaque nœud est équilibré.
2. **Écart.** Les pertes des deux chemins diffèrent de **{{ecart0}} m**. Le côté AD, plus étroit, perd trop : il porte trop d'eau.
3. **Première correction.** Elle vaut **{{dq1}} L/s**, ajoutés à AB et BC, retirés à AD et DC. L'écart tombe à {{ecart1}} m.
4. **Suite.** Après {{n}} corrections, l'écart passe sous un millimètre.

Le résultat : {{qab}} L/s dans AB, {{qbc}} dans BC, {{qad}} dans AD et {{qdc}} dans DC. Contrôlez en C : {{qbc}} plus {{qdc}} donnent bien 20 L/s.

## Avec plusieurs mailles

On traite les mailles l'une après l'autre. Une conduite commune à deux mailles reçoit les deux corrections, avec des signes opposés. Corriger la seconde dérègle un peu la première, donc on recommence le tour jusqu'à ce que toutes passent sous la tolérance.

Fixez cette tolérance **avant** de calculer. Un écart de 1 cm n'a pas d'effet sur le choix d'un diamètre ; un écart de 2 m en a un.

## Les erreurs fréquentes

- **Se tromper de signe** sur une conduite parcourue à l'envers. Le calcul s'éloigne au lieu de converger : c'est le premier point à vérifier.
- **Partir de débits qui ne s'équilibrent pas aux nœuds.** La méthode ne corrige jamais cette erreur, elle la conserve jusqu'au bout.
- **Oublier les pressions.** Une fois les débits connus, il reste à descendre la ligne de charge depuis le réservoir et à retrancher la cote du sol.

## Ce que font les logiciels

Au-delà de quelques mailles, la correction maille par maille devient lente. EPANET et LCPI AEP utilisent la méthode du gradient global de Todini et Pilati, qui résout tous les nœuds et toutes les conduites ensemble, à chaque tour. Savoir faire une maille à la main reste utile pour contrôler leur résultat.
