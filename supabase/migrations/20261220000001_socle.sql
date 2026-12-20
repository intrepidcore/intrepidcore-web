-- IC-LCPI-CDC-ACTIVATION v0.2, tableau 8 : socle de données du parcours d'activation.
-- Principe : le client lit ses lignes ; toute écriture sensible passe par une fonction du serveur
-- (rôle service_role, côté Edge Function). Aucune écriture directe n'est accordée au navigateur.

-- ---------------------------------------------------------------- types
create type public.offre as enum ('starter', 'etudiant', 'pro', 'max');
create type public.periode as enum ('annuel', 'mensuel');
create type public.statut_commande as enum ('en_attente', 'payee', 'echouee');
create type public.statut_cle as enum ('envoyee', 'active', 'remplacee', 'expiree', 'revoquee');
create type public.statut_transfert as enum ('en_attente', 'confirmee', 'expiree', 'annulee');

-- ---------------------------------------------------------------- réglages modifiables
-- Les choix que le cahier laisse ouverts vivent ici, pas dans le code (points ouverts 5 et 8).
create table public.parametres (
  cle text primary key,
  valeur jsonb not null,
  description text not null
);
insert into public.parametres (cle, valeur, description) values
  ('max_cles_par', '"poste"', 'Offre Max : une clé par poste acheté (point ouvert 5). Autre valeur possible : "commande".'),
  ('transferts_max', '3', 'Nombre de transferts de poste par clé et par fenêtre (point ouvert 8).'),
  ('transferts_fenetre_mois', '12', 'Longueur de la fenêtre de comptage des transferts, en mois.'),
  ('cle_expiration_jours', '30', 'Une clé jamais activée expire après ce nombre de jours (section 4).'),
  ('demande_transfert_minutes', '15', 'Durée de validité d''un numéro de demande de transfert (section 6).'),
  ('essais_max_par_heure', '5', 'Essais faux de clé tolérés par heure, par poste et par adresse IP (section 4).'),
  ('essais_attente_minutes', '15', 'Attente après dépassement des essais (section 4).'),
  ('licence_validite_jours', '60', 'Durée de la copie signée (ADR-020 A1-5).'),
  ('licence_grace_jours', '30', 'Période de grâce de la copie signée (ADR-020 A1-5).');

-- ---------------------------------------------------------------- profils
create table public.profils (
  id uuid primary key references auth.users (id) on delete cascade,
  pays text not null check (pays ~ '^[A-Z]{2}$'),
  nom text not null check (char_length(nom) between 1 and 80),
  prenom text not null check (char_length(prenom) between 1 and 80),
  indicatif text not null check (indicatif ~ '^\+[1-9][0-9]{0,3}$'),
  telephone text not null check (telephone ~ '^\+[1-9][0-9]{6,14}$' and starts_with(telephone, indicatif)),
  cgu_acceptees_le timestamptz not null,
  cree_le timestamptz not null default now()
);

-- ---------------------------------------------------------------- commandes, paiements
create table public.commandes (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique
    default ('IC-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12))),
  compte_id uuid not null references auth.users (id) on delete restrict,
  offre public.offre not null,
  periode public.periode not null,
  nb_postes integer not null default 1,
  montant_attendu bigint not null check (montant_attendu >= 0),
  devise text not null default 'XOF' check (devise = 'XOF'),
  statut public.statut_commande not null default 'en_attente',
  cree_le timestamptz not null default now(),
  payee_le timestamptz,
  -- Max : trois postes au moins ; toutes les autres offres : un seul.
  constraint commandes_postes check (
    (offre = 'max' and nb_postes >= 3) or (offre <> 'max' and nb_postes = 1)),
  -- Starter ne se paie pas ; une offre payante a un montant.
  constraint commandes_montant check ((offre = 'starter') = (montant_attendu = 0))
);
create index on public.commandes (compte_id);

create table public.paiements (
  id uuid primary key default gen_random_uuid(),
  commande_id uuid not null references public.commandes (id) on delete restrict,
  id_transaction text not null unique, -- identifiant du prestataire : un paiement n'est enregistré qu'une fois
  montant bigint not null check (montant > 0),
  devise text not null check (devise = 'XOF'),
  confirme boolean not null,
  recu_le timestamptz not null default now()
);
create index on public.paiements (commande_id);

-- ---------------------------------------------------------------- clés, postes, licences
create table public.cles (
  id uuid primary key default gen_random_uuid(),
  compte_id uuid not null references auth.users (id) on delete restrict,
  commande_id uuid references public.commandes (id) on delete restrict, -- null pour Starter
  offre public.offre not null,
  periode public.periode not null,
  fin_periode timestamptz, -- null pour Starter : sans durée
  empreinte text not null unique check (empreinte ~ '^[0-9a-f]{64}$'), -- HMAC-SHA256(secret serveur, clé)
  quatre_derniers text not null check (quatre_derniers ~ '^[2-9A-HJKMNP-Z]{4}$'),
  statut public.statut_cle not null default 'envoyee',
  envoyee_le timestamptz not null default now(),
  expire_le timestamptz, -- expiration si jamais activée ; vidée à la première activation
  activee_le timestamptz,
  cree_le timestamptz not null default now()
);
create index on public.cles (compte_id);
-- Une seule clé « vivante » à la fois par commande et par rang n'est pas imposée ici : la règle
-- « nouvelle clé remplace l'ancienne » est appliquée par la fonction nouvelle-cle.

create table public.postes (
  id uuid primary key default gen_random_uuid(),
  cle_id uuid not null references public.cles (id) on delete restrict,
  empreinte_machine text not null check (empreinte_machine ~ '^[0-9a-f]{64}$'), -- hache du code machine
  actif boolean not null default true,
  active_le timestamptz not null default now(),
  desactive_le timestamptz,
  derniere_version text,
  derniere_vue timestamptz,
  constraint postes_coherence check (actif = (desactive_le is null))
);
-- Une clé n'a qu'un poste actif à la fois (section 6).
create unique index postes_un_actif_par_cle on public.postes (cle_id) where actif;
create index on public.postes (cle_id);

create table public.licences (
  id uuid primary key default gen_random_uuid(),
  poste_id uuid not null references public.postes (id) on delete restrict,
  numero_copie integer not null check (numero_copie >= 1), -- ADR-020 A1-5 : deux demandes au même numéro révèlent un clone
  emise_le timestamptz not null default now(),
  valide_jusqu_au timestamptz not null,
  fin_grace timestamptz not null,
  unique (poste_id, numero_copie),
  check (fin_grace >= valide_jusqu_au)
);

create table public.demandes_transfert (
  id uuid primary key default gen_random_uuid(), -- le numéro de demande : aléatoire, non devinable
  cle_id uuid not null references public.cles (id) on delete restrict,
  empreinte_machine text not null check (empreinte_machine ~ '^[0-9a-f]{64}$'),
  version text,
  expire_le timestamptz not null default (now() + interval '15 minutes'),
  statut public.statut_transfert not null default 'en_attente',
  cree_le timestamptz not null default now(),
  confirmee_le timestamptz
);
create index on public.demandes_transfert (cle_id);

-- ---------------------------------------------------------------- journal et essais
create table public.journal (
  id bigint generated always as identity primary key,
  compte_id uuid, -- sans clé étrangère : le journal survit à la suppression d'un compte
  acteur text not null, -- 'client', 'systeme', 'prestataire' ou 'admin:<id>'
  action text not null,
  details jsonb not null default '{}'::jsonb,
  cree_le timestamptz not null default now()
);
create index on public.journal (compte_id, cree_le desc);

create function public.journal_immuable() returns trigger
language plpgsql set search_path = '' as $$
begin
  raise exception 'Le journal est en ajout seul.' using errcode = 'insufficient_privilege';
end $$;
create trigger journal_immuable before update or delete on public.journal
  for each row execute function public.journal_immuable();
create trigger journal_sans_truncate before truncate on public.journal
  for each statement execute function public.journal_immuable();

create table public.essais (
  portee text not null check (portee in ('poste', 'ip')),
  identifiant text not null, -- empreinte du code machine ou de l'adresse IP, jamais la valeur brute
  fenetre timestamptz not null, -- début de l'heure
  faux integer not null default 0,
  bloque_jusqu_au timestamptz,
  primary key (portee, identifiant, fenetre)
);

-- ---------------------------------------------------------------- création du profil à l'inscription
create function public.creer_profil() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
begin
  if coalesce(m ->> 'cgu', '') <> 'true' then
    raise exception 'cgu_non_acceptees';
  end if;
  insert into public.profils (id, pays, nom, prenom, indicatif, telephone, cgu_acceptees_le)
  values (new.id, upper(btrim(m ->> 'pays')), btrim(m ->> 'nom'), btrim(m ->> 'prenom'),
          btrim(m ->> 'indicatif'), btrim(m ->> 'telephone'), now());
  insert into public.journal (compte_id, acteur, action) values (new.id, 'client', 'compte.cree');
  return new;
end $$;
create trigger a_l_inscription after insert on auth.users
  for each row execute function public.creer_profil();

-- ---------------------------------------------------------------- règles d'accès aux lignes
alter table public.parametres enable row level security;
alter table public.profils enable row level security;
alter table public.commandes enable row level security;
alter table public.paiements enable row level security;
alter table public.cles enable row level security;
alter table public.postes enable row level security;
alter table public.licences enable row level security;
alter table public.demandes_transfert enable row level security;
alter table public.journal enable row level security;
alter table public.essais enable row level security;

-- Le client lit seulement ses lignes. Aucune politique d'écriture : rien n'est écrit depuis le navigateur.
create policy profils_lecture on public.profils for select to authenticated
  using (id = (select auth.uid()));
create policy commandes_lecture on public.commandes for select to authenticated
  using (compte_id = (select auth.uid()));
create policy paiements_lecture on public.paiements for select to authenticated
  using (exists (select 1 from public.commandes c
                 where c.id = commande_id and c.compte_id = (select auth.uid())));
create policy cles_lecture on public.cles for select to authenticated
  using (compte_id = (select auth.uid()));
create policy postes_lecture on public.postes for select to authenticated
  using (exists (select 1 from public.cles k
                 where k.id = cle_id and k.compte_id = (select auth.uid())));
create policy transferts_lecture on public.demandes_transfert for select to authenticated
  using (exists (select 1 from public.cles k
                 where k.id = cle_id and k.compte_id = (select auth.uid())));
-- parametres, licences, journal, essais : RLS active sans politique = fermées au navigateur.

-- ---------------------------------------------------------------- privilèges
revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;
revoke execute on function public.creer_profil() from public, anon, authenticated;
revoke execute on function public.journal_immuable() from public, anon, authenticated;

grant select on public.profils, public.commandes, public.paiements, public.postes,
  public.demandes_transfert to authenticated;
-- Clés « masquées » : le navigateur ne lit ni l'empreinte ni rien qui permette de la retrouver.
grant select (id, compte_id, commande_id, offre, periode, fin_periode, quatre_derniers, statut,
              envoyee_le, expire_le, activee_le, cree_le) on public.cles to authenticated;
grant select on all tables in schema public to service_role;
grant insert, update, delete on all tables in schema public to service_role;
revoke update, delete, truncate on public.journal from service_role;
