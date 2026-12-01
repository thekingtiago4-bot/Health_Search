-- v10.6.80 · CORREÇÃO AUTORIZADA pelo Tiago (01/12/2026, "pode"): 23 baixas manuais (✔) que foram para a nota errada
-- por causa da colisão NF × pedido (corrigida no app na v10.6.73).
--   · clicou na NF 755767 → o registro ficou na NF 762364 (pedido 755767)  — 7 registros
--   · clicou na NF 753399 → o registro ficou na NF 760111 (pedido 753399)  — 16 registros
-- Nada é apagado: antes de mexer, cada registro vai inteiro para hs_versoes (permanente). Depois a NF passa a ser a
-- clicada e o pedido passa a ser o da nota certa (tirado de outro bipe dela ou do romaneio).
do $$
declare r record; n int := 0; certo_ped text;
begin
  for r in select * from public.hs_bipagens b
            where coalesce(b.tipo,'') like '%mão%'
              and ltrim(regexp_replace(coalesce(b.codigo,''),'\D','','g'),'0') in ('755767','753399')
              and ltrim(coalesce(b.nf,''),'0') in ('762364','760111')
              and ltrim(coalesce(b.ped,''),'0') = ltrim(regexp_replace(coalesce(b.codigo,''),'\D','','g'),'0')
            order by b.criado_em
  loop
    insert into public.hs_versoes (chave, tipo, valor, por, resumo)
    values ('bip:' || coalesce(r.local_id, r.id::text), 'corrigido', to_jsonb(r), 'correção autorizada 01/12/2026',
            'baixa manual da NF ' || ltrim(regexp_replace(r.codigo,'\D','','g'),'0') || ' tinha ido para a NF ' || r.nf);
    certo_ped := null;
    select b2.ped into certo_ped from public.hs_bipagens b2
     where ltrim(coalesce(b2.nf,''),'0') = ltrim(regexp_replace(r.codigo,'\D','','g'),'0') and coalesce(b2.ped,'') <> ''
       and ltrim(b2.ped,'0') <> ltrim(regexp_replace(r.codigo,'\D','','g'),'0') limit 1;
    if certo_ped is null then
      select x->>'ped' into certo_ped from public.hs_sync s, jsonb_array_elements(case when jsonb_typeof(s.valor->'rows')='array' then s.valor->'rows' else '[]'::jsonb end) x
       where s.chave like 'rom:%' and ltrim(regexp_replace(coalesce(x->>'nf',''),'\D','','g'),'0') = ltrim(regexp_replace(r.codigo,'\D','','g'),'0')
         and coalesce(x->>'ped','') <> '' limit 1;
    end if;
    update public.hs_bipagens set nf = ltrim(regexp_replace(r.codigo,'\D','','g'),'0'), ped = certo_ped where id = r.id;
    n := n + 1;
    raise notice 'CORRIGIDA | dia=% | NF % → NF % (pedido %) | vol %/%', r.dia, r.nf, ltrim(regexp_replace(r.codigo,'\D','','g'),'0'), coalesce(certo_ped,'—'), r.vol, r.tot;
  end loop;
  raise notice 'TOTAL_CORRIGIDAS | %', n;
end $$;
