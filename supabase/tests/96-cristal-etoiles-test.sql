-- Test du script 96. Tout est créé puis ANNULÉ : le message d'erreur final contient le bilan.
do $$
declare
  P uuid := gen_random_uuid(); X uuid := gen_random_uuid(); E1 uuid := gen_random_uuid(); E2 uuid := gen_random_uuid(); E3 uuid := gen_random_uuid(); E4 uuid := gen_random_uuid();
  C uuid := gen_random_uuid(); C2 uuid := gen_random_uuid(); r jsonb; rap text := ''; u uuid; i int;
begin
  insert into auth.users (id, aud, role, email) select z, 'authenticated', 'authenticated', z::text || '@test.invalid' from unnest(array[P, X, E1, E2, E3, E4]) z;
  insert into public.professeurs (user_id, nom) values (P, 'Prof P'), (X, 'Prof X');
  insert into public.classes (id, prof_id, nom, prefixe) values (C, P, 'zz-test', 'zzt'), (C2, X, 'zz-autre', 'zza');
  insert into public.eleves (user_id, classe_id, identifiant) values (E1, C, 'zzt-01'), (E2, C, 'zzt-02'), (E3, C, 'zzt-03'), (E4, C2, 'zza-01');
  insert into public.cles_valides (cle) values ('1:zz-a'), ('1:zz-b') on conflict do nothing;
  foreach u in array array[E1, E2, E4] loop   -- d'abord un essai, ensuite la réussite : comme sur le site
    perform set_config('request.jwt.claims', json_build_object('sub', u, 'role', 'authenticated')::text, true);
    insert into public.activites (user_id, cle, essais, reussi) values (u, '1:zz-a', 1, false), (u, '1:zz-inconnu', 1, false);
    update public.activites set reussi = true where user_id = u;
  end loop;
  perform set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated')::text, true);
  rap := rap || case when public.cristal_etoiles(C) = '[]'::jsonb then 'OK' else 'FAIL' end || ' rien sous 3 élèves' || E'\n';

  insert into public.activites (user_id, cle, essais, reussi) values (E3, '1:zz-a', 2, false), (E3, '1:zz-b', 5, false), (E1, '1:zz-b', 1, false);
  update public.activites set reussi = true where user_id = E3;
  update public.activites set reussi = true, corrections_vues = 1 where user_id = E1 and cle = '1:zz-b';
  insert into public.activites (user_id, cle, essais, reussi) values (E2, '1:zz-b', 1, true);   -- créé déjà réussi : à vérifier, écarté
  r := public.cristal_etoiles(C);
  rap := rap || case when r = '[{"e": 8, "k": "1:zz-a"}, {"e": 2, "k": "1:zz-b"}]'::jsonb then 'OK' else 'FAIL ' || r::text end || ' étoiles 3 + 3 + 2, puis 1 + 1 ; clé inconnue, autre classe et réussite à vérifier écartées' || E'\n';
  rap := rap || case when r::text !~ E1::text and r::text !~ 'zzt' then 'OK' else 'FAIL' end || ' aucun élève reconnaissable' || E'\n';
  perform set_config('request.jwt.claims', json_build_object('sub', E2, 'role', 'authenticated')::text, true);
  rap := rap || case when public.cristal_etoiles(C) = r then 'OK' else 'FAIL' end || ' un élève lit sa classe' || E'\n';
  foreach u in array array[X, E4] loop
    perform set_config('request.jwt.claims', json_build_object('sub', u, 'role', 'authenticated')::text, true);
    rap := rap || case when public.cristal_etoiles(C) = '[]'::jsonb then 'OK' else 'FAIL' end || ' une autre classe ne lit rien' || E'\n';
  end loop;
  perform set_config('request.jwt.claims', json_build_object('role', 'anon')::text, true);
  rap := rap || case when public.cristal_etoiles(C) = '[]'::jsonb and public.cristal_etoiles(C, gen_random_uuid()) = '[]'::jsonb then 'OK' else 'FAIL' end || ' un visiteur ne lit rien, même avec un faux jeton' || E'\n';
  -- 12 réussites dans la même minute : signalées, donc écartées, comme dans le classement ; « C'est vérifié » les rend
  insert into public.cles_valides (cle) select '1:zz-r' || g from generate_series(1, 12) g on conflict do nothing;
  perform set_config('request.jwt.claims', json_build_object('sub', E2, 'role', 'authenticated')::text, true);
  insert into public.activites (user_id, cle, essais, reussi) select E2, '1:zz-r' || g, 1, false from generate_series(1, 12) g;
  update public.activites set reussi = true where user_id = E2 and cle like '1:zz-r%';
  perform set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated')::text, true);
  rap := rap || case when public.cristal_etoiles(C)::text !~ 'zz-r' then 'OK' else 'FAIL' end || ' rafale écartée' || E'\n';
  update public.activites set verifie_le = now() where user_id = E2 and cle like '1:zz-r%';
  rap := rap || case when (select count(*) from jsonb_array_elements(public.cristal_etoiles(C)) z where z->>'k' like '1:zz-r%' and (z->>'e')::int = 3) = 12 then 'OK' else 'FAIL' end || ' réussites vérifiées par le professeur comptées' || E'\n';
  raise exception E'BILAN\n%', rap;
end $$;
