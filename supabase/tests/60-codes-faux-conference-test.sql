-- Test du script 60. Tout est créé puis ANNULÉ : le message d'erreur final contient le bilan (« BILAN : », tout doit être OK).
-- La séance de l'essai est fictive : aucune vraie préparation, aucun vrai élève n'est touché.
do $$
declare
  rap text := ''; i int; n bigint; msg text; r jsonb; sid uuid; ccode text := '000001'; fausx text := '000002'; statut text; prof uuid;
begin
  select user_id into prof from public.professeurs limit 1;
  if exists (select 1 from public.conf_seances s0 where s0.code = ccode and s0.active) then ccode := '000003'; fausx := '000004'; end if;   -- codes d'essai jamais utilisés par une vraie préparation
  insert into public.conf_seances (prof_id, classe, questions, code, active) values (prof, 'zz classe de test', '[]'::jsonb, ccode, true) returning id into sid;
  delete from public.conf_codes_faux;

  perform set_config('request.headers', '{"cf-connecting-ip": "10.0.0.1"}', true);
  r := public.conf_rejoindre(ccode);
  rap := rap || case when r ? 'jeton' and (select count(*) from public.conf_codes_faux) = 0 then 'OK 1 : code juste accepté, rien de noté' else 'ÉCHEC 1 : ' || r::text end || E'\n';

  perform set_config('response.status', '', true);
  r := public.conf_rejoindre(fausx);
  statut := current_setting('response.status', true);
  rap := rap || case when r ->> 'message' = 'Aucune préparation ouverte avec ce code. Vérifie le code affiché au tableau.' and statut = '400' and (select count(*) from public.conf_codes_faux) = 1
                then 'OK 2 : code faux → message habituel, réponse 400, essai noté' else 'ÉCHEC 2 : ' || r::text || ' / ' || coalesce(statut, 'NULL') end || E'\n';

  begin perform public.conf_rejoindre('12345'); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  rap := rap || case when msg = 'Le code compte 6 chiffres.' and (select count(*) from public.conf_codes_faux) = 1 then 'OK 3 : 5 chiffres → message habituel, non noté' else 'ÉCHEC 3 : ' || msg end || E'\n';

  delete from public.conf_codes_faux;
  for i in 1..105 loop perform public.conf_rejoindre('55' || lpad(i::text, 4, '0')); end loop;
  n := 0;
  for i in 1..35 loop r := public.conf_rejoindre(ccode); if r ? 'jeton' then n := n + 1; end if; end loop;
  rap := rap || case when n = 35 then 'OK 4 : classe de 35 (105 codes faux) puis le bon code : 35 élèves entrent' else 'ÉCHEC 4 : ' || n || ' entrés' end || E'\n';

  delete from public.conf_codes_faux;
  perform set_config('request.headers', '{"cf-connecting-ip": "10.0.0.9", "x-forwarded-for": "1.1.1.1, 10.0.0.9"}', true);
  for i in 1..200 loop perform public.conf_rejoindre('66' || lpad(i::text, 4, '0')); end loop;
  begin perform public.conf_rejoindre(fausx); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  rap := rap || case when msg like 'Trop de codes essayés%' then 'OK 5a : 201e code faux refusé (blocage)' else 'ÉCHEC 5a : ' || msg end || E'\n';
  begin r := public.conf_rejoindre(ccode); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  rap := rap || case when msg like 'Trop de codes essayés%' then 'OK 5b : même le bon code est refusé depuis ce réseau' else 'ÉCHEC 5b : ' || msg end || E'\n';

  perform set_config('request.headers', '{"cf-connecting-ip": "10.0.0.77"}', true);
  r := public.conf_rejoindre(ccode);
  rap := rap || case when r ? 'jeton' then 'OK 6 : un autre réseau entre normalement' else 'ÉCHEC 6' end || E'\n';

  update public.conf_codes_faux set cree_le = now() - interval '11 minutes';
  perform set_config('request.headers', '{"cf-connecting-ip": "10.0.0.9"}', true);
  r := public.conf_rejoindre(ccode);
  rap := rap || case when r ? 'jeton' then 'OK 8 : après 10 minutes, le réseau est de nouveau accepté' else 'ÉCHEC 8' end || E'\n';

  raise exception E'BILAN :\n%', rap;
end $$;
