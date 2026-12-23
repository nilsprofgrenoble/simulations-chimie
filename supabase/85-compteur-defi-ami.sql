-- « Défier un ami » : compteurs anonymes (24/12/2026).
-- On ne garde QUE : le jour, l'action, le numéro de la simulation et un nombre. Aucun identifiant, aucune adresse, rien sur l'élève.
-- Le site appelle compter_defi() ; personne ne peut lire la table depuis le site. Lecture dans l'éditeur SQL :
--   select evenement, sum(n) from public.defi_ami_compteurs group by 1;
-- N'importe qui pouvant appeler la fonction, les chiffres sont indicatifs.
create table if not exists public.defi_ami_compteurs (
  jour date not null default current_date,
  evenement text not null check (evenement in ('partage', 'ouverture', 'reussite_ami', 'envoi_prof')),
  sim int not null check (sim between 1 and 999),
  n int not null default 1,
  primary key (jour, evenement, sim)
);
alter table public.defi_ami_compteurs enable row level security;
revoke all on public.defi_ami_compteurs from anon, authenticated;

create or replace function public.compter_defi(p_evenement text, p_sim int) returns void
 language sql security definer set search_path to ''
as $$
  insert into public.defi_ami_compteurs as c (evenement, sim) values (p_evenement, p_sim)
  on conflict (jour, evenement, sim) do update set n = least(c.n + 1, 100000)
$$;
revoke all on function public.compter_defi(text, int) from public;
grant execute on function public.compter_defi(text, int) to anon, authenticated;
