-- Test du script 48. Tout est créé puis ANNULÉ : le message d'erreur final contient le bilan.
do $$
declare
  P uuid := gen_random_uuid(); E1 uuid := gen_random_uuid(); E2 uuid := gen_random_uuid(); E3 uuid := gen_random_uuid(); E4 uuid := gen_random_uuid();
  C uuid := gen_random_uuid(); C2 uuid := gen_random_uuid();
  r jsonb; rap text := ''; n int;
begin
  insert into auth.users (id, aud, role, email) select u, 'authenticated', 'authenticated', u::text || '@test.invalid' from unnest(array[P, E1, E2, E3, E4]) u;
  insert into public.professeurs (user_id, nom) values (P, 'Prof P');
  insert into public.classes (id, prof_id, nom, prefixe) values (C, P, 'zz-test', 'zzt'), (C2, P, 'zz-autre', 'zza');
  insert into public.eleves (user_id, classe_id, identifiant) values (E1, C, 'zzt-01'), (E2, C, 'zzt-02'), (E3, C, 'zzt-03'), (E4, C2, 'zza-01');
  insert into public.cles_valides (cle) values ('1:zz-test-a'), ('1:zz-test-b') on conflict do nothing;
  -- E1 visible (2 exercices : 3 + 2 étoiles) · E2 pseudo mais NON visible · E3 pas de pseudo · E4 autre classe, visible
  insert into public.pseudos (user_id, classe_id, adj, nom, visible) values (E1, C, 1, 1, true), (E2, C, 2, 2, false), (E4, C2, 3, 3, true);
  insert into public.activites (user_id, cle, essais, reussi) values
    (E1, '1:zz-test-a', 1, true), (E1, '1:zz-test-b', 2, true), (E2, '1:zz-test-a', 1, true), (E4, '1:zz-test-a', 1, true), (E1, '1:zz-inconnu', 1, true);

  -- Un élève de la classe voit le classement de sa classe
  perform set_config('request.jwt.claims', json_build_object('sub', E2, 'role', 'authenticated')::text, true);
  r := public.classement_classe(C);
  rap := rap || case when (r->>'actif')::boolean then 'OK classe ouverte par défaut' else 'FAIL ouverte par défaut' end || E'\n';
  rap := rap || case when jsonb_array_length(r->'lames'->'etoiles') = 1 then 'OK seul l''élève visible apparaît (pas E2 non visible, pas E3 sans pseudo, pas E4 autre classe)' else 'FAIL participants : ' || jsonb_array_length(r->'lames'->'etoiles') end || E'\n';
  rap := rap || case when (r->'lames'->'etoiles'->0->>'score')::int = 5 then 'OK étoiles = 3 + 2 (la clé inconnue ne compte pas)' else 'FAIL étoiles : ' || (r->'lames'->'etoiles'->0->>'score') end || E'\n';
  rap := rap || case when not (r->'lames'->'etoiles'->0 ? 'etab') and not (r->'lames'->'etoiles'->0 ? 'classe') then 'OK aucune donnée d''établissement ni de classe dans les lignes' else 'FAIL champs en trop' end || E'\n';

  -- Refus : une autre classe, un visiteur
  begin perform public.classement_classe(C2); rap := rap || 'FAIL un élève lit une autre classe' || E'\n';
  exception when others then rap := rap || 'OK autre classe refusée' || E'\n'; end;
  perform set_config('request.jwt.claims', json_build_object('role', 'anon')::text, true);
  begin perform public.classement_classe(C); rap := rap || 'FAIL visiteur sans compte' || E'\n';
  exception when others then rap := rap || 'OK visiteur refusé' || E'\n'; end;

  -- Le professeur lit ses deux classes
  perform set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated')::text, true);
  begin perform public.classement_classe(C); perform public.classement_classe(C2); rap := rap || 'OK professeur lit ses classes' || E'\n';
  exception when others then rap := rap || 'FAIL professeur refusé' || E'\n'; end;

  -- Retrait d'un élève par le professeur
  update public.pseudos set exclu = true where user_id = E1;
  r := public.classement_classe(C);
  rap := rap || case when jsonb_array_length(r->'lames'->'etoiles') = 0 then 'OK élève retiré par le prof n''apparaît plus' else 'FAIL exclu' end || E'\n';
  update public.pseudos set exclu = false where user_id = E1;

  -- Fermeture par le professeur
  update public.classes set classement_classe = false where id = C;
  r := public.classement_classe(C);
  rap := rap || case when not (r->>'actif')::boolean and not (r ? 'lames') then 'OK classe fermée : rien n''est renvoyé' else 'FAIL fermeture' end || E'\n';

  raise exception E'BILAN\n%', rap;
end $$;
