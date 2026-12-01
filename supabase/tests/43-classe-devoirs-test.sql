-- Test du script 43 (à lancer dans Supabase → SQL Editor). Tout est créé puis ANNULÉ : le message d'erreur final contient le bilan.
do $$
declare
  P uuid := gen_random_uuid(); Q uuid := gen_random_uuid(); E1 uuid := gen_random_uuid(); E2 uuid := gen_random_uuid(); E3 uuid := gen_random_uuid(); X uuid := gen_random_uuid();
  C uuid := gen_random_uuid(); C2 uuid := gen_random_uuid();
  S1 uuid; S2 uuid; S3 uuid; D uuid; DL uuid; DC uuid; DM uuid; r jsonb; cop uuid; com uuid; rap text := '';
begin
  insert into auth.users (id, aud, role, email) select u, 'authenticated', 'authenticated', u::text || '@test.invalid' from unnest(array[P, Q, E1, E2, E3, X]) u;
  insert into public.professeurs (user_id, nom) values (P, 'Prof P'), (Q, 'Prof Q');
  insert into public.classes (id, prof_id, nom, prefixe) values (C, P, 'zz-test', 'zzt'), (C2, Q, 'zz-test2', 'zzu');
  insert into public.eleves (user_id, classe_id, identifiant) values (E1, C, 'zzt-01'), (E2, C, 'zzt-02'), (E3, C, 'zzt-03'), (X, C2, 'zzu-01');

  perform set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated')::text, true);
  S1 := public.grapheur_creer('Énoncé', '{"a":1}', 'texte');
  S2 := public.grapheur_creer('Tableau à compléter', '{"b":1}', 'tableur');
  S3 := public.grapheur_creer('Mur commun', '{"c":1}', 'texte');
  D := public.cours_devoir_creer(C, 'TP titrage', 'Lisez puis complétez', now() + interval '2 days', array[E1, E2]);
  DL := public.cours_doc_ajouter(D, S1, 'lecture'); DC := public.cours_doc_ajouter(D, S2, 'copie'); DM := public.cours_doc_ajouter(D, S3, 'commun');
  rap := rap || format(E'\nbrouillon : commun pas encore créé = %s', (select commun is null from public.cours_devoir_docs where id = DM));

  perform set_config('request.jwt.claims', json_build_object('sub', E1, 'role', 'authenticated')::text, true);
  rap := rap || format(E'\nbrouillon invisible pour E1 = %s', jsonb_array_length(public.cours_devoirs_eleve()) = 0);

  perform set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated')::text, true);
  perform public.cours_devoir_publier(D, true);
  select commun into com from public.cours_devoir_docs where id = DM;
  rap := rap || format(E'\npublié : commun créé avec 2 invités = %s', com is not null and (select count(*) from public.grapheur_invites where espace = com) = 2);
  rap := rap || format(E'\nprof : 1 devoir, 2 élèves = %s', (select eleves = 2 and jsonb_array_length(docs) = 3 from public.cours_devoirs_prof(C)));

  perform set_config('request.jwt.claims', json_build_object('sub', E3, 'role', 'authenticated')::text, true);
  rap := rap || format(E'\nE3 non ciblé : rien = %s ; ne lit pas l''énoncé = %s', jsonb_array_length(public.cours_devoirs_eleve()) = 0, public.grapheur_lire(S1) is null);
  begin perform public.cours_doc_ouvrir(DC); rap := rap || E'\nÉCHEC E3 ouvre une copie'; exception when others then rap := rap || E'\nE3 ne peut pas ouvrir = true'; end;

  perform set_config('request.jwt.claims', json_build_object('sub', X, 'role', 'authenticated')::text, true);
  rap := rap || format(E'\nX autre classe : rien = %s', jsonb_array_length(public.cours_devoirs_eleve()) = 0);

  perform set_config('request.jwt.claims', json_build_object('sub', E1, 'role', 'authenticated')::text, true);
  r := public.cours_devoirs_eleve();
  rap := rap || format(E'\nE1 : 1 devoir à 3 documents = %s', jsonb_array_length(r) = 1 and jsonb_array_length(r->0->'docs') = 3);
  r := public.cours_doc_ouvrir(DL);
  rap := rap || format(E'\nlecture : source + lecture seule = %s', (r->>'espace')::uuid = S1 and (r->>'lecture_seule')::boolean);
  rap := rap || format(E'\nlecture : grapheur_lire lecture_seule = %s', (public.grapheur_lire(S1)->>'lecture_seule')::boolean);
  begin perform public.grapheur_ecrire(S1, 1, '{"pirate":1}'); rap := rap || E'\nÉCHEC E1 écrit dans l''énoncé'; exception when others then rap := rap || E'\nlecture : écriture refusée = true'; end;
  r := public.cours_doc_ouvrir(DC); cop := (r->>'espace')::uuid;
  rap := rap || format(E'\ncopie : créée à moi, contenu du prof = %s', (select proprietaire = E1 and etat = '{"b":1}'::jsonb from public.grapheur_espaces where id = cop));
  rap := rap || format(E'\ncopie : rouvrir donne la même = %s', (public.cours_doc_ouvrir(DC)->>'espace')::uuid = cop);
  rap := rap || format(E'\ncopie : écriture ok = %s', (public.grapheur_ecrire(cop, 1, '{"b":2}')->>'ok')::boolean);
  rap := rap || format(E'\ncommun : même document = %s ; écriture ok = %s', (public.cours_doc_ouvrir(DM)->>'espace')::uuid = com, (public.grapheur_ecrire(com, 1, '{"c":2}')->>'ok')::boolean);
  begin perform public.grapheur_retirer(com); rap := rap || E'\nÉCHEC E1 quitte le commun'; exception when others then rap := rap || E'\ncommun : quitter refusé = true'; end;
  begin perform public.grapheur_inviter(cop, 'zzt-02'); rap := rap || E'\nÉCHEC E1 partage sa copie'; exception when others then rap := rap || E'\ncopie : partage refusé = true'; end;
  rap := rap || format(E'\nMes documents : copie rangée dans « devoir » = %s', (select devoir from public.grapheur_documents('tableur') where id = cop));
  rap := rap || format(E'\ngrapheur_lire copie : infos du devoir = %s', public.grapheur_lire(cop)->'cours'->>'titre' = 'TP titrage');
  perform public.cours_rendre(D, true);
  begin perform public.grapheur_ecrire(cop, 2, '{"b":3}'); rap := rap || E'\nÉCHEC copie rendue modifiable'; exception when others then rap := rap || E'\nrendu : copie verrouillée = true'; end;

  perform set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated')::text, true);
  r := public.cours_devoir_detail(D);
  rap := rap || format(E'\nfiche prof : 2 élèves, copie et rendu de E1 visibles = %s',
    jsonb_array_length(r->'eleves') = 2 and (select (e->'copies'->(DC::text)->>'id')::uuid = cop and e->>'rendu_le' is not null from jsonb_array_elements(r->'eleves') e where e->>'identifiant' = 'zzt-01'));
  rap := rap || format(E'\nprof lit la copie = %s', public.grapheur_lire(cop) is not null);
  rap := rap || format(E'\nremarque sur la copie = %s', public.grapheur_remarque_ajouter(cop, 'B2', 'Unité ?') is not null);
  perform public.cours_retour(D, E1, 'Revoir la question 2', 'B', true);
  rap := rap || format(E'\nrenvoyé : copie rouverte = %s', (select rendu_le is null from public.grapheur_espaces where id = cop));
  begin perform public.cours_doc_mode(DC, 'lecture'); rap := rap || E'\nÉCHEC mode changé malgré une copie'; exception when others then rap := rap || E'\nmode figé après copie = true'; end;
  begin perform public.cours_devoir_publier(D, false); rap := rap || E'\nÉCHEC retour en brouillon'; exception when others then rap := rap || E'\nbrouillon refusé après début = true'; end;
  perform public.cours_devoir_modifier(D, 'TP titrage', 'Lisez puis complétez', null, null);
  rap := rap || format(E'\ntoute la classe : 3 invités au commun = %s', (select count(*) from public.grapheur_invites where espace = com) = 3);
  perform public.grapheur_ecrire(S1, 1, '{"a":2}');

  perform set_config('request.jwt.claims', json_build_object('sub', E1, 'role', 'authenticated')::text, true);
  rap := rap || format(E'\nlecture toujours à jour = %s', public.grapheur_lire(S1)->'etat' = '{"a":2}'::jsonb);
  r := public.cours_devoirs_eleve();
  rap := rap || format(E'\nE1 voit retour et niveau = %s', r->0->>'niveau' = 'B' and r->0->>'retour' like 'Revoir%');
  perform public.cours_rendre(D, true);

  perform set_config('request.jwt.claims', json_build_object('sub', Q, 'role', 'authenticated')::text, true);
  rap := rap || format(E'\nautre prof : pas de fiche = %s', public.cours_devoir_detail(D) is null);
  begin perform public.cours_doc_retirer(DC); rap := rap || E'\nÉCHEC autre prof retire un doc'; exception when others then rap := rap || E'\nautre prof : refusé = true'; end;

  perform set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated')::text, true);
  perform public.cours_retour(D, E1, 'Bien', 'A', false);
  perform set_config('request.jwt.claims', json_build_object('sub', E1, 'role', 'authenticated')::text, true);
  begin perform public.cours_rendre(D, false); rap := rap || E'\nÉCHEC annulation après réponse'; exception when others then rap := rap || E'\nannulation refusée après réponse = true'; end;

  perform set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated')::text, true);
  perform public.cours_devoir_supprimer(D);
  rap := rap || format(E'\nsuppression du devoir : la copie de E1 reste = %s', (select devoir_doc is null and rendu_le is null from public.grapheur_espaces where id = cop));

  raise exception 'BILAN (tout est annulé) :%', rap;
end $$;
