-- Controle de Frota · Item 53 · DESFAZER: tira a funcao de leitura do robo de backup.
-- Rodar no projeto OFICIAL: Supabase › SQL Editor › New query › colar tudo › Run.
-- Nao mexe em nenhum dado. Depois disso o robo fica vermelho em "estrutura" ate o backup.py voltar a versao anterior.
drop function if exists public.backup_estrutura();
select 'funcao retirada' as resultado;
