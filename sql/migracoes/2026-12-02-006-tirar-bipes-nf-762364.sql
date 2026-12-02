-- v11.0.02 · AUTORIZADO pelo Tiago (02/12/2026, "PODE"): tirar os 5 bipes que caíram por engano na NF 762364 em 01/12.
-- Foram bipes de câmera do número 755767 (que é o PEDIDO da 762364 e também o número de outra NF), às 10:23 (UTC),
-- volumes 1 a 5 de 5. A NF 762364 aparecia como conferida sem ter sido.
-- Segurança: só apaga se achar EXATAMENTE esses 5; antes de apagar, cada um vai inteiro para hs_versoes (permanente).
do $$
declare r record; n int;
begin
  select count(*) into n from public.hs_bipagens b
   where b.dia = '2026-12-01' and ltrim(coalesce(b.nf,''),'0') = '762364' and ltrim(coalesce(b.ped,''),'0') = '755767'
     and ltrim(regexp_replace(coalesce(b.codigo,''),'\D','','g'),'0') = '755767'
     and coalesce(b.tipo,'') like 'numero:camera%'
     and b.criado_em >= '2026-12-01 10:23:00+00' and b.criado_em < '2026-12-01 10:24:00+00';
  if n <> 5 then raise notice 'NADA FEITO | achei % bipe(s), esperava 5', n; return; end if;
  for r in select * from public.hs_bipagens b
            where b.dia = '2026-12-01' and ltrim(coalesce(b.nf,''),'0') = '762364' and ltrim(coalesce(b.ped,''),'0') = '755767'
              and ltrim(regexp_replace(coalesce(b.codigo,''),'\D','','g'),'0') = '755767'
              and coalesce(b.tipo,'') like 'numero:camera%'
              and b.criado_em >= '2026-12-01 10:23:00+00' and b.criado_em < '2026-12-01 10:24:00+00'
            order by b.criado_em
  loop
    insert into public.hs_versoes (chave, tipo, valor, por, resumo)
    values ('bip:' || coalesce(r.local_id, r.id::text), 'corrigido', to_jsonb(r), 'autorizado pelo Tiago 02/12/2026',
            'bipe por engano na NF 762364 (número 755767 = pedido dela), tirado');
    delete from public.hs_bipagens where id = r.id;
    raise notice 'TIRADO | dia=% | NF % | vol %/% | em %', r.dia, r.nf, r.vol, r.tot, r.criado_em;
  end loop;
  raise notice 'TOTAL_TIRADOS | 5';
end $$;
