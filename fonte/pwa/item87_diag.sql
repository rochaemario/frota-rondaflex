-- Item 87 · Diagnostico invisivel da abertura do app
-- Cole tudo no Supabase: SQL Editor › New query › Run. Pode rodar de novo sem problema.
-- Cria a tabela "diag": cada celular que nao conseguiu abrir o app manda (depois, quando a internet volta)
-- qual arquivo falhou, a versao, o tipo de rede e a hora. Ninguem ve isso no app; so o admin consegue ler aqui no Supabase.
-- Desfazer: item87_diag_desfazer.sql

create table if not exists public.diag (
  id bigserial primary key,
  em timestamptz not null default now(),
  uid uuid not null default auth.uid(),
  dados jsonb not null
);
alter table public.diag enable row level security;

-- qualquer pessoa logada envia so o proprio diagnostico (tamanho limitado)
drop policy if exists diag_enviar on public.diag;
create policy diag_enviar on public.diag for insert to authenticated
  with check (uid = auth.uid() and octet_length(dados::text) < 4000);

-- so o admin le
drop policy if exists diag_ler on public.diag;
create policy diag_ler on public.diag for select to authenticated
  using (public.meu_papel() = 'admin');

-- para conferir depois:  select em, dados from public.diag order by em desc limit 50;
