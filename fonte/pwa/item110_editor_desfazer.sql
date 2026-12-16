-- Desfaz o item110_editor.sql: volta a regra docs_criar como estava (os.sql).
drop policy if exists docs_criar on public.docs;
create policy docs_criar on public.docs for insert to authenticated
  with check (
    (public.meu_papel() in ('admin','editor') and (path !~ '^(teste/)?ose/' or public.meu_papel() = 'admin' or not (data ? 'adm')))
    or (public.meu_papel() = 'mecanico' and (
         (path ~ '^(teste/)?os/[^/]+$' and data->'o'->>'por' = auth.uid()::text)
      or (path ~ '^(teste/)?ose/[^/]+$' and data->>'por' = auth.uid()::text and not (data ? 'adm')
          and coalesce(data->>'tipo','') in ('concluir','reabrir','resp','adendo','edit','pcadd','pcrm','ftadd','ftrm','cancelar'))
      -- aviso de falta de peca para o administrador
      or (path ~ '^(teste/)?avisos/[^/]+$' and data->>'de' = auth.uid()::text))));
