-- Controle de Frota · DESFAZER o item117_carga.sql (tira as 56 baterias da planilha)
-- Supabase: SQL Editor › New query › colar tudo › Run.
-- ATENCAO: apaga BAT-001 a BAT-056 com tudo o que foi mudado nelas depois da carga. As cadastradas no app (BAT-059 em diante) ficam.
delete from public.docs where path ~ '^baterias/bat-[0-9]{3}$' and data->>'carga' = 'true';
select count(*) as baterias_que_ficaram from public.docs where path ~ '^baterias/';
