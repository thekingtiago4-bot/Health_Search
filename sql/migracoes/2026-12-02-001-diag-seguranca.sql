-- SÓ LEITURA (02/12/2026): revisão de segurança. Lista tabelas sem RLS, regras (policies), permissões do papel anon
-- e funções SECURITY DEFINER que o anon pode chamar. Não muda nada.
do $$ declare r record; begin
  for r in select c.relname t, c.relrowsecurity rls, c.relforcerowsecurity f from pg_class c join pg_namespace n on n.oid=c.relnamespace
            where n.nspname='public' and c.relkind='r' order by 1 loop
    raise notice 'TAB | % | rls=% | force=%', r.t, r.rls, r.f; end loop;
  for r in select tablename t, policyname p, cmd, roles::text ro, left(coalesce(qual,''),160) q, left(coalesce(with_check,''),160) w from pg_policies where schemaname='public' order by 1,2 loop
    raise notice 'POL | % | % | % | % | using=% | check=%', r.t, r.p, r.cmd, r.ro, r.q, r.w; end loop;
  for r in select table_name t, string_agg(privilege_type,',') pv from information_schema.role_table_grants where table_schema='public' and grantee in ('anon','PUBLIC') group by 1 order by 1 loop
    raise notice 'ANON_TAB | % | %', r.t, r.pv; end loop;
  for r in select p.proname f, p.prosecdef sd, has_function_privilege('anon',p.oid,'execute') an, has_function_privilege('authenticated',p.oid,'execute') au
            from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' order by 1 loop
    raise notice 'FUN | % | definer=% | anon=% | auth=%', r.f, r.sd, r.an, r.au; end loop;
end $$;
