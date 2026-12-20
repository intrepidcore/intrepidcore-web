# supabase/ — socle du parcours d'activation de LCPI

Cahier : IC-LCPI-CDC-ACTIVATION v0.2. Jamais de production ici : développement en local ou projet de
test hébergé en Europe.

- `migrations/` : schéma, règles d'accès aux lignes, privilèges. Se rejoue dans l'ordre.
- `tests/` : tests SQL, chacun dans une transaction annulée. ``npm run test:db` (lit SUPABASE_DB_URL dans .env.local) ; `npm run migrate:db` applique les migrations au projet de test`.
- `templates/` : mails de Supabase Auth en français (confirmation, mot de passe oublié, changement d'adresse).
- `functions/` : Edge Functions (jalons A3 à A6).
- `config.toml` : réglages locaux. Pour le projet hébergé, reporter à la main dans le tableau de bord :
  confirmation du mail obligatoire, mot de passe de 10 caractères au moins, une relance de lien par minute,
  adresses de redirection du site, modèles de mails de `templates/`, SMTP (aucun fournisseur imposé).

## Secrets
Aucun dans ce dépôt. `supabase/.env` (ignoré par Git, motif `.env*`) et les secrets des Edge Functions portent :
clé d'émission Ed25519, secret des empreintes, secret SasPay, clé du service de mails, `service_role`.
Côté navigateur, seules l'URL du projet et la clé publique `anon` sont permises.

## Réglages modifiables
Table `parametres` : une clé par poste pour Max, trois transferts par douze mois, 30 jours d'expiration d'une
clé non activée, 15 minutes de demande de transfert, cinq essais faux par heure puis quinze minutes d'attente.

## Limite connue
Le refus des mots de passe divulgués (tableau 3 du cahier) n'est pas un réglage du socle : la protection
« leaked password » de Supabase est une option payante de l'hébergé. Elle est traitée au jalon A2.
