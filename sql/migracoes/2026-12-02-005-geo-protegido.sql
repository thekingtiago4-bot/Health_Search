-- v10.6.86 · GEOLOCALIZAÇÃO NUNCA SE PERDE (pedido do Tiago, 02/12/2026: "não pode se perder, usar a última que temos").
-- Se uma gravação do mapa (s:geo) vier com MENOS regiões que o mapa atual, ou com menos de 90% das cidades, o banco
-- mantém o mapa atual (o último bom). Mapa vazio/apagado já era recusado; toda versão anterior fica em hs_versoes.
create or replace function public.hs_geo_conta(v jsonb) returns int[] language sql immutable as $$
  select array[
    coalesce((select count(*) from jsonb_array_elements(case when jsonb_typeof(v->'listas')='array' then v->'listas' else '[]'::jsonb end) l), 0)::int,
    coalesce((select sum(jsonb_array_length(case when jsonb_typeof(l->'cidades')='array' then l->'cidades' else '[]'::jsonb end))
              from jsonb_array_elements(case when jsonb_typeof(v->'listas')='array' then v->'listas' else '[]'::jsonb end) l), 0)::int]
$$;
create or replace function public.hs_geo_nunca_some() returns trigger language plpgsql as $$
declare a int[]; b int[];
begin
  if new.chave <> 's:geo' or old.valor is null or old.apagado then return new; end if;
  if new.apagado or new.valor is null or jsonb_typeof(new.valor) <> 'object' then new.apagado := false; new.valor := old.valor; return new; end if;
  a := public.hs_geo_conta(old.valor); b := public.hs_geo_conta(new.valor);
  if b[1] < a[1] or b[2] < a[2] * 0.9 then
    new.valor := old.valor; new.apagado := false;
    raise notice 'Mapa menor que o atual (% regiões/% cidades → % / %): mantido o atual.', a[1], a[2], b[1], b[2];
  end if;
  return new;
end $$;
drop trigger if exists hs_geo_nunca_some on public.hs_sync;
create trigger hs_geo_nunca_some before update on public.hs_sync for each row execute function public.hs_geo_nunca_some();
