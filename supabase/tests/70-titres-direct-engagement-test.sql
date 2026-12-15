-- Test du script 70 (titres du direct, statistiques de direct, engagement d'une classe).
-- Tout est créé puis ANNULÉ : le message d'erreur final contient le bilan (« BILAN : », tout doit être OK).
-- Comptes fictifs (adresses @test.invalid) : aucun vrai élève ni professeur n'est touché.
do $$
declare
  P uuid := gen_random_uuid(); P2 uuid := gen_random_uuid(); C uuid := gen_random_uuid(); S uuid := gen_random_uuid(); S2 uuid := gen_random_uuid();
  E uuid[] := array[gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid()];
  justes int[] := array[9, 8, 8, 6, 7, 4, 3];        -- bonnes réponses sur 10 questions
  delai  int[] := array[5, 3, 20, 12, 25, 15, 9];    -- secondes pour répondre (chaque réponse)
  Q uuid[] := '{}'; q1 uuid; i int; k int; base timestamptz := now() - interval '2 hours'; r jsonb; rap text := ''; msg text; cles text[];
  ok text := 'OK'; ko text := 'ÉCHEC';
begin
  insert into auth.users (id, aud, role, email) select u, 'authenticated', 'authenticated', u::text || '@test.invalid' from unnest(array[P, P2] || E) u;
  insert into public.professeurs (user_id, nom) values (P, 'Prof P'), (P2, 'Prof P2');
  insert into public.classes (id, prof_id, nom, prefixe) values (C, P, 'zz-test', 'zzt');
  for i in 1..7 loop insert into public.eleves (user_id, classe_id, identifiant) values (E[i], C, 'zzt-0' || i); end loop;
  -- pseudos : tous montrés dans la classe sauf l'élève 6 ; l'élève 7 n'a pas de pseudo
  for i in 1..6 loop insert into public.pseudos (user_id, classe_id, adj, nom, visible) values (E[i], C, i, i, i <> 6); end loop;

  alter table public.direct_seances disable trigger user;
  alter table public.direct_questions disable trigger user;
  alter table public.direct_reponses disable trigger user;
  alter table public.direct_bilans disable trigger user;
  alter table public.activites disable trigger user;

  -- séance de 10 questions (QCM, bonne réponse = 0), terminée il y a deux heures
  insert into public.direct_seances (id, prof_id, classe_id, titre, active, terminee_le, cree_le) values (S, P, C, 'zz séance', false, base + interval '30 minutes', base);
  for k in 1..10 loop
    insert into public.direct_questions (seance_id, ordre, type, enonce, bonne, etat, ouverte_le) values (S, k, 'qcm', 'zz', 0, 'corrigee', base + (k || ' minutes')::interval) returning id into q1;
    Q := Q || q1;
  end loop;
  for i in 1..7 loop
    for k in 1..10 loop
      insert into public.direct_reponses (question_id, user_id, choix, maj)
        values (Q[k], E[i], case when k <= justes[i] then 0 else 1 end, base + (k || ' minutes')::interval + (delai[i] || ' seconds')::interval);
    end loop;
    insert into public.direct_bilans (seance_id, user_id, classe_id, titre, nb_questions, nb_repondues, nb_justes, etoiles, temps_justes_s)
      values (S, E[i], C, 'zz séance', 10, 10, justes[i], 1, justes[i] * delai[i]);
  end loop;

  -- 1. les titres de la séance : laurier = élève 1 (9/10), lièvre = élève 2 (8/10 en 3 s), tortue = élève 3 (8/10 en 20 s)
  rap := rap || E'\n' || case when (select uid from public.direct_titres_seance(S) where titre = 'laurier') = E[1] then ok else ko end || ' 1 : laurier = le plus de bonnes réponses';
  rap := rap || E'\n' || case when (select uid from public.direct_titres_seance(S) where titre = 'lievre') = E[2] then ok else ko end || ' 2 : lièvre = le plus rapide parmi ceux qui répondent bien (laurier exclu)';
  rap := rap || E'\n' || case when (select uid from public.direct_titres_seance(S) where titre = 'tortue') = E[3] then ok else ko end || ' 3 : tortue = la plus juste de la moitié lente';
  rap := rap || E'\n' || case when (select count(*) from public.direct_titres_seance(S)) = 3 and (select count(distinct uid) from public.direct_titres_seance(S)) = 3 then ok else ko end || ' 4 : trois titres, trois élèves différents';

  -- 2. visibilité : le professeur voit les trois titres, avec les pseudos choisis
  perform set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated')::text, true);
  r := public.titres_classe(C);
  rap := rap || E'\n' || case when jsonb_array_length(r -> 'titres') = 3 and (r -> 'titres' -> 0 ->> 'adj') is not null then ok else ko || ' (' || r::text || ')' end || ' 5 : le professeur voit les titres de sa classe';
  -- un élève de la classe aussi ; un élève caché (6) ne montre rien même s'il avait un titre
  perform set_config('request.jwt.claims', json_build_object('sub', E[4], 'role', 'authenticated')::text, true);
  r := public.titres_classe(C);
  rap := rap || E'\n' || case when jsonb_array_length(r -> 'titres') = 3 then ok else ko end || ' 6 : un élève de la classe voit les titres';
  update public.pseudos set visible = false where user_id = E[3];
  r := public.titres_classe(C);
  rap := rap || E'\n' || case when jsonb_array_length(r -> 'titres') = 2 then ok else ko || ' (' || r::text || ')' end || ' 7 : pas de titre montré sans le consentement de l''élève';
  update public.pseudos set visible = true where user_id = E[3];
  -- un autre professeur et un élève d'une autre classe : refusés
  perform set_config('request.jwt.claims', json_build_object('sub', P2, 'role', 'authenticated')::text, true);
  begin perform public.titres_classe(C); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  rap := rap || E'\n' || case when msg = 'Accès refusé.' then ok else ko || ' (' || msg || ')' end || ' 8 : autre professeur refusé';

  -- 3. une séance plus récente de 4 questions seulement ne donne aucun titre et n'efface pas les titres précédents
  insert into public.direct_seances (id, prof_id, classe_id, titre, active, terminee_le, cree_le) values (S2, P, C, 'zz court', false, now() - interval '10 minutes', now() - interval '40 minutes');
  for k in 1..4 loop
    insert into public.direct_questions (seance_id, ordre, type, enonce, bonne, etat, ouverte_le) values (S2, k, 'qcm', 'zz', 0, 'corrigee', now() - interval '30 minutes') returning id into q1;
    insert into public.direct_reponses (question_id, user_id, choix, maj) select q1, uu, 0, now() - interval '29 minutes' from unnest(E[1:4]) uu;
  end loop;
  rap := rap || E'\n' || case when (select count(*) from public.direct_titres_seance(S2)) = 0 then ok else ko end || ' 9 : moins de 5 questions : aucun titre';
  perform set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated')::text, true);
  r := public.titres_classe(C);
  rap := rap || E'\n' || case when (r ->> 'seance')::uuid = S and jsonb_array_length(r -> 'titres') = 3 then ok else ko || ' (' || r::text || ')' end || ' 10 : les titres sont portés jusqu''au prochain direct qui en donne';

  -- 4. statistiques de l'élève
  perform set_config('request.jwt.claims', json_build_object('sub', E[1], 'role', 'authenticated')::text, true);
  r := public.mes_stats_direct();
  rap := rap || E'\n' || case when (r ->> 'seances')::int = 1 and (r ->> 'sans_faute')::int = 0 and (r ->> 'victoires')::int = 1 then ok else ko || ' (' || r::text || ')' end || ' 11 : élève 1 : 1 séance, pas de sans-faute, 1 victoire';
  perform set_config('request.jwt.claims', json_build_object('sub', E[2], 'role', 'authenticated')::text, true);
  r := public.mes_stats_direct();
  rap := rap || E'\n' || case when (r ->> 'victoires')::int = 0 then ok else ko || ' (' || r::text || ')' end || ' 12 : le lièvre n''a pas de victoire';
  update public.direct_bilans set nb_justes = 10 where user_id = E[2];
  r := public.mes_stats_direct();
  rap := rap || E'\n' || case when (r ->> 'sans_faute')::int = 1 then ok else ko || ' (' || r::text || ')' end || ' 13 : 10 / 10 = sans faute';

  -- 5. engagement : 6 étoiles ou plus = engagé (élèves 1 à 4 ; l'élève 5 n'a que 3 étoiles)
  select array_agg(cle) into cles from (select cle from public.cles_valides where cle !~ '^[0-9]{1,3}:defi\.' and cle not like 'sim:%' order by cle limit 8) t;
  for i in 1..4 loop
    for k in 1..2 loop
      insert into public.activites (user_id, cle, reussi, essais, corrections_vues, duree_s, debut, maj, reussi_le) values (E[i], cles[k], true, 1, 0, 60, now() - interval '3 days', now() - interval '3 days', now() - interval '3 days');
    end loop;
  end loop;
  insert into public.activites (user_id, cle, reussi, essais, corrections_vues, duree_s, debut, maj, reussi_le) values (E[5], cles[1], true, 1, 0, 60, now() - interval '3 days', now() - interval '3 days', now() - interval '3 days');
  insert into public.activites (user_id, cle, reussi, essais, corrections_vues, duree_s, debut, maj, reussi_le) values (E[7], cles[3], true, 1, 0, 60, now() - interval '3 days', now() - interval '3 days', now() - interval '3 days');
  perform set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated')::text, true);
  update public.pseudos set visible = false where user_id = E[4];        -- l'élève 4 a un pseudo mais ne le montre pas
  r := public.engagement_classe(C);
  rap := rap || E'\n' || case when (r ->> 'engages')::int = 4 and (r ->> 'visibles')::int = 3 and (r ->> 'pseudo_cache')::int = 1 and (r ->> 'sans_pseudo')::int = 0 then ok else ko || ' (' || r::text || ')' end || ' 14 : 4 engagés, 3 visibles, 1 pseudo caché';
  insert into public.activites (user_id, cle, reussi, essais, corrections_vues, duree_s, debut, maj, reussi_le) values (E[7], cles[4], true, 1, 0, 60, now() - interval '3 days', now() - interval '3 days', now() - interval '3 days');
  r := public.engagement_classe(C);
  rap := rap || E'\n' || case when (r ->> 'engages')::int = 5 and (r ->> 'sans_pseudo')::int = 1 then ok else ko || ' (' || r::text || ')' end || ' 15 : un élève engagé sans pseudo est compté';
  perform set_config('request.jwt.claims', json_build_object('sub', P2, 'role', 'authenticated')::text, true);
  begin perform public.engagement_classe(C); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  rap := rap || E'\n' || case when msg = 'Accès refusé.' then ok else ko || ' (' || msg || ')' end || ' 16 : engagement refusé à un autre professeur';
  perform set_config('request.jwt.claims', json_build_object('sub', E[1], 'role', 'authenticated')::text, true);
  begin perform public.engagement_classe(C); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  rap := rap || E'\n' || case when msg = 'Accès refusé.' then ok else ko || ' (' || msg || ')' end || ' 17 : engagement refusé à un élève';

  raise exception 'BILAN (tout est annulé) :%', rap;
end $$;
