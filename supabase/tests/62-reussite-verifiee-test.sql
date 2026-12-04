-- Test du script 62. Tout est créé puis ANNULÉ : le message d'erreur final contient le bilan.
do $$
declare
  P uuid := gen_random_uuid(); P2 uuid := gen_random_uuid(); E1 uuid := gen_random_uuid(); E2 uuid := gen_random_uuid();
  C uuid := gen_random_uuid(); C2 uuid := gen_random_uuid();
  id1 bigint; id2 bigint; r jsonb; rap text := ''; v text; t1 timestamptz; t2 timestamptz;
begin
  rap := 'Réussites réelles marquées : ' || (select count(*) from public.activites a where public.a_verifier(a) is not null) || E'\n';
  insert into auth.users (id, aud, role, email) select u, 'authenticated', 'authenticated', u::text || '@test.invalid' from unnest(array[P, P2, E1, E2]) u;
  insert into public.professeurs (user_id, nom) values (P, 'Prof P'), (P2, 'Prof P2');
  insert into public.classes (id, prof_id, nom, prefixe, etablissement, site) values (C, P, 'zz-test', 'zzt', 'Lycée Essai', 'paillasse'), (C2, P2, 'zz-autre', 'zza', 'Lycée Autre', 'paillasse');
  insert into public.eleves (user_id, classe_id, identifiant) values (E1, C, 'zzt-01'), (E2, C, 'zzt-02');
  insert into public.pseudos (user_id, classe_id, adj, nom, visible, classement) values (E1, C, 1, 1, true, true);
  insert into public.cles_valides (cle) values ('1:zz-a') on conflict do nothing;

  perform set_config('role', 'authenticated', true);
  -- E1 : réussite inventée (ligne créée déjà réussie)
  perform set_config('request.jwt.claims', json_build_object('sub', E1, 'role', 'authenticated')::text, true);
  insert into public.activites (cle, essais, reussi) values ('1:zz-a', 1, true) returning id into id1;
  begin update public.activites set verifie_le = now() where id = id1; rap := rap || 'FAIL l''élève peut se marquer vérifié' || E'\n';
  exception when insufficient_privilege then rap := rap || 'OK l''élève ne peut pas écrire la marque « vérifié »' || E'\n'; end;
  begin perform public.verifier_reussite(id1, true); rap := rap || 'FAIL l''élève appelle verifier_reussite' || E'\n';
  exception when others then rap := rap || 'OK l''élève ne peut pas utiliser « C''est vérifié »' || E'\n'; end;
  -- E2 : exercice déjà réussi honnêtement, puis réaffiché (ligne créée déjà réussie)
  perform set_config('request.jwt.claims', json_build_object('sub', E2, 'role', 'authenticated')::text, true);
  insert into public.activites (cle, essais, reussi) values ('1:zz-a', 1, false) returning id into id2;
  update public.activites set reussi = true where id = id2;
  insert into public.activites (cle, essais, reussi) values ('1:zz-a', 0, true) returning id into id2;
  select public.a_verifier(a) into v from public.activites a where id = id2;
  rap := rap || case when v is null then 'OK exercice déjà réussi puis réaffiché : non signalé' else 'FAIL réaffichage signalé : ' || v end || E'\n';

  -- Un autre professeur est refusé
  perform set_config('request.jwt.claims', json_build_object('sub', P2, 'role', 'authenticated')::text, true);
  begin perform public.verifier_reussite(id1, true); rap := rap || 'FAIL un autre professeur peut vérifier' || E'\n';
  exception when others then rap := rap || 'OK un autre professeur est refusé' || E'\n'; end;

  -- Le professeur de la classe vérifie
  perform set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated')::text, true);
  select public.a_verifier(a), maj into v, t1 from public.activites a where id = id1;
  rap := rap || case when v is not null then 'OK avant : signalée' else 'FAIL avant : non signalée' end || E'\n';
  r := public.classement_classe(C);
  rap := rap || case when jsonb_array_length(r->'lames'->'etoiles') = 0 then 'OK avant : hors classement de classe' else 'FAIL avant classement' end || E'\n';
  perform public.verifier_reussite(id1, true);
  select public.a_verifier(a), maj into v, t2 from public.activites a where id = id1;
  rap := rap || case when v is null then 'OK « C''est vérifié » : plus signalée' else 'FAIL toujours signalée' end || E'\n';
  rap := rap || case when t1 = t2 then 'OK la date d''activité de l''élève ne bouge pas' else 'FAIL maj modifiée' end || E'\n';
  r := public.classement_classe(C);
  rap := rap || case when jsonb_array_length(r->'lames'->'etoiles') = 1 then 'OK remise dans le classement de classe' else 'FAIL classement après vérification : ' || (r->'lames'->'etoiles')::text end || E'\n';
  perform set_config('role', 'postgres', true);
  r := public.classement_calcul();
  rap := rap || case when exists (select 1 from jsonb_array_elements(r->'lames'->'etoiles') x where x->>'etab' = 'Lycée Essai') then 'OK remise dans le classement public' else 'FAIL classement public' end || E'\n';
  perform set_config('role', 'authenticated', true);
  perform public.verifier_reussite(id1, false);
  select public.a_verifier(a) into v from public.activites a where id = id1;
  rap := rap || case when v is not null then 'OK « Annuler » : de nouveau signalée' else 'FAIL annulation' end || E'\n';

  raise exception E'BILAN (tout est annulé)\n%', rap;
end $$;
