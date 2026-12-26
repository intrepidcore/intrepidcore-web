---
titre: Dimensionner un réseau d'eau potable, étape par étape
titre_moteur: Dimensionner un réseau d'eau potable : étapes et calculs
resume: L'ordre des calculs, de la population au contrôle des pressions, avec un guide et un calculateur pour chaque étape.
maj: 2026-12-26
---
Un projet d'eau potable se calcule dans un ordre précis : chaque étape fournit la donnée de la suivante. Voici cet ordre, et ce qu'il faut avoir vérifié avant de passer à la suite.

## 1. Fixer les besoins

Tout part de la population à l'horizon du projet, de la dotation et du rendement attendu. On en tire deux nombres à ne pas confondre : le volume du jour de pointe et le débit de l'heure de pointe.

[Calculer les besoins en eau et le débit de pointe](/guides/eau-potable/besoins-en-eau-debit-de-pointe)

## 2. Tracer le réseau

Le tracé suit les voies et relie les zones à servir. Un réseau ramifié coûte moins cher à poser. Un réseau maillé continue de servir quand une conduite casse, et l'eau y stagne moins. On maille le centre, on ramifie les extrémités.

Relevez l'altitude de chaque nœud. Une erreur de 5 m sur une cote fait une erreur de 5 m sur la pression, soit parfois la moitié de ce qui est disponible.

## 3. Choisir les diamètres

On répartit le débit de pointe entre les nœuds, on choisit un premier diamètre par la vitesse, puis on calcule les pertes de charge.

[Calculer la perte de charge et choisir le diamètre](/guides/eau-potable/perte-de-charge-conduite)

## 4. Équilibrer les mailles

Dans un réseau maillé, l'eau se partage entre plusieurs chemins. Il faut résoudre l'ensemble pour connaître le débit de chaque conduite.

[Équilibrer un réseau par la méthode de Hardy Cross](/guides/eau-potable/methode-hardy-cross)

## 5. Placer et dimensionner le réservoir

Sa cote donne la pression, son volume donne la sécurité. Les deux se calculent séparément.

[Calculer le volume d'un réservoir](/guides/eau-potable/volume-reservoir-eau-potable)

## 6. Choisir la pompe

Le débit vient du volume du jour de pointe et de la durée de pompage. La hauteur vient des niveaux et des pertes de charge.

[Calculer la hauteur manométrique totale](/guides/eau-potable/hauteur-manometrique-totale-pompe)

## 7. Contrôler dans les situations défavorables

Un réseau se vérifie dans plusieurs situations, pas une seule :

- **à l'heure de pointe**, la pression reste suffisante au point le plus haut et au plus loin ;
- **la nuit**, elle ne dépasse pas ce que les conduites et les robinets supportent ;
- **en incendie**, le débit demandé au poteau reste disponible ;
- **en panne**, une conduite importante est fermée et le reste continue de servir.

Là où l'eau est distribuée quelques heures par jour, ces contrôles ne suffisent pas. Le remplissage simultané des réserves change les débits et use les conduites : nous l'expliquons dans [cet article sur l'alimentation intermittente](/publications/quand-lelectricite-se-coupe-votre).

## Ce que LCPI AEP prend en charge

LCPI AEP réunit la saisie du réseau, la simulation et la recherche des diamètres. Il lit et écrit les fichiers EPANET, donc un modèle existant n'est pas à refaire. Son optimiseur compare les réseaux selon leur coût et leur déficit de pression.

Ces fonctions sont implémentées et testées. Elles ne sont pas encore qualifiées. Sur le réseau public L-Town, l'écart moyen avec EPANET est de 0,96 mm. Sur C-Town, il est de 0,023 m en moyenne et de 0,272 m au plus, au-dessus des 0,05 m que nous visions. Ces mesures et leurs réserves figurent sur la page [Qualité et confiance](/confiance).
