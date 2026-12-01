-- v10.6.78 · DADOS PARA SEMPRE (pedido do Tiago, 01/12/2026: "uma vez no banco de dados, pra sempre no banco de dados").
-- Roda dentro do Supabase: vale para QUALQUER aparelho e QUALQUER versão do app.
--
-- 1) DIÁRIO PERMANENTE: toda vez que um registro muda (configurações s:, reentregas re:, divergências dv:, romaneios rom:,
--    relatórios rel:, NexBip nxh:/nxp:), o valor de ANTES vai para hs_versoes (tipo 'diario'), que ninguém apaga.
--    Se a mudança TIROU alguma coisa (item de lista, campo, linha), guarda sempre; se só acrescentou/editou, no máximo
--    uma cópia a cada 30 minutos por registro (6 horas nos registros grandes, acima de 50 KB) — para não encher o banco.
-- 2) MOTIVOS nunca somem sozinhos: s:motivos2 (motivos de reentrega/devolução) e s:foraMotivos (motivos da nota
--    acrescentada depois). Motivo que sumir de uma gravação volta — a não ser que tenha sido EXCLUÍDO no botão
--    (o app anota em s:listaTirados.motivos2 / .foraMotivos). Motivo recadastrado depois volta a ser protegido.
-- 3) Configuração (s:) nunca é apagada nem esvaziada: a gravação vazia/apagada é ignorada e o valor continua.
-- 4) A limpeza de "mais de 90 dias" deixa de apagar reentregas, bipes, romaneios e versões. Só sai cópia temporária
--    (bkp:, ap:). As versões guardadas ficam travadas de vez.

-- chave de um texto: sem acento, maiúsculo, espaços simples (mesma regra do rpNz do app)
create or replace function public.hs_txt_k(t text) returns text language sql immutable as $$
  select upper(trim(regexp_replace(translate(coalesce(t,''),
    'áàâãäéèêëíìîïóòôõöúùûüçÁÀÂÃÄÉÈÊËÍÌÎÏÓÒÔÕÖÚÙÛÜÇ','aaaaaeeeeiiiiooooouuuucAAAAAEEEEIIIIOOOOOUUUUC'), '\s+', ' ', 'g')))
$$;

-- a gravação nova TIROU alguma coisa do valor antigo?
create or replace function public.hs_perdeu(a jsonb, b jsonb) returns boolean language sql immutable as $$
  select case
    when a is null then false
    when b is null then true
    when jsonb_typeof(a) = 'array' and jsonb_typeof(b) = 'array' then
      exists (select 1 from jsonb_array_elements(a) e where not (b @> jsonb_build_array(e)))
    when jsonb_typeof(a) = 'object' and jsonb_typeof(b) = 'object' then
      exists (select 1 from jsonb_object_keys(a) k where not (b ? k))
      or exists (select 1 from jsonb_each(a) x where jsonb_typeof(x.value) = 'array'
                   and b ? x.key and jsonb_typeof(b->x.key) = 'array'
                   and exists (select 1 from jsonb_array_elements(x.value) e where not ((b->x.key) @> jsonb_build_array(e))))
    else false end
$$;

-- 1) diário permanente
create or replace function public.hs_sync_diario() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if old.valor is null or old.apagado then return new; end if;
  if new.valor is not distinct from old.valor and new.apagado is not distinct from old.apagado then return new; end if;
  if old.chave !~ '^(s|re|dv|rom|rel|nxh|nxp|xml):' then return new; end if;
  if new.apagado or new.valor is null or public.hs_perdeu(old.valor, new.valor)
     or not exists (select 1 from public.hs_versoes v where v.chave = old.chave and v.tipo = 'diario'
                    and v.em > now() - case when octet_length(old.valor::text) > 50000 then interval '6 hours' else interval '30 minutes' end) then
    insert into public.hs_versoes (chave, tipo, valor, por, resumo)
    values (old.chave, 'diario', old.valor, new.atualizado_por,
            case when new.apagado or new.valor is null then 'antes de apagar'
                 when public.hs_perdeu(old.valor, new.valor) then 'antes de tirar item'
                 else 'antes de mudar' end);
  end if;
  return new;
end $$;
drop trigger if exists hs_sync_diario on public.hs_sync;
-- AFTER: guarda o que de fato foi trocado (depois de todas as travas BEFORE)
create trigger hs_sync_diario after update on public.hs_sync for each row execute function public.hs_sync_diario();

-- 2) motivos nunca somem sozinhos
create or replace function public.hs_motivos_nunca_somem() returns trigger language plpgsql security definer set search_path = public as $$
declare campo text; tir jsonb; velha jsonb; nova jsonb; faltam jsonb;
begin
  if new.chave not in ('s:motivos2','s:foraMotivos') then return new; end if;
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

-- 3) configuração nunca é apagada nem esvaziada
create or replace function public.hs_s_nunca_apaga() returns trigger language plpgsql as $$
begin
  if new.chave not like 's:%' or old.valor is null or old.apagado then return new; end if;
  if new.apagado or new.valor is null or new.valor = 'null'::jsonb
     or (jsonb_typeof(old.valor) = 'array' and jsonb_array_length(old.valor) > 0 and new.valor = '[]'::jsonb)
     or (jsonb_typeof(old.valor) = 'object' and old.valor <> '{}'::jsonb and new.valor = '{}'::jsonb) then
    new.apagado := false; new.valor := old.valor;
  end if;
  return new;
end $$;
drop trigger if exists hs_s_nunca_apaga on public.hs_sync;
create trigger hs_s_nunca_apaga before update on public.hs_sync for each row execute function public.hs_s_nunca_apaga();

create or replace function public.hs_sync_nao_apaga() returns trigger language plpgsql as $$
begin
  if old.chave like 's:%' or old.chave like 're:%' then
    raise exception 'Dado protegido: % não pode ser apagado.', old.chave;
  end if;
  return old;
end $$;
drop trigger if exists hs_sync_nao_apaga on public.hs_sync;
create trigger hs_sync_nao_apaga before delete on public.hs_sync for each row execute function public.hs_sync_nao_apaga();

-- 4) limpeza não apaga mais dado nenhum (só cópia temporária) e versões ficam travadas de vez
create or replace function public.hs_limpar_antigos(dias int default 90) returns json language plpgsql security definer set search_path = public as $$
declare corte timestamptz := now() - make_interval(days => greatest(dias, 30)); n2 int := 0;
begin
  if not public.hs_eh_admin() then raise exception 'Só o administrador pode limpar o banco.'; end if;
  delete from public.hs_sync where (chave like 'bkp:%' or chave like 'ap:%') and atualizado_em < corte; get diagnostics n2 = row_count;
  return json_build_object('versoes', 0, 'backups', n2, 'bipes', 0, 'romaneios', 0, 'reentregas_dias', 0,
                           'antes_de', corte::date, 'msg', 'Dados do app não são mais apagados: só cópias temporárias.');
end $$;
revoke all on function public.hs_limpar_antigos(int) from anon;
grant execute on function public.hs_limpar_antigos(int) to authenticated;

create or replace function public.hs_versoes_trava() returns trigger language plpgsql as $$
begin
  raise exception 'Versões salvas do Health Search não podem ser alteradas nem apagadas.';
end $$;
drop trigger if exists hs_versoes_trava on public.hs_versoes;
create trigger hs_versoes_trava before update or delete on public.hs_versoes for each row execute function public.hs_versoes_trava();

-- devolve agora os motivos da nota acrescentada depois que sumiram sem botão de excluir
-- (o backup de 27/11 tinha 6; em 30/11 ficaram 2). Fonte: as versões guardadas no próprio banco.
do $$
declare atual jsonb; junta jsonb;
begin
  select valor into atual from public.hs_sync where chave = 's:foraMotivos' and not apagado;
  if atual is null or jsonb_typeof(atual) <> 'array' then return; end if;
  select jsonb_agg(t order by primeira) into junta from (
    select e #>> '{}' t, min(fonte.em) primeira
      from (select v.em, v.valor from public.hs_versoes v
             where v.chave = 's:foraMotivos' and v.em > now() - interval '20 days'
            union all
            select v.em, i->'valor' from public.hs_versoes v, jsonb_array_elements(v.valor->'itens') i
             where v.chave = 'snap' and v.em > now() - interval '20 days' and i->>'chave' = 's:foraMotivos') fonte,
           jsonb_array_elements(case when jsonb_typeof(fonte.valor) = 'array' then fonte.valor else '[]'::jsonb end) e
     where jsonb_typeof(e) = 'string'
       and not exists (select 1 from jsonb_array_elements(atual) a where public.hs_txt_k(a #>> '{}') = public.hs_txt_k(e #>> '{}'))
     group by 1) x;
  if junta is not null then
    update public.hs_sync set valor = atual || junta, atualizado_por = 'recuperação v10.6.78' where chave = 's:foraMotivos';
    raise notice 'foraMotivos: % motivo(s) devolvido(s)', jsonb_array_length(junta);
  else
    raise notice 'foraMotivos: nada a devolver (não há versão guardada com os antigos)';
  end if;
end $$;
