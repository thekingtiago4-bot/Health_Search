-- SÓ LEITURA (01/12/2026): onde estão os registros da NF 755767 / 762364 depois da correção. Não muda nada.
do $$ declare r record; begin
  for r in select dia, codigo, nf, ped, vol, tot, tipo, status, criado_em from public.hs_bipagens
            where ltrim(coalesce(nf,''),'0') in ('755767','762364') or ltrim(coalesce(ped,''),'0') = '755767'
               or ltrim(regexp_replace(coalesce(codigo,''),'\D','','g'),'0') in ('755767','762364')
            order by criado_em loop
    raise notice 'BIP | dia=% | cod=% | nf=% | ped=% | vol %/% | tipo=% | st=% | em %', r.dia, r.codigo, r.nf, r.ped, r.vol, r.tot, r.tipo, r.status, r.criado_em;
  end loop;
  for r in select chave, tipo, resumo, em from public.hs_versoes where chave like 'bip:%' and em > now() - interval '3 days' and (valor->>'nf' in ('762364','755767') or valor->>'ped'='755767') order by em loop
    raise notice 'VERSAO | % | % | % | %', r.chave, r.tipo, r.resumo, r.em;
  end loop;
  for r in select em, acao, tabela, left(coalesce(dados::text,''),160) d from public.hs_auditoria where em > now() - interval '3 days' and tabela='hs_bipagens' and dados::text like '%755767%' order by em loop
    raise notice 'AUDIT | % | % | %', r.em, r.acao, r.d;
  end loop;
exception when others then raise notice 'parou: %', sqlerrm;
end $$;
