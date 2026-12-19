-- Controle de Frota · DESFAZER o item117_bateria.sql (codigo das baterias)
-- Supabase: SQL Editor › New query › colar tudo › Run.
-- Para de dar codigo as baterias novas. As baterias cadastradas e os codigos que elas ja tem continuam.
begin;
drop trigger if exists bateria_codigo_ins on public.docs;
drop trigger if exists bateria_codigo_upd on public.docs;
drop function if exists public.bateria_codigo();
drop table if exists public.bateria_seq;
delete from public.docs where path = 'config/batSeq';
commit;
