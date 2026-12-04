-- Test du script 58. Tout est créé puis ANNULÉ (rien ne reste, aucune alerte ne part) : le message d'erreur final contient le bilan.
-- Résultat attendu : « BILAN : » suivi de lignes toutes « OK ». Les vrais signalements récents sont mis de côté le temps du test.
do $$
declare
  rap text := ''; i int; n bigint; msg text; ok boolean;
begin
  create temporary table zz_alertes (titre text, texte text) on commit drop;
  -- l'envoi réel vers le téléphone est remplacé par une simple écriture dans une table de test (annulé avec le reste)
  execute $f$ create or replace function public.alerte_ntfy(titre text, texte text, etiquettes text default 'bell') returns void
    language plpgsql security definer set search_path = 'public', 'pg_temp' as $b$ begin insert into pg_temp.zz_alertes values (titre, texte); end $b$ $f$;
  update public.signalements set cree_le = cree_le - interval '30 days' where cree_le > now() - interval '25 hours';
  update storage.objects set created_at = created_at - interval '30 days' where bucket_id = 'signalements' and created_at > now() - interval '25 hours';
  update public.signalements_etat set derniere_alerte = 'epoch', en_attente = 0, plafond_alerte_le = 'epoch' where id = 1;

  -- 1. Cinq signalements d'affilée : une seule alerte immédiate, quatre comptés en attente
  for i in 1..5 loop insert into public.signalements (motif, page, code_exo) values ('bug', '/test', 'ZZ' || i); end loop;
  select count(*) into n from pg_temp.zz_alertes;
  rap := rap || case when n = 1 and (select en_attente from public.signalements_etat) = 4 then 'OK 1 : 5 signalements → 1 alerte, 4 en attente' else 'ÉCHEC 1 : ' || n || ' alertes' end || E'\n';

  -- 2. Le récapitulatif ne part pas avant 10 minutes
  perform public.signalements_alerte_resume();
  select count(*) into n from pg_temp.zz_alertes;
  rap := rap || case when n = 1 then 'OK 2 : pas de récapitulatif avant 10 minutes' else 'ÉCHEC 2 : ' || n end || E'\n';

  -- 3. Après 10 minutes : un récapitulatif, puis plus rien
  update public.signalements_etat set derniere_alerte = now() - interval '11 minutes' where id = 1;
  perform public.signalements_alerte_resume();
  perform public.signalements_alerte_resume();
  select count(*) into n from pg_temp.zz_alertes;
  rap := rap || case when n = 2 and (select en_attente from public.signalements_etat) = 0 then 'OK 3 : un seul récapitulatif après 10 minutes' else 'ÉCHEC 3 : ' || n || ' alertes' end || E'\n';

  -- 4. Un signalement juste après : silencieux (moins de 10 minutes) ; 11 minutes plus tard : alerte immédiate
  insert into public.signalements (motif, page) values ('texte', '/test');
  select count(*) into n from pg_temp.zz_alertes;
  ok := n = 2;
  update public.signalements_etat set derniere_alerte = now() - interval '11 minutes' where id = 1;
  insert into public.signalements (motif, page) values ('texte', '/test');
  select count(*) into n from pg_temp.zz_alertes;
  rap := rap || case when ok and n = 3 then 'OK 4 : silence dans les 10 minutes, alerte immédiate ensuite' else 'ÉCHEC 4 : ' || n end || E'\n';

  -- 5. Plafond de 100 signalements par 24 h : le 101e est refusé (code 54000), un signalement vieux de plus de 24 h ne compte pas
  update public.signalements set cree_le = now() - interval '2 hours' where cree_le > now() - interval '25 hours';
  select count(*) into n from public.signalements where cree_le > now() - interval '24 hours';
  for i in (n + 1)..100 loop insert into public.signalements (motif, page, cree_le) values ('autre', '/test', now() - interval '2 hours'); end loop;
  begin insert into public.signalements (motif, page) values ('bug', '/test'); msg := 'accepté';
  exception when sqlstate '54000' then msg := 'refusé'; end;
  rap := rap || case when msg = 'refusé' then 'OK 5a : 101e signalement du jour refusé' else 'ÉCHEC 5a : ' || msg end || E'\n';
  update public.signalements set cree_le = now() - interval '25 hours' where id = (select min(id) from public.signalements where cree_le > now() - interval '24 hours');
  begin insert into public.signalements (motif, page) values ('bug', '/test'); msg := 'accepté'; exception when sqlstate '54000' then msg := 'refusé'; end;
  rap := rap || case when msg = 'accepté' then 'OK 5b : redevient possible quand un signalement a plus de 24 h' else 'ÉCHEC 5b' end || E'\n';

  -- 6. Images : 60 par 24 h
  update storage.objects set created_at = created_at - interval '30 days' where bucket_id = 'signalements';
  for i in 1..60 loop insert into storage.objects (bucket_id, name, metadata, created_at) values ('signalements', 'zz-' || i, jsonb_build_object('size', 50000), now() - interval '2 hours'); end loop;
  begin insert into storage.objects (bucket_id, name, metadata) values ('signalements', 'zz-nouvelle', '{"size": 50000}'); msg := 'accepté'; exception when sqlstate '54000' then msg := 'refusé'; end;
  rap := rap || case when msg = 'refusé' then 'OK 6a : 61e image du jour refusée' else 'ÉCHEC 6a' end || E'\n';
  begin insert into storage.objects (bucket_id, name, metadata) values ('autre-dossier', 'zz-autre', '{"size": 50000}'); msg := 'accepté'; exception when sqlstate '54000' then msg := 'refusé'; end;
  rap := rap || case when msg = 'accepté' then 'OK 6b : un autre dossier n''est pas concerné' else 'ÉCHEC 6b' end || E'\n';

  -- 7. Taille totale : 100 Mo
  update storage.objects set created_at = now() - interval '30 days', metadata = '{"size": 1}' where bucket_id = 'signalements' and name like 'zz-%';   -- (suppression directe interdite par Supabase : on « vieillit » les images d'essai)
  insert into storage.objects (bucket_id, name, metadata, created_at) values ('signalements', 'zz-gros', '{"size": 99700000}', now() - interval '5 days');
  begin insert into storage.objects (bucket_id, name, metadata) values ('signalements', 'zz-n1', '{"size": 100000}'); msg := 'accepté'; exception when sqlstate '54000' then msg := 'refusé'; end;
  rap := rap || case when msg = 'refusé' then 'OK 7a : dossier plein (99,7 Mo + marge d''une image) → refusé' else 'ÉCHEC 7a' end || E'\n';
  update storage.objects set metadata = '{"size": 99000000}' where name = 'zz-gros';
  begin insert into storage.objects (bucket_id, name, metadata) values ('signalements', 'zz-n2', '{"size": 100000}'); msg := 'accepté'; exception when sqlstate '54000' then msg := 'refusé'; end;
  rap := rap || case when msg = 'accepté' then 'OK 7b : à 99 Mo, une image passe encore' else 'ÉCHEC 7b' end || E'\n';

  -- 8. Alerte « limite atteinte » : une fois, puis plus pendant 12 h (les 100 signalements de l'essai 5 sont toujours là)
  update public.signalements_etat set plafond_alerte_le = 'epoch' where id = 1;
  delete from pg_temp.zz_alertes;
  perform public.signalements_alerte_resume();
  perform public.signalements_alerte_resume();
  select count(*) into n from pg_temp.zz_alertes where titre like '%limite atteinte%';
  rap := rap || case when n = 1 then 'OK 8 : une seule alerte « limite atteinte »' else 'ÉCHEC 8 : ' || n end || E'\n';

  raise exception E'BILAN :\n%', rap;
end $$;
