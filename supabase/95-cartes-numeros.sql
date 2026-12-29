-- ═════════════════════════════════════════════════════════════════
--  VOTE PAR CARTES : le numéro de la carte suit l'élève (« Carte 7 » au tableau et au classement).
--  Une carte prend le numéro 500 + numéro de carte ; le site l'affiche « Carte 7 ». Les téléphones sans compte gardent
--  « Élève 1, 2, 3… » : leur numérotation ignore les numéros au-dessus de 500. Aucune table ni colonne ne change.
--  Si la carte est déjà prise, seul l'enseignant de la séance (connecté) la reprend ; sinon le lecteur reçoit une place
--  ordinaire : personne ne peut répondre à la place d'une carte avec le seul code.
--  Prérequis : 51 et 59 exécutés. Relançable. Retour en arrière : 95-cartes-numeros-retour.sql.
-- ═════════════════════════════════════════════════════════════════
do $$
declare d text;
begin
  select pg_get_functiondef('public.direct_rejoindre(text)'::regprocedure) into d;
  if position('filter (where numero <= 500)' in d) = 0 then
    if position('coalesce(max(numero), 0)' in d) = 0 then raise exception 'direct_rejoindre a changé : script à revoir'; end if;
    execute replace(d, 'coalesce(max(numero), 0)', 'coalesce(max(numero) filter (where numero <= 500), 0)');
  end if;
end $$;

create or replace function public.direct_rejoindre_carte(p_code text, p_carte integer) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare r jsonb; inv public.direct_invites; deja public.direct_invites;
begin
  if p_carte is null or p_carte < 1 or p_carte > 50 then raise exception 'Numéro de carte invalide.' using errcode = 'P0001'; end if;
  r := public.direct_rejoindre(p_code);          -- mêmes contrôles (code, essais, 80 places) ; verrou gardé jusqu'à la fin
  if r ->> 'jeton' is null then return r; end if;
  select * into inv from public.direct_invites where jeton = (r ->> 'jeton')::uuid;
  select * into deja from public.direct_invites where seance_id = inv.seance_id and numero = 500 + p_carte;
  if deja.id is null then
    update public.direct_invites set numero = 500 + p_carte where id = inv.id;
    return r || jsonb_build_object('numero', 500 + p_carte);
  end if;
  if public.direct_prof_de_seance(inv.seance_id) then
    delete from public.direct_invites where id = inv.id;
    return r || jsonb_build_object('jeton', deja.jeton, 'numero', deja.numero);
  end if;
  return r;
end $$;
revoke all on function public.direct_rejoindre_carte(text, integer) from public;
grant execute on function public.direct_rejoindre_carte(text, integer) to anon, authenticated;
