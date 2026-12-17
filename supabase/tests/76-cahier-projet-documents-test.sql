-- Test du script 76 (documents du projet). Tout est créé puis ANNULÉ : le message d'erreur final contient le bilan (« BILAN : », tout doit être OK).
-- Prérequis : les scripts 66 et 76 sont appliqués (ou ce test est envoyé dans le même envoi que le script 76 : tout est alors annulé ensemble).
-- Comptes fictifs (@test.invalid) : aucun vrai élève ni professeur n'est touché.
do $$
declare
  P uuid := gen_random_uuid(); P2 uuid := gen_random_uuid(); E1 uuid := gen_random_uuid(); E2 uuid := gen_random_uuid(); E3 uuid := gen_random_uuid(); E4 uuid := gen_random_uuid();
  C uuid := gen_random_uuid(); C2 uuid := gen_random_uuid(); G uuid; G2 uuid; D1 uuid; D2 uuid; D3 uuid; r jsonb; msg text; rap text := ''; k int;
  ok text := 'OK'; ko text := 'ÉCHEC';
begin
  insert into auth.users (id, aud, role, email) select u, 'authenticated', 'authenticated', u::text || '@test.invalid' from unnest(array[P, P2, E1, E2, E3, E4]) u;
  insert into public.professeurs (user_id, nom) values (P, 'Prof P'), (P2, 'Prof P2');
  insert into public.classes (id, prof_id, nom, prefixe) values (C, P, 'zz-test', 'zzt'), (C2, P2, 'zz-autre', 'zza');
  insert into public.eleves (user_id, classe_id, identifiant) values (E1, C, 'zzt-01'), (E2, C, 'zzt-02'), (E3, C, 'zzt-03'), (E4, C, 'zzt-04');
  perform set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated')::text, true);
  G := public.projet_groupe_creer(C, 7::smallint, array[E1, E2]);
  G2 := public.projet_groupe_creer(C, 8::smallint, array[E3]);

  -- 1. un membre crée un tableur et l'ajoute au projet : son camarade y est invité
  perform set_config('request.jwt.claims', json_build_object('sub', E1, 'role', 'authenticated')::text, true);
  D1 := public.grapheur_creer('Titrage du vinaigre', '{"c":{},"f":{},"nl":30,"nc":8,"cs":0}'::jsonb, 'tableur');
  perform public.projet_doc_lier(G, D1, 3::smallint);
  r := public.projet_documents(G);
  rap := rap || E'\n' || case when jsonb_array_length(r) = 1 and r -> 0 ->> 'titre' = 'Titrage du vinaigre' and r -> 0 ->> 'outil' = 'tableur' and (r -> 0 ->> 'n')::int = 3
    and r -> 0 ->> 'proprietaire' = 'zzt-01' and (r -> 0 ->> 'moi_proprio')::boolean then ok else ko || ' (' || left(r::text, 160) || ')' end || ' 1 : document ajouté et listé';
  rap := rap || E'\n' || case when exists (select 1 from public.grapheur_invites where espace = D1 and eleve = E2) and not exists (select 1 from public.grapheur_invites where espace = D1 and eleve = E1)
    then ok else ko end || ' 2 : le camarade est invité (pas le propriétaire)';
  perform public.projet_doc_lier(G, D1, 3::smallint);
  rap := rap || E'\n' || case when (select count(*) from public.projet_docs where groupe = G) = 1 then ok else ko end || ' 3 : ajouter deux fois ne double pas';

  -- 2. le camarade lit et écrit le document, le liste aussi ; il ne peut pas ajouter un document qui n'est pas à lui
  perform set_config('request.jwt.claims', json_build_object('sub', E2, 'role', 'authenticated')::text, true);
  r := public.grapheur_lire(D1);
  rap := rap || E'\n' || case when r ->> 'id' = D1::text then ok else ko end || ' 4 : le camarade ouvre le document';
  r := public.grapheur_ecrire(D1, (r ->> 'version')::int, '{"c":{"A1":"V (mL)"},"f":{},"nl":30,"nc":8,"cs":0}'::jsonb);
  rap := rap || E'\n' || case when (r ->> 'ok')::boolean then ok else ko || ' (' || r::text || ')' end || ' 5 : le camarade modifie le document';
  r := public.projet_documents(G);
  rap := rap || E'\n' || case when jsonb_array_length(r) = 1 and not (r -> 0 ->> 'moi_proprio')::boolean then ok else ko end || ' 6 : le camarade voit le document (pas propriétaire)';
  begin perform public.projet_doc_lier(G, D1, null); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  rap := rap || E'\n' || case when msg like 'Document introuvable%' then ok else ko || ' (' || msg || ')' end || ' 7 : un camarade (non propriétaire) ne peut pas le relier lui-même';
  begin
    D2 := public.grapheur_creer('Notes', '{}'::jsonb, 'texte');
    perform set_config('request.jwt.claims', json_build_object('sub', E1, 'role', 'authenticated')::text, true);
    perform public.projet_doc_lier(G, D2, null); msg := 'accepté';
  exception when others then msg := sqlerrm; end;
  rap := rap || E'\n' || case when msg like 'Document introuvable%' then ok else ko || ' (' || msg || ')' end || ' 8 : on n''ajoute pas le document d''un autre';

  -- 3. droits des autres
  perform set_config('request.jwt.claims', json_build_object('sub', E3, 'role', 'authenticated')::text, true);
  r := public.projet_documents(G);
  rap := rap || E'\n' || case when jsonb_array_length(r) = 0 then ok else ko end || ' 9 : élève d''un autre groupe : liste vide';
  D3 := public.grapheur_creer('Mesures', '{}'::jsonb, 'tableur');
  begin perform public.projet_doc_lier(G, D3, null); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  rap := rap || E'\n' || case when msg = 'Cahier introuvable.' then ok else ko || ' (' || msg || ')' end || ' 10 : élève d''un autre groupe : ajout refusé';
  begin perform public.projet_doc_retirer(G, D1); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  rap := rap || E'\n' || case when msg = 'Cahier introuvable.' then ok else ko || ' (' || msg || ')' end || ' 11 : élève d''un autre groupe : retrait refusé';
  rap := rap || E'\n' || case when public.grapheur_lire(D1) is null then ok else ko end || ' 12 : élève d''un autre groupe : document illisible';
  perform set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated')::text, true);
  r := public.projet_documents(G);
  rap := rap || E'\n' || case when jsonb_array_length(r) = 1 and public.grapheur_lire(D1) is not null then ok else ko end || ' 13 : le professeur voit et lit le document';
  perform set_config('request.jwt.claims', json_build_object('sub', P2, 'role', 'authenticated')::text, true);
  r := public.projet_documents(G);
  rap := rap || E'\n' || case when jsonb_array_length(r) = 0 then ok else ko end || ' 14 : professeur d''une autre classe : rien';

  -- 4. membres qui changent
  perform set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated')::text, true);
  perform public.projet_groupe_membres(G, array[E1, E4]);
  rap := rap || E'\n' || case when exists (select 1 from public.grapheur_invites where espace = D1 and eleve = E4) and not exists (select 1 from public.grapheur_invites where espace = D1 and eleve = E2)
    then ok else ko end || ' 15 : nouveau membre invité, ancien membre retiré';

  -- 5. retrait du projet : le document reste au propriétaire, le camarade n'y a plus accès
  perform set_config('request.jwt.claims', json_build_object('sub', E4, 'role', 'authenticated')::text, true);
  perform public.projet_doc_retirer(G, D1);
  rap := rap || E'\n' || case when not exists (select 1 from public.projet_docs where espace = D1) and exists (select 1 from public.grapheur_espaces where id = D1)
    and not exists (select 1 from public.grapheur_invites where espace = D1) then ok else ko end || ' 16 : retiré du projet, document gardé, plus d''invitation';

  -- 6. corbeille : un document supprimé disparaît de la liste, restauré il revient
  perform set_config('request.jwt.claims', json_build_object('sub', E1, 'role', 'authenticated')::text, true);
  perform public.projet_doc_lier(G, D1, null);
  perform public.grapheur_supprimer(D1);
  k := jsonb_array_length(public.projet_documents(G));
  perform public.grapheur_restaurer(D1);
  rap := rap || E'\n' || case when k = 0 and jsonb_array_length(public.projet_documents(G)) = 1 and exists (select 1 from public.grapheur_invites where espace = D1 and eleve = E4)
    then ok else ko || ' (' || k || ')' end || ' 17 : corbeille puis restauration : le document revient dans le projet';

  -- 7. un document de devoir ne s'ajoute pas
  update public.grapheur_espaces set cle = 'principal-test' where id = D1;
  delete from public.projet_docs where espace = D1;
  begin perform public.projet_doc_lier(G, D1, null); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  rap := rap || E'\n' || case when msg like 'Ce document appartient à un devoir%' then ok else ko || ' (' || msg || ')' end || ' 18 : document de devoir (ou principal) refusé';

  -- 8. groupe supprimé : les liens partent avec lui
  perform public.projet_doc_lier(G, (select public.grapheur_creer('Autre', '{}'::jsonb, 'texte')), null);
  perform set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated')::text, true);
  perform public.projet_groupe_supprimer(G);
  rap := rap || E'\n' || case when not exists (select 1 from public.projet_docs where groupe = G) then ok else ko end || ' 19 : groupe supprimé, liens supprimés';

  raise exception 'BILAN :%', rap;
end $$;
