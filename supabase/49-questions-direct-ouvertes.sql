-- 49 : les « Questions en direct » sont ouvertes à tous les enseignants (01/12/2026).
-- Seule la création d'une séance était réservée à l'administrateur ; elle reste limitée aux professeurs de la classe.
drop policy if exists direct_seances_creation on public.direct_seances;
create policy direct_seances_creation on public.direct_seances for insert to authenticated
  with check (public.est_prof() and public.prof_de_classe(classe_id) and prof_id = auth.uid());
