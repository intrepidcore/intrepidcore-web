---
titre: Installer LCPI sur Windows
resume: Les prérequis, le contrôle de l'empreinte du fichier et le premier lancement.
rubrique: installation
produit: lcpi
ordre: 1
maj: 2026-12-19
version: Version de la bêta
mots: installeur, msi, windows, empreinte, sha-256, smartscreen, téléchargement
---
LCPI est distribué pendant la bêta aux testeurs retenus, depuis leur espace personnel. N'installez jamais un fichier reçu par un autre canal.

## Ce qu'il vous faut

- Windows 10 ou Windows 11, en 64 bits.
- 8 Go libres sur le disque : c'est la marge à prévoir, la décompression demande de la place temporaire.
- Les droits d'administrateur, pour l'installation seulement.
- Une connexion, pour télécharger le fichier. LCPI fonctionne ensuite hors ligne.

## Contrôler le fichier avant de l'installer

Votre espace testeur affiche l'empreinte SHA-256 du fichier d'installation. Comparez-la à celle du fichier que vous avez reçu.

1. Ouvrez PowerShell dans le dossier de téléchargement.
2. Tapez la commande ci-dessous, en remplaçant le nom par celui de votre fichier.
3. Comparez la valeur affichée à celle de votre espace. Si elles diffèrent, n'installez pas et signalez-le.

```
Get-FileHash ".\nom-du-fichier.msi" -Algorithm SHA256
```

## Passer l'avertissement de Windows

Le programme d'installation n'est pas encore signé numériquement : un certificat de signature s'obtient au nom d'une société immatriculée. Windows peut donc afficher « Windows a protégé votre ordinateur ».

Une fois l'empreinte vérifiée, choisissez **Informations complémentaires**, puis **Exécuter quand même**.

## Installer

1. Double-cliquez sur le fichier `.msi` et suivez l'assistant.
2. Laissez la copie se terminer. La barre de progression peut rester immobile plusieurs minutes : les moteurs de calcul sont volumineux.
3. Lancez LCPI. L'écran d'accueil s'affiche, et la barre d'état indique le palier du poste.

Par défaut, l'application s'installe dans `C:\Program Files\LCPI Desktop`.

Si la fenêtre reste blanche, voyez [La fenêtre de LCPI reste blanche](/documentation/fenetre-blanche).
