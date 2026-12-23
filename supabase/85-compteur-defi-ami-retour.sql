-- Annule supabase/85-compteur-defi-ami.sql
drop function if exists public.compter_defi(text, int);
drop table if exists public.defi_ami_compteurs;
