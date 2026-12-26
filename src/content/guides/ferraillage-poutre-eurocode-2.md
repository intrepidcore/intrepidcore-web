---
titre: Calculer le ferraillage d'une poutre à l'Eurocode 2
titre_moteur: Ferraillage d'une poutre à l'Eurocode 2 : exemple complet
resume: Du moment ultime au choix des barres en flexion simple, avec le moment réduit, le bras de levier et la section minimale.
metier: structures
ordre: 2
maj: 2026-12-26
calculateur: poutre
sources:
  - EN 1992-1-1, Eurocode 2, calcul des structures en béton, règles générales et règles pour les bâtiments
---
Ce guide traite une poutre rectangulaire sur deux appuis simples, avec une charge répartie et des aciers tendus seulement. C'est le cas de base, celui qu'il faut savoir refaire à la main pour juger une note de calcul.

## Les données

- Portée de {{e.l}} m.
- Charge permanente de {{e.g}} kN/m, poids de la poutre compris, et charge d'exploitation de {{e.q}} kN/m.
- Section de {{e.b}} cm de large, 50 cm de haut, avec une hauteur utile $d$ de {{e.d}} cm. La hauteur utile va de la fibre comprimée au centre des aciers tendus.
- Béton de résistance $f_{ck}$ = {{e.fck}} MPa, acier de limite $f_{yk}$ = {{e.fyk}} MPa.

## 1. Le moment ultime

```math
p_u = 1,35 \, g + 1,5 \, q
M_u = \frac{p_u \, l^2}{8}
```

La charge ultime est de {{pu}} kN/m et le moment à mi-portée de **{{m}} kN·m**.

## 2. Les résistances de calcul

```math
f_{cd} = \frac{f_{ck}}{1,5} \qquad f_{yd} = \frac{f_{yk}}{1,15}
```

Soit {{fcd}} MPa pour le béton et {{fyd}} MPa pour l'acier. Le coefficient $\alpha_{cc}$, qui multiplie la résistance du béton, est pris égal à 1. C'est la valeur recommandée ; certaines annexes nationales en fixent une autre.

## 3. Le moment réduit

```math
\mu = \frac{M_u}{b \, d^2 \, f_{cd}}
```

Le moment réduit vaut **{{mu}}**. On le compare à la limite {{mulim}}, au-delà de laquelle l'acier n'atteint plus sa pleine résistance avant l'écrasement du béton. On est en dessous : des aciers tendus suffisent.

## 4. L'axe neutre et le bras de levier

Avec le diagramme rectangulaire simplifié, valable jusqu'à $f_{ck}$ = 50 MPa :

```math
\alpha = 1,25 \left( 1 - \sqrt{1 - 2 \mu} \right)
z = d \, (1 - 0,4 \, \alpha)
```

On trouve $\alpha$ = {{xi}} et un bras de levier $z$ de **{{z}} cm**.

## 5. La section d'acier

```math
A_s = \frac{M_u}{z \, f_{yd}}
```

Il faut **{{as}} cm²** en partie basse. Un choix possible : **{{barres}}**.

## 6. La section minimale

Une poutre trop peu armée casse d'un coup, sans prévenir. L'Eurocode impose donc un minimum :

```math
A_{min} \geq 0,26 \, \frac{f_{ctm}}{f_{yk}} \, b \, d
A_{min} \geq 0,0013 \, b \, d
```

La plus grande des deux valeurs est de {{asmin}} cm² ici. La section calculée le dépasse largement.

## Ce qu'il reste à vérifier

Le calcul en flexion n'est que la première ligne de la note. Il faut encore :

- **l'effort tranchant**, qui fixe les cadres et leur espacement près des appuis ;
- **l'ancrage** des barres au-delà de l'appui ;
- **la flèche et l'ouverture des fissures**, à l'état limite de service, souvent décisives dès que la portée grandit ;
- **l'enrobage**, qui dépend de l'exposition : en bord de mer, il augmente et réduit $d$.

## Vérifier sans refaire tout le calcul

Pour une poutre courante, le bras de levier est proche de 0,9 fois la hauteur utile. Avec un acier de 500 MPa :

```math
A_s \approx \frac{M_u}{0,9 \, d \times 435}
```

Le moment en MN·m et $d$ en mètres donnent $A_s$ en m². Si une note s'écarte de plus de 10 à 15 % de cette estimation, cherchez pourquoi avant de signer.

## Les erreurs fréquentes

- **Confondre $h$ et $d$.** Prendre 50 cm au lieu de {{e.d}} fait perdre plus de 10 % d'acier.
- **Mélanger les unités.** Un moment en kN·m avec des contraintes en MPa se trompe d'un facteur mille.
- **Choisir des barres qui ne passent pas.** Sur {{e.b}} cm de large, il faut laisser passer le béton et l'aiguille vibrante entre les barres.
