-- Test du script 59. Tout est créé puis ANNULÉ : le message d'erreur final contient le bilan (« BILAN : », tout doit être OK).
-- La séance de l'essai est fictive (créée puis annulée) : aucune vraie séance, aucun vrai élève n'est touché.
do $$
declare
  rap text := ''; i int; n bigint; msg text; r jsonb; sid uuid; code text; fausx text; statut text; prof uuid;
begin
  select user_id into prof from public.professeurs limit 1;
  insert into public.direct_seances (prof_id, titre, active, avec_code) values (prof, 'zz séance de test', true, true) returning id into sid;
  select s.code into code from public.direct_seances s where s.id = sid;
  fausx := case when code = '000000' then '000001' else '000000' end;
  delete from public.direct_codes_faux;

  -- 1. Code juste : accepté, jeton reçu, rien de noté
  perform set_config('request.headers', '{"cf-connecting-ip": "10.0.0.1"}', true);
  r := public.direct_rejoindre(code);
  rap := rap || case when r ? 'jeton' and (select count(*) from public.direct_codes_faux) = 0 then 'OK 1 : code juste accepté, rien de noté' else 'ÉCHEC 1 : ' || r::text end || E'\n';

  -- 2. Code faux (6 chiffres) : même message qu'avant, réponse « 400 », et l'essai est noté
  perform set_config('response.status', '', true);
  r := public.direct_rejoindre(fausx);
  statut := current_setting('response.status', true);
  rap := rap || case when r ->> 'message' = 'Aucune séance ouverte avec ce code. Vérifie le code affiché au tableau.' and statut = '400' and (select count(*) from public.direct_codes_faux) = 1
                then 'OK 2 : code faux → message habituel, réponse 400, essai noté' else 'ÉCHEC 2 : ' || r::text || ' / ' || coalesce(statut, 'NULL') end || E'\n';

  -- 3. Longueur incorrecte : erreur comme avant, non noté
  begin perform public.direct_rejoindre('12345'); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  rap := rap || case when msg = 'Le code compte 6 chiffres.' and (select count(*) from public.direct_codes_faux) = 1 then 'OK 3 : 5 chiffres → message habituel, non noté' else 'ÉCHEC 3 : ' || msg end || E'\n';

  -- 4. UNE CLASSE DE 35 depuis le même wifi, code mal recopié du tableau (3 essais chacun = 105 codes faux), puis le bon code : tout passe
  delete from public.direct_codes_faux;
  for i in 1..105 loop perform public.direct_rejoindre('55' || lpad(i::text, 4, '0')); end loop;
  n := 0;
  for i in 1..35 loop r := public.direct_rejoindre(code); if r ? 'jeton' then n := n + 1; end if; end loop;
  rap := rap || case when n = 35 then 'OK 4 : classe de 35 (105 codes faux) puis le bon code : 35 élèves entrent' else 'ÉCHEC 4 : ' || n || ' entrés' end || E'\n';

  -- 5. Un tireur de codes : au 201e faux en 10 minutes, tout est bloqué depuis ce réseau, même le bon code
  delete from public.direct_codes_faux;
  perform set_config('request.headers', '{"cf-connecting-ip": "10.0.0.9", "x-forwarded-for": "1.1.1.1, 10.0.0.9"}', true);
  for i in 1..200 loop perform public.direct_rejoindre('66' || lpad(i::text, 4, '0')); end loop;
  begin perform public.direct_rejoindre(fausx); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  rap := rap || case when msg like 'Trop de codes essayés%' then 'OK 5a : 201e code faux refusé (blocage)' else 'ÉCHEC 5a : ' || msg end || E'\n';
  begin r := public.direct_rejoindre(code); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  rap := rap || case when msg like 'Trop de codes essayés%' then 'OK 5b : même le bon code est refusé depuis ce réseau' else 'ÉCHEC 5b : ' || msg end || E'\n';

  -- 6. Un autre réseau n'est pas gêné
  perform set_config('request.headers', '{"cf-connecting-ip": "10.0.0.77"}', true);
  r := public.direct_rejoindre(code);
  rap := rap || case when r ? 'jeton' then 'OK 6 : un autre réseau entre normalement' else 'ÉCHEC 6' end || E'\n';

  -- 7. Falsifier l'en-tête « x-forwarded-for » ne contourne pas le blocage (l'adresse de Cloudflare prime, sinon la dernière du chemin)
  perform set_config('request.headers', '{"cf-connecting-ip": "10.0.0.9", "x-forwarded-for": "8.8.8.8, 10.0.0.9"}', true);
  begin perform public.direct_rejoindre(fausx); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  rap := rap || case when msg like 'Trop de codes essayés%' then 'OK 7a : adresse inventée dans x-forwarded-for sans effet (adresse Cloudflare)' else 'ÉCHEC 7a : ' || msg end || E'\n';
  perform set_config('request.headers', '{"x-forwarded-for": "8.8.8.8, 10.0.0.9"}', true);   -- sans Cloudflare : dernière adresse = 10.0.0.9 (même empreinte que ci-dessus ? non : source différente mais même adresse)
  begin perform public.direct_rejoindre(fausx); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  rap := rap || case when msg like 'Trop de codes essayés%' then 'OK 7b : sans Cloudflare, la dernière adresse du chemin est utilisée' else 'ÉCHEC 7b : ' || msg end || E'\n';

  -- 8. Le blocage se lève : essais de plus de 10 minutes ne comptent plus
  update public.direct_codes_faux set cree_le = now() - interval '11 minutes';
  perform set_config('request.headers', '{"cf-connecting-ip": "10.0.0.9"}', true);
  r := public.direct_rejoindre(code);
  rap := rap || case when r ? 'jeton' then 'OK 8 : après 10 minutes, le réseau est de nouveau accepté' else 'ÉCHEC 8' end || E'\n';

  -- 9. Plafond sur 24 h : 1 000 codes faux
  delete from public.direct_codes_faux;
  insert into public.direct_codes_faux (cle, source, cree_le)
    select (select cle from public.direct_cle_appelant()), 'cf', now() - interval '3 hours' from generate_series(1, 1000);
  begin r := public.direct_rejoindre(code); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  rap := rap || case when msg like 'Trop de codes essayés%' then 'OK 9a : 1 000 codes faux sur 24 h → blocage' else 'ÉCHEC 9a : ' || msg end || E'\n';
  update public.direct_codes_faux set cree_le = now() - interval '25 hours';
  r := public.direct_rejoindre(code);
  rap := rap || case when r ? 'jeton' and (select count(*) from public.direct_codes_faux) = 0 then 'OK 9b : les essais de plus de 24 h sont effacés' else 'ÉCHEC 9b' end || E'\n';

  -- 10. Sans aucun en-tête (appel direct) : fonctionne, avec la clé « inconnu »
  perform set_config('request.headers', '', true);
  r := public.direct_rejoindre(fausx);
  rap := rap || case when (select source from public.direct_codes_faux order by id desc limit 1) = 'inconnu' then 'OK 10 : sans en-tête, ça fonctionne' else 'ÉCHEC 10' end || E'\n';

  raise exception E'BILAN :\n%', rap;
end $$;
