-- v11.0.09 · Acessos por pessoa (s:acessos) só o administrador grava — mesma trava que já vale para s:cargos.
-- Ler continua liberado para todo usuário ativo (cada aparelho precisa saber o próprio acesso). Nada é apagado.
create or replace function public.hs_chave_admin(c text) returns boolean language sql immutable as $$
  select c in ('s:geo','s:aprendidos','s:cidAlias','s:cidAtend','s:geoRuas','s:txtFix','ls:xlNomes',
               's:roteirizadores','s:perfisAcesso','s:rotMarcas',
               's:cargos','s:zapGrupo','s:evaEnsino','s:evaVisual',
               's:acessos')
$$;
do $$ begin
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='hs_sync' and (coalesce(with_check,'') like '%hs_chave_admin%')) then
    raise exception 'A regra de escrita do hs_sync não usa hs_chave_admin — acessos NÃO ficaram protegidos. Rever a blindagem v7.0.0.';
  end if;
end $$;
