-- Test du script 52. Tout est créé puis ANNULÉ : le message d'erreur final contient le bilan.
do $$
declare
  P uuid := gen_random_uuid(); P2 uuid := gen_random_uuid(); E1 uuid := gen_random_uuid();
  C uuid := gen_random_uuid();
  an int := extract(year from public.prochaine_purge())::int;
  rap text := ''; n int; v int;
begin
  insert into auth.users (id, aud, role, email) select u, 'authenticated', 'authenticated', u::text || '@test.invalid' from unnest(array[P, P2, E1]) u;
  insert into public.professeurs (user_id, nom) values (P, 'Prof P'), (P2, 'Prof P2');
  insert into public.classes (id, prof_id, nom, prefixe) values (C, P, 'zz-test', 'zzt');
  insert into public.eleves (user_id, classe_id, identifiant) values (E1, C, 'zzt-01');

  rap := rap || case when public.prochaine_purge() >= date '2027-09-01' and extract(month from public.prochaine_purge()) = 9 and extract(day from public.prochaine_purge()) = 1
                     then 'OK prochaine purge = ' || public.prochaine_purge() else 'FAIL prochaine purge : ' || public.prochaine_purge() end || E'\n';

  -- le professeur de la classe la conserve pour la prochaine purge
  perform set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated')::text, true);
  set local role authenticated;
  update public.classes set conservee_purge = an where id = C;
  reset role;
  select conservee_purge into v from public.classes where id = C;
  rap := rap || case when v = an then 'OK le professeur conserve sa classe' else 'FAIL conservation : ' || coalesce(v::text, 'null') end || E'\n';

  -- une année plus lointaine est refusée
  set local role authenticated;
  begin update public.classes set conservee_purge = an + 3 where id = C; rap := rap || 'FAIL conservation pour ' || (an + 3) || ' acceptée' || E'\n';
  exception when others then rap := rap || 'OK année lointaine refusée' || E'\n'; end;
  -- annuler
  update public.classes set conservee_purge = null where id = C;
  reset role;
  select conservee_purge into v from public.classes where id = C;
  rap := rap || case when v is null then 'OK annulation' else 'FAIL annulation' end || E'\n';

  -- un autre professeur (sans partage) ne touche pas la classe
  perform set_config('request.jwt.claims', json_build_object('sub', P2, 'role', 'authenticated')::text, true);
  set local role authenticated;
  update public.classes set conservee_purge = an where id = C;
  get diagnostics n = row_count;
  reset role;
  rap := rap || case when n = 0 then 'OK autre professeur sans effet' else 'FAIL autre professeur a modifié la classe' end || E'\n';

  -- un élève ne touche pas sa classe
  perform set_config('request.jwt.claims', json_build_object('sub', E1, 'role', 'authenticated')::text, true);
  set local role authenticated;
  begin
    update public.classes set conservee_purge = an where id = C;
    get diagnostics n = row_count;
    rap := rap || case when n = 0 then 'OK élève sans effet' else 'FAIL élève a modifié sa classe' end || E'\n';
  exception when others then rap := rap || 'OK élève refusé' || E'\n'; end;
  reset role;

  -- « classe sur deux ans » : le professeur la coche ; « jamais_purgee » lui reste interdit ; l'élève n'a aucun effet
  perform set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated')::text, true);
  set local role authenticated;
  update public.classes set deux_ans = true where id = C;
  begin update public.classes set jamais_purgee = true where id = C; rap := rap || 'FAIL prof modifie jamais_purgee' || E'\n';
  exception when others then rap := rap || 'OK jamais_purgee interdit au prof' || E'\n'; end;
  reset role;
  rap := rap || case when (select deux_ans from public.classes where id = C) then 'OK prof coche deux ans' else 'FAIL deux ans' end || E'\n';
  perform set_config('request.jwt.claims', json_build_object('sub', E1, 'role', 'authenticated')::text, true);
  set local role authenticated;
  begin update public.classes set deux_ans = false where id = C; get diagnostics n = row_count;
    rap := rap || case when n = 0 then 'OK élève sans effet sur deux ans' else 'FAIL élève modifie deux ans' end || E'\n';
  exception when others then rap := rap || 'OK élève refusé sur deux ans' || E'\n'; end;
  reset role;

  raise exception E'BILAN (tout est annulé)\n%', rap;
end $$;
