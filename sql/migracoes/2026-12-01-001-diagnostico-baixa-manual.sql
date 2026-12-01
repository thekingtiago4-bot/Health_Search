-- SÓ LEITURA (01/12/2026): o que aconteceu com as baixas manuais (✔) de hoje e de ontem. Não muda nada.
do $$ declare r record; begin
  for r in select dia, status, count(*) n from public.hs_bipagens where tipo like '%mão%' and dia >= current_date - 1 group by 1,2 order by 1,2 loop
    raise notice 'MAO | dia=% | status=% | qtd=%', r.dia, r.status, r.n; end loop;
  for r in select dia, nf, ped, vol, tot, status, tipo, usuario, criado_em from public.hs_bipagens where nf in ('755767','000755767') or ped = '748877' order by criado_em loop
    raise notice 'NF755767 | dia=% | nf=% | ped=% | vol=%/% | status=% | tipo=% | por=% | em=%', r.dia, r.nf, r.ped, r.vol, r.tot, r.status, r.tipo, r.usuario, r.criado_em; end loop;
  for r in select acao, usuario, count(*) n, max(em) ult from public.hs_auditoria where tabela='hs_bipagens' and em >= current_date - 1 group by 1,2 order by 3 desc limit 10 loop
    raise notice 'AUD_BIP | acao=% | por=% | qtd=% | ultima=%', r.acao, r.usuario, r.n, r.ult; end loop;
  for r in select tipo, status, count(*) n from public.hs_bipagens where dia >= current_date - 1 group by 1,2 order by 3 desc limit 15 loop
    raise notice 'TIPOS | tipo=% | status=% | qtd=%', r.tipo, r.status, r.n; end loop;
end $$;
