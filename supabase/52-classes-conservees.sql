-- ════════════════════════════════════════════════════════════════════════════
--  CLASSES CONSERVÉES (étape 52) : première étape de la purge annuelle des comptes élèves.
--  Sans risque (n'efface rien), peut être relancé.
--
--  Principe (validé le 02/12/2026, voir claude/plan_purge_annuelle.md dans le projet) :
--   • chaque 1er septembre, les comptes élèves et toutes leurs données sont supprimés (première purge : 1er septembre 2027) ;
--   • sauf les classes que leur professeur a choisi de conserver « une année de plus » (ex. suivre des élèves de 1re en Terminale) ;
--   • ce choix vaut pour UNE purge seulement : il est à renouveler chaque année ;
--   • comptes enseignants et documents des enseignants : jamais concernés.
--
--  Colonne « conservee_purge » : année de la purge à laquelle la classe échappe (ex. 2027 = épargnée le 1er septembre 2027).
--  NULL = non conservée. Un professeur ne peut inscrire que l'année de la PROCHAINE purge (pas de conservation pour 5 ans d'un coup).
-- ════════════════════════════════════════════════════════════════════════════

-- Date de la prochaine purge (heure de Paris) : 1er septembre de l'année en cours, ou de l'année suivante passé cette date ; jamais avant 2027.
create or replace function public.prochaine_purge()
returns date language sql stable set search_path = '' as $$
  select greatest(date '2027-09-01',
    case when (now() at time zone 'Europe/Paris')::date < make_date(extract(year from now() at time zone 'Europe/Paris')::int, 9, 1)
         then make_date(extract(year from now() at time zone 'Europe/Paris')::int, 9, 1)
         else make_date(extract(year from now() at time zone 'Europe/Paris')::int + 1, 9, 1) end);
$$;
grant execute on function public.prochaine_purge() to authenticated;

alter table public.classes add column if not exists conservee_purge smallint;
grant update (conservee_purge) on public.classes to authenticated;      -- la règle « classes_renommage » limite aux professeurs de la classe

-- Garde-fou : seule l'année de la prochaine purge (ou rien) est acceptée quand un professeur modifie la colonne.
create or replace function public.classes_conservee_controle()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.conservee_purge is distinct from old.conservee_purge
     and new.conservee_purge is not null
     and new.conservee_purge <> extract(year from public.prochaine_purge())::int then
    raise exception 'Une classe ne peut être conservée que pour la prochaine purge (1er septembre %).', extract(year from public.prochaine_purge())::int
      using errcode = '22023';
  end if;
  return new;
end $$;

drop trigger if exists classes_conservee_controle on public.classes;
create trigger classes_conservee_controle before update of conservee_purge on public.classes
  for each row execute function public.classes_conservee_controle();

-- Classe sur deux ans (BTS…) : cochée par le professeur, à la création ou dans les réglages.
-- Effet (appliqué par la purge, étape 2) : la classe est conservée automatiquement à sa PREMIÈRE purge
-- (classe créée depuis le 1er juillet de l'année précédant la purge), puis purgée normalement à la fin du cycle.
alter table public.classes add column if not exists deux_ans boolean not null default false;
grant update (deux_ans) on public.classes to authenticated;      -- la règle « classes_renommage » limite aux professeurs de la classe

-- Classe d'essai épargnée pour toujours (ex. classe « Enseignant » de l'administrateur). Aucun droit de modification pour les professeurs.
alter table public.classes add column if not exists jamais_purgee boolean not null default false;
update public.classes c set jamais_purgee = true from public.professeurs p where p.user_id = c.prof_id and p.admin and c.nom = 'Enseignant';

select 'classes.conservee_purge' as ok, public.prochaine_purge() as prochaine_purge;
