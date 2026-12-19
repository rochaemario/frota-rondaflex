-- Controle de Frota · Item 117 · carga inicial das 56 baterias da planilha (BAT-001 a BAT-056)
-- Rodar DEPOIS do item117_bateria.sql. Supabase: SQL Editor › New query › colar tudo › Run.
-- Bateria que ja existir nao e mexida (pode rodar de novo). Local igual a uma TAG do app liga no equipamento; os outros entram como nome.
-- Desfazer: item117_carga_desfazer.sql
begin;
do $$ begin
  if to_regclass('public.bateria_seq') is null then raise exception 'Rode antes o script item117_bateria.sql'; end if;
end $$;
with p (cod, serie, marca, amp, modelo, forn, compra, gar, aplic, loc, obs) as (values
('BAT-001', 'G-26/06/25-A1-0029', 'Moura', '150', 'M150BD', 'Radar Auto Center', '2025-08-06', 15, '', '', ''),
('BAT-002', 'G-26/06/25-A1-0031', 'Moura', '150', 'M150BD', 'Radar Auto Center', '2025-08-06', 15, '', '', ''),
('BAT-003', 'G-26/06/25-A1-0033', 'Moura', '150', 'M150BD', 'Radar Auto Center', '2025-08-06', 15, '', 'CB-06', ''),
('BAT-004', 'G-02/09/25-A2-0011', 'Moura', '100', 'M100HE', 'Radar Auto Center', '2025-11-11', 15, '', '', ''),
('BAT-005', 'G-22/08/25-C1-0274', 'Moura', '150', 'M150BD', 'Radar Auto Center', '2025-11-24', 15, '', 'ONIBUS', ''),
('BAT-006', 'G-21/08/25-C1-1261', 'Moura', '150', 'M150BD', 'Radar Auto Center', '2025-11-24', 15, '', 'ONIBUS', ''),
('BAT-007', 'G-23/08/25-A1-0193', 'Moura', '150', 'M150BD', 'Radar Auto Center', '2025-12-02', 15, '', '', ''),
('BAT-008', 'G-23/08/25-A1-0194', 'Moura', '150', 'M150BD', 'Radar Auto Center', '2025-12-11', 15, '', '', ''),
('BAT-009', 'G-01/08/25-C1-0817', 'Moura', '150', '', 'Radar Auto Center', '2026-01-05', 15, '', 'CB-06', ''),
('BAT-010', 'G-14/11/25-A2-1092', 'Moura', '75', 'M75LD', 'Radar Auto Center', '2026-01-19', 18, '', '', ''),
('BAT-011', 'G-13/11/25-B2-0658', 'Moura', '100', 'M100HE', 'Radar Auto Center', '2026-01-30', 15, '', 'MN-02', ''),
('BAT-012', 'G-29/11/25-B1-0463', 'Moura', '150', 'M150BD', 'Radar Auto Center', '2026-01-30', 15, '', 'CB-03', ''),
('BAT-013', 'G-13/11/25-B2-0665', 'Moura', '100', 'M100HE', 'Radar Auto Center', '2026-01-30', 15, '', 'MN-02', ''),
('BAT-014', 'G-07/12/25-A1-0494', 'Moura', '100', 'M100QD', 'Radar Auto Center', '2026-02-14', 15, '', 'VL-05', ''),
('BAT-015', 'G-11/12/25-A3-0614', 'Zetta', '', '', 'Radar Auto Center', '2026-02-18', 12, '', 'RC-01', ''),
('BAT-016', 'G-11/12/25-B3-1072', 'Zetta', '', '', 'Radar Auto Center', '2026-02-18', 12, '', 'RC-01', ''),
('BAT-017', 'G-17/01/26-B30441', 'Moura', '100', 'M100HE', 'Radar Auto Center', '2026-03-30', 15, '', 'CB-11', ''),
('BAT-018', 'G-17/01/26-B3-0436', 'Moura', '100', 'M100HE', 'Radar Auto Center', '2026-03-30', 15, '', 'CB-11', ''),
('BAT-019', 'G-17/01/26-B3-0444', 'Moura', '100', 'M100HE', 'Radar Auto Center', '2026-04-08', 15, '', '', ''),
('BAT-020', 'G-13/01/26-A2-0978', 'Moura', '100', 'M100HE', 'Radar Auto Center', '2026-04-08', 15, '', '', ''),
('BAT-021', 'G-17/01/26-B3-0679', 'Moura', '100', 'M100HE', 'Radar Auto Center', '2026-04-17', 15, '', 'ACCELO', ''),
('BAT-022', 'G-27/01/26-C1-0838', 'Moura', '150', 'M150BD', 'Radar Auto Center', '2026-05-06', 15, '', '', ''),
('BAT-023', 'G-18/02/26-C1-0927', 'Moura', '150', 'M150BD', 'Radar Auto Center', '2026-05-13', 15, '', 'CB-09', ''),
('BAT-024', 'G-18/02/26-C1-0923', 'Moura', '150', 'M150BD', 'Radar Auto Center', '2026-05-13', 15, '', '', 'CB-09 ou PC-05 (Mario vai confirmar)'),
('BAT-025', 'G-01/12/25-A3-0646', 'Moura', '100', 'M100HE', 'Radar Auto Center', '2026-05-20', 15, '', 'EH-02', ''),
('BAT-026', 'G-15/01/26-A2-0401', 'Moura', '100', 'M100HE', 'Radar Auto Center', '2026-05-20', 15, '', 'EH-02', ''),
('BAT-027', 'G-18/02/26-C1-0915', 'Moura', '150', 'M150BD', 'Radar Auto Center', '2026-05-28', 15, '', 'PRANCHA', ''),
('BAT-028', 'G-18/02/26-C1-0922', 'Moura', '150', 'M150BD', 'Radar Auto Center', '2026-05-28', 15, '', 'PRANCHA', ''),
('BAT-029', 'G-28/01/26-A1-1232', 'Moura', '150', 'M150BD', 'Fotbras Autopecas', '2026-05-30', 15, '', 'CB-10', ''),
('BAT-030', 'G-28/01/26-A1-1234', 'Moura', '150', 'M150BD', 'Fotbras Autopecas', '2026-05-30', 15, '', 'CB-10', ''),
('BAT-031', 'G-27/03/26-A1-0492', 'Moura', '180', 'M180BE', 'Radar Auto Center', '2026-06-19', 15, '', 'PRANCHA', ''),
('BAT-032', 'G-19/04/26-A1-0267', 'Moura', '180', 'M180BE', 'Radar Auto Center', '2026-06-19', 15, '', 'PRANCHA', ''),
('BAT-033', 'G-11/05/26-B3-0045', 'Moura', '100', 'M100HE', 'Radar Auto Center', '2026-06-20', 15, '', 'MOTOR MSE', ''),
('BAT-034', '16/26 01 11768', 'Heliar', '100', '', 'Posto Mais', '2026-07-16', 12, '', 'RC-02', ''),
('BAT-035', '16/26 01 11753', 'Heliar', '100', '', 'Posto Mais', '2026-07-16', 12, '', 'RC-02', ''),
('BAT-036', '45/2503 1 0707', 'Heliar', '180', '', 'Posto Mais', '2026-07-27', 12, '2026-07-27', 'CP-04', ''),
('BAT-037', '20250311467', 'Heliar', '150', '', 'Posto Mais', '2026-08-27', 12, '', '', 'Rolo Serginho'),
('BAT-038', '19/26 03 11263', 'Heliar', '100', '', 'Posto Mais', '2026-09-21', 12, '', 'CB-16', ''),
('BAT-039', '19/26 03 11264', 'Heliar', '100', '', 'Posto Mais', '2026-09-21', 12, '', 'CB-16', ''),
('BAT-040', '45/25 011 0529', 'Heliar', '100', '', 'Posto Mais', '2026-10-02', 12, '', 'CB-15', 'Serginho'),
('BAT-041', '23250411708', 'Heliar', '150', '', 'Posto Mais', '2026-10-03', 12, '', 'CB-09', ''),
('BAT-042', '31/26 02 12619', 'Heliar', '60', '', 'Posto Mais', '2026-10-05', 12, '', 'MT-01', ''),
('BAT-043', '14/26 02 13565', 'Heliar', '150', '', 'Posto Mais', '2026-10-19', 12, '', 'PC-03', ''),
('BAT-044', '14/26 02 13903', 'Heliar', '150', '', 'Posto Mais', '2026-10-19', 12, '2026-10-19', 'PC-03', ''),
('BAT-045', '14/26 02 13904', 'Heliar', '150', '', 'Posto Mais', '2026-10-21', 12, '', 'EH-05', 'Volvo Serginho'),
('BAT-046', '14/26 02 13901', 'Heliar', '150', '', 'Posto Mais', '2026-10-21', 12, '', 'EH-05', 'Volvo Serginho'),
('BAT-047', '26/26 06 10502', 'Heliar', '', '', 'Baterias Rainha', '2026-10-26', 12, '', '', ''),
('BAT-048', '26/26 06 10503', 'Heliar', '', '', 'Baterias Rainha', '2026-10-26', 12, '', '', ''),
('BAT-049', '14/26 02 13910', 'Heliar', '150', '', 'Posto Mais', '2026-10-30', 12, '', 'PC-05', ''),
('BAT-050', '14/26 02 13559', 'Heliar', '150', '', 'Posto Mais', '2026-10-30', 12, '', 'PC-05', ''),
('BAT-051', '19/26 05 10493', 'Heliar', '150', '', 'Posto Mais', '2026-11-10', 12, '2026-11-10', 'CB-03', ''),
('BAT-052', '51/25 07 33309', 'Heliar', '90', '', 'Posto Mais', '2026-11-18', 12, '', 'VL-02', 'Triton'),
('BAT-053', '51/25 07 33295', 'Heliar', '90', 'H90LD', 'Posto Mais', '2026-11-20', 12, '', 'VL-03', ''),
('BAT-054', '19/26 03 11260', 'Heliar', '100', '', 'Posto Mais', '2026-11-28', 12, '2026-11-28', 'TRATOR', 'MASSEY 50'),
('BAT-055', '19/26 05 10492', 'Heliar', '150', '', 'Posto Mais', '2026-11-30', 12, '2026-11-30', 'CB-08', ''),
('BAT-056', '20250312133', 'Heliar', '150', '', 'Posto Mais', '2026-11-30', 12, '2026-11-30', 'CB-08', '')
), e as (
  select p.*, (select split_part(d.path, '/', 2) from public.docs d
                where d.path ~ '^equipamentos/[^/]+$' and coalesce(d.data->>'status','') <> 'inativo'
                  and regexp_replace(upper(d.data->>'codigo'), '[^A-Z0-9]', '', 'g') = regexp_replace(p.loc, '[^A-Z0-9]', '', 'g')
                order by d.path limit 1) as eq
    from p)
insert into public.docs (path, parent, data, updated_at)
select 'baterias/' || lower(cod), 'baterias', jsonb_build_object(
    'cod', cod, 'serie', serie, 'marca', marca, 'amp', case when amp = '' then to_jsonb(''::text) else to_jsonb(amp::integer) end, 'modelo', modelo, 'forn', forn,
    'compra', compra, 'gar', gar, 'obs', obs, 'fotos', '[]'::jsonb, 'sit', case when loc = '' then '' else 'apl' end, 'desde', aplic, 'carga', true,
    'perc', case when loc = '' then '[]'::jsonb else jsonb_build_array(jsonb_build_object('eq', coalesce(eq, ''), 'loc', loc, 'de', aplic, 'ate', '')) end), now()
  from e order by cod
on conflict (path) do nothing;
commit;

-- conferencia: o que entrou e onde ("equipamento" = ligada na TAG do app; "nome" = local digitado; "sem local" = vai para os Alertas)
select data->>'cod' as codigo, data->>'serie' as serie, data->>'marca' as marca, coalesce(data->'perc'->0->>'loc', '') as local,
       case when data->>'sit' = '' then 'sem local' when coalesce(data->'perc'->0->>'eq', '') = '' then 'nome' else 'equipamento' end as ligacao,
       (select n from public.bateria_seq) as ultimo_numero
  from public.docs where path ~ '^baterias/' order by 1;
