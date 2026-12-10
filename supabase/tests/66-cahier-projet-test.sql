-- Test du script 66 (cahier de projet). Tout est créé puis ANNULÉ : le message d'erreur final contient le bilan (« BILAN : », tout doit être OK).
-- Comptes fictifs (adresses @test.invalid) : aucun vrai élève ni professeur n'est touché.
do $$
declare
  P uuid := gen_random_uuid(); P2 uuid := gen_random_uuid(); E1 uuid := gen_random_uuid(); E2 uuid := gen_random_uuid(); E3 uuid := gen_random_uuid(); X uuid := gen_random_uuid();
  C uuid := gen_random_uuid(); C2 uuid := gen_random_uuid(); G uuid; G2 uuid; D uuid; r jsonb; m1 timestamptz; m2 timestamptz; msg text; rap text := '';
  verre jsonb := '[{"nom":"Ballon à fond rond","volume":"500 mL","quantite":"1"},{"nom":"","volume":"x","quantite":"2"},{"nom":"Erlenmeyer","volume":"100 mL","quantite":"3","pirate":"<script>"}]';
  prod jsonb := '[{"nom":"Cyclohexane","conc":"","quantite":"30 mL"}]';
  ok text := 'OK'; ko text := 'ÉCHEC';
begin
  insert into auth.users (id, aud, role, email) select u, 'authenticated', 'authenticated', u::text || '@test.invalid' from unnest(array[P, P2, E1, E2, E3, X]) u;
  insert into public.professeurs (user_id, nom) values (P, 'Prof P'), (P2, 'Prof P2');
  insert into public.classes (id, prof_id, nom, prefixe) values (C, P, 'zz-test', 'zzt'), (C2, P2, 'zz-autre', 'zza');
  insert into public.eleves (user_id, classe_id, identifiant) values (E1, C, 'zzt-01'), (E2, C, 'zzt-02'), (E3, C, 'zzt-03'), (X, C2, 'zza-01');

  -- 1. le professeur crée les groupes
  perform set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated')::text, true);
  G := public.projet_groupe_creer(C, 7::smallint, array[E1, E2, X], 'Clémentine');
  rap := rap || E'\n' || case when (select array_agg(eleve order by eleve) from public.projet_membres where groupe = G) = (select array_agg(u order by u) from unnest(array[E1, E2]) u)
    then ok else ko end || ' 1 : groupe créé, élève d''une autre classe ignoré';
  begin perform public.projet_groupe_creer(C, 8::smallint, array[E2, E3]); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  rap := rap || E'\n' || case when msg like 'Un des élèves choisis est déjà%' then ok else ko || ' (' || msg || ')' end || ' 2 : un élève dans un seul groupe par classe';
  begin perform public.projet_groupe_creer(C, 7::smallint, array[E3]); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  rap := rap || E'\n' || case when msg = 'Ce numéro de groupe existe déjà.' then ok else ko || ' (' || msg || ')' end || ' 3 : numéro unique';
  G2 := public.projet_groupe_creer(C, 8::smallint, array[E3]);

  -- 2. un autre professeur ne voit rien
  perform set_config('request.jwt.claims', json_build_object('sub', P2, 'role', 'authenticated')::text, true);
  begin perform public.projet_cahier(G); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  rap := rap || E'\n' || case when msg = 'Cahier introuvable.' then ok else ko || ' (' || msg || ')' end || ' 4 : autre professeur refusé';

  -- 3. les élèves écrivent
  perform set_config('request.jwt.claims', json_build_object('sub', E1, 'role', 'authenticated')::text, true);
  r := public.projet_mes_groupes();
  rap := rap || E'\n' || case when jsonb_array_length(r) = 1 and (r -> 0 ->> 'numero')::int = 7 then ok else ko || ' (' || r::text || ')' end || ' 5 : l''élève voit son groupe';
  m1 := public.projet_seance_enregistrer(G, 1::smallint, '2026-09-24', 'Choisir le thème', 'Recherche', 'Cours', true, true, 'Contacter la cantine', null);
  perform set_config('request.jwt.claims', json_build_object('sub', E2, 'role', 'authenticated')::text, true);
  begin perform public.projet_seance_enregistrer(G, 1::smallint, null, 'x', 'écrase', '', false, false, '', null); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  rap := rap || E'\n' || case when msg like 'Un camarade vient d’enregistrer%' then ok else ko || ' (' || msg || ')' end || ' 6 : pas d''écrasement silencieux entre camarades';
  m2 := public.projet_seance_enregistrer(G, 1::smallint, '2026-09-24', 'Choisir le thème', 'Recherche complétée', 'Cours', true, true, 'Contacter la cantine', m1);
  rap := rap || E'\n' || case when m2 > m1 or m2 = m1 and (select travail from public.projet_seances where groupe = G and n = 1) = 'Recherche complétée' then ok else ko end || ' 7 : écriture avec la bonne version';
  begin perform public.projet_seance_enregistrer(G, 16::smallint, null, '', 'x', '', false, false, '', null); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  rap := rap || E'\n' || case when msg = 'Séance inconnue.' then ok else ko || ' (' || msg || ')' end || ' 8 : séance au-delà de 15 refusée';
  perform set_config('request.jwt.claims', json_build_object('sub', E3, 'role', 'authenticated')::text, true);
  begin perform public.projet_cahier(G); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  rap := rap || E'\n' || case when msg = 'Cahier introuvable.' then ok else ko || ' (' || msg || ')' end || ' 9 : élève d''un autre groupe refusé';

  -- 4. demande de matériel
  perform set_config('request.jwt.claims', json_build_object('sub', E1, 'role', 'authenticated')::text, true);
  begin perform public.projet_demande_enregistrer(G, null, 4::smallint, '', '', null, '', 'CHIMIE', '[]', '[]', null, true); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  rap := rap || E'\n' || case when msg like 'Pour envoyer la demande%' then ok else ko || ' (' || msg || ')' end || ' 10 : demande incomplète non envoyable';
  D := public.projet_demande_enregistrer(G, null, 4::smallint, 'Hydrodistillation', 'Extraire', '2026-12-17', '14h00', 'CHIMIE', verre, prod, '{"k":"dessin","w":100,"h":60,"el":[]}', true);
  r := (select verrerie from public.projet_demandes where id = D);
  rap := rap || E'\n' || case when jsonb_array_length(r) = 2 and not (r::text like '%pirate%') and (select statut from public.projet_demandes where id = D) = 'envoyee' then ok else ko || ' (' || r::text || ')' end || ' 11 : lignes nettoyées, demande envoyée';
  begin perform public.projet_demande_enregistrer(G, D, 4::smallint, 'Modifiée', '', '2026-12-17', '', 'CHIMIE', verre, prod, null, true); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  rap := rap || E'\n' || case when msg like 'Cette demande est déjà envoyée%' then ok else ko || ' (' || msg || ')' end || ' 12 : demande envoyée figée';
  begin perform public.projet_demande_decider(D, 'validee'); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  rap := rap || E'\n' || case when msg = 'Demande introuvable.' then ok else ko || ' (' || msg || ')' end || ' 13 : un élève ne valide pas';

  -- 5. le professeur : vue d'ensemble, refus, renvoi, validation, retour
  perform set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated')::text, true);
  r := public.projet_groupes_prof(C);
  rap := rap || E'\n' || case when jsonb_array_length(r) = 2 and (r -> 0 ->> 'demandes')::int = 1 and (r -> 0 ->> 'retours')::int = 1 and jsonb_array_length(r -> 0 -> 'membres') = 2
    then ok else ko || ' (' || r::text || ')' end || ' 14 : vue d''ensemble (1 demande, 1 retour à faire)';
  perform public.projet_demande_decider(D, 'refusee', 'Précisez le volume');
  perform set_config('request.jwt.claims', json_build_object('sub', E2, 'role', 'authenticated')::text, true);
  perform public.projet_demande_enregistrer(G, D, 4::smallint, 'Hydrodistillation', 'Extraire', '2026-12-17', '14h00', 'CHIMIE', verre, prod, null, true);
  rap := rap || E'\n' || case when (select statut = 'envoyee' and motif is null from public.projet_demandes where id = D) then ok else ko end || ' 15 : demande refusée corrigée et renvoyée';
  perform set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated')::text, true);
  perform public.projet_demande_decider(D, 'validee');
  r := public.projet_demandes_prof(C, '2026-12-17', '2026-12-17');
  rap := rap || E'\n' || case when jsonb_array_length(r) = 1 and r -> 0 ->> 'statut' = 'validee' and (r -> 0 ->> 'numero')::int = 7 then ok else ko || ' (' || left(r::text, 200) || ')' end || ' 16 : demandes du jour à imprimer';
  perform public.projet_retour(G, 1::smallint, 'Citez vos sources');
  perform public.projet_retour(G, 2::smallint, 'Pensez au protocole');
  r := public.projet_groupes_prof(C);
  rap := rap || E'\n' || case when (r -> 0 ->> 'retours')::int = 0 then ok else ko || ' (' || r::text || ')' end || ' 17 : retour fait, plus rien à faire';
  perform set_config('request.jwt.claims', json_build_object('sub', E1, 'role', 'authenticated')::text, true);
  m1 := public.projet_seance_enregistrer(G, 2::smallint, null, 'Objectifs', 'Séance 2', '', false, true, '', null);
  rap := rap || E'\n' || case when (select ia_verifie = false and retour = 'Pensez au protocole' from public.projet_seances where groupe = G and n = 2) then ok else ko end || ' 18 : séance ne portant qu''un retour écrite sans conflit ; case IA vérifiée ignorée sans IA';
  r := public.projet_cahier(G);
  rap := rap || E'\n' || case when jsonb_array_length(r -> 'seances') = 2 and jsonb_array_length(r -> 'demandes') = 1 and not (r::text like '%' || E1::text || '%') then ok else ko end || ' 19 : cahier complet, sans identifiant interne d''élève';

  -- 6. purge : quand les comptes des membres disparaissent, le groupe et son cahier disparaissent
  delete from auth.users where id in (E1, E2);
  rap := rap || E'\n' || case when not exists (select 1 from public.projet_groupes where id = G) and not exists (select 1 from public.projet_demandes where id = D)
    and exists (select 1 from public.projet_groupes where id = G2) then ok else ko end || ' 20 : groupe sans membre supprimé avec son cahier, l''autre groupe intact';

  raise exception 'BILAN (tout est annulé) :%', rap;
end $$;
