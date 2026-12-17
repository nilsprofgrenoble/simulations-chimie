-- Retour en arrière du script 76 (documents du projet).
-- Les documents eux-mêmes ne sont PAS supprimés : ils restent dans « Mes documents » de leur propriétaire,
-- et les camarades déjà invités le restent (comme un partage ordinaire).
drop trigger if exists projet_membres_docs on public.projet_membres;
drop function if exists public.projet_membre_docs();
drop function if exists public.projet_documents(uuid);
drop function if exists public.projet_doc_retirer(uuid, uuid);
drop function if exists public.projet_doc_lier(uuid, uuid, smallint);
drop function if exists public.projet_doc_inviter(uuid, uuid);
drop table if exists public.projet_docs;
