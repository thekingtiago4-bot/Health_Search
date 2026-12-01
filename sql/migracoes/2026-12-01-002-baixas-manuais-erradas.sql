-- SÓ LEITURA (01/12/2026): baixas manuais (✔) que foram para a nota ERRADA — o número enviado era a NF clicada, mas
-- casou com o PEDIDO de outra nota (o bipe ficou com nf diferente do número e ped igual a ele). Não muda nada.
do $$ declare r record; n int := 0; begin
  for r in select dia, codigo, nf, ped, vol, tot, usuario, criado_em from public.hs_bipagens
            where tipo like '%mão%' and dia >= current_date - 2
              and regexp_replace(coalesce(codigo,''),'\D','','g') <> '' 
              and ltrim(regexp_replace(coalesce(codigo,''),'\D','','g'),'0') = ltrim(coalesce(ped,''),'0')
              and ltrim(regexp_replace(coalesce(codigo,''),'\D','','g'),'0') <> ltrim(coalesce(nf,''),'0')
            order by criado_em loop
    n := n + 1;
    raise notice 'ERRADA | dia=% | clicou NF %  →  baixa foi para NF % (pedido %) | vol %/% | por % | em %', r.dia, r.codigo, r.nf, r.ped, r.vol, r.tot, r.usuario, r.criado_em;
  end loop;
  raise notice 'TOTAL_ERRADAS | %', n;
end $$;
