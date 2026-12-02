-- v10.6.85 · LANÇAMENTO (02/12/2026) — AUTORIZADO pelo Tiago: "Fazer um backup e me enviar de todo o aplicativo e reseta
-- ele (divergências e reentregas), limpar os dados, aplicativo será lançado hoje, quero ele do zero".
-- Backup: (a) arquivo completo do banco gerado pelo robô hoje às 05:56 UTC e entregue ao Tiago; (b) cópia permanente aqui
-- dentro, em hs_versoes (chave 'reset:2026-12-02'), com todas as linhas que saem.
-- O que sai: divergências (dv:*), reentregas (re:*) e as "reentregas detectadas" guardadas em s:nex.reent.
-- Não sai: bipes, romaneios, banco de romaneios, cadastros, motivos, checklist, painel, usuários.
-- Os aparelhos apagam a própria cópia ao receber s:resetDados (app 10.6.85). Versão mínima sobe para 10.6.85.
insert into public.hs_versoes (chave, tipo, valor, por, resumo)
select 'reset:2026-12-02', 'manual',
       jsonb_build_object('itens', coalesce(jsonb_agg(jsonb_build_object('chave', chave, 'valor', valor, 'atualizado_em', atualizado_em, 'atualizado_por', atualizado_por)), '[]'::jsonb)),
       'lançamento (Tiago)', 'cópia antes de zerar divergências e reentregas: ' || count(*) || ' linhas'
  from public.hs_sync
 where (chave like 'dv:%' or chave like 're:%' or chave in ('s:nex','s:reFeito','s:reTirados')) and valor is not null;

alter table public.hs_sync disable trigger hs_sync_nao_apaga;
delete from public.hs_sync where chave like 'dv:%' or chave like 're:%';
alter table public.hs_sync enable trigger hs_sync_nao_apaga;

update public.hs_sync set valor = jsonb_set(valor, '{reent}', '{}'::jsonb), atualizado_por = 'lançamento'
 where chave = 's:nex' and jsonb_typeof(valor) = 'object' and valor ? 'reent';
update public.hs_sync set valor = '{"_lancamento":"2026-12-02"}'::jsonb, atualizado_por = 'lançamento' where chave = 's:reFeito';

insert into public.hs_sync (chave, tipo, valor, apagado, atualizado_por)
values ('s:resetDados', 's', jsonb_build_object('id', '2026-12-02-lancamento', 'em', now(), 'escopo', jsonb_build_array('dv','re'), 'por', 'Tiago'), false, 'lançamento')
on conflict (chave) do update set valor = excluded.valor, apagado = false, atualizado_por = excluded.atualizado_por, atualizado_em = now();

create or replace function public.hs_versao_minima() returns text language sql immutable as $$ select '10.6.85'::text $$;

do $$ declare n1 int; n2 int; begin
  select count(*) into n1 from public.hs_sync where chave like 'dv:%' or chave like 're:%';
  select jsonb_array_length(valor->'itens') into n2 from public.hs_versoes where chave = 'reset:2026-12-02' order by em desc limit 1;
  raise notice 'ZERADO | restam dv/re: % | linhas guardadas na cópia: %', n1, n2;
end $$;
