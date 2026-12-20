-- A3 : émission des clés et activation. Toute la logique sensible est ici, atomique, appelable seulement
-- par le rôle du serveur (service_role). La fonction Edge calcule l'empreinte HMAC et signe la licence ;
-- elle ne décide de rien d'autre.

create function public.param_int(p text) returns integer
language sql stable set search_path = '' as $$
  select (valeur #>> '{}')::integer from public.parametres where cle = p
$$;

-- ---------------------------------------------------------------- compter un essai faux
-- Deux compteurs, par poste et par adresse IP (identifiants déjà hachés par l'appelant).
-- Le dernier essai toléré (le cinquième) est répondu « inconnue » ; il ouvre l'attente : le sixième est refusé.
create function public.compter_essai_faux(p_machine text, p_ip text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  maxe integer := public.param_int('essais_max_par_heure');
  att integer := public.param_int('essais_attente_minutes');
  h timestamptz := date_trunc('hour', now());
  s record;
  n integer;
begin
  for s in select * from (values ('poste', p_machine), ('ip', p_ip)) as t(portee, identifiant) loop
    insert into public.essais as e (portee, identifiant, fenetre, faux)
    values (s.portee, s.identifiant, h, 1)
    on conflict (portee, identifiant, fenetre) do update set faux = e.faux + 1
    returning e.faux into n;
    if n >= maxe then
      update public.essais set bloque_jusqu_au = now() + make_interval(mins => att)
       where portee = s.portee and identifiant = s.identifiant and fenetre = h;
      insert into public.journal (acteur, action, details)
      values ('systeme', 'activation.essais_bloques', jsonb_build_object('portee', s.portee));
    end if;
  end loop;
end $$;

-- ---------------------------------------------------------------- émettre une clé
-- p_remplace : clé à remplacer (« Recevoir une nouvelle clé par mail » remplace l'ancienne ; le poste déjà
-- activé reste activé et suit la nouvelle clé).
create function public.emettre_cle(
  p_compte uuid, p_commande uuid, p_offre public.offre, p_periode public.periode,
  p_fin_periode timestamptz, p_empreinte text, p_quatre text, p_remplace uuid default null
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  nouvelle uuid := gen_random_uuid();
  ancienne public.cles%rowtype;
  a_poste boolean := false;
begin
  -- Une demande de clé Starter au plus par minute et par compte (pas de bombardement de mails).
  if p_offre = 'starter' and exists (
       select 1 from public.journal where compte_id = p_compte and action in ('cle.emise', 'cle.remplacee')
          and cree_le > now() - interval '1 minute' and details ->> 'offre' = 'starter') then
    raise exception 'trop_de_demandes';
  end if;
  if p_remplace is not null then
    select * into ancienne from public.cles where id = p_remplace and compte_id = p_compte for update;
    if not found then raise exception 'cle_a_remplacer_introuvable'; end if;
    select exists (select 1 from public.postes where cle_id = p_remplace and actif) into a_poste;
  end if;

  insert into public.cles (id, compte_id, commande_id, offre, periode, fin_periode, empreinte, quatre_derniers,
                           statut, expire_le, activee_le)
  values (nouvelle, p_compte, p_commande, p_offre, p_periode, p_fin_periode, p_empreinte, p_quatre,
          case when a_poste then 'active' else 'envoyee' end::public.statut_cle,
          case when a_poste then null else now() + make_interval(days => public.param_int('cle_expiration_jours')) end,
          case when a_poste then ancienne.activee_le else null end);

  if p_remplace is not null then
    update public.postes set cle_id = nouvelle where cle_id = p_remplace and actif;
    update public.demandes_transfert set statut = 'annulee' where cle_id = p_remplace and statut = 'en_attente';
    update public.cles set statut = 'remplacee', expire_le = null where id = p_remplace;
  end if;

  insert into public.journal (compte_id, acteur, action, details)
  values (p_compte, 'systeme', case when p_remplace is null then 'cle.emise' else 'cle.remplacee' end,
          jsonb_build_object('cle', nouvelle, 'offre', p_offre, 'quatre_derniers', p_quatre));
  return nouvelle;
end $$;

-- ---------------------------------------------------------------- activer
create function public.activer_cle(p_empreinte text, p_machine text, p_version text, p_ip text, p_cert_expire timestamptz)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  k public.cles%rowtype;
  po public.postes%rowtype;
  bloque timestamptz;
  num integer;
  jours integer;
  valide timestamptz;
  d public.demandes_transfert%rowtype;
  prof record;
  courriel text;
begin
  -- 1. Attente en cours : refus, même avec une bonne clé.
  select max(bloque_jusqu_au) into bloque from public.essais
   where bloque_jusqu_au > now()
     and ((portee = 'poste' and identifiant = p_machine) or (portee = 'ip' and identifiant = p_ip));
  if bloque is not null then
    return jsonb_build_object('etat', 'trop_d_essais', 'reessayer_apres', bloque);
  end if;

  -- 2. Clé inconnue (ou remplacée : elle n'existe plus pour l'utilisateur).
  select * into k from public.cles where empreinte = p_empreinte for update;
  if not found or k.statut = 'remplacee' then
    perform public.compter_essai_faux(p_machine, p_ip);
    return jsonb_build_object('etat', 'inconnue');
  end if;

  -- 3. Clé reconnue : plus aucun essai faux n'est compté.
  if k.statut = 'revoquee' then
    return jsonb_build_object('etat', 'abonnement_termine');
  end if;
  if k.statut = 'expiree' or (k.statut = 'envoyee' and k.expire_le is not null and k.expire_le < now()) then
    update public.cles set statut = 'expiree' where id = k.id and statut = 'envoyee';
    return jsonb_build_object('etat', 'expiree');
  end if;
  if k.fin_periode is not null and k.fin_periode <= now() then
    return jsonb_build_object('etat', 'abonnement_termine');
  end if;
  if p_cert_expire <= now() then
    raise exception 'certificat_emission_expire';
  end if;

  -- 4. Un seul poste actif par clé.
  select * into po from public.postes where cle_id = k.id and actif for update;
  if found and po.empreinte_machine <> p_machine then
    update public.demandes_transfert set statut = 'expiree'
     where cle_id = k.id and statut = 'en_attente' and expire_le <= now();
    select * into d from public.demandes_transfert
     where cle_id = k.id and statut = 'en_attente' and expire_le > now() and empreinte_machine = p_machine
     order by cree_le desc limit 1;
    if not found then
      update public.demandes_transfert set statut = 'annulee' where cle_id = k.id and statut = 'en_attente';
      insert into public.demandes_transfert (cle_id, empreinte_machine, version, expire_le)
      values (k.id, p_machine, p_version, now() + make_interval(mins => public.param_int('demande_transfert_minutes')))
      returning * into d;
    end if;
    return jsonb_build_object('etat', 'autre_poste', 'demande', d.id, 'expire_le', d.expire_le);
  end if;

  if not found then
    insert into public.postes (cle_id, empreinte_machine, derniere_version, derniere_vue)
    values (k.id, p_machine, p_version, now()) returning * into po;
    insert into public.journal (compte_id, acteur, action, details)
    values (k.compte_id, 'client', 'cle.activee', jsonb_build_object('cle', k.id, 'poste', po.id));
  else
    update public.postes set derniere_version = p_version, derniere_vue = now() where id = po.id;
  end if;
  update public.cles set statut = 'active', expire_le = null, activee_le = coalesce(activee_le, now()) where id = k.id;

  -- 5. Copie signée : 60 jours (30 pour le mensuel), jamais au-delà de la période payée ni du certificat.
  select coalesce(max(numero_copie), 0) + 1 into num from public.licences where poste_id = po.id;
  jours := case when k.periode = 'mensuel' then 30 else public.param_int('licence_validite_jours') end;
  valide := least(now() + make_interval(days => jours),
                  coalesce(k.fin_periode, 'infinity'::timestamptz), p_cert_expire);
  insert into public.licences (poste_id, numero_copie, valide_jusqu_au, fin_grace)
  values (po.id, num, valide, valide + make_interval(days => public.param_int('licence_grace_jours')));

  select pr.prenom, pr.nom into prof from public.profils pr where pr.id = k.compte_id;
  select u.email into courriel from auth.users u where u.id = k.compte_id;
  return jsonb_build_object(
    'etat', 'ok', 'cle_id', k.id, 'compte_id', k.compte_id, 'poste_id', po.id,
    'offre', k.offre, 'periode', k.periode, 'numero_copie', num,
    'emise_le', now(), 'valide_jusqu_au', valide,
    'fin_grace', valide + make_interval(days => public.param_int('licence_grace_jours')),
    'prenom', prof.prenom, 'nom', prof.nom, 'courriel', courriel);
end $$;

revoke all on function public.param_int(text), public.compter_essai_faux(text, text),
  public.emettre_cle(uuid, uuid, public.offre, public.periode, timestamptz, text, text, uuid),
  public.activer_cle(text, text, text, text, timestamptz) from public, anon, authenticated;
grant execute on function public.param_int(text), public.compter_essai_faux(text, text),
  public.emettre_cle(uuid, uuid, public.offre, public.periode, timestamptz, text, text, uuid),
  public.activer_cle(text, text, text, text, timestamptz) to service_role;
