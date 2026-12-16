-- Test des scripts 72 (invitations), 73 (chapitres par professeur) et 74 (passer la classe).
-- À lancer APRÈS les trois scripts, ou dans la même transaction. Tout est ANNULÉ : le message d'erreur final contient le bilan.
-- Comptes fictifs (@test.invalid). L'envoi du mail (pg_net) est mis en file puis annulé avec le reste : aucun mail ne part.
do $$
declare
  P uuid := gen_random_uuid(); P2 uuid := gen_random_uuid(); P3 uuid := gen_random_uuid(); NV uuid := gen_random_uuid();
  C uuid := gen_random_uuid(); C2 uuid := gen_random_uuid(); E uuid := gen_random_uuid();
  r jsonb; n int; t text[]; rap text := ''; ok text := 'OK'; ko text := 'ÉCHEC'; refuse boolean; adr text := 'zz.nouveau.' || substr(md5(random()::text), 1, 8) || '@ac-grenoble.fr';
  claims text;
begin
  insert into auth.users (id, aud, role, email, email_confirmed_at) select u, 'authenticated', 'authenticated', u::text || '@test.invalid', now() from unnest(array[P, P2, P3, E]) u;
  insert into public.professeurs (user_id, nom) values (P, 'Prof Propriétaire'), (P2, 'Prof Collègue'), (P3, 'Prof Ailleurs');
  insert into public.classes (id, prof_id, nom, prefixe, chapitres) values (C, P, 'zz-test', 'zzt72', array['tstl-fluides']), (C2, P3, 'zz-autre', 'zzu72', '{}');
  insert into public.classes_chapitres_prof (classe_id, prof_id, chapitres) values (C, P, array['tstl-fluides']);
  insert into public.eleves (user_id, classe_id, identifiant) values (E, C, 'zzt72-01');

  -- ── 72 : invitations ──
  perform set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated')::text, true);
  set local role authenticated;
  r := public.inviter_collegue(C, P2::text || '@test.invalid');
  rap := rap || E'\n' || case when r->>'statut' = 'ajoute' then ok else ko || ' ' || r::text end || ' 1 : collègue déjà inscrit → ajouté sans mail';
  r := public.inviter_collegue(C, adr);
  rap := rap || E'\n' || case when r->>'statut' = 'sans_compte' and (r->>'academique')::boolean and not exists (select 1 from public.mes_invitations(C)) then ok else ko end || ' 2 : sans compte, sans clic « Envoyer » → rien n''est enregistré ni envoyé';
  r := public.inviter_collegue(C, 'quelquun@gmail.com', true);
  rap := rap || E'\n' || case when r->>'statut' = 'sans_compte' and not (r->>'academique')::boolean then ok else ko end || ' 3 : adresse non académique → pas d''invitation par mail';
  -- 4. le co-professeur invite à son tour (envoi demandé)
  perform set_config('request.jwt.claims', json_build_object('sub', P2, 'role', 'authenticated')::text, true);
  r := public.inviter_collegue(C, adr, true);
  rap := rap || E'\n' || case when r->>'statut' = 'invite' then ok else ko || ' ' || r::text end || ' 4 : un co-professeur peut inviter (mail sur clic explicite)';
  select count(*) into n from public.mes_invitations(C);
  rap := rap || E'\n' || case when n = 1 then ok else ko end || ' 5 : celui qui invite voit son invitation en attente';
  begin r := public.inviter_collegue(C, adr, true); refuse := false; exception when others then refuse := true; end;
  rap := rap || E'\n' || case when refuse then ok else ko end || ' 6 : pas de 2e mail vers la même adresse dans la semaine';
  perform set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated')::text, true);
  select count(*) into n from public.mes_invitations(C);
  rap := rap || E'\n' || case when n = 0 then ok else ko end || ' 7 : un autre professeur de la classe ne voit pas l''adresse invitée';
  -- 8. professeur d'une autre classe : refusé, ne voit rien
  perform set_config('request.jwt.claims', json_build_object('sub', P3, 'role', 'authenticated')::text, true);
  begin r := public.inviter_collegue(C, 'x.y@ac-grenoble.fr', true); refuse := false; exception when others then refuse := true; end;
  rap := rap || E'\n' || case when refuse then ok else ko end || ' 8 : un professeur d''une autre classe ne peut pas inviter';
  select count(*) into n from public.eleves where classe_id = C;
  rap := rap || E'\n' || case when n = 0 then ok else ko end || ' 9 : … et ne voit aucun élève de la classe';
  begin perform * from public.invitations_classe; refuse := false; exception when insufficient_privilege then refuse := true; end;
  rap := rap || E'\n' || case when refuse then ok else ko end || ' 10 : la table des invitations n''est pas lisible directement';
  -- 11. le nouveau collègue crée son compte : non confirmé → rien ; confirmé → il rejoint la classe
  reset role;
  insert into auth.users (id, aud, role, email) values (NV, 'authenticated', 'authenticated', adr);
  insert into public.professeurs (user_id, nom, auto_inscrit) values (NV, 'Prof Nouveau', true);
  perform set_config('request.jwt.claims', json_build_object('sub', NV, 'role', 'authenticated')::text, true);
  set local role authenticated;
  select count(*) into n from public.accepter_invitations();
  rap := rap || E'\n' || case when n = 0 then ok else ko end || ' 11 : adresse pas encore confirmée → la classe n''est pas rejointe';
  reset role;
  update auth.users set email_confirmed_at = now() where id = NV;
  set local role authenticated;
  select count(*) into n from public.accepter_invitations() where classe = 'zz-test' and invite_par = 'Prof Collègue';
  rap := rap || E'\n' || case when n = 1 and public.prof_de_classe(C) then ok else ko end || ' 12 : adresse confirmée → classe rejointe, on sait qui a invité';
  select count(*) into n from public.accepter_invitations();
  rap := rap || E'\n' || case when n = 0 then ok else ko end || ' 13 : invitation utilisée une seule fois';
  -- 14. un élève ne peut pas inviter
  perform set_config('request.jwt.claims', json_build_object('sub', E, 'role', 'authenticated')::text, true);
  begin r := public.inviter_collegue(C, 'x.y@ac-grenoble.fr'); refuse := false; exception when others then refuse := true; end;
  rap := rap || E'\n' || case when refuse then ok else ko end || ' 14 : un élève ne peut pas inviter';

  -- ── 73 : chapitres par professeur ──
  perform set_config('request.jwt.claims', json_build_object('sub', P2, 'role', 'authenticated')::text, true);
  update public.classes set chapitres = array['tstl-ondes', 'tstl-fluides'] where id = C;
  select chapitres into t from public.classes_chapitres_prof where classe_id = C and prof_id = P2;
  rap := rap || E'\n' || case when t = array['tstl-ondes', 'tstl-fluides'] then ok else ko || ' ' || coalesce(t::text, 'null') end || ' 15 : le co-professeur règle SES chapitres';
  select chapitres into t from public.classes where id = C;
  rap := rap || E'\n' || case when t = array['tstl-fluides', 'tstl-ondes'] then ok else ko || ' ' || t::text end || ' 16 : la classe (vue des élèves) = réunion, propriétaire d''abord, sans doublon';
  select count(*) into n from public.classes_chapitres_prof where classe_id = C;
  rap := rap || E'\n' || case when n = 1 then ok else ko || ' ' || n end || ' 17 : un professeur ne lit que sa propre ligne';
  begin update public.classes set chapitres = array['a', 'b', 'c', 'd'] where id = C; refuse := false; exception when others then refuse := true; end;
  rap := rap || E'\n' || case when refuse then ok else ko end || ' 18 : 3 chapitres au plus par professeur';
  begin insert into public.classes_chapitres_prof (classe_id, prof_id, chapitres) values (C, P, array['x']); refuse := false; exception when insufficient_privilege then refuse := true; end;
  rap := rap || E'\n' || case when refuse then ok else ko end || ' 19 : impossible d''écrire la ligne d''un autre professeur';
  perform set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated')::text, true);
  update public.classes set chapitres = array['tstl-regulation'] where id = C;
  select chapitres into t from public.classes where id = C;
  rap := rap || E'\n' || case when t = array['tstl-regulation', 'tstl-ondes', 'tstl-fluides'] then ok else ko || ' ' || t::text end || ' 20 : le propriétaire change les siens sans écraser ceux du collègue';
  perform set_config('request.jwt.claims', json_build_object('sub', E, 'role', 'authenticated')::text, true);
  select chapitres into t from public.classes where id = C;
  rap := rap || E'\n' || case when coalesce(array_length(t, 1), 0) = 3 then ok else ko end || ' 21 : l''élève lit la réunion des chapitres';

  -- ── 74 : passer la classe ──
  perform set_config('request.jwt.claims', json_build_object('sub', P2, 'role', 'authenticated')::text, true);
  begin r := public.passer_classe(C, P2); refuse := false; exception when others then refuse := true; end;
  rap := rap || E'\n' || case when refuse then ok else ko end || ' 22 : un co-professeur ne peut pas se donner la classe';
  perform set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated')::text, true);
  begin r := public.passer_classe(C, P3); refuse := false; exception when others then refuse := true; end;
  rap := rap || E'\n' || case when refuse then ok else ko end || ' 23 : impossible de passer la classe à un professeur hors de la classe';
  r := public.passer_classe(C, P2);
  reset role;
  rap := rap || E'\n' || case when (select prof_id from public.classes where id = C) = P2
                                 and exists (select 1 from public.classes_profs where classe_id = C and prof_id = P)
                                 and not exists (select 1 from public.classes_profs where classe_id = C and prof_id = P2)
                                 and (select count(*) from public.eleves where classe_id = C) = 1 then ok else ko end || ' 24 : classe passée : nouveau propriétaire, l''ancien reste co-professeur, élèves inchangés';
  select chapitres into t from public.classes where id = C;
  rap := rap || E'\n' || case when t = array['tstl-ondes', 'tstl-fluides', 'tstl-regulation'] then ok else ko || ' ' || t::text end || ' 25 : les chapitres de chacun sont gardés (nouveau propriétaire d''abord)';
  -- 26. l'ancien propriétaire quitte la classe : ses chapitres sortent de la réunion
  perform set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated')::text, true);
  delete from public.classes_profs where classe_id = C and prof_id = P;
  select chapitres into t from public.classes where id = C;
  rap := rap || E'\n' || case when t = array['tstl-ondes', 'tstl-fluides'] then ok else ko || ' ' || t::text end || ' 26 : un professeur qui part : ses chapitres sortent de la réunion';
  -- 27. conserver la classe : permis à un co-professeur (P invité de nouveau comme co-professeur)
  insert into public.classes_profs (classe_id, prof_id) values (C, P);
  set local role authenticated;
  update public.classes set conservee_purge = extract(year from public.prochaine_purge())::int where id = C;
  reset role;
  rap := rap || E'\n' || case when (select conservee_purge from public.classes where id = C) is not null then ok else ko end || ' 27 : un co-professeur peut conserver la classe une année de plus';

  raise exception 'BILAN :%', rap;
end $$;
