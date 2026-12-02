-- v10.6.83 · Motivos de divergência (s:dvTipos, novos na aba Cadastros) com a mesma trava dos outros motivos:
-- motivo que some sem o botão Excluir volta (s:listaTirados.dvTipos anota a exclusão).
create or replace function public.hs_motivos_nunca_somem() returns trigger language plpgsql security definer set search_path = public as $$
declare campo text; tir jsonb; velha jsonb; nova jsonb; faltam jsonb;
begin
  if new.chave not in ('s:motivos2','s:foraMotivos','s:dvTipos') then return new; end if;
  if old.valor is null or old.apagado then return new; end if;
  campo := substr(new.chave, 3);
  if campo = 'motivos2' then
    if jsonb_typeof(old.valor) <> 'object' or jsonb_typeof(new.valor) <> 'object' then return new; end if;
    velha := old.valor->'l'; nova := new.valor->'l';
  else
    velha := old.valor; nova := new.valor;
  end if;
  if jsonb_typeof(velha) is distinct from 'array' or jsonb_typeof(nova) is distinct from 'array' then return new; end if;
  select coalesce(valor->campo, '{}'::jsonb) into tir from public.hs_sync where chave = 's:listaTirados' and not apagado;
  tir := coalesce(tir, '{}'::jsonb);
  select jsonb_agg(e order by o) into faltam from jsonb_array_elements(velha) with ordinality v(e, o)
   where jsonb_typeof(e) = 'string'
     and not exists (select 1 from jsonb_array_elements(nova) n where jsonb_typeof(n) = 'string' and public.hs_txt_k(n #>> '{}') = public.hs_txt_k(e #>> '{}'))
     and not (tir ? public.hs_txt_k(e #>> '{}') and coalesce(tir->>public.hs_txt_k(e #>> '{}'), '') not like 'volta:%');
  if faltam is null then return new; end if;
  if campo = 'motivos2' then new.valor := jsonb_set(new.valor, '{l}', nova || faltam);
  else new.valor := nova || faltam; end if;
  return new;
end $$;
drop trigger if exists hs_motivos_nunca_somem on public.hs_sync;
create trigger hs_motivos_nunca_somem before update on public.hs_sync for each row execute function public.hs_motivos_nunca_somem();

