-- SÓ LEITURA (02/12/2026): código de funções criadas direto no banco, para a revisão de segurança. Não muda nada.
do $$ declare r record; begin
  for r in select p.proname f, pg_get_function_identity_arguments(p.oid) a, p.prosecdef sd, regexp_replace(p.prosrc,'\s+',' ','g') src
            from pg_proc p join pg_namespace n on n.oid=p.pronamespace
           where n.nspname='public' and p.proname in ('hs_admin','hs_email_por_usuario','hs_ck_apagado','hs_chave_admin','hs_meu_status','hs_uso','hs_limpar_antigos','hs_versao_ok','hs_versao_cliente') loop
    raise notice 'SRC | %(%) | definer=% | %', r.f, r.a, r.sd, left(r.src,700); end loop;
end $$;
