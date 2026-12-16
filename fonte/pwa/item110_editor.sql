-- Item 110 (16/12): editor nao edita OS. Opcional: o app ja recusa (tela e osFold); este script faz o banco recusar tambem.
-- Rodar no Supabase: SQL Editor > New query > colar > Run. Desfazer: item110_editor_desfazer.sql
-- Muda so a regra de criar documentos (docs_criar): para o editor, eventos de OS (ose) de edicao
-- (edit, pcadd, ftadd, ftrm, e pcrm fora do registro) passam a ser recusados. Admin e mecanico continuam iguais.
drop policy if exists docs_criar on public.docs;
create policy docs_criar on public.docs for insert to authenticated
  with check (
    (public.meu_papel() in ('admin','editor') and (path !~ '^(teste/)?ose/' or public.meu_papel() = 'admin'
       or (not (data ? 'adm')
           and coalesce(data->>'tipo','') not in ('edit','pcadd','ftadd','ftrm')
           and not (coalesce(data->>'tipo','') = 'pcrm' and not (data ? 'reg')))))
    or (public.meu_papel() = 'mecanico' and (
         (path ~ '^(teste/)?os/[^/]+$' and data->'o'->>'por' = auth.uid()::text)
      or (path ~ '^(teste/)?ose/[^/]+$' and data->>'por' = auth.uid()::text and not (data ? 'adm')
          and coalesce(data->>'tipo','') in ('concluir','reabrir','resp','adendo','edit','pcadd','pcrm','ftadd','ftrm','cancelar'))
      -- aviso de falta de peca para o administrador
      or (path ~ '^(teste/)?avisos/[^/]+$' and data->>'de' = auth.uid()::text))));
