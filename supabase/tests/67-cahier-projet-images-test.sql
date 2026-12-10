-- Test du script 67 (images des séances). Tout est créé puis ANNULÉ : le message d'erreur final contient le bilan (« BILAN : », tout doit être OK).
-- Prérequis : les scripts 66 et 67 sont appliqués. Comptes fictifs (@test.invalid) : aucun vrai élève ni professeur n'est touché.
do $$
declare
  P uuid := gen_random_uuid(); P2 uuid := gen_random_uuid(); E1 uuid := gen_random_uuid(); E2 uuid := gen_random_uuid(); E3 uuid := gen_random_uuid();
  C uuid := gen_random_uuid(); C2 uuid := gen_random_uuid(); G uuid; I1 uuid; I2 uuid; r jsonb; msg text; rap text := '';
  img text := 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ==';
  ok text := 'OK'; ko text := 'ÉCHEC';
begin
  insert into auth.users (id, aud, role, email) select u, 'authenticated', 'authenticated', u::text || '@test.invalid' from unnest(array[P, P2, E1, E2, E3]) u;
  insert into public.professeurs (user_id, nom) values (P, 'Prof P'), (P2, 'Prof P2');
  insert into public.classes (id, prof_id, nom, prefixe) values (C, P, 'zz-test', 'zzt'), (C2, P2, 'zz-autre', 'zza');
  insert into public.eleves (user_id, classe_id, identifiant) values (E1, C, 'zzt-01'), (E2, C, 'zzt-02'), (E3, C, 'zzt-03');
  perform set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated')::text, true);
  G := public.projet_groupe_creer(C, 7::smallint, array[E1, E2]);

  -- 1. un membre ajoute des images
  perform set_config('request.jwt.claims', json_build_object('sub', E1, 'role', 'authenticated')::text, true);
  I1 := public.projet_image_ajouter(G, 2::smallint, img, '  Montage à reflux  ');
  r := public.projet_images(G, 2::smallint);
  rap := rap || E'\n' || case when jsonb_array_length(r) = 1 and r -> 0 ->> 'legende' = 'Montage à reflux' and r -> 0 ->> 'image' = img then ok else ko || ' (' || left(r::text, 120) || ')' end || ' 1 : image ajoutée, légende nettoyée';
  begin perform public.projet_image_ajouter(G, 2::smallint, 'data:image/png;base64,AAAA', ''); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  rap := rap || E'\n' || case when msg like 'Image non reconnue%' then ok else ko || ' (' || msg || ')' end || ' 2 : seul le JPEG est accepté';
  begin perform public.projet_image_ajouter(G, 2::smallint, 'data:image/jpeg;base64,' || repeat('A', 160000), ''); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  rap := rap || E'\n' || case when msg like 'Cette image est trop lourde%' then ok else ko || ' (' || msg || ')' end || ' 3 : image trop lourde refusée';
  begin perform public.projet_image_ajouter(G, 16::smallint, img, ''); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  rap := rap || E'\n' || case when msg = 'Séance inconnue.' then ok else ko || ' (' || msg || ')' end || ' 4 : séance inconnue refusée';
  perform public.projet_image_ajouter(G, 2::smallint, img, 'b'); perform public.projet_image_ajouter(G, 2::smallint, img, 'c'); I2 := public.projet_image_ajouter(G, 2::smallint, img, 'd');
  begin perform public.projet_image_ajouter(G, 2::smallint, img, 'e'); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  rap := rap || E'\n' || case when msg like 'Une séance accepte 4 images%' then ok else ko || ' (' || msg || ')' end || ' 5 : 4 images au plus par séance';

  -- 2. droits
  perform set_config('request.jwt.claims', json_build_object('sub', E3, 'role', 'authenticated')::text, true);
  begin perform public.projet_images(G); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  rap := rap || E'\n' || case when msg = 'Cahier introuvable.' then ok else ko || ' (' || msg || ')' end || ' 6 : élève d''un autre groupe : lecture refusée';
  begin perform public.projet_image_ajouter(G, 1::smallint, img, ''); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  rap := rap || E'\n' || case when msg = 'Cahier introuvable.' then ok else ko || ' (' || msg || ')' end || ' 7 : élève d''un autre groupe : ajout refusé';
  begin perform public.projet_image_supprimer(I1); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  rap := rap || E'\n' || case when msg = 'Image introuvable.' then ok else ko || ' (' || msg || ')' end || ' 8 : élève d''un autre groupe : suppression refusée';
  perform set_config('request.jwt.claims', json_build_object('sub', P2, 'role', 'authenticated')::text, true);
  begin perform public.projet_images(G); msg := 'accepté'; exception when others then msg := sqlerrm; end;
  rap := rap || E'\n' || case when msg = 'Cahier introuvable.' then ok else ko || ' (' || msg || ')' end || ' 9 : professeur d''une autre classe refusé';
  perform set_config('request.jwt.claims', json_build_object('sub', P, 'role', 'authenticated')::text, true);
  r := public.projet_images(G);
  rap := rap || E'\n' || case when jsonb_array_length(r) = 4 then ok else ko || ' (' || jsonb_array_length(r) || ')' end || ' 10 : le professeur lit toutes les images du cahier';

  -- 3. légende, suppression, cahier
  perform set_config('request.jwt.claims', json_build_object('sub', E2, 'role', 'authenticated')::text, true);
  perform public.projet_image_legende(I1, 'Nouvelle légende');
  rap := rap || E'\n' || case when (select legende from public.projet_images where id = I1) = 'Nouvelle légende' then ok else ko end || ' 11 : un camarade modifie la légende';
  perform public.projet_image_supprimer(I2);
  rap := rap || E'\n' || case when not exists (select 1 from public.projet_images where id = I2) then ok else ko end || ' 12 : un camarade supprime une image';
  perform public.projet_seance_enregistrer(G, 2::smallint, null, 'Obj', 'Texte', '', false, false, '', null);
  r := public.projet_cahier(G);
  rap := rap || E'\n' || case when (r -> 'seances' -> 0 ->> 'nb_images')::int = 3 and r -> 'seances' -> 0 ->> 'par' = 'zzt-02' and not (r::text like '%' || E2::text || '%') and not (r::text like '%base64%')
    then ok else ko || ' (' || left(r::text, 200) || ')' end || ' 13 : cahier : nombre d''images et auteur (pseudo), sans les images ni identifiant interne';
  perform public.projet_seance_enregistrer(G, 2::smallint, null, 'Obj2', 'Texte2', '', false, false, '', (r -> 'seances' -> 0 ->> 'maj')::timestamptz);
  rap := rap || E'\n' || case when (select count(*) from public.projet_images where groupe = G) = 3 then ok else ko end || ' 14 : réécrire le texte de la séance ne touche pas aux images';

  -- 4. purge
  delete from public.projet_groupes where id = G;
  rap := rap || E'\n' || case when not exists (select 1 from public.projet_images where groupe = G) then ok else ko end || ' 15 : groupe supprimé, images supprimées';

  raise exception 'BILAN (tout est annulé) :%', rap;
end $$;
