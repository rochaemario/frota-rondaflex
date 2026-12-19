-- Controle de Frota · Item 117 · codigo das baterias (BAT-059, BAT-060...)
-- Rodar UMA vez no Supabase: SQL Editor › New query › colar tudo › Run. Pode rodar de novo sem problema.
-- O numero e dado pelo servidor, em sequencia unica, e nunca muda nem volta a ser usado.
-- Comeca em BAT-059: de 001 a 056 sao as da planilha (item117_carga.sql); 057 e 058 eram series repetidas e ficam sem uso.
-- Nao muda nenhum dado do app. Desfazer: item117_bateria_desfazer.sql
begin;
create table if not exists public.bateria_seq (id integer primary key default 1 check (id = 1), n integer not null);
insert into public.bateria_seq (id, n) values (1, 58) on conflict (id) do nothing;
alter table public.bateria_seq enable row level security;
revoke all on public.bateria_seq from anon, authenticated;

create or replace function public.bateria_codigo() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_n integer; v_c text; v_app boolean;
begin
  if new.path !~ '^baterias/[^/]+$' then return new; end if;
  if tg_op = 'UPDATE' then
    -- o codigo nunca muda
    if coalesce(old.data->>'cod','') <> '' then
      new.data := new.data || jsonb_build_object('cod', old.data->>'cod'); return new; end if;
  elsif exists (select 1 from public.docs where path = new.path) then return new;
  end if;
  -- so quem roda script no painel (carga inicial, restauracao) pode trazer o codigo pronto; o app nunca
  v_app := coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb->>'role', '') in ('authenticated', 'anon');
  v_c := coalesce(new.data->>'cod', '');
  if not v_app and v_c ~ '^BAT-[0-9]{3,6}$' then
    update public.bateria_seq set n = greatest(n, substr(v_c, 5)::integer) where id = 1 returning n into v_n;
  else
    insert into public.bateria_seq as q (id, n) values (1, 59)
      on conflict (id) do update set n = q.n + 1 returning q.n into v_n;
    new.data := (new.data - 'cod') || jsonb_build_object('cod', 'BAT-' || case when v_n < 1000 then lpad(v_n::text, 3, '0') else v_n::text end);
  end if;
  -- o app le aqui o ultimo numero usado (etiquetas "Proximas")
  insert into public.docs (path, parent, data, updated_at) values ('config/batSeq', 'config', jsonb_build_object('n', v_n), now())
    on conflict (path) do update set data = excluded.data, updated_at = excluded.updated_at;
  return new;
end $$;
drop trigger if exists bateria_codigo_ins on public.docs;
create trigger bateria_codigo_ins before insert on public.docs for each row when (new.path like 'baterias/%') execute function public.bateria_codigo();
drop trigger if exists bateria_codigo_upd on public.docs;
create trigger bateria_codigo_upd before update on public.docs for each row when (new.path like 'baterias/%') execute function public.bateria_codigo();
-- bateria cadastrada no app antes deste script: recebe o numero agora
update public.docs set updated_at = now() where path like 'baterias/%' and coalesce(data->>'cod', '') = '';
insert into public.docs (path, parent, data, updated_at) select 'config/batSeq', 'config', jsonb_build_object('n', n), now() from public.bateria_seq
  on conflict (path) do update set data = excluded.data, updated_at = excluded.updated_at;
commit;

select 'BAT-' || lpad((n + 1)::text, 3, '0') as proximo_codigo from public.bateria_seq;
