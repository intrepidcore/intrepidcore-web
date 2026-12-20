-- Correctif de 20261220000001 : la contrainte des quatre derniers caractères oubliait la lettre L
-- (alphabet réel : chiffres 2 à 9 et lettres A à Z sans I ni O). Détecté par le test de format des clés.
alter table public.cles drop constraint cles_quatre_derniers_check;
alter table public.cles add constraint cles_quatre_derniers_check check (quatre_derniers ~ '^[2-9A-HJ-NP-Z]{4}$');
