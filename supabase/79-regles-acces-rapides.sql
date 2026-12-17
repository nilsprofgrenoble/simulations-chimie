-- Règles d'accès plus rapides (conseil « auth_rls_initplan » de Supabase, 17/12/2026).
-- Écrites « auth.uid() », ces règles recalculaient l'identité de l'utilisateur pour CHAQUE ligne lue ; « (select auth.uid()) » la calcule
-- une seule fois par requête. Les droits sont exactement les mêmes : seules les 10 règles signalées changent d'écriture.
alter policy conf_bilans_lecture on public.conf_bilans using ((prof_id = (select auth.uid())) or public.est_admin());
alter policy conf_bilans_suppression on public.conf_bilans using (prof_id = (select auth.uid()));
alter policy direct_a_revoir_lecture on public.direct_a_revoir using (((user_id = (select auth.uid())) and (not retire)) or public.prof_de_classe(classe_id));
alter policy direct_bilans_lecture on public.direct_bilans using ((user_id = (select auth.uid())) or public.prof_de_classe(classe_id));
alter policy direct_seances_creation on public.direct_seances
  with check (public.est_prof() and (prof_id = (select auth.uid())) and (public.prof_de_classe(classe_id) or ((classe_id is null) and avec_code)));
alter policy direct_seances_lecture on public.direct_seances using (public.prof_de_classe(classe_id) or ((classe_id is null) and (prof_id = (select auth.uid()))));
alter policy direct_seances_maj on public.direct_seances
  using (public.prof_de_classe(classe_id) or ((classe_id is null) and (prof_id = (select auth.uid()))))
  with check (public.prof_de_classe(classe_id) or ((classe_id is null) and (prof_id = (select auth.uid()))));
alter policy direct_seances_suppression on public.direct_seances
  using ((public.prof_de_classe(classe_id) or ((classe_id is null) and (prof_id = (select auth.uid())))) and (not conservee));
alter policy jeux_scores_lecture on public.jeux_scores using (user_id = (select auth.uid()));
alter policy signalements_envoi on public.signalements
  with check ((statut = 'nouveau') and (note_admin is null) and (merci_vu = false) and ((auteur is null) or (auteur = (select auth.uid()))));
