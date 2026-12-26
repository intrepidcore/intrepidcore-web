---
titre: Calculer la hauteur manométrique totale d'une pompe
titre_moteur: Calcul de la HMT d'une pompe : formule et exemple
resume: Hauteur géométrique, pertes de charge et pression d'arrivée, puis la puissance électrique, sur l'exemple d'un forage vers un château d'eau.
metier: eau-potable
ordre: 5
maj: 2026-12-26
calculateur: hmt
---
La hauteur manométrique totale, ou HMT, est l'énergie que la pompe donne à l'eau, rapportée à son poids et donc exprimée en mètres. C'est avec elle et avec le débit qu'on lit un catalogue de pompes.

## La formule

```math
\text{HMT} = H_{géo} + \Delta H + P_r
```

- $H_{géo}$ est la différence de niveau entre l'eau à l'aspiration et l'arrivée au réservoir.
- $\Delta H$ rassemble les pertes de charge de l'aspiration et du refoulement.
- $P_r$ est la pression voulue à l'arrivée, en mètres de colonne d'eau.

## L'exemple

Un forage alimente un château d'eau. Le débit est de {{e.q}} L/s, dans {{e.l}} m de conduite de {{e.d}} mm intérieur.

1. **Hauteur géométrique.** Le niveau de l'eau dans le forage, pompe en marche, est à la cote {{e.za}} m. L'arrivée est à {{e.zr}} m. La différence est de **{{geo}} m**.
2. **Pertes de charge.** Par [Hazen-Williams](/guides/eau-potable/perte-de-charge-conduite) avec $C$ = {{e.c}}, et {{e.s}} % de plus pour les coudes et les vannes, elles valent **{{pertes}} m**. La vitesse est de {{vit}} m/s.
3. **Pression d'arrivée.** On garde {{e.pr}} m.

La HMT est de **{{hmt}} m**.

## De la hauteur à la puissance

Avec $Q$ en m³/s et $P$ en kilowatts :

```math
P_{absorbée} = \frac{9,81 \, Q \, \text{HMT}}{\eta}
```

La puissance hydraulique est de {{ph}} kW. Avec un rendement de groupe de {{e.r}} %, moteur compris, la pompe absorbe **{{pa}} kW**, soit {{e}} kWh pour chaque mètre cube monté. Multipliez par le prix du kilowattheure et par le volume annuel : sur la vie de l'ouvrage, l'énergie coûte souvent plus que la pompe.

## Le niveau dynamique, pas le niveau statique

Quand la pompe tourne, l'eau baisse dans le forage. C'est ce niveau rabattu, mesuré pendant l'essai de pompage, qui compte. Prendre le niveau au repos donne une pompe trop faible, et le défaut n'apparaît qu'à la mise en service.

## Trouver le point de fonctionnement

La pompe ne fournit pas le débit que vous avez choisi. Elle fournit celui où sa courbe croise la courbe du réseau. Tracez la HMT pour plusieurs débits, posez dessus la courbe du fabricant, et lisez l'intersection. Elle doit tomber près du meilleur rendement.

## Les erreurs fréquentes

- **Ajouter une marge sur chaque terme.** Dix pour cent partout donnent une pompe surdimensionnée, qui travaille loin de son rendement et s'use plus vite.
- **Oublier l'aspiration.** Pour une pompe de surface, vérifiez aussi le NPSH, sous peine de cavitation.
- **Négliger le démarrage.** Un groupe électrogène doit supporter le courant de démarrage, bien supérieur au courant de marche.
