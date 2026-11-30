-- Controle de Frota · Item 53 · funcao de leitura para o robo de backup guardar o retrato da estrutura do banco.
-- Rodar no projeto OFICIAL: Supabase › SQL Editor › New query › colar tudo › Run.
-- So LE o catalogo do banco (nomes e definicoes de tabelas, funcoes, gatilhos, regras). Nao le nem muda dados.
-- So a chave do robo (service_role) pode chamar; o app, os mecanicos e quem nao entrou nao conseguem.
-- Pode rodar de novo sem problema. Desfazer: item53_backup_estrutura_desfazer.sql.
begin;

create or replace function public.backup_estrutura()
returns table (tipo text, nome text, definicao text)
language plpgsql
stable
security definer
set search_path = pg_catalog, public
as $f$
begin
  -- tabelas e colunas
  return query
  select 'tabela'::text, format('%I.%I', n.nspname, c.relname),
         string_agg(format('%I %s%s%s', a.attname, format_type(a.atttypid, a.atttypmod),
                           case when a.attnotnull then ' not null' else '' end,
                           coalesce(' default ' || pg_get_expr(d.adbin, d.adrelid), '')), ', ' order by a.attnum)
    from pg_class c join pg_namespace n on n.oid = c.relnamespace
    join pg_attribute a on a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped
    left join pg_attrdef d on d.adrelid = c.oid and d.adnum = a.attnum
   where n.nspname = 'public' and c.relkind in ('r', 'p')
   group by n.nspname, c.relname;
  -- chaves e restricoes
  return query
  select 'restricao'::text, format('%I.%I.%I', n.nspname, c.relname, k.conname), pg_get_constraintdef(k.oid)
    from pg_constraint k join pg_class c on c.oid = k.conrelid join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public';
  -- indices
  return query
  select 'indice'::text, format('%I.%I', i.schemaname, i.indexname), i.indexdef::text
    from pg_indexes i where i.schemaname = 'public';
  -- contadores (com o valor atual)
  return query
  select 'contador'::text, format('%I.%I', s.schemaname, s.sequencename), coalesce(s.last_value::text, '(nao usado)')
    from pg_sequences s where s.schemaname = 'public';
  -- funcoes
  return query
  select 'funcao'::text, format('%I.%I(%s)', n.nspname, p.proname, pg_get_function_identity_arguments(p.oid)), pg_get_functiondef(p.oid)
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public' and p.prokind = 'f';
  -- gatilhos (tabelas do app e auth.users)
  return query
  select 'gatilho'::text, format('%I.%I.%I', n.nspname, c.relname, t.tgname), pg_get_triggerdef(t.oid)
    from pg_trigger t join pg_class c on c.oid = t.tgrelid join pg_namespace n on n.oid = c.relnamespace
   where not t.tgisinternal and (n.nspname = 'public' or (n.nspname = 'auth' and c.relname = 'users'));
  return query
  select 'gatilho_geral'::text, e.evtname::text, format('on %s execute %s', e.evtevent, e.evtfoid::regproc)
    from pg_event_trigger e;
  -- protecao (RLS) ligada ou nao
  return query
  select 'protecao'::text, format('%I.%I', n.nspname, c.relname), case when c.relrowsecurity then 'ligada' else 'DESLIGADA' end
    from pg_class c join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public' and c.relkind in ('r', 'p');
  -- regras de acesso (tabelas e fotos)
  return query
  select 'regra'::text, format('%I.%I.%I', p.schemaname, p.tablename, p.policyname),
         format('%s for %s to %s using (%s) with check (%s)', p.permissive, p.cmd, array_to_string(p.roles, ','),
                coalesce(p.qual, ''), coalesce(p.with_check, ''))
    from pg_policies p where p.schemaname in ('public', 'storage');
  -- permissoes
  return query
  select 'permissao'::text, format('%I.%I · %s', g.table_schema, g.table_name, g.grantee),
         string_agg(g.privilege_type, ', ' order by g.privilege_type)
    from information_schema.role_table_grants g where g.table_schema = 'public'
   group by g.table_schema, g.table_name, g.grantee;
  -- locais das fotos
  if to_regclass('storage.buckets') is not null then
    return query execute $q$select 'bucket'::text, id::text, case when public then 'publico' else 'privado' end from storage.buckets$q$;
  end if;
end $f$;

revoke all on function public.backup_estrutura() from public;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'anon') then revoke all on function public.backup_estrutura() from anon; end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then revoke all on function public.backup_estrutura() from authenticated; end if;
  if exists (select 1 from pg_roles where rolname = 'service_role') then grant execute on function public.backup_estrutura() to service_role; end if;
end $$;

commit;
select 'funcao criada' as resultado, count(*) as linhas_do_retrato from public.backup_estrutura();
