-- v11.0.18 · Health Path: planilha de motoristas fixa no banco (pedido do Tiago, 07/12/2026: "deixar a planilha fixa pra
-- não ter que carregar nos próximos usuários"; autorizou guardar no banco só para os usuários liberados).
-- A planilha tem as FAIXAS DE CÁLCULO (segredo). Por isso ela NÃO vai para o hs_sync (que todo usuário ativo lê):
-- fica numa tabela própria, de uma linha só, que:
--   * só o ADMINISTRADOR grava (o computador do Tiago manda quando ele carrega uma planilha nova no Health Path);
--   * só LÊ quem é administrador ou tem o acesso "healthpath" marcado em Cadastros → Usuários → Acessos (s:acessos);
--   * não se apaga (sem regra de delete + trava), e toda troca guarda a anterior em hs_hp_planilha_hist (só admin lê).
-- Nada de dado entra por esta migração: a tabela nasce vazia.

create table if not exists public.hs_hp_planilha (
  id            smallint primary key default 1 check (id = 1),
  dados         jsonb not null,            -- lista [{n,p,t,f}] do Health Path (nome, placa, tipo, faixa)
  hash          text not null,             -- impressão digital, para o aparelho saber se mudou sem baixar de novo
  linhas        integer not null default 0,
  por           text,
  atualizado_em timestamptz not null default now()
);

create table if not exists public.hs_hp_planilha_hist (
  seq           bigserial primary key,
  dados         jsonb not null,
  hash          text,
  linhas        integer,
  por           text,
  valia_ate     timestamptz not null default now()
);

-- quem tem o acesso "healthpath" liberado (mesma lista que o app usa: hs_sync 's:acessos' → {userId:{t:[],a:[]}})
create or replace function public.hs_hp_liberado() returns boolean language sql stable security definer set search_path = public as $$
  select public.hs_eh_ativo() and exists (
    select 1 from public.hs_sync s
     where s.chave = 's:acessos' and not coalesce(s.apagado, false)
       and coalesce(s.valor -> (auth.uid()::text) -> 'a', '[]'::jsonb) ? 'healthpath')
$$;
revoke all on function public.hs_hp_liberado() from anon;

alter table public.hs_hp_planilha enable row level security;
alter table public.hs_hp_planilha_hist enable row level security;

drop policy if exists hs_hp_ler on public.hs_hp_planilha;
create policy hs_hp_ler on public.hs_hp_planilha for select to authenticated using (public.hs_eh_admin() or public.hs_hp_liberado());
drop policy if exists hs_hp_inserir on public.hs_hp_planilha;
create policy hs_hp_inserir on public.hs_hp_planilha for insert to authenticated with check (public.hs_eh_admin());
drop policy if exists hs_hp_atualizar on public.hs_hp_planilha;
create policy hs_hp_atualizar on public.hs_hp_planilha for update to authenticated using (public.hs_eh_admin()) with check (public.hs_eh_admin());
-- de propósito NÃO existe regra de delete

drop policy if exists hs_hp_hist_ler on public.hs_hp_planilha_hist;
create policy hs_hp_hist_ler on public.hs_hp_planilha_hist for select to authenticated using (public.hs_eh_admin());
-- histórico: ninguém escreve direto; só o gatilho abaixo

-- toda troca guarda a planilha anterior
create or replace function public.hs_hp_guardar_anterior() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if old.hash is distinct from new.hash then
    insert into public.hs_hp_planilha_hist (dados, hash, linhas, por) values (old.dados, old.hash, old.linhas, old.por);
  end if;
  new.atualizado_em := now();
  return new;
end $$;
drop trigger if exists hs_hp_guardar_anterior on public.hs_hp_planilha;
create trigger hs_hp_guardar_anterior before update on public.hs_hp_planilha for each row execute function public.hs_hp_guardar_anterior();

-- trava: a planilha e o histórico não se apagam
create or replace function public.hs_hp_trava() returns trigger language plpgsql as $$
begin raise exception 'A planilha do Health Path não pode ser apagada.'; end $$;
drop trigger if exists hs_hp_trava on public.hs_hp_planilha;
create trigger hs_hp_trava before delete on public.hs_hp_planilha for each row execute function public.hs_hp_trava();
drop trigger if exists hs_hp_hist_trava on public.hs_hp_planilha_hist;
create trigger hs_hp_hist_trava before delete on public.hs_hp_planilha_hist for each row execute function public.hs_hp_trava();

revoke all on public.hs_hp_planilha from anon;
revoke all on public.hs_hp_planilha_hist from anon;
revoke all on public.hs_hp_planilha_hist from authenticated;
grant select, insert, update on public.hs_hp_planilha to authenticated;
grant select on public.hs_hp_planilha_hist to authenticated;

-- confere: sem regra de apagar e com leitura travada
do $$ begin
  if exists (select 1 from pg_policies where schemaname='public' and tablename in ('hs_hp_planilha','hs_hp_planilha_hist') and cmd in ('DELETE','ALL')) then
    raise exception 'hs_hp_planilha ficou com regra de apagar';
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='hs_hp_planilha' and cmd='SELECT' and qual like '%hs_hp_liberado%') then
    raise exception 'leitura da planilha do Health Path sem a trava de acesso';
  end if;
end $$;
