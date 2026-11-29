-- ═════════════════════════════════════════════════════════════════
--  Questions en direct · archives : le professeur peut « conserver » une séance terminée (case conservee).
--  Une séance conservée ne peut pas être supprimée tant qu'elle n'a pas été « déconservée » (filet de sécurité côté serveur).
--  Prérequis : 26 à 31 déjà exécutés. Sans risque, peut être relancé.
-- ═════════════════════════════════════════════════════════════════
alter table public.direct_seances add column if not exists conservee boolean not null default false;
drop policy if exists direct_seances_suppression on public.direct_seances;
create policy direct_seances_suppression on public.direct_seances for delete to authenticated
  using (public.prof_de_classe(classe_id) and not conservee);
