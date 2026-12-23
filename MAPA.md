# MAPA — Health Search

> **Leia este arquivo antes de mexer no app. Ele existe para eu não precisar reler o `index.html` inteiro (9,4 MB) a cada conversa.**
> Companheiro: `MAPA-FUNCOES.md` (índice de 937 funções → linha), gerado por `sh ferramentas/mapa.sh`.

## 1. O que é

App operacional da **Health Log (Grupo VIVEO)**, base **Araraquara (AQA)**; matriz **Cajamar (CAJ)**.
Dono e único cliente: **Tiago**. Quem usa: conferentes do galpão, no celular, em pé, com pressa.
Serve para: conferir romaneios bipando caixas (NexBip), registrar divergências, avarias e reentregas,
roteirizar, e gerar relatório para a diretoria.

**Regras invioláveis**
- Português do Brasil em **tudo** que o usuário lê. Linguagem de galpão, não de TI.
- Nada quebra o que já funciona. O galpão usa isso de manhã.
- Botão que eu crio, eu clico antes de publicar. ("quando criar algo, certifique-se de que tudo que criou funciona")
- Toda alteração entra na lista de tarefas (painel da direita), somando — nunca apagando o histórico.
- Nunca apagar dado do usuário sem backup e sem o "pode" dele.

## 1b. Começando uma conversa nova (leia isto primeiro)

1. `cat CLAUDE.md` e este `MAPA.md` → terreno, regras e autonomia.
2. `grep -n '^- \`nome\`' MAPA-FUNCOES.md` → linha da função; `sed -n 'A,Bp' index.html | cut -c1-400` → só o trecho.
3. Nunca ler o `index.html` inteiro.
4. Antes de publicar: `node testes/regressao.js` **e** `node testes/idb.js` (os dois têm que passar).
5. Publicar = `HS_VERSAO` no index + cache no `sw.js` + `version.json` + commit + push. O app avisa sozinho a nova versão em todos os aparelhos.
6. Precisa mexer no banco? Criar arquivo em `sql/migracoes/` — o robô do GitHub aplica. Nunca SQL à mão.
7. Terminar dizendo o que foi testado e o que não deu para testar, e com sugestões de melhoria.

**Autonomia (dada por ele em 16/11/2026):** pode editar, testar e publicar sozinho; pode criar migração.
Continua pedindo o "pode" para apagar dado, para qualquer coisa irreversível e para ideia minha que ele não pediu.

**Onde as coisas vivem:** GitHub `thekingtiago4-bot/Health_Search` (app) e `Health_Search_Backups` (cópias do robô,
privado); Supabase Pro com `hs_sync`, `hs_bipagens`, `hs_rom_banco`, `hs_versoes`, `hs_fotos`, `hs_auditoria`, `perfis`.
Nenhuma senha ou chave fica guardada aqui — o banco só é acessado pelo app, no navegador dele.

## 2. Arquivos

| arquivo | o que é |
|---|---|
| `index.html` | **o app** (~2,3 MB desde a v10.6.00): HTML + CSS + JS. |
| `a/` | partes pesadas carregadas sob demanda pelo `HSA` (v10.6.00): `pdf.js`+`pdf-worker.js` (leitor de PDF), `ocr.js` (Tesseract + dados), `manual.js` (fotos do manual), `malha.js` (desenho das cidades). Mudou algo aqui? suba `V` no `HSA` **e** `PARTES` no `sw.js`. |
| `sw.js` | service worker; o nome do cache (`hs-app-vNNN`) **precisa mudar** a cada versão |
| `version.json` | versão + texto de novidades que o app mostra |
| `manifest.webmanifest`, `icon-*.png` | PWA |
| `sql/` | esquema e `sql/migracoes/` (aplicadas sozinhas no push) |
| `testes/regressao.js` | suíte Playwright — **rodar antes de todo publish** |
| `ferramentas/mapa.sh` | regenera `MAPA-FUNCOES.md` |
| `emails/`, `robo-backup/` | **não usados pelo app** — Tiago pediu para ignorar, não apagar |

## 3. Como publicar (ritual, nessa ordem)

1. `HS_VERSAO='x.y.z'` no `index.html`
2. `hs-app-vNNN` no `sw.js` (+1)
3. `version.json` (versão, data, novidades em português simples, **sem acento** nesse arquivo)
3a. **Manual atualizado** com toda alteração ou item novo desta versão (seções do `MAN.splice` da v11). Escondido a pedido do Tiago não entra.
4. `node testes/regressao.js` → tem que sair `OK: todos os testes passaram`
5. commit (mensagem em português, com as linhas de atribuição) e push
6. conferir no ar: `curl -s https://thekingtiago4-bot.github.io/Health_Search/version.json` (leva 1–5 min)
7. avisar o Tiago: o que mudou, o que testei, **o que não consegui testar daqui**

Remote: `thekingtiago4-bot/Health_Search` (GitHub Pages).

## 4. Arquitetura mental

**Convenção que abre o código inteiro:** cada módulo tem um prefixo de 2–3 letras em *todas* as suas
funções. Saber o prefixo = achar o módulo sem procurar.

| prefixo | módulo |
|---|---|
| `op` | **NexBip** / conferência: câmera, leitura, bipes, pendentes, romaneio do dia |
| `etq` / `OCR` / `fot` | leitura de etiqueta (OCR), modelos de etiqueta, treino por foto |
| `cer` / `eva` | **BIT**: cérebro (o que aprendeu), chat, dúvidas, ensinar |
| `chv` | chave da DANFE pela câmera (44 dígitos → Meu Danfe → nota no romaneio) |
| `dv` / `av` / `du` | divergências, avarias, e a visão de duas colunas + banco por dia |
| `re` / `rp` / `rx` | reentregas: lançamento, painel, janela "Ver todos" |
| `rom` / `rb` / `red` | romaneios: import de PDF, banco de romaneios, editor |
| `ct` / `gs` | conferência total e painel do gestor |
| `cad` / `ck` | cadastros (motoristas, bases) e checklist de agregados |
| `geo` | mapa de cidades × base (2.748 cidades) |
| `rot` / `rota` | rotas do dia (folha de rotas em PDF) |
| `nv` / `nuv` | login/usuários (Supabase Auth) e sincronização |
| `sim` / `nex` | simulação e "entra/não entra na operação" |

**Dados**
- `S` = estado global, salvo em localStorage por `salvar()`; `nuvSinc()` manda para a nuvem.
- `NUV_CAMPOS` lista **o que sincroniza**. `S.romaneios` **não** está nela: romaneio viaja pelo
  banco de romaneios (`hs_rom_banco`). Aparelho sem romaneio do dia → todo bipe cai como "fora".
- Bipes do dia: `OP.bipes`, espelhados em `localStorage[OP_LOCAL + dia]` (dias anteriores só aí).
- Supabase: `hs_sync` (chave/valor), `hs_bipagens`, `hs_rom_banco`, `hs_versoes`, `hs_perfis`.
  RLS por usuário ativo; canal realtime `hs-bipagens`.

## 5. Armadilhas que já me custaram horas

- **Nunca** `grep` cru no `index.html`: há base64 gigante. Use
  `awk 'length($0)<600 && /padrão/ {print NR": "substr($0,1,200)}' index.html`.
- **Funções são redefinidas mais adiante no arquivo** (wrappers: `{ const _x=f; f=function(){…} }`).
  Patch na primeira definição pode não ter efeito. Confira se existe `nomeDaFuncao=` depois.
  Foi o que aconteceu com `opPendentes` (9.26.1 → 9.27.1).
- Wrapper só funciona se a função já existir naquele ponto do arquivo: `evaBadge` precisou ir
  **para o fim**, porque um override posterior ignorava o anterior.
- `innerText` de elemento escondido volta vazio nos testes — use `innerHTML`.
- CSS: `font: 800 2.2rem inherit` é inválido e derruba a declaração inteira.
- `html,body{height:100%}` + caixas com rolagem = **PDF cortado na folha 1**. Regras de impressão
  globais já existem (v9.26.9) e a janela de relatório tem as dela (v9.27.2).
- Testes: o primeiro `opLer` de uma página às vezes é engolido pela inicialização; bipe repetido em
  sequência também. Dê um bipe de aquecimento ou use NF diferente.
- `RE.ler()` devolve o objeto vivo; `RE.gravar()` **não** recebe argumento.
- Antes de publicar algo que mexe em impressão, gere o PDF de verdade com Playwright e **olhe**
  (`pdftoppm -png`), não confie só no CSS.

## 6. Como achar as coisas sem gastar token

```sh
sh ferramentas/mapa.sh                   # regenera o índice de funções
grep -n '^- `opPendentes`' MAPA-FUNCOES.md   # em que linha está
sed -n '5148,5152p' index.html | cut -c1-400 # lê só o trecho
awk 'length($0)<600 && /texto/ {print NR": "substr($0,1,200)}' index.html
```

## 7. Onde estamos (15/11/2026 · v10.0.1)

Reforma v10 em **4 partes**, publicando uma por vez:
1. **BIT e leitor — feito** (10.0.0/10.0.1): BIT fora do NexBip; aviso que não escreve por cima;
   leitor 1D/2D/OCR + ZXing; melhor câmera; chave da DANFE; aba do BIT remodelada; treino com
   arrastar e soltar.
2. **Divergências e Avarias — feito (10.2.4)**: duas colunas (Pendentes/Solucionadas), banco por dia,
   trocar o dia do registro, avaria com volumes, 3 status coloridos, foto → WhatsApp (mesmo esquema
   do Expedição e recebimento), autoria com hora. *Código das colunas já existe (`du*`), falta ligar.*
3. **Relatórios, Painel do gestor e Reentregas**: padrão com logo do Health Search, cores e
   `© 2026 Health Log · Grupo VIVEO — uso interno`; painel da operação por dia/mês/ano; motorista
   (cadastrado) e motivo obrigatórios; **apagar o histórico de reentregas** só depois do Excel de
   backup e do "pode" dele.
4. **Notificações (inclusive com o app fechado — ele faz o passo no Supabase), revisão geral de
   layout, manual com segurança e servidores, limpeza de código.**

**Regra de negócio dita por ele:** nota marcada como divergência que aparece no romaneio **não é
reentrega** — só avisa.

## v10.1.0 (publicado 15/11/2026)
- **Máscara de carregamento**: o splash só sai quando o Mural do Dia está na frente (rede de segurança de 12s; em modo restrito sai sozinho). Não existe mais o `hsSplash()` no primeiro `irPara`.
- **Mural do Dia**: passe pós-render `murArrumar()` (prefixo `mur`), tira cards pelo `<h3>`, põe Operação primeiro com `grid-column:1/-1`, Backup só Admin/Supervisor, `#eva-bt` oculto, editar layout só do Admin e salvo em `S.muralLay` (sincronizado) em vez do `muChave()` por aparelho.
- **Cargos (Anexo I)**: `CARGOS`, `cargoDe`, `cargoMeu`, `cargoPodeVer`, `cargoTelaInicial`, `cargoAplicar`, `cargoLogado`. Guardados em `S.cargos[userId]` (sincronizado); o papel `admin` continua no `perfis.papel` do Supabase. Sem login nada é escondido.
- **Aba do BIT (`eva`)**: só Admin — está em `CARGO_SO_ADM` e bloqueada no `irPara`.
- **Painel de Gestão** (era "Painel do gestor"): `gsFotoMontar/gsFotoGravar/gsFotoAgendar/gsFotoLer`, foto diária em `S.gsSnap[dia]` (máx. 120 dias, 300 notas faltantes), `gsCartao` no topo do painel, `gsPdfProjetor(dia)` em A4 paisagem com fontes de projetor. A foto é gravada sozinha 8s depois de cada bipe (wrapper de `opLer`).
- **Armadilha nova**: `N()` devolve MAIÚSCULAS sem acento — normalizar título com `.toLowerCase()` depois, nunca com `[^a-z0-9]`.
- **Armadilha nova**: wrapper tem que ser inserido DEPOIS da definição da função. O bloco `gs*` precisou ser movido para depois do IIFE que cria `#t-gestor`.
- **Armadilha nova**: `muAplicar` escreve `grid-column` inline — classe CSS não vence; setar no `style`.
- **Teste**: o cálculo de "ontem" no `regressao.js` passou a usar `diaLocal()`; em UTC ele quebrava sozinho depois das 21h.

## v10.1.1 (publicado 16/11/2026)
- **Conferência de integridade** (`integFalta`, `integConferir`): a sincronização só reaplica a chave que MUDOU na nuvem (hash em `NUV.h`), então o que se perde na cópia local nunca volta sozinho. Ao entrar (6s depois do `nvCarregar`) o app compara `NUV.h` com o que existe em `S` e re-baixa as chaves faltantes (`dv:`, `re:`, `s:*`). Botão manual no modal do banco online.
- **Conferência por origem de qualquer dia** (`gsRomsDia`, `gsBipesDia`, `gsFotoDeDiaPassado`, `gsGarantirFoto`, `gsRemontarTudo`, `gsOrigemBox`, `gsTrocarOrigem`): remonta a conta de um dia passado do banco de romaneios (`rbLocalLer` / `hs_rom_banco`) + bipes do dia (`OP_LOCAL+dia` / `hs_bipagens`) e grava como foto em `S.gsSnap`. Botão "📊 Remontar o histórico" faz todos os dias do banco de uma vez.
- **Bug corrigido**: o quadro "Conferência por origem (dd/mm)" mostrava o título do dia escolhido com os números de HOJE — por isso aparecia 0% num dia que foi 100%.
- **Fato apurado em 16/11**: as 13 divergências de 13/11 estavam intactas na nuvem (conferido no backup do robô de 15/11: 27 chaves `dv:`, 13 do dia 13, 14 tombstones antigos). Era a cópia do aparelho que estava vazia.

## v10.1.2 / v10.1.3 (16/11/2026)
- **Relatório sob medida** (`gsPdfEscolher`, `GSR`, `gsPorPessoa`, `gsPorHora`, `gsTab`): janela antes do PDF com porcentagem, origem, o que não entrou, divergências do dia, bipes por pessoa, bipes por hora e observação para a diretoria. `gsPdfProjetor(dia,op)` respeita as marcações.
- **Bipe de madrugada** (até as 6h do dia seguinte) conta no romaneio do dia anterior — turno que vira a noite não derruba mais a porcentagem.
- **Por origem mostra a conta** ("CAJ · Reginaldo (12 de 13)").
- **Divergência que chegou ≠ reentrega** (`nexAbrirSuspeitas`): linha com `data-dvid` quando `dvAcha(ped,nf)` encontra divergência aberta; sem motivo/motorista, com checkbox "Dar baixa"; ao confirmar, `st='resolvida'` + `res.obs` com o romaneio que trouxe o volume. O handler antigo `tr[data-dvav-id]` (linha ~10289) pulava direto para "Voltou como reentrega" e quebrava com null — agora ignora `data-dvid` e tem guarda de null.

## v10.1.4 (16/11/2026)
- **Conta fiel do dia** (`gsContar`, `gsDvDoDia`, `gsPctOk/gsPctDv/gsPctConf`, `gsBarras2`): regra do Tiago — nota marcada à mão conta (gera bipe) e **nota com divergência daquele dia conta como conferida**, saindo em **laranja** (`#F59F00`) na barra do romaneio. `gsFotoMontar` (hoje) e `gsFotoDeDiaPassado` usam o mesmo contador, então painel e histórico não divergem. Campos novos da foto: `dn`, `dvv`, `pctOk`, `pctDv`.
- **Espaço** (`gsBipesAntigos`, `gsEnxugarBipes`): dia com foto perde os bipes crus do aparelho (ficam em `hs_bipagens`). Botão no painel 💾 e faxina automática 20s depois de entrar. O aparelho dele estava com 85% de 9,5 MB, metade só de bipes — é a causa provável do sumiço das divergências.
- **Baixa no bipe** (`dvBotaoBaixa`, `dvBaixaPeloBipe`, `#op-dvacao`) e **aviso para quem abriu** (`dvAvisarDono`, `dvMeusAvisos`, campo sincronizado `dvAvisos`, entra no sino por `nexAvisos`).
- **Limpeza do histórico** (`corEraDv`, `corEraDvCsv`, `corTirarEraDv`, bloco na Correção): tira as reentregas com motivo "ERA DIVERGENCIA…"/"DIVERGENCIA #…", baixando a planilha antes. Atenção: `N()` remove o `#`, então o regex casa com o número direto.

## v10.1.5 / v10.1.6 (16/11/2026) — perda de dados, causa e trava
**Apuração (backup do robô de 15/11):** divergências de 13/11 estavam íntegras na nuvem (13 chaves `dv:`), era a cópia do aparelho que estava vazia. `s:agendamentos` tinha 4 itens com última gravação em 11/11 — o que foi cadastrado depois **nunca chegou à nuvem**. Aparelho dele estava com 85% de 9,5 MB.
**Causa raiz:** `Store.salvar` engolia o erro de cota com um toast de 3s e o app seguia como se tivesse gravado; a sincronização esperava 6s e podia nunca acontecer.
**Travas novas:**
- `Store.salvar` (reescrito): falhou → `gsEnxugarBipes` libera espaço → tenta de novo → se ainda falhar, `nuvSinc()` na hora e faixa fixa `#grav-falha` até gravar. Nunca chamar UI interativa nesse caminho (um `xmlArquivar` ali quebrou o teste da DANFE).
- `nuvSujo`/`pendFaixa`/`#pend-aviso`: o app sabe que há coisa para subir; tenta a cada 30s, sobe em `visibilitychange`/`pagehide` e trava o `beforeunload`.
- `nuvJa()` em `salvarAg`, `dvRegistrar` e `RE.gravar`: cadastro crítico sobe na hora. Debounce de `nuvAgendar` caiu de 6s para 2,5s.
**Armadilha de teste:** `reDupVarrer` abre a pergunta "NF com dois motivos" assim que não há outro `.fundo`; ela rouba o `.fundo .modal` de outros testes. Nos testes, limpar `.fundo` antes e escolher o modal pelo conteúdo.

## v10.1.7 (16/11/2026)
- **`hs_fotos`** (migração `sql/migracoes/2026-11-16-001-fotos-do-dia.sql`): uma linha por dia com a foto da conferência; update permitido, delete bloqueado por trigger, RLS por `hs_eh_ativo()`. App: `gsFotoNuvemGravar` (debounce de 60s por dia), `gsFotoNuvemLer`, `gsFotoNuvemDias`; `gsGarantirFoto` tenta aparelho → tabela → remontar do banco de romaneios.
- **Espaço da equipe**: `ESPE.alto` de 85 para 75 (85 já era tarde — nessa altura o aparelho perde gravação) e quadro no Mural, só admin, listando quem está acima.
- **Cópia da semana**: `semBkFalta()` cobra a partir de sexta até alguém baixar; `semSegunda()` define a semana; `bkBaixar` marca. Aparece no Mural e no sino.

## v10.1.8 (16/11/2026)
- **Volume não derruba mais a porcentagem**: em `gsContar`, volume lido a menos só conta como falta quando `opPorVol()` está ligado (conferência caixa a caixa). A regra do Tiago é "um bipe confere a nota inteira" — era por isso que um dia 100% aparecia como "350 de 1.801 volumes (19%)".
- `gsGarantirFoto(dia, refazer)`: com `refazer`, remonta e sobrescreve a foto (o "Remontar o histórico" passa `true`), e antes de tudo roda `integConferir(false)` para trazer as divergências que faltam no aparelho.
- Cartão do dia avisa quando o aparelho está **sem as divergências daquele dia** (`.gs-semdv`) e oferece `[data-gs-puxardv]` para baixar e refazer a conta na hora. Sem as divergências carregadas, nota apontada como falta aparece como "não entrou" e a conta cai.

## v10.1.9 (16/11/2026)
- **Abertura não se pula**: saíram o `click`/`keydown` que chamavam `sair()` e a dica `.hc-pular` (com o CSS dela). Só o `setTimeout(sair,5600)` continua. Junto com a máscara da v10.1.0, ninguém vê tela antes da hora.

## v10.2.0 (16/11/2026)
- **`gsDvDoDia` vale para qualquer divergência da nota**, não só a aberta naquele dia: a falta costuma ser registrada depois (ou no dia em que a caixa apareceu). Era por isso que as notas do 13/11 continuavam como "não entraram" mesmo com as divergências na tela.
- **Fechar a conta à mão** (`gsAjLer`, `gsAjK`, `gsAjMarcar`, campo sincronizado `gsAjuste`): na lista "o que não entrou", cada nota tem "✔ conferida" e "⚠ divergência". Só Admin/Líder/Supervisor. Grava `por` e `em`, `gsContar` respeita, e o PDF escreve "N nota(s) fechada(s) manualmente por Fulano".
- **Armadilha paga**: inserir CSS com `\n` dentro de uma string entre aspas simples quebra o script inteiro (o app não carrega e os testes somem com "hojeISO is not defined"). **Rodar sempre `node --check` no script extraído antes de publicar.**

## v10.2.1 (16/11/2026) — o denominador do dia
O print do dia 13/11 às 07:59 mostrava **288 de 288 (100%)** com a faixa "Simulação ligada por Tiago Souza: 12 nota(s) tirada(s) da conta". A remontagem dava 290 de 300 porque a simulação já estava desligada quando ela rodou — `opForaFiltro` só enxerga o estado de agora.
- `gsContar(roms,lidosDe,dvm,aj,foraAntes)`: nota fora da conta (Simulação, `nexS().fora`, ou marcada à mão com `m:'fora'`) **não entra em `tn`**, e as chaves saem em `c.fora`.
- A foto grava `fora:[...]`; a remontagem seguinte recebe essa lista, então **o número de um dia fechado não muda depois**, mesmo que a simulação mude.
- Terceiro botão na lista "o que não entrou": **✖ não conta** (além de ✔ conferida e ⚠ divergência). Cartão e PDF dizem quantas notas saíram da conta.

## v10.2.2 / v10.2.3 (16/11/2026)
- **`GS_REGRA`** carimba a regra de contagem dentro da foto (`v`). O painel detecta foto feita com regra antiga e **refaz sozinho** ao abrir o dia (`gsRefeitas` evita laço). Mudou a regra de contagem? Suba o `GS_REGRA`.
- **`gsFecharDia(dia,bt)`**: botão "✔ Fechar o dia em 100%" no cartão. Marca o que sobrou como `m:'fora'` (sai da conta), com `por`/`em`, e remonta. É o equivalente registrado do que a Simulação fazia na hora.
- **`nexLimparReent(romId)`** + chip virou botão `[data-nx-limpare]`: desmarca todas as reentregas detectadas daquele romaneio, tira do `RE` as linhas lançadas pelo app (`origem` nex/automatica — a lançada à mão fica) e **baixa a planilha antes** de apagar. Só Admin/Líder/Supervisor.

## v10.2.4 (16/11/2026) — Parte 2 no ar: Divergências e Avarias em duas colunas
O bloco `du*` existia desde a v10 mas **ninguém chamava**: as abas seguiam na tabela antiga, `AV_ST`
não estava definido (o cartão quebrava), não havia CSS `.du-*` e o cartão não tinha como resolver.
Tudo entrou num bloco único no fim do `index.html` (depois de todas as definições, pela armadilha do wrapper).
- **Ligação**: `dvRenderLista`/`avRenderLista` viraram wrappers que chamam `duColunas(false/true)`; se der
  erro caem na tabela antiga (`try/catch`) — por isso a tabela **não** foi apagada. `#dv-filtro`/`#av-filtro`
  tiveram o `oninput` **reamarrado** (guardavam a referência da função antiga, feita no init) e agora com
  espera de 180 ms: antes redesenhavam os dois lados inteiros, com `<img>` em base64, a cada tecla.
- **`duColunas` reescrito** para respeitar os quadrados de cima: `abertas` → só Pendentes, `resolvida` →
  só Solucionadas, `apareceu` → só as que voltaram, `todas` → as duas. Os filtros nascem em `todas`.
- **`AV_ST`**: `aguardando` (vermelho), `tratativa` (#F59F00), `resolvido` (verde). Gravados em
  `d.avst`/`d.avstPor`/`d.avstEm` pelo botão 🔁 Status, com linha no `hist`.
- **Cartão** (wrapper de `duCard`): ✅ Dar baixa / ↩️ Reabrir e 📲 WhatsApp; o ✏️ Editar passou a usar
  `data-dv="editar"`/`data-av="editar"`, que o handler do container já tratava. Voltaram o "quanto
  falta/sobrou" e o aviso de **falta maior que o total**. Na avaria o Tipo mostra o subtipo (`d.sub`).
- **Volumes avariados**: grade `volGradeHtml(tot,sel,'acx')`; grava `d.vols` e `d.tot`. A janela e o
  `avRegistrar` conversam por um objeto `grade` que o registrar **consome e limpa** no ato.
- **WhatsApp** (`textoDaOcorrencia`/`enviarNoZap`): o `window.open` acontece **antes de qualquer await** —
  depois de um `await` o navegador não reconhece mais o toque e o bloqueador de pop-up barra a janela.
- **Segurança — `fotoSegura()`** (definida antes do `const DV_COR`): `src="${d.foto}"` entrava cru em 4
  pontos. Como qualquer usuário ativo pode dar `update` no `hs_sync`, uma foto gravada como
  `x" onerror="..."` virava script rodando na tela de todo mundo (e a sessão mora no localStorage).
  Agora só passa `data:image/...;base64` ou `https://`. Tem teste que tenta injetar de verdade.
- **Armadilha nova**: `innerText` respeita `text-transform` — `.du-l small` é uppercase, então teste que
  procura rótulo de cartão precisa de `/i` ou procurar só o valor.
- **Armadilha nova**: testes antigos liam `#dv-lista .op-tab tbody tr`; com cartão isso é `null`.
- **Pendências apontadas na auditoria e não mexidas** (precisam do "pode" dele):
  1. foto de avaria em base64 dentro do `S` → `localStorage`; ~70–120 KB cada, mesma cota que estourou
     em 16/11. Mandar para `hs_fotos`/Storage e guardar só o ponteiro.
  2. `S.cargos` viaja pelo `hs_sync`, onde qualquer usuário ativo pode dar update → cargo é controle de
     tela, não de segurança. O que protege de verdade é `hs_eh_admin()` no banco.
  3. última gravação vence, sem aviso, em `duStatus`/`duMudarDia`/`dvRegistrar`.
  4. `dvCidade()` é função de leitura que grava (`dvCidade.mudou` → `salvar()`).

## v10.2.5 (16/11/2026) — publicada juntando duas conversas
Duas conversas publicaram no mesmo dia: uma com a Parte 2 (duas colunas) e outra com o relatório. O push foi recusado, o merge juntou as duas (só `version.json` conflitou), a sintaxe foi checada e a suíte passou. **A partir daqui ficou combinado: uma conversa só mexe no app.**
- **`gsTabDv(dia)`**: as divergências do dia saem detalhadas no PDF do Painel de Gestão, com as mesmas colunas do Excel da aba Divergências — Nº, situação, tipo, pedido, NF, cliente, cidade, volumes (`qtd` de `tot`), caixas que faltaram (`volLista(d.falt,d.tot)`), remetente, observação, quem registrou, onde apareceu (`d.apareceu.rom`) e a baixa (`d.res`). Tabela com `class="dvt"` e fonte 9,5pt para caber na folha deitada.

## v10.2.6 (16/11/2026, urgente) — a conta era de um só
Dois conferentes bipando: os bipes do Tiago entravam na porcentagem e os do Christian não.
**Causa:** os bipes dos outros só chegavam pelo canal ao vivo (`opAoVivo`). Se o canal caísse — tela bloqueada, internet oscilando, app aberto há horas — ninguém repuxava o dia, e a conta daquele aparelho ficava só com o que ele mesmo bipou. RLS não era o problema: `hs_bip_ler` libera para qualquer usuário ativo.
- **`opPuxarDia(aviso)`**: repuxa `hs_bipagens` do dia inteiro, junta com a fila local que ainda não subiu, regrava e redesenha (`opRender`, `ctMontar`, `gestorRender`, `gsFotoAgendar`). Roda a cada 45 s, no `visibilitychange`, no evento `online` e no botão **🔄 Atualizar a conta** (`[data-op-puxar]`, na Conferência total).
- **`opAoVivo` com status**: em `CLOSED`/`CHANNEL_ERROR`/`TIMED_OUT` remove o canal, zera `OP.canal`, religa e repuxa. O insert ao vivo agora também atualiza a Conferência total e agenda a foto do dia.
- A Conferência total mostra **quantos bipes daquele aparelho ainda não subiram** (fila local), em laranja.

## v10.2.10 (16/11/2026) — o histórico do NexBip para de subir inteiro a cada bipe
**Quem mexe no app:** a conversa `session_01Gof5gngXKVm7DYTZnqnNpL` assumiu às 09:19 de 16/11,
a pedido do Tiago ("é seu, pode fazer"), depois da v10.2.9.

Medido no backup do robô de 15/11 (não foi chute): `s:nex` pesava **542 KB numa chave só** —
484 KB de `hist`, com 3.368 notas e 6.261 entradas, **todas dos últimos 30 dias** (podar não
resolvia: a chave nasceu em outubro e cresce ~500 KB por mês). Como `nuvSinc` sobe a chave
inteira quando qualquer coisa dentro dela muda, **cada bipe mandava 542 KB e todo aparelho
baixava 542 KB**. Era a lentidão do galpão, e piorava todo dia.

- **64 baldes** `nxh:<00..63>` (hist) e `nxp:<00..63>` (histPed). `nuvLocal` tira `hist`/`histPed`
  do `s:nex` e publica os baldes; `s:nex` sozinho cai para 0,8 KB.
- **Medido nos dados reais: 542,4 KB → 8,3 KB por bipe (65× menos).** Maior balde: 9,7 KB.
  A primeira sincronização depois de atualizar sobe 542 KB uma vez só.
- **`nxIdx` é FNV-1a com embaralhada no fim.** O `h*31` que tentei primeiro agrupava chave
  parecida: 500 notas em sequência caíam em 19 dos 64 baldes. **Trocar este hash depois
  reembaralha tudo** — ele é para ficar.
- **Regra de ouro do bloco: ao juntar, UNIÃO, nunca substituição.** O pior caso é entrada
  repetida, nunca entrada perdida. Duas entradas são a mesma aparição se tiverem o mesmo
  dia + romaneio + nota; quando a mesma aparição chega duas vezes, fica o campo preenchido.
- **`nuvAplicar('s:nex')` agora funde em vez de trocar o `S.nex` inteiro.** Era por aí que o
  histórico novo se perderia quando um aparelho desatualizado subisse o `s:nex` antigo com
  `hist` dentro. Aparelho velho recebendo `nxh:` apenas ignora (prefixo desconhecido).
- **`rbZerarTudo`** ganhou wrapper que marca os baldes como apagados no banco, senão outro
  aparelho devolvia tudo na sincronização seguinte. O botão `#rb-zerar` foi **reamarrado**
  (guardava a referência da função antiga).
- **Armadilha**: `nuvLocal` roda a cada sincronização e agora percorre as 3.368 chaves para
  montar os baldes. É barato, mas não ponha nada pesado ali dentro.

### Auditoria do mesmo dia — pendências que não são do app
- O **robô de backup** não copiava `hs_fotos`, `hs_versoes` nem `hs_auditoria`; as duas
  primeiras estão descritas aqui como permanentes e **não tinham cópia nenhuma**. Corrigido no
  repositório `Health_Search_Backups`: `hs_fotos` inteira, `hs_auditoria` 90 dias, `hs_versoes`
  em arquivo próprio e só o que é novo (com `estado.json` guardando o último id).
- O **Supabase caiu às 09:23 de 16/11** (HTTP 521). O robô agora tenta 4 vezes antes de desistir.
- **Custo não é tamanho**: o banco inteiro tem 4,2 MB num plano de 8 GB. Trocar de servidor não
  economizaria nada.

## v10.3.0 (16/11/2026) — Prioridade 1: os dados saem do localStorage para o IndexedDB
**Quem mexe no app:** a conversa `session_01Gof5gngXKVm7DYTZnqnNpL` (mesma dona desde a v10.2.10).
Primeira das 4 prioridades que o Tiago autorizou executar em sequência (IndexedDB → sync em tempo real →
UI de sync simplificada → backup mensal). Causa de fundo: o localStorage do navegador trava em ~9,5 MB
por site; foi esse teto que fez agendamento/divergência sumirem em 16/11. O IndexedDB cabe centenas de MB.

**Camada HSDB (`window.LS`), um bloco no TOPO do `index.html` (antes de todos os outros scripts):**
- `LS` tem a MESMA cara do localStorage (`getItem/setItem/removeItem/key/length`). Todas as 163 chamadas
  `localStorage.*` do app viraram `LS.*`. **Nunca mais escrever `localStorage.` no código do app** — use `LS.`.
- O que é DADO vai para o IndexedDB (regex `DADO` no bloco): `healthSearch.v1`, `op.*` (bipes/fila),
  `reentregas*`, `rotas`, `xlNomes`, `romBanco`, `nuvHash/nuvDesde/nuvBase/nuvBaseVal`, `copiaEm`,
  `xmlArquivo`, `geoPub/geoEdit`, `preAtualizacao`, `healthRomaneio.v1` (e `rt.`/`db.` reservados p/ o futuro).
- O que é config/flag pequeno (xlAuto, nuvem, perfilCache, aparelho, menus, vistos, datas, `espAlto`…)
  **continua no localStorage real** — é síncrono e sobrevive se o navegador limpar o IndexedDB.
- **NUNCA vão para o IndexedDB:** `hs-sessao`, `sb-*-auth-token`, `healthSearch.vivo` (sessão do Supabase
  e batida de coração entre abas — precisam do `storage` event nativo e do escopo do localStorage).
- Leitura é síncrona (cópia em memória carregada no início); gravação é assíncrona (uma transação por
  rodada, a mais nova vence). `LS.assentar()` resolve quando tudo que foi gravado está no disco.
- **Migração automática e segura (1 vez):** copia o localStorage → IndexedDB, **relê do IndexedDB e
  confere letra por letra**, e só então apaga do localStorage. Se qualquer coisa falhar, NADA é apagado e
  o app segue no localStorage (`LS.diag.modo==='ls'`). Marca em `localStorage['healthSearch.idb']`.
- **Regra de ouro (igual ao s:nex):** ao reencontrar a mesma chave de bipes no localStorage depois de
  migrar (aba velha), **UNIÃO pelo `local_id`**, nunca substituição. O resto vira `sobras` (cópia de
  segurança no IndexedDB), nunca apaga.
- **Boot travado em `await window.LS.pronto`** (primeira linha do IIFE de início): o `Store.init` só lê
  os dados depois que a memória está carregada. Se o IndexedDB não abrir num aparelho que JÁ migrou, aparece
  uma tela "tentando de novo" (não inicia com dados vazios, que apagariam a nuvem) com escape manual.
- **Painel do 💾**: `espLim()`/`espIDB()` — no modo idb mostra a capacidade real (`navigator.storage.estimate`),
  então a porcentagem fica perto de 0 e some o susto do "navegador para de gravar a 100%".
- **Cross-tab**: como o `storage` event nativo não dispara para o IndexedDB, o HSDB usa `BroadcastChannel`
  e re-dispara um `StorageEvent` sintético para as chaves que mudaram — o handler de `window.'storage'` do
  app (linha ~6750) continua funcionando sem mudança.
- **Apagar o aparelho** (`blqApagarAparelho`, usuário bloqueado): chama `LS.apagarTudo()` além de limpar o
  localStorage e deletar os bancos IndexedDB.

**Testes:** `testes/regressao.js` roda forçando o modo localStorage (esconde o `indexedDB` antes do app
carregar) — prova que a troca para `LS` é transparente. `testes/idb.js` (novo) sobe um servidor local e
testa o IndexedDB de verdade: migração sem perda, persistência após recarregar, união entre abas, sessão
intacta, falha de gravação virando erro (e recuperação), apagar-tudo. **Os dois têm que passar.**

**Armadilhas novas:**
- **O Chromium NÃO dá IndexedDB em `file://`** de forma confiável — por isso o teste do IDB usa http://127.0.0.1.
- **Ler tudo para a memória no início** é O(tamanho dos dados). Hoje é barato (poucos MB, com faxina
  automática de bipes/XML). Se um dia crescer para centenas de MB, trocar por leitura preguiçosa por chave
  com índice — mas aí perde a API síncrona do localStorage. Fica anotado como melhoria futura.
- Config pequena (nuvem, perfilCache) ficou de propósito no localStorage: se o navegador limpar o IndexedDB,
  o app ainda acha o banco e baixa tudo de novo depois do login.

## v10.4.0 (16/11/2026) — Prioridade 2: o canal do ping religa sozinho (tempo real de verdade)
**Quem mexe no app:** `session_01Gof5gngXKVm7DYTZnqnNpL`. Segunda das 4 prioridades.

Investigação primeiro (a maior parte da Prioridade 2 já existia): bipe chega ao vivo pelo canal
`hs-bipagens` (+`opPuxarDia` de 45s, v10.2.6); divergência/reentrega/ajuste sobem pelo `hs_sync` e o
`nuvSinc` dispara `nuvPing()` (broadcast `mudou` no canal `hs-sync-ping`) quando sobe algo — os outros
aparelhos puxam em ~300ms. O `online`/`nuvJa` já mandam na hora quando a internet volta.

**O buraco real:** o canal `hs-sync-ping` (`NUV.canal`) **não tinha reconexão** — ao contrário do
`OP.canal`, que ganhou religação na v10.2.6. Se caísse (tela bloqueada, internet oscilando, app aberto
há horas), `NUV.aoVivo` virava falso e nunca voltava: o aparelho parava de avisar e de receber avisos ao
vivo, caindo no poll de 5 min, calado.

**Conserto (espelha o `opAoVivo` da v10.2.6):** `nuvAoVivo()` virou função reconectável (antes era um IIFE):
no `subscribe`, em `CLOSED`/`CHANNEL_ERROR`/`TIMED_OUT` remove o canal e religa em 2s; ao voltar a
`SUBSCRIBED` (reconexão), puxa com `nuvSinc()` o que ficou para trás (`NUV.jaLigou` evita puxar na 1ª
conexão, que o `Store.init` já trouxe). Vigia de 45s religa se o estado for `closed`/`errored`; `online` e
`visibilitychange` também religam. O guard no topo (`state==='joined'||'joining'` → sai) evita canal dobrado.

**Não dá para testar daqui:** o comportamento ao vivo precisa de dois aparelhos com Supabase real (daqui a
nuvem é cortada). O que foi testado: sintaxe, regressão (lógica intacta) e idb. O poll de 5 min continua de
rede de segurança, então o pior caso de um bug aqui é voltar ao atraso de antes, nunca perder dado.

## v10.5.0 (16/11/2026) — Prioridade 3: um status de sync, 3 cores
`nuvStatus()` reescrito: uma bolinha ● em 3 estados — vermelho (erro/algo não gravou, toque),
amarelo (salvando / falta subir / sem internet, o app resolve), verde (salvo; ⚡ quando ao vivo).
Clique = `nuvSinc()` na hora. Não mexi nos handlers do painel (7991/8064/8155 montam um painel só em
camadas) nem no chip 💾 (espaço, outra coisa). Só o indicador ficou direto.

## v10.6.00 (17/11/2026) — numeração nova e o app emagreceu
**Regra de versão (dita pelo Tiago):** a partir daqui é `10.6.NN` — só os dois últimos dígitos sobem
(10.6.01, 10.6.02…). O número do meio só muda quando ele pedir.
- **`HSA` (bloco logo depois do HSDB)**: leitor de PDF, OCR, fotos do manual e malha saíram do `index.html`
  (9,4 MB → 2,3 MB) para a pasta `a/`. Cada arquivo chama `HSA.poe(id,tipo,conteudo)`, que recria o mesmo
  `<script id=...>` de antes — por isso `OCR.txt()`, `malha()` e o manual quase não mudaram.
  `HSA.pdf()` (substituiu todo `pdfjsLib` solto), `HSA.ocr()` (dentro de `OCR.iniciar`), `HSA.manual()`,
  `HSA.malha()` (chamado 3 s depois do `load`; `malha()` devolve vazio e redesenha quando chega).
  Carrega por `<script src>`, que funciona até em `file://` (os testes rodam assim).
- **`sw.js`**: pasta `a/` vai para o cache `hs-partes-vN`, que **não** é apagado na troca de versão
  (pega do aparelho, sem rede). `HSA.aquecer()` baixa tudo 20 s depois de abrir, para funcionar sem internet.
- **Arquivo do WhatsApp (`gerarPacote`)**: `HSA.embutir(doc)` põe o leitor de PDF e a malha dentro do arquivo.
- **`testes/partes.js`** (novo, roda junto): PDF real, OCR real, manual com fotos, malha, cache do SW e
  abertura **sem internet**.
- `sql/` antigos foram para `sql/historico/` (só registro).
- **Endereço oficial: GitHub Pages.** A Vercel é cópia sobrando — cada endereço guarda dados separados no aparelho.

## v10.6.01 (17/11/2026) — cortes pedidos pelo Tiago (código apagado, conceito guardado aqui)
Regra dele: "apagar completamente mas deixar na memória o conceito quando formos remontar um dia".
**Os dados de todos eles continuam na nuvem e no aparelho** (os campos seguem em `NUV_CAMPOS`), só não
são mais usados nem alterados. O código antigo está no histórico do git (commit da v10.6.00 para trás).

| módulo | o que fazia | onde mora o dado |
|---|---|---|
| **Cérebro do BIT** (`cer*`, v8.6.0) | aprendia sozinho com cada bipe: formato de QR (`C.qr` por assinatura `cerSig`: números→N{tam}, letras→a), posição do número em cada modelo de etiqueta (`C.mod[chave].pos` com texto antes + altura relativa), trocas de letra por dígito (`C.troca`), apelido de cliente (`C.ali`), vínculos fora→nota (`C.vinc`), dúvidas que o admin respondia (`C.duv`) e instruções "sempre…" (`C.evaNotas`). Resetar fazia backup `bkp:cer:*`. | `S.cerebro` (`s:cerebro`) |
| **Ensinar o BIT** (`evaEnsino*`) | admin cadastrava regras e pares pergunta→resposta (com foto); o BIT respondia pelo fato mais parecido | `S.evaEnsino` (admin) |
| **Treino por foto** (`fot*`, `etqDados`) | arrastar fotos de etiqueta na aba do BIT: lia todos os campos, admin aprovava (ensinava o Cérebro) ou lançava a caixa como fora do romaneio | — |
| **Falar com o ADM** (`ch*`) | chamados (sugestão, bug, dúvida) com conversa, status Aberto/Em análise/Feito/Recusado, aviso de resposta e badge | tabela `hs_chamados` (intacta) e `S.chamados` |
| **Relatório Minas** (`rd*`) | XMLs do romaneio "ROMANEIO - LKR X AQA" → planilha/PDF só com destinos MG + cidades de SP da rota (`RD_SP`), ranking das cidades mais atendidas | `S.rdXml`, `S.rdHist` |
| **Avarias** (`av*`, `AV_ST`) | aba própria: registro pela Busca/bipe com foto, volumes avariados (grade), 3 status (aguardando/tratativa/resolvido), solução (ressalva, devolvida, reposta, descartada, reentrega) | dentro de `S.divergencias` com `cat:'av'` — `dvSo()` esconde |
| **Registro** (`rg*`) | foto de Recebimento (chegada) / Expedição (saída) de carreta + formulário (motorista, CPF, placas, romaneios, paletes, lacre) → WhatsApp | `S.registros` |
| **Rotas** (`rota*`, `rot*`) | folha de rota do dia em PDF (placa/motorista/cidades por veículo, "CARRO 10" = motorista), publicada por admin ou Roteirizador (papel por usuário com gravação confirmada em `s:rotMarcas`), histórico por dia | `S.rotas`, `S.roteirizadores`, `S.rotMarcas` |

**Ficou (não é aprendizado):** `etqPorCliente` — regra fixa: etiqueta cujo número não achou nada vira a nota do
romaneio de hoje se cliente+cidade baterem com UMA só. `evaEtqSug`/`ores*` (sugestão e "Resolver" de bipe fora) ficam,
sem gravar vínculo. `cpfFmt` (Cadastros) e a leitura de XML (`rdTexto`, `rdLerXml`, `rdN`…) ficaram porque a Operação usa.
**Teste novo:** `testes/abas.js` passa por todas as abas como admin e conferente e acusa qualquer erro de código.
**Bugs antigos achados pelo verificador (ESLint no-undef) e corrigidos:** `hora` não existia (cartão "✅ Resolvidos"
quebrava; agora é função global), `OCR` em vez de `HS_OCR` na chave da DANFE por texto (nunca funcionava em aparelho
sem leitor de código de barras — iPhone e computador), `nvAud` (não existe; auditoria é no banco), `geoDesenhar`→`desenharGeo`.
**Verificador:** ESLint 8 com `no-undef` sobre os scripts do index (ver v10.6.01 nesta conversa) — rodar depois de cortar código.

## v10.6.02 (17/11/2026) — Painel de Gestão refeito, (?), Via Minas, Mural e Salvar
- **Painel de Gestão** (bloco "Painel de Gestão refeito", fim do script principal): `gestorRender` virou UMA função;
  as 3 camadas antigas (mensal, cartão do dia, "ao vivo") e `gestorDados`/`gsSeletor` foram apagadas. A declaração
  `function gestorRender(){}` original ficou vazia de propósito (script em 'use strict': sem ela a atribuição quebra).
  `GS.per` (hoje/7/15/30, guardado em `healthSearch.gsPer`) vale para todos os quadros; `gsPerDias()`.
  `gsNotasUnicas()`: **conta nota, não bipe** (primeiro bipe da nota; `dup` e `fora` não contam). A foto do dia ganhou
  `ph` (por hora) e `pp` (por pessoa) — dia cujos bipes crus já foram apagados do aparelho usa isso.
  `reEhDivergencia(l)`: reentrega com motivo de divergência/avaria não entra no painel, no semanal nem no mensal.
  Saíram "Avarias por tipo" e a linha "Avarias" das ocorrências. Mensal sem "cidades mais atendidas" (era do Relatório Minas).
- **(?) de todas as telas**: o estilo inline tinha `font:700 14px/1 inherit` (inválido → o navegador jogava fora e o ?
  herdava a letra do título). Agora é a classe `.ajuda-q`. Mesmo erro corrigido nos chips de Cadastros (`font:600 12px inherit`).
- **Via Minas**: título, números e "Transferências" ocupam a largura toda; "Falta Chegar" começa na linha da lista (`grid-row:5`).
- **Mural**: só o cabeçalho; os quadros ficam escondidos por CSS (`.mural-in>:not(.mu-hero)`) e entra `murBussola()`
  (SVG: aro parado, agulha balançando — `@keyframes muAgulha`, respeita "reduzir movimento").
- **Salvar**: mesma função; teal + borda aqua, ícone de nuvem por `mask` no `::before` (texto "Salvar"/"Salvando…" sem emoji).
- **Testes**: `testes/abertura.js` acusa ~460–650 ms neste servidor **também na v10.5.14** — é o ambiente, não regressão.

## v10.6.03 (17/11/2026) — divergência NUNCA é reentrega + limpeza dos motivos
Pedido do Tiago, com o "pode" dele: apagar **só os motivos e as reentregas que eram divergência** (as outras ficam).
- **Janela única do administrador** (`reZerarJanela` → `reZerarAgora`): baixa a planilha `Backup reentregas e motivos
  AAAA-MM-DD.csv` (todas as reentregas, coluna "vai sair" e a lista de motivos) e **só então** apaga. "Agora não" adia
  para a próxima entrada. Depois abre `reMotivosJanela` (admin/líder/supervisor): não fecha sem pelo menos 1 motivo.
- **Travas para o apagado não voltar** (a junção de `re:` é UNIÃO e o `atuDevolver` devolve o que "sumiu"):
  `S.reTirados` (chave `nf|obs` → quando; sincronizado), filtro no `nuvAplicar('re:*')`, no `atuDevolver` e varredura
  `reVarrerTirados()` a cada entrada. Motivos agora em **`S.motivos2 {em,l}`** (vale o mais novo); `S.cadMotivos` virou
  espelho (`cadInit` copia de `motivos2`; `cadMudou` grava em `motivos2`). Sem `motivos2` tudo funciona como antes.
- **Portas fechadas:** `dvParaReentregas` (dar baixa na divergência lançava reentrega "DIVERGÊNCIA DV-… RESOLVIDA") foi
  apagada; o aviso "Reentregas detectadas" e a reentrega rápida da Busca não preenchem mais o motivo com a divergência
  nem marcam `d.reent`; `nexParaReentrega` recusa motivo de divergência (devolve `null`); digitar divergência na tabela
  é recusado na fase de captura. Regra única: `reEhDivergencia(l)` = /DIVERGENCIA|ERA DIVERG|AVARIA AV\W?\d/ em obs/motivo ("AVARIA" sozinho continua motivo normal).

## v10.6.04 (17/11/2026) — segurança e o fluxo "caixa d'água" sem goteira
- **Cargo protegido no banco**: migração `2026-11-17-001-cargos-so-admin.sql` põe `s:cargos` (e `s:zapGrupo`,
  `s:evaEnsino`, `s:evaVisual`, que o app já tratava como só-admin) em `hs_chave_admin`. A regra de escrita do
  `hs_sync` (blindagem v7.0.0) já usa essa função; a migração confere e falha se a regra não existir.
  No app, `NUV_SO_ADMIN` faz o não-admin nem tentar subir `s:cargos` (senão a bolinha ficava vermelha).
- **Recarregar seguro** (`hsRecarregar`, bloco HSDB): os 12 `location.reload()` esperam o IndexedDB confirmar
  (`LS.assentar`, máx. 4 s) e avisam o `beforeunload` (`__hsRecarregando`). Antes, "internet voltou → recarrega"
  podia levar o último bipe/registro que ainda estava sendo gravado.
- **Prazo no banco** (`hsFetchComPrazo`, 60 s, no `createClient` via `global.fetch`): rede "pendurada" deixava
  `opEnviando` (fila de bipes) e `NUV.rodando` (sincronização) presos para sempre.
- **Divergência mexida em dois aparelhos**: `nuvJuntar('dv:*')` continua com o estado mais novo, mas junta o
  **histórico** dos dois lados e avisa quando houve mexida simultânea.
- **Foto de avaria no aparelho**: deixou de ser problema — a aba Avarias saiu (v10.6.01) e o armazenamento é
  IndexedDB desde a v10.3.0 (centenas de MB). Nada novo grava foto em `S`.
- **Caixa d'água (revisado)**: bipe → fila no aparelho (IndexedDB) → `opFila` no `online`, a cada rodada e no
  `visibilitychange`; banco não duplica (`local_id` único + `ignoreDuplicates`). Cadastro → `nuvSujo` → `nuvSinc`
  no `online`/30 s/`visibilitychange`/`pagehide`; o que mudou é achado por hash (`NUV.h`, guardado), então até com o
  app fechado sem internet sobe na próxima abertura. Depois de subir: `nuvPing` + canais ao vivo com religação
  (v10.2.6/v10.4.0) e `opPuxarDia` de 45 s atualizam a porcentagem em todos.

## v10.6.05 (17/11/2026) — Manual em dia e varredura
- **Manual**: bloco "Manual em dia com a v10.6" no fim do script (roda depois de todos que montam o `MAN`):
  tira as seções Rotas e Resetar o BIT, reescreve os passos que citavam Avarias/Registro/Rotas/Relatório Minas/
  chamados/Cérebro/mural antigo e cria a seção "Painel de Gestão" (`gestao-v106`). Fotos novas de Mural,
  Divergências, Via Minas e Painel de Gestão; a de chamados saiu. **`HSA` ganhou versão por arquivo** (`VERS`):
  só `manual.js` subiu para `?v=2` — os outros 5 MB continuam guardados nos aparelhos.
- **Varredura**: apagados `gsTrocarOrigem`, `AV_TIPOS`, `AV_SOL`, `dvavNum`, `cadMotCPF`, `corujar`, `relEhSoftlog`
  (sem uso). ESLint (`no-undef`) limpo, salvo `conferirRomaneio` (protegido por `typeof`, de propósito).
- **Ainda não feito (item 2 do Tiago):** juntar os ~190 remendos (`{ const _x=f; f=function(){…} }`) módulo a módulo.
  Só o Painel de Gestão foi consolidado nesta rodada.

## v10.6.06 (17/11/2026) — BIT fora de vez, celular arrumado
- **BIT removido inteiro** (aba, boneco do canto, balões, chat, cumprimento, observação do dia, recados no NexBip,
  ensino/cérebro já tinham saído). Ficaram, porque não dependiam dele: leitura de etiqueta em várias passadas
  (mensagem agora é "Leitura em andamento…"), "Resolver" do NexBip (`evaEtqSug`/`ores*`, nome antigo mantido) e o
  conversor de XML (`xc*`) — o resumo dos XMLs agora abre numa janela própria (`xmlResumo`).
  **Armadilha paga:** blocos do BIT tinham regras de outros assuntos dentro (Salvar escondido com a câmera aberta,
  `#op-xml/#op-diag` escondidos no NexBip, passos do manual da câmera). Foram recuperadas num bloco próprio. Ao apagar
  bloco grande, comparar as linhas apagadas que NÃO citam o módulo (script de diff usado nesta versão).
- **Aba Ajuda removida**; o (?) de cada tela leva ao Manual. Manual sem as seções do BIT.
- **Celular (≤860 px)**: topo `[☰][status] · logo no centro (abre o Mural) · [💾 %][🔔]`; título da aba saiu do topo;
  número do sino preso no sino (regra antiga `#mb-bar #nx-sino{position:static}` era mais forte — usar `#mb-bar` no seletor).
  Menu aberto: só as abas desde o topo; trava a tela de trás (`html.mb-trava`).
- **Zoom**: só na Geolocalização (meta viewport muda no `irPara` + `touch-action:pan-x pan-y` + `gesturestart` no iPhone).
- **Mural**: bússola saiu; "Entrar no programa" (`#mural-x`) ocupa a linha toda no celular.

## v10.6.07 (17/11/2026) — notificações, atalhos, ✕ da divergência, manual em folhas, reentregas no celular
- **Sino**: `nexAvisos` filtra os dispensados (`healthSearch.avisosIgn`, chave = ação + texto; volta se o texto mudar
  ou depois de 24 h). `nexAbrirNotif` ganhou o ✕ em cada aviso. **Notificação do aparelho**: janela própria pede
  a permissão UMA vez (`healthSearch.notifPedido`; "Agora não" volta em 3 dias); aviso novo no sino vira
  notificação (`notifVarrer` a cada 30 s, `reg.showNotification`); `sw.js` abre o app no toque. Com o app FECHADO
  precisa Web Push (VAPID + função no Supabase) — ainda não feito. iPhone só com o app instalado (iOS 16.4+).
- **Atalhos configuráveis** (Ajustes → ⌨ Teclas de atalho, `ATALHO_ACOES`/`ATALHO_PADRAO`, por aparelho em
  `healthSearch.atalhos`). Os Ctrl+K e Ctrl+S fixos antigos saíram (agora vêm daqui). Teclas do navegador recusadas.
- **✕ Cancelar divergência** (`dvCancelar`): sem histórico; tira também o(s) bipe(s) da nota no dia e a marcação à mão
  (`gsAjuste`), e a nota volta para pendente. Banco: bipe só o admin apaga, ou o próprio nos 5 min (v8.3.0).
- **Manual em folhas** (só na tela) e foto nova do Mural (`manual.js` → `?v=3`).
- **Reentregas no celular**: cartão em duas colunas, rótulo pequeno em cima, ✕ no canto, "Reentrega nº".

## v10.6.08 (17/11/2026) — restos e decisão sobre os remendos
- Saíram restos do BIT/Avarias que apontavam para telas que não existem (`#eva-bt`, `#t-eva`, ramo `t-avarias`).
- **Remendos (item 2 do Tiago):** ficam ~218 em 98 funções. **Decisão:** não juntar as cadeias vivas às cegas —
  várias têm efeito de negócio escondido (ex.: o remendo do `muralAbrir` em 6166 chama `dvVarrer`, que marca
  divergência como "apareceu"). Plano: um módulo por rodada, com teste próprio antes/depois; NexBip (`opRender`,
  `opMostrar`, `opLerEtiqueta`) só com teste em aparelho real.

## v10.6.09 (17/11/2026) — remendos: o que foi feito e a medição que decide o resto
- **`nexAvisos`**: os 9 remendos viraram UMA função, na mesma ordem. Conferido com "foto" antes/depois
  (4 cenários, 33 avisos, saída idêntica). Linhas que usam `const` definidas depois (`bkAtrasado`, `foraLimite`)
  ficaram em `try` — antes do fim do carregamento a função não pode quebrar por TDZ.
- Saíram 3 remendos que não faziam nada (`irPara` repassando sem mudar, `rotas→buscar`).
- **Medição (300 notas, 250 bipes, PC):** `irPara` 0,3–6 ms, `opRender` 3,7 ms, `nexAvisos` 0,3 ms, `nexVarrer` 1,6 ms.
  Os remendos NÃO pesam na fluidez. Juntar o resto (`irPara` tem 24, quase todos presos a variáveis locais do seu
  bloco) só melhora organização e traz risco. **Decisão:** juntar só quando for mexer naquele módulo por outro
  motivo, sempre com "foto" antes/depois (modelo: `gold-avisos.js` desta conversa).

## v10.6.10 (18/11/2026) — correções dos prints do Tiago (uso real no iPhone)
- Janela automática de limpeza das reentregas / motivos novos **saiu** (voltava a cada login). Ele cadastra os
  motivos à mão em Reentregas. As travas (`S.reTirados`, `S.motivos2`) continuam.
- **Checklist**: motorista do Cadastro Agregado NÃO entra mais sozinho (`ckSincronizar` não cria linha). No celular,
  cada motorista é um cartão (rótulo vem do cabeçalho via `data-l`, porque a coluna de arrastar só existe para o admin);
  a cor do vencimento pinta o cartão inteiro.
- **Conferência total → Por romaneio** no celular: linha quebra, barra cabe na tela.
- **Buscar → Pesquisas recentes** no celular: termo em cima, resumo embaixo, ✕ à direita (hora escondida).
- **Notificações**: lista limpa com divisórias, ✕ redondo pequeno e centralizado.

## v10.6.11 (18/11/2026) — cartão da divergência
- Remendo final do `duCard` (bloco "Cartão da divergência"): lê os `.du-l` que o cartão já monta e reorganiza —
  cliente grande + cidade, blocos NF / Pedido / Quanto falta (vermelho; sobra em laranja) / Volumes, resto no rodapé.
  Só aparência; campo novo cai sozinho no rodapé. **Classes `dvc-*` próprias** — `.du-topo` já existia e quebrou o layout.

## v10.6.12 (18/11/2026) — Checklist legível no modo escuro
- `.ck-amarelo/.ck-laranja/.ck-vermelho td` usam cor clara de fundo (boa no modo claro); no escuro a letra branca
  sumia. Bloco "Checklist no modo escuro": no tema escuro o fundo vira um tom escuro da mesma cor, faixa forte na
  esquerda e a Situação escrita na cor do alerta. Modo claro intocado; no celular continua o cartão (v10.6.10).

## v10.6.13 (18/11/2026)
- Legenda do Checklist virou um quadro (`.ck-leg`): validade, cores com quadradinho e regras do rastreador em lista.

## v10.6.14 (18/11/2026) — GRAVE: nota em divergência ficava em "Faltando"
- Com a conferência caixa a caixa (`opPorVol`), marcar à mão "faltaram 2 de 15" deixava a nota "13 de 15" nas
  pendentes e segurava a %. Remendo final em `opPendentes`: nota com divergência aberta (ou `conferida`) sai das
  pendentes — mesma regra do `gsContar` (Painel). Índice de NF/pedido montado uma vez por chamada (bipagem igual: ~98 ms).
- Teste novo no `regressao.js` cobre os dois modos (nota e caixa a caixa).

## v10.6.15 (18/11/2026) — ✕ do bipe tira a nota inteira
- `oresGrupo`: para bipe conferido/duplicado, o grupo é TODAS as caixas da mesma NF (ou do pedido, se não tem NF) no dia.
  `oresApagar` confirma dizendo quantas caixas saem. Fora do romaneio continua agrupando pelo pedido, como antes.
  Banco: apagar bipe na nuvem continua só admin (ou o próprio nos 5 min).

## v10.6.16 (18/11/2026)
- `oresGrupo`: ✕ num bipe **duplicado** agrupa só os duplicados da nota (a conferida NUNCA sai junto); ✕ num conferido continua tirando a nota inteira. Teste no `regressao.js`.

## v10.6.17 (18/11/2026) — etiqueta MAFRA amarela (SITE M30/M39): achar pelo cliente
- **Fato apurado no backup do robô (17/11):** o "Pedido" grande da etiqueta MAFRA e o número do QR (ex.: 045865)
  NÃO são a NF nem o pedido do romaneio (Elaine/Poços de Caldas = NF 46568, sem pedido). Só o cliente casa.
  No dia 17 ela entrou pelo Cérebro (apelido de cliente) — que saiu na v10.6.01.
- Remendo final do `opLerEtiqueta` (bloco "Etiqueta sem número que bata"): só quando NENHUM número lido bate.
  `etqCandidatos(p)` compara palavras do cliente (sem LTDA/DE/DA…) + cidade nas notas do dia: 1 pendente → baixa;
  várias → janela `etqEscolher` (toque escolhe; "✕ Nenhuma" → `etqLancarFora` com cliente, cidade e pedido do QR);
  nenhuma → com NF legível segue o fora automático de antes; sem número e nome com ≥2 palavras → janela só com o ✕.
  `opCamTratar` passa os números do QR em `p.qr`. Com a janela aberta as leituras são ignoradas (`ETQC.aberto`).
- **Leitor de texto em foto inteira lê mal essas etiquetas** (testado com as 4 fotos do Tiago); na câmera ele recorta a
  etiqueta amarela e lê melhor, mas depende de chegar perto. Não deu para validar no aparelho real.

### v10.6.18 · Relatório de Divergências (Excel + PDF para a diretoria)
- O botão "Exportar Excel (CSV)" da aba Divergências virou **⬇ Relatório** (`dvrJanela`): escolhe período
  (tudo, 7 dias, 30 dias, mês, datas) e situação (todas, pendentes, abertas, apareceram, resolvidas).
- **Excel** (`dvrXLSX`, .xlsx de verdade): aba *Resumo* (números, % resolvidas, média de dias até resolver,
  pendentes há +7 dias, por tipo/remetente/cliente) e aba *Divergências* (cabeçalho fixo, filtro, situação
  colorida, dias em aberto, rodapé com página). Usa `RomExcel._i.zip/xesc/colL` (exportados do módulo do romaneio).
- **PDF** (`dvrHTML`/`dvrPDF`): janela de impressão A4 deitada com logo, cartões, barras e a tabela.
- Só lê: usa `dvSo()` (sem avarias antigas) e a cidade é buscada numa cópia — gerar relatório não grava nada.
- O clique é pego em captura no `document` antes do `onclick` antigo (que continua no código, sem uso).

### v10.6.19 · Etiqueta por cliente: origem no canto
- Em `etqEscolher`, cada opção mostra a origem do romaneio (`x.base` ou `r.base`) numa pílula no canto
  (`.etq-ori`) e uma faixa à esquerda, com a cor de `opCorBase` — a mesma da Conferência total.

### v10.6.20 · Grade "Quais caixas faltaram?" em laranja
- `.vol-cx.on[data-dcx]` (janela de divergência) e `[data-mcx]` (marcar à mão) usam `var(--ag)`.
  A grade da câmera (`data-cx`, marca as que CHEGARAM) continua verde.

### v10.6.21 · Caixas que faltaram escritas à mão
- Nota segregada (1/3, 2/3, 3/3, 1/2, 2/2) ou com caixa fracionada (1/1): botão **✍ Escrever as caixas à mão**
  na janela de divergência (aba Divergências e Busca), na marcação à mão (Conferência total) e no ✗ da câmera.
- `volEscrever(tot,ini)` abre a janela "caixa / total": Enter (ou ＋) anota, limpa e volta para o primeiro campo;
  "/" ou Enter no primeiro pula para o segundo; recusa 5/2 e mais caixas que a nota tem. No iPhone o teclado
  numérico não tem Enter: usa o ＋.
- Gravado em `d.faltM` (texto, ex. ["3/10","1/1"]); `d.falt` (grade) fica null. `dvCaixas(d)` mostra qualquer um dos
  dois (cartão, PDF do Painel, WhatsApp, relatório). `opConfFalta` aceita lista de texto. `dvRegistrar` (Busca)
  passou a guardar também as caixas da grade e o total da nota (antes perdia).
- Aparelho com versão antiga não conhece `faltM`, mas a quantidade e a observação ("faltaram as caixas …") vão iguais.

### v10.6.22 · Etiquetas fracionadas no NexBip
- QR do volume MAFRA: `12420164002109@0009@0013@739273` = código fixo · caixa · total DA SÉRIE · pedido.
  A primeira parte é igual em todas as etiquetas (não identifica a caixa). Pedido segregado tem várias séries
  (1/13…13/13 + 1/2, 2/2) e caixa fracionada pode repetir a etiqueta inteira (duas 1/1 iguais no mesmo pedido).
- Caixa = número + total da série: `opJaBipado(ped,nf,vol,tot,etq)` e `opLidosBips` (série principal = maior total
  conta pelo número como antes; as outras contam à parte). `opEtqB(b)` = bipe de etiqueta (não ":contado").
- Etiqueta IGUAL só pergunta (`opMesmaEtiqueta`) quando cabe outra série igual na nota ((cópias+1)×total ≤ volumes
  do romaneio) e ainda falta caixa. "Outra caixa" grava o bipe com tipo `…:outra` (conta sozinho; `opConferirOutro`
  não marca como duplicado). Câmera parada na mesma etiqueta continua sendo a mesma caixa.
- Sem coluna nova no banco: tudo vai em `vol`, `tot` e `tipo`, que já existem.
- Pallet de 8 dígitos (`100xxxxx`) reconhecido (`opEhPallet`): sozinho não vira bipe e é guardado no campo pallet.
- `opConfCompletar` não passa da conta quando há séries.

### v10.6.23 · Verificação em 2 etapas do admin DESLIGADA (fase de testes)
- Pedido do Tiago (18/11/2026): só ele e o Christian usam o app. `HS_2ETAPAS=false` (antes de `nvMfa`) pula a tela
  do código e libera as chaves de admin sem aal2. No banco, `sql/migracoes/2026-11-18-001-admin-sem-2etapas.sql`
  tirou o aal2 de `hs_eh_admin()`. O autenticador cadastrado no Supabase NÃO foi apagado.
- **Religar antes de abrir para mais gente:** `HS_2ETAPAS=true` + migração nova devolvendo
  `and coalesce(auth.jwt()->>'aal','') = 'aal2'` (texto em sql/historico/supabase-v7.1.0-auditoria-2etapas.sql).

### v10.6.24 · Prints de 18/11 (celular)
- Toast (`#toast`): arrastar para cima (ou tocar) fecha na hora — pointer events + `translate` (o CSS do celular
  usa `transform:none!important`, por isso não dá para animar por transform). Continua sumindo sozinho em 3,8 s.
- Checklist: `input[type=date]` com `appearance:none` + `min-width:0` (o iPhone dava largura mínima própria e saía do cartão).
- Cadastros: cada motorista (`.cad-m`) em cartão; formulário `.cad-add` com borda tracejada e "➕ Cadastrar novo".
- Usuários: `#nv-users .tb-cartao td` com rótulo em cima e `overflow-wrap:anywhere` (e-mail longo).
- Reentregas (celular): cartão com áreas (cliente grande, 📍cidade, caixinhas NF/Pedido/Qtd/Valor, motivo laranja);
  perecível = faixa laranja (`:has(option:checked:last-child)`). No computador: NF e valor em negrito.

### v10.6.25 · Varredura geral (lint + código morto + CSS morto + celular)
- **Bug:** Divergência → "Ou preencher à mão": a busca no **Banco de romaneios** gravava numa `const` (TypeError engolido
  pelo try) — nota que não estava nos romaneios carregados nunca preenchia. Virou `let`.
- `AJUDA_MAP` tinha `operacao` duas vezes (valia a 2ª — comportamento mantido); `linhas=linhas` tirado.
- Código morto removido: `cadBaseNome`, `geoJuntar3` (junção 3 vias aposentada na 9.19.13), `linhasDoAg`,
  `opNotaTemDv`, `rpNoop`, `somaVol`, flag `HS_ROTEIRIZACAO`, janela de limpeza das reentregas e de motivos
  obrigatórios (`reZerar*`, `reMotivosJanela/Obrigado/Csv` — o pop-up saiu na 10.6.10; as TRAVAS `reTirados`/`motivos2`
  continuam), capítulos do manual do BIT/Rotas que eram montados e tirados na hora, CSS do Rotas (`rt-*`, ~70 linhas,
  inclusive um `.rodape` global que deixava o rodapé da tela de boas-vindas com letra de 9px), `#eva-*`, `#ch-aviso`.
- Conferidos e OK: nenhum `localStorage.` direto (tudo pela camada LS); apagar o aparelho só com bloqueio confirmado
  pelo servidor; relógios periódicos custam <0,1 ms; service worker ok. Retiradas continua desligada de propósito.
- `testes/abas.js` agora passa também no tamanho de celular (390px).
- **Lição:** ao apagar um bloco por intervalo de linhas, conferir `git diff` linha a linha — o primeiro corte levou junto
  o bloco de conflito de divergências e a recusa de motivo na tabela; o teste de regressão pegou e foi restaurado.
- `testes/idb.js` cenário 5 usava a chave do estado do app (`healthSearch.v1`) e o salvamento automático às vezes gravava
  por cima no meio do teste (falha intermitente, não perda de dado). Agora usa `healthSearch.db.testeFalha`.

### v10.6.26 · Desbipar na Conferência total + chegada parcial da divergência
- Janela do romaneio (Conferência total, `opRomLista`): ✕ vermelho nas **Bipadas**, no lugar dos botões ✔/⚠ das Faltando.
  `opDesbipar(x)` pergunta (`simNao`: ✔ Sim verde / ✕ Não vermelho), apaga os bipes da nota (mesma regra do banco:
  admin qualquer; os outros só os próprios até 5 min — avisa o que ficou) e a marcação manual do dia (`gsAjuste`).
- Divergência da nota NUNCA é apagada no desbipar: continua na aba, mesma data. As chegadas de HOJE são desfeitas
  (`dvDesfazChegadas`: entradas do histórico com `chegou` ou "Chegaram N…") e a resolvida hoje reabre. Ganha
  `d.desbip={dia,em,por}`: enquanto a nota não for bipada de novo, `dvDesbipada()` faz o filtro de pendentes e o
  `gsDvDoDia` (Painel) ignorarem essa divergência — a nota volta a ser cobrada. Rebipou: volta ao normal sozinho.
- Chegada parcial: `dvChegou(d,n,onde)` — em "Reentregas detectadas" (campo "chegaram __ de N") e no "📦 Dar baixa agora"
  (`dvPerguntarChegou`, quando faltam 2+). Parcial = continua aberta com o resto + histórico + aviso a quem abriu.
- "Não é reentrega" desalinhado: o ✕ das notificações reaproveitava a classe `.nx-ign` (círculo de 34px) → agora
  `button.nx-ign`; a etiqueta `label.nx-ign` volta a ser quadradinho + texto na mesma linha.
- Estilos que saíram por engano no corte das Avarias (10.6.01) e ainda eram usados voltaram: `.dvav-leg` (legenda de
  cores), `.dvav-bar/.dvav-q` (quadrado Divergência da Busca), `.dvav-selo` (selo laranja), `.av-l`. Legenda sem "Avaria".

### v10.6.27 · O ✕ "não funcionava" na nota tirada da conta
- Caso real: NF 448310 (715 vol.) com a Simulação ligada. `opRomLista` punha em "Bipadas" tudo que não estava em
  Faltando — inclusive nota fora da conta (`opForaFiltro`: Simulação/Retiradas), que nunca foi bipada. O ✕ não tinha
  o que desfazer e mesmo assim dizia "cancelada". Agora: grupo "🚫 Fora da conta" sem ✕; `opDesbipar` sem bipe,
  sem marcação e sem divergência avisa e não faz nada; e NUNCA apaga a marcação `m:'fora'` do Painel (gsAjuste).

### v10.6.28 · ✕ do desbipar em tempo real
- `opApagarLote(bips,depoisLocal)`: tira da tela/aparelho na hora (otimista), redesenha a janela e só então apaga no
  servidor numa chamada (`delete().in('id',…).select('id')`); o que o servidor não apagou (regra dos 5 min) volta e avisa.
  Antes `opDesbipar` usava `opApagar` um a um (35 idas ao servidor + 35 redesenhos numa nota de 35 caixas).

### v10.6.29 · Clientes fixos (e agendamentos) sumiam pela sincronização — CORRIGIDO
- Caso real 19/11: lista de Clientes fixos vazia. Backups: 5 clientes até 15/11 → trocados por 3 em 16/11 (SUPERMED foi
  recadastrado depois, então não foi exclusão) → 7 em 18/11 → vazio hoje.
- Brecha 1: cópia local vazia + nuvem sem mudança desde `NUV.desde` + `NUV.h` com o hash antigo = o aparelho nunca
  baixava de novo (a linha não vinha na consulta e o vazio não entra no `nuvLocal`).
- Brecha 2: quem cadastrava nesse estado subia só a lista local por cima da nuvem (sem conflito, porque a linha da nuvem
  não tinha mudado desde a última vez).
- `listasProteger()` (antes de cada `nuvSinc`, para `LISTAS_SEGURAS=['clientesReq','agendamentos']`): lista vazia aqui com
  versão conhecida → busca e aplica; lista que vai subir → junta com a nuvem antes (`listaJuntar`: um por id, vale o `em`
  mais novo, agendamentos `pac` só do local). Exclusão só pelo botão: `listaTirar(campo,ids)` grava em `S.listaTirados`
  (sincronizado) — sumiço sem botão NUNCA vira exclusão. O conflito (`nuvJuntar`) dessas listas usa a mesma junção.
- Recuperação dos clientes: migração `sql/migracoes/2026-11-19-001-restaurar-clientes-fixos.sql` (união com a nuvem).

### v10.6.30 · Aba Agendamentos = só clientes fixos (bipar nota)
- Pedido do Tiago: some da tela o agendamento por NF/pedido/cliente com data, "Cadastrados", "Agendadas fora da MESA" e
  "Memória de romaneios"; o título "Clientes fixos · …" vira o "Agendamentos" do topo (h1 movido para a barra da busca).
  Elementos marcados `.ag-velho` (display:none) — nada apagado: `S.agendamentos` e `nexS().regras` seguem guardados.
- A Memória de romaneios parou de agir sozinha (`window.HS_MEMORIA_ROM` liga de novo) em `nexVarrer` e `nexForaDaRegra`.

### v10.6.31 · Bússola da abertura: N/S/L/O visíveis
- Letras eram `#d9fffa` (quase branco) e S/L/O com 60% — sumiam quando o anel claro passava. Agora brancas com contorno
  escuro (`stroke #062227`, `paint-order="stroke"`), opacidade cheia, 23px.

### v10.6.32 · NexBip volta a ser simples (etiqueta fracionada ignorada)
- Pedido do Tiago: "bipar a etiqueta, me entregar o total do pedido e só". Saíram a pergunta "etiqueta igual"
  (`opMesmaEtiqueta`), a caixa por série (`opEtqB`, número+total) no duplicado, na contagem e na conferência entre aparelhos.
  Duplicada = mesmo número de caixa no pedido, como era antes da 10.6.22.
- O total do bipe agora é o do PEDIDO no romaneio (soma das linhas do pedido); o total da etiqueta só vale sem romaneio.
- Fica: "✍ Escrever as caixas à mão" na divergência (10.6.21) e o pallet de 8 dígitos (`opEhPallet`).
  Bipes `:outra` já gravados (18–19/11) continuam contando como caixa própria.

### v10.6.33 · Api-Key sumindo e reentrega tirada voltando — CORRIGIDOS
- **Api-Key:** `reInit` (tela de Reentregas) lia `healthSearch.reentregas` ANTES do banco do aparelho carregar (1 em ~20
  aberturas, reproduzido com 24 recargas). `RE.d` guardava o vazio e depois gravava por cima: as reentregas voltavam pela
  nuvem, a Api-Key (só local) não. Também `NUV.h/NUV.desde` eram lidos cedo (o aparelho "esquecia" o que já combinou
  com a nuvem e tratava tudo como conflito/união — ressuscitava coisas). Agora: `LS.confiavel()`; `RE.ler/gravar` e
  `nuvGuardar` não gravam o que foi lido cedo e, quando o banco fica pronto, relêem e juntam (`RE.reconciliar`,
  `nuvReconciliar`); `nuvSinc` espera `LS.pronto`.
- **Reentrega voltando:** os ✕ (Reentregas → Excluir, Correção → "Não é reentrega" e "Excluir linha") tiravam só do
  aparelho; a junção da sincronização e o "atualização devolve o que sumiu" traziam de volta. Agora gravam
  `S.reTirados[dia#nf|motivo]` (`reTirar`) — vale só para aquele dia; `reTirado(l,dia)`.

### v10.6.34 · Câmera do NexBip não trava mais (janela respondida / internet caindo)
- Causa: o laço da câmera fazia `await opCamTratar()` com a trava `ocupado`; se o tratamento não terminava (leitor de
  texto carregando sem internet, janela esperando), a câmera parava até ser reaberta. `OP.espera` também podia ficar
  presa quando o painel fechava por outro caminho.
- Agora (`opCamAbrir`): detecção com prazo de 1,5 s; tratamento solto (`OP.tratando`, libera a próxima leitura em 2,5 s);
  com janela `.fundo` aberta a câmera não lê por trás (visível = `getClientRects().length`, pois é position:fixed);
  vigia de 1 s: solta `OP.espera` sem painel, zera `OP.tratando` preso >8 s, dá play no vídeo pausado e reabre a
  câmera se o sistema desligar a trilha (`readyState==='ended'`). `opCamFechar` limpa tudo.
- Testado com câmera falsa do Chromium + leitor simulado (tratamento que nunca termina, espera presa, janela na frente).

### v10.6.35 · NexBip: 1 s entre bipes e leitor do iPhone mais preciso
- `OP_ESPERA` 1500 → 1000 ms (pedido do Tiago); a contagem "Próxima leitura em …" usa o valor.
- iPhone/Safari (sem BarcodeDetector) usava `BrowserMultiFormatReader.decodeFromCanvas`: 1 código por quadro, todos os
  formatos, quadro inteiro. Agora `MultiFormatReader` com TRY_HARDER e só QR/Code128/DataMatrix/ITF/EAN13/Code39, até 3
  códigos por quadro (pinta de branco o que já leu e procura de novo — a etiqueta tem 3 QR e o que importa é o de
  "Volumes"), quadros alternados entre imagem inteira (1024px) e centro ampliado (60% → 1280px). O antigo fica de reserva.
- Nas fotos reais: leitor antigo leu o QR de Volumes em 0 de 25 posições de mira; o novo em 5–6 de 25 (as que deixam o QR
  perto do centro), ~60–95 ms por quadro. Android/tablet continuam no leitor nativo (BarcodeDetector).

### v10.6.36 · Conferência total: fatia em divergência nas barras
- `opPorRom` devolve `dn` (notas conferidas que têm divergência — mesma regra do Painel: `gsDvDoDia` + `gsTemDv`).
- Barras do "Por romaneio" (origem e cada romaneio) e dos cartões de origem do topo: fatia `dn` em laranja listrado
  (`repeating-linear-gradient` — o DF já é laranja) + texto "N em divergência"/"N div.". O % continua o de conferidas.
- Anel do total (`.ct-anel`): `--d` = % em divergência; o conic-gradient pinta verde até p−d e laranja de p−d até p,
  e o subtítulo mostra "N em divergência (x%)". Passar o mouse/tocar no anel (`.ct-temdv:hover/:focus`) troca o 100%
  pelo % em divergência.

### v10.6.37 · "Em divergência" = só as divergências do dia (Conferência total e Painel)
- Antes (`gsDvDoDia`, regra da 10.2.0): qualquer divergência com a mesma NF/pedido, de qualquer data e situação — contava
  de novo a caixa que faltou e voltou na MESA, a já resolvida e as outras NFs do mesmo pedido (DF 6, MESA 10 no print).
- Agora `opDvDoDiaSo(dia)`: só `d.d===dia`, sem avarias antigas e sem as desbipadas. `gsDvDoDia` usa a mesma.
- `GS_REGRA` ficou em 10.2.2 de propósito: as fotos de dias passados não se refazem (histórico preservado).
- Cartões de origem: grade `auto-fit` (minmax 190px) — ocupam o espaço livre e o texto não quebra. Botões de filtro de
  romaneio (`opRomChips`) mostram "· N div." em laranja.

### v10.6.38 · Menu lateral cabe na tela sem rolar
- `railAjustar()`: mede `.rail` e adiciona `rc1`…`rc6` (espaçamento, letra, ícone, logo e rodapé menores) até
  `scrollHeight<=clientHeight`. Refaz em resize, load e quando o menu muda (MutationObserver em childList/hidden).
- Medido: 1000px de altura → nível 3; 860 → 5; 720 → 6 (cabe). Abaixo de ~650px sobra rolagem como reserva.
  Testei 2 colunas para telas baixas: ficou ruim (corta nomes) e saiu.
- Linha de botões de romaneio (`#op-romchips`) escondida a pedido do Tiago; o filtro continua pelo "Por romaneio".

### v10.6.39 · Motoristas (Cadastros) voltavam ao que eram — CORRIGIDO
- `S.cadMot` não tem id: a junção (`nuvMesclar`) usava o conteúdo como chave → editado + antigo (duplicado) e o aparelho
  que não mexeu aplicava a versão velha. Agora `cadMot` entra em `LISTAS_SEGURAS` com `listaChave` = nome
  (`'n:'+rpNz(nome)`); `cadCarimbar` (no `cadMudou`) põe `em` em quem mudou (compara com `CAD_FOTO`); vale o `em` mais
  novo; exclusão, "juntar com" e troca de nome gravam `S.listaTirados.cadMot` (recadastrar depois volta — `em` mais novo
  que a exclusão). `cadSemDuplicado` (no `cadInit` e ao receber da nuvem) junta duplicados: mais novo, senão mais completo.

### v10.6.40 · Valor da reentrega vem do XML
- `nexParaReentrega` usava só `row.valor` do romaneio (o PDF do Softlog quase nunca traz) → reentrega sem valor.
  Agora `reValorDe(o)`: valor da linha → `valNota` (XML do NexBip `S.opXml` e Relatório XML `S.rdXml`) → `opValor`.
- `reValoresCompletar()` (em `reTela` e depois do `renderTudo`): reentregas dos últimos 45 dias com valor VAZIO recebem o
  valor do XML assim que ele estiver no app. Valor digitado nunca muda.

### v10.6.41 · Marcar à mão NF curta (NF 87)
- `opMarcarMao` simulava o bipe com o número; `opInterpretar` ignora número com menos de 3 dígitos (lixo de câmera) e
  o formato "NF…" pedia 3–9 dígitos → "Não consegui marcar a NF 87". Agora a marcação vai como "NF"+nf (aceita 1–9
  dígitos); sem NF, vai pelo pedido.

### v10.6.42 · Divergência resolvida sai do laranja
- `opDvDoDiaSo` (Conferência total e Painel) ignora `st==='resolvida'`: só conta a divergência do dia ainda aberta.

### v10.6.43 · % em divergência nunca aparece "0%" quando existe
- `pctDv(v)`: ≥10 inteiro; 1–10 uma casa; <1 dois algarismos significativos (1 em 382 → 0,26%; 1 em 1 milhão → 0,0001%).
  Usado no anel (passar o mouse) e no subtítulo. A fatia do anel tem no mínimo 1% de largura para aparecer.

### v10.6.44 · NF curta não é "linha sem dados" na Correção
- `reLinhaInvalida` exigia 3–12 dígitos; NF de 1–2 dígitos (NF 87) agora vale quando a linha tem cliente e cidade.

### v10.6.45 · Excel do romaneio completa as notas com o XML
- `cardDoRomaneio` (RomExcel) só copiava a linha do romaneio; romaneio criado no app (MESA EXTRA) não tem remetente/peso/
  valor. Agora completa com `hsXmlDaNota(nf)` (XML do NexBip `S.opXml` + Relatório XML `S.rdXml`) — só o que está vazio.
- Colunas que estavam sempre em branco ganharam fonte: CNPJ/CPF, CEP, endereço, número, bairro, valor produtos, chave.
- `opXmlLer` passa a guardar `rem` (emitente), `peso` (pesoB) e `vprod` — XMLs já importados antes não têm remetente/peso.
- Número do XML vai como texto BR ("12,345") porque a planilha lê no formato brasileiro (ponto = milhar).

### v10.6.46 (25/11/2026) — a mais nova substitui a antiga, nada some
- **"98 bipes o banco recusou"**: `opSubirLote` tratava QUALQUER erro (internet, sessão vencida, servidor) como recusa
  definitiva e tirava o bipe da fila para sempre. Agora `opErroDeDado` (código 22xxx/23xxx ou texto de regra violada) é a
  única recusa; duplicado (23505) conta como subiu; o resto fica na fila e tenta de novo (`OP_ULT_ERRO` aparece na
  Conferência total). `opLinhaBanco` arruma dia (dd/mm/aaaa → ISO), vol/tot/valor fora da faixa. `opRuinsDevolver` põe os
  recusados antigos de volta na fila uma vez ao abrir (marca `healthSearch.op.ruinsDevolvido.v1046`) e pelo botão do aviso.
  `opRuinsGravar` não corta mais em 500.
- **Correções que voltavam (reentregas)**: a junção `re:` casava linha por NF+cliente+OBS+qtd e preferia a cópia da nuvem —
  motivo/motorista/base corrigidos voltavam ou a linha velha duplicava. Agora `reJuntarDia`: linha = mesma NF (`reIdLinha`),
  campo a campo vale o mais novo (`_ems` por campo, carimbado em `RE.gravar` comparando com a foto `RE_EMS`),
  `reSemCopiaVelha` tira linha que só repete o que a nova já tem (limpeza única com cópia em
  `healthSearch.re.antesSemCopia.v1046`).
- **Mapa ensinado na Correção**: livro `S.geoEnsino` (s:geoEnsino, só admin) anotado em `geoMudou` (`geoEnsCapturar`) e
  reaplicado quando o mapa é trocado pelo publicado (`geoEnsAplicar`).
- **Cidades (cidAlias/cidAtend)**: carimbo por chave (`__em` dentro de cidAlias, `_em` em cada cidade) em `Store.salvar`;
  junção pelo mais novo (`cmJuntarAlias`, `cmJuntarAtend`).
- **s: com `em`**: a nuvem "nova desde a última sincronização" não ganha mais de edição daqui MAIS NOVA.
- **Painel de Gestão com furo 13–23/11**: `s:gsSnap` da nuvem foi trocado por uma cópia com 2 dias (backup 24/11). Agora
  `gsSnapUniao` em `nuvAplicar` e `nuvJuntar` (dia nunca sai, vale a foto mais nova do dia), `gsCompletarDeFotos` puxa os dias
  de `hs_fotos` ao abrir, limite de 120 dias tirado. Migração `2026-11-25-001-restaurar-painel-gestao.sql` devolve os dias.

### v10.6.47 (25/11/2026) — aviso de reentrega repetindo
- `reAvisarPopup` reescrito: memória gravada `healthSearch.rePopVistos` (nota|dia, 30 dias) — a janela "Reentregas
  detectadas" só abre com suspeita que o aparelho nunca mostrou (antes a memória era só da sessão e o `RE_POP_VISTOS.clear()`
  de `nexReverificar` reabria tudo).
- `notifVarrer` reescrito: chave sem números (`avisoBase`), memória `healthSearch.notifUltimos`; o mesmo aviso só volta se o
  número subir e no máximo 1 vez a cada 30 min.
- `toast`: o mesmo texto dentro de 20 s não repete.

### v10.6.48 (25/11/2026) — clientes fixos sumiram de novo (aparelho com 1, nuvem com 12)
- Brecha 3 das listas seguras: lista MENOR (não vazia) com hash "em dia" não conferia a nuvem; e `nuvAplicar` trocava a
  lista inteira. Agora `nuvAplicar` soma (`listaJuntar`) para `LISTAS_SEGURAS` e `listasConferir` (a cada sincronização,
  no máximo 1×/min, e 5 s depois de abrir) busca a lista da nuvem, soma e, se a soma difere da nuvem, sobe.
- Migração `2026-11-25-002-restaurar-agendamentos.sql`: soma pelas versões do próprio banco (`hs_versoes`, desde 18/11),
  vale a versão mais nova de cada item, respeita `s:listaTirados`. Nenhum dado de cliente vai para o repositório (é público).

### v10.6.49 (25/11/2026) — excluir usuário sem perder o histórico
- Migração `2026-11-25-003-excluir-usuario.sql`: `hs_excluir_usuario(alvo)` (só admin, nunca a si mesmo) marca `perfis.excluido_em/_por`,
  guarda `usuario_antes/email_antes`, troca usuário/e-mail por `*.excluido.*` (libera para outra pessoa), bane no `auth.users`
  (`banned_until=infinity`) e derruba `auth.sessions`. Cópia do perfil em `hs_versoes` (`perfil:<id>`). Nada em bipes/sync/auditoria.
- Aba Usuários: botão Excluir com confirmação; excluídos escondidos (botão "Mostrar excluídos"); `NV.lista` = linhas visíveis
  (a coluna Cargo casa linha por índice). `nvTraduz`: "banned" → "Este acesso foi excluído".

### v10.6.50 (26/11/2026) — barra de ícones, tela do conferente, insistência offline, trava no banco
- **Trava no banco** (`2026-11-26-001-trava-nunca-diminui.sql`): gatilho `hs_sync_nunca_diminui` (BEFORE UPDATE) — clientesReq/
  agendamentos/cadMot: item que some volta, menos o excluído no botão (`s:listaTirados`, chave `hs_chave_item`); gsSnap, listaTirados,
  reTirados: só somam; nenhuma dessas chaves pode ser apagada (`hs_sync_nao_apaga` recusa DELETE). Vale para app velho também.
- **Offline**: `opFila` a cada 8 s enquanto houver fila; selo `#op-fila-selo` "N bipes guardados — sobem sozinhos" (toque = enviar).
- **Barra de ícones** (tela > 860 px, `html.rail-ic`): `ricMontar` (nome curto `RIC_CURTO` em `.lbl[data-curto]`, selos em laranja,
  zeros escondidos), o que não cabe vai para `#ric-mais`/`#ric-pop` (que também recebe `.resumo` e `#esp-st` enquanto aberto).
  `railAjustar` desligado nesse modo. Celular sem mudança.
- **Conferente** (`html[data-cf="1"]`, cargo conferente): `CARGO_TELAS.conferente=[cfinicio,operacao,conftotal,buscar,geo]`, geo
  liberado só para consulta; tela `#t-cfinicio` (opção B), topo `#cf-topo` com voltar e selo de conexão; `opMarcarMao/opDesbipar/
  opApagarLote` recusam; esconde ✔/⚠/✕, busca de marcar, Publicar/Editor/Alimentar do mapa, sino e Salvar.

### v10.6.51 (26/11/2026) — menu do celular em ícones, cargo "Usuário" saiu
- Celular (≤ 860 px): `.rail.mb-aberto .nav` vira grade de 4 colunas (ícone + nome curto `RIC_CURTO` + selo), grupos pelo
  `data-grupo` do `.ng2`; `railAjustar` não compacta no celular (rola).
- Cargos: `CARGOS` = conferente, lider, supervisor, admin (nessa ordem); `cargoDe` devolve conferente para "usuario"/sem cargo.

### v10.6.52 (26/11/2026) — NF "bipada" sem bipe e motorista NENHUM
- `opBipsDe` (wrapper): bipe com NF só vale para aquela NF; só com pedido continua pelo pedido (mesma regra de `opNotaBate`/✕).
  Caso real: CAJ 0237686, NF 448497 em "Bipadas" pelo bipe de outra NF do pedido 745830.
- `opDesbipar` (wrapper): divergência resolvida + `conferida` de outro dia (que o filtro de pendentes respeita) agora é cancelável:
  `conferida=false`, `desbip`, histórico. Não reabre a divergência.
- `RP_SEM_MOT` sem NENHUM/NENHUMA: fica "NENHUM", não vira pendência na Correção; continua fora do ranking de motoristas.

### v10.6.53 (26/11/2026) — "49 reentregas recolocadas" em loop + salvando sem fim
- `reRecuperarConfirmadas` (v6.4.5, roda a cada `nexVarrer`) recolocava reentregas confirmadas que foram tiradas de propósito;
  a trava `reTirados` tirava de novo → loop de gravação/aviso. Reescrita: pula dia apagado (`D.apagados`), NF com tombstone
  (`reTiradaNf`, qualquer obs) e só recoloca cada `nf|dia` UMA vez por aparelho (`healthSearch.reRecuperadas`).

### v10.6.54 (26/11/2026) — bolinha de status com cor
- `nuvStatus` (wrapper) marca `#nuv-st[data-st=ok|amar|erro|off]`; na barra de ícones a bolinha é pintada: verde salvo, amarela
  (pisca) salvando/falta subir, vermelha erro ou sem internet (`#nv-offline` também vermelho).

### v10.6.55 (26/11/2026) — salvando sem fim entre aparelho atualizado e desatualizado
- Reproduzido com 2 aparelhos simulados (nuvem falsa com o backup de 24/11 + trava do banco imitada): aparelho em 10.6.52
  recolocava reentregas tiradas; o atualizado tirava (reTirados) e subia de novo → vai-e-volta em `re:2026-11-24`.
- `NUV.reEquiv`: no `nuvAplicar` de `re:` que só difere pelas tiradas, guarda a versão crua; `nuvLocal` devolve a crua enquanto a
  local filtrada não mudar → não sobe. Simulação: 0 gravações repetidas (antes 10 em 10 rodadas).

### v10.6.56 (26/11/2026) — aparelho desatualizado não grava na nuvem
- App: `hsFetchComPrazo` (wrapper) põe " hs/<HS_VERSAO>" no `x-client-info` de toda chamada `/rest/v1/` (conferido com o
  supabase-js 2.45.4 de verdade). `nvTraduz` traduz APP_DESATUALIZADO.
- Banco (`2026-11-26-002-so-versao-atual-grava.sql`): gatilho `hs_sync_so_versao_atual` (BEFORE INSERT/UPDATE em hs_sync) recusa
  gravação do app sem versão ou abaixo de `hs_versao_minima()` (10.6.56). Robô/SQL sem cabeçalho passa. Bipes não entram na trava.
  Para subir a mínima no futuro: nova migração com `hs_versao_minima()` trocada.

### v10.6.57 (26/11/2026) — Baixar tudo do conferente; tela de cartões só no celular
- `cfBaixarTudo`: sobe a fila de bipes e `nuvSinc`; se sobrar bipe ou der erro, NÃO baixa; senão traz hs_sync inteiro (como
  `nuvPuxarTudo`, sem a confirmação) e `opPuxarDia(true)`. Quadrado largo `.cf-largo` na `#t-cfinicio`.
- Conferente: `data-cfperm` (travas de só consulta, sempre) separado de `data-cf` (layout de cartões, só ≤ 860 px, `cfCel`).
  No PC: tela inicial `conftotal`, barra de ícones com as 4 telas dele; Baixar tudo fica no menu do ☁.

### v10.6.58 (26/11/2026) — atualização forçada ao abrir
- `hsForcarAtualizacao`: 2,5 s depois de abrir e ao voltar para o app (escondido > 20 s) consulta `version.json`; se maior, tela
  "Atualizando…", `opFila` + `nuvSinc` (até 6 s cada), limpa caches e `location.replace(?v=)`. Câmera ligada = espera.
  Trava contra laço: `healthSearch.forcouVersao` (mesma versão só 1×/10 min). `testes/atualizacao.js` cobre (atualiza 1× e não fica em laço).

### v10.6.59 (26/11/2026) — ATUALIZAÇÃO DEVOLVIA DADO VELHO (reentregas "sem motivo" voltando a cada versão)
- `atuDevolver` (v7.9.17) desligado: recolocava, depois da sincronização da versão nova, toda linha NF+motivo da foto tirada ANTES —
  a linha velha (motivo vazio) voltava por cima da corrigida e subia para todos. A foto continua guardada (`healthSearch.preAtualizacao`).
- Abertura: sem `copiaEm`/`nuvHash` o app trocava S e reentregas pela cópia antiga `hs_estado`; agora abre o local e deixa o hs_sync
  (+ `integConferir`) trazer o atual. Limpeza única `reSemCopiaVelha` (v1059, cópia em `healthSearch.re.antesSemCopia.v1059`).
- `pctConf`: conferência com decimais (2/416 = 0,48%), nunca 100 com falta. Círculo: toque alterna (celular), estado `CT_VERDV`.

### v10.6.60 (26/11/2026) — BLINDAGEM (varredura completa)
- **Causa do "tudo sumiu"**: `NUV.sessao` recebe toda chave local após cada sincronização; romaneio que saía do aparelho (virada do
  dia, troca de PDF, carga incompleta) virava `apagado:true` na nuvem = sumia de todos (backup 25/11: 101 de 107 rom: apagados).
  Agora só sobe exclusão de `dv|rom|xml|rel` que estiver em `NUV.apagar` (botão Remover / Remover todos / apagar divergência).
- `romConferirHoje`: romaneio de hoje que está na nuvem e falta no aparelho volta (1ª sincronização + 2 min).
- Nada grava antes de `__storeInitFeito` (`Store.salvar` anota e grava depois; `nuvSinc` espera); `reLimparVelhas` só com
  romaneios carregados e após a 1ª sincronização.
- Banco: `hs_re_nunca_some` (linha de reentrega só sai se estiver em s:reTirados; dia não pode ser apagado); `hs_rom_banco_guardar`
  (cópia em hs_versoes antes de apagar do Banco de romaneios). "Era divergência" e "apagar o dia" agora gravam `reTirar`.
- Migração `2026-11-26-004`: devolve os rom: apagados hoje a partir de hs_versoes.

### v10.6.61 (26/11/2026) — aparelho se reconstrói pela nuvem
- Caso real: divergências sumiram de um aparelho, mas a nuvem tinha as 86 (nenhuma apagada). `nuvReconstruir`: depois da 1ª
  sincronização e a cada 5 min, lista na nuvem `dv:`/`re:`/`s:` não apagados; o que falta aqui é baixado (sem depender de `NUV.h`).
  Pula divergência em `NUV.apagar` e dia de reentrega todo tirado (reTirados). Simulação: aparelho zerado volta inteiro, 2ª passada = 0.

### v10.6.62 (26/11/2026) — fim do "salvando" em loop entre aparelhos atualizados
- Provado no banco (hs_auditoria 07:28–08:07): aparelhos Tiago × Noli regravando s:nex 348×, s:cadMot 312×, nxh:/nxp: 150–310×,
  s:gsSnap 198× — cabo de guerra por ORDEM (cada aparelho monta objeto/lista numa ordem; o Postgres reordena campos de jsonb).
- `nuvHash` = hash de `hsCanon(v)` (campos em ordem); marcas antigas traduzidas na 1ª rodada só onde o aparelho estava igual.
  `nuvLocal` canônico para nxh/nxp (lista por dia|rom|nf|num), listas seguras (pela `listaChave`), s:nex, s:gsSnap, tirados.
- `gsFotoGravar` só grava se os números mudaram; `reLimparVelhas` desligada (apagava detectadas que o outro aparelho devolvia).

### v10.6.63 (27/11/2026) — agendado na MESA fica na conta
- Simulação "Agendamentos": `simEhMesa(rom)` (base/número/arquivo com MESA) — nota de cliente agendado no romaneio MESA não sai da
  conta nem entra em "Tirados por Agendamentos" (MESA = agendados que saem naquele dia).

### v10.6.64 (27/11/2026) — Checklist voltou às datas de fábrica
- `ckS/ckTudo` recriavam `CK_SEED` (datas de outubro) quando `S.checklist` ainda não tinha carregado; a lista velha subia por cima.
  Agora nunca recria. Banco (`2026-11-27-001`): `hs_ck_nunca_volta` — realização do motorista nunca volta para trás, motorista só
  some se estiver em s:ckApagados, lista não pode ser apagada; recuperação pela data mais recente de cada motorista em hs_versoes.
- Ícone da Conferência na barra usa `pctConf` (igual ao círculo).

### v10.6.65 (27/11/2026) — cargo NexConf; Supervisor vira Líder; tela simples no tablet
- `CARGOS` = conferente, nexconf, lider, admin. `cfAtivo` (tela de cartões) = conferente ou nexconf; `cfTravado` (só consulta:
  `data-cfperm`, opMarcarMao/opDesbipar/opApagarLote recusam) = só conferente. NexConf dá baixa manual onde sempre foi.
- `cargoDe`: S.cargos "supervisor" → lider. `CF_CEL` = largura ≤ 860 ou toque até 1400 (tablet deitado).
- `mbChecarPC` só avisa "versão para computador" quando a página é mais larga que a própria tela (antes pegava tablet deitado).

### v10.6.66 (27/11/2026) — nota "bipada" que conta em outro romaneio
- `opRomLista`: nota fora de Faltando, sem bipe (`opBipsDe`), sem marcação (`gsAj`) e sem divergência, que está em OUTRO romaneio
  de hoje (`opNotaK`), vai para o grupo "📎 Conta em outro romaneio" (com o romaneio) — antes ficava em Bipadas e o ✕ não tirava.
  Caso real: GH FARMA NF 755017 no CAJ 0238056.

### v10.6.67 (27/11/2026) — Via Minas: 07:30 virava 07:03
- O campo de hora dispara `change` no meio da digitação (07 + 3 = 07:03 já é válido); o app gravava e redesenhava, perdendo o
  último dígito. `vmPrevGravar` agora só no `focusout`/Enter; `renderViaMinas` espera enquanto o campo está em foco.

### v10.6.68 (27/11/2026) — Feriados ocupam a tela
- Computador: `#fer-dias` em linha (flex), cada dia com `flex-grow` = ceil(feriados/7) (`ferLargura`) e a lista em sub-colunas
  (`columns:165px`). Celular sem mudança.

### v10.6.69 (27/11/2026) — Painel = Conferência total; valor da nota em toda busca
- `gsContar`: nota com divergência aberta de qualquer dia (ou resolvida+conferida, não desbipada) conta como conferida — mesma
  regra do filtro de `opPendentes`; não entra no "em divergência" (só hoje). Antes: Painel 99% × Conferência 100%.
- `valNota` cai para o valor do romaneio quando não há XML; `valCurto`. Valor no resultado único do Buscar, coluna no lote,
  busca da Conferência total, janela do romaneio (`lin`) e busca do Resolver.

### v10.6.70 a 10.6.72 (30/11/2026) — feitas em outra conversa (registradas aqui em 01/12)
- 10.6.70: janela do romaneio ordena por A-Z, UF, Valor e Volume (`opRomOrdem`, botões `data-rl-ord`; Ctrl+V alterna).
- 10.6.71: conferência de duplicado no servidor ignora baixa manual (`tipo` termina em `:mão`) e bipe antigo `fora`/`dup` de
  outro conferente não conta como "já bipado".
- 10.6.72: `opJaBipado` não roda para `origem==="mão"` — o ✔ da lista do romaneio nunca é barrado como duplicado.
- A partir de 01/12 o Tiago usa uma conversa só (esta).

### v10.6.73 (01/12/2026) — ✔ dava baixa na nota ERRADA
- `opMarcarMao` mandava o número solto para `opLer`; NFs e pedidos têm a mesma faixa (755767), então quando outra nota tinha
  PEDIDO igual à NF clicada a baixa ia para ela e a clicada ficava em Faltando. Agora vai sempre "NF"+nf. Caso real: NF 755767
  (MESA EXTRA I) — nenhum bipe dela no banco. Migração só leitura `2026-12-01-002` lista as baixas manuais que foram para outra nota.

### v10.6.74 (01/12/2026) — visual novo no computador (A1 na Conferência total, B2 nos Romaneios)
- Só com `html.rail-ic` (computador). Conferência: `a1Montar` (#ct-a1 antes de #ct-geral) — 4 números (anel %, Faltando, Valor
  faltando, Divergências hoje) + tabela de romaneios (linha `data-op-rom` = mesma janela). Esconde `.ct-big` e `#op-porrom`; busca,
  Atualizar e cartões continuam. Cartões Faltando/Valor clicam nos cartões antigos.
- Romaneios: `b2Montar` (#rom-b2 no topo de #rom-carregados) — tabela com base, motorista, notas, volumes, valor, arquivos,
  conferência e as 4 ações (`data-b2` → clica no botão do cartão original; Ver notas/Editar abrem o cartão `.b2-aberto`).
  Linha de total. Cartões antigos escondidos no computador.

### v10.6.75 (01/12/2026) — Reentregas: sem Perecível na tela; ordem no Ctrl+V
- `reOrdenarTela` (depois de `reTela`): esconde a coluna e o total de Perecíveis (dado `per` continua salvo); barra `#re-ord`
  Entrada/A–Z/Valor/Volume (`healthSearch.reOrd`), Ctrl+V fora de campo alterna. Só reordena os `tr` (cada um guarda `data-i`).

### v11.0.49 (23/12/2026) — CNPJ/CPF do destinatário
- Tiago: "mostrar CNPJ ou CPF do destinatário na NF do cliente na cidade, separado certinho, com ponto e /".
- `docDe(row)` (antes de `detalhesLinha`): `row.doc` (planilha Softlog, coluna CNPJ/CPF DESTINATÁRIO) → `S.opXml[nf].dd.doc`
  (XML da NF-e, `cfDestXml`) → `S.rdXml[dia][nf].doc`. `docFmt`: 14 díg. CNPJ `00.000.000/0000-00`, 11 díg. CPF
  `000.000.000-00`. `docSpan` no `.resto` do Buscar (entre cliente e cidade) e linha CNPJ/CPF na janela da nota da
  Conferência (`ctNotaAbrir`, embaixo de Cliente). Sem documento, não aparece. Manual: Buscar. Teste m49.

### v11.0.48 (23/12/2026) — app instalado preso em "Carregando os dados do banco…"
- Tiago: Android instalado não abria, a tela de carga ficava girando e dava "Tentar de novo"; ninguém bipava.
- Causa: `enxCargaPronto` exigia `NUV.primeiraOk`, que só fica true com `!NUV.erro`. Mas `NUV.erro` também é posto quando o
  banco RECUSA uma gravação do aparelho ("Não salvei N item(ns)…", trava do banco, chave só do admin), mesmo com o
  download completo — e volta a cada sincronização, então a tela nunca liberava.
- Correção: `NUV.baixouOk` (wrapper de `nuvSinc`: `NUV.ult` mudou nesta rodada = baixou tudo) também libera a tela.
  `ENX_CARGA_BOTAO=8000` ("Entrar com o que tem neste aparelho", antes 25 s) e `ENX_CARGA_SOZINHO=40000` (entra sozinho e
  avisa). `NUV.primeiraOk` não mudou (protege `reLimparVelhas` e o aviso de reentregas). Manual: Dados → "Abrir o app".
- Teste m48 em página própria (o teste da ordem do menu agenda `hsRecarregar` 700 ms depois e derrubava a página `p`).

### v11.0.47 (19/12/2026) — MESA sem baixa automática nenhuma
- Tiago: "no romaneio MESA mais nada é dada baixa automática, apenas conferência física faz isso". Revoga a regra da
  v11.0.22 (MESA baixa a falta sozinha), da v11.0.35 (MESA conta conferida sem bipe) e da v11.0.39 (baixa da MESA marca
  `conferida`). Bloco no fim do enx (antes de `/* fim v11.0.12 */`): `dvMesaBaixa` → sempre `false` (a nota só marca
  "apareceu", igual CAJ/DF/MG); `dvContaSozinha` → só divergência aberta no próprio dia; `dvMesaConferidaAjusta` → no-op
  e o `setTimeout` dela foi tirado. Baixa agora: bipe ("Chegaram os volumes?" → `opDvChegaram`) ou baixa manual.
- Nada apagado: as baixas automáticas antigas da MESA (`res.auto==='mesa'`) continuam no histórico como estavam.
- Manual: Conferência "Divergência conta como conferida", Divergências "Quando a divergência sai sozinha", Reentregas
  "Reentregas detectadas". Testes 11.0.22/35/39 ajustados para a regra nova + teste m47 (falha forçada conferida).

### v11.0.46 (16/12/2026)
- **Paradas no resumo dos Romaneios** (Tiago, print do resumo). `renderTotais` ganhou o bloco `#tot-paradas` entre
  notas e volumes: `Set(N(dest)+'|'+N(cid))` das linhas com volume ≠ 0 (mesma conta do `buscaResumo`); com a
  simulação ligada usa `SIM._fica`. Manual: romaneios → "Paradas no resumo". Teste m46.

### v11.0.45 (15/12/2026)
- **Câmera no celular não bipava** (Tiago). Achado com toque de verdade no Pixel/iPhone simulados: a faixa
  `#mb-inst` ("📲 Instalar o Health Search", `.mb-faixa`, z-index 1400, presa embaixo) ficava por cima do `#op-cam`
  (z-index 90) — em cima dos botões ✗/✓ dos volumes. O toque no ✓ caía na faixa, `OP.espera` ficava preso e a câmera
  parava de ler (o vigia não solta porque o painel `.op-conf` continua lá). Só aparece no navegador (app não instalado).
  Correção (enx.js): `camCobertos()` acha o que está por cima dos botões/faixa da câmera (elementFromPoint; ignora
  `.fundo`, que tem que ficar por cima) e `camLimparFrente()` esconde (visibility, marcado em `data-cam-esc`) e devolve
  ao fechar; wrappers em `opCamAbrir`/`opCamFechar` + vigia de 700 ms; `html.cam-aberta .mb-faixa{display:none}`.
  Teste: `testes/camera.js` parte D (faixa e aviso falsos por cima; falha forçada conferida).
- **Ctrl+Espaço (barra escondida no PC)**: `#railoff45` — `main .tela` centralizada (`margin auto`, até 1600 px,
  nunca mais estreita que com a barra) e respiro lateral `clamp(24px,4vw,64px)`. Teste m45 na regressão.

### v11.0.44 (15/12/2026) — barra do PC sem nome cortado + rede de segurança do Mais/☰ no celular
- Tiago (print da barra completa): "está cortando os nomes, deixar apenas Conferência, não pode cortar nomes". CSS `#rail44`:
  em `html.rail-full` o `.lbl` quebra linha em vez de reticências; Conferência total mostra "Conferência" (`::after`).
- Tiago: "está dando tela preta no Android também" — não reproduz no Chromium (Pixel 7 / iPhone 13, claro/escuro, com Health
  Path, com Mural aberto). Rede de segurança: `menuSosConferir('mais'|'menu')` 450 ms depois de abrir a folha `#pb-mais` ou o
  ☰ (`.rail.mb-aberto`) confere com `menuSosOk` (tamanho ≥120, opacidade, visibility, `elementFromPoint` dentro). Se falhar,
  fecha e abre `#pb-sos` (`menuSosAbrir`): lista simples, só estilo inline, z-index máximo, com Health Path, "☰ Menu completo"
  (marca `.mb-sos-ok` para não voltar ao SOS) e a linha "Diagnóstico" (`menuSosDiag`: versão, tela, alvo, tamanho, opacidade,
  o que está no meio da tela). Último diagnóstico fica em `healthSearch.menuSos`. PRÓXIMO PASSO: pedir o print do diagnóstico.

### v11.0.43 (15/12/2026) — Mais do celular sem tela preta + limpeza do código
- URGENTE (Tiago): "no celular a ação rápida Mais… ainda não abre, fica tela preta e não aparece o menu". O Mais do celular
  clicava o `#mb-menu` (☰ = `.rail.mb-aberto`: fixed + 100vh + grid com `display:contents`); no Chromium abre, mas no iPhone
  fica só o fundo escuro (não deu para reproduzir daqui: sem WebKit). Agora `pbMaisCel()` (listener em `window`, captura, só
  `hsDisp()==='cel'`) abre a mesma `#pb-mais` do tablet/PC como folha de baixo (CSS `#pbcel43`). Wrapper de `pbMaisAbrir`:
  `[data-pbm-hp]` Health Path (com `hpPode`), e no celular `.pbm-dados` (usuário, versão, `[data-pbm-att]` → `#app-ver-bt`,
  `[data-pbm-menu]` → `#mb-menu`, o ☰ antigo para Sair). `pbMaisPorDeslize` no celular também abre a folha. O ☰ do topo continua.
- Limpeza (pedido do Tiago: "revise todas as linhas e faça a limpa, sem perder nada"):
- **Manual antigo saiu**: o bloco "manual v11" faz `MAN.splice(0,MAN.length,…)` e troca tudo. Então o array antigo
  (`const MAN=[…]` do v7) e os 32 remendos de passos anteriores (v9.x/v10.x: `MAN.find(...).passos.push`, `passo(...)`,
  `MAN.unshift/splice`) nunca apareciam para ninguém — ~72 KB de texto morto. Hoje é `const MAN=[];` e o Manual
  continua idêntico (16 seções, 107 passos, mesmo HTML — conferido antes/depois). Fotos de `a/manual.js` todas em uso (cel/tab/pc).
- Restos sem uso: `CK_SEED`/`ckSeedRow` (lista de fábrica do Checklist, que não era mais recriada desde a v10.6.64 —
  tinha nomes reais no repositório público), `pbEdMover` (editor da barra usa arrastar), o 1º `rnkCalc` (havia duas
  declarações; o JS fica com a última).
- Como foi conferido: cortes feitos pela árvore do JavaScript (acorn), não por linha; `no-undef` (eslint) antes = depois
  (315 avisos, todos falsos: `window.X`, outros arquivos); 9 suítes; teste m43.
- Revisado e mantido de propósito: comentários com o porquê das regras (são o histórico de "não repetir o erro"), código
  de avarias antigas (mostra divergências/avarias velhas que estão no banco), CSS de classes montadas por código
  (`ck-${cor}`, `b-${origem}`, `k-${campo}`), dados de cidades/IBGE/fontes/OCR.
- Lição: cortar `const s=MAN.find(…)` sozinho deixou o `if(s) s.passos…` da linha de baixo usando `s` sem existir
  ("s is not defined" no abas/partes) — corte de declaração tem que levar junto quem usa.

### v11.0.42 (15/12/2026) — "⋯ Mais" do PC vira "Dados app" + sobras do nome NexBip
- Tiago (print da barra completa): "aquelas informações do ⋯ Mais pode deixar aparecendo nas opções, chamados Dados app".
- `daRotulo()` (wrapper de `ricMontar`, a cada 1 s): se nenhuma tela da `.nav` está `ric-fora`, o `#ric-mais` vira
  "ⓘ Dados app" (`DA_IC`, `data-da-modo="dados"`); se alguma ficou de fora, volta a "⋯ Mais" (`mais`). O `.qt` é mantido.
- Wrapper de `ricAbrir`: põe `.ric-tit.da-tit` "Dados app" antes do `#esp-st`/`.resumo` dentro do `#ric-pop` (com "Mais telas"
  em cima quando houver). CSS `#dados42`.
- Sobras visíveis de "NexBip" → "Leitura": botão "Voltar ao padrão" da barra (Ajustes), `AC_TELAS` (Acessos), `CF.tit` e o
  cartão da tela do conferente, nome do atalho `nexbip` ("Abrir a Leitura") e `ESP.nomes.opXml`. Ids internos continuam `operacao`/`nexbip`.
- Manual: frase do "Dados app" no passo "Barra lateral (computador)".
- Checklist (print do Tiago: "nomes repetidos"): mesma placa em 2 linhas (apelido + nome completo, mesma data) porque o
  `ckDedup` só junta pelo nome. `ckJuntaPlaca` (wrapper de `ckS`, SÓ NA TELA — WhatsApp/imagem também): placa normalizada +
  mesma data (ou uma sem data) → fica o nome mais longo; os outros vão em `r.__tambem` (não enumerável, não vai para o banco)
  e aparecem como "também: …" (`.ck-tambem`). Datas diferentes = continuam 2 linhas (dois motoristas no mesmo caminhão).
  Nada é apagado; se apagar a linha que ficou, a outra volta a aparecer. CSS `#ck42`: campos sem o contorno de pílula,
  borda só no passar/focar; nome com 250 px no PC. Manual: passo "Mesma placa em duas linhas" no checklist.

### v11.0.41 (15/12/2026) — NexBip vira "Leitura": Conferir / Chave DANFE / Fechamento de turno (com senha) + Desfazer
- Tiago: aba "NexBip" passa a "Leitura", com os botões Conferir (câmera), Chave DANFE (leitor da nota) e Fechamento de turno com
  senha; "Desfazer meu último bipe" num canto da câmera que não cobre nada e também na aba Conferência.
- `leituraMontar()` (a cada 2 s, no `irPara` e na abertura): renomeia o item da `.nav`/`RIC_CURTO.operacao` e o h1 de
  `#t-operacao`; `#op-bt-cam` = "📷 Conferir", `#op-bt-chave` = "🔑 Chave DANFE" (sempre visível; some o `#enx-op-mais`),
  cria `#op-bt-turno` "🌙 Fechamento de turno" e `#ct-desf` no h1 de `#t-conftotal` (clique → `opDesfazer()`).
- Senha do fechamento: SÓ o hash fica no código — `TURNO_SENHA` {salt, it 150000, hash} PBKDF2-SHA256, conferido por
  `turnoSenhaConfere()` (crypto.subtle). `turnoSenhaPedir()` abre `#ts-fundo` (erro → "Senha errada." depois de 0,7 s);
  `turnoFechar` virou wrapper que só segue com a senha certa. A senha em texto NUNCA entra no repo, MAPA, testes ou Manual
  (o teste m41 troca o hash por um de senha inventada e devolve no fim). Para trocar a senha: gerar salt+hash novos e
  substituir o objeto `TURNO_SENHA`.
- Câmera: o desfazer é o `#op-desf` "↩ Desfazer último" que já existia na `.bar` de baixo (v8.3.0) — não cobre a mira nem a
  `.msg` do topo; não foi criado outro.
- Logo da entrada (`#nv-marca svg.hsl`) tinha filtro próprio (drop-shadow) que vencia o cinza: regra `!important` junta os dois.
- Manual: tudo "NexBip" → "Leitura" nos textos do MAN; passo "Botões da Leitura" em operacao.

### v11.0.40 (15/12/2026) — barra lateral completa no PC, alça no meio, Ctrl+Espaço, Health Path na lista
- Tiago: "no PC pode deixar a aba lateral completa e deixar Ctrl+Espaço para ocultar e retornar, deixar também um botão no meio
  igual no Health Log" + "ao minimizar a tela lateral o botão do Health Path some — fica apenas nas abas laterais ou nas ações rápidas".
- `railFullAplicar()` (no wrapper de `enxRailAplicar`, resize e a cada 3 s): `html.rail-full` quando `rail-ic` e `hsDisp()==='pc'`.
  CSS `#rail40`: `.app` 232px, botões em linha (ícone 20px + nome inteiro do `.lbl`, contagem `.qt` à direita), marca com nome.
  Continua sendo o `rail-ic` (o que não cabe vai para o ⋯ Mais; telas que dependem de `rail-ic` não mudam).
- `#enx-rail-meio`: alça fixa no meio da borda (left = largura da barra; com a barra escondida fica em 0), chama `enxRailPor`.
  Ctrl+Espaço (listener em `window`, captura) faz o mesmo; Ctrl+A configurável continua. No PC somem `#enx-rail-x` e `#enx-rail-ab`.
- Health Path: `hpNavItem()` (wrapper de `hpBotoes`) põe `#hp-nav[data-hp-abre]` na `.nav` antes do `#ric-mais` (vale no ☰ do
  celular); `#hp-rail` e `#hp-fab` escondidos por CSS. Barra de atalhos: `pbCatalogo` ganha `healthpath` (com `hpPode()`), `pbIco`
  → `HP_IC`, clique capturado → `hpAlternar()`; botão some sem acesso.
- Manual: passo "Barra lateral (computador)" em Início.

### v11.0.39 (15/12/2026) — editar nota no Buscar, segurar 4 s, MESA conta conferida
- Tiago: "editar a nota clicando ou pressionando ela no Buscar em qualquer parte da NF"; "sim" para 4 s e para a MESA contar.
- `neBuscaAchar(t)`: dentro de `#t-buscar #resultado`, fora de botão/link/input/label → NF e pedido do `article.res`
  (dl.essenciais: dt NF / Pedido) ou da `.dvav-bar` (data-dvav-nf/ped). Wrapper de `neAlvoOk` aceita o Buscar visível
  (`neNoBuscar`), então o botão direito também vale lá. Clique (botão 0, sem texto selecionado) abre `neAbrir`; depois de
  Salvar a busca refaz sozinha (wrapper de `neAbrir`). `html.ne-ok` (quem tem `nePode`, = acesso "Editar a NF") põe cursor de mão.
- Segurar: o tempo do bloco v11.0.08 passou de 600 → 4000 ms (edição pontual fora do enx). `#ne-seg`: aos 400 ms aparece
  "Segure para editar a NF x" com barrinha de 3,6 s; some ao soltar/arrastar/abrir.
- MESA: wrapper de `dvMesaBaixa` põe `d.conferida=true` (sem `desbip`) → a nota sai de Faltando (opPendentes v10.6.14 e
  gsContar já aceitavam `resolvida&&conferida`). `dvMesaConferidaAjusta()` (6 s depois de abrir) marca as baixas automáticas
  antigas (`res.auto==='mesa'`) que ainda não tinham a marca, menos as com conferência cancelada (`desbip`/`conferida===false`).
  Só acrescenta a marca, não apaga nada. Teste da 11.0.35 agora espera MESA `1/1/1/resolvida`.
- Manual: Buscar "✏️ Editar a nota pelo Buscar"; Conferência "Segurar 4 segundos para editar"; passo "Editar a nota"
  reescrito; Divergências: na MESA a nota conta conferida.

### v11.0.38 (15/12/2026) — cores das origens vivas, barra do que falta visível, logo do app em preto e branco
- Tiago: "CAJ na cor roxa, MESA azul clara, DF amarela e MG verde escuro" + "a barra branca que falta conferir precisa ser mais
  visível" + app "minimalista, estilo iPhone (alto padrão)". Bloco `#or38` (enx): `--orCaj:#8B2CFF; --orMesa:#0EA5E9;
  --orDf:#FFC400; --orMg:#15803D` (sobrepõe o `#enx-or` da v11.0.20). Etiqueta de MESA e DF com letra escura (#03202E / #1A1400).
- Trilha da barra (`#ct-a1 .a1-bar`, `#rom-b2 .b2-cf .a1-bar`, `#mural .mu-rb`): era `--pbBarraBg` (#ECECFB, quase branco) →
  `color-mix(--orc 26%, --linha)` + contorno de 1 px `color-mix(--orc 45%)`; sem origem usa `--pbBarra`. Altura 8 → 10 px.
  Título do grupo DF/MESA com a cor misturada à tinta (amarelo puro sumia no branco).
- Logo dentro do app: as 3 imagens embutidas (lateral `.rail .marca img`, `.topo-i img` das boas-vindas, `.man-logo` do Manual)
  trocadas pela bússola em cinza (mesmo processo do ícone da 11.0.37). A bússola animada (`svg.hsl`, `#hs-cine`, `#hs-splash`) fica
  cinza por `filter:grayscale(1)` (`#logo-pb38`) — `PB_ROXO`/`pbRoxoSvg` continuam lá, só sem efeito visível.
- Manual: "Cores por origem"/"Agrupados por origem" com azul claro e verde escuro + frase da parte que falta da barra.

### v11.0.37 (15/12/2026) — editor da barra pelo Mais + segurar a barra; ícone preto e branco
- Pedido do Tiago: "a barra de edições estilo iPhone nos celulares não está abrindo ao clicar no '...'". Antes só abria por Ajustes.
- `pbEdPorMais()` fecha o menu do celular / `#pb-mais` e chama `pbEdAbrir()`. `pbEdBotaoMenu()` põe `#pb-ed-mb` ("✎ Editar barra
  de atalhos") logo depois de `#mb-bar` no menu do Mais do celular (só aparece com `.rail.mb-aberto`); no tablet/PC o wrapper de
  `pbMaisAbrir` põe o botão `[data-pbm="ed"]` em `.pbm-top`. Clique capturado nos dois → `pbEdPorMais`.
- Segurar 0,6 s na barra `#pb-bn` (sem mexer mais de 10 px) abre o editor e põe `PB_DESL_ATE=agora+700` para o soltar do dedo não
  virar clique; `contextmenu` e seleção de texto da barra bloqueados.
- Ícone: "o logo do app pode manter o atual, só trocar cores" → `icone-pb-192/512.png` = a mesma bússola N/S/L/O em tons de cinza
  (gerado do roxo, fundo preto puro). Manifesto, `apple-touch-icon`, `<link rel=icon>`, favicon data:, cache do `sw.js` e ícone da
  notificação apontam para o novo. `icone-roxo-*.png` continuam no repo (não apagados). iPhone só troca o ícone reinstalando.
- Teste 11.0.37 (`m37`) roda numa página nova (recarga atrasada de testes anteriores destruía o contexto na espera do toque longo).

### v11.0.36 (15/12/2026) — avisos para o administrador: duplicado e % do romaneio
- Tiago (15/12): admin recebe "fulano efetuou login" (já existia, v11.0.30), "duplicado" e "romaneio xxx 30%, 60%, 90%, 100%".
- `avaVarrer()` (a cada 20 s, ao voltar para o app e 9 s depois de abrir), só se `AVA.admin()`: lê `opPorRom()` e
  `OP.bipes` (os bipes da equipe já chegam pela nuvem — sem tabela nova). Marcos `AVA.MARCOS` 30/60/90/100 por
  romaneio; bipe `status==='dup'` de outro usuário. Estado do dia em `healthSearch.avisoAdmEstado`; ao abrir guarda
  calado (não despeja o dia). Chaves `healthSearch.avisoDupOn` / `avisoPctOn` no cartão `#aj-lga`, que virou
  "🔔 Avisos para o administrador". Manual: Ajustes. Teste 11.0.36.

### v11.0.35 (14/12/2026) — baixa automática SÓ NA MESA (também na conta da Conferência)
- Tiago (14/12): "BAIXA AUTOMATICA APENAS A MESA, JÁ FALEI" / "OLHA QUANTOS ROMANEIOS TEM DADO BAIXA EM NOTAS".
  A regra v10.6.14 (wrapper de `opPendentes`) e v10.6.69 (`gsContar`) contava como conferida, em QUALQUER romaneio,
  a nota com divergência aberta de qualquer dia: CAJ/MG apareciam "1 de 80" sem bipe. Agora `dvContaSozinha(d,r,dia)`:
  só conta sozinha se o romaneio é da MESA (`enxOrigem==='mesa'`) ou se a divergência foi aberta no próprio dia
  (nota conferida hoje com falta). Fora disso fica em Faltando com a marca laranja até ser bipada.
  GS_REGRA não mudou: fotos de dias passados ficam como foram tiradas. Teste antigo ajustado (2/2) + teste 11.0.35.

### v11.0.34 (11/12/2026)
- Sino: o ✕ do aviso rosa "N divergência(s) aberta(s) há mais de 3 dias" voltava sempre — a dispensa genérica
  (`NOTIF.ign`) dura 24 h e a chave leva o texto com o número, então mudar a contagem já trazia o aviso de volta.
  Agora o ✕ desse aviso chama `dvpIgnorarAgora()` (mesma lista `DVP_IGN_K` do "✕ Ignorar" da aba Divergências):
  só volta quando outra divergência passar dos 3 dias. Vale por aparelho. Manual: passo "🔔 Notificações". Teste 11.0.34.

### v11.0.33 (10/12/2026)
- Correção Via Minas: `#vm-falta` tinha `grid-row:5` fixo (v7.7.1). Desde a v11.0.12 o `p.sub` da tela fica
  escondido, a `.vm-grid` passou para a linha 4 e o "Falta Chegar" caía embaixo dela. Embrulho de `vmFaltaAlinha`
  conta os irmãos visíveis antes da `.vm-grid` e põe o `grid-row` certo. Teste 11.0.33.

### v11.0.32 (10/12/2026)
- Correção: o Mais da barra de atalhos no celular não abria nada. `pbDeslizar` (deslizar a barra) fazia
  `setPointerCapture` já no toque; no iPhone o clique passava a ter a barra (`#pb-bn`) como alvo e o
  `closest('[data-pb-ir]')` não achava o botão. Agora só segura o dedo quando ele anda >10px para a esquerda,
  e um clique que chegue na própria barra é repassado ao botão onde o dedo encostou. Teste 11.0.32.

### v11.0.31 (10/12/2026)
- Janela de notificações (sino) em tamanho único: `nexAbrirNotif` ganha embrulho que põe a classe `nx-notif-m`
  no `.modal` e move o conteúdo para `.nx-cx` (rola por dentro). Altura fixa `min(78vh,640px)`, largura
  `min(560px,100vw-24px)`; tirar avisos (✕) não encolhe a janela e o Fechar não sai do lugar.
- Manual: passo "🔔 Notificações" em Início. Teste 11.0.31 na regressão.

### v11.0.30 (10/12/2026) — aviso de login para o admin + manter o aparelho conectado
- Tiago: "notificar o tiago.admin sempre que alguém logar" e "esse login no iPhone 11 não desloga".
- Migração `2026-12-10-001-avisos-de-login.sql`: tabela `hs_logins` (user_id, nome, aparelho, em) — insert só da própria
  linha e só ativo; select só `hs_eh_admin()`; sem update/delete; gatilho põe hora/uid do servidor. Fora do hs_sync.
- App: submit do `#nv-form` marca `sessionStorage.hsLoginNovo`; quando `NV.perfil` ativo carrega, grava 1 linha
  (`lgaAparelho()` = iPhone/Android/Windows… · navegador · app instalado). Abrir o app já logado NÃO conta como login.
- Aparelho de admin: `lgaConferir()` a cada 45 s (e ao voltar para o app) lê entradas novas desde `healthSearch.avisoLoginUlt`
  → toast 🔐 + `notifMostrar`. Ajustes › "🔐 Entradas no aplicativo" (`#aj-lga`, só admin): liga/desliga o aviso
  (`healthSearch.avisoLogin`, padrão ligado), lista as 15 últimas, e "Manter este aparelho sempre conectado"
  (`healthSearch.manterLogado` = id do usuário). Sem nome de usuário no código (repo público): vale para todo admin.
- `hsSessao` (v6.3.4, apaga a sessão depois de 1 h fechado) pula a limpeza se `manterLogado` = id do usuário da sessão
  guardada em `hs-sessao`. Limite: aviso só com o app aberto (não há push com o app fechado).

### v11.0.29 (10/12/2026) — Não é reentrega trava campos, divergência sai da lista, chave com contraste, dia no topo
- Reentregas detectadas: `[data-ign]` marcado trava `[data-mot]`/`[data-mot2]` (`nxIgnTravar`, enx). Linha de divergência
  ganhou `[data-dvlado]` "Não é reentrega" (já marcado): ao Confirmar, `r.status='ignorada'` + `S.reFeito` — sai da lista
  e do aviso "Reentregas detectadas sem motivo" da Correção; a divergência continua aberta (baixa só no bipe).
- Chave `.sw` (Simular sem algumas notas): desligada cinza com borda, ligada verde `#16a34a` com bolinha branca.
- Painel de Gestão: `gsFiltros()` (Dia da operação / Período) vai primeiro, acima do cartão da porcentagem.

### v11.0.28 (09/12/2026) — tablet sem barra lateral, "Mais" no centro, deslizar a barra, ordem dos títulos arrastando, editar nota no romaneio
- `hsDisp()` → `html[data-disp]` = cel (≤860px) | tab (toque sem mouse, >860px) | pc; `html.pb-tab` esconde `.rail`
  (e `#enx-rail-ab`), `.app` em 1 coluna, liga a barra de baixo como dock (`pb-pc`). Status da nuvem fica no Salvar.
- "Mais" no tablet/PC (`pbMaisAbrir`, `#pb-mais`): janela no centro com todas as telas liberadas, por título
  (`pbMaisGrupos` lê `.nav` → `.ng2`/`.ng2-box`). No celular o Mais continua abrindo o ☰ em tela cheia.
- `pbDeslizar`: arrastar a barra ≥50px para a esquerda abre o Mais (celular: ☰; tablet/PC: `#pb-mais`), com a barra
  andando junto (`--pbdx`). Sem o Mais na barra, `.sem-mais` desenha uma marquinha na ponta direita.
- Ordem dos títulos do menu: cartão `#aj-mno` (substitui o ▲▼) → `mnoAbrir()` janela `#mno` arrastar para cima/baixo,
  grava `healthSearch.menuOrdem` e recarrega. `#aj-mno` e `#enx-menu-card` só aparecem com `data-disp="pc"`.
- Janela do romaneio: linha de cima em flex (`.rl-l1`, NF à esquerda e "vol. · R$" à direita na mesma linha — Tiago:
  "texto superior desalinhado"). Editar a nota (botão direito / segurar) agora vale nessa janela em qualquer aba:
  wrapper de `neAlvoOk` aceita `.fundo[data-rom-id]` (mesmo acesso `nePode`).

### v11.0.27 (09/12/2026) — barra de atalhos salva por usuário
- Tiago: "a barra é salva por usuário, cada um pode salvar do seu jeito". `pbCfgSalvar` grava em `S.pbBarras[pbQuem()]`
  (`'u:'+id` do usuário; `'local'` sem login) com `em`, e `salvar()`; `pbBarras` entrou em `NUV_CAMPOS` → sobe como
  `s:pbBarras` (objeto, mescla por chave no `nuvMesclar`, então um usuário não apaga a barra do outro). `pbCfg` lê a do
  usuário; o LS `healthSearch.pbBarra` da v11.0.26 só serve de ponto de partida para quem ainda não salvou.
  Sem migração SQL (mesmo caminho das outras configurações `s:*`).

### v11.0.26 (09/12/2026) — barra de atalhos editável (estilo iPhone), celular e PC
- Tiago: "editar no Ajustes, no celular e PC, os botões de ação rápida na parte inferior e na ordem que quer, com uma
  janela móvel dos botões, estilo aba de ações do iPhone". Escolha por aparelho em LS `healthSearch.pbBarra`
  = `{itens:[telas], pc:bool}` (até a v11.0.27, que passou para por usuário; `pbCfg`/`pbCfgSalvar`; padrão `PB_PADRAO` = Início·Divergências·Bipar·Conferência·Mais).
- Wrapper de `pbBnMontar` remonta `#pb-bn` quando a escolha muda (`dataset.cfg`), colunas por `--pbn`; o Bipar
  (`operacao`) fica sempre redondo (`.pb-meio`), onde estiver. Catálogo `pbCatalogo()` = Início + toda tela da `.nav`
  liberada (`acTela`) + Mais.
- Ajustes: cartão `#aj-pb` (depois do Tema) com prévia e "✎ Editar barra" → `pbEdAbrir()` (`#pbe`): botões tremendo,
  arrastar para ordenar (pointer events, toque e mouse), ⊖ tira / ⊕ põe (2 a 5), janela arrastável pela alça,
  "Voltar ao padrão", ✕ não salva, "Pronto" salva. Opção "Mostrar a barra também no computador" → `html.pb-pc` vira
  dock flutuante embaixo (só ≥861px; desligada por padrão).

### v11.0.25 (09/12/2026) — botão "Total" também nas grades de caixas
- Tiago: "não apareceu o botão Total" (grade "Quais caixas faltaram?", NF de 53 volumes). `opQuantosMao` (janela ⚠/✔ do
  romaneio) ganhou `data-a="tot"`: em divergência "Total: faltaram as N" (laranja, devolve todas as caixas faltando), senão
  "Total: chegaram as N". `volGradeTotal` (MutationObserver, enx) põe um botão `.vol-tot` "Total: todas as N" depois de
  toda `.vol-grade` que não é a `mcx` (essa já tem o botão próprio); clica as caixas para marcar/desmarcar todas.

### v11.0.24 (09/12/2026) — botão "📦 Alta volumetria" na busca da Conferência
- Tiago: "e o botão para alta volumetria?". Wrapper de `ctBuscaRender` cria `#ct-qa` depois do "Nº": um toque põe
  `CTB.q='alta volumetria'` (lista 10+ volumes), outro limpa; `ctQaMarca()` deixa o botão laranja cheio (`.on`) enquanto
  ativo. No celular a busca quebra em duas linhas (campo em cima, Limpar · Nº · Alta volumetria embaixo).

### v11.0.23 (09/12/2026) — Conferência: alta volumetria, origem, botão Nº, janela da nota; botão Total; barra do celular
- Botão "Total" (Tiago: "tem nota com mais de 30 volumes"): na janela "Quantos chegaram?" (`dvPerguntarChegou`,
  `[data-dpc="tot"]` → devolve `falta`) e na câmera (`opDvQuantos`, `[data-total]` com `data-dn=falta`).
- Clique duplo na NF (lista do romaneio, `opRomLista`): a NF fica em `.rl-nf` e o "0 de 2 · R$" (`.rl-ex`) tem
  `user-select:none` — antes a seleção pegava o "0" junto. Não existe handler de dblclick (era só seleção de texto).
- Busca da Conferência total (`ctBuscaLista`): "alta volumetria" (q começa com ALTA VOL) lista TODAS as notas de 10+
  volumes de todas as origens, maiores primeiro (limite 600). Cada linha tem a origem (`ctOrigemChip`: CAJ, DF,
  VIA MINAS, MESA na cor da origem) e os volumes em destaque (`.ct-vol`, laranja; 10+ = pílula `.alta`).
  `CTB.bip` guarda as já conferidas; cada `.ct-r` tem `data-ctr` (índice em CTB.res ou "b"+índice em CTB.bip).
- Botão "Nº" (`#ct-qn`, wrapper de `ctBuscaRender`): `ctNumAbrir()` abre `#ct-num` no alto da tela (10vh) com
  `#ct-nq` (`inputmode=numeric`, só dígitos) e MOVE `#ct-res` para dentro; `ctNumFechar()` devolve para `#ct-busca`.
- Clicar na linha → `ctNotaAbrir(k)`: janela `#ct-nota` com origem, NF, volumes, pedido, cliente, cidade, valor,
  romaneio, motorista, remetente, situação, divergência e quem bipou; na faltando, dois quadrados grandes
  `[data-ctnm=ok|dv]` → `opMarcarMao` (o mesmo dos botões pequenos).
- Barra de baixo do celular (`pbBnMontar`): Reentregas saiu, entrou Conferência (`data-pb-ir="conftotal"`, ícone `cf`).
  Reentregas continua no Mais.
- Manual: Conferência total (Buscar a nota), Divergências (Botão Total), Início (Barra de baixo). Testes "11.0.23"
  (Total, clique duplo, Conferência); o teste 11.0.10 da barra de baixo agora usa conftotal.

### v11.0.22 (09/12/2026) — baixa automática de divergência SÓ pelo romaneio da MESA
- Tiago (09/12): "está dando baixa automaticamente nas divergências ao carregar os romaneios, não pode, somente o romaneio
  da mesa pode dar baixa automaticamente". Investigado no backup de 08/12: nenhuma baixa veio de carregar romaneio (todas
  foram "Chegaram N volume(s) na conferência do bipe" = `opDvChegaram`, ou "baixa manual na aba Divergências" = `dvnBaixa`).
  O que parecia baixa: o aviso "📦 Volume que faltou chegou" na janela Reentregas detectadas e o estado `apareceu`.
- REGRA NOVA: wrapper de `dvVarrer` → `dvMesaBaixa(d,r)`: romaneio da MESA (`enxOrigem(base,num)==='mesa'`: base MESA ou
  número EXTRA) com a nota de uma FALTA aberta → `st='resolvida'`, `res.auto='mesa'`, histórico "Resolvida
  automaticamente", aviso para quem abriu (`dvAvisarDono`), toast. Não baixa: sobra/avaria, divergência aberta no próprio
  romaneio da MESA (mesmo número), romaneio de dia anterior à divergência, e divergência sem romaneio no mesmo dia.
  Outros romaneios (CAJ/DF/MG) continuam só marcando `apareceu` (continua aberta).
- Texto da janela Reentregas detectadas: "Nota de divergência neste romaneio" (MutationObserver em `.nx-dvtxt`).
- Manual: Divergências ("Quando a divergência sai sozinha"), Reentregas detectadas e Reentrega colorida. Teste "11.0.22".

### v11.0.21 (08/12/2026) — romaneios agrupados por origem + carregar romaneio não dá baixa em divergência
- Tiago: "tem um MG no meio do CAJ, quero separado, bonitinho". `enxOrAgrupar(tab,ehLinha)` (chamada num wrapper de
  `enxOrMarcar`) reordena as linhas de `#ct-a1 .a1-tab` e `#rom-b2 .b2-tab` por origem, ordem fixa `OR_GRUPOS`
  (CAJ, MESA e EXTRA, DF, MG, outras), mantendo a ordem de antes dentro do grupo, e põe um título `.or-gr[data-or-gr]`
  (bolinha + nome na cor + "N romaneios"). Só agrupa com 2+ grupos; se houver algo no meio das linhas, não mexe.
  Cabeçalho (`.a1-th`/`.b2-th`) e total (`.b2-tot`) ficam no lugar.
- REGRA (Tiago, 08/12): "ao carregar os romaneios NÃO dar baixa nas divergências, elas só saem ao serem bipadas".
  Na janela "Reentregas detectadas" a linha da divergência virou só aviso ("Baixa só no bipe"): sem a caixa "Dar baixa"
  nem "chegaram N de M"; no Confirmar `const dar=false`. `dvVarrer` continua só marcando `apareceu` (não é baixa;
  continua contando como aberta). Baixa só por: bipe (`dvBaixaPeloBipe`, `opDvChegaram`, `dvChegou`), "Dar baixa" manual
  na aba Divergências e a edição do admin.
- Manual: Divergências (Baixa só no bipe), Romaneios (Agrupados por origem), Conferência total (Cores por origem);
  "Reentregas detectadas" e "Reentrega colorida" reescritos. Fotos refeitas (`VERS manual.js 14`). Testes "11.0.21";
  o teste antigo da janela de reentregas agora exige que a divergência NÃO seja baixada.

### v11.0.20 (07/12/2026) — cor da origem bem visível + anel da Conferência total troca para divergência
- Tiago: as cores por origem estavam "bem singelas". CSS `#enx-or` refeito: cada linha com `data-or` ganha faixa de 5 px na
  esquerda (`box-shadow inset`), fundo tingido (9 %), etiqueta da base cheia (texto branco; DF texto escuro) e a barra na cor.
  `--orCaj #7C3AED`, `--orMesa #2563EB`, `--orDf #EAB308`, `--orMg #94A3B8` (MG agora tem `data-or="mg"`, cinza, para não
  confundir com o roxo do CAJ). Mesmas cores no claro e no escuro.
- Anel da Conferência total (Tiago: "quero poder clicar e ele troca a porcentagem pela divergência"): `a1AnelPintar()`
  (wrapper de `a1Montar`) mostra "NN% conferido" ou "N% em divergência" (vermelho, `--no`), com legenda `.a1-lb`;
  clique/Enter/Espaço chama `a1AnelTrocar()`; escolha em `healthSearch.a1Anel`. Divergência = min(dn, ok)/tn, igual à dica.
- Manual: Conferência total (Trocar a porcentagem; Cores por origem com MG cinza); fotos refeitas (`VERS manual.js 13`).
  Teste "11.0.20"; o teste 11.0.19 agora espera MG = 'mg'.

### v11.0.19 (07/12/2026) — cor por origem, romaneio aberto acima do Carregados, filtros das divergências, simulação por cliente/NF, Health Path nas cores do app
- Cor por origem (Tiago: "roxo - CAJ, azul - MESA e EXTRA, amarelo - DF"): `enxOrigem(base,num)` → `caj`/`mesa`/`df`/''
  (EXTRA no número conta como MESA); `enxOrMarcar()` põe `data-or` nas linhas de `#ct-a1 .a1-tr[data-op-rom]` e `#rom-b2 .b2-tr`
  (wrappers de `a1Montar`/`b2Montar`); CSS `#enx-or` com `--orCaj/--orMesa/--orDf` (claro e escuro) pinta a barra e o chip da
  base. MG e outras origens ficam na cor padrão (Tiago não definiu cor para elas).
- Romaneio aberto ("EXTRA tá ficando longe"): `enxRomAberto()` move `#lista-rom` para logo depois de `#rom-b2` (só computador,
  `rail-ic`), chamado no wrapper de `b2Montar`.
- Divergências ("resumo de valor, filtragem por UF, por valor, por A-Z"): `DVN2` {uf,val,ord} guardado em
  `healthSearch.dvnFiltros`; `dvnUF`, `dvn2Passa`, `DVN2_VAL`; wrapper de `dvnLista` filtra/ordena e guarda `dvnLista.ultima`;
  `dvn2Barra()` cria `#dvn2` depois de `.dvn-bar` (Valor na tela, Em faltas, Em sobras, Por UF clicável + selects UF/valor/ordem
  e ✕ Limpar).
- Simulação em Carregados ("opção de tirar clientes e NF"): `SIM.cliSel`/`SIM.nfSel` (`simCliSel`, `simNfSel`, `simItFora`),
  `simItLista()` com busca `#sim-it-q`; `simCalc` tira também `simItFora(row)`. Nada é apagado, só muda a conta.
- Health Path nas cores do app: `hpCores()` põe as variáveis do Health Search no `documentElement.style` do iframe (o Health
  Path tem CSP `style-src 'self'`: `<style>` injetado é BLOQUEADO; variável pelo CSSOM passa). Roda no load do iframe, ao
  trocar o tema e a cada 1,5 s com a janela aberta. Com `html.hp-aberto` o "Salvar" flutuante some (Ctrl+S continua).
- Manual: Conferência total (Cores por origem), Romaneios (Notas do romaneio, Simular: tirar clientes ou NF), Divergências
  (Resumo de valor e filtros), Acessos (Health Path); fotos refeitas (`VERS manual.js 12`). Teste "11.0.19".

### v11.0.18 (07/12/2026) — Health Path dentro do app (por acesso, planilha fixa no banco) + aviso de bipe da equipe em cartão
- Tiago: "incluir o health path nele via aba lateral com janela flutuante que não fecha e via celular como um botão (permitir
  apenas para usuários que eu quiser), deixar a planilha fixa pra não ter que carregar nos próximos usuários". Deu o "pode"
  para guardar a planilha no banco (07/12) — isso SUBSTITUI a regra antiga da v11.0.05 ("planilha só no computador").
- NOVA REGRA DE OURO: a planilha (faixas = segredo) vive na tabela `hs_hp_planilha` (migração `2026-12-07-002`), uma linha
  (id=1): só admin grava (`hs_eh_admin`), só lê admin ou quem tem a ação `healthpath` em `s:acessos` (`hs_hp_liberado()`,
  security definer, lê o hs_sync), sem delete (trava), cada troca guarda a anterior em `hs_hp_planilha_hist` (só admin lê).
  NUNCA no hs_sync/S/backup do app/GitHub/tela/console. O robô de backup (repo Health_Search_Backups, `backup.mjs`) copia uma
  lista fixa de tabelas e NÃO inclui `hs_hp_planilha` — não incluir. Testada num Postgres local descartável (stubs de auth).
- Acesso: `AC_ACOES` + `healthpath` (ninguém ganha sozinho; admin sempre). `hpPode()` = nuvem + login + (admin ou acesso).
- `hpCadSinc()` (uma por vez, `HP_ST`): `localStorage['hp:cad']` (o que o Health Path lê) × banco × `healthSearch.hpCadSinc`
  (hash da última sincronizada). Admin com planilha nova no aparelho (hash ≠ última e (já sincronizou ou banco vazio)) sobe;
  banco diferente do aparelho → grava no aparelho e recarrega o iframe; acesso tirado → sai só a cópia que veio do banco
  (a do admin, se diferente do banco, nunca é tocada). Roda ao abrir, ao minimizar, a cada 60 s aberta / 5 min fechada.
- Janela `#hp-jan` (substitui `#hp-flut`/`#hp-fundo`, que não são mais criados): sem fundo escuro, Esc e clique fora não
  fecham; "–" (`[data-hp-min]`) só minimiza (iframe e lista de rotas vivos). Computador: arrasta pelo título, redimensiona
  pelo canto, lugar em `healthSearch.hpJan`. Celular (sem `rail-ic` ou < 700 px): tela cheia (`.cel`). z-index 1490 (abaixo
  das janelas `.fundo` 1500). Botões: `#hp-rail` na barra lateral (antes do «) e `#hp-fab` redondo no celular (e no
  computador com a barra recolhida). Ctrl+D (computador) pelo listener em `window` (captura), antes do antigo.
  `hpAbrir`/`hpFechar` reatribuídos (hpFechar = minimizar). Sem nuvem: só o Ctrl+D antigo no computador, sem botão.
- O repositório Health-Path (separado) não foi mexido: ele já lê `hp:cad` do mesmo site. O CLAUDE.md dele ainda diz
  "planilha só no aparelho" — atualizar quando houver acesso de escrita a ele.
- Aviso de bipe da equipe (Tiago: "mais clara e bonita, nas cores padrão do app"): no `opAoVivo`, o toast escuro
  "⚠ Fulano: Duplicado · pedido" virou `eqNotificar(b)` — cartão `#eq-nots .eq-not` (inicial, nome, hora, etiqueta Fora do
  romaneio = `--no` / Bipou de novo = `--pbBarra`, pedido · NF), some em 8 s (mouse em cima segura), ✕, máximo 3. Mesma
  regra de quem recebe (`opAdmin`, só fora/dup).
- Manual: Usuários e acessos (Health Path), NexBip (Aviso de bipe da equipe); foto de Acessos refeita (`VERS manual.js 11`).
  Testes "11.0.18" (Health Path e cartão); teste 11.0.05 ajustado (Esc não fecha mais).

### v11.0.17 (07/12/2026) — Ícone novo, Mural, Claro suave, recolher a barra, só entra com tudo carregado, ícones da nuvem
- Ícone instalado antigo: o Chrome só troca o ícone do app instalado quando a URL muda. Arquivos novos `icone-roxo-192.png`
  e `icone-roxo-512.png` (cópias dos roxos) no `manifest.webmanifest` (any + maskable separados), no `<link rel=icon>`,
  `apple-touch-icon`, notificação e pré-cache do `sw.js`. O Chrome pode pedir para confirmar a troca; se não trocar,
  desinstalar e instalar de novo.
- Mural: agendados com notas viravam `.mu-at` e escapavam da grade. `enxMuMarca()` marca o quadro pelo título
  ("agendados que seguem rota") com `.enx-ag`; a grade de 6 colunas mira `.enx-ag`. "Bipar agora" (`#pb-bipar`) saiu;
  "Entrar no programa" (`#mural-x`) virou o botão principal e a tecla Enter (fora de campo) também entra.
- Tema "Claro suave" (`pbTemaPref()==='suave'` → `data-tema=claro` + `data-suave=1`, fundo #E9E7E2). Ajustes com 4 botões.
- Recolher a barra lateral: botão « no pé do `.rail` (`#enx-rail-x`), aba » à esquerda (`#enx-rail-ab`), atalho
  `ATALHO_PADRAO.barra='Ctrl+A'` (configurável). Dentro de campo o Ctrl+A seleciona tudo. `localStorage['healthSearch.railFechada']`.
- Janela "Seus dados na nuvem": emojis trocados por ícones de traço `NUV2_IC` (s/v/b/p) em quadradinho `--sup2`.
- Só entra com tudo carregado (`ENX_CARGA`, `#enx-carga`): modo nuvem, depois do login, segura a tela até `NUV.primeiraOk`
  (primeira sincronização terminou sem erro) e os bipes de hoje (`opAbrirDia` embrulhada marca `ENX_CARGA.bip`). Com erro:
  "Tentar de novo"; com erro ou mais de 25 s: "Entrar com o que tem neste aparelho". `navigator.onLine===false` libera na hora
  com aviso. Nunca segura em modo local nem por cima da tela de login/abertura.
- Blindagem: fila de bipes (`enxFilaPend`) sobe ao minimizar (`visibilitychange`) e no `pagehide`; `beforeunload` pergunta
  antes de fechar se ainda há bipe na fila e tem internet (cadastros já faziam isso desde a v10.1.5).
- Fotos do Manual: `ENX_CARGA.liberado=true` no script das fotos (ele finge modo nuvem para Cadastros/Acessos).
- Manual: Início (Mural), Ajustes (Tema), Atalhos (Ctrl+A), Dados (Abrir o app, Fechar o app, ☁). Teste "11.0.17";
  teste 11.0.10 ajustado (sem Bipar agora; 4 temas).

### v11.0.16 (07/12/2026) — Barra lateral escolhida em Ajustes + "Ignorar" no aviso de divergências paradas
- Tiago: "a barra lateral ficou enxuta demais, deixar eu escolher" e "deixar uma opção para ignorar esse aviso".
- `enxFica()` lê `localStorage['healthSearch.menuFica']` (por aparelho); sem escolha vale `ENX_FICA`. Se marcar mais do
  que cabe na altura, o excesso vai para o Mais. Cartão `#enx-menu-card` ("☰ Barra lateral") em Ajustes, logo depois do
  Tema, só aparece com a barra lateral (`html.rail-ic`); "Voltar ao padrão" apaga a escolha.
- Aviso rosa `#dvn-parada`: botão `[data-dvp-ign]` "✕ Ignorar" grava os ids das paradas em
  `localStorage['healthSearch.dvpIgnorar']`; `dvpIgnorado()` esconde o aviso, o item do sino e o "⏰" do Mural até
  aparecer parada nova. (Atributo próprio porque `[data-dvp]` já copia a cobrança.)
- Manual: Ajustes (☰ Barra lateral), Primeiros passos (Menu) e Divergências (Paradas). Teste "11.0.16".

### v11.0.15 (07/12/2026) — Ícone do item marcado do menu visível
- Tiago: "fica tão branco que fica impossível enxergar o símbolo". `.nav button[aria-current] .ico` usava `--aqua` (branco no
  escuro) sobre a pílula branca. Estilo `#enx-ic`: ícone marcado = `--papel`; ícones dos outros itens = `--tinta` (eram
  verde-água #9FD8D4, apagados no claro); passar o mouse não deixa mais o ícone branco. Teste "11.0.15" mede contraste ≥ 4,5.

### v11.0.14 (07/12/2026) — Mural alinhado numa grade só
- Tiago: "tá meio desalinhado esse mural". Eram duas grades (`.mu-pc` de 6 colunas e `.mural-g.mu-g2` 2fr/1fr) e sobrava
  buraco onde ficava Reentregas. Estilo `#enx-mu` (≥700 px): `.mural-in` vira grade de 6 colunas, `.mu-pc-w`, `.mu-pc` e
  `.mural-g` viram `display:contents`. Linhas: Conferência (2) + Romaneios (4) · Divergências (4) + Agendados (2) ·
  Feriados (largura toda). O cabeçalho (`.mu-hero`) ficou com as mesmas bordas. Celular continua uma coluna.
- O quadro antigo da Operação (`.mural-topo.mu-ok`, escondido) fica fora das regras novas (`:not(.mural-topo)`).
- Teste "11.0.14" mede as bordas dos quadros. Foto do Manual do Mural refeita (`VERS manual.js` 9).

### v11.0.13 (07/12/2026) — Sem janelas automáticas de feriados e de reentregas
- Pedido do Tiago: "os pop up de feriados do dia e de reentregas, retirar — feriados fica no mural e as reentregas fica na
  correção". No fim do bloco v11.0.12: `avisoDiario` vazio e `reAvisarPopup` só varre (`reFeitoDeNex`+`nexVarrer`), sem abrir
  janela. O `renderTudo` (linha ~4050) não chama mais `nexAbrirSuspeitas` sozinho, só avisa no toast. A janela abre quando a
  pessoa pede: quadro "Reentregas detectadas sem motivo" da Correção (`#cor-sus`), `#re-abrir-det` da tela Reentregas e o sino.
- Teste antigo "aviso de reentrega" passou a esperar 0 janelas; teste novo "11.0.13" na regressão. Manual: Reentregas e Feriados.

### v11.0.12 (07/12/2026) — App enxuto + Divergências em cartões
- Pedido do Tiago: "enxuto, as abas todas simples e diretas" e "divergências estilo cards e bem intuitivas". Bloco
  "v11.0.12 · App enxuto" (último bloco, termina em `/* fim v11.0.12 */`). Nada de código de dados foi apagado: o que saiu da
  frente foi para o "⋯ Mais" ou para um botão ⋯.
- Menu (computador/tablet, `html.rail-ic`): `enxMenu()` roda depois de `ricMontar` e manda para o Mais tudo fora de
  `ENX_FICA` (operacao, conftotal, reentregas, divergencias). Os `setTimeout/setInterval(ricMontar)` antigos passaram a
  chamar pelo nome (`()=>ricMontar()`), senão o embrulho não valia. Feriados continuam só no Mural (pedido antigo).
- Celular: barra de baixo = Início, Divergências, Bipar, Reentregas, Mais (Buscar saiu para o Mais/☰).
- Mural: some `.mu-kpis` e o quadro de Reentregas; ficam conferência, romaneios, divergências, feriados e agendados.
- NexBip: `#op-bt-chave` e `#op-turno` escondidos; botão `#enx-op-mais` (⋯) abre `#enx-op-pop` que clica nos originais
  (`op-bt-chave`, `op-desf2`, `op-fechar`). Some o texto de explicação do topo.
- Conferência: `#op-cards` escondido (os quadros do `#ct-a1` ainda clicam neles). `#enx-ct` mostra "⚠ N problemas" e
  "Mostrando: … · ✕ ver tudo" quando há filtro.
- Divergências: `#enx-dv` transforma `.dvn-tr` em cartões (grade, uma coluna até 640 px); `enxDvCards` troca os textos
  ("✔ Dar baixa", "↺ Reabrir") e marca `.enx-res`. A edição em lista (`.dvn-ed`) continua igual.
- Celular: `table.tb-cartao` sem `thead` e sem `min-width` (antes os valores dos bipes ficavam fora da tela).
- Manual: Primeiros passos (Mural, Menu, Barra de baixo), NexBip (⋯), Conferência (Problemas), Divergências (Cartões).
  Fotos refeitas (`VERS manual.js` 8). Teste "11.0.12" na regressão.

### v11.0.11 (07/12/2026) — Ícones e logo em roxo; bússola roxa na abertura e no login
- Pedido do Tiago: "trocar as miniaturas" e "deixar o roxo presente na tela de login (animação)". `icon-192/512.png` e as 4 PNG
  embutidas (favicon, `.marca img`, `topo-i` da introdução, capa do Manual) tiveram o verde-água trocado por roxo (script de
  matiz: 135°–220° → 243°, saturação × 0,62). `manifest.webmanifest`: `background/theme_color` #000000. `.marca img` sem o cinza.
- `PB_ROXO` + `pbRoxoSvg`: `HS_LOGO_ANIM` é const, então um MutationObserver troca as cores de todo `svg.hsl` que entra na tela
  (login `nvTela`, carregamento, relatórios). `hsCineHtml` troca para roxo; barra, partículas, rota e "Gestão Logística" roxos.
- `pbLogado` usa `getComputedStyle` (o `#nv-tela` é fixo, `offsetParent` é sempre nulo): a barra de baixo não aparece no login.
- Fotos do Manual refeitas (`VERS manual.js` 7).

### v11.0.10 (07/12/2026) — Preto e branco, tema claro/escuro, barras roxas, barra de baixo no celular
- Escolha do Tiago (amostras `kid2`): claro = fundo branco, letras e botões pretos; escuro = o mesmo invertido. Bloco
  "v11.0.10 · Preto e branco" (último bloco, `<style id="hs-pb">`) redefine as variáveis (`--papel`, `--sup`, `--tinta`,
  `--teal`/`--acento` = preto ou branco, `--priTxt` invertido) para `:root[data-tema=claro]` e `[data-tema=escuro]`.
  O bloco Grafite (v10.6.82) continua lá, mas é sobrescrito.
- Tema por aparelho: `localStorage healthSearch.tema` (`claro`/`escuro`; sem valor = Automático, segue o aparelho).
  `pbTemaPref`, `pbEscuro`, `pbTemaPor`; `aplicarTema` reescrito (também troca a `meta theme-color`). Cartão `#pb-tema-card`
  em Ajustes (`pbTemaCard`, `pbTemaPos` o põe logo abaixo do Manual; nunca recebe `adm-off`). O antigo `S.tema`/`#bt-tema` ficou sem uso.
- Cores: barras e anéis todos roxos (`--pbBarra` #5B5BD6 / #8B8DF7 no escuro), inclusive 100%; o pedaço em divergência
  fica branco (`--pbDiv`; preto no claro, senão some). Feito por CSS em cima do estilo inline (`.a1-bar i[style*="--acento"]`,
  `.mu-rb i[style*="--teal"]`, `.a1-ring/.mu-ring/.ct-anel` redefinem `--ok/--ag`). Divergência em número = vermelho (`--no`).
  Etiqueta "em andamento" preta, "não começou" contorno, "completo" cinza. Etiquetas de base neutras (`.a1-base`, `.base`).
- Abertura: wrapper de `hsCineHtml` troca os verde-água por branco/cinza (o quadro da bússola vira ícone preto); fundo, nome,
  pinos, rota e partículas seguem `--papel`/`--tinta`. Logo da barra: `grayscale` (+`invert` no escuro).
- Celular (≤ 860 px): barra de baixo `#pb-bn` (`pbBnMontar`, `html.pb-bn-on`): Início (Mural; `cfinicio` no modo simples),
  Buscar, Bipar (redondo, NexBip), Reentregas, Mais (clica no `#mb-menu`). Tela não liberada (`acTela`) fica invisível.
  Some com câmera, janela (`.fundo`) ou menu aberto. `#hs-salvar` sobe acima dela.
- Mural/Início: botão "📷 Bipar agora" (`#pb-bipar`, `data-mural-ir="operacao"`) ao lado do "Entrar no programa", só com NexBip liberado.
- Manual: Primeiros passos (Início, Menu, Barra de baixo, Cores) e Ajustes (🎨 Tema); fotos refeitas no tema claro.
- Teste novo na regressão (11.0.10): tema, cartão de tema, cor das barras, abertura sem verde-água, barra de baixo com acessos, Bipar agora.

### v11.0.09 (07/12/2026) — Só "Usuário" e "Administrador"; acessos liberados por pessoa; Manual com fotos das 3 máquinas
- Tiago: "teremos apenas Usuário e Admin, cada cadastro eu libero as funcionalidades individualmente".
- Bloco no fim do script. `S.acessos[userId]={t:[telas],a:[ações],em,por,antes}` em `s:acessos` (NUV_CAMPOS; `NUV_SO_ADMIN`;
  migração `2026-12-07-001` põe `s:acessos` no `hs_chave_admin`). Sem acesso gravado: `AC_PADRAO[acCargoAntigo()]` = foto do
  que o cargo antigo dava (tirada com as regras antigas no carregamento) → ninguém perde nem ganha. `s:cargos` não foi mexido.
- `AC_TELAS` (17 telas), `AC_ACOES` (baixa, editarnf, gestao, avisos, mural, ajustes_todos, simples), `AC_SO_ADM` (usuarios,
  cadastros, correcao, backups). `acDe`, `acMeu`, `acPode`, `acTela`. Admin (`nvAdmin`) e sem login: tudo.
- As regras antigas viraram perguntas ao acesso: `cargoPodeVer`→`acTela`; `cargoMeu` = admin | 'lider' (tem gestao, para o
  `cargoCompleto` continuar valendo) | 'acesso'; `cfAtivo`=simples; `cfTravado`=!baixa; `hsAvisoSemCargo`=!avisos; `nePode`=editarnf;
  `rotAtivo`/`admAtivo`=false; `CARGO_TELAS.conferente` virou getter (telas liberadas). `irPara` manda tela não liberada para a
  inicial; `permVerificar` só com NexBip; Ajustes/Mural pela metade via `html[data-ac-aj|data-ac-mu]` (+ `admAjustes`/`admMural`).
  Tela simples (`cfInicioDesenhar`): um cartão por tela liberada.
- Cadastros → Usuários: coluna "Perfil e acessos" com botão **Acessos (N telas + M)** → `acAbrir` (só admin, não no próprio).
  Criar usuário: Perfil Usuário/Administrador; ao criar Usuário grava `AC_PADRAO.novo` e abre a janela de Acessos.
- Manual: seção "Usuários e acessos" (era Cargos) e Cadastros reescritos; textos sem cargo. Fotos novas das 14 telas nas 3
  máquinas (`v11-*`, `v11-*-tab`, `v11-*-cel`; `manImgK` escolhe pelo aparelho) em `a/manual.js` (`VERS['manual.js']='5'`).
  Roteiro das fotos: dados inventados (nada real — repositório público).
- Testes: os antigos de cargo agora conferem o `AC_PADRAO`; teste novo 11.0.09 (janela, menu, telas, ações, padrão do NexConf).

### v11.0.08 (04/12/2026) — Editar a NF na Conferência total (botão direito)
- Tiago: "na aba Conferência, clicar com o botão direito e abrir um modo edição da NF, onde posso alterar volumetria e cidade".
- `neAchar` acha NF/pedido da linha clicada (tabela com colunas NF/Pedido, ou texto "NF 123" da linha): vale na janela do
  romaneio (`opRomLista`, que agora marca `.fundo[data-rom-id]`), na busca (`.ct-r`) e nas listas dos quadros.
- `neAbrir`: janela `#ne-fundo` com Volumes, Cidade (lista das cidades da UF, `acharCidade` corrige o nome) e UF. Muda a nota
  em todos os romaneios de hoje onde ela aparece; guarda o antigo em `x._ed` (últimas 20: em, por, de, para) + `nexLog`;
  `salvar()` (sobe o rom:) + `rbGuardar` (banco de romaneios) + redesenha e reabre a janela do romaneio.
- Computador: `contextmenu`. Tablet/celular: segurar o dedo 0,6 s (`touchstart` + timer; o clique que vem junto é engolido).
- Só Líder/Supervisor/Admin (`nePode`); outros cargos ficam com o menu normal do navegador. Manual (Conferência total): passo
  "Editar a nota". Teste novo na regressão.

### v11.0.07 (03/12/2026) — Ranking por notas conferidas, sem repetidos, no topo do Painel
- Tiago: "duplicados não entra na soma, e sim quantas notas foram conferidas"; "o ranking é por conferência de notas, não por
  tempo"; "deixar no topo, abaixo da porcentagem do dia".
- `rnkCalc` novo: por pessoa, conta caixas únicas (nota = NF ou pedido + volume). Bipe repetido da mesma caixa NÃO soma e vira
  Problema (o repetido sobe ao banco como "ok", sem a marca dup — por isso o antigo mostrava 0 problemas). Ordem: notas conferidas.
  `rnkBipes` busca também `vol`. `rnkRender` novo: # | Conferente | Notas conferidas (barra) | Volumes | Horário | Problemas;
  fica logo depois do quadro "Conferência do dia" (`#gs-corpo > .gs-box` 1º). No celular: #, nome, notas e "Prob.".
- Manual (Painel): texto do ranking atualizado. Teste novo na regressão.

### v11.0.06 (03/12/2026) — Manual em dia + regra "toda alteração atualiza o Manual"
- Manual: "Reentregas detectadas" com volumes e valor, uma janela por vez, só Líder/Admin; Cargos ganhou "Avisos automáticos".
- Regra nova (Tiago, 03/12): toda alteração ou item novo atualiza o Manual na mesma versão (CLAUDE.md e passo 3a do ritual).

### v11.0.05 (03/12/2026) — Health Path (KM e frete) escondido no Ctrl+D
- Pedido do Tiago (passagem escrita na conversa do Health Path). Sem botão em lugar nenhum; só no COMPUTADOR
  (`hpComputador`: pointer fine, sem coarse, largura ≥ 1024) e só com login (`hsLoginOk`).
- `hpAbrir`/`hpFechar`: janela `#hp-flut` com iframe de `/Health-Path/` (repositório próprio thekingtiago4-bot/Health-Path,
  mesmo site → mesmo localStorage; a CSP `default-src 'self'` já cobre). Fechar só esconde (a lista "Rotas calculadas" fica viva)
  e devolve o foco ao Health Search (senão o próximo Ctrl+D cai no iframe escondido). Esc, ✕, clicar fora e Ctrl+D fecham;
  o iframe manda `{hp:'fechar'}` (Esc/Ctrl+D dentro dele) e recebe `{hp:'foco'}`. `ATALHO_PROIBIDO` + 'Ctrl+D'.
- (SUBSTITUÍDO na v11.0.18: a planilha agora fica na tabela hs_hp_planilha, só para quem tem o acesso — ver v11.0.18.)
- REGRA DE OURO do Health Path: a faixa de cálculo por motorista é segredo. A planilha fica só no localStorage "hp:cad"
  do computador do Tiago. NUNCA copiar para hs_sync/Supabase nem para o GitHub, nem mostrar em tela/console.

### v11.0.04 (03/12/2026) — avisos só para Líder/Admin; janela de reentregas não abre em dobro
- `hsAvisoSemCargo()` agora é "não é lider/supervisor/admin": janela "Reentregas detectadas", aviso de feriados, item de reentrega
  e feriado no sino e notificação do aparelho só para Líder e Administrador (Administrativo, NexConf e Roteirizador não veem).
- Janela em dobro: a checagem "já está aberta" olhava só a 1ª `.fundo .modal h2`; com outra janela na frente abria de novo, e
  sino/Correção/"Abrir as sem motivo" abriam sem checar. Agora `reJanelasAbertas()` + wrapper de `nexAbrirSuspeitas` (uma por vez)
  e, ao clicar Confirmar/Depois, as cópias velhas fecham. Teste novo na regressão (abre 1, confirma, sobra 0).

### v11.0.03 (02/12/2026) — URGENTE: NexBip volta à câmera de antes
- Tiago: "tá travando, tem que ficar saindo da câmera, não bipa a etiqueta… a câmera que tava antes tava boa".
- RETIRADO o bloco da v10.6.84 (CAMZ/camzAplicar): zoom 2× ao abrir, troca para 2560 px e leitura alternada com recorte do
  centro ampliado (canvas de até 1600 px a cada 2 quadros). Pesava no celular e o 2× desfocava etiqueta de perto.
  Cópia do bloco retirado só no scratchpad da sessão. Não voltar com zoom automático sem teste em aparelho de verdade.
- Dentro da câmera (`#op-cam`) o `bipFlash` só pisca a borda: o ícone grande não tapa mais a mira.
- Manual: tirado o passo "Zoom da câmera"; "Cores e sons" explica a borda na câmera.

### v11.0.02 (02/12/2026) — cargo Administrativo no lugar de Conferente; janela de reentregas com Vol. e Valor; 5 bipes da NF 762364
- Bloco no fim do script: `CARGOS` = administrativo, nexconf, lider, admin, roteirizador. `cargoDe` lê "conferente"/"usuario"/sem cargo
  como `administrativo` (o s:cargos não é regravado: nada se perde). `ADM_TELAS` = reentregas, divergencias, geo, checklist, ajustes
  (+ Mural e ⋯ Mais). `admAtivo`, `admAjustes` (só Trocar senha, Ordem dos títulos, Teclas de atalho) e `admMural` (só resumo de cima,
  Divergências abertas, Reentregas de hoje e Feriados, sem o botão de cadastrar feriado). Tela inicial: Reentregas. Sem janela da câmera.
  CSS `html[data-cargo="administrativo"] .adm-off`. As chaves internas `CARGO_TELAS.conferente`/`cfAtivo` continuam valendo para o NexConf.
- `navGruposVazios()` (no `cargoAplicar`): título de grupo do menu sem tela liberada some, para qualquer cargo.
- `nexAbrirSuspeitas`: colunas Vol. (`volNum(row.vol)`) e Valor (`reValorDe(row)`), as mesmas contas da tela de Reentregas.
  Tablet (701–1180 px) com campos estreitos; celular (até 700 px) em cartões.
- SQL `2026-12-02-006-tirar-bipes-nf-762364.sql` (autorizado pelo Tiago): cópia em hs_versoes e apaga só se achar exatamente os 5 bipes.
- Daqui para frente (Tiago, 02/12): toda mudança vale para PC, tablet e celular, e é testada nos três.

### v11.0.01 (02/12/2026) — avisos de feriado e de reentrega só depois do login; nunca para NexConf/Roteirizador
- Bloco no fim do script: `hsLoginOk()` (modo local libera; na nuvem exige `NV.user`+`NV.perfil`, tela `#nv-tela` e `#intro` fora da vista),
  `hsAvisoSemCargo()` (nexconf/roteirizador) e `hsAvisoPode()`. Wrappers: `avisoDiario` e `reAvisarPopup` só abrem com `hsAvisoPode()`;
  `nexAvisos` tira o item de reentrega (`acao:'sus'`) e de feriado para esses cargos; `notifVarrer` (notificação do aparelho) espera o login.
- Um vigia de 1,5 s mostra o que ficou esperando assim que o login termina. Vale igual em PC, celular e tablet (mesma lógica, sem CSS).

### v11.0.00 (02/12/2026) — LANÇAMENTO (versão pedida pelo Tiago) + motivos editáveis, MAIÚSCULAS e Manual novo
- Daqui em diante a versão é `11.0.NN` (CLAUDE.md atualizado). Comparações de versão são numéricas (11.0.00 > 10.6.89;
  `hs_versao_minima` do banco segue 10.6.85).
- Motivos de divergência (`dvtHtml` novo): os cadastrados podem ser renomeados (divergências acompanham, com histórico),
  subir na ordem e excluir só sem uso; Falta/Sobra/Outro travados (nomes usados nas contas).
- MAIÚSCULAS (`motMaiusculas`): divergência e nota acrescentada depois gravam e mostram em maiúsculas; os 3 fixos só
  aparecem em maiúsculas nas listas (`<option value>` mantém o nome interno).
- Manual reescrito (`MAN.splice` no fim do script): 17 seções do app 11 (inclui Cargos, Atalhos e Dados seguros); fotos
  novas em `a/manual.js` (chaves `v11-*`, `VERS['manual.js']='4'`).

### v10.6.88 (02/12/2026) — Cargo Roteirizador
- `CARGOS.roteirizador`, `ROT_TELAS` (cfinicio, buscar, geo), `rotAtivo()`. `cfAtivo` inclui o roteirizador (tela simples);
  `cargoPodeVer`/`irPara` barram o resto; tela inicial: celular/tablet em pé `cfinicio` (só Buscar e Geolocalização),
  computador `buscar`. Sem janela de permissão da câmera (`permVerificar`, `#perm-sheet` some no `cargoAplicar`).
  Opção no cadastro de usuário (`nvCargoSelect`) e na lista (via `CARGOS`).
- Topo da tela simples (`cfTopo`) usa a logo da bússola no lugar do "H".

### v10.6.87 (02/12/2026) — Ranking por pessoa, divergências paradas, telas novas no celular
- Painel de Gestão › 🏆 Ranking (`rnkBipes`, `rnkCalc`, `rnkRender`, `#gs-rank` no wrapper de `gsMensal`): por conferente no
  dia escolhido (hoje = `OP.bipes`; outros dias lê `hs_bipagens` do banco): bipes, notas, bipes/hora (1º ao último bipe,
  mínimo 15 min), horário, problemas (dup/fora).
- Divergências paradas (`dvParadas`, > `DV_PARADA_DIAS`=3): aviso `#dvn-parada` na aba (📋 Copiar cobrança / WhatsApp,
  `dvCobrancaTxt` agrupa por origem), item no sino (`nexAvisos`, ação `dvparadas`) e destaque no quadro do Mural.
- Celular: `a1Montar`, `dvnMontar` e `dvEscolha` deixaram de exigir `html.rail-ic`; CSS ≤ 860 px em cartões (Conferência
  total e Divergências). Romaneios mantém os cartões do celular.

### v10.6.86 (02/12/2026) — Sons do bipe, cor ao bipar, pente fino, mapa protegido
- Sons (`SOM_PERFIS`, `somCfg` em `localStorage['healthSearch.som']`, wrapper de `opSom`): Clássico, Leitor de código,
  Suave, Alto (galpão), Só vibrar + volume; Ajustes › 🔊 (`somMontar`) com teste por resultado.
- Cor ao bipar (`bipFlash`, `BIP_COR`, wrapper de `opMostrar`): moldura + ícone grande na cor (forte/suave/desligado).
- Pente fino: `.tela` com espaço para o Salvar flutuante; `#cam-liberar` longe do sino; frase solta da Conferência some;
  Reentregas no tablet (≤1180 px sem Pedido/UF, colunas justas); tabelas largas do celular rolam para o lado.
- Migração `2026-12-02-005-geo-protegido.sql`: `hs_geo_nunca_some` — s:geo com menos regiões ou < 90% das cidades é
  recusado (fica o último mapa bom). Para tirar uma região de propósito, fazer por migração.

### v10.6.85 (02/12/2026) — LANÇAMENTO: zerar divergências e reentregas + ajustes
- Backup antes: robô de backup disparado na hora (arquivo de 02/12 05:56 UTC, enviado ao Tiago com planilha) + cópia
  permanente no banco (`hs_versoes` chave `reset:2026-12-02`). Migração `2026-12-02-004-lancamento-zerar.sql` apaga dv:/re:
  (trava `hs_sync_nao_apaga` desligada só durante o delete), limpa `s:nex.reent` e `s:reFeito`, grava `s:resetDados`
  e sobe `hs_versao_minima` para 10.6.85.
- App: `hsResetAplicar` (via `nuvAplicar('s:resetDados')` e ao abrir): apaga UMA vez por aparelho (`healthSearch.resetFeito`)
  divergências, reentregas e detecções; enquanto não aplicou, não aceita dv:/re: vindos da nuvem. Simulação de 2 aparelhos ok.
- Reentregas detectadas: abas Reentregas × Divergências que chegaram; "Dar baixa" desmarcado e, sem marcar, a
  divergência continua esperando. `FORA_ORI` + Diversos. Motorista padrão BASE (`RE.gravar` preenche `mot` indefinido;
  `reBaseGarantir` cria BASE no cadastro, rastreador "não").
- Conferência total: anel 156 px no computador com dica (conferido × divergência × faltando); `a1Base` VIA MINAS→MG e
  etiqueta com largura fixa. NexBip: aviso de caixas sem nota vai para junto de "Bipes" (`#op-bx2`) + "🧹 Limpar
  problemas" (apaga dup/fora do dia com `opApagarLote`). Mural até 1680 px.
- Cadastro de usuário: Conferente/NexConf/Líder/Administrador (cargo gravado em `S.cargos` após criar, `NVC.pend`).
- Cortes: botão "Atualizar a conta" (a conta já atualiza sozinha); Restaurar/Desfazer no ⋯ das Reentregas.

### v10.6.84 (02/12/2026) — Logo bússola, Gestão Logística, Agendamentos em Cadastros, Mural painel, câmera, segurança
- Logo: a bússola da abertura (anel com marcações, N/S/L/O, agulha em estrela) SEM o cabo da lupa, em tudo — `.marca`,
  favicon, `icon-192/512`, capa do Manual, `HS_LOGO_ANIM` (login, carregamento, relatórios; viewBox 44 44 312 312, origem
  das animações 200,200) e `hsCineHtml` (cabo removido). Frase "Relatórios Precisos" → "Gestão Logística" (7 lugares).
- Agendamentos: `#t-agenda` inteira vai para Cadastros › Agendamentos (sem a classe `tela`); `irPara('agenda')` desenha
  como antes e mostra dentro de Cadastros (`cad2So`). Botão Agenda some da lateral. Celular: Fora e Histórico somem do menu.
- Mural: `muPainelHtml` (`.mu-pc-w` antes de `.mural-g`): Conferência de hoje (anel, `opPorRom`), Romaneios de hoje
  (mais atrasados primeiro), Divergências abertas, Reentregas de hoje; cada quadro leva à aba (`data-mural-ir`).
- Câmera (`CAMZ`, wrapper de `opCamAbrir`): zoom da câmera quando existe (2× de início; botão 🔍 1×/2×/3×, guarda em
  `healthSearch.camZoom`); sem zoom, `OP.det` alterna o quadro inteiro com o centro ampliado (e o 🔍 amplia a imagem);
  resolução até 2560×1440 quando a câmera aguenta.
- Segurança: migração `2026-12-02-003` (anon sem permissão em tabelas; sem TRUNCATE/REFERENCES/TRIGGER para anon e
  authenticated; funções security definer só para logados, menos `hs_email_por_usuario`). `hsLimparHtml` limpa o texto de
  `confirmar`/`simNao` (nomes do banco não rodam código); `e.por` escapado no histórico; `theme-color` único.

### v10.6.83 (02/12/2026) — Reentregas enxuta, Cadastros juntos, Feriados no Mural, Manual Ctrl+M, Ctrl+V geral
- Reentregas (`re2Bar`, `re2Menu`, `re2Aviso`): barra `#re2-bar` com Lançamentos/Painel, `‹ dia ›` (`re2Ir`; tocar na data
  abre `#re2-cal`, cria o dia se não existir) e ⋯ (Imprimir/Planilha perguntam dia×mês em `re2Abrangencia`, Novo dia,
  Backup, Restaurar, Api-Key, Apagar dia — clicam nos botões antigos escondidos). `.re-topo`, `#re-ord` e `p.sub` somem;
  `#re-diag` vira uma linha só (some se não há nada a lançar). `#re-tot` em quadros.
- Cadastros (`CAD2`, `cad2Montar`, `cad2Mostrar`): menu à esquerda; `#cad-corpo`, `#re-motivos`, `#rb-motivos` e a seção
  `#t-usuarios` inteira (sem a classe `tela`) são movidos para cá. Motivos de divergência: `S.dvTipos` (sincroniza; base
  fixa `DV_TIPOS_BASE`; `dvTiposAplicar` muta `DV_TIPOS`). Migração `2026-12-01-006` põe `s:dvTipos` na trava dos motivos.
  `irPara('usuarios')` abre Cadastros › Usuários. Botão Usuários some da lateral.
- Feriados: `ferMuralHtml`/`ferMuralLista` (3/7/15/30/60 dias, `healthSearch.ferMural`); Mural mostra só `.mu-vis`
  (Feriados + Agendados que seguem rota) em `.mural-g.mu-g2`. Botão Feriados some da lateral (a tela abre pelo Mural).
- Manual: `manFlutAbrir`/`manFlutFechar` (Ctrl+M, Esc), `#t-manual.man-flut`; atalho em Ajustes (`#aj-manual`); seção
  `atalhos` no `MAN`; botão Manual some da lateral. Ajustes: quadro de Tema escondido (tema único).
- Ctrl+V geral (`cvTabela`, `cvNum`): fora de campo, reordena a tabela visível (A–Z → valor → volumes → como veio);
  Reentregas mantém a ordem própria. Toast escuro; capa do Manual com a logo nova.

### v10.6.82 (01/12/2026) — Aparência Grafite + logo lupa com agulha
- Escolha do Tiago: opção C (Grafite) + logo 3 (lupa com agulha). Bloco `#hs-grafite`: as variáveis de cor (`--papel`,
  `--sup`, `--teal`…) valem para todos (`:root`, claro e escuro); `aplicarTema` fixa `data-tema="escuro"`; `#bt-tema` some.
- Logo nova: `.marca img` (barra/celular), favicon, `icon-192.png`/`icon-512.png` (maskable), `manifest.webmanifest`
  (#111315), `<meta name="theme-color">`. `HS_LOGO_ANIM` virou lupa (mesmas classes → mesma animação; origem 52,52).
- Abertura `hsCineHtml`: mesma animação, cores Grafite e cabo da lupa (`hc-card`). Mural (`.mu-hero`), capa do manual
  e `#nv-tela` sem o degradê verde antigo.

### v10.6.81 (01/12/2026) — NF × pedido pergunta; Desempenho no Painel; nome Health Search
- `opAmbiguo(num)` + wrapper de `opLer`: número solto que é NF de uma nota E pedido de outra (romaneios do dia)
  abre "Qual nota é essa?" (NF ou Pedido → NF tal). `PED<número>` em `opInterpretar` força pedido (`NF<número>` já forçava NF).
  Caso real: 01/12 10:23 a câmera leu 755767 e contou as 5 caixas da NF 762364 (pedido 755767).
- Aba Relatórios não tem botão no menu desde a v10.0.1: o "📈 Desempenho da conferência" entra no Painel de Gestão
  (wrapper de `gsMensal`, `#gs-desemp`, botão `data-ds-abrir`).
- Relatórios (Desempenho, Divergências, Reentregas, Excel e cabeçalhos) passam a sair com o nome Health Search.
- Migração `2026-12-01-004-corrigir-baixas-manuais.sql`: 16 baixas da NF 753399 que estavam na NF 760111 voltaram para
  a 753399 (cópia antes em hs_versoes, tipo `corrigido`). As 7 da 755767 já tinham sido refeitas certas no app.

### v10.6.80 (01/12/2026) — Relatório de desempenho da conferência
- `dsDias(de,ate)` monta um registro por dia a partir de `S.gsSnap` (tn, fn, pct, dn, tv, roms, bipes) +
  reentregas do dia (`RE.ler().dias`). `dsResumo` soma o período, `dsTend` calcula a tendência (mínimos quadrados).
- `dsHTML`: relatório no padrão dos relatórios do app (Health Search) (mesmo cabeçalho, cores e rodapé de `dvrHTML`), com 6 números e
  comparação com o período anterior do mesmo tamanho (`dsSeta`), texto de tendência, gráficos em SVG (`dsLinha` para
  a % de conferência com a reta de tendência; `dsBarras` para a % de divergência e as reentregas) e tabela por dia.
- `dsJanela`: escolhe o período (este mês, mês passado, 30/90 dias, este ano, datas) e gera PDF ou Excel (`dsCSV`).
  Entra como o primeiro item da aba Relatórios e substitui o antigo "Conferência · relatório diário" (`confRelTela`).

### v10.6.79 (01/12/2026) — Divergências com cara nova
- Bloco `DVN` (só com `html.rail-ic`; celular igual): `dvnMontar` desenha `#dvn` (4 números, chips Abertas/Apareceram/
  Resolvidas/Todas, período `dvnPeriodo` — tudo/este mês/mês passado/escolher mês/de-até, filtro, Excel) e esconde
  `#dv-cards`, `.barra` e `#dv-lista` (ficam no DOM: `dvnAcao` clica nos botões antigos `data-dv`).
- Obs. com `dvnQtdTxt` ("Faltam 02 de 07"; total por `dvnTot`: d.tot → romaneio → Banco). Valor por `dvnValor`.
- Baixa = `dvnBaixa` → `dvBaixaPeloBipe` (pergunta quantas chegaram, X de N). `dvEscolha` no computador vira o aviso
  `#dvn-match` na própria tela (Enter = Dar baixa). O wrapper novo de `dvBipar` manda a baixa para `dvnBaixa`.
- Admin: "Editar em lista" (`dvnEditar`): cada campo grava na hora, entra no histórico ("Corrigida na lista…"),
  `dvnHist` mostra o histórico. Menu ⋯ (`dvnMenu`): editar no formulário, resolver com observação, reabrir, apagar.
- Preferência do filtro em `localStorage['healthSearch.dvn']`.

### v10.6.78 (01/12/2026) — Dados para sempre
- Migração `2026-12-01-003-dados-para-sempre.sql`:
  - `hs_sync_diario` (AFTER UPDATE): o valor de ANTES vai para `hs_versoes` tipo `diario`. Se tirou item (`hs_perdeu`),
    guarda sempre; senão, no máximo 1 a cada 30 min (6 h acima de 50 KB). Vale para s:, re:, dv:, rom:, rel:, nxh:, nxp:, xml:.
  - `hs_motivos_nunca_somem`: `s:motivos2` (.l) e `s:foraMotivos` — motivo que some volta, menos o anotado em
    `s:listaTirados.motivos2/.foraMotivos` (chave `hs_txt_k`; valor `volta:…` = recadastrado, volta a ser protegido).
  - `hs_s_nunca_apaga`: chave s: não fica apagada/vazia. `hs_sync_nao_apaga`: DELETE de s: e re: recusado.
  - `hs_limpar_antigos` só apaga bkp:/ap:. `hs_versoes_trava` sem exceção nenhuma.
  - Devolveu os motivos da nota acrescentada depois que sumiram em 30/11 (fonte: snaps em hs_versoes).
- App: `hsTxtK`, `hsMotTirar`, `hsMotVolta` nos botões Excluir/renomear/limpar/fábrica dos dois cadastros de motivos.
  `nuvSinc` sobe primeiro os registros de exclusão (listaTirados/reTirados/ckApagados) e, depois de subir s:/re:,
  relê do banco e fica com a versão que o banco guardou (marca = o que ficou no aparelho → sem laço).
- Simulação de dois aparelhos (sumiço acidental volta, exclusão no botão sai dos dois, 0 gravação parada).

### v10.6.77 (01/12/2026) — Divergências: baixa na hora; cidades tiradas; tablet
- `simCidLista`: sem pesquisa, a lista de cidades avulsas mostra só as já tiradas.
- `dvEscolha` + wrapper de `dvBipar`: pedido/NF que bate com divergência aberta pergunta
  "Dar baixa agora" (clica no `data-dv="resolver"`) ou "Atualizar a divergência" (`__dvSemPergunta`).
- Bloco de CSS para telas até 1280 px (tablet deitado): A1 com 3 números por linha, B2 sem a coluna
  Arquivos e, até 1180 px, ações da B2 viram ícones (👁 ✏️ 📊 🗑, com `title`); Simulação em uma coluna.

### v10.6.76 (01/12/2026) — Romaneios: totais no topo, Simulação limpa
- `b2Topo`: #tot-box e #rom-criar-bar antes de #rom-b2 (computador). `#sim-pn` em 2 colunas (opções em pílulas + cidades à
  esquerda; resumo, agendamentos e cenários à direita), texto explicativo escondido. Só `html.rail-ic`.
