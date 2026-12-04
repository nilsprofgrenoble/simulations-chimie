-- Test du script 61. Tout est créé puis ANNULÉ : le message d'erreur final contient le bilan.
-- Les écritures des élèves passent par le rôle « authenticated » (mêmes droits et mêmes règles que le site).
do $$
declare
  P uuid := gen_random_uuid(); E1 uuid := gen_random_uuid(); E2 uuid := gen_random_uuid(); E3 uuid := gen_random_uuid();
  C uuid := gen_random_uuid();
  id1 bigint; id2 bigint; id3 bigint; i int; r jsonb; rap text := ''; v text; n int; b boolean;
  comme text := 'authenticated';
begin
  rap := 'Réussites réelles marquées : ' || (select count(*) from public.activites a where public.a_verifier(a) is not null) || ' / ' || (select count(*) from public.activites where reussi) || E'\n';
  insert into auth.users (id, aud, role, email) select u, 'authenticated', 'authenticated', u::text || '@test.invalid' from unnest(array[P, E1, E2, E3]) u;
  insert into public.professeurs (user_id, nom) values (P, 'Prof P');
  insert into public.classes (id, prof_id, nom, prefixe, etablissement, site) values (C, P, 'zz-test', 'zzt', 'Lycée Essai', 'paillasse');
  insert into public.eleves (user_id, classe_id, identifiant) values (E1, C, 'zzt-01'), (E2, C, 'zzt-02'), (E3, C, 'zzt-03');
  insert into public.pseudos (user_id, classe_id, adj, nom, visible, classement) values (E1, C, 1, 1, true, true), (E2, C, 2, 2, true, true), (E3, C, 3, 3, true, true);
  insert into public.cles_valides (cle) select '1:zz-' || x from unnest(array['a','b','c0','c1','c2','c3','c4','c5','c6','c7','c8','c9','c10','c11']) x on conflict do nothing;
  insert into public.cles_valides (cle) values ('1:defi.zz') on conflict do nothing;

  -- ── E1, élève honnête ──
  perform set_config('request.jwt.claims', json_build_object('sub', E1, 'role', 'authenticated')::text, true);
  perform set_config('role', comme, true);
  insert into public.activites (cle, essais, reussi, duree_s) values ('1:zz-a', 1, false, 12) returning id into id1;
  update public.activites set reussi = true, duree_s = 14 where id = id1;
  insert into public.activites (cle, duree_s) values ('sim:1:defi', 40);
  insert into public.activites (cle, essais, reussi, duree_s) values ('1:defi.zz', 1, false, 20) returning id into id2;
  update public.activites set reussi = true where id = id2;
  insert into public.activites (cle, essais, reussi, duree_s) values ('1:zz-b', 3, false, 50) returning id into id3;
  update public.activites set essais = 1, corrections_vues = 0, duree_s = 5, reussi = true where id = id3;   -- tentative de baisser les essais

  select public.a_verifier(a) into v from public.activites a where id = id1;
  rap := rap || case when v is null then 'OK exercice honnête non marqué' else 'FAIL exercice honnête marqué : ' || v end || E'\n';
  select public.a_verifier(a) into v from public.activites a where id = id2;
  rap := rap || case when v is null then 'OK défi honnête non marqué' else 'FAIL défi honnête marqué : ' || v end || E'\n';
  select essais, duree_s into i, n from public.activites where id = id3;
  rap := rap || case when i = 3 and n = 50 then 'OK essais et temps ne redescendent pas' else 'FAIL verrou : essais ' || i || ', durée ' || n end || E'\n';
  update public.activites set reussi = false where id = id1;
  select reussi into b from public.activites where id = id1;
  rap := rap || case when b then 'OK une réussite ne s''efface pas' else 'FAIL réussite effacée' end || E'\n';
  select (reussi_le is not null and not cree_reussi) into b from public.activites where id = id1;
  rap := rap || case when b then 'OK heure de réussite notée par la base' else 'FAIL reussi_le / cree_reussi' end || E'\n';

  -- ── E2, tricheur « console » ──
  perform set_config('request.jwt.claims', json_build_object('sub', E2, 'role', 'authenticated')::text, true);
  insert into public.activites (cle, essais, reussi, duree_s) values ('1:zz-a', 1, true, 120) returning id into id1;
  insert into public.activites (cle, essais, reussi, duree_s) values ('1:defi.zz', 1, false, 90) returning id into id2;
  update public.activites set reussi = true where id = id2;
  select public.a_verifier(a) into v from public.activites a where id = id1;
  rap := rap || case when v like 'exercice enregistré déjà réussi%' then 'OK exercice créé déjà réussi marqué' else 'FAIL : ' || coalesce(v, 'non marqué') end || E'\n';
  select public.a_verifier(a) into v from public.activites a where id = id2;
  rap := rap || case when v like 'défi réussi sans%' then 'OK défi sans simulation marqué' else 'FAIL : ' || coalesce(v, 'non marqué') end || E'\n';
  begin
    update public.activites set cree_reussi = false where id = id1;
    rap := rap || 'FAIL l''élève peut effacer la marque' || E'\n';
  exception when insufficient_privilege then rap := rap || 'OK l''élève ne peut pas effacer la marque' || E'\n'; end;
  begin
    insert into public.activites (cle, essais, reussi, cree_reussi) values ('1:zz-b', 1, true, false);
    rap := rap || 'FAIL l''élève peut écrire la marque à la création' || E'\n';
  exception when insufficient_privilege then rap := rap || 'OK l''élève ne peut pas écrire la marque à la création' || E'\n'; end;

  -- ── E3, réussites à la chaîne (12 dans la même minute) ──
  perform set_config('request.jwt.claims', json_build_object('sub', E3, 'role', 'authenticated')::text, true);
  for i in 0..11 loop
    insert into public.activites (cle, essais, reussi, duree_s) values ('1:zz-c' || i, 1, false, 15) returning id into id3;
    update public.activites set reussi = true where id = id3;
  end loop;
  select count(*) into n from public.activites a where user_id = E3 and public.a_verifier(a) = 'trop de réussites en très peu de temps';
  rap := rap || case when n = 12 then 'OK cadence : 12 réussites en 1 minute marquées' else 'FAIL cadence : ' || n end || E'\n';

  -- ── Le professeur voit les marques de ses élèves ──
  perform set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated')::text, true);
  select count(*) into n from public.activites a where user_id in (E1, E2, E3) and public.a_verifier(a) is not null;
  rap := rap || case when n = 14 then 'OK le professeur voit 14 réussites à vérifier (0 chez l''élève honnête)' else 'FAIL professeur : ' || n end || E'\n';

  -- ── Classements ──
  perform set_config('role', 'postgres', true);
  r := public.classement_calcul();
  select coalesce(jsonb_agg(x), '[]'::jsonb) into r from jsonb_array_elements(r->'lames'->'etoiles') x where x->>'etab' = 'Lycée Essai';
  rap := rap || case when jsonb_array_length(r) = 1 and (r->0->>'score')::int = 7
                     then 'OK classement public : seul l''honnête apparaît, 3 + 3 + 1 = 7 étoiles'
                     else 'FAIL classement public : ' || r::text end || E'\n';
  perform set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated')::text, true);
  r := public.classement_classe(C);
  rap := rap || case when jsonb_array_length(r->'lames'->'etoiles') = 1 and jsonb_array_length(r->'lames'->'regularite') = 1
                     then 'OK classement de classe : seul l''honnête apparaît (étoiles et régularité)'
                     else 'FAIL classement de classe : ' || (r->'lames')::text end || E'\n';

  raise exception E'BILAN (tout est annulé)\n%', rap;
end $$;
