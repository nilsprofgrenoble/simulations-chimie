-- Test du script 71 (auteur des devoirs, professeurs vus par l'élève). À lancer APRÈS le script 71, ou dans la même transaction.
-- Tout est créé puis ANNULÉ : le message d'erreur final contient le bilan (« BILAN : », tout doit être OK).
-- Comptes fictifs (adresses @test.invalid) : aucun vrai élève ni professeur n'est touché.
do $$
declare
  P uuid := gen_random_uuid(); P2 uuid := gen_random_uuid(); P3 uuid := gen_random_uuid();
  C uuid := gen_random_uuid(); C2 uuid := gen_random_uuid(); E uuid := gen_random_uuid(); E2 uuid := gen_random_uuid();
  d1 uuid; d2 uuid; n int; rap text := ''; ok text := 'OK'; ko text := 'ÉCHEC'; refuse boolean;
begin
  insert into auth.users (id, aud, role, email) select u, 'authenticated', 'authenticated', u::text || '@test.invalid' from unnest(array[P, P2, P3, E, E2]) u;
  insert into public.professeurs (user_id, nom) values (P, 'Prof Propriétaire'), (P2, 'Prof Collègue'), (P3, 'Prof Ailleurs');
  insert into public.classes (id, prof_id, nom, prefixe) values (C, P, 'zz-test', 'zzt71'), (C2, P3, 'zz-autre', 'zzu71');
  insert into public.classes_profs (classe_id, prof_id) values (C, P2);
  insert into public.eleves (user_id, classe_id, identifiant) values (E, C, 'zzt71-01'), (E2, C2, 'zzu71-01');

  -- 1. le propriétaire donne un devoir : la base retient son nom, sans que le site l'envoie
  perform set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated')::text, true);
  insert into public.devoirs (classe_id, titre, cles) values (C, 'zz devoir 1', array['82:zz']) returning id into d1;
  select prof_id = P into refuse from public.devoirs where id = d1;
  rap := rap || E'\n' || case when refuse then ok else ko end || ' 1 : devoir du propriétaire → auteur = propriétaire';
  -- 2. le co-professeur donne un devoir : auteur = co-professeur
  perform set_config('request.jwt.claims', json_build_object('sub', P2, 'role', 'authenticated')::text, true);
  insert into public.devoirs (classe_id, titre, cles) values (C, 'zz devoir 2', array['82:zz']) returning id into d2;
  rap := rap || E'\n' || case when (select prof_id from public.devoirs where id = d2) = P2 then ok else ko end || ' 2 : devoir du co-professeur → auteur = co-professeur';

  -- 3. le site (rôle authenticated) ne peut pas choisir ni changer l'auteur
  set local role authenticated;
  begin
    insert into public.devoirs (classe_id, titre, cles, prof_id) values (C, 'zz usurpation', array['82:zz'], P);
    refuse := false;
  exception when insufficient_privilege then refuse := true; end;
  rap := rap || E'\n' || case when refuse then ok else ko end || ' 3 : impossible d''écrire un autre auteur à la création';
  begin
    update public.devoirs set prof_id = P2 where id = d1;
    refuse := false;
  exception when insufficient_privilege then refuse := true; end;
  rap := rap || E'\n' || case when refuse then ok else ko end || ' 4 : impossible de changer l''auteur d''un devoir';
  -- 5. le co-professeur lit bien l'auteur des devoirs de la classe
  select count(*) into n from public.devoirs where classe_id = C and prof_id is not null;
  rap := rap || E'\n' || case when n = 2 then ok else ko || ' (' || n || ')' end || ' 5 : le co-professeur voit l''auteur des 2 devoirs';
  -- 6. un professeur d'une autre classe ne voit ni les devoirs ni les professeurs de la classe
  perform set_config('request.jwt.claims', json_build_object('sub', P3, 'role', 'authenticated')::text, true);
  select count(*) into n from public.devoirs where classe_id = C;
  rap := rap || E'\n' || case when n = 0 then ok else ko end || ' 6 : un professeur d''une autre classe ne voit pas ses devoirs';
  select count(*) into n from public.mes_professeurs();
  rap := rap || E'\n' || case when n = 0 then ok else ko end || ' 7 : un professeur n''obtient rien par mes_professeurs()';
  select count(*) into n from public.eleves where classe_id = C;
  rap := rap || E'\n' || case when n = 0 then ok else ko end || ' 8 : un professeur d''une autre classe ne voit aucun élève de la classe';

  -- 9. l'élève voit ses deux professeurs (propriétaire d'abord), rien d'autre, sans adresse
  perform set_config('request.jwt.claims', json_build_object('sub', E, 'role', 'authenticated')::text, true);
  select count(*) into n from public.mes_professeurs();
  rap := rap || E'\n' || case when n = 2 and (select proprietaire from public.mes_professeurs() limit 1) and (select nom from public.mes_professeurs() limit 1) = 'Prof Propriétaire' then ok else ko || ' (' || n || ')' end || ' 9 : l''élève voit ses 2 professeurs, propriétaire en premier';
  select count(*) into n from public.mes_professeurs() where nom = 'Prof Ailleurs';
  rap := rap || E'\n' || case when n = 0 then ok else ko end || ' 10 : l''élève ne voit pas un professeur d''une autre classe';
  select count(*) into n from public.devoirs where prof_id is not null and classe_id = C;
  rap := rap || E'\n' || case when n = 2 then ok else ko end || ' 11 : l''élève lit l''auteur des devoirs de sa classe';
  -- 12. l'élève d'une autre classe ne voit que son professeur
  perform set_config('request.jwt.claims', json_build_object('sub', E2, 'role', 'authenticated')::text, true);
  select count(*) into n from public.mes_professeurs();
  rap := rap || E'\n' || case when n = 1 and (select nom from public.mes_professeurs()) = 'Prof Ailleurs' then ok else ko end || ' 12 : un élève d''une autre classe ne voit que son professeur';
  -- 13. sans compte : refusé
  reset role;
  set local role anon;
  begin
    perform public.mes_professeurs();
    refuse := false;
  exception when insufficient_privilege then refuse := true; end;
  rap := rap || E'\n' || case when refuse then ok else ko end || ' 13 : sans compte, mes_professeurs() est refusée';
  reset role;

  raise exception 'BILAN :%', rap;
end $$;
