-- Test du script 96 (groupes d'une classe). À lancer APRÈS le script 96, ou dans le MÊME appel juste après lui (alors rien
-- n'est appliqué). Tout est ANNULÉ : le message d'erreur final contient le bilan. Comptes fictifs seulement.
do $$
declare
  p1 uuid := gen_random_uuid(); p2 uuid := gen_random_uuid(); s1 uuid := gen_random_uuid();
  ca uuid := gen_random_uuid(); g uuid; n int; rap text := ''; refuse boolean;
begin
  insert into auth.users (id, aud, role, email) select u, 'authenticated', 'authenticated', u::text || '@test.invalid' from unnest(array[p1, p2, s1]) u;
  insert into public.professeurs (user_id, nom) values (p1, 'Prof un'), (p2, 'Prof deux');
  insert into public.classes (id, prof_id, nom, prefixe) values (ca, p1, 'zz-groupes', 'zzgrp');
  insert into public.eleves (user_id, classe_id, identifiant) values (s1, ca, 'zzgrp-01');

  perform set_config('request.jwt.claims', json_build_object('sub', p1, 'role', 'authenticated')::text, true);
  set local role authenticated;
  insert into public.classe_groupes (classe_id, nom, membres) values (ca, 'TP 1', array[s1]) returning id into g;
  update public.classe_groupes set nom = 'Groupe A' where id = g;
  select count(*) into n from public.classe_groupes where classe_id = ca;
  rap := rap || ' | le professeur crée, renomme et lit : ' || case when n = 1 then 'OK' else 'ÉCHEC' end;

  perform set_config('request.jwt.claims', json_build_object('sub', p2, 'role', 'authenticated')::text, true);
  select count(*) into n from public.classe_groupes where classe_id = ca;
  rap := rap || ' | un autre professeur ne voit rien : ' || case when n = 0 then 'OK' else 'ÉCHEC' end;
  refuse := false;
  begin insert into public.classe_groupes (classe_id, nom) values (ca, 'intrus'); exception when others then refuse := true; end;
  rap := rap || ' | un autre professeur ne peut pas écrire : ' || case when refuse then 'OK' else 'ÉCHEC' end;

  perform set_config('request.jwt.claims', json_build_object('sub', s1, 'role', 'authenticated')::text, true);
  select count(*) into n from public.classe_groupes;
  rap := rap || ' | un élève ne voit rien : ' || case when n = 0 then 'OK' else 'ÉCHEC' end;

  perform set_config('request.jwt.claims', '', true);
  set local role anon;
  refuse := false;
  begin select count(*) into n from public.classe_groupes; exception when insufficient_privilege then refuse := true; end;
  rap := rap || ' | un visiteur est refusé : ' || case when refuse then 'OK' else 'ÉCHEC' end;

  reset role;
  delete from public.classes where id = ca;
  select count(*) into n from public.classe_groupes where id = g;
  rap := rap || ' | supprimer la classe supprime ses groupes : ' || case when n = 0 then 'OK' else 'ÉCHEC' end;
  raise exception 'BILAN 96 (tout est annulé)%', rap;
end $$;
