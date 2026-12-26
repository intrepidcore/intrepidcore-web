---
titre: Faire une descente de charges sur un poteau
titre_moteur: Descente de charges d'un bâtiment : exemple sur un poteau
resume: Surface reprise, charges permanentes et d'exploitation, puis combinaisons ELU et ELS, sur un poteau intérieur de bâtiment R+2.
metier: structures
ordre: 1
maj: 2026-12-26
calculateur: descente
sources:
  - EN 1990, Eurocodes structuraux, bases de calcul des structures
  - EN 1991-1-1, actions sur les structures, poids volumiques, poids propres et charges d'exploitation des bâtiments
---
La descente de charges suit le poids du bâtiment, du toit jusqu'au sol. Elle donne l'effort dans chaque poteau, puis la charge de chaque semelle. C'est aussi le meilleur contrôle d'un calcul par ordinateur : si la somme à la main et la somme du logiciel divergent, l'un des deux modèles est faux.

## 1. La surface reprise

Un poteau intérieur porte la moitié de chaque travée voisine, dans les deux directions. Avec des portées régulières $l_x$ et $l_y$ :

```math
S = l_x \times l_y
```

Pour une trame de {{e.lx}} m sur {{e.ly}} m, le poteau reprend **{{s}} m²** à chaque niveau. Un poteau de rive en reprend la moitié, un poteau d'angle le quart.

## 2. Les charges permanentes d'un niveau

Le béton armé pèse 25 kN/m³.

- Dalle de {{e.e}} cm : {{dalle}} kN.
- Revêtements et cloisons, {{e.g}} kN/m² : {{rev}} kN.
- Poutres de {{e.bw}} cm de large, comptées sous la dalle sur {{e.ret}} cm : {{poutres}} kN.
- Poteau de {{e.c}} × {{e.c}} cm sur {{e.h}} m : {{poteau}} kN.

Le total est de **{{gn}} kN par niveau**. La partie de la poutre prise dans l'épaisseur de la dalle est déjà dans le poids de la dalle : ne la comptez pas deux fois.

## 3. La charge d'exploitation

L'EN 1991-1-1 donne une fourchette de 1,5 à 2,0 kN/m² pour les planchers d'habitation. L'annexe nationale choisit la valeur. L'exemple prend {{e.q}} kN/m². Un bureau, une salle de classe ou un dépôt demandent davantage.

## 4. Additionner jusqu'en pied

Avec {{e.n}} planchers portés :

- charges permanentes : $G$ = **{{gk}} kN** ;
- charges d'exploitation : $Q$ = **{{qk}} kN**.

## 5. Combiner

L'état limite de service, ou ELS, décrit l'usage normal. L'état limite ultime, ou ELU, décrit la ruine, avec des charges majorées. Dans le cas courant d'une seule action variable :

```math
N_{ser} = G + Q
N_u = 1,35 \, G + 1,5 \, Q
```

On obtient **{{nser}} kN en service** et **{{nu}} kN à l'état ultime**. Le premier sert à dimensionner la surface de la semelle quand l'étude de sol donne une contrainte admissible en service. Le second sert au béton et aux aciers.

## Un contrôle en une ligne

Divisez l'effort ultime par la section du poteau. Ici, la contrainte moyenne est de {{sigma}} MPa. Un béton C25/30 a une résistance de calcul de 16,7 MPa : le poteau a une réserve, sous condition de vérifier le flambement et les moments.

## Les erreurs fréquentes

- **Oublier la continuité.** Une poutre continue charge davantage son premier appui intérieur. L'usage français majore l'effort de 10 % pour les poteaux voisins de la rive, et de 15 % quand le bâtiment n'a que deux travées.
- **Oublier les façades et les acrotères** sur les poteaux de rive. Un mur en agglos de 3 m de haut ajoute plusieurs kilonewtons par mètre de poutre, à chaque étage.
- **Traiter la terrasse comme un étage.** L'étanchéité, la forme de pente et une cuve à eau changent les charges. L'exemple les suppose identiques pour rester lisible.
- **Mélanger les règlements.** Le BAEL et l'Eurocode ne définissent ni les mêmes charges ni les mêmes résistances de calcul. Restez dans un seul du début à la fin.

## Et ensuite

Ces deux efforts passent à [la semelle isolée](/guides/structures/semelle-isolee). Pour les planchers, voyez [le ferraillage d'une poutre](/guides/structures/ferraillage-poutre-eurocode-2).
