-- ═══════════════════════════════════════════════════════════════════════════
--  35 — Traitement de texte (outil « texte ») : même mécanique que le grapheur et le tableur
--  • La colonne « outil » accepte aussi 'texte' ; « Mon document » est enregistré dans le compte de l'élève (visible de son professeur) ;
--    un document peut être partagé avec des camarades de la même classe (mêmes fonctions grapheur_*).
--  • Prérequis : 34 déjà exécuté. Peut être relancé sans risque.
-- ═══════════════════════════════════════════════════════════════════════════
alter table public.grapheur_espaces drop constraint if exists grapheur_espaces_outil_check;
alter table public.grapheur_espaces add constraint grapheur_espaces_outil_check check (outil in ('grapheur', 'tableur', 'texte'));

create or replace function public.grapheur_sauver_principal(p_etat jsonb, p_outil text default 'grapheur') returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.est_eleve() then raise exception 'Réservé aux élèves connectés.' using errcode = 'P0001'; end if;
  if p_outil not in ('grapheur', 'tableur', 'texte') then raise exception 'Outil inconnu.' using errcode = 'P0001'; end if;
  insert into public.grapheur_espaces (proprietaire, cle, titre, etat, outil)
  values (auth.uid(), case p_outil when 'tableur' then 'tableur' when 'texte' then 'texte' else 'principal' end,
          case p_outil when 'tableur' then 'Mon tableur' when 'texte' then 'Mon document' else 'Mon grapheur' end, p_etat, p_outil)
  on conflict (proprietaire, cle) where cle is not null
  do update set etat = excluded.etat, version = public.grapheur_espaces.version + 1, maj = now();
end $$;

create or replace function public.grapheur_creer(p_titre text, p_etat jsonb, p_outil text default 'grapheur') returns uuid
language plpgsql security definer set search_path = '' as $$
declare nouvel uuid;
begin
  if not public.est_eleve() then raise exception 'Réservé aux élèves connectés.' using errcode = 'P0001'; end if;
  if p_outil not in ('grapheur', 'tableur', 'texte') then raise exception 'Outil inconnu.' using errcode = 'P0001'; end if;
  if (select count(*) from public.grapheur_espaces where proprietaire = auth.uid() and cle is null and outil = p_outil) >= 10 then
    raise exception 'Vous avez déjà 10 fenêtres partagées : supprimez-en une.' using errcode = 'P0001'; end if;
  insert into public.grapheur_espaces (proprietaire, titre, etat, outil)
  values (auth.uid(), left(coalesce(nullif(trim(p_titre), ''), 'Fenêtre partagée'), 60), p_etat, p_outil) returning id into nouvel;
  return nouvel;
end $$;
