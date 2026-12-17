-- Test du script 77 (schémas dessinés dans les séances). Tout est créé puis ANNULÉ : le message d'erreur final contient le bilan (« BILAN : », tout doit être OK).
-- Prérequis : les scripts 66 et 77 sont appliqués. Comptes fictifs (@test.invalid) : aucun vrai élève ni professeur n'est touché.
do $$
declare
  P uuid := gen_random_uuid(); E1 uuid := gen_random_uuid(); E2 uuid := gen_random_uuid(); E3 uuid := gen_random_uuid();
  C uuid := gen_random_uuid(); G uuid; G2 uuid; I1 uuid; I2 uuid; I3 uuid; r jsonb; msg text; rap text := ''; k int;
  ok text := 'OK'; ko text := 'ÉCHEC';
  jpg text := 'data:image/jpeg;base64,/9j/4AAQSkZJRg==';
  d jsonb := '{"k":"dessin","w":640,"h":400,"el":[]}'::jsonb;
begin
  insert into auth.users (id, aud, role, email) select u, 'authenticated', 'authenticated', u::text || '@test.invalid' from unnest(array[P, E1, E2, E3]) u;
  insert into public.professeurs (user_id, nom) values (P, 'Prof P');
  insert into public.classes (id, prof_id, nom, prefixe) values (C, P, 'zz-test', 'zzt');
  insert into public.eleves (user_id, classe_id, identifiant) values (E1, C, 'zzt-01'), (E2, C, 'zzt-02'), (E3, C, 'zzt-03');
  perform set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated')::text, true);
  G := public.projet_groupe_creer(C, 7::smallint, array[E1, E2]);
  G2 := public.projet_groupe_creer(C, 8::smallint, array[E3]);

  perform set_config('request.jwt.claims', json_build_object('sub', E1, 'role', 'authenticated')::text, true);
  I1 := public.projet_image_ajouter(G, 2::smallint, jpg, 'photo');
  I2 := public.projet_image_ajouter(G, 2::smallint, jpg, 'montage', d);
  -- (dans ce test tout se passe dans une seule transaction : les deux figures ont la même heure de création, on ne teste donc pas leur ordre)
  r := public.projet_images(G, 2::smallint);
  rap := rap || E'\n' || case when jsonb_array_length(r) = 2 and (select count(*) from jsonb_array_elements(r) e where (e ->> 'schema')::boolean and e -> 'dessin' ->> 'k' = 'dessin') = 1
    and (select count(*) from jsonb_array_elements(r) e where not (e ->> 'schema')::boolean and e -> 'dessin' = 'null'::jsonb) = 1
    then ok else ko || ' (' || left(r::text, 200) || ')' end || ' 1 : une photo et un schéma ; le dessin est renvoyé pour la séance, nul pour la photo';
  r := public.projet_images(G);
  rap := rap || E'\n' || case when jsonb_array_length(r) = 2 and (select count(*) from jsonb_array_elements(r) e where (e ->> 'schema')::boolean and e -> 'dessin' = 'null'::jsonb) = 1 then ok else ko || ' (' || left(r::text, 200) || ')' end || ' 2 : sans numéro de séance, le schéma est signalé mais son dessin n’est pas renvoyé';

  perform set_config('request.jwt.claims', json_build_object('sub', E2, 'role', 'authenticated')::text, true);
  perform public.projet_schema_modifier(I2, jpg, '{"k":"dessin","w":800,"h":500,"el":[]}'::jsonb);
  rap := rap || E'\n' || case when (select (dessin ->> 'w')::int from public.projet_images where id = I2) = 800 then ok else ko end || ' 3 : un camarade modifie le schéma';
  begin perform public.projet_schema_modifier(I1, jpg, d); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  rap := rap || E'\n' || case when msg like 'Ceci est une photo%' then ok else ko || ' (' || msg || ')' end || ' 4 : une photo ne se redessine pas';
  begin perform public.projet_image_ajouter(G, 2::smallint, jpg, '', '{"k":"autre"}'::jsonb); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  rap := rap || E'\n' || case when msg <> 'accepté' then ok else ko end || ' 5 : un dessin mal formé est refusé';

  perform set_config('request.jwt.claims', json_build_object('sub', E3, 'role', 'authenticated')::text, true);
  begin perform public.projet_schema_modifier(I2, jpg, d); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  rap := rap || E'\n' || case when msg like 'Schéma introuvable%' then ok else ko || ' (' || msg || ')' end || ' 6 : un élève d’un autre groupe ne peut pas modifier';
  begin perform public.projet_images(G, 2::smallint); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  rap := rap || E'\n' || case when msg like 'Cahier introuvable%' then ok else ko end || ' 7 : ni lire les figures d’un autre groupe';

  perform set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated')::text, true);
  r := public.projet_images(G, 2::smallint);
  rap := rap || E'\n' || case when jsonb_array_length(r) = 2 then ok else ko end || ' 8 : le professeur voit les figures';
  begin perform public.projet_image_ajouter(G, 2::smallint, jpg, ''); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  rap := rap || E'\n' || case when msg like 'Cahier introuvable%' then ok else ko end || ' 9 : le professeur n’ajoute pas';

  perform set_config('request.jwt.claims', json_build_object('sub', E1, 'role', 'authenticated')::text, true);
  for k in 3..8 loop perform public.projet_image_ajouter(G, 2::smallint, jpg, '', d); end loop;
  begin perform public.projet_image_ajouter(G, 2::smallint, jpg, '', d); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  rap := rap || E'\n' || case when msg like 'Une séance accepte 8%' and (select count(*) from public.projet_images where groupe = G and n = 2) = 8 then ok else ko || ' (' || msg || ')' end || ' 10 : 8 figures au plus par séance';

  raise exception 'BILAN :%', rap;
end $$;
