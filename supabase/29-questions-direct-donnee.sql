-- Questions en direct : la relation donnée (« On donne : … ») est séparée de l'énoncé et masquée par défaut ;
-- le professeur la fait apparaître d'un clic, en direct, selon le niveau de ses élèves. Les élèves la reçoivent
-- uniquement quand elle est visible ou quand la question est corrigée (ils n'ont aucun accès direct à la table).
alter table public.direct_questions add column if not exists donnee text;
alter table public.direct_questions add column if not exists donnee_visible boolean not null default false;
alter table public.direct_questions drop constraint if exists direct_questions_donnee_check;
alter table public.direct_questions add constraint direct_questions_donnee_check check (donnee is null or char_length(donnee) <= 400);

create or replace function public.direct_questions_controle() returns trigger language plpgsql set search_path = '' as $$
declare n integer;
begin
  if tg_op = 'INSERT' then
    select count(*) into n from public.direct_questions where seance_id = new.seance_id;
    if n >= 40 then raise exception 'Trop de questions dans cette séance (40 au maximum).' using errcode = 'P0001'; end if;
    new.etat := 'prete'; new.ouverte_le := null;
  else
    new.id := old.id; new.seance_id := old.seance_id;
    if old.etat <> 'prete' then
      new.type := old.type; new.enonce := old.enonce; new.choix := old.choix; new.bonne := old.bonne; new.attendue := old.attendue;
      new.tol_rel := old.tol_rel; new.tol_abs := old.tol_abs; new.unite := old.unite; new.ordre := old.ordre; new.figure := old.figure; new.chapitre := old.chapitre; new.theme := old.theme;
      new.donnee := old.donnee;
      if old.etat = 'corrigee' then new.etat := 'corrigee'; new.explication := old.explication; end if;
    end if;
    if new.etat <> old.etat then
      if not ((old.etat = 'prete' and new.etat = 'ouverte') or (old.etat = 'ouverte' and new.etat = 'fermee')
              or (old.etat = 'fermee' and new.etat in ('ouverte', 'corrigee')) or (old.etat = 'ouverte' and new.etat = 'corrigee')) then
        raise exception 'Changement d''état impossible (% → %).', old.etat, new.etat using errcode = 'P0001';
      end if;
      if new.etat = 'ouverte' then new.ouverte_le := clock_timestamp(); end if;
    else
      new.ouverte_le := old.ouverte_le;
    end if;
    new.maj := now();
  end if;
  return new;
end $$;

create or replace function public.direct_courante() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare cl uuid; s public.direct_seances; q public.direct_questions; r public.direct_reponses; res jsonb;
begin
  if not public.est_eleve() then return jsonb_build_object('seance', false); end if;
  select classe_id into cl from public.eleves where user_id = auth.uid();
  select * into s from public.direct_seances where classe_id = cl and active;
  if s.id is null then return jsonb_build_object('seance', false); end if;
  select * into q from public.direct_questions where seance_id = s.id and etat <> 'prete'
    order by (etat = 'ouverte') desc, ouverte_le desc nulls last limit 1;
  if q.id is null then return jsonb_build_object('seance', true, 'titre', s.titre, 'question', null); end if;
  select * into r from public.direct_reponses where question_id = q.id and user_id = auth.uid();
  res := jsonb_build_object('id', q.id, 'type', q.type, 'enonce', q.enonce, 'choix', q.choix, 'unite', q.unite, 'etat', q.etat, 'figure', q.figure,
                            'donnee', case when q.donnee_visible or q.etat = 'corrigee' then q.donnee else null end,
                            'ma_reponse', case when r.user_id is null then null else jsonb_build_object('choix', r.choix, 'valeur', r.valeur) end);
  if q.etat = 'corrigee' then
    res := res || jsonb_build_object('bonne', q.bonne, 'attendue', q.attendue, 'explication', q.explication,
      'juste', case when r.user_id is null then null else public.direct_juste(q, r.valeur, r.choix) end,
      'repartition', case when q.type = 'qcm' then
        (select coalesce(jsonb_object_agg(c::text, n), '{}'::jsonb) from (select choix as c, count(*) as n from public.direct_reponses where question_id = q.id group by choix) t)
        else null end,
      'nb_reponses', (select count(*) from public.direct_reponses where question_id = q.id));
  end if;
  return jsonb_build_object('seance', true, 'titre', s.titre, 'question', res);
end $$;
