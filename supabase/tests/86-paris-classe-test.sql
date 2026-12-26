-- Test du script 86 (paris de la classe superposés, sans noms).
-- À lancer APRÈS le script 86, ou dans le MÊME appel juste après lui (alors rien n'est appliqué). Tout est ANNULÉ :
-- le message d'erreur final contient le bilan. Comptes fictifs (@test.invalid), jamais les vraies classes.
do $$
declare
  p1 uuid := gen_random_uuid(); p2 uuid := gen_random_uuid(); p3 uuid := gen_random_uuid();   -- p1 propriétaire de ca, p3 co-professeur, p2 étranger (cb)
  ca uuid := gen_random_uuid(); cb uuid := gen_random_uuid(); s uuid[]; b1 uuid := gen_random_uuid();
  k text := 'zz-test-pari'; plat jsonb; haut jsonb; r jsonb; n int; rap text := ''; refus int := 0; u uuid;
begin
  select array_agg(gen_random_uuid()) into s from generate_series(1, 6);
  select jsonb_agg(1.5) into plat from generate_series(1, 101);
  select jsonb_agg(i) into haut from generate_series(1, 101) i;
  insert into auth.users (id, aud, role, email) select x, 'authenticated', 'authenticated', x::text || '@test.invalid' from unnest(s || array[p1, p2, p3, b1]) x;
  insert into public.professeurs (user_id, nom) values (p1, 'Prof un'), (p2, 'Prof deux'), (p3, 'Prof trois');
  insert into public.classes (id, prof_id, nom, prefixe) values (ca, p1, 'zz-a', 'zza'), (cb, p2, 'zz-b', 'zzb');
  insert into public.classes_profs (classe_id, prof_id) values (ca, p3);
  insert into public.eleves (user_id, classe_id, identifiant) select s[i], ca, 'zza-0' || i from generate_series(1, 6) i;
  insert into public.eleves (user_id, classe_id, identifiant) values (b1, cb, 'zzb-01');
  insert into public.etats_parcours (user_id, cle, etat, maj) values
    (s[1], k, jsonb_build_object('t', haut, 'revele', false), now()), (s[2], k, jsonb_build_object('t', plat, 'revele', true), now()),
    (s[3], k, jsonb_build_object('t', haut #- '{0}', 'revele', false), now()),                          -- incomplet
    (s[4], k, jsonb_build_object('t', jsonb_set(haut, '{4}', 'null'), 'revele', false), now()),         -- un trou
    (s[5], k, '{"t": "texte", "revele": true}', now()),                                                 -- mal formé
    (b1, k, jsonb_build_object('t', plat), now()),
    (s[1], 'zz-secret', '{"etape": 4}', now());

  perform set_config('request.jwt.claims', json_build_object('sub', p1, 'role', 'authenticated')::text, true);
  r := public.paris_classe(ca, k);
  rap := rap || E'\n' || case when r = '{"eleves": 6, "recus": 2, "traces": []}' then 'OK' else 'ÉCHEC ' || r::text end || ' 1 : 2 paris valides sur 5 lignes ; moins de 3 : aucun tracé donné';
  insert into public.etats_parcours (user_id, cle, etat, maj) values (s[6], k, jsonb_build_object('t', null, 'revele', false, 'premier', plat), now() - interval '3 days');
  r := public.paris_classe(ca, k);
  rap := rap || E'\n' || case when (r->>'recus')::int = 3 and (select count(*) from jsonb_array_elements(r->'traces') x where x = plat) = 2 and (select count(*) from jsonb_array_elements(r->'traces') x where x = haut) = 1 then 'OK' else 'ÉCHEC' end || ' 2 : premier pari gardé même si l''élève efface ; 3 tracés';
  select count(*) into n from jsonb_object_keys(r);
  rap := rap || E'\n' || case when n = 3 and not exists (select 1 from unnest(s) x where r::text like '%' || x::text || '%') then 'OK' else 'ÉCHEC' end || ' 3 : ni identifiant ni autre champ dans la réponse';
  r := public.paris_classe(ca, k, now() - interval '1 day');
  rap := rap || E'\n' || case when (r->>'recus')::int = 2 then 'OK' else 'ÉCHEC' end || ' 4 : filtre « aujourd''hui »';
  begin perform public.paris_classe(ca, 'zz-secret'); exception when sqlstate 'P0001' then refus := refus + 1; end;
  rap := rap || E'\n' || case when refus = 1 then 'OK' else 'ÉCHEC' end || ' 5 : un autre parcours est refusé';
  perform set_config('request.jwt.claims', json_build_object('sub', p3, 'role', 'authenticated')::text, true);
  rap := rap || E'\n' || case when (public.paris_classe(ca, k)->>'recus')::int = 3 then 'OK' else 'ÉCHEC' end || ' 6 : co-professeur accepté';
  refus := 0;
  foreach u in array array[p2, s[1], gen_random_uuid()] loop
    perform set_config('request.jwt.claims', json_build_object('sub', u, 'role', 'authenticated')::text, true);
    begin perform public.paris_classe(ca, k); exception when sqlstate 'P0001' then refus := refus + 1; end;
  end loop;
  rap := rap || E'\n' || case when refus = 3 then 'OK' else 'ÉCHEC' end || ' 7 : autre professeur, élève de la classe et inconnu refusés';
  rap := rap || E'\n' || case when not has_function_privilege('anon', 'public.paris_classe(uuid,text,timestamptz)', 'execute') and has_function_privilege('authenticated', 'public.paris_classe(uuid,text,timestamptz)', 'execute')
    and not has_function_privilege('authenticated', 'public.pari_valide(jsonb)', 'execute') then 'OK' else 'ÉCHEC' end || ' 8 : visiteur sans compte exclu';
  perform set_config('request.jwt.claims', json_build_object('sub', p1, 'role', 'authenticated')::text, true);
  execute 'set local role authenticated';
  select count(*) into n from public.etats_parcours;
  rap := rap || E'\n' || case when n = 0 and (public.paris_classe(ca, k)->>'recus')::int = 3 then 'OK' else 'ÉCHEC' end || ' 9 : la table reste illisible directement pour le professeur, la fonction répond';
  execute 'reset role';
  raise exception 'BILAN (tout est annulé) :%', rap;
end $$;
