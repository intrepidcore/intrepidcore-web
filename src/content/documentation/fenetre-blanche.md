---
titre: La fenêtre de LCPI reste blanche
resume: Un composant de Windows manque. Il s'installe en quelques minutes.
rubrique: depannage
produit: lcpi
ordre: 1
maj: 2026-12-19
version: Version de la bêta
mots: écran blanc, webview2, démarrage, vide
---
## La cause

LCPI affiche son interface avec Microsoft Edge WebView2. Ce composant est présent sur Windows 11 et sur un Windows 10 à jour. S'il manque, la fenêtre s'ouvre mais reste blanche.

## La solution

1. Fermez LCPI.
2. Installez **Microsoft Edge WebView2 Runtime** depuis le site de Microsoft.
3. Relancez LCPI.

Si la fenêtre reste blanche, [signalez-le](/documentation/signaler-une-anomalie) en indiquant votre version de Windows.
