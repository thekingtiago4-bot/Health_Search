-- v10.6.84 · REVISÃO DE SEGURANÇA (02/12/2026, pedido do Tiago): fecha permissões que sobraram. Nenhum dado muda.
-- 1) Quem não está logado (anon) não tem permissão nenhuma em tabela (sobrava em hs_auditoria e hs_estado_hist).
-- 2) Ninguém pelo app esvazia tabela (TRUNCATE ignora as regras de linha), nem cria gatilho/referência.
-- 3) Funções que rodam com poder do banco (security definer) só podem ser chamadas por usuário logado.
--    Exceção: hs_email_por_usuario, usada na tela de login para entrar com o nome de usuário.
revoke all on table public.hs_auditoria from anon;
revoke all on table public.hs_estado_hist from anon;
do $$ declare t text; begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('revoke truncate, references, trigger on table public.%I from anon, authenticated', t);
  end loop;
end $$;
do $$ declare r record; begin
  for r in select p.oid::regprocedure f, p.proname n from pg_proc p join pg_namespace s on s.oid = p.pronamespace
            where s.nspname = 'public' and p.prosecdef and p.proname <> 'hs_email_por_usuario' loop
    execute format('revoke execute on function %s from public, anon', r.f);
    execute format('grant execute on function %s to authenticated', r.f);
  end loop;
end $$;
do $$ begin
  if to_regprocedure('public.hs_email_por_usuario(text)') is not null then
    grant execute on function public.hs_email_por_usuario(text) to anon, authenticated;
  end if;
end $$;
