-- Images des documents (traitement de texte, compte rendu) rangées À PART du document (17/12/2026).
-- Avant : chaque image collée était gardée DANS le document (texte base64) : 100 à 250 ko renvoyés à chaque enregistrement et retéléchargés
-- à chaque ouverture, limite de 400 ko vite atteinte. Désormais l'image est déposée une fois ici ; le document ne garde que son nom
-- (« img:<dossier>/<32 caractères aléatoires>.jpg »), à la même place, avec la même taille et la même mise en page.
-- Les anciennes images (dans le document) restent valables ; le site les range ici peu à peu, quand le document est ouvert.
--
-- Dossier PRIVÉ : une image ne s'affiche que par un lien signé valable un jour, que seuls les utilisateurs connectés peuvent obtenir,
-- et seulement s'ils connaissent son nom (32 caractères aléatoires, écrit dans le document qu'ils lisent).
-- Dépôt : élèves et professeurs connectés, chacun dans son propre dossier, 200 images par jour au plus, 300 ko par image, JPEG seulement.
-- Aucune modification ni suppression par les utilisateurs : une image ne change jamais, les « versions précédentes » restent complètes.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('images-documents', 'images-documents', false, 300000, array['image/jpeg'])
on conflict (id) do update set public = false, file_size_limit = 300000, allowed_mime_types = array['image/jpeg'];

-- plafond quotidien (fonction à droits étendus : elle compte les dépôts de l'utilisateur, rien d'autre)
create or replace function public.images_documents_quota_ok()
 returns boolean language sql stable security definer set search_path to ''
as $$
  select count(*) < 200 from storage.objects o
  where o.bucket_id = 'images-documents' and o.owner = (select auth.uid()) and o.created_at > now() - interval '1 day'
$$;
revoke all on function public.images_documents_quota_ok() from public, anon;
grant execute on function public.images_documents_quota_ok() to authenticated;

drop policy if exists images_documents_depot on storage.objects;
create policy images_documents_depot on storage.objects for insert to authenticated
  with check (bucket_id = 'images-documents'
              and (storage.foldername(name))[1] = (select auth.uid())::text
              and name ~ '^[0-9a-f-]{36}/[0-9a-f]{32}\.jpg$'
              and public.images_documents_quota_ok());
-- lecture (nécessaire pour obtenir un lien signé) : utilisateurs connectés, à condition de connaître le nom exact de l'image
drop policy if exists images_documents_lecture on storage.objects;
create policy images_documents_lecture on storage.objects for select to authenticated
  using (bucket_id = 'images-documents');
