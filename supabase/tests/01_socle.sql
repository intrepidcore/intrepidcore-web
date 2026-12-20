-- Tests du socle (A1). Rôle d'exécution : propriétaire de la base (postgres). Tout est annulé à la fin.
-- Se lance avec : node scripts/test-db.mjs  (variable SUPABASE_DB_URL)
begin;

create function pg_temp.erreur_attendue(requete text, etat text) returns void language plpgsql as $$
begin
  begin
    execute requete;
  exception when others then
    if sqlstate = etat then return; end if;
    raise exception 'état % attendu, reçu % (%) pour : %', etat, sqlstate, sqlerrm, requete;
  end;
  raise exception 'erreur % attendue, aucune reçue pour : %', etat, requete;
end $$;

create function pg_temp.comme(uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
  perform set_config('request.jwt.claim.sub', uid::text, true);
end $$;

-- Deux comptes : l'inscription crée le profil par le déclencheur.
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-00000000000a', 'a@example.test',
   '{"pays":"tg","nom":"Alpha","prenom":"Anne","indicatif":"+228","telephone":"+22890000001","cgu":"true"}'),
  ('00000000-0000-0000-0000-00000000000b', 'b@example.test',
   '{"pays":"TG","nom":"Beta","prenom":"Ben","indicatif":"+228","telephone":"+22890000002","cgu":"true"}');

do $$ begin
  -- CA3 : champs manquants, téléphone mal formé, conditions non cochées → refus au niveau base
  assert (select pays from public.profils where nom = 'Alpha') = 'TG', 'le pays est mis en majuscules';
  perform pg_temp.erreur_attendue($q$insert into auth.users (id, email, raw_user_meta_data)
    values (gen_random_uuid(), 'x1@example.test', '{"pays":"TG","nom":"X","prenom":"Y","indicatif":"+228","telephone":"123","cgu":"true"}')$q$, '23514');
  perform pg_temp.erreur_attendue($q$insert into auth.users (id, email, raw_user_meta_data)
    values (gen_random_uuid(), 'x2@example.test', '{"pays":"TG","nom":"X","prenom":"Y","indicatif":"+228","telephone":"+22890000009"}')$q$, 'P0001');
  perform pg_temp.erreur_attendue($q$insert into auth.users (id, email, raw_user_meta_data)
    values (gen_random_uuid(), 'x3@example.test', '{"pays":"TG","nom":"","prenom":"Y","indicatif":"+228","telephone":"+22890000009","cgu":"true"}')$q$, '23514');
  perform pg_temp.erreur_attendue($q$insert into auth.users (id, email, raw_user_meta_data)
    values (gen_random_uuid(), 'x4@example.test', '{"pays":"TG","nom":"X","prenom":"Y","indicatif":"+33","telephone":"+22890000009","cgu":"true"}')$q$, '23514');
end $$;

-- Données de test, écrites par le propriétaire (le rôle du serveur fait de même).
insert into public.commandes (id, compte_id, offre, periode, nb_postes, montant_attendu) values
  ('10000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000a', 'pro', 'annuel', 1, 180000),
  ('10000000-0000-0000-0000-00000000000b', '00000000-0000-0000-0000-00000000000b', 'max', 'mensuel', 3, 90000);
insert into public.paiements (commande_id, id_transaction, montant, devise, confirme)
  values ('10000000-0000-0000-0000-00000000000a', 'tx-1', 180000, 'XOF', true);
insert into public.cles (id, compte_id, commande_id, offre, periode, empreinte, quatre_derniers, expire_le) values
  ('20000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000a', '10000000-0000-0000-0000-00000000000a', 'pro', 'annuel', repeat('a', 64), 'W4RD', now() + interval '30 days'),
  ('20000000-0000-0000-0000-00000000000b', '00000000-0000-0000-0000-00000000000b', '10000000-0000-0000-0000-00000000000b', 'max', 'mensuel', repeat('b', 64), 'K2M3', now() + interval '30 days');
insert into public.postes (cle_id, empreinte_machine) values
  ('20000000-0000-0000-0000-00000000000a', repeat('c', 64)),
  ('20000000-0000-0000-0000-00000000000b', repeat('d', 64));
insert into public.demandes_transfert (cle_id, empreinte_machine) values ('20000000-0000-0000-0000-00000000000a', repeat('e', 64));
insert into public.journal (compte_id, acteur, action) values ('00000000-0000-0000-0000-00000000000a', 'systeme', 'test');
insert into public.essais (portee, identifiant, fenetre, faux) values ('ip', 'h', date_trunc('hour', now()), 1);
insert into public.licences (poste_id, numero_copie, valide_jusqu_au, fin_grace)
  select id, 1, now() + interval '60 days', now() + interval '90 days' from public.postes where cle_id = '20000000-0000-0000-0000-00000000000a';

-- Contraintes de métier
do $$ begin
  perform pg_temp.erreur_attendue($q$insert into public.commandes (compte_id, offre, periode, nb_postes, montant_attendu)
    values ('00000000-0000-0000-0000-00000000000a', 'max', 'annuel', 2, 600000)$q$, '23514'); -- Max : trois postes au moins
  perform pg_temp.erreur_attendue($q$insert into public.commandes (compte_id, offre, periode, nb_postes, montant_attendu)
    values ('00000000-0000-0000-0000-00000000000a', 'pro', 'annuel', 2, 360000)$q$, '23514'); -- Pro : un seul poste
  perform pg_temp.erreur_attendue($q$insert into public.commandes (compte_id, offre, periode, nb_postes, montant_attendu)
    values ('00000000-0000-0000-0000-00000000000a', 'starter', 'annuel', 1, 100)$q$, '23514'); -- Starter ne se paie pas
  perform pg_temp.erreur_attendue($q$insert into public.paiements (commande_id, id_transaction, montant, devise, confirme)
    values ('10000000-0000-0000-0000-00000000000a', 'tx-1', 180000, 'XOF', true)$q$, '23505'); -- un seul enregistrement par transaction
  perform pg_temp.erreur_attendue($q$insert into public.postes (cle_id, empreinte_machine)
    values ('20000000-0000-0000-0000-00000000000a', repeat('f', 64))$q$, '23505'); -- un seul poste actif par clé (CA13)
  perform pg_temp.erreur_attendue($q$insert into public.cles (compte_id, offre, periode, empreinte, quatre_derniers)
    values ('00000000-0000-0000-0000-00000000000a', 'starter', 'annuel', repeat('a', 64), 'W4RD')$q$, '23505'); -- empreinte unique
  perform pg_temp.erreur_attendue($q$insert into public.cles (compte_id, offre, periode, empreinte, quatre_derniers)
    values ('00000000-0000-0000-0000-00000000000a', 'starter', 'annuel', repeat('1', 64), 'W0RD')$q$, '23514'); -- alphabet : ni 0 ni O (CA9)
  perform pg_temp.erreur_attendue($q$insert into public.cles (compte_id, offre, periode, empreinte, quatre_derniers)
    values ('00000000-0000-0000-0000-00000000000a', 'starter', 'annuel', 'CLEENCLAIR', 'W4RD')$q$, '23514'); -- pas de clé en clair
end $$;

-- Journal en ajout seul, même pour le propriétaire
do $$ begin
  perform pg_temp.erreur_attendue('update public.journal set action = ''x''', '42501');
  perform pg_temp.erreur_attendue('delete from public.journal', '42501');
  perform pg_temp.erreur_attendue('truncate public.journal', '42501');
end $$;

-- RLS activée partout
do $$ declare t text; begin
  for t in select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
           where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity loop
    raise exception 'RLS désactivée sur public.%', t;
  end loop;
end $$;

-- Anonyme : rien du tout
set local role anon;
do $$ declare t text; begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    perform pg_temp.erreur_attendue('select 1 from public.' || quote_ident(t), '42501');
  end loop;
end $$;
reset role;

-- Client A : lit ses lignes, pas celles de B
select pg_temp.comme('00000000-0000-0000-0000-00000000000a');
set local role authenticated;
do $$ begin
  assert (select count(*) from public.profils) = 1, 'A ne voit que son profil';
  assert (select count(*) from public.commandes) = 1, 'A ne voit que sa commande';
  assert (select count(*) from public.commandes where compte_id <> auth.uid()) = 0;
  assert (select count(*) from public.paiements) = 1, 'A voit le paiement de sa commande';
  assert (select count(*) from public.cles) = 1, 'A ne voit que sa clé';
  assert (select quatre_derniers from public.cles) = 'W4RD', 'clé masquée : quatre derniers caractères';
  assert (select count(*) from public.postes) = 1, 'A ne voit que son poste';
  assert (select count(*) from public.demandes_transfert) = 1;
  -- jamais l'empreinte de la clé
  perform pg_temp.erreur_attendue('select empreinte from public.cles', '42501');
  perform pg_temp.erreur_attendue('select * from public.cles', '42501');
  -- tables fermées au navigateur
  perform pg_temp.erreur_attendue('select 1 from public.licences', '42501');
  perform pg_temp.erreur_attendue('select 1 from public.journal', '42501');
  perform pg_temp.erreur_attendue('select 1 from public.essais', '42501');
  perform pg_temp.erreur_attendue('select 1 from public.parametres', '42501');
  -- aucune écriture directe, y compris sur sa propre ligne
  perform pg_temp.erreur_attendue('update public.profils set nom = ''Pirate''', '42501');
  perform pg_temp.erreur_attendue('update public.commandes set statut = ''payee'', montant_attendu = 0', '42501');
  perform pg_temp.erreur_attendue('insert into public.commandes (compte_id, offre, periode, montant_attendu) values (auth.uid(), ''pro'', ''annuel'', 1)', '42501');
  perform pg_temp.erreur_attendue('insert into public.paiements (commande_id, id_transaction, montant, devise, confirme) values (gen_random_uuid(), ''faux'', 1, ''XOF'', true)', '42501');
  perform pg_temp.erreur_attendue('update public.cles set statut = ''active''', '42501');
  perform pg_temp.erreur_attendue('delete from public.postes', '42501');
  perform pg_temp.erreur_attendue('insert into public.journal (acteur, action) values (''client'', ''x'')', '42501');
end $$;
reset role;

-- Client B : ne voit rien de A
select pg_temp.comme('00000000-0000-0000-0000-00000000000b');
set local role authenticated;
do $$ begin
  assert (select count(*) from public.commandes where reference is not null and compte_id = '00000000-0000-0000-0000-00000000000a') = 0;
  assert (select count(*) from public.paiements) = 0, 'B ne voit pas le paiement de A';
  assert (select count(*) from public.postes where cle_id = '20000000-0000-0000-0000-00000000000a') = 0;
  assert (select count(*) from public.demandes_transfert) = 0, 'B ne voit pas la demande de transfert de A';
end $$;
reset role;

-- Le rôle du serveur écrit, mais ne réécrit pas l'histoire
set local role service_role;
do $$ begin
  update public.commandes set statut = 'payee', payee_le = now() where id = '10000000-0000-0000-0000-00000000000a';
  insert into public.journal (compte_id, acteur, action) values (null, 'systeme', 'test.service');
  perform pg_temp.erreur_attendue('update public.journal set action = ''x''', '42501');
end $$;
reset role;

select 'A1 : tous les tests du socle sont passés' as resultat;
rollback;
