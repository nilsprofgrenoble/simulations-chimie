-- Test du script 45 (groupes). Tout est créé puis ANNULÉ : le message d'erreur final contient le bilan.
do $$
declare
  P uuid := gen_random_uuid(); E1 uuid := gen_random_uuid(); E2 uuid := gen_random_uuid(); E3 uuid := gen_random_uuid(); E4 uuid := gen_random_uuid();
  C uuid := gen_random_uuid(); S2 uuid; D uuid; DC uuid; r jsonb; c1 uuid; c2 uuid; c4 uuid; rap text := '';
begin
  insert into auth.users (id, aud, role, email) select u, 'authenticated', 'authenticated', u::text || '@test.invalid' from unnest(array[P, E1, E2, E3, E4]) u;
  insert into public.professeurs (user_id, nom) values (P, 'Prof P');
  insert into public.classes (id, prof_id, nom, prefixe) values (C, P, 'zz-test', 'zzt');
  insert into public.eleves (user_id, classe_id, identifiant) values (E1, C, 'zzt-01'), (E2, C, 'zzt-02'), (E3, C, 'zzt-03'), (E4, C, 'zzt-04');

  perform set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated')::text, true);
  S2 := public.grapheur_creer('Tableau', '{"b":1}', 'tableur');
  D := public.cours_devoir_creer(C, 'TP', 'Consigne', null, null);
  DC := public.cours_doc_ajouter(D, S2, 'copie');
  perform public.cours_devoir_publier(D, true);

  perform set_config('request.jwt.claims', json_build_object('sub', E1, 'role', 'authenticated')::text, true);
  c1 := (public.cours_doc_ouvrir(DC)->>'espace')::uuid; perform public.grapheur_ecrire(c1, 1, '{"b":"E1"}');
  perform set_config('request.jwt.claims', json_build_object('sub', E2, 'role', 'authenticated')::text, true);
  c2 := (public.cours_doc_ouvrir(DC)->>'espace')::uuid; perform public.grapheur_ecrire(c2, 1, '{"b":"E2"}');
  perform set_config('request.jwt.claims', json_build_object('sub', E4, 'role', 'authenticated')::text, true);
  c4 := (public.cours_doc_ouvrir(DC)->>'espace')::uuid;

  -- le prof forme le groupe E1+E2 en gardant la copie de E2, et E3+E4
  perform set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated')::text, true);
  r := public.cours_groupes_definir(D, jsonb_build_array(jsonb_build_array(E1, E2), jsonb_build_array(E3, E4)), jsonb_build_array(E2));
  rap := rap || format(E'\nbilan définir = %s', r);
  rap := rap || format(E'\ncopie de E2 gardée avec E1 invité = %s', (select devoir_doc is not null from public.grapheur_espaces where id = c2) and exists (select 1 from public.grapheur_invites where espace = c2 and eleve = E1));
  rap := rap || format(E'\nancienne copie de E1 détachée = %s', (select devoir_doc is null from public.grapheur_espaces where id = c1));
  rap := rap || format(E'\nE3 invité dans la copie de E4 = %s', exists (select 1 from public.grapheur_invites where espace = c4 and eleve = E3));
  r := public.cours_devoir_detail(D);
  rap := rap || format(E'\nfiche : E1 voit la copie de E2 = %s', (select (e->'copies'->(DC::text)->>'id')::uuid = c2 from jsonb_array_elements(r->'eleves') e where e->>'identifiant' = 'zzt-01'));
  rap := rap || format(E'\ncartes : commencé par 4 = %s', (select commences = 4 from public.cours_devoirs_prof(C)));

  perform set_config('request.jwt.claims', json_build_object('sub', E1, 'role', 'authenticated')::text, true);
  rap := rap || format(E'\nE1 ouvre la copie du groupe = %s', (public.cours_doc_ouvrir(DC)->>'espace')::uuid = c2);
  rap := rap || format(E'\nE1 écrit dans la copie du groupe = %s', (public.grapheur_ecrire(c2, 2, '{"b":"E1+E2"}')->>'ok')::boolean);
  rap := rap || format(E'\nE1 voit son camarade = %s', (public.cours_devoirs_eleve()->0->'groupe') = '["zzt-02"]'::jsonb);
  perform public.cours_rendre(D, true);
  rap := rap || format(E'\nrendu pour tout le groupe = %s', (select count(*) from public.cours_rendus where devoir = D and rendu_le is not null) = 2);
  rap := rap || format(E'\ncopie verrouillée = %s', (select rendu_le is not null from public.grapheur_espaces where id = c2));

  perform set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated')::text, true);
  begin perform public.cours_groupes_definir(D, '[]'::jsonb); rap := rap || E'\nÉCHEC défaire un groupe rendu'; exception when others then rap := rap || E'\ndéfaire un groupe rendu refusé = true'; end;
  perform public.cours_retour(D, E1, 'Bon travail', 'B', false);
  perform public.cours_niveau(D, E2, 'A');
  rap := rap || format(E'\nretour commun, niveaux différents = %s', (select count(*) filter (where retour = 'Bon travail') = 2 and max(niveau) filter (where eleve = E2) = 'A' and max(niveau) filter (where eleve = E1) = 'B' from public.cours_rendus where devoir = D and eleve in (E1, E2)));
  perform public.cours_retour(D, E1, 'À revoir', 'B', true);
  rap := rap || format(E'\nrenvoi pour tout le groupe = %s', (select count(*) from public.cours_rendus where devoir = D and rendu_le is null and eleve in (E1, E2)) = 2);
  perform public.cours_groupes_definir(D, jsonb_build_array(jsonb_build_array(E3, E4)));
  rap := rap || format(E'\nE1 quitte : copie à lui = %s', exists (select 1 from public.grapheur_espaces where proprietaire = E1 and devoir_doc = DC) and not exists (select 1 from public.grapheur_invites where espace = c2 and eleve = E1));

  raise exception 'BILAN (tout est annulé) :%', rap;
end $$;
