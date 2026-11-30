-- 40 · Dupliquer un devoir déjà déposé vers d'autres classes du professeur (même titre, consigne et document ; date limite au choix).
create or replace function public.grapheur_modele_dupliquer(p_id uuid, p_classes uuid[], p_echeance timestamptz default null) returns integer
language plpgsql security definer set search_path = '' as $$
declare m public.grapheur_modeles; c uuid; n integer := 0;
begin
  if not public.est_prof() then raise exception 'Réservé aux professeurs.' using errcode = 'P0001'; end if;
  select * into m from public.grapheur_modeles where id = p_id;
  if m.id is null or not public.prof_de_classe(m.classe_id) then raise exception 'Devoir introuvable.' using errcode = 'P0001'; end if;
  if p_classes is null or coalesce(array_length(p_classes, 1), 0) = 0 then raise exception 'Choisissez au moins une classe.' using errcode = 'P0001'; end if;
  foreach c in array p_classes loop
    if c <> m.classe_id and public.prof_de_classe(c) then
      insert into public.grapheur_modeles (auteur, classe_id, outil, titre, consigne, etat, echeance)
      values (auth.uid(), c, m.outil, m.titre, m.consigne, m.etat, p_echeance);
      n := n + 1;
    end if;
  end loop;
  if n = 0 then raise exception 'Aucune de ces classes n''est une autre de vos classes.' using errcode = 'P0001'; end if;
  return n;
end $$;
revoke all on function public.grapheur_modele_dupliquer(uuid, uuid[], timestamptz) from public, anon;
grant execute on function public.grapheur_modele_dupliquer(uuid, uuid[], timestamptz) to authenticated;
