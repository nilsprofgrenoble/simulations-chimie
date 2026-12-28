-- 92 : « Selon vous » en direct : l'élève écrit sa raison avec ses mots, avant de voir les raisons proposées (28/12/2026).
--
-- Une phrase courte (160 caractères au plus) par élève et par activité, facultative. Le professeur les lit SANS AUCUN NOM,
-- à partir de 3 phrases. Ajout pur : une table et deux fonctions. Rien d'existant n'est modifié.
--
-- Garanties (les mêmes que pour les réponses, script 87) :
--   • aucun accès direct à la table ; tout passe par les deux fonctions ;
--   • le professeur ne reçoit ni identifiant, ni numéro, ni heure ; un élève ne lit jamais les phrases des autres ;
--   • un élève n'écrit que dans la séance ACTIVE où il est, tant que l'activité est ouverte ;
--   • les phrases sont effacées avec la séance, avec l'élève, ou avec l'élève sans compte.
--
-- Prérequis : 87 et 88. Peut être relancé sans risque. Retour en arrière : 92-phrases-selon-vous-retour.sql.

create table if not exists public.direct_phrases (
  pari_id   uuid not null references public.direct_paris (id) on delete cascade,
  user_id   uuid references public.eleves (user_id) on delete cascade,
  invite_id uuid references public.direct_invites (id) on delete cascade,
  texte     text not null check (char_length(texte) between 1 and 160),
  check (num_nonnulls(user_id, invite_id) = 1)
);
create unique index if not exists direct_phrases_eleve on public.direct_phrases (pari_id, user_id) where user_id is not null;
create unique index if not exists direct_phrases_invite on public.direct_phrases (pari_id, invite_id) where invite_id is not null;
create index if not exists direct_phrases_user_idx on public.direct_phrases (user_id);
create index if not exists direct_phrases_invite_idx on public.direct_phrases (invite_id);

alter table public.direct_phrases enable row level security;
revoke all on public.direct_phrases from public, anon, authenticated;

-- Élèves (compte : p_jeton vide ; code de séance : jeton)
create or replace function public.direct_phrase_ecrire(p_pari uuid, p_texte text, p_jeton uuid default null) returns void
language plpgsql security definer set search_path = '' as $$
declare s uuid; inv uuid; p public.direct_paris; phrase text;
begin
  if p_jeton is not null then
    select i.id, i.seance_id into inv, s from public.direct_invites i where i.jeton = p_jeton;
  elsif public.est_eleve() then
    select d.id into s from public.direct_seances d join public.eleves e on e.classe_id = d.classe_id where e.user_id = auth.uid() and d.active;
  end if;
  select q.* into p from public.direct_paris q join public.direct_seances d on d.id = q.seance_id where q.id = p_pari and q.seance_id = s and d.active and q.etat = 'ouvert';
  if p.id is null then raise exception 'Cette activité n''est plus ouverte.' using errcode = 'P0001'; end if;
  if p.cle not like 'selon-%-doigt' then raise exception 'Cette activité n''attend pas de phrase.' using errcode = 'P0001'; end if;
  phrase := btrim(regexp_replace(coalesce(p_texte, ''), '[[:space:][:cntrl:]]+', ' ', 'g'));
  if char_length(phrase) not between 1 and 160 then raise exception 'La phrase doit tenir en 160 caractères.' using errcode = 'P0001'; end if;
  if inv is not null then
    insert into public.direct_phrases (pari_id, invite_id, texte) values (p.id, inv, phrase)
      on conflict (pari_id, invite_id) where invite_id is not null do update set texte = excluded.texte;
  else
    insert into public.direct_phrases (pari_id, user_id, texte) values (p.id, auth.uid(), phrase)
      on conflict (pari_id, user_id) where user_id is not null do update set texte = excluded.texte;
  end if;
end $$;

-- Professeur : les phrases de l'activité en cours, rangées d'après leur seul contenu ; rien en dessous de 3.
create or replace function public.direct_phrases_lire(p_seance uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare p public.direct_paris; n integer; liste jsonb;
begin
  if p_seance is null or not coalesce(public.direct_prof_de_seance(p_seance), false) then raise exception 'Réservé à l''enseignant de la séance.' using errcode = 'P0001'; end if;
  select * into p from public.direct_paris where seance_id = p_seance and etat <> 'clos';
  if p.id is null then return null; end if;
  select count(*), coalesce(jsonb_agg(texte order by texte), '[]'::jsonb) into n, liste from public.direct_phrases where pari_id = p.id;
  return jsonb_build_object('id', p.id, 'recues', n, 'phrases', case when n >= 3 then liste else '[]'::jsonb end);
end $$;

revoke all on function public.direct_phrase_ecrire(uuid, text, uuid) from public;
grant execute on function public.direct_phrase_ecrire(uuid, text, uuid) to anon, authenticated;
revoke all on function public.direct_phrases_lire(uuid) from public, anon;
grant execute on function public.direct_phrases_lire(uuid) to authenticated;
