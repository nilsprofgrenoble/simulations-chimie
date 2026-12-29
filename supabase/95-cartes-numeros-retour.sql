-- Retour en arrière de 95-cartes-numeros.sql
do $$
declare d text;
begin
  select pg_get_functiondef('public.direct_rejoindre(text)'::regprocedure) into d;
  execute replace(d, 'coalesce(max(numero) filter (where numero <= 500), 0)', 'coalesce(max(numero), 0)');
end $$;
drop function if exists public.direct_rejoindre_carte(text, integer);
