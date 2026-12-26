# Publier un contenu

Chaque dossier contient un fichier `_modele.md` ou un fichier de données. Un nom qui commence par un tiret bas n'est jamais publié. Le nom du fichier devient l'adresse de la page.

- **Page d'aide** : `documentation/`. La rubrique se choisit parmi celles de `src/lib/documentation.ts`, qui liste aussi les sujets encore à écrire.
- **Guide de calcul** : `guides/`, une page par calcul, et `metiers/`, une page par métier. L'exemple chiffré vient de `src/lib/calculateurs.ts` : dans le texte, `{{nom}}` appelle un résultat et `{{e.nom}}` une donnée. Les formules s'écrivent en LaTeX, entre `$` ou dans un bloc `math`.
- **Tutoriel** : copier `tutoriels/_modele.md`. Les vidéos, sous-titres et fichiers d'exercice vont dans `public/academy/`.
- **Nouveauté** : copier `nouveautes/_modele.md`, nommer le fichier `AAAA-MM-JJ-sujet.md`.
- **Étude de cas, poste, événement** : copier le modèle du dossier. La page, l'entrée de menu et la ligne du plan du site apparaissent avec le premier contenu.
- **Équipe** : `equipe.ts`. Aucun nom, portrait ou profil sans l'accord de la personne : ce dépôt est public.
- **Partenaires** : `partenaires.ts`. Aucune organisation sans relation réelle et accord écrit.

Un contenu marqué `brouillon: oui` reste hors ligne. Pour le relire sur son poste : `APERCU_BROUILLONS=1 npm run dev`.

Un champ obligatoire absent, une date fausse ou une valeur inconnue arrêtent la compilation, avec le nom du fichier en cause.

# Suivre les propositions de partenariat

`npm run propositions` liste les propositions reçues. Les autres actions sont décrites en tête de `scripts/propositions.mjs`.

Variables du serveur : `PROPOSITIONS_D1_COMPTE`, `PROPOSITIONS_D1_BASE` et `PROPOSITIONS_D1_JETON` (base Cloudflare D1 privée). Pour les courriels, facultatifs : `SMTP_HOTE`, `SMTP_PORT`, `SMTP_UTILISATEUR`, `SMTP_MOT_DE_PASSE`, `PARTENARIATS_DESTINATAIRE`, et `SMTP_EXPEDITEUR` si l’adresse d’expédition diffère de l’identifiant.
