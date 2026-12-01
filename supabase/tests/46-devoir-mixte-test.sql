-- Test du script 46 (devoir mixte). Tout est créé puis ANNULÉ : le message d'erreur final contient le bilan.
do $$
declare
  P uuid := gen_random_uuid(); E1 uuid := gen_random_uuid(); E2 uuid := gen_random_uuid(); C uuid := gen_random_uuid(); D uuid; r jsonb; rap text := ''; n int;
begin
  insert into auth.users (id, aud, role, email) select u, 'authenticated', 'authenticated', u::text || '@test.invalid' from unnest(array[P, E1, E2]) u;
  insert into public.professeurs (user_id, nom) values (P, 'Prof P');
  insert into public.classes (id, prof_id, nom, prefixe) values (C, P, 'zz-test', 'zzt');
  insert into public.eleves (user_id, classe_id, identifiant) values (E1, C, 'zzt-01'), (E2, C, 'zzt-02');

  perform set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated')::text, true);
  D := public.cours_devoir_creer(C, 'Mixte', 'Consigne', null, null);
  perform public.cours_devoir_cles(D, array['sim:12', 'ANA101', ' ', 'sim:12', 'defi:x']);
  perform public.cours_devoir_publier(D, true);
  r := public.cours_devoir_detail(D);
  rap := rap || case when r->'cles' = '["sim:12","ANA101","defi:x"]'::jsonb then 'OK  détail : clés dédoublonnées, ordre gardé' else 'FAIL détail ' || (r->'cles')::text end || E'\n';
  select count(*) into n from public.cours_devoirs_prof(C) where cles = array['sim:12','ANA101','defi:x'];
  rap := rap || case when n = 1 then 'OK  liste prof : cles renvoyées' else 'FAIL liste prof' end || E'\n';

  perform set_config('request.jwt.claims', json_build_object('sub', E1, 'role', 'authenticated')::text, true);
  r := public.cours_devoirs_eleve();
  rap := rap || case when r->0->'cles' = '["sim:12","ANA101","defi:x"]'::jsonb and r->0->>'cree_le' is not null then 'OK  élève : cles et cree_le' else 'FAIL élève ' || r::text end || E'\n';
  begin perform public.cours_devoir_cles(D, array['x']); rap := rap || 'FAIL un élève a pu modifier' || E'\n';
  exception when others then rap := rap || 'OK  un élève ne peut pas modifier la liste' || E'\n'; end;

  raise exception E'BILAN\n%', rap;
end $$;
