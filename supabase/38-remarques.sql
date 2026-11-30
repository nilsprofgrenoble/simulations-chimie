-- 38 · Remarques du professeur sur une copie de devoir (en plus du retour global du script 37).
-- Chaque remarque : { id, ancre (où : « B3 », « question 2 »…, 40 caractères max), t (texte, 300 max), le (date) }. 40 remarques au plus par copie.
-- Le professeur les ajoute / retire ; l'élève les lit sur sa copie. Ajouter une remarque ne modifie pas la copie (version inchangée).
alter table public.grapheur_espaces add column if not exists remarques jsonb not null default '[]'::jsonb;

create or replace function public.grapheur_remarque_ajouter(p_copie uuid, p_ancre text, p_texte text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare g public.grapheur_espaces; r jsonb;
begin
  select * into g from public.grapheur_espaces where id = p_copie for update;
  if g.id is null or g.modele is null or not public.prof_de_eleve(g.proprietaire) then raise exception 'Copie introuvable.' using errcode = 'P0001'; end if;
  if nullif(trim(coalesce(p_texte, '')), '') is null then raise exception 'La remarque est vide.' using errcode = 'P0001'; end if;
  if jsonb_array_length(g.remarques) >= 40 then raise exception 'Au plus 40 remarques par copie.' using errcode = 'P0001'; end if;
  r := jsonb_build_object('id', left(replace(gen_random_uuid()::text, '-', ''), 8), 'ancre', left(trim(coalesce(p_ancre, '')), 40),
                          't', left(trim(p_texte), 300), 'le', to_jsonb(clock_timestamp()));
  update public.grapheur_espaces set remarques = remarques || jsonb_build_array(r) where id = g.id;
  return r;
end $$;

create or replace function public.grapheur_remarque_retirer(p_copie uuid, p_id text) returns void
language plpgsql security definer set search_path = '' as $$
declare g public.grapheur_espaces;
begin
  select * into g from public.grapheur_espaces where id = p_copie for update;
  if g.id is null or g.modele is null or not public.prof_de_eleve(g.proprietaire) then raise exception 'Copie introuvable.' using errcode = 'P0001'; end if;
  update public.grapheur_espaces set remarques = coalesce((select jsonb_agg(x) from jsonb_array_elements(g.remarques) x where x->>'id' <> p_id), '[]'::jsonb) where id = g.id;
end $$;

-- Lire : le bloc « devoir » contient aussi les remarques
create or replace function public.grapheur_lire(p_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare g public.grapheur_espaces; ident text; mem text[]; m public.grapheur_modeles;
begin
  select * into g from public.grapheur_espaces where id = p_id;
  if g.id is null then return null; end if;
  if not (g.proprietaire = auth.uid()
          or exists (select 1 from public.grapheur_invites where espace = g.id and eleve = auth.uid())
          or public.prof_de_eleve(g.proprietaire)) then return null; end if;
  select identifiant into ident from public.eleves where user_id = g.proprietaire;
  select coalesce(array_agg(ie.identifiant order by ie.identifiant), '{}') into mem
    from public.grapheur_invites i join public.eleves ie on ie.user_id = i.eleve where i.espace = g.id;
  if g.modele is not null then select * into m from public.grapheur_modeles where id = g.modele; end if;
  return jsonb_build_object('id', g.id, 'titre', g.titre, 'principal', g.cle is not null, 'etat', g.etat, 'version', g.version, 'maj', g.maj,
                            'proprietaire', ident, 'membres', to_jsonb(mem), 'moi_proprio', g.proprietaire = auth.uid(),
                            'devoir', case when g.modele is null then null else jsonb_build_object('modele', g.modele, 'consigne', m.consigne, 'echeance', m.echeance,
                                        'rendu_le', g.rendu_le, 'retour', g.retour, 'niveau', g.niveau, 'retour_le', g.retour_le, 'remarques', g.remarques) end);
end $$;

revoke all on function public.grapheur_remarque_ajouter(uuid, text, text), public.grapheur_remarque_retirer(uuid, text), public.grapheur_lire(uuid) from public, anon;
grant execute on function public.grapheur_remarque_ajouter(uuid, text, text), public.grapheur_remarque_retirer(uuid, text), public.grapheur_lire(uuid) to authenticated;
