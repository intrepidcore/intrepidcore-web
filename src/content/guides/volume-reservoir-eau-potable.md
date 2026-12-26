---
titre: Calculer le volume d'un réservoir d'eau potable
titre_moteur: Volume d'un réservoir ou château d'eau : calcul et exemple
resume: La méthode du bilan heure par heure entre pompage et consommation, la réserve incendie, et l'effet de la durée de pompage.
metier: eau-potable
ordre: 4
maj: 2026-12-26
calculateur: reservoir
---
Un réservoir de distribution fait deux choses : il compense l'écart entre un pompage régulier et une consommation qui varie, et il garde de l'eau pour les imprévus. Son volume se calcule par un bilan, heure par heure.

## Le principe du bilan

À chaque heure, le réservoir reçoit le volume pompé $P_h$ et livre le volume consommé $C_h$. On cumule la différence sur 24 heures :

```math
V(t) = \sum_{h=0}^{t} \left( P_h - C_h \right)
```

La courbe monte, passe par un maximum, descend, passe par un minimum. Le volume de régulation est la distance entre les deux :

```math
V_{utile} = V_{max} - V_{min}
```

## L'exemple

Le jour de pointe demande {{e.jour}} m³, valeur arrondie du [calcul des besoins](/guides/eau-potable/besoins-en-eau-debit-de-pointe). Les pompes tournent {{e.duree}} heures à partir de {{e.debut}} h, au débit constant de {{qp}} m³/h. La consommation suit une journée type : deux pointes, le matin et le soir, et une nuit calme.

1. De minuit à {{e.debut}} h, les pompes sont arrêtées et la cuve se vide un peu.
2. Pendant la pointe du matin, la demande dépasse le pompage. Le cumul descend jusqu'à un déficit de {{moins}} m³.
3. L'après-midi, le pompage reprend l'avantage. L'excédent atteint {{plus}} m³.

Le volume de régulation est donc de **{{utile}} m³**, soit {{part}} % du jour de pointe.

## Ajouter les réserves

- **Incendie.** En France, la règle usuelle a longtemps été de 60 m³/h pendant deux heures, soit 120 m³. Le service d'incendie local fixe la valeur à retenir.
- **Secours.** C'est l'eau disponible pendant une panne de pompe ou une coupure d'électricité. Partez de la durée réelle des coupures : quatre heures sans courant à la pointe du soir pèsent plus lourd que la régulation.

Avec {{e.incendie}} m³ pour l'incendie, le total est de **{{total}} m³**. On retient ensuite un volume de construction courant au-dessus.

## Vérifier l'ordre de grandeur

Beaucoup d'avant-projets retiennent un quart à la moitié de la consommation journalière. Cette fourchette couvre la régulation et une part de secours. Si votre bilan donne beaucoup moins, demandez-vous si le secours a été compté. S'il donne beaucoup plus, regardez la durée de pompage.

## L'effet de la durée de pompage

Changez la durée dans le calculateur. Un pompage calé sur les heures de consommation réduit la cuve. Un pompage de huit heures, courant avec l'énergie solaire, demande un réservoir bien plus grand. Il demande aussi un débit de pompage doublé, donc une plus grosse conduite de refoulement. Le bon choix compare le coût des trois.

## Les erreurs fréquentes

- **Compter le volume total au lieu du volume utile.** L'eau sous la crépine de départ ne sert pas.
- **Oublier la hauteur.** Le volume ne donne aucune pression. C'est la cote du fond de cuve, moins les pertes de charge, qui alimente le point le plus défavorable.
- **Trop agrandir.** Une eau qui séjourne plusieurs jours perd son chlore. Un réservoir trop grand est un risque sanitaire.
