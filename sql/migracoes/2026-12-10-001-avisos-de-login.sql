-- v11.0.30 · Aviso de login para o administrador (pedido do Tiago, 10/12/2026: "quero que notifique no usuário
-- tiago.admin sempre que alguém logar no aplicativo").
-- Cada vez que alguém entra com usuário e senha, o app grava UMA linha aqui: quem (nome do perfil), que tipo de aparelho
-- (iPhone, Android, Windows…) e quando. Não guarda senha, e-mail nem IP.
--   * cada pessoa só consegue gravar a PRÓPRIA entrada (user_id = ela mesma) e só se estiver ativa;
--   * só o ADMINISTRADOR lê (o aparelho do admin mostra o aviso);
--   * ninguém altera nem apaga (sem regra de update/delete) — é registro.
-- Fica fora do hs_sync de propósito: lá todo usuário ativo lê.
-- Nada de dado entra por esta migração: a tabela nasce vazia.

create table if not exists public.hs_logins (
  id        bigserial primary key,
  user_id   uuid not null default auth.uid(),
  nome      text,
  aparelho  text,
  em        timestamptz not null default now()
);
create index if not exists hs_logins_em on public.hs_logins (em desc);

alter table public.hs_logins enable row level security;

drop policy if exists hs_logins_gravar on public.hs_logins;
create policy hs_logins_gravar on public.hs_logins for insert to authenticated
  with check (user_id = auth.uid() and public.hs_eh_ativo());

drop policy if exists hs_logins_ler on public.hs_logins;
create policy hs_logins_ler on public.hs_logins for select to authenticated
  using (public.hs_eh_admin());
-- de propósito NÃO existe regra de update nem de delete

revoke all on table public.hs_logins from anon;
grant select, insert on table public.hs_logins to authenticated;
grant usage, select on sequence public.hs_logins_id_seq to authenticated;

-- a hora vem sempre do servidor (o aparelho não escolhe)
create or replace function public.hs_logins_hora() returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.em := now();
  new.user_id := auth.uid();
  new.nome := left(coalesce(new.nome, ''), 80);
  new.aparelho := left(coalesce(new.aparelho, ''), 60);
  return new;
end $$;
drop trigger if exists hs_logins_hora on public.hs_logins;
create trigger hs_logins_hora before insert on public.hs_logins for each row execute function public.hs_logins_hora();
