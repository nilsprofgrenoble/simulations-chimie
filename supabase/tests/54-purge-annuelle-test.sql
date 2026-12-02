-- Test du script 54 sur des classes FICTIVES uniquement (paramètre « seulement ») : les vraies classes ne sont jamais
-- concernées, même provisoirement. Tout est créé puis ANNULÉ : le message d'erreur final contient le bilan.
do $$
declare
  P uuid := gen_random_uuid();
  A1 uuid := gen_random_uuid(); A2 uuid := gen_random_uuid(); B1 uuid := gen_random_uuid(); C1 uuid := gen_random_uuid();
  D1 uuid := gen_random_uuid(); E1 uuid := gen_random_uuid(); F1 uuid := gen_random_uuid();
  CA uuid := gen_random_uuid(); CB uuid := gen_random_uuid(); CC uuid := gen_random_uuid(); CD uuid := gen_random_uuid();
  CE uuid := gen_random_uuid(); CF uuid := gen_random_uuid();
  DEV uuid := gen_random_uuid(); DOC_PROF uuid := gen_random_uuid();
  fictives uuid[];
  reels_avant int; reels_apres int; sessions_reelles_avant int; sessions_reelles_apres int;
  r jsonb; rap text := ''; n int;
begin
  fictives := array[CA, CB, CC, CD, CE, CF];
  select count(*) into reels_avant from public.eleves;
  select count(*) into sessions_reelles_avant from auth.sessions;

  insert into auth.users (id, aud, role, email) select u, 'authenticated', 'authenticated', u::text || '@test.invalid' from unnest(array[P, A1, A2, B1, C1, D1, E1, F1]) u;
  insert into public.professeurs (user_id, nom) values (P, 'Prof fictif');
  insert into public.classes (id, prof_id, nom, prefixe, cree_le, conservee_purge, deux_ans, jamais_purgee) values
    (CA, P, 'zz-normale',     'zza', '2026-10-01', null, false, false),   -- purgée
    (CB, P, 'zz-conservee',   'zzb', '2026-10-01', 2027, false, false),   -- gardée : conservée par le professeur
    (CC, P, 'zz-bts-1re-an',  'zzc', '2026-10-01', null, true,  false),   -- gardée : sur deux ans, première purge
    (CD, P, 'zz-bts-2e-an',   'zzd', '2025-10-01', null, true,  false),   -- purgée : sur deux ans, fin du cycle
    (CE, P, 'zz-rentree',     'zze', '2027-07-15', null, false, false),   -- gardée : créée depuis le 1er juillet
    (CF, P, 'zz-essai',       'zzf', '2026-10-01', null, false, true);    -- gardée : classe d'essai
  insert into public.eleves (user_id, classe_id, identifiant) values
    (A1, CA, 'zza-01'), (A2, CA, 'zza-02'), (B1, CB, 'zzb-01'), (C1, CC, 'zzc-01'), (D1, CD, 'zzd-01'), (E1, CE, 'zze-01'), (F1, CF, 'zzf-01');
  insert into public.activites (user_id, cle, essais, reussi) values (A1, '1:zz-test-a', 1, true), (B1, '1:zz-test-a', 1, true), (D1, '1:zz-test-a', 1, true);
  insert into auth.sessions (id, user_id) values (gen_random_uuid(), A1), (gen_random_uuid(), A2), (gen_random_uuid(), B1);
  insert into public.grapheur_espaces (proprietaire, etat) values (A1, '{}'::jsonb), (B1, '{}'::jsonb);
  insert into public.grapheur_espaces (id, proprietaire, etat) values (DOC_PROF, P, '{}'::jsonb);
  insert into public.grapheur_versions (espace, etat, auteur) values (DOC_PROF, '{}'::jsonb, A1);   -- un élève a écrit dans un document du professeur
  insert into public.cours_devoirs (id, classe_id, titre) values (DEV, CA, 'Devoir fictif');
  insert into public.cours_groupes (devoir, eleve, groupe) values (DEV, A1, gen_random_uuid());

  -- 1. Essai à blanc : compte sans rien supprimer
  r := public.purge_annuelle_moteur(2027, true, fictives);
  rap := rap || case when (r->>'comptes_eleves')::int = 3 and (r->>'classes_videes')::int = 2 and (r->>'classes_epargnees')::int = 4 and (r->>'eleves_gardes')::int = 4
                     then 'OK essai : 3 comptes (classe normale + BTS 2e année), 4 classes épargnées' else 'FAIL essai : ' || r::text end || E'\n';
  rap := rap || case when (r->>'sessions_ip')::int = 2 and (r->>'activites')::int = 2 and (r->>'documents_eleves')::int = 1 then 'OK essai : 2 sessions IP, 2 activités, 1 document comptés' else 'FAIL comptes essai : ' || r::text end || E'\n';
  select count(*) into n from public.eleves where classe_id = any (fictives);
  rap := rap || case when n = 7 then 'OK essai : rien supprimé' else 'FAIL essai a supprimé : ' || (7 - n) end || E'\n';

  -- 2. Vraie purge, limitée aux classes fictives
  r := public.purge_annuelle_moteur(2027, false, fictives);
  rap := rap || case when (r->>'comptes_restants')::int = 0 then 'OK purge : comptes supprimés' else 'FAIL comptes restants : ' || r::text end || E'\n';
  select count(*) into n from auth.users where id in (A1, A2, D1);
  rap := rap || case when n = 0 then 'OK A1, A2, D1 n''existent plus' else 'FAIL ' || n || ' comptes visés existent encore' end || E'\n';
  select count(*) into n from auth.users where id in (B1, C1, E1, F1, P);
  rap := rap || case when n = 5 then 'OK élèves des classes épargnées et professeur intacts' else 'FAIL comptes épargnés touchés : ' || n end || E'\n';
  select count(*) into n from auth.sessions where user_id in (A1, A2);
  rap := rap || case when n = 0 then 'OK sessions (adresses IP) effacées' else 'FAIL sessions restantes : ' || n end || E'\n';
  select count(*) into n from auth.sessions where user_id = B1;
  rap := rap || case when n = 1 then 'OK session de l''élève gardé intacte' else 'FAIL session gardée touchée' end || E'\n';
  select count(*) into n from public.activites where user_id in (A1, D1);
  rap := rap || case when n = 0 then 'OK activités effacées' else 'FAIL activités restantes : ' || n end || E'\n';
  select count(*) into n from public.activites where user_id = B1;
  rap := rap || case when n = 1 then 'OK activités de l''élève gardé intactes' else 'FAIL activités gardées touchées' end || E'\n';
  select count(*) into n from public.grapheur_espaces where proprietaire = A1;
  rap := rap || case when n = 0 then 'OK document de l''élève effacé' else 'FAIL document restant' end || E'\n';
  select count(*) into n from public.grapheur_espaces where id = DOC_PROF;
  rap := rap || case when n = 1 then 'OK document du professeur intact' else 'FAIL document du professeur supprimé' end || E'\n';
  select count(*) into n from public.grapheur_versions where espace = DOC_PROF and auteur is null;
  rap := rap || case when n = 1 then 'OK version écrite par l''élève gardée, auteur effacé' else 'FAIL version du document du professeur' end || E'\n';
  select count(*) into n from public.cours_groupes where eleve = A1;
  rap := rap || case when n = 0 then 'OK groupes de devoir nettoyés' else 'FAIL groupes restants' end || E'\n';
  select count(*) into n from public.classes where id in (CA, CD);
  rap := rap || case when n = 2 then 'OK classes vidées toujours présentes' else 'FAIL classe supprimée' end || E'\n';
  select count(*) into n from public.cours_devoirs where id = DEV;
  rap := rap || case when n = 1 then 'OK devoir du professeur intact' else 'FAIL devoir supprimé' end || E'\n';
  select count(*) into n from public.purges_journal where annee = 2027 and (bilan->>'limitee')::boolean and not (bilan::text ~ '[0-9a-f]{8}-[0-9a-f]{4}-');
  rap := rap || case when n = 2 then 'OK journal : 2 lignes, aucun identifiant' else 'FAIL journal : ' || n end || E'\n';

  -- 3. Les vraies données n'ont pas bougé
  select count(*) into reels_apres from public.eleves where not (classe_id = any (fictives));
  select count(*) into sessions_reelles_apres from auth.sessions where user_id not in (B1);
  rap := rap || case when reels_apres = reels_avant and sessions_reelles_apres = sessions_reelles_avant then 'OK vrais élèves et vraies sessions intacts (' || reels_avant || ' élèves)' else 'FAIL vraies données touchées' end || E'\n';

  -- 4. Garde-fous
  begin perform public.purge_annuelle(false); rap := rap || 'FAIL vraie purge acceptée hors septembre' || E'\n';
  exception when others then rap := rap || 'OK vraie purge refusée hors septembre : ' || sqlerrm || E'\n'; end;
  rap := rap || case when not has_function_privilege('authenticated', 'public.purge_annuelle(boolean)', 'execute')
                      and not has_function_privilege('anon', 'public.purge_annuelle(boolean)', 'execute')
                      and not has_function_privilege('authenticated', 'public.purge_annuelle_moteur(int, boolean, uuid[])', 'execute')
                     then 'OK ni élève, ni professeur, ni visiteur ne peut lancer la purge' else 'FAIL droits d''exécution' end || E'\n';

  raise exception E'BILAN (tout est annulé)\n%', rap;
end $$;
