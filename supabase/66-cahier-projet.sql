-- ════════════════════════════════════════════════════════════════════════
--  66 · CAHIER DE PROJET (TSTL) ET DEMANDES DE MATÉRIEL
--  Un groupe de projet (projet_groupes) appartient à une classe ; tous les professeurs de la classe le gèrent.
--  Ses membres (projet_membres) sont des élèves de la classe, un seul groupe de projet par élève et par classe.
--  Le cahier : une page de garde (thématique, problématique) et des séances (projet_seances, créées à la première écriture),
--  que tous les membres écrivent ; le professeur y laisse un retour par séance.
--  Écriture à plusieurs : chaque enregistrement envoie la date de la version lue (p_maj) ; si un camarade a enregistré entre-temps,
--  l'enregistrement est refusé avec un message clair (rien n'est écrasé sans le savoir).
--  Demandes de matériel (projet_demandes) : brouillon → envoyée → validée ou refusée (motif) ; une demande refusée se corrige et se renvoie ;
--  une demande validée est figée. Le schéma est un dessin de l'éditeur du site (jsonb, images comprises), nettoyé par le site à l'affichage.
--  Les techniciennes n'utilisent pas le site : le professeur imprime les fiches.
--  Aucun nom d'élève : les membres sont des identifiants de comptes. Quand les comptes élèves sont supprimés (purge annuelle, suppression de
--  la classe), les membres disparaissent par cascade, et un groupe sans plus aucun membre est supprimé avec tout son cahier.
--  Aucun accès direct aux tables : tout passe par des fonctions qui vérifient les droits. Peut être relancé sans risque.
--  Retour en arrière : 66-cahier-projet-retour.sql.
-- ════════════════════════════════════════════════════════════════════════

create table if not exists public.projet_groupes (
  id            uuid primary key default gen_random_uuid(),
  classe_id     uuid not null references public.classes (id) on delete cascade,
  numero        smallint not null check (numero between 1 and 99),
  thematique    text not null default '' check (char_length(thematique) <= 200),
  problematique text not null default '' check (char_length(problematique) <= 600),
  nb_seances    smallint not null default 15 check (nb_seances between 1 and 30),
  cree_le       timestamptz not null default now(),
  maj           timestamptz not null default now(),
  unique (classe_id, numero)
);

create table if not exists public.projet_membres (
  groupe    uuid not null references public.projet_groupes (id) on delete cascade,
  eleve     uuid not null references public.eleves (user_id) on delete cascade,
  classe_id uuid not null references public.classes (id) on delete cascade,
  primary key (groupe, eleve),
  unique (classe_id, eleve)                      -- un seul groupe de projet par élève dans une classe
);
create index if not exists projet_membres_eleve_idx on public.projet_membres (eleve);

create table if not exists public.projet_seances (
  groupe    uuid not null references public.projet_groupes (id) on delete cascade,
  n         smallint not null check (n between 1 and 30),
  date_s    date,
  objectifs text not null default '' check (char_length(objectifs) <= 2000),
  travail   text not null default '' check (char_length(travail) <= 30000),
  sources   text not null default '' check (char_length(sources) <= 3000),
  ia        boolean not null default false,
  ia_verifie boolean not null default false,
  pense     text not null default '' check (char_length(pense) <= 1000),
  retour    text check (retour is null or char_length(retour) <= 1500),
  retour_le timestamptz,
  maj       timestamptz not null default now(),
  maj_par   uuid,
  primary key (groupe, n)
);

create table if not exists public.projet_demandes (
  id          uuid primary key default gen_random_uuid(),
  groupe      uuid not null references public.projet_groupes (id) on delete cascade,
  seance      smallint check (seance is null or seance between 1 and 30),
  titre       text not null default '' check (char_length(titre) <= 120),
  objectifs   text not null default '' check (char_length(objectifs) <= 1000),
  date_manip  date,
  heure       text not null default '' check (char_length(heure) <= 20),
  matiere     text not null default 'CHIMIE' check (matiere in ('PHYSIQUE', 'CHIMIE')),
  verrerie    jsonb not null default '[]'::jsonb check (jsonb_typeof(verrerie) = 'array'),
  solutions   jsonb not null default '[]'::jsonb check (jsonb_typeof(solutions) = 'array'),
  dessin      jsonb check (dessin is null or (jsonb_typeof(dessin) = 'object' and octet_length(dessin::text) <= 160000)),
  statut      text not null default 'brouillon' check (statut in ('brouillon', 'envoyee', 'validee', 'refusee')),
  motif       text check (motif is null or char_length(motif) <= 300),
  envoyee_le  timestamptz,
  decidee_le  timestamptz,
  imprimee_le timestamptz,
  cree_le     timestamptz not null default now(),
  maj         timestamptz not null default now()
);
create index if not exists projet_demandes_groupe_idx on public.projet_demandes (groupe);
create index if not exists projet_demandes_date_idx on public.projet_demandes (date_manip) where statut in ('envoyee', 'validee');

alter table public.projet_groupes enable row level security;
alter table public.projet_membres enable row level security;
alter table public.projet_seances enable row level security;
alter table public.projet_demandes enable row level security;
revoke all on public.projet_groupes, public.projet_membres, public.projet_seances, public.projet_demandes from anon, authenticated;
grant all on public.projet_groupes, public.projet_membres, public.projet_seances, public.projet_demandes to service_role;

-- Un groupe qui n'a plus aucun membre (comptes supprimés) disparaît avec son cahier et ses demandes.
create or replace function public.projet_groupe_vide() returns trigger
 language plpgsql security definer set search_path = '' as $$
begin
  delete from public.projet_groupes g where g.id = old.groupe and not exists (select 1 from public.projet_membres m where m.groupe = old.groupe);
  return null;
end $$;
drop trigger if exists projet_membres_vide on public.projet_membres;
create trigger projet_membres_vide after delete on public.projet_membres for each row execute function public.projet_groupe_vide();

-- ── Outils internes ──
create or replace function public.projet_prof(p_groupe uuid) returns boolean
 language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.projet_groupes g where g.id = p_groupe and public.est_prof() and public.prof_de_classe(g.classe_id));
$$;
create or replace function public.projet_membre(p_groupe uuid) returns boolean
 language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.projet_membres m where m.groupe = p_groupe and m.eleve = auth.uid());
$$;
-- Lignes de matériel nettoyées : 40 au plus, champs coupés, lignes sans nom retirées
create or replace function public.projet_lignes(p jsonb, k2 text) returns jsonb
 language sql immutable set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('nom', left(btrim(x ->> 'nom'), 120), k2, left(btrim(coalesce(x ->> k2, '')), 60), 'quantite', left(btrim(coalesce(x ->> 'quantite', '')), 60)) order by o), '[]'::jsonb)
  from (select x, o from jsonb_array_elements(case when jsonb_typeof(p) = 'array' then p else '[]'::jsonb end) with ordinality t(x, o)
        where jsonb_typeof(x) = 'object' and btrim(coalesce(x ->> 'nom', '')) <> '' limit 40) s;
$$;
revoke all on function public.projet_groupe_vide(), public.projet_prof(uuid), public.projet_membre(uuid), public.projet_lignes(jsonb, text) from public, anon, authenticated;

-- Membres valides : élèves de la classe, sans autre groupe de projet dans cette classe (hors le groupe p_groupe)
create or replace function public.projet_membres_ok(p_classe uuid, p_groupe uuid, p_membres uuid[]) returns uuid[]
 language plpgsql stable security definer set search_path = '' as $$
declare r uuid[];
begin
  select array_agg(distinct e.user_id) into r from public.eleves e where e.classe_id = p_classe and e.user_id = any (coalesce(p_membres, '{}'));
  if r is null then raise exception 'Choisissez au moins un élève.' using errcode = 'P0001'; end if;
  if cardinality(r) > 6 then raise exception 'Un groupe compte 6 élèves au plus.' using errcode = 'P0001'; end if;
  if exists (select 1 from public.projet_membres m where m.classe_id = p_classe and m.eleve = any (r) and m.groupe is distinct from p_groupe) then
    raise exception 'Un des élèves choisis est déjà dans un autre groupe de projet.' using errcode = 'P0001'; end if;
  return r;
end $$;
revoke all on function public.projet_membres_ok(uuid, uuid, uuid[]) from public, anon, authenticated;

-- ── Professeur : groupes ──
create or replace function public.projet_groupe_creer(p_classe uuid, p_numero smallint, p_membres uuid[], p_thematique text default '') returns uuid
 language plpgsql volatile security definer set search_path = '' as $$
declare g uuid; m uuid[];
begin
  if not (public.est_prof() and public.prof_de_classe(p_classe)) then raise exception 'Classe introuvable.' using errcode = 'P0001'; end if;
  if (select count(*) from public.projet_groupes where classe_id = p_classe) >= 30 then raise exception 'Cette classe a déjà 30 groupes de projet.' using errcode = 'P0001'; end if;
  if exists (select 1 from public.projet_groupes where classe_id = p_classe and numero = p_numero) then raise exception 'Ce numéro de groupe existe déjà.' using errcode = 'P0001'; end if;
  m := public.projet_membres_ok(p_classe, null, p_membres);
  insert into public.projet_groupes (classe_id, numero, thematique) values (p_classe, p_numero, left(btrim(coalesce(p_thematique, '')), 200)) returning id into g;
  insert into public.projet_membres (groupe, eleve, classe_id) select g, x, p_classe from unnest(m) x;
  return g;
end $$;

-- Remplacer les membres (les nouveaux sont ajoutés AVANT le retrait des anciens : le groupe n'est jamais vide)
create or replace function public.projet_groupe_membres(p_groupe uuid, p_membres uuid[]) returns void
 language plpgsql volatile security definer set search_path = '' as $$
declare c uuid; m uuid[];
begin
  if not public.projet_prof(p_groupe) then raise exception 'Groupe introuvable.' using errcode = 'P0001'; end if;
  select classe_id into c from public.projet_groupes where id = p_groupe;
  m := public.projet_membres_ok(c, p_groupe, p_membres);
  insert into public.projet_membres (groupe, eleve, classe_id) select p_groupe, x, c from unnest(m) x on conflict do nothing;
  delete from public.projet_membres where groupe = p_groupe and not (eleve = any (m));
  update public.projet_groupes set maj = now() where id = p_groupe;
end $$;

create or replace function public.projet_groupe_reglages(p_groupe uuid, p_numero smallint, p_nb_seances smallint) returns void
 language plpgsql volatile security definer set search_path = '' as $$
begin
  if not public.projet_prof(p_groupe) then raise exception 'Groupe introuvable.' using errcode = 'P0001'; end if;
  if exists (select 1 from public.projet_groupes a join public.projet_groupes b on b.classe_id = a.classe_id where a.id = p_groupe and b.id <> p_groupe and b.numero = p_numero) then
    raise exception 'Ce numéro de groupe existe déjà.' using errcode = 'P0001'; end if;
  if p_nb_seances < (select coalesce(max(n), 1) from public.projet_seances where groupe = p_groupe and (travail <> '' or objectifs <> '')) then
    raise exception 'Des séances déjà écrites seraient masquées : choisissez un nombre plus grand.' using errcode = 'P0001'; end if;
  update public.projet_groupes set numero = p_numero, nb_seances = p_nb_seances, maj = now() where id = p_groupe;
end $$;

create or replace function public.projet_groupe_supprimer(p_groupe uuid) returns void
 language plpgsql volatile security definer set search_path = '' as $$
begin
  if not public.projet_prof(p_groupe) then raise exception 'Groupe introuvable.' using errcode = 'P0001'; end if;
  delete from public.projet_groupes where id = p_groupe;
end $$;

-- Vue d'ensemble d'une classe : groupes, membres (identifiants), avancement, retours à faire, demandes à valider
create or replace function public.projet_groupes_prof(p_classe uuid) returns jsonb
 language plpgsql stable security definer set search_path = '' as $$
begin
  if not (public.est_prof() and public.prof_de_classe(p_classe)) then raise exception 'Classe introuvable.' using errcode = 'P0001'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object(
      'id', g.id, 'numero', g.numero, 'thematique', g.thematique, 'nb_seances', g.nb_seances,
      'membres', (select coalesce(jsonb_agg(jsonb_build_object('eleve', e.user_id, 'identifiant', e.identifiant) order by e.identifiant), '[]') from public.projet_membres m join public.eleves e on e.user_id = m.eleve where m.groupe = g.id),
      'ecrites', (select count(*) from public.projet_seances s where s.groupe = g.id and s.travail <> ''),
      'retours', (select count(*) from public.projet_seances s where s.groupe = g.id and s.travail <> '' and (s.retour_le is null or s.maj > s.retour_le)),
      'demandes', (select count(*) from public.projet_demandes d where d.groupe = g.id and d.statut = 'envoyee'),
      'maj', greatest(g.maj, (select max(s.maj) from public.projet_seances s where s.groupe = g.id))
    ) order by g.numero) from public.projet_groupes g where g.classe_id = p_classe), '[]'::jsonb);
end $$;

-- Retour du professeur sur une séance (crée la séance si besoin ; texte vide = retirer le retour)
create or replace function public.projet_retour(p_groupe uuid, p_n smallint, p_retour text) returns void
 language plpgsql volatile security definer set search_path = '' as $$
declare t text := nullif(left(btrim(coalesce(p_retour, '')), 1500), '');
begin
  if not public.projet_prof(p_groupe) then raise exception 'Groupe introuvable.' using errcode = 'P0001'; end if;
  insert into public.projet_seances (groupe, n, retour, retour_le) values (p_groupe, p_n, t, case when t is null then null else now() end)
  on conflict (groupe, n) do update set retour = t, retour_le = case when t is null then null else now() end;
end $$;

-- Demandes d'une classe à traiter ou à imprimer : envoyées et validées, par date de manipulation (p_du/p_au facultatifs)
create or replace function public.projet_demandes_prof(p_classe uuid, p_du date default null, p_au date default null) returns jsonb
 language plpgsql stable security definer set search_path = '' as $$
begin
  if not (public.est_prof() and public.prof_de_classe(p_classe)) then raise exception 'Classe introuvable.' using errcode = 'P0001'; end if;
  return coalesce((select jsonb_agg(to_jsonb(d) || jsonb_build_object('numero', g.numero, 'classe', c.nom) order by d.date_manip nulls last, g.numero)
    from public.projet_demandes d join public.projet_groupes g on g.id = d.groupe join public.classes c on c.id = g.classe_id
    where g.classe_id = p_classe and d.statut in ('envoyee', 'validee')
      and (p_du is null or d.date_manip >= p_du) and (p_au is null or d.date_manip <= p_au)), '[]'::jsonb);
end $$;

create or replace function public.projet_demande_decider(p_id uuid, p_statut text, p_motif text default null) returns void
 language plpgsql volatile security definer set search_path = '' as $$
declare d record;
begin
  select * into d from public.projet_demandes where id = p_id;
  if d.id is null or not public.projet_prof(d.groupe) then raise exception 'Demande introuvable.' using errcode = 'P0001'; end if;
  if p_statut not in ('validee', 'refusee', 'envoyee') then raise exception 'Décision inconnue.' using errcode = 'P0001'; end if;
  if d.statut = 'brouillon' then raise exception 'Le groupe n’a pas encore envoyé cette demande.' using errcode = 'P0001'; end if;
  update public.projet_demandes set statut = p_statut, motif = case when p_statut = 'refusee' then nullif(left(btrim(coalesce(p_motif, '')), 300), '') else null end,
    decidee_le = case when p_statut = 'envoyee' then null else now() end, maj = now() where id = p_id;
end $$;

create or replace function public.projet_demandes_imprimees(p_ids uuid[]) returns void
 language plpgsql volatile security definer set search_path = '' as $$
begin
  update public.projet_demandes d set imprimee_le = now() where d.id = any (p_ids) and d.statut = 'validee' and public.projet_prof(d.groupe);
end $$;

-- ── Élève ──
create or replace function public.projet_mes_groupes() returns jsonb
 language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'numero', g.numero, 'thematique', g.thematique, 'classe', c.nom) order by g.numero), '[]'::jsonb)
  from public.projet_membres m join public.projet_groupes g on g.id = m.groupe join public.classes c on c.id = g.classe_id where m.eleve = auth.uid();
$$;

-- Le cahier entier (membre du groupe ou professeur de la classe)
create or replace function public.projet_cahier(p_groupe uuid) returns jsonb
 language plpgsql stable security definer set search_path = '' as $$
declare g record;
begin
  if not (public.projet_membre(p_groupe) or public.projet_prof(p_groupe)) then raise exception 'Cahier introuvable.' using errcode = 'P0001'; end if;
  select pg.*, c.nom as classe into g from public.projet_groupes pg join public.classes c on c.id = pg.classe_id where pg.id = p_groupe;
  return jsonb_build_object(
    'id', g.id, 'numero', g.numero, 'classe', g.classe, 'thematique', g.thematique, 'problematique', g.problematique, 'nb_seances', g.nb_seances, 'maj', g.maj,
    'prof', public.projet_prof(p_groupe),
    'membres', (select coalesce(jsonb_agg(e.identifiant order by e.identifiant), '[]') from public.projet_membres m join public.eleves e on e.user_id = m.eleve where m.groupe = p_groupe),
    'seances', (select coalesce(jsonb_agg(jsonb_build_object('n', s.n, 'date', s.date_s, 'objectifs', s.objectifs, 'travail', s.travail, 'sources', s.sources,
        'ia', s.ia, 'ia_verifie', s.ia_verifie, 'pense', s.pense, 'retour', s.retour, 'retour_le', s.retour_le, 'maj', s.maj) order by s.n), '[]')
      from public.projet_seances s where s.groupe = p_groupe),
    'demandes', (select coalesce(jsonb_agg(to_jsonb(d) - 'groupe' order by d.cree_le), '[]') from public.projet_demandes d where d.groupe = p_groupe));
end $$;

-- Page de garde (membres seulement ; p_maj : date de la version lue)
create or replace function public.projet_garde(p_groupe uuid, p_thematique text, p_problematique text, p_maj timestamptz) returns timestamptz
 language plpgsql volatile security definer set search_path = '' as $$
declare r timestamptz;
begin
  if not public.projet_membre(p_groupe) then raise exception 'Cahier introuvable.' using errcode = 'P0001'; end if;
  update public.projet_groupes set thematique = left(btrim(coalesce(p_thematique, '')), 200), problematique = left(btrim(coalesce(p_problematique, '')), 600), maj = now()
   where id = p_groupe and maj = p_maj returning maj into r;
  if r is null then raise exception 'Un camarade vient de modifier la page de garde : rechargez pour voir sa version.' using errcode = 'P0001'; end if;
  return r;
end $$;

-- Écrire une séance (membres seulement). p_maj : date de la version lue (null pour une séance encore jamais écrite).
create or replace function public.projet_seance_enregistrer(p_groupe uuid, p_n smallint, p_date date, p_objectifs text, p_travail text, p_sources text,
  p_ia boolean, p_ia_verifie boolean, p_pense text, p_maj timestamptz) returns timestamptz
 language plpgsql volatile security definer set search_path = '' as $$
declare r timestamptz; nb smallint; actuel timestamptz; auteur uuid;
begin
  if not public.projet_membre(p_groupe) then raise exception 'Cahier introuvable.' using errcode = 'P0001'; end if;
  select nb_seances into nb from public.projet_groupes where id = p_groupe;
  if p_n < 1 or p_n > nb then raise exception 'Séance inconnue.' using errcode = 'P0001'; end if;
  if char_length(coalesce(p_travail, '')) > 30000 then raise exception 'Le texte de la séance est trop long (30 000 caractères au plus).' using errcode = 'P0001'; end if;
  select maj, maj_par into actuel, auteur from public.projet_seances where groupe = p_groupe and n = p_n for update;
  -- une séance qui n'a reçu qu'un retour du professeur n'a encore été écrite par personne (maj_par vide)
  if auteur is not null and p_maj is distinct from actuel then
    raise exception 'Un camarade vient d’enregistrer cette séance : rechargez pour voir sa version avant d’écrire.' using errcode = 'P0001'; end if;
  insert into public.projet_seances as s (groupe, n, date_s, objectifs, travail, sources, ia, ia_verifie, pense, maj, maj_par)
  values (p_groupe, p_n, p_date, left(coalesce(p_objectifs, ''), 2000), coalesce(p_travail, ''), left(coalesce(p_sources, ''), 3000), coalesce(p_ia, false),
          coalesce(p_ia, false) and coalesce(p_ia_verifie, false), left(coalesce(p_pense, ''), 1000), now(), auth.uid())
  on conflict (groupe, n) do update set date_s = excluded.date_s, objectifs = excluded.objectifs, travail = excluded.travail, sources = excluded.sources,
    ia = excluded.ia, ia_verifie = excluded.ia_verifie, pense = excluded.pense, maj = now(), maj_par = auth.uid()
  returning s.maj into r;
  return r;
end $$;

-- Créer ou modifier une demande (membres) ; p_envoyer : l'envoyer au professeur. Une demande envoyée ou validée ne se modifie plus
-- (sauf si le professeur la refuse) ; une demande envoyée peut être reprise en brouillon tant qu'elle n'est pas décidée.
create or replace function public.projet_demande_enregistrer(p_groupe uuid, p_id uuid, p_seance smallint, p_titre text, p_objectifs text, p_date date, p_heure text,
  p_matiere text, p_verrerie jsonb, p_solutions jsonb, p_dessin jsonb, p_envoyer boolean) returns uuid
 language plpgsql volatile security definer set search_path = '' as $$
declare d record; v jsonb := public.projet_lignes(p_verrerie, 'volume'); s jsonb := public.projet_lignes(p_solutions, 'conc'); i uuid := p_id;
begin
  if not public.projet_membre(p_groupe) then raise exception 'Cahier introuvable.' using errcode = 'P0001'; end if;
  if p_dessin is not null and (jsonb_typeof(p_dessin) <> 'object' or octet_length(p_dessin::text) > 160000) then
    raise exception 'Le schéma est trop lourd : utilisez une photo plus petite.' using errcode = 'P0001'; end if;
  if p_matiere not in ('PHYSIQUE', 'CHIMIE') then raise exception 'Matière inconnue.' using errcode = 'P0001'; end if;
  if p_envoyer and (btrim(coalesce(p_titre, '')) = '' or p_date is null or jsonb_array_length(v) + jsonb_array_length(s) = 0) then
    raise exception 'Pour envoyer la demande : un titre, une date de manipulation et au moins un article ou un produit.' using errcode = 'P0001'; end if;
  if i is null then
    if (select count(*) from public.projet_demandes where groupe = p_groupe) >= 60 then raise exception 'Ce groupe a déjà 60 demandes.' using errcode = 'P0001'; end if;
    insert into public.projet_demandes (groupe) values (p_groupe) returning id into i;
  else
    select * into d from public.projet_demandes where id = i and groupe = p_groupe for update;
    if d.id is null then raise exception 'Demande introuvable.' using errcode = 'P0001'; end if;
    if d.statut in ('envoyee', 'validee') then raise exception 'Cette demande est déjà envoyée : elle ne se modifie plus.' using errcode = 'P0001'; end if;
  end if;
  update public.projet_demandes set seance = p_seance, titre = left(btrim(coalesce(p_titre, '')), 120), objectifs = left(btrim(coalesce(p_objectifs, '')), 1000),
    date_manip = p_date, heure = left(btrim(coalesce(p_heure, '')), 20), matiere = p_matiere, verrerie = v, solutions = s, dessin = p_dessin,
    statut = case when p_envoyer then 'envoyee' else 'brouillon' end, envoyee_le = case when p_envoyer then now() else null end,
    motif = case when p_envoyer then null else motif end, decidee_le = null, maj = now()
  where id = i;
  return i;
end $$;

create or replace function public.projet_demande_reprendre(p_id uuid) returns void
 language plpgsql volatile security definer set search_path = '' as $$
declare d record;
begin
  select * into d from public.projet_demandes where id = p_id;
  if d.id is null or not public.projet_membre(d.groupe) then raise exception 'Demande introuvable.' using errcode = 'P0001'; end if;
  if d.statut <> 'envoyee' then raise exception 'Seule une demande envoyée et pas encore décidée peut être reprise.' using errcode = 'P0001'; end if;
  update public.projet_demandes set statut = 'brouillon', envoyee_le = null, maj = now() where id = p_id;
end $$;

create or replace function public.projet_demande_supprimer(p_id uuid) returns void
 language plpgsql volatile security definer set search_path = '' as $$
declare d record;
begin
  select * into d from public.projet_demandes where id = p_id;
  if d.id is null or not (public.projet_membre(d.groupe) or public.projet_prof(d.groupe)) then raise exception 'Demande introuvable.' using errcode = 'P0001'; end if;
  if d.statut in ('envoyee', 'validee') and not public.projet_prof(d.groupe) then raise exception 'Une demande envoyée ne se supprime pas : reprenez-la d’abord.' using errcode = 'P0001'; end if;
  delete from public.projet_demandes where id = p_id;
end $$;

-- ── Droits d'appel ──
do $$
declare f text;
begin
  foreach f in array array[
    'projet_groupe_creer(uuid, smallint, uuid[], text)', 'projet_groupe_membres(uuid, uuid[])', 'projet_groupe_reglages(uuid, smallint, smallint)',
    'projet_groupe_supprimer(uuid)', 'projet_groupes_prof(uuid)', 'projet_retour(uuid, smallint, text)', 'projet_demandes_prof(uuid, date, date)',
    'projet_demande_decider(uuid, text, text)', 'projet_demandes_imprimees(uuid[])', 'projet_mes_groupes()', 'projet_cahier(uuid)',
    'projet_garde(uuid, text, text, timestamptz)', 'projet_seance_enregistrer(uuid, smallint, date, text, text, text, boolean, boolean, text, timestamptz)',
    'projet_demande_enregistrer(uuid, uuid, smallint, text, text, date, text, text, jsonb, jsonb, jsonb, boolean)',
    'projet_demande_reprendre(uuid)', 'projet_demande_supprimer(uuid)'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;

select 'projet_groupes' as table_creee union all select 'projet_membres' union all select 'projet_seances' union all select 'projet_demandes';
