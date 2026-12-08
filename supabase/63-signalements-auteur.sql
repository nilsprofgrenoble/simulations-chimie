-- ═════════════════════════════════════════════════════════════════
--  SIGNALEMENTS : auteur facultatif + message de remerciement.
--  Un élève ou un professeur connecté peut JOINDRE son compte à un signalement (case à cocher du formulaire, cochée par défaut) :
--    • seul l'administrateur voit l'auteur (identifiant et classe, ou nom du professeur) ;
--    • quand le signalement passe en « corrigé » ou « classé », l'auteur voit UNE fois un message de remerciement ;
--    • si le compte est supprimé (purge du 1er septembre), l'auteur est effacé du signalement (le signalement reste, anonyme).
--  Les signalements envoyés sans compte restent anonymes. Prérequis : 21-signalements.sql. À exécuter UNE fois ; relançable sans risque.
-- ═════════════════════════════════════════════════════════════════
alter table public.signalements add column if not exists auteur uuid references auth.users (id) on delete set null;
alter table public.signalements add column if not exists merci_vu boolean not null default false;
create index if not exists signalements_auteur_idx on public.signalements (auteur) where auteur is not null and not merci_vu;

-- On ne peut joindre que SON propre compte (ou aucun) ; le statut et la note restent réservés à l'administrateur
drop policy if exists signalements_envoi on public.signalements;
create policy signalements_envoi on public.signalements for insert to anon, authenticated
  with check (statut = 'nouveau' and note_admin is null and merci_vu = false and (auteur is null or auteur = auth.uid()));

-- Les signalements traités dont l'auteur n'a pas encore vu le remerciement (jamais la note de l'administrateur)
create or replace function public.mes_merci_signalements() returns table (id bigint, statut text)
language sql stable security definer set search_path = public as $$
  select s.id, s.statut from public.signalements s
  where s.auteur = auth.uid() and not s.merci_vu and s.statut in ('corrige', 'classe') order by s.id;
$$;
create or replace function public.merci_signalements_vu(ids bigint[]) returns void
language sql security definer set search_path = public as $$
  update public.signalements set merci_vu = true where auteur = auth.uid() and id = any(ids);
$$;
-- Pour l'administrateur : qui a envoyé quel signalement
create or replace function public.signalements_auteurs() returns table (id bigint, libelle text)
language sql stable security definer set search_path = public as $$
  select s.id, coalesce('élève ' || e.identifiant || ' (' || c.nom || ')', 'professeur ' || p.nom, 'compte inconnu')
  from public.signalements s
  left join public.eleves e on e.user_id = s.auteur
  left join public.classes c on c.id = e.classe_id
  left join public.professeurs p on p.user_id = s.auteur
  where s.auteur is not null and public.est_admin();
$$;
revoke all on function public.mes_merci_signalements() from public, anon;
revoke all on function public.merci_signalements_vu(bigint[]) from public, anon;
revoke all on function public.signalements_auteurs() from public, anon;
grant execute on function public.mes_merci_signalements() to authenticated;
grant execute on function public.merci_signalements_vu(bigint[]) to authenticated;
grant execute on function public.signalements_auteurs() to authenticated;

-- Vérification : doit afficher 2 colonnes et 3 fonctions
select (select count(*) from information_schema.columns where table_name = 'signalements' and column_name in ('auteur', 'merci_vu')) as colonnes,
       (select count(*) from pg_proc where proname in ('mes_merci_signalements', 'merci_signalements_vu', 'signalements_auteurs')) as fonctions;
