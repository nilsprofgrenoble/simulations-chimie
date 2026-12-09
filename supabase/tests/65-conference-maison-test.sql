-- Test du script 65. Tout est créé puis ANNULÉ : le message d'erreur final contient le bilan (« BILAN : », tout doit être OK).
-- Les préparations de l'essai sont fictives : aucune vraie préparation, aucun vrai élève n'est touché (tout est annulé à la fin).
do $$
declare
  rap text := ''; msg text; r jsonb; P uuid; m uuid; m2 uuid; cl uuid; cm text; ccl text; e1 jsonb; e2 jsonb; ec jsonb; b uuid; n integer;
  qs jsonb := '[{"enonce":"Q1 ?","choix":["a","b","c"],"bonne":0,"explication":"x"},{"enonce":"Q2 ?","choix":["a","b"],"bonne":1},{"enonce":"Q3 ?","choix":["a","b","c","d"],"bonne":3}]';
  auj date := (now() at time zone 'Europe/Paris')::date;
begin
  select user_id into P from public.professeurs where admin or acces_energy limit 1;
  update public.conf_seances set active = false, code = null where prof_id = P and active;     -- annulé à la fin
  perform set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated')::text, true);
  perform set_config('request.headers', '{"cf-connecting-ip": "10.0.0.65"}', true);

  -- 1. lancement à la maison + une préparation en classe en même temps
  r := public.conf_creer_maison('zz maison', qs, auj + 7); m := (r ->> 'id')::uuid; cm := r ->> 'code';
  r := public.conf_creer('zz classe', qs); cl := (r ->> 'id')::uuid; ccl := r ->> 'code';
  rap := rap || case when m is not null and cl is not null and (select mode from public.conf_seances where id = m) = 'maison'
                and public.conf_en_cours() = cl then 'OK 1 : maison et classe ouvertes en même temps ; « en cours » = la classe' else 'ÉCHEC 1' end || E'\n';
  begin perform public.conf_creer('zz classe 2', qs); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  rap := rap || case when msg like 'Une préparation en classe est déjà ouverte%' then 'OK 2 : une seule préparation en classe à la fois' else 'ÉCHEC 2 : ' || msg end || E'\n';
  begin perform public.conf_creer_maison('zz', qs, auj + 15); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  rap := rap || case when msg like 'Choisissez une date limite%' then 'OK 3 : date limite à plus de 14 jours refusée' else 'ÉCHEC 3 : ' || msg end || E'\n';

  -- 2. côté élève (sans compte)
  perform set_config('request.jwt.claims', json_build_object('role', 'anon')::text, true);
  e1 := public.conf_rejoindre(cm); e2 := public.conf_rejoindre(cm);
  r := public.conf_courante((e1 ->> 'jeton')::uuid);
  rap := rap || case when e1 ->> 'mode' = 'maison' and r ->> 'mode' = 'maison' and (r ->> 'ouverte')::boolean and jsonb_array_length(r -> 'questions') = 3
                and not (r::text like '%bonne%') and not (r::text like '%explication%') then 'OK 4 : l''élève voit les 3 questions, jamais la bonne réponse' else 'ÉCHEC 4 : ' || r::text end || E'\n';
  perform public.conf_repondre((e1 ->> 'jeton')::uuid, 2::smallint, 3::smallint, true);
  perform public.conf_repondre((e1 ->> 'jeton')::uuid, 0::smallint, 1::smallint, false);
  r := public.conf_courante((e1 ->> 'jeton')::uuid);
  rap := rap || case when (select count(*) from jsonb_object_keys(r -> 'mes_reponses')) = 2 and r -> 'mes_reponses' -> '2' ->> 'choix' = '3'
                then 'OK 5 : réponses dans le désordre acceptées et relues' else 'ÉCHEC 5 : ' || r::text end || E'\n';
  begin perform public.conf_repondre((e1 ->> 'jeton')::uuid, 3::smallint, 0::smallint, true); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  rap := rap || case when msg = 'Question inconnue.' then 'OK 6 : question hors liste refusée' else 'ÉCHEC 6 : ' || msg end || E'\n';

  -- 3. côté enseignant : suivi, pas de pilotage ni de correction à la maison
  perform set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated')::text, true);
  r := public.conf_maison_liste();
  rap := rap || case when jsonb_array_length(r) = 1 and (r -> 0 ->> 'nb_eleves')::int = 2 and (r -> 0 ->> 'nb_termines')::int = 0
                then 'OK 7 : liste à la maison (2 élèves, 0 ont fini)' else 'ÉCHEC 7 : ' || r::text end || E'\n';
  begin perform public.conf_piloter(m, 0::smallint, true); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  rap := rap || case when msg like 'Préparation introuvable%' then 'OK 8a : pas de pilotage à la maison' else 'ÉCHEC 8a : ' || msg end || E'\n';
  begin perform public.conf_corriger(m, 0::smallint, true); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  rap := rap || case when msg like 'Préparation introuvable%' then 'OK 8b : pas de correction affichée à la maison' else 'ÉCHEC 8b : ' || msg end || E'\n';
  perform set_config('request.jwt.claims', json_build_object('role', 'anon')::text, true);
  perform public.conf_repondre((e1 ->> 'jeton')::uuid, 1::smallint, 0::smallint, true);
  perform set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated')::text, true);
  r := public.conf_etat(m);
  rap := rap || case when (r ->> 'nb_termines')::int = 1 and r ->> 'mode' = 'maison' and (r -> 'stats' -> 2 -> 'rep' ->> 3)::int = 1
                then 'OK 9 : état (1 élève a fini, totaux justes)' else 'ÉCHEC 9 : ' || r::text end || E'\n';

  -- 4. les numéros des élèves à la maison ne sont pas effacés au bout de 24 h
  update public.conf_invites set cree_le = now() - interval '2 days' where seance_id = m;
  perform public.conf_purge();
  rap := rap || case when (select count(*) from public.conf_invites where seance_id = m) = 2 then 'OK 10 : purge : numéros gardés tant que la préparation est ouverte' else 'ÉCHEC 10' end || E'\n';

  -- 5. date limite passée : plus de réponses ni de nouveaux élèves
  update public.conf_seances set limite = now() - interval '1 minute' where id = m;
  perform set_config('request.jwt.claims', json_build_object('role', 'anon')::text, true);
  begin perform public.conf_repondre((e1 ->> 'jeton')::uuid, 1::smallint, 1::smallint, true); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  rap := rap || case when msg like 'La date limite est passée%' then 'OK 11a : réponse refusée après la date limite' else 'ÉCHEC 11a : ' || msg end || E'\n';
  begin perform public.conf_rejoindre(cm); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  rap := rap || case when msg like 'La date limite de ce questionnaire est passée%' then 'OK 11b : nouvel élève refusé après la date limite' else 'ÉCHEC 11b : ' || msg end || E'\n';

  -- 6. clôture par l'enseignant : bilan « maison », élèves comptés = ceux qui ont répondu
  perform set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated')::text, true);
  perform public.conf_prolonger(m, auj + 3);
  rap := rap || case when (select limite > now() from public.conf_seances where id = m) then 'OK 12 : date limite repoussée' else 'ÉCHEC 12' end || E'\n';
  b := public.conf_cloturer(m, '["Pourquoi ?"]'::jsonb);
  rap := rap || case when (select mode = 'maison' and nb_eleves = 1 and questions_classe = '["Pourquoi ?"]'::jsonb from public.conf_bilans where id = b)
                and not exists (select 1 from public.conf_reponses where seance_id = m) and not (select active from public.conf_seances where id = m)
                then 'OK 13 : bilan « maison » créé (1 élève compté), réponses effacées' else 'ÉCHEC 13' end || E'\n';

  -- 7. oubli de l'enseignant : bilan automatique 3 jours après la date limite
  r := public.conf_creer_maison('zz oubli', qs, auj); m2 := (r ->> 'id')::uuid;
  perform set_config('request.jwt.claims', json_build_object('role', 'anon')::text, true);
  e1 := public.conf_rejoindre(r ->> 'code');
  perform public.conf_repondre((e1 ->> 'jeton')::uuid, 0::smallint, 0::smallint, true);
  update public.conf_seances set limite = now() - interval '4 days' where id = m2;
  perform public.conf_purge();
  rap := rap || case when not (select active from public.conf_seances where id = m2)
                and exists (select 1 from public.conf_bilans where prof_id = P and classe = 'zz oubli' and mode = 'maison' and nb_eleves = 1)
                and not exists (select 1 from public.conf_reponses where seance_id = m2)
                then 'OK 14 : bilan créé automatiquement, réponses effacées' else 'ÉCHEC 14' end || E'\n';

  -- 8. le mode en classe n'a pas changé
  ec := public.conf_rejoindre(ccl);
  r := public.conf_courante((ec ->> 'jeton')::uuid);
  rap := rap || case when r ->> 'mode' is null and r -> 'question' = 'null'::jsonb and ec ->> 'mode' = 'classe' then 'OK 15a : en classe, l''élève attend la 1re question' else 'ÉCHEC 15a : ' || r::text end || E'\n';
  perform set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated')::text, true);
  perform public.conf_piloter(cl, 1::smallint, true);
  perform set_config('request.jwt.claims', json_build_object('role', 'anon')::text, true);
  begin perform public.conf_repondre((ec ->> 'jeton')::uuid, 0::smallint, 0::smallint, true); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  perform public.conf_repondre((ec ->> 'jeton')::uuid, 1::smallint, 1::smallint, false);
  rap := rap || case when msg like 'Cette question n''est pas (ou plus) ouverte%' and (select count(*) from public.conf_reponses where seance_id = cl) = 1
                then 'OK 15b : en classe, seule la question affichée est acceptée' else 'ÉCHEC 15b : ' || msg end || E'\n';
  perform set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated')::text, true);
  b := public.conf_cloturer(cl, '[]'::jsonb);
  rap := rap || case when (select mode = 'classe' and nb_eleves = 1 from public.conf_bilans where id = b) then 'OK 16 : bilan « classe » comme avant' else 'ÉCHEC 16' end || E'\n';

  raise exception 'BILAN :%', E'\n' || rap;
end $$;
