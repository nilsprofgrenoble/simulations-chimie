-- Test du script 81 (comptes élèves sans classe, code de classe, demandes, ancien identifiant, purge du 31 octobre).
-- À lancer APRÈS le script 81, ou dans le MÊME appel juste après lui (alors rien n'est appliqué). Tout est ANNULÉ :
-- le message d'erreur final contient le bilan. Comptes fictifs (@test.invalid, identifiants « zz… »), jamais les vraies classes.
do $$
declare
  p1 uuid := gen_random_uuid(); p2 uuid := gen_random_uuid(); p3 uuid := gen_random_uuid();       -- p1 : propriétaire de ca et cn ; p2 : autre professeur (cb, co) ; p3 : invité sur ca
  ca uuid := gen_random_uuid(); cb uuid := gen_random_uuid(); cn uuid := gen_random_uuid(); co uuid := gen_random_uuid();
  s1 uuid := gen_random_uuid(); s2 uuid := gen_random_uuid(); s3 uuid := gen_random_uuid(); n1 uuid := gen_random_uuid(); stray uuid := gen_random_uuid();
  dev uuid := gen_random_uuid();
  ech date := public.prochain_31_octobre();   -- échéance des comptes qui passent sans classe maintenant
  fictives uuid[]; reels_avant int; reels_apres int; sans_avant int;
  r jsonb; n int; t text; rap text := ''; refuse boolean; id1 text; id2 text; code1 text; code2 text; m text;
  ok text := 'OK'; ko text := 'ÉCHEC';
begin
  fictives := array[ca, cb, cn, co];
  select count(*) into reels_avant from public.eleves where classe_id is not null and not (classe_id = any (fictives));
  select count(*) into sans_avant from public.eleves where classe_id is null;

  -- ── Mise en place ──
  insert into auth.users (id, aud, role, email) select u, 'authenticated', 'authenticated', u::text || '@test.invalid' from unnest(array[p1, p2, p3]) u;
  insert into auth.users (id, aud, role, email) values
    (s1, 'authenticated', 'authenticated', 'zza-01@eleves.example.com'), (s2, 'authenticated', 'authenticated', 'zza-02@eleves.example.com'),
    (s3, 'authenticated', 'authenticated', 'zzb-01@eleves.example.com'), (n1, 'authenticated', 'authenticated', 'zzn-03@eleves.example.com'),
    (stray, 'authenticated', 'authenticated', 'zzn-04@eleves.example.com');          -- adresse déjà prise par quelqu'un d'autre : le nouvel identifiant doit l'éviter
  insert into auth.identities (provider_id, user_id, identity_data, provider)
    select u::text, u, jsonb_build_object('sub', u::text, 'email', e), 'email' from (values (s1, 'zza-01@eleves.example.com'), (s2, 'zza-02@eleves.example.com')) v(u, e);
  insert into public.professeurs (user_id, nom, invite) values (p1, 'Prof un', false), (p2, 'Prof deux', false), (p3, 'Prof invité', true);
  insert into public.classes (id, prof_id, nom, prefixe, cree_le, conservee_purge) values
    (ca, p1, 'zz-ancienne', 'zza', '2026-10-01', null), (cb, p2, 'zz-gardee', 'zzb', '2026-10-01', 2027),
    (cn, p1, 'zz-nouvelle', 'zzn', '2027-07-15', null), (co, p2, 'zz-autre', 'zzo', '2027-07-15', null);
  insert into public.classes_profs (classe_id, prof_id) values (ca, p3), (cn, p3);
  insert into public.eleves (user_id, classe_id, identifiant) values (s1, ca, 'zza-01'), (s2, ca, 'zza-02'), (s3, cb, 'zzb-01'), (n1, cn, 'zzn-03');
  insert into public.activites (user_id, cle, essais, reussi) values (s1, '1:zz-a', 1, true), (s2, '1:zz-a', 1, true), (s3, '1:zz-a', 1, true);
  insert into public.pseudos (user_id, classe_id, adj, nom, visible, classement) values (s1, ca, 1, 1, true, true), (s2, ca, 2, 2, true, true), (n1, cn, 1, 1, true, false);   -- n1 a déjà le pseudo (1, 1) dans la nouvelle classe
  insert into auth.sessions (id, user_id, ip) values (gen_random_uuid(), s1, '10.1.2.3'), (gen_random_uuid(), s3, '10.1.2.4');
  insert into public.cours_devoirs (id, classe_id, titre) values (dev, ca, 'Devoir fictif');
  insert into public.cours_rendus (devoir, eleve) values (dev, s1);
  insert into public.cours_groupes (devoir, eleve, groupe) values (dev, s1, gen_random_uuid());
  insert into public.grapheur_espaces (proprietaire, etat) values (s1, '{}'::jsonb), (s3, '{}'::jsonb);

  -- ── 1. La purge du 1er septembre 2027 passe les élèves « sans classe » au lieu de les supprimer ──
  r := public.purge_annuelle_moteur(2027, true, fictives);
  rap := rap || E'\n' || case when (r->>'comptes_eleves')::int = 2 and (r->>'classes_epargnees')::int = 3 then ok else ko || ' ' || r::text end || ' 1a : essai à blanc : 2 comptes passeront sans classe, 3 classes épargnées';
  select count(*) into n from public.eleves where classe_id is null and user_id in (s1, s2);
  rap := rap || E'\n' || case when n = 0 then ok else ko end || ' 1b : l''essai à blanc ne change rien';
  r := public.purge_annuelle_moteur(2027, false, fictives);
  select count(*) into n from public.eleves where classe_id is null and user_id in (s1, s2) and sans_classe_jusqu = ech and identifiant in ('zza-01', 'zza-02');
  rap := rap || E'\n' || case when n = 2 then ok else ko || ' (' || n || ')' end || ' 1c : s1 et s2 sont sans classe, échéance = prochain 31 octobre, identifiant inchangé';
  select count(*) into n from auth.users where id in (s1, s2);
  rap := rap || E'\n' || case when n = 2 then ok else ko end || ' 1d : les comptes ne sont PAS supprimés (connexion gardée)';
  select count(*) into n from public.activites where user_id in (s1, s2);
  rap := rap || E'\n' || case when n = 2 then ok else ko end || ' 1e : historique d''exercices gardé (étoiles, niveau)';
  select count(*) into n from public.pseudos where user_id = s1 and classe_id is null and not visible and not classement;
  rap := rap || E'\n' || case when n = 1 then ok else ko end || ' 1f : pseudo gardé, classement remis à non';
  select count(*) into n from public.cours_rendus where eleve = s1;  select count(*) into reels_apres from public.cours_groupes where eleve = s1;
  rap := rap || E'\n' || case when n = 0 and reels_apres = 0 then ok else ko end || ' 1g : copies rendues et groupes de devoir de l''ancienne classe effacés';
  select count(*) into n from public.grapheur_espaces where proprietaire = s1;
  rap := rap || E'\n' || case when n = 0 then ok else ko end || ' 1h : documents de l''élève effacés';
  select count(*) into n from public.classes where id = ca;  select count(*) into reels_apres from public.cours_devoirs where id = dev;
  rap := rap || E'\n' || case when n = 1 and reels_apres = 1 then ok else ko end || ' 1i : la classe vide et le devoir du professeur restent comme avant';
  select count(*) into n from public.eleves where user_id in (s3, n1) and classe_id is not null;  select count(*) into reels_apres from public.grapheur_espaces where proprietaire = s3;
  rap := rap || E'\n' || case when n = 2 and reels_apres = 1 then ok else ko end || ' 1j : élève d''une classe conservée et d''une classe de la rentrée : rien touché';
  select count(*) into n from auth.sessions where user_id = s1 and ip is not null;  select count(*) into reels_apres from auth.sessions where user_id = s3 and ip is not null;
  rap := rap || E'\n' || case when n = 0 and reels_apres = 1 then ok else ko end || ' 1k : adresse IP effacée pour le compte sans classe seulement';
  begin insert into public.eleves (user_id, classe_id, identifiant) values (stray, null, 'zzx-01'); refuse := false; exception when others then refuse := true; end;
  rap := rap || E'\n' || case when refuse then ok else ko end || ' 1l : un compte sans classe sans échéance est impossible (pas de compte permanent)';

  -- ── 2. Un professeur ne voit RIEN d'un compte qui n'a pas demandé à rejoindre sa classe ──
  perform set_config('request.jwt.claims', json_build_object('sub', p2, 'role', 'authenticated')::text, true);
  set local role authenticated;
  select count(*) into n from public.eleves where user_id in (s1, s2);
  rap := rap || E'\n' || case when n = 0 then ok else ko end || ' 2a : un professeur ne voit pas les comptes sans classe (lecture de la table des élèves)';
  select count(*) into n from public.demandes_de_ma_classe(co);
  rap := rap || E'\n' || case when n = 0 then ok else ko end || ' 2b : aucune demande dans sa classe : liste vide';
  begin perform public.retirer_de_la_classe(s1); refuse := false; exception when others then refuse := true; end;
  rap := rap || E'\n' || case when refuse then ok else ko end || ' 2c : il ne peut pas « retirer » un compte sans classe';
  begin perform count(*) from public.demandes_classe; refuse := false; exception when others then refuse := true; end;
  rap := rap || E'\n' || case when refuse then ok else ko end || ' 2d : la table des demandes n''est pas lisible directement';
  begin perform public.code_classe(ca); refuse := false; exception when others then refuse := true; end;
  rap := rap || E'\n' || case when refuse then ok else ko end || ' 2e : un professeur d''une autre classe ne peut pas afficher le code de la classe';
  begin perform public.accepter_demandes(ca); refuse := false; exception when others then refuse := true; end;
  rap := rap || E'\n' || case when refuse then ok else ko end || ' 2f : ni accepter des demandes d''une classe qui n''est pas la sienne';

  -- ── 3. Le code de classe ──
  perform set_config('request.jwt.claims', json_build_object('sub', p3, 'role', 'authenticated')::text, true);
  begin perform public.code_classe(cn); refuse := false; exception when others then refuse := true; end;
  rap := rap || E'\n' || case when refuse then ok else ko end || ' 3a : un compte professeur « invité » ne gère pas les comptes de la classe';
  perform set_config('request.jwt.claims', json_build_object('sub', p1, 'role', 'authenticated')::text, true);
  r := public.code_classe(cn);  code1 := r->>'code';
  rap := rap || E'\n' || case when code1 ~ '^[0-9]{6}$' and (r->>'expire_le')::timestamptz between now() + interval '119 minutes' and now() + interval '121 minutes' then ok else ko || ' ' || r::text end || ' 3b : code à 6 chiffres valable 2 heures';
  r := public.code_classe(cn);
  rap := rap || E'\n' || case when r->>'code' = code1 then ok else ko end || ' 3c : le même code est réaffiché tant qu''il est valable';
  r := public.code_classe(cn, true);  code2 := r->>'code';
  rap := rap || E'\n' || case when code2 ~ '^[0-9]{6}$' and code2 <> code1 then ok else ko end || ' 3d : « Nouveau code » en fabrique un autre';

  -- ── 4. L'élève sans classe tape le code ──
  perform set_config('request.jwt.claims', json_build_object('sub', s2, 'role', 'authenticated')::text, true);
  r := public.rejoindre_classe(case when code1 = '123456' then '654321' else '123456' end);
  rap := rap || E'\n' || case when r->>'message' is not null then ok else ko end || ' 4a : un code faux reçoit un message clair (sans plantage)';
  r := public.rejoindre_classe(code1);
  rap := rap || E'\n' || case when r->>'message' is not null then ok else ko || ' ' || r::text end || ' 4b : l''ancien code (remplacé par « Nouveau code ») est refusé';
  for n in 1..8 loop r := public.rejoindre_classe('00000' || n); end loop;
  begin perform public.rejoindre_classe(code2); refuse := false; exception when others then refuse := true; m := sqlerrm; end;
  rap := rap || E'\n' || case when refuse and m like 'Trop d’essais%' then ok else ko end || ' 4c : après 10 codes faux dans l''heure, même le bon code est refusé un moment';
  reset role;
  delete from public.rejoindre_essais_faux where user_id = s2;
  update public.classes_codes_rejoindre set expire_le = now() - interval '1 minute' where classe_id = cn;
  perform set_config('request.jwt.claims', json_build_object('sub', s2, 'role', 'authenticated')::text, true);
  set local role authenticated;
  r := public.rejoindre_classe(code2);
  rap := rap || E'\n' || case when r->>'message' is not null then ok else ko end || ' 4d : un code périmé (plus de 2 heures) est refusé';
  perform set_config('request.jwt.claims', json_build_object('sub', p1, 'role', 'authenticated')::text, true);
  r := public.code_classe(cn);  code2 := r->>'code';
  rap := rap || E'\n' || case when code2 ~ '^[0-9]{6}$' then ok else ko end || ' 4e : le professeur obtient un nouveau code après expiration';
  perform set_config('request.jwt.claims', json_build_object('sub', s3, 'role', 'authenticated')::text, true);
  begin perform public.rejoindre_classe(code2); refuse := false; exception when others then refuse := true; end;
  rap := rap || E'\n' || case when refuse then ok else ko end || ' 4f : un élève déjà dans une classe ne peut pas en rejoindre une autre';
  perform set_config('request.jwt.claims', json_build_object('sub', s1, 'role', 'authenticated')::text, true);
  r := public.rejoindre_classe(' ' || substr(code2, 1, 3) || ' ' || substr(code2, 4) || ' ');
  rap := rap || E'\n' || case when r->>'classe' = 'zz-nouvelle' then ok else ko || ' ' || r::text end || ' 4g : demande envoyée (espaces dans le code tolérés)';
  r := public.ma_demande();
  rap := rap || E'\n' || case when r->>'classe' = 'zz-nouvelle' then ok else ko end || ' 4h : l''élève voit sa demande en attente';
  perform set_config('request.jwt.claims', json_build_object('sub', s2, 'role', 'authenticated')::text, true);
  r := public.rejoindre_classe(code2);

  -- ── 5. Le professeur voit les demandes de SA classe, et d'elles seulement ──
  perform set_config('request.jwt.claims', json_build_object('sub', p2, 'role', 'authenticated')::text, true);
  select count(*) into n from public.demandes_de_ma_classe(co);
  rap := rap || E'\n' || case when n = 0 then ok else ko end || ' 5a : l''autre professeur ne voit aucune de ces demandes';
  perform set_config('request.jwt.claims', json_build_object('sub', p1, 'role', 'authenticated')::text, true);
  select count(*) into n from public.demandes_de_ma_classe(cn);
  rap := rap || E'\n' || case when n = 2 then ok else ko end || ' 5b : « 2 élèves demandent à rejoindre »';
  perform public.refuser_demande(cn, s2);
  select count(*) into n from public.demandes_de_ma_classe(cn);
  rap := rap || E'\n' || case when n = 1 then ok else ko end || ' 5c : refus d''un élève, un par un';
  select count(*) into n from public.eleves where user_id = s2;
  rap := rap || E'\n' || case when n = 0 then ok else ko end || ' 5d : l''élève refusé reste invisible pour le professeur (compte sans classe)';
  reset role;
  select count(*) into n from public.eleves where user_id = s2 and classe_id is null;
  rap := rap || E'\n' || case when n = 1 then ok else ko end || ' 5e : (vérifié côté base) il n''a pas été supprimé';
  perform set_config('request.jwt.claims', json_build_object('sub', s2, 'role', 'authenticated')::text, true);
  set local role authenticated;
  r := public.rejoindre_classe(code2);
  perform set_config('request.jwt.claims', json_build_object('sub', p1, 'role', 'authenticated')::text, true);

  -- ── 6. « Tout accepter » : nouvel identifiant automatique ──
  r := public.accepter_demandes(cn);
  reset role;
  select identifiant into id1 from public.eleves where user_id = s1;  select identifiant into id2 from public.eleves where user_id = s2;
  rap := rap || E'\n' || case when id1 = 'zzn-05' and id2 = 'zzn-06' then ok else ko || ' ' || coalesce(id1, '?') || ' / ' || coalesce(id2, '?') end || ' 6a : identifiants automatiques au nom de la classe, en évitant zzn-04 (adresse déjà prise par un autre compte)';
  select count(*) into n from public.eleves where user_id in (s1, s2) and classe_id = cn and sans_classe_jusqu is null;
  rap := rap || E'\n' || case when n = 2 then ok else ko end || ' 6b : les deux comptes sont dans la classe, plus d''échéance';
  select count(*) into n from auth.users where id = s1 and email = 'zzn-05@eleves.example.com';  select count(*) into reels_apres from auth.identities where user_id = s1 and identity_data->>'email' = 'zzn-05@eleves.example.com';
  rap := rap || E'\n' || case when n = 1 and reels_apres = 1 then ok else ko end || ' 6c : l''adresse de connexion suit le nouvel identifiant (le mot de passe n''est pas touché)';
  rap := rap || E'\n' || case when public.adresse_connexion('zza-01') = 'zzn-05@eleves.example.com' then ok else ko || ' ' || public.adresse_connexion('zza-01') end || ' 6d : l''ANCIEN identifiant est encore accepté à la connexion (renvoie la nouvelle adresse)';
  rap := rap || E'\n' || case when public.adresse_connexion(' ZZN-05 ') = 'zzn-05@eleves.example.com' and public.adresse_connexion('inconnu-99') = 'inconnu-99@eleves.example.com' and public.adresse_connexion('prof@ac-grenoble.fr') = 'prof@ac-grenoble.fr' then ok else ko end || ' 6e : le nouvel identifiant (majuscules, espaces) marche ; un inconnu reçoit la même réponse qu''avant ; un professeur n''est pas touché';
  select count(*) into n from public.pseudos where user_id = s1;  select count(*) into reels_apres from public.pseudos where user_id = s2 and classe_id = cn and not visible and not classement;
  rap := rap || E'\n' || case when n = 0 and reels_apres = 1 then ok else ko || ' ' || n || '/' || reels_apres end || ' 6f : pseudo en doublon dans la nouvelle classe retiré (à rechoisir), l''autre gardé ; classement à non';
  select count(*) into n from public.demandes_classe where user_id in (s1, s2);
  rap := rap || E'\n' || case when n = 0 then ok else ko end || ' 6g : demandes traitées effacées';
  select count(*) into n from public.activites where user_id in (s1, s2);
  rap := rap || E'\n' || case when n = 2 then ok else ko end || ' 6h : étoiles et niveau suivent l''élève';
  rap := rap || E'\n' || case when jsonb_array_length(r) = 2 and (r->0->>'ancien') = 'zza-01' and (r->0->>'nouveau') = 'zzn-05' then ok else ko || ' ' || r::text end || ' 6i : le professeur reçoit « ancien → nouveau » pour réimprimer les cartes';

  -- ── 7. L'ancien identifiant cesse d'être accepté à son échéance ──
  update public.eleves_anciens_identifiants set valable_jusqu = (now() at time zone 'Europe/Paris')::date where identifiant = 'zza-01';
  rap := rap || E'\n' || case when public.adresse_connexion('zza-01') = 'zzn-05@eleves.example.com' then ok else ko end || ' 7a : encore accepté le dernier jour';
  update public.eleves_anciens_identifiants set valable_jusqu = (now() at time zone 'Europe/Paris')::date - 1 where identifiant = 'zza-01';
  rap := rap || E'\n' || case when public.adresse_connexion('zza-01') = 'zza-01@eleves.example.com' then ok else ko end || ' 7b : refusé le lendemain (l''adresse « zza-01@… » n''existe plus : connexion impossible)';
  select count(*) into n from auth.users where email = 'zza-01@eleves.example.com';
  rap := rap || E'\n' || case when n = 0 then ok else ko end || ' 7c : plus aucun compte joignable par l''ancienne adresse';
  r := public.purge_sans_classe_moteur(ech, false, array[s1, s2]);
  select count(*) into n from public.eleves_anciens_identifiants where user_id = s1;
  rap := rap || E'\n' || case when n = 0 then ok else ko end || ' 7d : l''ancien identifiant périmé est effacé de la liste par le nettoyage quotidien';

  -- ── 8. « Retirer de la classe » ──
  perform set_config('request.jwt.claims', json_build_object('sub', p2, 'role', 'authenticated')::text, true);
  set local role authenticated;
  begin perform public.retirer_de_la_classe(s1); refuse := false; exception when others then refuse := true; end;
  rap := rap || E'\n' || case when refuse then ok else ko end || ' 8a : un autre professeur ne peut pas retirer un élève de la classe de p1';
  perform set_config('request.jwt.claims', json_build_object('sub', p1, 'role', 'authenticated')::text, true);
  r := public.retirer_de_la_classe(s1);
  reset role;
  select count(*) into n from public.eleves where user_id = s1 and classe_id is null and identifiant = 'zzn-05' and sans_classe_jusqu = ech;
  rap := rap || E'\n' || case when n = 1 then ok else ko end || ' 8b : retiré = sans classe (compte gardé, identifiant gardé, échéance 31 octobre)';
  select count(*) into n from public.activites where user_id = s1;
  rap := rap || E'\n' || case when n = 1 then ok else ko end || ' 8c : progression gardée';

  -- ── 9. Suppression du 31 octobre (simulée sur les seuls comptes fictifs) ──
  r := public.purge_sans_classe_moteur(ech - 1, true, array[s1, s2]);
  rap := rap || E'\n' || case when (r->>'comptes_supprimes')::int = 0 then ok else ko || ' ' || r::text end || ' 9a : le 30 octobre : rien à supprimer';
  r := public.purge_sans_classe_moteur(ech, true, array[s1, s2]);
  select count(*) into n from auth.users where id = s1;
  rap := rap || E'\n' || case when (r->>'comptes_supprimes')::int = 1 and n = 1 then ok else ko || ' ' || r::text end || ' 9b : essai le 31 octobre : 1 compte sans classe compté (s2 est dans la classe : jamais touché), rien supprimé';
  r := public.purge_sans_classe_moteur(ech, false, array[s1, s2]);
  select count(*) into n from auth.users where id = s1;  select count(*) into reels_apres from auth.users where id = s2;
  rap := rap || E'\n' || case when n = 0 and reels_apres = 1 then ok else ko end || ' 9c : le 31 octobre le compte sans classe est supprimé, celui qui a rejoint une classe reste';
  select count(*) into n from public.activites where user_id = s1;
  rap := rap || E'\n' || case when n = 0 then ok else ko end || ' 9d : toutes ses données ont disparu avec lui';
  select count(*) into n from public.purges_journal where nature = 'sans_classe' and (bilan->>'limitee')::boolean and not (bilan::text ~ '[0-9a-f]{8}-[0-9a-f]{4}-');
  rap := rap || E'\n' || case when n >= 2 then ok else ko end || ' 9e : journal : nombres seulement, aucun identifiant';

  -- ── 10. Droits d'exécution ──
  rap := rap || E'\n' || case when has_function_privilege('anon', 'public.adresse_connexion(text)', 'execute')
      and not has_function_privilege('anon', 'public.rejoindre_classe(text)', 'execute')
      and not has_function_privilege('anon', 'public.code_classe(uuid, boolean)', 'execute')
      and not has_function_privilege('anon', 'public.accepter_demandes(uuid, uuid[])', 'execute')
      and not has_function_privilege('authenticated', 'public.detacher_eleve(uuid)', 'execute')
      and not has_function_privilege('authenticated', 'public.rattacher_eleve(uuid, uuid)', 'execute')
      and not has_function_privilege('authenticated', 'public.purge_sans_classe(boolean)', 'execute')
      and not has_function_privilege('authenticated', 'public.purge_sans_classe_moteur(date, boolean, uuid[])', 'execute')
      and not has_function_privilege('authenticated', 'public.purge_annuelle_moteur(int, boolean, uuid[])', 'execute')
      and not has_function_privilege('authenticated', 'public.dernier_numero(text)', 'execute')
      and has_function_privilege('service_role', 'public.dernier_numero(text)', 'execute')
    then ok else ko end || ' 10 : seuls l''écran de connexion (adresse), l''élève et le professeur connectés appellent leurs fonctions ; rien d''interne n''est ouvert';

  -- ── 11. Les vraies données n'ont pas bougé ──
  select count(*) into reels_apres from public.eleves where classe_id is not null and not (classe_id = any (fictives));
  select count(*) into n from public.eleves where classe_id is null and user_id not in (s1, s2);
  rap := rap || E'\n' || case when reels_apres = reels_avant and n = sans_avant then ok else ko end || ' 11 : vrais élèves intacts (' || reels_avant || ' comptes avec classe, ' || sans_avant || ' sans classe avant)';

  raise exception E'BILAN (tout est annulé)%', rap;
end $$;
