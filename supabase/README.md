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

## Clés, licences et Edge Functions (jalon A3)
- `migrations/…0002` : `emettre_cle`, `activer_cle`, compteur d'essais faux. Toute la logique sensible est en SQL, atomique,
  appelable par `service_role` seulement. Les fonctions Edge calculent l'empreinte HMAC et signent la licence.
- `functions/_shared/` : clés (alphabet, tirage cryptographique, HMAC), licence Ed25519 `lcpi.licence.v2` et certificat
  `lcpi.certificat.v1`, mail de la clé, cœur de `activer`. Tests : `npm test` ; essais sur le vrai projet de test : `npm run test:int`
  (transaction annulée, rien ne reste).
- `functions/tarifs.gen.json` : reflet de `src/lib/tarifs.ts` (les fonctions Deno ne peuvent pas l'importer). Régénérer avec
  `node scripts/generer-tarifs-serveur.mjs` ; un test échoue s'il n'est plus à jour.
- Clés de TEST : `node --experimental-strip-types scripts/generer-cles-test.mjs` écrit `supabase/.env` (ignoré par Git) et
  `supabase/test-root.public.json` (clé publique de la racine de test). Jamais les vraies clés.
- Secrets à poser dans les Edge Functions du projet de TEST : `CLE_HMAC_SECRET`, `EMISSION_KEY_ID`, `EMISSION_PRIVATE_KEY`,
  `EMISSION_CERTIFICAT`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `SITE_ORIGIN`
  (`supabase secrets set --env-file supabase/.env`), puis `supabase functions deploy activer demander-cle-starter`.
  Non fait ici : ni CLI ni jeton d'accès disponibles.
