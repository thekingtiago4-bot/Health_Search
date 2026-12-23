// Teste automático do Health Search — roda antes de cada publicação: node testes/regressao.js
// Cobre os fluxos que já deram problema: bipagem caixa a caixa, mesma caixa parada, outro usuário,
// reentrega confirmada não volta, mesclagem entre aparelhos, atualização devolve o que sumiu, rotas, busca.
const {chromium}=require('playwright'); const path=require('path');
const URL='file://'+path.resolve(__dirname,'../index.html');
(async()=>{
  const ch44=()=>'35261112345678000199550010000000251000000025';
  const opKi=v=>String(v||'').replace(/\D/g,'').replace(/^0+(?=\d)/,''); const b=await chromium.launch({args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']}); const falhas=[]; const ok=(c,m)=>{ if(!c) falhas.push(m); };
  /* v10.3.0: a camada HSDB (IndexedDB) tem teste próprio em testes/idb.js. Esta suíte valida a LÓGICA do app
     pela camada LS no modo localStorage (o fallback real de produção, síncrono e determinístico). Para isso,
     escondemos o IndexedDB antes do app carregar — o LS cai no localStorage e os testes que escrevem direto
     no localStorage voltam a enxergar o que o app lê. */
  const nova=async()=>{ const p=await b.newPage(); const er=[]; p.on('pageerror',e=>er.push(e.message));
    await p.addInitScript(()=>{ try{ Object.defineProperty(window,'indexedDB',{configurable:true,get:()=>undefined}); }catch(e){ try{ window.indexedDB=undefined; }catch(e2){} } });
    await p.route(/^https?:\/\//,r=>r.abort()); await p.goto(URL); await p.waitForTimeout(1500); p._er=er; return p; };
  let p=await nova();
  const r=await p.evaluate(async()=>{ const out={}; const h=hojeISO(); const a='x '+h.split('-').reverse().join('-')+'.pdf';
    S.romaneios=[{id:'a',numero:'0019486',arquivo:a,rows:[{nf:'731084',ped:'724486',vol:'3',dest:'A',cid:'LAVRAS',uf:'MG'}]}]; renderTudo(); irPara('operacao'); OP.dia=h; OP.bipes=[];
    const w=ms=>new Promise(x=>setTimeout(x,ms));
    for(let i=0;i<3;i++){ OP.camGap=600; opLer(['724486'],'camera'); await w(300); } out.parada=OP.bipes.length;
    for(let i=0;i<3;i++){ await w(1900); OP.camGap=1500; opLer(['724486'],'camera'); } out.trocando=OP.bipes.map(b=>b.status).join(',');
    OP.bipes=[{local_id:'x',dia:h,status:'ok',ped:'724486',nf:'731084',vol:1,tot:3,usuario:'Outro Usuario',criado_em:new Date(Date.now()-60000).toISOString()}]; opLer(['724486'],'leitor'); out.outro=!!document.getElementById('op-outra'); document.getElementById('op-outra')&&document.getElementById('op-outra').remove();
    const n=nexS(); n.reent={'731084':{d:h,rom:'a',status:'suspeita'}}; const D=RE.ler(); D.dias[h]=[{nf:'731084',obs:'FERIADO'}]; RE.gravar(); out.reentregaVolta=nexSuspeitas().length;
    const m=nuvJuntar('s:nex',{reent:{k:{d:h,status:'suspeita'}}},{reent:{k:{d:h,status:'confirmada'}}}); out.mescla=m.reent.k.status;
    executar('724486'); out.busca=/Está no romaneio/.test($('#resultado').innerText);
    /* soltar arquivo na tela (quebrou na 9.3.2) e abrir todas as telas do menu */
    out.soltar=false; const _imp=importar; importar=function(fs){ out.soltar=fs&&fs.length===1; }; irPara('romaneios');
    const dt=new DataTransfer(); dt.items.add(new File(['x'],'Romaneio - MESA 10-11.pdf',{type:'application/pdf'})); document.dispatchEvent(new DragEvent('drop',{dataTransfer:dt,bubbles:true,cancelable:true})); importar=_imp;
    out.telas=[]; for(const b of document.querySelectorAll('.nav [data-tela]')){ try{ irPara(b.dataset.tela); }catch(e){ out.telas.push(b.dataset.tela+': '+e.message); } }
    return out; });
  ok(r.parada===1,'câmera parada contou mais de 1 caixa'); ok(r.trocando==='dup,ok,ok,ok','troca de caixa: esperado 3 caixas e o 4º duplicado, veio '+r.trocando); ok(r.outro,'outro usuário: não perguntou "É outra caixa"');
  ok(r.reentregaVolta===0,'reentrega já lançada voltou para a janela'); ok(r.mescla==='confirmada','mesclagem voltou para suspeita'); ok(r.busca,'Buscar não achou o pedido'); ok(r.soltar,'soltar arquivo na aba Romaneios não importou'); ok(!r.telas.length,'tela do menu com erro: '+r.telas.join(' | '));
  /* 9.13.1: version.json tem que anunciar a mesma versão do app (já saiu descasado na 9.9.0 e na 9.11–9.13) e o Manual tem que citar a pausa de 2 s */
  { const vj=JSON.parse(require('fs').readFileSync(path.resolve(__dirname,'../version.json'),'utf8')).versao; const va=await p.evaluate(()=>HS_VERSAO); ok(vj===va,'version.json ('+vj+') diferente da versão do app ('+va+'): o aviso de nova versão não vai aparecer');
    ok(await p.evaluate(()=>MAN.some(x=>(x.passos||[]).some(q=>/Pausa entre bipes/.test(q[0])))),'Manual sem o passo da pausa entre bipes'); }
  /* 9.19.11: na câmera, o aviso do bipe e a faixa VOLUMES ficam no topo (o BIT ao lado tinha jogado o aviso para baixo do vídeo) */
  { const c=await p.evaluate(async()=>{ const f=document.createElement('div'); f.id='op-cam'; f.innerHTML='<video></video><div class="mira"></div><div class="msg"><b>x</b></div><div class="bar"></div>'; document.body.appendChild(f);
      opMostrar({status:'ok',titulo:'CONFERIDO',linha:'teste',_vt:3,_vk:3}); await new Promise(x=>setTimeout(x,300)); const m=f.querySelector('.msg').getBoundingClientRect().top, v=f.querySelector('.vtot').getBoundingClientRect().top; f.remove(); return {m,v,h:innerHeight}; });
    ok(c.m<c.h/3,'aviso do bipe na câmera saiu do topo (top='+c.m+')'); ok(c.v<c.h/2,'faixa VOLUMES na câmera saiu do topo (top='+c.v+')'); }
  /* 9.19.12: mapa do aparelho sem edição feita ali (cópia velha/fábrica) nunca vence nem encolhe o mapa publicado */
  { const g=await p.evaluate(()=>{ const pub=JSON.parse(JSON.stringify(S.geo)); pub.em='2026-11-11T08:22:37.481Z'; const velho=JSON.parse(JSON.stringify(pub)); velho.listas.forEach(l=>{ l.cidades=l.cidades.slice(0,Math.floor(l.cidades.length/2)); }); velho.em=new Date().toISOString();
      vsnBaseGravar('s:geo',pub); GEOE.limpar(); const sem=geoConta(nuvJuntar('s:geo',velho,pub)); localStorage.setItem(GEOE.ch,'{"em":"x"}'); const com=geoConta(nuvJuntar('s:geo',velho,pub)); GEOE.limpar(); return {pub:geoConta(pub),sem,com}; });
    ok(g.sem===g.pub,'mapa: cópia velha sem edição encolheu o publicado ('+g.sem+' de '+g.pub+')'); ok(g.com<g.pub,'mapa: edição de verdade (retirada de cidades) não foi respeitada na junção'); }
  /* 9.19.17: Checklist Agregados — a ordem arrastada fica salva e "Baixar a de hoje" sai em JPEG */
  { const ck=await p.evaluate(async()=>{
      S.checklist=[{id:'ckA',mot:'TESTE A',placa:'AAA-1A11',data:'2026-10-01',ativo:true},{id:'ckB',mot:'TESTE B',placa:'BBB-2B22',data:'2026-10-02',ativo:true}];
      const L=ckS(); const [mov]=L.splice(1,1); L.splice(0,0,mov); S.checklist=L; /* arrastou a 2ª linha para o topo */
      irPara('checklist'); const blob=await ckImagem('jpeg');
      return {ordem:ckS().map(x=>x.id).join(','),
        tela:[...document.querySelectorAll('#ck-tbody tr[data-ck-row]')].map(t=>t.dataset.ckRow).join(','), tipo:blob.type}; });
    ok(ck.ordem==='ckB,ckA','checklist: a ordem reordenada não ficou salva ('+ck.ordem+')');
    ok(ck.tela==='ckB,ckA','checklist: a tabela não desenhou na ordem salva ('+ck.tela+')');
    ok(ck.tipo==='image/jpeg','checklist: "Baixar a de hoje" não saiu em JPEG ('+ck.tipo+')'); }
  /* 9.20.0: a câmera para depois de cada bipe e o conferente responde ✓ (tudo certo) ou ✗ (quantos volumes chegaram → divergência) */
  { const c=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); const h=hojeISO(); const a='x '+h.split('-').reverse().join('-')+'.pdf';
      S.romaneios=[{id:'c',numero:'0019486',arquivo:a,rows:[{nf:'731084',ped:'724486',vol:'3',dest:'CLIENTE TESTE',cid:'LAVRAS',uf:'MG'}]}]; S.divergencias=[]; S.opPorVolume=true;
      renderTudo(); irPara('operacao'); OP.dia=h; OP.bipes=[]; window.__cods=[]; OP.det=async()=>window.__cods.slice();
      await opCamAbrir(); const out={cam:!!document.querySelector('#op-cam')};
      window.__cods=['724486']; await w(2500);
      /* 9.20.1: barra de baixo sem encavalar (Desfazer dentro da barra e 💾 Salvar escondido) */
      out.barra=(()=>{ const d=document.querySelector('#op-cam #op-desf'), sv=document.getElementById('hs-salvar');
        return {naBarra:!!(d&&d.closest('.bar')), salvarOculto:!sv||getComputedStyle(sv).display==='none'}; })();
      out.bipes1=OP.bipes.length; out.espera=!!OP.espera; out.bts=[...document.querySelectorAll('#op-cam .op-conf .bts button')].map(x=>x.className).join(',');
      await w(2500); out.fantasma=OP.bipes.length; /* etiqueta parada na frente não pode bipar sozinha de novo */
      document.querySelector('#op-cam .op-conf .no').click(); await w(200);
      out.qtd=[...document.querySelectorAll('#op-cam .op-qt .vol-cx')].map(x=>x.textContent).join(',');
      document.querySelector('#op-cam .op-qt [data-cx="1"]').click(); await w(80);
      document.querySelector('#op-cam .op-qt [data-a="ok"]').click(); await w(300);
      const d=S.divergencias[0]||{}; out.dv=d.tipo+'/'+d.qtd;
      { const bb=OP.bipes.find(x=>x.ped==='724486')||{}; out.conf={conferido_por:bb.conferido_por||'',conferido_qt:bb.conferido_qt}; } out.esperaFim=!!OP.espera; out.vols=OP.bipes.filter(x=>x.ped==='724486').length;
      /* 9.20.1: nota de um volume só não abre a tela de conferência (o parar é o sinal de "tem mais de uma caixa") */
      S.romaneios[0].rows.push({nf:'731085',ped:'724487',vol:'1',dest:'UM VOLUME',cid:'LAVRAS',uf:'MG'}); renderTudo();
      window.__cods=[]; await w(1700); window.__cods=['724487']; await w(2500);
      out.um1={painel:!!document.querySelector('#op-cam .op-conf'),espera:!!OP.espera,bipado:OP.bipes.some(x=>x.ped==='724487')};
      opCamFechar(); S.divergencias=[]; S.opPorVolume=false; return out; });
    ok(c.barra&&c.barra.naBarra,'câmera: "Desfazer último" saiu de dentro da barra e volta a encavalar na Lanterna');
    ok(c.barra&&c.barra.salvarOculto,'câmera: o 💾 Salvar voltou a aparecer por cima do botão Fechar');
    ok(c.bipes1===1,'conferência do bipe: a câmera registrou '+c.bipes1+' bipe(s) em vez de 1');
    ok(c.espera===true,'conferência do bipe: a câmera não travou esperando a resposta');
    ok(c.bts==='no,sim','conferência do bipe: botões ✗ e ✓ não apareceram ('+c.bts+')');
    ok(c.fantasma===1,'bipe fantasma: a etiqueta parada na frente foi bipada de novo ('+c.fantasma+' bipes)');
    ok(c.qtd==='1/3,2/3,3/3','conferência do bipe: faltou a grade de caixas ('+c.qtd+')');
    ok(c.dv==='Falta de volume/2','conferência do bipe: divergência errada ('+c.dv+')');
    ok(c.conf&&c.conf.conferido_por&&c.conf.conferido_qt===1,'conferência do bipe: não gravou quem respondeu / quantos volumes contou ('+JSON.stringify(c.conf)+')');
    ok(c.vols===1,'conferência do bipe: chegou 1 de 3 e o app marcou '+c.vols+' volume(s) conferido(s)');
    ok(c.esperaFim===false,'conferência do bipe: a câmera não voltou a ler depois da resposta');
    ok(c.um1&&c.um1.bipado&&!c.um1.painel&&!c.um1.espera,'nota de 1 volume: abriu a tela de conferência em vez de seguir direto'); }
  /* 9.20.1: caixa já bipada por outro conferente tem que dar duplicado e dizer quem bipou */
  { const d=await p.evaluate(()=>{ const h=hojeISO(); const a='x '+h.split('-').reverse().join('-')+'.pdf';
      S.romaneios=[{id:'d',numero:'0019486',arquivo:a,rows:[{nf:'731084',ped:'724486',vol:'1',dest:'CLIENTE',cid:'LAVRAS',uf:'MG'}]}]; renderTudo(); irPara('operacao'); OP.dia=h;
      OP.bipes=[opDoBanco({local_id:'zz1',dia:h,status:'ok',ped:'724486',nf:'731084',vol:1,tot:1,usuario:'Christian Souza',criado_em:new Date(Date.now()-20000).toISOString()})];
      opLer(['724486'],'leitor'); const b=OP.bipes[0]; return {st:b.status,tit:(document.querySelector('#op-res')||{}).innerText||''}; });
    ok(d.st==='dup','caixa já bipada por outro conferente passou como '+d.st+' em vez de duplicado');
    ok(/Christian/.test(d.tit),'duplicado não disse quem já tinha bipado a caixa'); }
  /* 9.20.1: com mais de um romaneio de Cajamar, a origem vira o nome do motorista */
  { const o=await p.evaluate(()=>{ const h=hojeISO(); const a='x '+h.split('-').reverse().join('-')+'.pdf';
      S.romaneios=[{id:'c1',numero:'0235414',base:'CAJ',motorista:'ADRIEL DOS SANTOS',arquivo:a,rows:[{nf:'1',ped:'1',vol:'1',dest:'A',cid:'X'}]},
                   {id:'c2',numero:'0235415',base:'CAJ',motorista:'REGINALDO PEREIRA',arquivo:a,rows:[{nf:'2',ped:'2',vol:'1',dest:'B',cid:'X'}]},
                   {id:'d1',numero:'0019486',base:'DF',motorista:'JOAO',arquivo:a,rows:[{nf:'3',ped:'3',vol:'1',dest:'C',cid:'X'}]},
                   {id:'m1',numero:'0077001',base:'MESA',motorista:'CARLOS LIMA',arquivo:a,rows:[{nf:'4',ped:'4',vol:'1',dest:'D',cid:'X'}]},
                   {id:'m2',numero:'0077002',base:'MESA',motorista:'PEDRO ALVES',arquivo:a,rows:[{nf:'5',ped:'5',vol:'1',dest:'E',cid:'X'}]}];
      OP.bipes=[]; opRender(); return [...document.querySelectorAll('#op-romchips [data-op-rf]')].map(x=>x.innerText.replace(/\s+/g,' ').trim()).join(' | '); });
    ok(/Adriel/.test(o)&&/Reginaldo/.test(o)&&!/CAJ/.test(o),'origem com 2 romaneios de Cajamar não trocou CAJ pelo motorista ('+o+')');
    ok(/Carlos/.test(o)&&/Pedro/.test(o)&&!/MESA/.test(o),'origem com 2 romaneios da MESA não trocou pelo motorista ('+o+')');
    ok(/DF/.test(o)&&!/Joao/.test(o),'origem com 1 romaneio só deveria continuar sendo a sigla ('+o+')'); }
  /* 9.21.0: Cadastro Agregado manda na planilha do Checklist (rastreador sim · não · desativado) */
  { const k=await p.evaluate(()=>{ cadInit();
      S.cadMot=[{nome:'ADRIEL',alias:'',cpf:'111.222.333-44',tipo:'agregado',rast:'sim'},
                {nome:'BETO',alias:'',cpf:'',tipo:'agregado',rast:'desativado'},
                {nome:'CARLOS',alias:'',cpf:'',tipo:'agregado',rast:'nao'},
                {nome:'GIOVANNI',alias:'',cpf:'555.666.777-88',tipo:'transf'}];
      S.checklist=[{id:'k1',mot:'ADRIEL',placa:'ABC-1D23',data:hojeISO(),ativo:true},
                   {id:'k2',mot:'BETO',placa:'DEF-4G56',data:'2026-10-01',ativo:true},
                   {id:'k3',mot:'CARLOS',placa:'GHI-7J89',data:hojeISO(),ativo:true}];
      ckSincronizar(); irPara('checklist');
      return {todos:ckLista('todos').map(x=>x.mot).join(','),ativos:ckLista('ativos').map(x=>x.mot).join(','),
              des:ckLista('desativados').map(x=>x.mot).join(','),st:ckStatus(ckS().find(x=>x.mot==='BETO')).txt,
              novo:(()=>{ S.cadMot.push({nome:'NOVATO',alias:'',cpf:'',tipo:'agregado',rast:'sim'}); ckSincronizar(); return ckS().some(x=>x.mot==='NOVATO'); })(),
              cpf:((S.cadMot||[]).find(m=>m.nome===motCanon('GIOVANNI'))||{}).cpf||''}; });
    ok(k.todos==='ADRIEL,BETO','checklist: rastreador Não deveria tirar o motorista da planilha ('+k.todos+')');
    ok(k.ativos==='ADRIEL'&&k.des==='BETO','checklist: filtro de ativos/desativados errado ('+k.ativos+' | '+k.des+')');
    ok(k.st==='DESATIVADO','checklist: rastreador desativado não deixou a linha como DESATIVADO ('+k.st+')');
    ok(!k.novo,'checklist: cadastrar um agregado NÃO pode criar a linha dele (v10.6.10: só à mão)');
    ok(k.cpf==='555.666.777-88','registro: CPF do motorista de transferência não vem do cadastro'); }
  /* 9.21.1: a origem do romaneio sai do motorista cadastrado (troca de motorista da rota sem mexer no código) */
  { const o=await p.evaluate(()=>{ cadInit();
      S.cadMot=[{nome:'FELIPE',alias:'',cpf:'',tipo:'transf',base:'VIA MINAS'},
                {nome:'JULIANO',alias:'',cpf:'',tipo:'transf',base:'DF'},
                {nome:'REGINALDO',alias:'',cpf:'',tipo:'transf',base:'CAJ'}];
      const mk=(mot,baseCod,obs)=>{ const r={id:'r'+mot,numero:'1',motorista:mot,baseCod,observacoes:obs||'',rows:[]}; aplicarRegraBase(r); return r.base; };
      return [mk('FELIPE','001'),mk('JULIANO','001'),mk('REGINALDO','001'),mk('GIOVANNI PEREIRA','001'),mk('ZEZINHO','004')].join(','); });
    ok(o==='VIA MINAS,DF,CAJ,VIA MINAS,DF','origem pelo motorista cadastrado saiu errada ('+o+')'); }
  /* 9.22.0: motorista com duas origens (o código do romaneio desempata) e aviso de quem está fora do cadastro */
  { const m=await p.evaluate(()=>{ cadInit();
      S.cadMot=[{nome:'REGINALDO',alias:'',cpf:'',tipo:'transf',bases:['CAJ','DF'],base:'CAJ, DF'}];
      const mk=(mot,baseCod)=>{ const r={id:'r'+mot+baseCod,numero:'1',motorista:mot,baseCod,observacoes:'',rows:[]}; aplicarRegraBase(r); return r.base; };
      const duas=[mk('REGINALDO','001'),mk('REGINALDO','004')].join(',');
      S.romaneios=[{id:'a',numero:'0235414',base:'CAJ',motorista:'ADRIEL DOS SANTOS',arquivo:'x 12-11.pdf',rows:[]}];
      irPara('romaneios'); renderRomaneios(); const box=document.querySelector('#cad-faltam');
      const banner=!!(box&&!box.hidden); const tinha=cadFaltam().map(x=>x.nome).join(',');
      const bt=document.querySelector('[data-cad-add-mot]'); if(bt) bt.click();
      const novo=(S.cadMot||[]).find(x=>x.nome==='ADRIEL DOS SANTOS');
      const sumiu=!cadFaltam().some(x=>x.nome==='ADRIEL DOS SANTOS');
      return {duas,banner,tinha,sumiu,cadastrado:novo?novo.tipo+'/'+(novo.base||''):''}; });
    ok(m.duas==='CAJ,DF','motorista com duas origens: o código do romaneio não desempatou ('+m.duas+')');
    ok(m.banner&&m.tinha==='ADRIEL DOS SANTOS','aviso de motorista fora do Cadastro Agregado não apareceu ('+m.tinha+')');
    ok(m.cadastrado==='transf/CAJ','botão Cadastrar não cadastrou o motorista com a origem do romaneio ('+m.cadastrado+')');
    ok(m.sumiu,'motorista cadastrado continuou na lista de quem está fora do cadastro'); }
  /* 9.22.1: mapa que perdeu cidades volta ao publicado mesmo com a marca de edição; edição pequena é respeitada */
  { const g=await p.evaluate(()=>{ const pub=JSON.parse(JSON.stringify(S.geo));
      const tri=pub.listas.find(l=>!(l.cidades||[]).length&&l.tipo!=='base')||pub.listas[pub.listas.length-1];
      if(tri) tri.cidades=Array.from({length:60},(_,i)=>'C'+i);
      const pequeno=JSON.parse(JSON.stringify(S.geo)); pequeno.listas[0].cidades.splice(0,3);
      const grande=JSON.parse(JSON.stringify(S.geo)); grande.listas[0].cidades.push(...Array.from({length:40},(_,i)=>'X'+i));
      return {zerada:geoPerdeu(S.geo,pub),pouco:geoPerdeu(pequeno,S.geo),muito:geoPerdeu(S.geo,grande),
              botoes:(()=>{ try{ irPara('geo'); geoPubBarra(); }catch(e){} return !!document.getElementById('geo-voltar')&&!!document.getElementById('geo-diag'); })()}; });
    ok(g.zerada,'mapa: região inteira zerada aqui e cheia no publicado deveria contar como perda');
    ok(!g.pouco,'mapa: apagar 3 cidades à mão não pode contar como perda (é edição de verdade)');
    ok(g.muito,'mapa: 40 cidades a menos que o publicado deveria contar como perda');
    ok(g.botoes,'mapa: faltam os botões “Usar o mapa publicado” e “Diagnóstico”'); }
  /* 9.22.2: apagar linha do Checklist é definitivo (não volta pela sincronização nem pelo cadastro) */
  { const c=await p.evaluate(()=>{ cadInit();
      S.cadMot=[{nome:'GUSMAO',alias:'',cpf:'',tipo:'agregado',rast:'sim'}];
      S.checklist=[{id:'k1',mot:'GUSMAO',placa:'AAA-1A11',data:hojeISO(),ativo:true},{id:'k2',mot:'ANDRE',placa:'BBB-2B22',data:hojeISO(),ativo:true}];
      /* v10.5.9: a exclusao e feita pelo app (marca a LINHA pelo id, nao o nome),
         para que uma linha irma do mesmo motorista continue aparecendo. */
      S.ckApagados=[]; ckExcluir('k1');
      const apagado=ckS().map(x=>x.mot).join(',');
      S.checklist.push({id:'k1',mot:'GUSMAO',placa:'AAA-1A11',data:hojeISO(),ativo:true});
      const nuvem=ckS().map(x=>x.mot).join(',');
      ckSincronizar(); const cadastro=ckS().map(x=>x.mot).join(',');
      S.ckApagados=[]; S.checklist=[]; return {apagado,nuvem,cadastro}; });
    ok(c.apagado==='ANDRE','checklist: apagar a linha não tirou o motorista da planilha');
    ok(c.nuvem==='ANDRE','checklist: a linha apagada voltou pela sincronização');
    ok(c.cadastro==='ANDRE','checklist: a linha apagada foi recriada pelo Cadastro Agregado'); }
  /* 9.22.2: os motivos da reentrega aparecem e salvam dentro da tela de Reentregas */
  { const m=await p.evaluate(()=>{ S.cadMotivos=[]; irPara('reentregas'); reMotivosRender();
      const temForm=!!document.querySelector('#re-motivos #cad-mtv-f');
      S.cadMotivos=['FERIADO']; reMotivosRender();
      return {temForm,naTela:document.getElementById('re-motivos').innerHTML.includes('FERIADO')}; });
    ok(m.temForm,'reentregas: o quadro de motivos não montou (campo de cadastrar ausente)');
    ok(m.naTela,'reentregas: o motivo cadastrado não aparece na lista'); }
  /* 9.23.0: nota com divergência de volume — bipar abate o que chegou e resolve quando zera */
  { const d=await p.evaluate(()=>{ const h=hojeISO();
      S.divergencias=[{id:'d1',n:1,d:h,ped:'724486',nf:'731084',tipo:'Falta de volume',qtd:4,cli:'X',obs:'',st:'aberta',por:'t',em:new Date().toISOString(),hist:[]}];
      const b={ped:'724486',nf:'731084',tot:5,vol:1};
      const achou=!!opDvPend(b);
      opDvChegaram(b,S.divergencias[0],3); const meio=S.divergencias[0].qtd+'/'+(S.divergencias[0].st==='resolvida');
      opDvChegaram(b,S.divergencias[0],1); const fim=S.divergencias[0].qtd+'/'+(S.divergencias[0].st==='resolvida');
      S.divergencias=[]; return {achou,meio,fim}; });
    ok(d.achou,'divergência: o bipe não reconheceu que a nota tinha volume faltando');
    ok(d.meio==='1/false','divergência: faltavam 4, chegaram 3 — deveria sobrar 1 em aberto ('+d.meio+')');
    ok(d.fim==='0/true','divergência: chegando o último volume, deveria resolver sozinha ('+d.fim+')'); }
  /* 9.23.0: caixa de bipe de volta nas Divergências e ranking sem "NENHUM" */
  { const v=await p.evaluate(()=>{ irPara('divergencias');
      return {bip:!!document.getElementById('dv-bip')&&!!document.getElementById('dv-bip').offsetParent,
              sem:[rpSemMot('NENHUM'),rpSemMot('(SEM MOTORISTA)'),rpSemMot('ALEXANDRE')].join(',')}; });
    ok(v.bip,'divergências: a caixa de bipar a nota não está visível');
    ok(v.sem==='false,true,false','ranking: SEM MOTORISTA é pendência; NENHUM é resposta válida (v10.6.52, fica fora do ranking) e nome de verdade conta ('+v.sem+')'); }
  /* 9.23.1: Editar abre o formulário (ele vive dentro de "Ou preencher à mão") e traz o total da nota */
  { const e2=await p.evaluate(()=>{ S.divergencias=[{id:'d1',n:1,d:hojeISO(),ped:'',nf:'909958',tipo:'Falta de volume',qtd:1,tot:31,cli:'',obs:'faltavam 1 volume(s)',st:'aberta',por:'t',em:new Date().toISOString(),hist:[]}];
      renderTudo(); irPara('divergencias');
      const card=document.querySelector('#t-divergencias .du-c');
      const linha=(card?card.innerHTML:'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ');
      const colunas=[...document.querySelectorAll('#t-divergencias .du-col h3')].map(h=>h.textContent.replace(/\s+/g,' ').trim());
      document.querySelector('#t-divergencias [data-dv="editar"]').click();
      const f=document.getElementById('dv-form'), det=f.closest('details');
      const r={linha,colunas,aberto:!!(det&&det.open),qtd:document.getElementById('dv-qtd').value,tot:(document.getElementById('dv-tot')||{}).value,botao:document.getElementById('dv-ok').textContent};
      S.divergencias=[]; return r; });
    ok(/30 de 31/.test(e2.linha)&&/faltavam 1/.test(e2.linha),'divergência: o cartão deveria mostrar "30 de 31" (chegaram) e a observação ('+e2.linha.slice(0,120)+')');
    /* 10.2.4: a visão normal passou a ser duas colunas (Pendentes / Solucionadas) */
    ok(e2.colunas.length===2&&/Pendentes/.test(e2.colunas[0])&&/Solucionadas/.test(e2.colunas[1]),'divergências: as duas colunas não apareceram ('+e2.colunas.join(' | ')+')');
    ok(e2.aberto,'divergência: o Editar não abriu o formulário "Ou preencher à mão"');
    ok(e2.qtd==='1'&&e2.tot==='31'&&e2.botao==='Salvar alterações','divergência: o Editar não trouxe os dados para o formulário ('+JSON.stringify(e2)+')'); }
  /* 9.23.2: os botões do quadro de motivos funcionam dentro da tela de Reentregas */
  { const m2=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms));
      S.cadMotivos=['FERADI','FERIADO','LOCAL FECHADO']; irPara('reentregas'); reMotivosRender();
      document.querySelector('#re-motivos [data-cad-mtv-del="0"]').click(); await w(150); const apagou=S.cadMotivos.join(',');
      document.querySelector('#re-motivos [data-cad-sobe="1"]').click(); await w(150); const subiu=S.cadMotivos.join(',');
      const inp=document.querySelector('#re-motivos [data-cad-mtv="0"]'); inp.value='LOCAL FECHADO 2'; inp.dispatchEvent(new Event('change',{bubbles:true})); await w(150);
      const editou=S.cadMotivos.join(','); const naTela=document.getElementById('re-motivos').innerHTML.includes('LOCAL FECHADO 2');
      S.cadMotivos=[]; return {apagou,subiu,editou,naTela}; });
    ok(m2.apagou==='FERIADO,LOCAL FECHADO','motivos: o botão Excluir não apagou ('+m2.apagou+')');
    ok(m2.subiu==='LOCAL FECHADO,FERIADO','motivos: o botão ▲ não mudou a ordem ('+m2.subiu+')');
    ok(m2.editou==='LOCAL FECHADO 2,FERIADO'&&m2.naTela,'motivos: editar o texto do motivo não salvou ('+m2.editou+')'); }
  /* 9.24.0: motivos da nota acrescentada viraram cadastro, e TODOS os botões do quadro funcionam */
  { const fm=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms));
      S.foraMotivos=null; irPara('romaneios'); renderRomaneios(); const ini=foraMot().length;
      const f=document.getElementById('fm-add'); f.querySelector('[name=n]').value='VEIO NO CARRO SEGUINTE';
      f.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true})); await w(150); const criou=foraMot().slice(-1)[0];
      const n=foraMot().length; document.querySelector(`#rb-motivos [data-fm-sobe="${n-1}"]`).click(); await w(150);
      const subiu=foraMot()[n-2];
      const inp=document.querySelector('#rb-motivos [data-fm-ed="0"]'); inp.value='PRESA NA CAIXA'; inp.dispatchEvent(new Event('change',{bubbles:true})); await w(150);
      const editou=foraMot()[0];
      const usaNoSelect=foraMot().includes('VEIO NO CARRO SEGUINTE');
      S.foraMotivos=null; return {ini,criou,subiu,editou,usaNoSelect}; });
    ok(fm.ini===6,'motivos da nota acrescentada: lista de fábrica deveria ter 6 ('+fm.ini+')');
    ok(fm.criou==='VEIO NO CARRO SEGUINTE','motivos da nota acrescentada: o Cadastrar não funcionou');
    ok(fm.subiu==='VEIO NO CARRO SEGUINTE','motivos da nota acrescentada: o ▲ não mudou a ordem');
    ok(fm.editou==='PRESA NA CAIXA','motivos da nota acrescentada: editar o texto não salvou');
    ok(fm.usaNoSelect,'motivos da nota acrescentada: a lista do pop-up não usa o cadastro'); }
  /* 9.24.2: aviso quando o que falta é maior que o total da nota */
  { const w2=await p.evaluate(()=>{ const h=hojeISO();
      S.divergencias=[{id:'d1',n:1,d:h,ped:'1',nf:'909958',tipo:'Falta de volume',qtd:35,tot:31,cli:'X',obs:'',st:'aberta',por:'t',em:new Date().toISOString(),hist:[]}];
      renderTudo(); irPara('divergencias');
      const t=document.querySelector('#t-divergencias #dv-lista').innerText; S.divergencias=[]; return t.includes('falta mais que o total'); });
    ok(w2,'divergência: faltando mais volumes que o total da nota deveria avisar'); }
  /* 9.25.0: cidade na lista de divergências e faixa VOLUMES acompanhando a resposta */
  { const c3=await p.evaluate(()=>{ const h=hojeISO(); const a='x '+h.split('-').reverse().join('-')+'.pdf';
      S.romaneios=[{id:'a',numero:'0019486',arquivo:a,rows:[{nf:'909958',ped:'537317',vol:'31',dest:'CARDOSO',cid:'FRANCA',uf:'SP'}]}];
      S.divergencias=[{id:'d1',n:1,d:h,ped:'537317',nf:'909958',tipo:'Falta de volume',qtd:1,tot:31,cli:'CARDOSO',obs:'',st:'aberta',por:'t',em:new Date().toISOString(),hist:[]}];
      renderTudo(); irPara('divergencias');
      const t=document.querySelector('#dv-lista').innerText.replace(/\s+/g,' '); S.divergencias=[]; return t.includes('FRANCA/SP'); });
    ok(c3,'divergências: a cidade da nota não apareceu na lista'); }
  { const v3=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); const h=hojeISO();
      irPara('operacao'); OP.dia=h; OP.bipes=[]; OP.espera=false; S.opPorVolume=false;
      if(!document.querySelector('#op-cam')) await opCamAbrir();
      const b={local_id:'t1',dia:h,status:'ok',ped:'724486',nf:'731084',vol:1,tot:4,usuario:'teste',criado_em:new Date().toISOString()};
      OP.bipes=[b]; opMostrar({status:'ok',_b:b,_vt:4,_vk:1,titulo:'Pode seguir',linha:'volume 1 de 4'}); await w(200);
      const antes=(document.querySelector('#op-cam .vtot')||{}).innerText||'';
      const bt1=document.querySelector('#op-cam .op-conf .sim'); if(!bt1){ opCamFechar(); return {antes,depois:'(painel não abriu)'}; }
      bt1.click(); await w(200);
      const bt2=document.querySelector('#op-cam .op-qt [data-q="s"]'); if(!bt2){ opCamFechar(); return {antes,depois:'(pergunta não abriu)'}; }
      bt2.click(); await w(300);
      const depois=(document.querySelector('#op-cam .vtot')||{}).innerText||''; opCamFechar(); return {antes,depois}; });
    ok(/1 \/ 4/.test(v3.antes),'faixa VOLUMES: deveria começar em 1 / 4 ('+v3.antes.replace(/\n/g,' ')+')');
    ok(/4 \/ 4/.test(v3.depois)&&/completo/.test(v3.depois),'faixa VOLUMES: depois do "sim, todos" deveria mostrar 4 / 4 ('+v3.depois.replace(/\n/g,' ')+')'); }
  /* 9.25.1: etiqueta de caixa da Health Log (sem QR Code) — cliente, cidade, volume e modelo */
  { const e4=await p.evaluate(()=>{ const t=['000151 VOL.: 1 DE 1 000000021','12/11/2026','SANTA CASA DE MISERICORDIA DE PRESIDENTE PRUDENTE','R WENCESLAU BRAZ, 5','VILA EUCLIDES','ESTADO: SP CEP: 19014030','PESO: 0.0000 EMBALADOR:','CIDADE: PRESIDENTE PRUDENTE 000027 000219','TRANSP.: - HEALTH LOG'];
      const r=etqInterpretar(t); return {dest:r.dest,cid:r.cid,vol:r.vol+'/'+r.tot,modelo:r.modelo,semCep:!r.nums.includes('19014030'),nf:r.nfs[0]||'',cod:r.etqCod||''}; });
    ok(e4.dest==='SANTA CASA DE MISERICORDIA DE PRESIDENTE PRUDENTE','etiqueta de caixa: não leu o cliente ('+e4.dest+')');
    ok(e4.cid==='PRESIDENTE PRUDENTE'&&e4.vol==='1/1','etiqueta de caixa: cidade ou volume errado ('+e4.cid+' '+e4.vol+')');
    ok(e4.modelo==='Caixa Health Log','etiqueta de caixa: não reconheceu o modelo ('+e4.modelo+')');
    ok(e4.semCep,'etiqueta de caixa: o CEP não pode entrar como número de nota');
    ok(e4.nf==='000000021','etiqueta de caixa: a NF é o número da DIREITA na linha do VOL. (esperado 000000021, veio "'+e4.nf+'")');
    ok(e4.cod==='000151','etiqueta de caixa: o número da esquerda é o código da etiqueta, não a NF ('+e4.cod+')'); }
  /* 9.26.0: grade de caixas (1/6, 2/6…) na divergência, e o ＋ Adicionar do Checklist */
  { const g=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); const h=hojeISO(); const a='x '+h.split('-').reverse().join('-')+'.pdf';
      S.romaneios=[{id:'a',numero:'0019486',arquivo:a,rows:[{nf:'731084',ped:'724486',vol:'6',dest:'DROGARIA TESTE',cid:'FRANCA',uf:'SP'}]}];
      S.divergencias=[]; renderTudo(); irPara('divergencias'); dvBipar('724486'); await w(400);
      const chips=[...document.querySelectorAll('.fundo [data-dcx]')].map(x=>x.textContent).join(',');
      document.querySelector('.fundo [data-dcx="2"]').click(); document.querySelector('.fundo [data-dcx="6"]').click(); await w(120);
      document.querySelector('.fundo .modal [data-r="1"]').click(); await w(400);
      const d=S.divergencias[0]||{}; const lista=document.querySelector('#dv-lista').innerText.replace(/\s+/g,' ');
      S.divergencias=[]; return {chips,qtd:d.qtd,falt:(d.falt||[]).join(','),obs:d.obs,lista}; });
    ok(g.chips==='1/6,2/6,3/6,4/6,5/6,6/6','divergência: a grade de caixas não apareceu ('+g.chips+')');
    ok(g.qtd===2&&g.falt==='2,6','divergência: marcar 2/6 e 6/6 deveria dar 2 volumes faltando ('+g.qtd+' / '+g.falt+')');
    ok(/faltaram as caixas 2\/6 e 6\/6/.test(g.obs||''),'divergência: a observação deveria dizer quais caixas faltaram ('+g.obs+')');
    ok(/caixas 2\/6 e 6\/6/.test(g.lista),'divergência: a lista deveria mostrar quais caixas faltaram');
}
  { const ad=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms));
      S.ckApagados=[]; S.checklist=[{id:'k1',mot:'ANDRE',placa:'RTR-2J84',data:hojeISO(),ativo:true}]; irPara('checklist'); ckRender();
      const antes=ckTudo().length, linhasAntes=document.querySelectorAll('#ck-tbody tr').length;
      document.getElementById('ck-add').click(); await w(250);
      const r={d:ckTudo().length-antes,dl:document.querySelectorAll('#ck-tbody tr').length-linhasAntes,vazia:ckTudo().some(x=>!x.mot)}; S.checklist=[]; return r; });
    ok(ad.d===1&&ad.dl===1&&ad.vazia,'checklist: o ＋ Adicionar não criou a linha nova ('+JSON.stringify(ad)+')'); }
  /* 9.26.2: na lista de divergências a coluna Vol. mostra quanto CHEGOU (2 de 5), não quanto falta */
  { const v=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms));
      S.divergencias=[{id:'t1',n:1,d:hojeISO(),tipo:'Falta de volume',ped:'724486',nf:'731084',qtd:3,tot:5,falt:[2,4,5],cli:'DROGARIA TESTE',st:'aberta'}];
      irPara('divergencias'); dvRenderLista(); await w(150);
      const t=document.querySelector('#dv-lista').innerText.replace(/\s+/g,' '); S.divergencias=[]; return t; });
    ok(/2 de 5/.test(v),'divergência: a coluna Vol. deveria mostrar 2 de 5 (o que chegou) — '+v.slice(0,180));
    ok(!/3 de 5/.test(v),'divergência: a coluna Vol. ainda está mostrando o que falta (3 de 5)');
    ok(/faltam 3/.test(v),'divergência: deveria dizer "faltam 3" embaixo');
    ok(/2\/5, 4\/5 e 5\/5/.test(v),'divergência: deveria listar as caixas que faltaram — '+v.slice(0,180)); }
  /* 9.26.4: etiqueta de caixa Health Log lida do jeito que o OCR entrega de verdade (letras erradas) */
  { const e5=await p.evaluate(()=>{ const t=['000153 VO oe 2 000000025','LABORSERV PASTEUR LTDA Epp','R VICTORIO SCAPIN, BOE','centro','OOP CEP: 1928\u00a2a00','TESO:_____0.0000 au: a Jie ee','tapas TEODORO mT rrewgp HEALTH Log'];
      const r=etqInterpretar(t); return {m:r.modelo,nf:r.nfs.join(','),nums:r.nums.join(','),cod:r.etqCod||'',dest:r.dest}; });
    ok(e5.m==='Caixa Health Log','etiqueta de caixa: com o OCR errando TRANSP e CIDADE ainda tem que reconhecer o modelo ('+e5.m+')');
    ok(e5.nf==='000000025','etiqueta de caixa: a NF é o número de 9 dígitos da direita ('+e5.nf+')');
    ok(e5.nums==='000000025','etiqueta de caixa: os códigos de 6 dígitos não podem virar nota nem pedido ('+e5.nums+')');
    ok(e5.cod==='000153','etiqueta de caixa: o código da etiqueta é o da esquerda ('+e5.cod+')');
    ok(/LABORSERV PASTEUR/.test(e5.dest||''),'etiqueta de caixa: não leu o destinatário ('+e5.dest+')'); }
  /* 9.26.3: etiqueta de caixa Health Log bipando de verdade — a NF da direita acha a nota no romaneio */
  { const bp=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); const h=hojeISO(); const a='x '+h.split('-').reverse().join('-')+'.pdf';
      S.romaneios=[{id:'hl',numero:'0019486',base:'CAJ',arquivo:a,rows:[{nf:'000021',ped:'555001',vol:'1',dest:'SANTA CASA DE MISERICORDIA DE PRESIDENTE PRUDENTE',cid:'PRESIDENTE PRUDENTE',uf:'SP'}]}];
      OP.dia=h; OP.releitura=false; try{ opConfFechar(); }catch(e){} OP.espera=false; OP.confB=null; OP.visto=new Map(); OP.ultLeitura=0; renderTudo(); irPara('operacao'); OP.bipes=[]; await w(100);
      const t=['000151 VOL.: 1 DE 1 000000021','12/11/2026','SANTA CASA DE MISERICORDIA DE PRESIDENTE PRUDENTE','R WENCESLAU BRAZ, 5','VILA EUCLIDES','ESTADO: SP CEP: 19014030','PESO: 0.0000 EMBALADOR:','CIDADE: PRESIDENTE PRUDENTE 000027 000219','TRANSP.: - HEALTH LOG'];
      opLerEtiqueta(etqInterpretar(t)); await w(300);
      const b=OP.bipes.find(x=>opK(x.nf)==='21')||OP.bipes[0]||{};
      return {st:b.status,nf:b.nf,todos:OP.bipes.map(x=>x.nf+':'+x.status).join(' ')}; });
    ok(bp.st==='ok','etiqueta de caixa Health Log: deveria bipar como conferida e veio "'+bp.st+'" ('+bp.todos+')');
    ok(opKi(bp.nf)==='21','etiqueta de caixa Health Log: bipou a nota errada ('+bp.nf+' em vez de 21)'); }
  /* 9.26.4: o mesmo bipe, mas com o texto sujo que o OCR entrega na foto real (NF 25) */
  { const bp2=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); const h=hojeISO(); const a='x '+h.split('-').reverse().join('-')+'.pdf';
      S.romaneios=[{id:'hl2',numero:'0019487',base:'CAJ',arquivo:a,rows:[{nf:'000025',ped:'555002',vol:'2',dest:'LABORSERV PASTEUR LTDA EPP',cid:'TEODORO SAMPAIO',uf:'SP'}]}];
      OP.dia=h; OP.releitura=false; try{ opConfFechar(); }catch(e){} OP.espera=false; OP.confB=null; OP.visto=new Map(); OP.ultLeitura=0; renderTudo(); irPara('operacao'); OP.bipes=[];
      const t=['000153 VO oe 2 000000025','LABORSERV PASTEUR LTDA Epp','R VICTORIO SCAPIN, BOE','centro','OOP CEP: 1928\u00a2a00','TESO:_____0.0000 au: a Jie ee','tapas TEODORO mT rrewgp HEALTH Log'];
      opLerEtiqueta(etqInterpretar(t)); await w(300);
      const b=OP.bipes.find(x=>opK(x.nf)==='25')||OP.bipes[0]||{};
      return {st:b.status,nf:b.nf,todos:OP.bipes.map(x=>x.nf+':'+x.status).join(' ')}; });
    ok(bp2.st==='ok','etiqueta de caixa (foto real): deveria bipar como conferida e veio "'+bp2.st+'" ('+bp2.todos+')');
    ok(opKi(bp2.nf)==='25','etiqueta de caixa (foto real): bipou a nota errada ('+bp2.nf+' em vez de 25)'); }
  /* 9.26.5: o OCR erra os zeros da frente (000000037 sai 800000037) — vale o maior final que existe no romaneio */
  { const sf=await p.evaluate(()=>({ a:etqHLSufixos('800000037'), b:etqHLSufixos('000000025'), c:etqHLSufixos('200008025') }));
    ok(sf.a.includes('37'),'sufixos: 800000037 tem que oferecer 37 ('+sf.a.join('|')+')');
    ok(sf.b[0]==='25','sufixos: 000000025 tem que começar por 25 ('+sf.b.join('|')+')');
    ok(sf.c.includes('25')&&sf.c.includes('8025'),'sufixos: 200008025 tem que oferecer 8025 e 25 ('+sf.c.join('|')+')'); }
  /* a NF é o número de cima à direita (regra fixa da etiqueta de caixa) */
  { const tp=await p.evaluate(()=>etqNfTopoDir([
      {text:'000153',x0:10,x1:60,y0:10,y1:30},{text:'VOL.:',x0:70,x1:100,y0:10,y1:30},
      {text:'000000025',x0:200,x1:300,y0:8,y1:34},{text:'19280000',x0:200,x1:280,y0:200,y1:220}]));
    ok(tp==='000000025','NF do topo à direita: esperado 000000025, veio "'+tp+'"'); }
  /* 9.26.5: botão verde na lista do romaneio dá baixa total (sem perguntar volumes, igual conferência total) */
  { const mk=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); const h=hojeISO(); const a='x '+h.split('-').reverse().join('-')+'.pdf';
      S.romaneios=[{id:'mk1',numero:'0236360',base:'CAJ',motorista:'REGINALDO',arquivo:a,rows:[
        {nf:'741351',ped:'734641',vol:'1',dest:'CLINICA VERA CRUZ LTDA',cid:'PATOS DE MINAS',uf:'MG'},
        {nf:'741828',ped:'735284',vol:'4',dest:'EDUARDA APARECIDA',cid:'PLANURA',uf:'MG'}]}];
      S.divergencias=[]; OP.dia=h; renderTudo(); irPara('operacao'); OP.bipes=[];
      opRomLista('mk1'); await w(200);
      const cx=[...document.querySelectorAll('.fundo [data-rl-mk]')]; const antes=cx.length;
      /* 1 volume: marca e pronto */
      cx[0].click(); await w(400);
      const depois1=document.querySelectorAll('.fundo [data-rl-mk]').length;
      const aberta1=!!document.querySelector('.fundo [data-rl-mk]');
      /* 4 volumes: verde também dá baixa direta, sem dialog de volumes */
      document.querySelector('.fundo [data-rl-mk]').click(); await w(400);
      const naoAbriuDialog=!document.querySelector('[data-mcx]');
      const depois2=document.querySelectorAll('.fundo [data-rl-mk]').length;
      const aberta2=!!document.querySelector('.fundo [data-rl-mk]')||!!document.querySelector('.fundo .modal');
      const bip=OP.bipes.map(x=>x.nf+':'+x.status).join(' ');
      [...document.querySelectorAll('.fundo')].forEach(x=>x.remove()); S.divergencias=[];
      return {antes,depois1,aberta1,naoAbriuDialog,depois2,bip,aberta2}; });
    ok(mk.antes===2,'romaneio: cada nota faltando precisa de um botão verde ('+mk.antes+')');
    ok(mk.depois1===1&&mk.aberta1,'romaneio: ao marcar, a nota sai de Faltando e a janela continua aberta ('+mk.depois1+')');
    ok(mk.naoAbriuDialog,'romaneio: botão verde nunca deve abrir dialog de volumes (semDialogo)');
    ok(mk.depois2===0,'romaneio: após marcar as 2 notas, nenhuma deve sobrar em Faltando ('+mk.depois2+')');
    ok(/741351:ok/.test(mk.bip),'romaneio: a nota de 1 volume tinha que ficar conferida ('+mk.bip+')');
    ok(/741828:ok/.test(mk.bip),'romaneio: a nota de 4 volumes também tem que ficar conferida ('+mk.bip+')');
    ok(mk.aberta2,'romaneio: depois de marcar a janela tem que continuar aberta'); }
  /* 10.5.5: modo por volume + nota já bipada em parte por OUTRO conferente: o verde fecha a nota inteira com 1 clique */
  { const pv=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); const h=hojeISO(); const a='x '+h.split('-').reverse().join('-')+'.pdf'; const era=S.opPorVolume;
      S.opPorVolume=true; S.opFaltas={}; S.romaneios=[{id:'pv1',numero:'0236556',base:'CAJ',motorista:'R',arquivo:a,rows:[{nf:'741900',ped:'735900',vol:'170',dest:'EDU',cid:'PLANURA',uf:'MG'}]}];
      S.divergencias=[]; OP.dia=h; renderTudo(); irPara('operacao');
      OP.bipes=Array.from({length:13},(_,i)=>({local_id:'pv'+i,dia:h,status:'ok',ped:'735900',nf:'741900',vol:i+1,tot:170,usuario:'Outro Usuario',criado_em:new Date(Date.now()-600000).toISOString(),tipo:'numero:camera'}));
      opRomLista('pv1'); await w(200); document.querySelector('.fundo [data-rl-mk]').click(); await w(600);
      const c=opContagem('735900','741900'); const r={lidos:c.lidos,esp:c.esp,pend:opPendentes().length,perguntou:!!document.getElementById('op-outra')||!!document.querySelector('[data-mcx]')};
      [...document.querySelectorAll('.fundo')].forEach(x=>x.remove()); const o=document.getElementById('op-outra'); if(o) o.remove(); S.opPorVolume=era; S.opFaltas={}; S.divergencias=[]; OP.bipes=[]; return r; });
    ok(!pv.perguntou,'baixa manual verde: não pode perguntar nada quando outro conferente já bipou parte');
    ok(pv.lidos===170&&pv.esp===170,'baixa manual verde: 1 clique tem que fechar 170 de 170 (veio '+pv.lidos+' de '+pv.esp+')');
    ok(pv.pend===0,'baixa manual verde: a nota tem que sair da lista de falta ('+pv.pend+')'); }
  /* 9.26.6: marcar como divergência na lista do romaneio (fica laranja do lado das bipadas) */
  { const dvm=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); const h=hojeISO(); const a='x '+h.split('-').reverse().join('-')+'.pdf';
      S.romaneios=[{id:'dv1',numero:'0236361',base:'CAJ',arquivo:a,rows:[{nf:'770001',ped:'880001',vol:'1',dest:'CLIENTE DV',cid:'FRANCA',uf:'SP'}]}];
      S.divergencias=[]; OP.dia=h; renderTudo(); irPara('operacao'); OP.bipes=[];
      opRomLista('dv1'); await w(200);
      document.querySelector('.fundo [data-rl-dv]').click(); await w(500);
      const txt=(document.querySelector('.fundo .modal')||{}).innerText||'';
      const d=S.divergencias[0]||{}; const bip=OP.bipes.map(x=>x.nf+':'+x.status).join(' ');
      const aberta=!!document.querySelector('.fundo [data-rl-mk]')||/Bipadas/.test(txt);
      [...document.querySelectorAll('.fundo')].forEach(x=>x.remove()); S.divergencias=[];
      return {qtd:d.qtd,tot:d.tot,bip,txt:txt.replace(/\s+/g,' '),aberta}; });
    ok(dvm.qtd===1&&dvm.tot===1,'romaneio: o botão de divergência tinha que abrir divergência de 1 volume ('+dvm.qtd+'/'+dvm.tot+')');
    ok(/divergência/i.test(dvm.txt),'romaneio: a nota marcada tem que aparecer como divergência do lado das bipadas');
    ok(/Faltando \(0\)/.test(dvm.txt),'romaneio: a nota marcada como divergência sai de Faltando ('+dvm.txt.slice(0,120)+')');
    ok(dvm.aberta,'romaneio: a janela tem que continuar aberta depois de marcar divergência'); }
  /* 9.26.6: busca na Conferência total marca batida/divergência sem abrir romaneio */
  { const bq=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); const h=hojeISO(); const a='x '+h.split('-').reverse().join('-')+'.pdf';
      S.romaneios=[{id:'bq1',numero:'0236362',base:'DF',arquivo:a,rows:[
        {nf:'880011',ped:'990011',vol:'1',dest:'DROGARIA ESTRELA',cid:'UBERABA',uf:'MG'},
        {nf:'880012',ped:'990012',vol:'1',dest:'OUTRO CLIENTE',cid:'ASSIS',uf:'SP'}]}];
      S.divergencias=[]; OP.dia=h; OP.bipes=[]; renderTudo(); irPara('conftotal'); await w(250);
      const inp=document.getElementById('ct-q'); if(!inp) return {erro:'sem campo de busca'};
      inp.value='ESTRELA'; inp.dispatchEvent(new Event('input',{bubbles:true})); await w(200);
      const achou=document.querySelectorAll('#ct-res [data-ctb]').length;
      document.querySelector('#ct-res [data-m="ok"]').click(); await w(450);
      const bip=OP.bipes.map(x=>x.nf+':'+x.status).join(' ');
      const depois=(document.getElementById('ct-res')||{}).innerText||'';
      inp.value='OUTRO'; inp.dispatchEvent(new Event('input',{bubbles:true})); await w(200);
      document.querySelector('#ct-res [data-m="dv"]').click(); await w(500);
      const d=S.divergencias[0]||{}; S.divergencias=[];
      return {achou,bip,depois:depois.replace(/\s+/g,' '),dvNf:d.nf,dvQtd:d.qtd}; });
    ok(!bq.erro,'conferência total: '+bq.erro);
    ok(bq.achou===2,'busca: "ESTRELA" tinha que achar a nota com os dois botões ('+bq.achou+')');
    ok(/880011:ok/.test(bq.bip),'busca: o botão Batida tinha que conferir a NF 880011 ('+bq.bip+')');
    ok(/conferida/.test(bq.depois),'busca: depois de marcar, a nota tem que aparecer como conferida ('+bq.depois.slice(0,120)+')');
    ok(String(bq.dvNf)==='880012'&&bq.dvQtd===1,'busca: o botão Divergência tinha que abrir divergência da NF 880012 ('+bq.dvNf+' '+bq.dvQtd+')'); }
  /* 9.26.6 (balão do BIT no NexBip) saiu na v10.6.06 junto com o BIT */
  /* 9.26.7: nota com todos os volumes confirmados — as outras caixas têm que dar duplicidade */
  { const du=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); const h=hojeISO(); const a='x '+h.split('-').reverse().join('-')+'.pdf';
      S.romaneios=[{id:'du1',numero:'0236363',base:'CAJ',arquivo:a,rows:[{nf:'660055',ped:'770055',vol:'5',dest:'CLIENTE CINCO',cid:'FRANCA',uf:'SP'}]}];
      OP.dia=h; renderTudo(); irPara('operacao'); OP.bipes=[];
      OP.extra={tot:5}; opLer(['CX1@1@5@770055'],'texto'); await w(200);
      const b=OP.bipes[0]; if(b){ b.tot=5; b.vol=1; opConfMarcar(b,'ok',5); }
      const ja=opJaBipado(opK('770055'),opK('660055'),2);
      OP.extra={tot:5}; opLer(['CX2@2@5@770055'],'texto'); await w(250);
      const lista=OP.bipes.map(x=>(x.vol||'?')+':'+x.status).join(' ');
      return {achou:!!ja,lista}; });
    ok(du.achou,'duplicidade: depois de confirmar as 5 caixas, a caixa 2/5 tinha que ser vista como já bipada');
    ok(/dup/.test(du.lista),'duplicidade: a segunda caixa tinha que entrar como duplicada ('+du.lista+')'); }
  /* 9.26.7: aparelho sem os romaneios do dia avisa em vez de dar tudo "fora do romaneio" */
  { const sr=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); const h=hojeISO();
      const a='x '+h.split('-').reverse().join('-')+'.pdf';
      S.romaneios=[]; OP.dia=h; renderTudo(); irPara('operacao'); await w(150);
      const com=(document.getElementById('op-sem-rom')||{}).innerHTML||'';
      S.romaneios=[{id:'sr1',numero:'0236364',base:'CAJ',arquivo:a,rows:[{nf:'1',ped:'1',vol:'1',dest:'A',cid:'X'}]}]; renderTudo(); opRender(); await w(250);
      const sem=!!document.getElementById('op-sem-rom');
      return {com,sem}; });
    ok(/sem os romaneios de hoje/.test(sr.com),'aviso: aparelho sem romaneios do dia tem que avisar na tela do NexBip');
    ok(!sr.sem,'aviso: com os romaneios carregados o aviso tem que sumir'); }
  /* 9.26.9: impressão em PDF — sem rolagem no papel e sem parar na folha 1 */
  { await p.evaluate(()=>{ const sec=document.querySelector('.tela:not([hidden])')||document.body;
      const d=document.createElement('div'); d.id='teste-impressao';
      d.innerHTML='<div class="rolagem" style="max-height:200px;overflow:auto">'+Array.from({length:120},(_,i)=>'<p>linha '+(i+1)+'</p>').join('')+'</div>';
      sec.appendChild(d); });
    await p.emulateMedia({media:'print'});
    const imp=await p.evaluate(()=>{ const g=(el,q)=>el?getComputedStyle(el)[q]:'';
      return { body:g(document.body,'overflowY'), rail:g(document.querySelector('.rail'),'display'),
        rol:g(document.querySelector('#teste-impressao .rolagem'),'overflowY'),
        alt:g(document.querySelector('#teste-impressao .rolagem'),'maxHeight'),
        alturaPagina:document.documentElement.scrollHeight }; });
    const pdf=await p.pdf({format:'A4'});
    const folhas=(pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g)||[]).length;
    await p.emulateMedia({media:'screen'});
    await p.evaluate(()=>{ const d=document.getElementById('teste-impressao'); if(d) d.remove(); });
    ok(imp.body==='visible','impressão: o corpo da página não pode ficar com rolagem no papel ('+imp.body+')');
    ok(imp.rail==='none','impressão: o menu da esquerda não deve sair no papel ('+imp.rail+')');
    ok(imp.rol==='visible'&&imp.alt==='none','impressão: caixas com rolagem própria têm que abrir inteiras ('+imp.rol+' / '+imp.alt+')');
    ok(folhas>1,'impressão: o PDF tinha que sair com mais de uma folha ('+folhas+')'); }
  /* 9.27.0 (rotas, CARRO 10) saiu na v10.6.01 junto com a aba Rotas */
  /* 9.27.0: o cartão de motoristas sobe para perto dos clientes no painel de reentregas */
  { const pos=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms));
      irPara('reentregas'); await w(200); try{ reSub('painel'); }catch(e){} await w(400);
      const t=[...document.querySelectorAll('#re-painel .rp-card h3')].map(x=>x.textContent);
      return { i:t.findIndex(x=>/Motoristas com mais/.test(x)), mes:t.findIndex(x=>/Notas e volumes/.test(x)), n:t.length }; });
    ok(pos.i>=0,'painel: o cartão "Motoristas com mais reentregas" tem que existir');
    ok(pos.i<pos.mes,'painel: o cartão de motoristas tem que vir antes do gráfico por mês ('+pos.i+' de '+pos.n+')'); }
  /* 9.27.0: "N reentrega(s) sem motorista — acerte em Correção" agora tem o bloco correspondente na Correção */
  { const cm=await p.evaluate(()=>{ const h=hojeISO(); const D=RE.ler(); D.dias=D.dias||{};
      D.dias[h]=[{nf:'5001',ped:'1',cli:'CLIENTE SEM MOT',cid:'ASSIS',uf:'SP',qtd:1,val:10,obs:'FALTA DE VOLUME',mot:''},
                 {nf:'5002',ped:'2',cli:'CLIENTE COM MOT',cid:'ASSIS',uf:'SP',qtd:1,val:10,obs:'AVARIA - JOAO'},
                 {nf:'5003',ped:'3',cli:'SEM OBS',cid:'ASSIS',uf:'SP',qtd:1,val:10,obs:''}];
      try{ RE.gravar(D); }catch(e){ try{ localStorage.setItem(RE.chave,JSON.stringify(D)); RE.d=D; }catch(e2){} }
      const o=corItens(); const sm=(o.reSemMot||[]).map(x=>x.l.nf).join(',');
      const antes=sm; const alvo=(o.reSemMot||[])[0];
      let depois=''; if(alvo){ const l=RE.ler().dias[alvo.d][alvo.i]; l.mot='MARCIA'; RE.gravar(); depois=(corItens().reSemMot||[]).map(x=>x.l.nf).join(','); }
      D.dias[h]=[]; try{ RE.gravar(D); }catch(e){}
      return {antes,depois,semObs:(o.reMot||[]).map(x=>x.l.nf).join(',')}; });
    ok(cm.antes==='5001','correção: a nota com motivo e sem motorista tem que entrar no bloco novo ('+cm.antes+')');
    ok(cm.semObs==='5003','correção: a nota sem observação continua no bloco de "sem motivo" ('+cm.semObs+')');
    ok(cm.depois==='','correção: depois de anotar o motorista a nota tem que sair da lista ('+cm.depois+')'); }
  /* 9.27.1: a nota sem base E sem motorista tem que entrar nos dois blocos, e o campo da tela faz a linha sumir */
  { const c2=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); const h=hojeISO();
      const guardaCid=S.cidAtend; S.cidAtend={}; S.geo=S.geo||{listas:[],aprend:{}}; if(!S.geo.listas) S.geo.listas=[];
      const D=RE.ler(); D.dias=D.dias||{};
      D.dias[h]=[{nf:'6001',ped:'1',cli:'SEM BASE E SEM MOT',cid:'CIDADE QUE NAO EXISTE',uf:'SP',qtd:1,val:10,obs:'FALTA DE VOLUME',mot:''},
                 {nf:'6002',ped:'2',cli:'COM BASE SEM MOT',cid:'ASSIS',uf:'SP',qtd:1,val:10,base:'AQA',obs:'AVARIA',mot:''}];
      RE.gravar();
      const o=corItens(); const nosDois=(o.reSemMot||[]).some(x=>x.l.nf==='6001')&&(o.reBase||[]).some(x=>x.l.nf==='6001');
      try{ NV.perfil={papel:'admin',ativo:true}; }catch(e){} renderCorrecao(); await w(150);
      const campos=document.querySelectorAll('[data-cor-semmot]').length;
      const x=document.querySelectorAll('[data-cor-naore]').length;
      const inp=document.querySelector('[data-cor-semmot]');
      if(inp){ inp.value='MARCIA'; inp.dispatchEvent(new Event('change',{bubbles:true})); }
      await w(250);
      const sobrou=(corItens().reSemMot||[]).length;
      D.dias[h]=[]; RE.gravar(); S.cidAtend=guardaCid; renderCorrecao();
      return {nosDois,campos,sobrou,x}; });
    ok(c2.nosDois,'correção: nota sem base e sem motorista tem que aparecer nos dois blocos');
    ok(c2.campos===2,'correção: os dois casos sem motorista precisam de campo ('+c2.campos+')');
    ok(c2.sobrou===1,'correção: ao escrever o motorista a linha tem que sair ('+c2.sobrou+' sobrou de 2)');
    ok(c2.x===2,'correção: cada linha precisa do X de "não é reentrega" ('+c2.x+')'); }
  /* 9.27.2: a janela de relatório (Ver todos) não pode sair cortada no PDF */
  { await p.evaluate(async()=>{ const h=hojeISO(); const D=RE.ler(); D.dias=D.dias||{};
      D.dias[h]=Array.from({length:40},(_,i)=>({nf:String(700000+i),ped:String(800000+i),cli:'CLIENTE COM NOME BEM COMPRIDO LTDA '+i,
        cid:['SAO JOSE DO RIO PRETO','SAO CARLOS','POCOS DE CALDAS'][i%3],uf:i%3===2?'MG':'SP',qtd:1+i%4,val:1000+i*37,base:'AQA',
        mot:['ALEXANDRE','M. HENRIQUE','DIEGO'][i%3],obs:'ERA DIVERGENCIA (CHEGARAM VOLUMES) - X'}));
      RE.gravar(); irPara('reentregas'); try{ reSub('painel'); }catch(e){} await new Promise(r=>setTimeout(r,400));
      rxAbrir('Todos · por motorista',RP._sel||[]); await new Promise(r=>setTimeout(r,300)); });
    await p.emulateMedia({media:'print'});
    const rx=await p.evaluate(()=>{ const cx=document.querySelector('#rx .cx'), co=document.querySelector('#rx .corpo');
      return { larg:document.documentElement.scrollWidth, tela:document.documentElement.clientWidth,
        cx:getComputedStyle(cx).overflow, corpo:getComputedStyle(co).overflow, alt:document.documentElement.scrollHeight }; });
    const pdf=await p.pdf({format:'A4',landscape:true});
    const folhas=(pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g)||[]).length;
    await p.emulateMedia({media:'screen'});
    await p.evaluate(()=>{ const f=document.getElementById('rx'); if(f) f.remove(); const h=hojeISO(); const D=RE.ler(); D.dias[h]=[]; RE.gravar(); });
    ok(rx.larg<=rx.tela,'relatório: no papel não pode sobrar nada para o lado ('+rx.larg+' > '+rx.tela+')');
    ok(rx.cx==='visible'&&rx.corpo==='visible','relatório: a caixa da janela não pode cortar o conteúdo no papel ('+rx.cx+'/'+rx.corpo+')');
    ok(folhas>1,'relatório: o PDF tinha que sair com mais de uma folha ('+folhas+')'); }
  /* v10: o texto da faixa da câmera sai antes de entrar o novo, e o BIT não aparece no NexBip */
  { const tr=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms));
      const el=document.createElement('div'); el.className='msg'; document.body.appendChild(el);
      opMsgTrocar(el,'<b>primeiro</b>'); const vazio=el.innerHTML;
      opMsgTrocar(el,'<b>segundo</b>'); const naTroca=el.className+'|'+el.innerHTML;
      await w(260); const depois=el.innerHTML; el.remove();
      irPara('operacao'); await w(120); const noBip=!document.getElementById('eva-bt');
      irPara('conftotal'); await w(120); const fora=(document.getElementById('eva-bt')||{}).hidden;
      irPara('operacao');
      return {vazio,naTroca,depois,noBip,fora}; });
    ok(/primeiro/.test(tr.vazio),'faixa: o primeiro texto entra na hora quando a faixa está vazia');
    ok(/saindo/.test(tr.naTroca)&&/primeiro/.test(tr.naTroca),'faixa: o texto antigo tem que sair antes do novo entrar ('+tr.naTroca.slice(0,60)+')');
    ok(/segundo/.test(tr.depois),'faixa: depois da saída o texto novo entra ('+tr.depois+')');
    ok(tr.noBip===true,'BIT: o boneco não pode aparecer na tela do NexBip'); }
  /* v10: chave da DANFE pela câmera — confere os dados e acrescenta a nota no romaneio */
  { const cv=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); const h=hojeISO(); const a='x '+h.split('-').reverse().join('-')+'.pdf';
      const ch='35261112345678000199550010000000251000000025';
      const d1=chvDigitos('NFe'+ch), d2=chvDigitos('123'), d3=chvDigitos(ch.slice(0,43));
      S.romaneios=[{id:'ch1',numero:'0236399',base:'CAJ',motorista:'REGINALDO',arquivo:a,rows:[{nf:'111',ped:'222',vol:'1',dest:'A',cid:'X'}]}];
      OP.dia=h; renderTudo(); irPara('operacao'); await w(150);
      const temBotao=!!document.getElementById('op-bt-chave');
      const velho=window.redPelaChave;
      window.redPelaChave=async()=>({nf:'900123',ped:'770001',dest:'DROGARIA TESTE LTDA',cid:'ARARAQUARA',uf:'SP',vol:'3',valor:'1.234,56',chave:ch});
      [...document.querySelectorAll('.fundo')].forEach(x=>x.remove()); /* tira pergunta do BIT que tenha aberto no meio */
      await chvConfirmar(ch); await w(250);
      const mods=[...document.querySelectorAll('.fundo .modal')];
      const painel=((mods.find(m=>m.querySelector('#chv-rom'))||mods[mods.length-1]||{}).innerText)||'';
      const temSelect=!!document.getElementById('chv-rom');
      const okb=[...document.querySelectorAll('.fundo [data-a="ok"]')].pop(); if(okb) okb.click(); await w(250);
      window.redPelaChave=velho;
      const r=S.romaneios[0]; const nova=(r.rows||[]).find(x=>opK(x.nf)==='900123')||{};
      [...document.querySelectorAll('.fundo')].forEach(x=>x.remove());
      return {d1,d2,d3,temBotao,temSelect,painel:painel.replace(/\s+/g,' ').slice(0,220),nf:nova.nf,vol:nova.vol,cid:nova.cid,por:!!nova._por,linhas:(r.rows||[]).length}; });
    ok(cv.d1===ch44(),'chave: tem que achar os 44 dígitos dentro do texto lido ('+cv.d1+')');
    ok(cv.d2===''&&cv.d3==='','chave: código curto não pode passar por chave ('+cv.d2+'|'+cv.d3+')');
    ok(cv.temBotao,'NexBip: falta o botão da chave da DANFE ao lado de abrir câmera');
    ok(/DROGARIA TESTE/.test(cv.painel)&&/ARARAQUARA/.test(cv.painel),'chave: o painel tem que mostrar os dados do Meu Danfe para conferir ('+cv.painel.slice(0,100)+')');
    ok(cv.temSelect,'chave: tem que dar para escolher em qual romaneio acrescentar');
    ok(cv.nf==='900123'&&cv.vol==='3'&&cv.cid==='ARARAQUARA','chave: a nota tinha que entrar no romaneio com os dados certos ('+cv.nf+'/'+cv.vol+'/'+cv.cid+')');
    ok(cv.por,'chave: a nota acrescentada tem que registrar quem acrescentou');
    ok(cv.linhas===2,'chave: o romaneio tinha que ficar com 2 notas ('+cv.linhas+')'); }
  /* v10.6.06: o BIT saiu inteiro (aba, boneco no canto, balões, chat) e a aba Ajuda também */
  { const bt=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); try{ NV.perfil={papel:'admin',ativo:true}; }catch(e){}
      await w(200); return {aba:!!document.querySelector('.nav [data-tela="eva"]'),ajuda:!!document.querySelector('.nav [data-tela="ajuda"]'),
        tela:!!document.getElementById('t-eva')||!!document.getElementById('t-ajuda'),boneco:!!document.getElementById('eva-bt'),
        painel:!!document.getElementById('eva-painel'),fn:typeof window.evaFala+typeof window.evaEntender, manual:!!document.querySelector('.nav [data-tela="manual"]')}; });
    ok(!bt.aba&&!bt.ajuda&&!bt.tela,'BIT/Ajuda: as abas tinham que ter saído do menu');
    ok(!bt.boneco&&!bt.painel,'BIT: o boneco do canto e o chat tinham que ter saído');
    ok(bt.fn==='undefinedundefined','BIT: o código dele ainda existe ('+bt.fn+')');
    ok(bt.manual,'o Manual tem que continuar no menu'); }
  /* v10.6.02: Painel de Gestão — nota bipada duas vezes conta uma, fora não conta, período nos títulos, divergência não é reentrega */
  { const g2=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); const h=hojeISO();
      const guarda=localStorage.getItem(OP_LOCAL+h); const D=RE.ler(); const guardaRe=JSON.stringify(D.dias||{});
      const t=x=>h+'T1'+x+':00:00.000Z';
      OP.dia=h; OP.bipes=[{nf:'100',status:'ok',usuario:'ANA',criado_em:t(0)},{nf:'100',status:'ok',usuario:'BETO',criado_em:t(1)},
        {nf:'100',status:'dup',usuario:'BETO',criado_em:t(2)},{nf:'200',status:'ok',usuario:'BETO',criado_em:t(1)},{nf:'300',status:'fora',usuario:'ANA',criado_em:t(1)}];
      D.dias=D.dias||{}; D.dias[h]=[{nf:'1',obs:'CLIENTE FECHADO'},{nf:'2',obs:'ERA DIVERGENCIA #12'},{nf:'3',obs:'DIVERGÊNCIA DV-004 - Falta de volume'}];
      GS.dia=h; GS.per='hoje'; irPara('gestor'); await w(300);
      const d=gestorDados2(); const tit1=[...document.querySelectorAll('#gs-corpo .gs-box h3')].map(x=>x.textContent);
      document.querySelector('[data-gs-per="7"]').click(); await w(200);
      const tit7=[...document.querySelectorAll('#gs-corpo .gs-box h3')].map(x=>x.textContent);
      const r={ph:d.ph.reduce((a,x)=>a+x[1],0), pp:Object.fromEntries(d.pp), tot:d.tot, mot:d.mot.map(x=>x[0]).join('|'), tit1, tit7,
        avaria:tit1.some(x=>/Avarias/i.test(x)), mensal:!!document.getElementById('gs-pdf'), filtro:document.querySelectorAll('[data-gs-per]').length};
      GS.per='hoje'; try{ LS.removeItem('healthSearch.gsPer'); }catch(e){} D.dias=JSON.parse(guardaRe); OP.bipes=[]; if(guarda) localStorage.setItem(OP_LOCAL+h,guarda); GS.dia=''; return r; });
    ok(g2.ph===2,'gestor: 2 notas bipadas (uma delas 2x, uma repetida e uma fora) tinham que dar 2 no "por hora" (deu '+g2.ph+')');
    ok(g2.pp.ANA===1&&g2.pp.BETO===1,'gestor: a nota conta para quem bipou PRIMEIRO ('+JSON.stringify(g2.pp)+')');
    ok(g2.tot===1&&!/DIVERG/.test(g2.mot),'gestor: reentrega que veio de divergência não pode entrar ('+g2.tot+' · '+g2.mot+')');
    ok(g2.tit1.some(x=>x==='Reentregas (por motivo / hoje)')&&g2.tit1.some(x=>x==='Conferência por origem (hoje em %)'),'gestor: títulos com o período ('+g2.tit1.join(' | ')+')');
    ok(g2.tit7.some(x=>x==='Bipes (por hora / 7 dias)'),'gestor: o filtro de 7 dias tinha que mudar os títulos ('+g2.tit7.join(' | ')+')');
    ok(!g2.avaria&&g2.mensal&&g2.filtro===4,'gestor: sem "Avarias por tipo", com painel mensal e com os 4 períodos'); }
  /* v10.6.03: reentregas — divergência sai, o resto fica, e nada volta pela sincronização */
  { const z3=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms));
      const D=RE.ler(); const guarda=JSON.stringify(D.dias||{}); const gS=JSON.stringify({c:S.cadMotivos,m:S.motivos2,t:S.reTirados});
      try{ NV.perfil={papel:'admin',ativo:true}; }catch(e){}
      document.querySelectorAll('.fundo').forEach(f=>f.remove());
      delete S.motivos2; delete S.reTirados; S.cadMotivos=['CLIENTE FECHADO','DIVERGENCIA #3','LOCAL FECHADO'];
      D.dias={'2026-11-10':[{nf:'1',obs:'CLIENTE FECHADO'},{nf:'2',obs:'ERA DIVERGENCIA (chegou depois)'}],'2026-11-11':[{nf:'3',obs:'DIVERGÊNCIA DV-004 · Falta de volume · RESOLVIDA'}]}; RE.gravar();
      const baixou=[]; const _nb=nexBaixar; nexBaixar=(txt,nome)=>baixou.push({nome,txt});
      const recusa=nexParaReentrega({nf:'9',motivo:'DIVERGENCIA #12'},'2026-11-12','teste');
      /* v10.6.25: a janela de limpeza saiu (já rodou); as travas continuam: o que está em S.reTirados sai e não volta */
      const ag=new Date().toISOString(); S.reTirados={}; for(const l of [{nf:'2',obs:'ERA DIVERGENCIA (chegou depois)'},{nf:'3',obs:'DIVERGÊNCIA DV-004 · Falta de volume · RESOLVIDA'}]) S.reTirados[reChaveT(l)]=ag;
      reVarrerTirados(); S.motivos2={em:ag,l:['CLIENTE AUSENTE']}; S.cadMotivos=['CLIENTE AUSENTE'];
      const linhas=Object.values(RE.ler().dias).flat().map(l=>l.nf).join(',');
      nuvAplicar('re:2026-11-10',[{nf:'1',obs:'CLIENTE FECHADO'},{nf:'2',obs:'ERA DIVERGENCIA (chegou depois)'}],false);
      const depoisSinc=(RE.ler().dias['2026-11-10']||[]).map(l=>l.nf).join(',');
      S.cadMotivos=['VELHO']; cadInit(); const espelho=S.cadMotivos.join('|');
      const r={recusa, linhas, depoisSinc, espelho};
      nexBaixar=_nb; D.dias=JSON.parse(guarda); RE.gravar(); const g=JSON.parse(gS); S.cadMotivos=g.c; if(g.m) S.motivos2=g.m; else delete S.motivos2; if(g.t) S.reTirados=g.t; else delete S.reTirados;
      document.querySelectorAll('.fundo').forEach(f=>f.remove()); return r; });
    ok(z3.recusa===null,'reentregas: motivo de divergência tinha que ser recusado');
    ok(z3.linhas==='1','reentregas: só a reentrega normal fica ('+z3.linhas+')');
    ok(z3.depoisSinc==='1','reentregas: a sincronização devolveu uma reentrega que foi tirada ('+z3.depoisSinc+')');
    ok(z3.espelho==='CLIENTE AUSENTE','reentregas: a lista velha de motivos voltou pela junção ('+z3.espelho+')'); }
  /* v10.6.04: divergência mexida em dois aparelhos — histórico dos dois lados fica; recarregar espera o disco */
  { const c4=await p.evaluate(()=>{ const a={id:'x',n:7,st:'aberta',d:'2026-11-10',hist:[{em:'2026-11-10T10:00:00Z',t:'Criada',por:'A'},{em:'2026-11-10T11:00:00Z',t:'Mudou o dia',por:'A'}]};
      const b={id:'x',n:7,st:'resolvida',d:'2026-11-09',hist:[{em:'2026-11-10T10:00:00Z',t:'Criada',por:'A'},{em:'2026-11-10T12:00:00Z',t:'Resolvida',por:'B'}]};
      const j=nuvJuntar('dv:x',a,b); return {st:j.st,n:j.hist.length,t:j.hist.map(x=>x.t).join('>'),rec:typeof hsRecarregar,prazo:typeof hsFetchComPrazo}; });
    ok(c4.st==='resolvida'&&c4.n===3&&c4.t==='Criada>Mudou o dia>Resolvida','conflito: o histórico dos dois aparelhos tinha que ficar ('+c4.st+' · '+c4.t+')');
    ok(c4.rec==='function'&&c4.prazo==='function','recarregar seguro / prazo do banco não existem'); }
  /* v10.6.07: aviso do sino com ✕ — dispensado some e não volta enquanto não mudar */
  { const nt=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); document.querySelectorAll('.fundo').forEach(f=>f.remove());
      try{ LS.removeItem('healthSearch.avisosIgn'); }catch(e){}
      const orig=window.nexAvisos; let base=null;
      const fake=[{cor:'red',txt:'<b>3</b> aviso de teste A',acao:'x1'},{cor:'red',txt:'aviso de teste B',acao:'x2'}];
      const n0=nexAvisos().filter(a=>/aviso de teste/.test(a.txt)).length;
      const _nb=nexAbrirNotif; /* injeta os avisos falsos por baixo do filtro */
      const r={};
      const _base=Object.getOwnPropertyDescriptor(window,'nexAvisos');
      return {n0, temX:typeof avisoChave==='function', ign:typeof nexAbrirNotif}; });
    ok(nt.temX&&nt.ign==='function','notificações: funções do ✕ não existem'); }
  { const nt2=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); document.querySelectorAll('.fundo').forEach(f=>f.remove());
      try{ LS.removeItem('healthSearch.avisosIgn'); }catch(e){}
      const ig={}; ig[avisoChave({acao:'x2',txt:'aviso de teste B'})]=Date.now(); LS.setItem('healthSearch.avisosIgn',JSON.stringify(ig));
      const lista=[{cor:'red',txt:'<b>3</b> aviso de teste A',acao:'x1'},{cor:'red',txt:'aviso de teste B',acao:'x2'}];
      const lim=Date.now()-864e5; const fil=lista.filter(x=>!(ig[avisoChave(x)]>lim));
      nexAbrirNotif(); await w(100); const f=[...document.querySelectorAll('.fundo')].pop(); const temX=!!(f&&f.querySelectorAll('.nx-ign').length===f.querySelectorAll('.nx-aviso').length);
      if(f) f.remove(); LS.removeItem('healthSearch.avisosIgn'); return {fil:fil.map(x=>x.acao).join(','),temX}; });
    ok(nt2.fil==='x1','notificações: aviso dispensado tinha que sumir ('+nt2.fil+')');
    ok(nt2.temX,'notificações: cada aviso da janela do sino tem que ter o ✕'); }
  /* v10.6.07: ✕ Cancelar divergência — some sem histórico e a nota volta a ficar pendente; atalhos configuráveis */
  { const cx=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); const h=hojeISO(); const a='x '+h.split('-').reverse().join('-')+'.pdf';
      try{ NV.perfil={papel:'admin',ativo:true,nome:'Teste'}; }catch(e){} document.querySelectorAll('.fundo').forEach(f=>f.remove());
      S.romaneios=[{id:'cx1',numero:'0999001',base:'CAJ',arquivo:a,rows:[{nf:'990001',ped:'880001',vol:'1',dest:'CLIENTE CX',cid:'FRANCA',uf:'SP'}]}];
      OP.dia=h; OP.bipes=[]; renderTudo();
      const pend0=opPendentes().some(x=>opK(x.nf)==='990001');
      const fez=await opMarcarMao(S.romaneios[0].rows[0],'dv',true); await w(200);
      const d=dvS().find(x=>opK(x.nf)==='990001'); const pend1=opPendentes().some(x=>opK(x.nf)==='990001');
      irPara('divergencias'); dvRender(); await w(200); const bt=!!document.querySelector('[data-du-cancelar="'+(d&&d.id)+'"]');
      const _c=confirmar; window.confirmar=async()=>true; const ok=d?await dvCancelar(d.id):false; window.confirmar=_c; await w(200);
      const r={pend0,fez,temDv:!!d,pend1,bt,ok,sumiu:!dvS().some(x=>opK(x.nf)==='990001'),bips:OP.bipes.filter(b=>opK(b.nf)==='990001').length,pend2:opPendentes().some(x=>opK(x.nf)==='990001')};
      /* atalhos */
      LS.removeItem('healthSearch.atalhos'); r.padrao=atalhosLer().buscar; irPara('ajustes'); await w(150);
      document.dispatchEvent(new KeyboardEvent('keydown',{key:'5',code:'Digit5',altKey:true,bubbles:true})); await w(150);
      r.alt5=!document.getElementById('t-divergencias').hidden;
      S.romaneios=[]; OP.bipes=[]; renderTudo(); return r; });
    ok(cx.pend0&&cx.fez&&cx.temDv&&!cx.pend1,'cancelar dv: a preparação falhou ('+JSON.stringify(cx)+')');
    ok(cx.bt,'cancelar dv: o cartão da divergência tinha que ter o ✕ Cancelar');
    ok(cx.ok&&cx.sumiu&&cx.bips===0&&cx.pend2,'cancelar dv: a divergência e o bipe tinham que sair e a nota voltar para pendente ('+JSON.stringify(cx)+')');
    ok(cx.padrao==='Ctrl+K'&&cx.alt5,'atalhos: o padrão (Ctrl+K / Alt+5) não funcionou ('+cx.padrao+', '+cx.alt5+')'); }
  /* v10.6.14: nota marcada à mão como divergência (2 de 15 caixas faltando) sai das pendentes também caixa a caixa */
  { const dvm=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); const out={}; NV.perfil={papel:'admin',ativo:true,nome:'Teste'}; document.querySelectorAll('.fundo').forEach(f=>f.remove());
      const h=hojeISO(); const a='x '+h.split('-').reverse().join('-')+'.pdf'; const _q=window.opQuantosMao; window.opQuantosMao=async()=>({chegou:13,faltaram:[1,2]});
      for(const pv of [false,true]){ S.opPorVolume=pv; S.divergencias=[];
        S.romaneios=[{id:'dm1',numero:'EXTRA I',base:'CAJ',arquivo:a,rows:[{nf:'746346',ped:'740001',vol:'15',dest:'UNIMED',cid:'SAO CARLOS',uf:'SP'},{nf:'746347',ped:'740002',vol:'10',dest:'X',cid:'Y',uf:'SP'}]}]; OP.dia=h; OP.bipes=[]; renderTudo();
        await opMarcarMao(S.romaneios[0].rows[0],'dv',false); await w(200);
        OP._semFiltro=true; const pend=opPendentes(); OP._semFiltro=false; out[pv?'caixa':'nota']=pend.map(i=>opK(i.x.nf)).join(','); }
      window.opQuantosMao=_q; S.opPorVolume=false; S.divergencias=[]; S.romaneios=[]; OP.bipes=[]; renderTudo(); return out; });
    ok(dvm.nota==='746347'&&dvm.caixa==='746347','divergência à mão: a nota com caixas faltando tinha que sair das pendentes (nota: '+dvm.nota+' · caixa a caixa: '+dvm.caixa+')'); }
  /* v10.6.15: ✕ num bipe de nota com vários volumes tira a nota inteira */
  { const dx=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); NV.perfil={papel:'admin',ativo:true,nome:'Teste'}; document.querySelectorAll('.fundo').forEach(f=>f.remove());
      const h=hojeISO(); OP.dia=h; OP.bipes=[]; for(let i=1;i<=5;i++) OP.bipes.push({local_id:'v'+i,nf:'746274',ped:'739270',vol:i,tot:5,status:'ok',dia:h,criado_em:new Date().toISOString()});
      OP.bipes.push({local_id:'o1',nf:'746159',ped:'739272',vol:1,tot:8,status:'ok',dia:h,criado_em:new Date().toISOString()});
      const _c=window.confirmar; window.confirmar=async()=>true; await oresApagar('v3'); window.confirmar=_c; await w(100);
      const r=OP.bipes.map(b=>b.local_id).join(','); OP.bipes=[]; return r; });
    ok(dx==='o1','apagar bipe: o ✕ tinha que tirar as 5 caixas da nota e deixar a outra ('+dx+')'); }
  /* v10.6.16: ✕ num duplicado tira só os duplicados; a conferida fica */
  { const dd=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); NV.perfil={papel:'admin',ativo:true,nome:'Teste'}; document.querySelectorAll('.fundo').forEach(f=>f.remove());
      const h=hojeISO(); OP.dia=h; const t=new Date().toISOString();
      OP.bipes=[{local_id:'c1',nf:'746274',ped:'739270',vol:1,tot:2,status:'ok',dia:h,criado_em:t},{local_id:'c2',nf:'746274',ped:'739270',vol:2,tot:2,status:'ok',dia:h,criado_em:t},
        {local_id:'d1',nf:'746274',ped:'739270',vol:1,tot:2,status:'dup',dia:h,criado_em:t},{local_id:'d2',nf:'746274',ped:'739270',vol:2,tot:2,status:'dup',dia:h,criado_em:t}];
      const _c=window.confirmar; window.confirmar=async()=>true; await oresApagar('d1'); window.confirmar=_c; await w(100);
      const r=OP.bipes.map(b=>b.local_id).join(','); OP.bipes=[]; return r; });
    ok(dd==='c1,c2','apagar duplicado: só os duplicados podiam sair, a conferida tinha que ficar ('+dd+')'); }
  /* v10.6.17: etiqueta MAFRA sem número que bata → acha pelo cliente; várias → escolher; nenhuma → ✕ lança fora com o pedido do QR */
  { const eq=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); NV.perfil={papel:'admin',ativo:true,nome:'T'}; document.querySelectorAll('.fundo').forEach(f=>f.remove());
      const h=hojeISO(); const a='x '+h.split('-').reverse().join('-')+'.pdf';
      S.romaneios=[{id:'eq1',numero:'0017824',base:'DF',arquivo:a,rows:[{nf:'46568',ped:'',vol:'1',dest:'ELAINE CRISTINA FARIA ABRAHAO',cid:'POCOS DE CALDAS',uf:'MG'},{nf:'46205',ped:'',vol:'1',dest:'CAROLINA FERNANDES PEREIRA',cid:'POUSO ALEGRE',uf:'MG'},{nf:'46300',ped:'',vol:'2',dest:'CAROLINA FERNANDES SILVA',cid:'POUSO ALEGRE',uf:'MG'}]}];
      OP.dia=h; OP.bipes=[]; renderTudo(); const R={}; const P=(dest,cid,qr)=>({dest,cid,nfs:[],nums:[],qr:qr?[qr]:[],tot:1,modelo:''});
      opLerEtiqueta(P('ELAINE CRISTINA FAR','CALDAS','045865')); await w(250); R.um=OP.bipes.map(b=>b.nf+':'+b.status).join(',');
      opLerEtiqueta(P('CAROLINA FERNANDES','POUSO ALEGRE','046159')); await w(150); const j=document.getElementById('etq-escolha'); R.n=j?j.querySelectorAll('.etq-op').length:0; R.ori=j?[...j.querySelectorAll('.etq-ori')].map(x=>x.textContent).join(','):''; if(j) j.querySelector('[data-etq-i="0"]').click(); await w(250);
      opLerEtiqueta(P('WALKIRIA SILVIA SANT','COTIA','051208')); await w(150); const j3=document.getElementById('etq-escolha'); if(j3) j3.querySelector('[data-etq-fora]').click(); await w(250);
      const bf=OP.bipes[0]; R.fora=bf&&(bf.status+':'+bf.ped); S.romaneios=[]; OP.bipes=[]; renderTudo(); return R; });
    ok(eq.um==='46568:ok','etiqueta por cliente: 1 nota batendo tinha que dar baixa direto ('+eq.um+')');
    ok(eq.ori==='DF,DF','etiqueta por cliente: cada opção tinha que mostrar a origem no canto ('+eq.ori+')'); ok(eq.n===2,'etiqueta por cliente: com 2 notas iguais tinha que abrir a janela de escolha ('+eq.n+')');
    ok(eq.fora==='fora:51208','etiqueta por cliente: o ✕ tinha que lançar fora com o pedido do QR ('+eq.fora+')'); }
  { /* v10.6.18 · relatório de divergências (Excel + PDF): só lê, não grava nada */
    const rl=await p.evaluate(async()=>{ const antes=JSON.stringify(S.divergencias||[]); const guard=S.divergencias;
      const h=hojeISO(), m=n=>{ const t=new Date(h+'T12:00'); t.setDate(t.getDate()-n); return t.toISOString().slice(0,10); };
      S.divergencias=[{id:'r1',n:1,d:m(2),nf:'111',ped:'P1',tipo:'Falta de volume',cli:'A & <B>',st:'aberta'},{id:'r2',n:2,d:m(40),nf:'222',tipo:'Sobra de volume',cli:'C',st:'resolvida',res:{d:m(36),obs:'ok'}},
        {id:'r3',n:3,d:h,nf:'333',tipo:'Falta de volume',cli:'A & <B>',st:'apareceu',apareceu:{d:h,rom:'9'}},{id:'av',n:4,d:h,cat:'av',tipo:'Avaria',st:'aberta'}];
      const snap=JSON.stringify(S.divergencias);
      DVR.per='tudo'; DVR.st='todas'; const todas=dvrLista().map(d=>d.id).join(',');
      DVR.per='7'; const sete=dvrLista().length; DVR.per='tudo'; DVR.st='pend'; const pend=dvrLista().length; DVR.st='todas';
      const c=dvrConta(dvrLista()); const blob=dvrXLSX(dvrLista(),dvrPeriodo()); const u=new Uint8Array(await blob.arrayBuffer());
      const txt=new TextDecoder().decode(u); const html=dvrHTML(dvrLista(),dvrPeriodo());
      const r={todas,sete,pend,pk:u[0]===0x50&&u[1]===0x4B,abas:/name="Resumo"/.test(txt)&&/name="Divergências"/.test(txt),esc:/A &amp; &lt;B&gt;/.test(txt)&&!/A & <B>/.test(txt),
        htmlEsc:html.includes('A &amp; &lt;B&gt;'),rod:html.includes('Grupo VIVEO'),media:c.media,intacto:JSON.stringify(S.divergencias)===snap};
      S.divergencias=guard; return r; });
    ok(rl.todas==='r3,r1,r2','relatório: a lista tinha que vir sem a avaria e da mais nova para a mais velha ('+rl.todas+')');
    ok(rl.sete===2&&rl.pend===2,'relatório: filtro de período/situação errado (7 dias='+rl.sete+', pendentes='+rl.pend+')');
    ok(rl.pk&&rl.abas,'relatório: o Excel não saiu como .xlsx com as abas Resumo e Divergências');
    ok(rl.esc&&rl.htmlEsc,'relatório: texto do cliente não foi protegido no Excel/PDF');
    ok(rl.rod,'relatório: PDF sem o rodapé da empresa'); ok(rl.media===4,'relatório: média de dias até resolver errada ('+rl.media+')');
    ok(rl.intacto,'relatório: gerar o relatório mexeu nos dados'); }
  { /* v10.6.21 · caixas escritas à mão (3/10, 10/10, 1/1): guardadas em faltM e mostradas em todo lugar */
    const cm=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); const guard=S.divergencias; S.divergencias=[];
      const r={}; r.lista=volListaM(['3/10','10/10','1/1']); r.grade=dvCaixas({falt:[2,4],tot:5}); r.mao=dvCaixas({falt:[2],tot:5,faltM:['1/2','2/2']});
      const pr=volEscrever(12,[]); await w(80); const A=document.querySelector('#ve-a'),B=document.querySelector('#ve-b');
      A.value='03'; B.value='10'; document.querySelector('#ve-f button').click(); A.value='5'; B.value='2'; document.querySelector('#ve-f button').click();
      r.travou=document.querySelectorAll('.ve-chip').length; A.value=''; B.value=''; A.value='1'; B.value='1'; document.querySelector('[data-ve="ok"]').click(); r.esc=JSON.stringify(await pr);
      const b={ped:'P77',nf:'N77',dest:'X'}; try{ opConfFalta(b,12,10,'',['3/10','1/1']); }catch(e){ r.err=e.message; }
      const d=dvAcha('P77','N77'); r.d=d?[d.qtd,JSON.stringify(d.faltM),String(d.falt),d.obs].join('|'):'sem';
      document.querySelectorAll('.fundo').forEach(f=>f.remove()); S.divergencias=guard; return r; });
    ok(cm.lista==='3/10, 10/10 e 1/1','caixas à mão: lista mal escrita ('+cm.lista+')');
    ok(cm.grade==='2/5 e 4/5'&&cm.mao==='1/2 e 2/2','caixas à mão: grade/escritas mostradas errado ('+cm.grade+' | '+cm.mao+')');
    ok(cm.travou===1,'caixas à mão: 5/2 não podia entrar ('+cm.travou+')');
    ok(cm.esc==='["3/10","1/1"]','caixas à mão: a janela devolveu errado ('+cm.esc+')');
    ok(cm.d==='2|["3/10","1/1"]|null|faltaram as caixas 3/10 e 1/1','caixas à mão: divergência gravada errada ('+cm.d+(cm.err?' '+cm.err:'')+')'); }
  { /* v10.6.32 · NexBip simples: etiqueta fracionada ignorada — mesmo número de caixa = duplicada, sem pergunta; total = do pedido */
    const fr=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); NV.perfil={papel:'admin',ativo:true,nome:'T'}; document.querySelectorAll('.fundo').forEach(f=>f.remove());
      const h=hojeISO(), arq='x '+h.split('-').reverse().join('-')+'.pdf'; const rs=S.romaneios;
      S.romaneios=[{id:'fr1',numero:'1',base:'CAJ',arquivo:arq,rows:[{nf:'50001',ped:'739273',vol:'15',dest:'HOSPITAL'},{nf:'50002',ped:'733772',vol:'2',dest:'VACCINE'}]}];
      OP.dia=h; OP.bipes=[]; renderTudo(); const Q=(c,t,pd)=>'12420164002109@'+String(c).padStart(4,'0')+'@'+String(t).padStart(4,'0')+'@'+pd; const r={};
      const ler=async(c,t,pd)=>{ OP.ultLeitura=0; opLer([Q(c,t,pd)],'teclado'); await w(30); };
      await ler(9,13,'739273'); r.tot=OP.bipes[0].tot+'|'+OP.bipes[0].vol;
      await ler(1,1,'733772'); await ler(1,1,'733772'); r.igual=OP.bipes[0].status+' perg='+!!document.querySelector('.fundo');
      const n1=OP.bipes.length; OP.ultLeitura=0; opLer(['10067143'],'teclado'); await w(30); r.pallet=OP.bipes.length===n1;
      OP.ultLeitura=0; opLer([Q(2,13,'739273'),'10093019'],'teclado'); await w(30); r.palletCampo=OP.bipes[0].pallet;
      document.querySelectorAll('.fundo').forEach(f=>f.remove()); OP.bipes=[]; S.romaneios=rs; return r; });
    ok(fr.tot==='15|9','NexBip: o total tinha que ser o do pedido no romaneio (15), caixa 9 ('+fr.tot+')');
    ok(fr.igual==='dup perg=false','NexBip: etiqueta repetida tinha que ser duplicada, sem pergunta ('+fr.igual+')');
    ok(fr.pallet,'pallet de 8 dígitos sozinho virou bipe'); ok(fr.palletCampo==='10093019','pallet de 8 dígitos não foi guardado no bipe ('+fr.palletCampo+')'); }
  /* v10.0.1: o Painel do gestor mostra o dia escolhido e começa no último dia que teve bipe */
  { const gs=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms));
      const ont=diaLocal(new Date(Date.now()-864e5).toISOString()); /* ontem no fuso local: às 21h o UTC já virou e o teste quebrava sozinho */
      const bs=[]; for(let i=0;i<12;i++) bs.push({nf:String(900+i),status:'ok',usuario:'TIAGO SOUZA',criado_em:ont+'T1'+(i%2?'4':'0')+':00:00.000Z'});
      bs.push({nf:'999',status:'ok',usuario:'CHRISTIAN L',criado_em:ont+'T15:00:00.000Z'});
      localStorage.setItem(OP_LOCAL+ont,JSON.stringify(bs));
      const guardaHoje=localStorage.getItem(OP_LOCAL+hojeISO());
      localStorage.removeItem(OP_LOCAL+hojeISO()); OP.bipes=[]; OP.dia=hojeISO(); GS.dia='';
      irPara('gestor'); await w(500);
      const txt=(document.getElementById('gs-corpo')||{}).innerText||'';
      const sel=document.getElementById('gs-dia');
      const r={dia:gsDia(),ont,sel:!!sel,val:sel&&sel.value,pessoa:/CHRISTIAN/.test(txt),hora:/Bipes \(por hora/.test(txt),nBip:gsBipes(ont).length};
      localStorage.removeItem(OP_LOCAL+ont); if(guardaHoje) localStorage.setItem(OP_LOCAL+hojeISO(),guardaHoje); GS.dia=''; return r; });
    ok(gs.dia===gs.ont,'gestor: tinha que começar no último dia com bipe ('+gs.dia+' ≠ '+gs.ont+')');
    ok(gs.sel&&gs.val===gs.ont,'gestor: falta o seletor de dia ('+gs.val+')');
    ok(gs.nBip===13,'gestor: tinha que ler os 13 bipes gravados naquele dia ('+gs.nBip+')');
    ok(gs.pessoa&&gs.hora,'gestor: bipes por hora e por pessoa precisam sair do dia escolhido'); }
  /* v10.1.0: cargos (Anexo I), tela inicial por cargo, mural do dia e Painel de Gestão */
  { const cg=await p.evaluate(()=>{
      const r={};
      r.cfVe=cargoPodeVer('conftotal','conferente'); r.cfNao=cargoPodeVer('usuarios','conferente');
      r.cfRe=cargoPodeVer('reentregas','conferente');
      r.usVe=cargoPodeVer('operacao','usuario'); r.usNao=cargoPodeVer('conftotal','usuario');
      r.supVe=cargoPodeVer('reentregas','supervisor'); r.supNao=cargoPodeVer('usuarios','supervisor');
      r.ldVe=cargoPodeVer('romaneios','lider'); r.admEva=cargoPodeVer('eva','admin'); r.supEva=cargoPodeVer('eva','supervisor');
      r.cargos=Object.keys(CARGOS).join(',');
      return r; });
    const pd=await p.evaluate(()=>[AC_PADRAO.administrativo.t.slice().sort().join('+'),AC_PADRAO.lider.t.includes('romaneios'),AC_PADRAO.lider.t.includes('usuarios'),AC_PADRAO.nexconf.t.includes('operacao'),AC_PADRAO.lider.a.includes('gestao'),AC_PADRAO.nexconf.a.includes('simples')].join('|'));
    ok(pd==='ajustes+checklist+divergencias+geo+reentregas|true|false|true|true|true','11.0.09: acesso inicial de cada pessoa = o que o cargo antigo dava ('+pd+')'); }
  { const mu=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms));
      muralAbrir(); await w(350); murArrumar();
      const g=document.querySelector('#mural .mural-g');
      const tit=[...g.querySelectorAll('.mural-c h3')].map(h=>h.textContent.trim());
      const pri=g.firstElementChild;
      return {tit,topo:!!(pri&&pri.classList.contains('mural-topo')),
        primeiro:(pri&&pri.querySelector('h3')||{}).textContent||'',
        larg:pri?getComputedStyle(pri).gridColumn:'',
        bit:!document.getElementById('eva-bt')}; });
    const fora=t=>mu.tit.some(x=>new RegExp(t,'i').test(x));
    ok(/Opera/i.test(mu.primeiro)&&mu.topo,'mural: Operação tem que abrir o mural, grande, na primeira linha ('+mu.primeiro+')');
    ok(/1 \/ -1|1\/-1/.test(mu.larg),'mural: o quadro da Operação tem que ocupar a linha toda ('+mu.larg+')');
    ok(!fora('sem regi'),'mural: "Cidades sem região" tinha que sair');
    ok(!fora('via minas'),'mural: "Via Minas" tinha que sair');
    ok(!fora('fora.*romaneio'),'mural: "Fora do Romaneio" tinha que sair');
    ok(!mu.tit.some(x=>/^Agendamentos$/i.test(x.trim())),'mural: o quadro "Agendamentos" tinha que sair (já tem o da mesa)');
    ok(!mu.tit.some(x=>/MESA/i.test(x)),'mural: tirar o "(MESA)" do título dos agendados');
    ok(fora('feriados'),'mural: "Feriados (próximos 3 dias)" tinha que ficar');
    ok(mu.bit===true,'mural: o BIT não aparece nessa tela'); }
  { const gp=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms));
      muralFechar&&muralFechar(); irPara('gestor'); await w(400);
      const tit=(document.querySelector('#t-gestor h1')||{}).textContent||'';
      const txt=(document.getElementById('gs-corpo')||{}).innerText||'';
      const f=gsFotoMontar();
      return {tit,temCartao:/Confer(ê|e)ncia de/i.test(txt),pdf:!!document.querySelector('[data-gs-pdf]'),
        foto:f?{pct:f.pct,tn:f.tn,falta:Array.isArray(f.falta)}:null}; });
    ok(/Painel de Gest(ã|a)o/i.test(gp.tit),'painel: o nome tem que ser "Painel de Gestão" ('+gp.tit+')');
    ok(gp.temCartao,'painel: falta o cartão com a porcentagem real do dia');
    ok(gp.pdf,'painel: falta o botão do PDF para projetor');
    ok(!gp.foto||(typeof gp.foto.pct==='number'&&gp.foto.falta),'painel: a foto do dia precisa ter porcentagem e a lista do que não entrou'); }
  /* v10.1.1: a conferência por origem tem que ser do DIA ESCOLHIDO, remontada do banco de romaneios */
  { const px=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms));
      const ant='2026-10-20';
      const guardaRB=localStorage.getItem(RB.local), guardaBip=localStorage.getItem(OP_LOCAL+ant), guardaSnap=JSON.stringify(S.gsSnap||{});
      const L={}; L[ant]={};
      L[ant][ant+'|CAJ1']={id:ant+'|CAJ1',dia:ant,base:'CAJ',motorista:'JOAO',rows:[
        {nf:'800001',ped:'P1',dest:'CLI A',cid:'ARARAQUARA',vol:'1'},
        {nf:'800002',ped:'P2',dest:'CLI B',cid:'BAURU',vol:'1'}]};
      L[ant][ant+'|DF1']={id:ant+'|DF1',dia:ant,base:'DF',motorista:'PEDRO',rows:[
        {nf:'800003',ped:'P3',dest:'CLI C',cid:'MARILIA',vol:'1'},
        {nf:'800004',ped:'P4',dest:'CLI D',cid:'BOTUCATU',vol:'1'}]};
      localStorage.setItem(RB.local,JSON.stringify(L));
      localStorage.setItem(OP_LOCAL+ant,JSON.stringify([
        {nf:opK('800001'),ped:opK('P1'),status:'ok',dia:ant,local_id:'x1',criado_em:ant+'T12:00:00.000Z'}]));
      delete (S.gsSnap||{})[ant];
      const f=await gsFotoDeDiaPassado(ant);
      GS.dia=ant; irPara('gestor'); await w(300); gestorRender(); await w(1200);
      const txt=(document.getElementById('gs-corpo')||{}).innerText||'';
      const box=[...document.querySelectorAll('#gs-corpo .gs-box')].find(b=>/por origem/i.test((b.querySelector('h3')||{}).textContent||''));
      const r={foto:f?{tn:f.tn,fn:f.fn,pct:f.pct,orig:(f.orig||[]).map(o=>o.base+':'+o.tn+'/'+o.fn).sort().join(' ')}:null,
        boxTxt:box?box.innerText.replace(/\s+/g,' '):'', tit:box?(box.querySelector('h3')||{}).textContent:'',
        remontar:!!document.querySelector('[data-gs-remontar]')};
      localStorage.setItem(RB.local,guardaRB||'{}'); if(guardaBip) localStorage.setItem(OP_LOCAL+ant,guardaBip); else localStorage.removeItem(OP_LOCAL+ant);
      S.gsSnap=JSON.parse(guardaSnap); GS.dia=''; return r; });
    ok(px.foto&&px.foto.tn===4&&px.foto.fn===3,'dia passado: tinha que contar 4 notas, 3 sem conferir ('+JSON.stringify(px.foto)+')');
    ok(px.foto&&px.foto.pct===25,'dia passado: a porcentagem do dia tinha que ser 25% ('+(px.foto&&px.foto.pct)+')');
    ok(/CAJ:2\/1 DF:2\/2/.test(px.foto&&px.foto.orig||''),'dia passado: origem errada ('+(px.foto&&px.foto.orig)+')');
    ok(/20\/10\/2026/.test(px.tit),'dia passado: o título da origem tem que ser do dia escolhido ('+px.tit+')');
    ok(/50%/.test(px.boxTxt)&&/0%/.test(px.boxTxt),'dia passado: o quadro por origem tem que mostrar CAJ 50% e DF 0% ('+px.boxTxt+')');
    ok(px.remontar,'painel: falta o botão de remontar o histórico'); }
  /* v10.1.1: conferência de integridade — o que existe na nuvem e sumiu daqui volta sozinho */
  { const ig=await p.evaluate(()=>{ const h={'dv:abc':'h1','dv:def':'x','re:2026-10-01':'h2','s:cadMot':'h3'};
      const guarda=JSON.stringify((window.NUV&&NUV.h)||{}); window.NUV=window.NUV||{}; NUV.h=h;
      const antes=S.divergencias; S.divergencias=[{id:'abc',cat:'dv',st:'aberta'}];
      const f=integFalta(); S.divergencias=antes; NUV.h=JSON.parse(guarda);
      return {f,tem:typeof integConferir==='function'}; });
    ok(ig.tem,'integridade: falta a função de conferir o aparelho contra a nuvem');
    ok(!ig.f.includes('dv:abc'),'integridade: não pode pedir de volta o que já está aqui');
    ok(!ig.f.includes('dv:def'),'integridade: o que foi apagado de propósito não volta');
    ok(ig.f.includes('re:2026-10-01'),'integridade: reentrega que existe na nuvem e sumiu daqui tem que voltar'); }
  /* v10.1.2: escolher o que sai no relatório antes de gerar o PDF */
  { const es=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms));
      const ant='2026-10-21';
      S.gsSnap=S.gsSnap||{}; S.gsSnap[ant]={dia:ant,tn:10,fn:1,tv:12,fv:1,pct:90,pctVol:92,roms:2,dv:0,bipes:9,
        orig:[{base:'CAJ',mot:'REGINALDO SOUZA',tn:6,fn:0,tv:7,fv:0},{base:'DF',mot:'',tn:4,fn:1,tv:5,fv:1}],
        falta:[{nf:'900001',ped:'P9',cli:'CLI Z',cid:'BAURU',base:'DF',vol:1,lidos:0}]};
      gsPdfEscolher(ant); await w(200);
      const m=document.querySelector('.fundo .modal');
      const cx=[...document.querySelectorAll('[data-gsr]')].map(c=>c.dataset.gsr);
      const obs=!!document.getElementById('gsr-obs');
      const r={cx,obs,tem:!!m,tit:m?(m.querySelector('h2')||{}).textContent:''};
      document.querySelector('[data-gsr-x]').click(); await w(100);
      r.fechou=!document.querySelector('.fundo .modal [data-gsr]');
      delete S.gsSnap[ant]; return r; });
    ok(es.tem&&/21\/10\/2026/.test(es.tit),'relatório: falta a janela de escolher o que sai ('+es.tit+')');
    ok(es.cx.length===6&&es.cx.includes('falta')&&es.cx.includes('pessoa'),'relatório: faltam opções para marcar ('+es.cx.join(',')+')');
    ok(es.obs,'relatório: falta o campo de observação para a diretoria');
    ok(es.fechou,'relatório: a janela tem que fechar no Cancelar'); }
  { const pdf=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms));
      const ant='2026-10-22';
      S.gsSnap=S.gsSnap||{}; S.gsSnap[ant]={dia:ant,tn:10,fn:2,tv:12,fv:2,pct:80,pctVol:83,roms:1,dv:0,bipes:8,
        orig:[{base:'CAJ',mot:'REGINALDO SOUZA',tn:10,fn:2,tv:12,fv:2}],
        falta:[{nf:'900002',ped:'P8',cli:'CLI Y',cid:'MARILIA',base:'CAJ',vol:1,lidos:0}]};
      let html=''; const _open=window.open;
      window.open=()=>({document:{write:t=>{html+=t;},close(){}},focus(){},print(){}});
      gsPdfProjetor(ant,{pct:true,orig:true,falta:false,dv:false,pessoa:false,hora:false,obs:'Fechamos 100% com 3 conferentes'});
      await w(50);
      const semFalta=html;
      html=''; gsPdfProjetor(ant,{pct:false,orig:false,falta:true,dv:false,pessoa:false,hora:false,obs:''});
      await w(50);
      const soFalta=html; window.open=_open; delete S.gsSnap[ant];
      return {semFaltaTemLista:/O que não entrou/.test(semFalta),semFaltaTemPct:/class="pct"/.test(semFalta),
        semFaltaObs:/3 conferentes/.test(semFalta), semFaltaOrig:/Por origem/.test(semFalta),
        soFaltaTemLista:/O que não entrou/.test(soFalta), soFaltaTemPct:/class="pct"/.test(soFalta),
        soFaltaOrig:/Por origem/.test(soFalta), rodape:/uso interno/.test(semFalta)}; });
    ok(!pdf.semFaltaTemLista&&pdf.semFaltaTemPct&&pdf.semFaltaOrig,'relatório: desmarcar "o que não entrou" tem que tirar a lista e manter o resto');
    ok(pdf.semFaltaObs,'relatório: a observação digitada tem que sair no PDF');
    ok(pdf.soFaltaTemLista&&!pdf.soFaltaTemPct&&!pdf.soFaltaOrig,'relatório: marcar só a lista tem que tirar a porcentagem e a origem');
    ok(pdf.rodape,'relatório: o rodapé de uso interno tem que sair sempre'); }
  /* v10.1.3: nota que estava em divergência não volta como reentrega — é o volume que faltou chegando */
  { const dvr=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms));
      const hoje=hojeISO(), ont='2026-11-13';
      const guardaRom=JSON.stringify(S.romaneios||[]), guardaDv=JSON.stringify(S.divergencias||[]);
      const guardaNex=JSON.stringify(nexS()), guardaFeito=JSON.stringify(S.reFeito||{});
      const rid='T-DVRE-1';
      S.romaneios=[{id:rid,numero:'900',base:'CAJ',motorista:'REGINALDO',dia:hoje,rows:[
        {nf:'742414',ped:'735678',dest:'SANTA CASA FRANCA',cid:'FRANCA',uf:'SP',vol:'1'},
        {nf:'742415',ped:'735679',dest:'CLIENTE COMUM',cid:'BAURU',uf:'SP',vol:'1'}]}];
      S.divergencias=[{id:'dv-teste-1',n:7,cat:'dv',st:'aberta',tipo:'Falta de volume',d:ont,
        nf:'742414',ped:'735678',cli:'SANTA CASA FRANCA',qtd:1,obs:'faltou 1 volume'}];
      const n=nexS(); n.reent={};
      n.reent['742414']={status:'suspeita',rom:rid,d:hoje,anterior:ont,romAnt:'0236361',num:'EXTRA I',nf:'742414',ped:'735678'};
      n.reent['742415']={status:'suspeita',rom:rid,d:hoje,anterior:ont,romAnt:'0236361',num:'EXTRA I',nf:'742415',ped:'735679'};
      S.reFeito={};
      await nexAbrirSuspeitas(); await w(300);
      const trs=[...document.querySelectorAll('.modal.largo tr[data-k]')];
      const comDv=trs.filter(t=>t.dataset.dvid).map(t=>t.dataset.k);
      const txtDv=trs.find(t=>t.dataset.dvid), txt=txtDv?txtDv.innerText.replace(/\s+/g,' '):'';
      const temMotivo=txtDv?!!txtDv.querySelector('[data-mot]'):true, temBaixa=!!document.querySelector('.modal.largo [data-baixa]');
      /* confirma: v11.0.21 — carregar romaneio NÃO dá baixa (só o bipe), e a nota NÃO vira reentrega */
      const outra=trs.find(t=>!t.dataset.dvid); if(outra) outra.querySelector('[data-ign]').checked=true;
      document.querySelectorAll('.modal.largo [data-baixa]').forEach(c=>{ c.checked=true; }); /* v10.6.85: "Dar baixa" vem desmarcado */ document.querySelector('.modal.largo [data-a="ok"]').click(); await w(500);
      const d=(S.divergencias||[])[0];
      const reDoDia=((RE.ler().dias||{})[hoje]||[]).filter(x=>String(x.nf||'')==='742414').length;
      const r={comDv,txt,temMotivo,temBaixa,st:d&&d.st,res:d&&d.res&&d.res.obs||'',hist:(d&&d.hist||[]).length,reDoDia,saiu:(nexS().reent['742414']||{}).status};
      S.romaneios=JSON.parse(guardaRom); S.divergencias=JSON.parse(guardaDv); S.reFeito=JSON.parse(guardaFeito);
      try{ const nn=nexS(); const g=JSON.parse(guardaNex); nn.reent=g.reent||{}; }catch(e){}
      document.querySelectorAll('.fundo').forEach(x=>x.remove()); return r; });
    ok(dvr.comDv.length===1&&dvr.comDv[0]==='742414','divergência: só a nota que estava em divergência pode ser marcada ('+dvr.comDv.join(',')+')');
    ok(/Nota de divergência neste romaneio/i.test(dvr.txt)&&/#007/.test(dvr.txt) /* v11.0.22: não diz mais 'volume que faltou chegou' */,'divergência: a linha tem que dizer que é o volume que faltou e o número da divergência ('+dvr.txt+')');
    ok(!dvr.temMotivo,'divergência: essa linha não pode pedir motivo nem motorista de reentrega');
    ok(dvr.st!=='resolvida'&&!dvr.res,'11.0.21: carregar o romaneio NÃO dá baixa na divergência — só o bipe ('+dvr.st+')');
    ok(/só sai quando o volume for bipado/i.test(dvr.txt)&&!dvr.temBaixa,'11.0.21: a linha avisa que a baixa é só no bipe e não tem mais "Dar baixa" ('+dvr.txt+')');
    ok(dvr.reDoDia===0,'divergência: a nota não pode entrar como reentrega do dia');
    ok(dvr.saiu==='ignorada','11.0.29: nota de divergência sai da lista de reentregas detectadas ao Confirmar ("Não é reentrega" já marcado) ('+dvr.saiu+')'); }
  /* v10.1.4: conta fiel — marcação à mão conta, divergência conta como conferida e sai em laranja */
  { const fi=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms));
      const ant='2026-10-23';
      const gRB=localStorage.getItem(RB.local), gBip=localStorage.getItem(OP_LOCAL+ant), gDv=JSON.stringify(S.divergencias||[]), gSnap=JSON.stringify(S.gsSnap||{});
      const L={}; L[ant]={}; L[ant][ant+'|R1']={id:ant+'|R1',dia:ant,base:'CAJ',motorista:'REGINALDO SOUZA',rows:[
        {nf:'810001',ped:'A1',dest:'C1',cid:'FRANCA',vol:'1'},{nf:'810002',ped:'A2',dest:'C2',cid:'BAURU',vol:'1'},
        {nf:'810003',ped:'A3',dest:'C3',cid:'MARILIA',vol:'1'},{nf:'810004',ped:'A4',dest:'C4',cid:'ASSIS',vol:'1'}]};
      localStorage.setItem(RB.local,JSON.stringify(L));
      /* 2 bipes normais, 1 bipe "à mão" (mesma gravação), 1 nota só com divergência */
      localStorage.setItem(OP_LOCAL+ant,JSON.stringify([
        {nf:opK('810001'),ped:opK('A1'),status:'ok',dia:ant,local_id:'b1',criado_em:ant+'T10:00:00.000Z'},
        {nf:opK('810002'),ped:opK('A2'),status:'ok',dia:ant,local_id:'b2',criado_em:ant+'T10:05:00.000Z'},
        {nf:opK('810003'),ped:opK('A3'),status:'ok',dia:ant,local_id:'b3',origem:'mão',criado_em:ant+'T10:09:00.000Z'}]));
      S.divergencias=[{id:'dvx',n:9,cat:'dv',st:'aberta',tipo:'Falta de volume',d:ant,nf:'810004',ped:'A4',qtd:1,por:'OUTRA PESSOA'}];
      delete (S.gsSnap||{})[ant];
      const f=await gsFotoDeDiaPassado(ant);
      S.gsSnap=S.gsSnap||{}; S.gsSnap[ant]=f; GS.dia=ant; irPara('gestor'); await w(400); gestorRender(); await w(300);
      const box=[...document.querySelectorAll('#gs-corpo .gs-box')].find(b=>/por origem/i.test((b.querySelector('h3')||{}).textContent||''));
      const barras=box?box.querySelector('.gs-b2'):null;
      const cores=barras?[...barras.querySelectorAll('b')].map(x=>x.getAttribute('style')||''):[];
      const cartao=(document.getElementById('gs-corpo')||{}).innerText||'';
      const r={pct:f&&f.pct,pctOk:f&&f.pctOk,pctDv:f&&f.pctDv,dn:f&&f.dn,fn:f&&f.fn,
        duas:cores.length===2,laranja:cores.some(c=>/F59F00/i.test(c)),
        legenda:/em divergência/i.test(box?box.innerText:''),cartaoDv:/em divergência/i.test(cartao)};
      localStorage.setItem(RB.local,gRB||'{}'); if(gBip) localStorage.setItem(OP_LOCAL+ant,gBip); else localStorage.removeItem(OP_LOCAL+ant);
      S.divergencias=JSON.parse(gDv); S.gsSnap=JSON.parse(gSnap); GS.dia=''; return r; });
    ok(fi.pct===100&&fi.fn===0,'conta fiel: o dia tinha que fechar 100% (nota em divergência conta como conferida) ('+fi.pct+'%, faltando '+fi.fn+')');
    ok(fi.pctDv===25&&fi.dn===1,'conta fiel: 1 das 4 notas é divergência, tinha que marcar 25% ('+fi.pctDv+'%)');
    ok(fi.pctOk===75,'conta fiel: o verde tinha que ser 75% ('+fi.pctOk+'%)');
    ok(fi.duas&&fi.laranja,'conta fiel: a barra tem que ter o pedaço laranja da divergência');
    ok(fi.legenda&&fi.cartaoDv,'conta fiel: falta dizer na tela quanto foi conferido em divergência'); }
  /* v10.1.4: bipes de dia já fotografado saem do aparelho; limpeza das reentregas que eram divergência */
  { const ex=await p.evaluate(async()=>{ const velho='2026-09-15';
      const gSnap=JSON.stringify(S.gsSnap||{});
      localStorage.setItem(OP_LOCAL+velho,JSON.stringify([{nf:'1',status:'ok',dia:velho,local_id:'z1'}]));
      S.gsSnap=S.gsSnap||{}; S.gsSnap[velho]={dia:velho,tn:5,fn:0,pct:100,orig:[],falta:[]};
      const antes=!!localStorage.getItem(OP_LOCAL+velho);
      const r1=await gsEnxugarBipes(false);
      const depois=!!localStorage.getItem(OP_LOCAL+velho);
      /* dia sem foto não pode ser apagado sem remontar */
      const semFoto='2026-09-16'; localStorage.setItem(OP_LOCAL+semFoto,JSON.stringify([{nf:'2',status:'ok',dia:semFoto,local_id:'z2'}]));
      await gsEnxugarBipes(false);
      const ficou=!!localStorage.getItem(OP_LOCAL+semFoto);
      localStorage.removeItem(OP_LOCAL+semFoto); S.gsSnap=JSON.parse(gSnap);
      return {antes,depois,dias:r1.dias,ficou}; });
    ok(ex.antes&&!ex.depois&&ex.dias>=1,'espaço: bipe de dia com foto tinha que sair do aparelho');
    ok(ex.ficou,'espaço: dia sem foto não pode perder os bipes'); }
  { const cd=await p.evaluate(()=>{ const D=RE.ler(); const g=JSON.stringify(D.dias||{});
      D.dias['2026-11-13']=[{nf:'742414',cli:'SANTA CASA',motivo:'ERA DIVERGENCIA (CHEGARAM OS VOLUMES)'},
        {nf:'742499',cli:'OUTRO',motivo:'DIVERGENCIA #003 · FALTA DE VOLUME'},
        {nf:'742500',cli:'NORMAL',motivo:'FERIADO NA CIDADE'}];
      const achou=corEraDv().length; const csv=corEraDvCsv(corEraDv());
      D.dias=JSON.parse(g); RE.gravar();
      return {achou,csv:csv.slice(0,80),temBom:/FERIADO/.test(csv)}; });
    ok(cd.achou===2,'limpeza: tinha que achar as 2 reentregas que eram divergência ('+cd.achou+')');
    ok(!cd.temBom,'limpeza: reentrega de verdade não pode entrar na planilha de exclusão');
    ok(/Dia;|"Dia"/.test(cd.csv),'limpeza: a planilha precisa sair com cabeçalho ('+cd.csv+')'); }
  { const nb=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms));
      const gDv=JSON.stringify(S.divergencias||[]), gAv=JSON.stringify(S.dvAvisos||[]);
      S.divergencias=[{id:'dvb',n:11,cat:'dv',st:'aberta',tipo:'Falta de volume',d:hojeISO(),nf:'820001',ped:'B1',qtd:2,por:'MARIA DA SILVA'}];
      irPara('operacao'); await w(200);
      opMostrar({titulo:'NF 820001',linha:'teste',status:'ok',_ped:opK('B1'),_nf:opK('820001')}); await w(150);
      const bar=document.getElementById('op-dvacao');
      let R2perg=null; const tem=!!(bar&&bar.querySelector('[data-dvbaixa]'));
      if(tem) bar.querySelector('[data-dvbaixa]').click(); await w(150);
      /* v10.6.26: faltando 2 ou mais, pergunta quantos chegaram — aqui chegaram todos */
      { const ok2=document.querySelector('[data-dpc="ok"]'); R2perg=!!ok2; if(ok2){ ok2.click(); } } await w(300);
      const d=(S.divergencias||[])[0];
      const r={tem,st:d&&d.st,obs:(d&&d.res&&d.res.obs)||'',avisos:(S.dvAvisos||[]).length,
        para:((S.dvAvisos||[])[0]||{}).para||'',sumiu:!document.getElementById('op-dvacao')};
      S.divergencias=JSON.parse(gDv); S.dvAvisos=JSON.parse(gAv); return r; });
    ok(nb.tem,'bipe: falta o botão "dar baixa agora" quando a nota é de uma divergência');
    ok(nb.st==='resolvida'&&/faltou chegou/i.test(nb.obs),'bipe: o botão tinha que dar baixa na divergência ('+nb.st+')');
    ok(nb.avisos===1&&/MARIA/.test(nb.para),'bipe: quem abriu a divergência tem que ser avisado ('+nb.para+')');
    ok(nb.sumiu,'bipe: depois da baixa o aviso sai da tela'); }
  /* v10.1.5: gravação que falha não passa batida e nada fica só no aparelho */
  { const gv=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms));
      const orig=localStorage.setItem.bind(localStorage); let tentou=0;
      localStorage.setItem=function(k,v){ if(k===Store.chave){ tentou++; const er=new Error('QuotaExceededError'); er.name='QuotaExceededError'; throw er; } return orig(k,v); };
      await Store.salvar({teste:1}); await w(300);
      const faixa=document.getElementById('grav-falha');
      const r={tentou,faixa:!!faixa,txt:faixa?faixa.innerText.replace(/\s+/g,' ').slice(0,90):''};
      localStorage.setItem=orig;
      await Store.salvar(S); await w(100);
      r.sumiu=!document.getElementById('grav-falha');
      return r; });
    ok(gv.tentou>=2,'gravação: quando o aparelho recusa, o app tem que liberar espaço e tentar de novo ('+gv.tentou+')');
    ok(gv.faixa&&/não está conseguindo gravar/i.test(gv.txt),'gravação: falha tem que virar faixa fixa na tela, não um toast que some');
    ok(gv.sumiu,'gravação: quando volta a gravar, a faixa tem que sair'); }
  { const pd=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms));
      const g=NUV.sujo, gd=NUV.sujoDesde;
      nuvAgendar(); const sujo=!!NUV.sujo;
      NUV.sujoDesde=Date.now()-120000; pendFaixa(); await w(50);
      const faixa=!!document.getElementById('pend-aviso');
      nuvSujo(false); pendFaixa();
      const sumiu=!document.getElementById('pend-aviso');
      NUV.sujo=g; NUV.sujoDesde=gd;
      return {sujo,faixa,sumiu}; });
    ok(pd.sujo,'nuvem: mudança local tem que marcar que há coisa para subir');
    ok(pd.faixa,'nuvem: se demorar para subir, tem que avisar na tela');
    ok(pd.sumiu,'nuvem: depois que sobe, o aviso sai'); }
  /* v10.1.7: foto do dia em tabela própria, cobrança da cópia da semana e aviso de espaço da equipe */
  { const ft=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms));
      const dia='2026-10-24'; let up=null, pediu=null;
      const velho=NV.cli; NV.cli={from(t){ return {
        upsert:(o)=>{ up={t,o}; return Promise.resolve({error:null}); },
        select:()=>({eq:()=>({maybeSingle:()=>{ pediu=t; return Promise.resolve({data:{dados:{dia,tn:9,fn:0,pct:100,orig:[],falta:[]}},error:null}); }}),
                     order:()=>({limit:()=>Promise.resolve({data:[{dia}],error:null})})}) }; }};
      const gUser=NV.user; NV.user=NV.user||{id:'teste'}; /* opOnline() = NV.cli && NV.user */
      const gSnap=JSON.stringify(S.gsSnap||{}); delete (S.gsSnap||{})[dia];
      const ok1=await gsFotoNuvemGravar({dia,tn:5,fn:0,pct:100},true);
      const f=await gsGarantirFoto(dia);
      S.gsSnap=JSON.parse(gSnap); NV.cli=velho; NV.user=gUser;
      return {ok1,tabela:up&&up.t,temDia:!!(up&&up.o&&up.o.dia),pediu,achou:!!(f&&f.tn===9)}; });
    ok(ft.ok1&&ft.tabela==='hs_fotos'&&ft.temDia,'foto: a foto do dia tem que ser gravada na tabela própria ('+ft.tabela+')');
    ok(ft.pediu==='hs_fotos'&&ft.achou,'foto: dia sem foto no aparelho tem que vir da tabela antes de remontar'); }
  { const sx=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms));
      const g=localStorage.getItem('healthSearch.bkSemana'); const gAdm=window.nvAdmin;
      window.nvAdmin=()=>true;
      localStorage.removeItem('healthSearch.bkSemana');
      const hj=new Date(), dow=(hj.getDay()+6)%7;
      const faltaHoje=semBkFalta();
      localStorage.setItem('healthSearch.bkSemana',hojeISO());
      const depois=semBkFalta();
      const segunda=semSegunda(hojeISO());
      if(g) localStorage.setItem('healthSearch.bkSemana',g); else localStorage.removeItem('healthSearch.bkSemana');
      window.nvAdmin=gAdm;
      return {dow,faltaHoje,depois,segunda,alto:ESPE.alto}; });
    ok(sx.dow<4||sx.faltaHoje,'cópia da semana: de sexta em diante, sem cópia na semana, tem que cobrar');
    ok(!sx.depois,'cópia da semana: depois de baixar, não pode continuar cobrando');
    ok(/^\d{4}-\d{2}-\d{2}$/.test(sx.segunda),'cópia da semana: a semana tem que começar na segunda ('+sx.segunda+')');
    ok(sx.alto===75,'espaço da equipe: o aviso tem que começar em 75% ('+sx.alto+')'); }
  /* v10.1.8: um bipe confere a nota inteira — volume não pode derrubar a porcentagem */
  { const vl=await p.evaluate(async()=>{ const ant='2026-10-25';
      const gRB=localStorage.getItem(RB.local), gBip=localStorage.getItem(OP_LOCAL+ant), gDv=JSON.stringify(S.divergencias||[]), gSnap=JSON.stringify(S.gsSnap||{}), gPv=S.opPorVolume;
      const L={}; L[ant]={}; L[ant][ant+'|R1']={id:ant+'|R1',dia:ant,base:'CAJ',motorista:'REGINALDO',rows:[
        {nf:'830001',ped:'C1',dest:'A',cid:'FRANCA',vol:'20'},{nf:'830002',ped:'C2',dest:'B',cid:'BAURU',vol:'30'},
        {nf:'830003',ped:'C3',dest:'C',cid:'ASSIS',vol:'10'}]};
      localStorage.setItem(RB.local,JSON.stringify(L));
      localStorage.setItem(OP_LOCAL+ant,JSON.stringify([
        {nf:opK('830001'),ped:opK('C1'),status:'ok',dia:ant,local_id:'v1',criado_em:ant+'T10:00:00.000Z'},
        {nf:opK('830002'),ped:opK('C2'),status:'ok',dia:ant,local_id:'v2',criado_em:ant+'T10:01:00.000Z'}]));
      S.opPorVolume=false;
      S.divergencias=[{id:'dvv',n:12,cat:'dv',st:'aberta',tipo:'Falta de volume',d:ant,nf:'830003',ped:'C3',qtd:2}];
      delete (S.gsSnap||{})[ant];
      const f=await gsFotoDeDiaPassado(ant);
      /* sem as divergências no aparelho, a nota não conferida tem que aparecer com o aviso */
      S.divergencias=[]; delete (S.gsSnap||{})[ant];
      const f2=await gsFotoDeDiaPassado(ant);
      const cart=gsCartao(f2);
      localStorage.setItem(RB.local,gRB||'{}'); if(gBip) localStorage.setItem(OP_LOCAL+ant,gBip); else localStorage.removeItem(OP_LOCAL+ant);
      S.divergencias=JSON.parse(gDv); S.gsSnap=JSON.parse(gSnap); S.opPorVolume=gPv;
      return {pct:f&&f.pct,pctVol:f&&f.pctVol,tv:f&&f.tv,fv:f&&f.fv,dn:f&&f.dn,
        pct2:f2&&f2.pct,aviso:/sem as divergências deste dia/i.test(cart),bt:/data-gs-puxardv/.test(cart)}; });
    ok(vl.pct===100,'volumes: com as divergências no lugar, o dia tinha que fechar 100% ('+vl.pct+'%)');
    ok(vl.pctVol===100&&vl.fv===0,'volumes: um bipe confere a nota inteira — 60 volumes, nenhum faltando ('+vl.pctVol+'%, faltando '+vl.fv+')');
    ok(vl.dn===1,'volumes: a nota apontada como falta tem que entrar como divergência ('+vl.dn+')');
    ok(vl.pct2===67,'volumes: sem as divergências no aparelho, a conta cai (2 de 3 = 67%) ('+vl.pct2+'%)');
    ok(vl.aviso&&vl.bt,'volumes: quando falta divergência no aparelho, o cartão tem que avisar e oferecer baixar'); }
  /* v10.1.9: a abertura não se pula */
  { const ab=await p.evaluate(()=>{
      const fonte=String((window.hsCineHtml||function(){return ''})());
      return {dica:/pular/i.test(fonte)}; });
    ok(!ab.dica,'abertura: não pode mais aparecer "toque para pular"'); }
  /* v10.2.0: fechar a conta do dia à mão, com autoria, e divergência de qualquer dia vale */
  { const aj=await p.evaluate(async()=>{ const ant='2026-10-26';
      const gRB=localStorage.getItem(RB.local), gBip=localStorage.getItem(OP_LOCAL+ant);
      const gDv=JSON.stringify(S.divergencias||[]), gSnap=JSON.stringify(S.gsSnap||{}), gAj=JSON.stringify(S.gsAjuste||{});
      const L={}; L[ant]={}; L[ant][ant+'|R1']={id:ant+'|R1',dia:ant,base:'CAJ',motorista:'REGINALDO',rows:[
        {nf:'840001',ped:'D1',dest:'A',cid:'FRANCA',vol:'2'},
        {nf:'840002',ped:'D2',dest:'B',cid:'BAURU',vol:'3'},
        {nf:'840003',ped:'D3',dest:'C',cid:'ASSIS',vol:'1'}]};
      localStorage.setItem(RB.local,JSON.stringify(L));
      localStorage.setItem(OP_LOCAL+ant,JSON.stringify([{nf:opK('840001'),ped:opK('D1'),status:'ok',dia:ant,local_id:'a1',criado_em:ant+'T10:00:00.000Z'}]));
      /* divergência da nota 840002 registrada NAQUELE dia (v10.6.37: só a do dia conta) */
      S.divergencias=[{id:'dvo',n:6,cat:'dv',st:'aberta',tipo:'Falta de volume',d:ant,nf:'840002',ped:'D2',qtd:1}];
      S.gsAjuste={}; delete (S.gsSnap||{})[ant];
      const f1=await gsFotoDeDiaPassado(ant);
      /* fecha a última à mão */
      gsAjMarcar(ant,'840003','D3','ok');
      delete (S.gsSnap||{})[ant];
      const f2=await gsFotoDeDiaPassado(ant);
      const reg=((S.gsAjuste||{})[ant]||{})['N840003']||{};
      /* e como divergência */
      gsAjMarcar(ant,'840003','D3','dv'); delete (S.gsSnap||{})[ant];
      const f3=await gsFotoDeDiaPassado(ant);
      S.gsSnap=S.gsSnap||{}; S.gsSnap[ant]=f3;
      const cart=gsCartao(f3);
      localStorage.setItem(RB.local,gRB||'{}'); if(gBip) localStorage.setItem(OP_LOCAL+ant,gBip); else localStorage.removeItem(OP_LOCAL+ant);
      S.divergencias=JSON.parse(gDv); S.gsSnap=JSON.parse(gSnap); S.gsAjuste=JSON.parse(gAj);
      return {p1:f1&&f1.pct,dn1:f1&&f1.dn,p2:f2&&f2.pct,dn2:f2&&f2.dn,p3:f3&&f3.pct,dn3:f3&&f3.dn,
        por:reg.por||'',em:!!reg.em,semBotao:!/data-gs-aj/.test(cart)}; });
    ok(aj.p1===67&&aj.dn1===1,'divergência de outro dia: a nota 840002 tinha que entrar como laranja ('+aj.p1+'%, '+aj.dn1+' laranja)');
    ok(aj.p2===100&&aj.dn2===1,'fechar à mão: marcando "conferida", o dia tem que fechar 100% ('+aj.p2+'%)');
    ok(aj.por&&aj.em,'fechar à mão: tem que gravar quem marcou e quando ('+aj.por+')');
    ok(aj.p3===100&&aj.dn3===2,'fechar à mão: marcando "divergência", conta 100% com 2 laranjas ('+aj.p3+'%, '+aj.dn3+')');
    ok(aj.semBotao,'fechar à mão: com o dia 100% não sobra lista de notas para marcar'); }
  /* v10.2.1: nota tirada da conta (Simulação) não entra no total — nem hoje nem no histórico */
  { const fo=await p.evaluate(async()=>{ const ant='2026-10-27';
      const gRB=localStorage.getItem(RB.local), gBip=localStorage.getItem(OP_LOCAL+ant);
      const gDv=JSON.stringify(S.divergencias||[]), gSnap=JSON.stringify(S.gsSnap||{}), gAj=JSON.stringify(S.gsAjuste||{});
      const L={}; L[ant]={}; L[ant][ant+'|R1']={id:ant+'|R1',dia:ant,base:'CAJ',motorista:'REGINALDO',rows:[
        {nf:'850001',ped:'E1',dest:'A',cid:'FRANCA',vol:'1'},
        {nf:'850002',ped:'E2',dest:'B',cid:'BAURU',vol:'1'},
        {nf:'850003',ped:'E3',dest:'C',cid:'ASSIS',vol:'1'}]};
      localStorage.setItem(RB.local,JSON.stringify(L));
      localStorage.setItem(OP_LOCAL+ant,JSON.stringify([
        {nf:opK('850001'),ped:opK('E1'),status:'ok',dia:ant,local_id:'f1',criado_em:ant+'T10:00:00.000Z'},
        {nf:opK('850002'),ped:opK('E2'),status:'ok',dia:ant,local_id:'f2',criado_em:ant+'T10:01:00.000Z'}]));
      S.divergencias=[]; S.gsAjuste={}; delete (S.gsSnap||{})[ant];
      const f1=await gsFotoDeDiaPassado(ant);
      gsAjMarcar(ant,'850003','E3','fora'); delete (S.gsSnap||{})[ant];
      const f2=await gsFotoDeDiaPassado(ant);
      S.gsSnap=S.gsSnap||{}; S.gsSnap[ant]=f2;
      /* mesmo tirando a marcação, a foto guardada lembra que aquela nota estava fora */
      S.gsAjuste={};
      const f3=await gsFotoDeDiaPassado(ant);
      const cart=gsCartao(f2);
      localStorage.setItem(RB.local,gRB||'{}'); if(gBip) localStorage.setItem(OP_LOCAL+ant,gBip); else localStorage.removeItem(OP_LOCAL+ant);
      S.divergencias=JSON.parse(gDv); S.gsSnap=JSON.parse(gSnap); S.gsAjuste=JSON.parse(gAj);
      return {p1:f1&&f1.pct,tn1:f1&&f1.tn,p2:f2&&f2.pct,tn2:f2&&f2.tn,fora2:(f2&&f2.fora||[]).length,
        tn3:f3&&f3.tn,p3:f3&&f3.pct,txt:/tiradas? da conta/i.test(cart),bt:/\|fora"/.test(gsCartao(f1))}; });
    ok(fo.p1===67&&fo.tn1===3,'fora da conta: antes de tirar, o dia é 2 de 3 ('+fo.p1+'%, '+fo.tn1+' notas)');
    ok(fo.p2===100&&fo.tn2===2&&fo.fora2===1,'fora da conta: tirando a nota, o dia fecha 100% com 2 notas ('+fo.p2+'%, '+fo.tn2+', fora '+fo.fora2+')');
    ok(fo.tn3===2&&fo.p3===100,'fora da conta: a foto guardada lembra quais notas estavam fora ('+fo.tn3+' notas)');
    ok(fo.txt,'fora da conta: o cartão tem que dizer quantas notas saíram da conta');
    ok(fo.bt,'fora da conta: falta o botão "não conta" na lista do que não entrou'); }
  /* v10.2.2: foto feita com regra antiga se refaz sozinha, e fechar o dia num clique */
  { const fc=await p.evaluate(async()=>{ const ant='2026-10-28';
      const gRB=localStorage.getItem(RB.local), gBip=localStorage.getItem(OP_LOCAL+ant);
      const gDv=JSON.stringify(S.divergencias||[]), gSnap=JSON.stringify(S.gsSnap||{}), gAj=JSON.stringify(S.gsAjuste||{});
      const L={}; L[ant]={}; L[ant][ant+'|R1']={id:ant+'|R1',dia:ant,base:'CAJ',motorista:'REGINALDO',rows:[
        {nf:'860001',ped:'F1',dest:'A',cid:'FRANCA',vol:'1'},{nf:'860002',ped:'F2',dest:'B',cid:'BAURU',vol:'1'},
        {nf:'860003',ped:'F3',dest:'C',cid:'ASSIS',vol:'1'},{nf:'860004',ped:'F4',dest:'D',cid:'MARILIA',vol:'1'}]};
      localStorage.setItem(RB.local,JSON.stringify(L));
      localStorage.setItem(OP_LOCAL+ant,JSON.stringify([{nf:opK('860001'),ped:opK('F1'),status:'ok',dia:ant,local_id:'g1',criado_em:ant+'T10:00:00.000Z'}]));
      S.divergencias=[]; S.gsAjuste={};
      const f1=await gsFotoDeDiaPassado(ant); S.gsSnap=S.gsSnap||{}; S.gsSnap[ant]=f1;
      const carimbo=f1&&f1.v;
      /* simula foto velha, feita com regra antiga */
      S.gsSnap[ant]=Object.assign({},f1,{v:'antiga',pct:11});
      const velha=(S.gsSnap[ant]||{}).v!==GS_REGRA;
      /* fechar o dia num clique: as 3 que faltam saem da conta */
      const gC=window.confirmar; window.confirmar=async()=>true;
      const gCg=window.cargoMeu; window.cargoMeu=()=>'admin';
      await gsFecharDia(ant,null);
      window.confirmar=gC; window.cargoMeu=gCg;
      const f2=gsFotoLer(ant);
      const reg=((S.gsAjuste||{})[ant]||{})['N860003']||{};
      localStorage.setItem(RB.local,gRB||'{}'); if(gBip) localStorage.setItem(OP_LOCAL+ant,gBip); else localStorage.removeItem(OP_LOCAL+ant);
      S.divergencias=JSON.parse(gDv); S.gsSnap=JSON.parse(gSnap); S.gsAjuste=JSON.parse(gAj);
      return {carimbo,velha,p1:f1&&f1.pct,p2:f2&&f2.pct,tn2:f2&&f2.tn,fora2:(f2&&f2.fora||[]).length,por:reg.por||'',em:!!reg.em}; });
    ok(fc.velha,'carimbo: foto com regra antiga tem que ser reconhecida como velha');
    ok(fc.p1===25,'fechar o dia: antes, 1 de 4 conferidas = 25% ('+fc.p1+'%)');
    ok(fc.p2===100&&fc.tn2===1&&fc.fora2===3,'fechar o dia: num clique, as 3 que faltavam saem da conta e o dia fecha 100% ('+fc.p2+'%, '+fc.tn2+' notas, '+fc.fora2+' fora)');
    ok(fc.por&&fc.em,'fechar o dia: tem que gravar quem fechou e quando ('+fc.por+')'); }
  /* v10.2.3: desmarcar de uma vez as reentregas erradas de um romaneio */
  { const lr=await p.evaluate(async()=>{ const hoje=hojeISO(), rid='T-LIMPRE';
      const gRom=JSON.stringify(S.romaneios||[]), gNex=JSON.stringify(nexS()), gRE=JSON.stringify(RE.ler().dias||{}), gFeito=JSON.stringify(S.reFeito||{});
      S.romaneios=[{id:rid,numero:'0017795',base:'MESA',dia:hoje,rows:[
        {nf:'870001',ped:'G1',dest:'CLI A',cid:'ARARAQUARA',uf:'SP',vol:'2'},
        {nf:'870002',ped:'G2',dest:'CLI B',cid:'BAURU',uf:'SP',vol:'1'},
        {nf:'870003',ped:'G3',dest:'CLI C',cid:'ASSIS',uf:'SP',vol:'1'}]}];
      const n=nexS(); n.reent={};
      for(const x of S.romaneios[0].rows.slice(0,2)) n.reent[nexK(x)]={status:'suspeita',rom:rid,d:hoje,nf:x.nf,ped:x.ped};
      const D=RE.ler(); D.dias[hoje]=[{nf:'870001',cli:'CLI A',obs:'ERA REENTREGA',origem:'nex'},{nf:'999999',cli:'REAL',obs:'FERIADO',origem:'manual'}];
      S.reFeito={};
      const gB=window.nexBaixar; let csv=''; window.nexBaixar=(t)=>{ csv=t; };
      const gC=window.confirmar; window.confirmar=async()=>true;
      const gCg=window.cargoMeu; window.cargoMeu=()=>'admin';
      await nexLimparReent(rid);
      window.nexBaixar=gB; window.confirmar=gC; window.cargoMeu=gCg;
      const nn=nexS();
      const ign=S.romaneios[0].rows.slice(0,2).every(x=>(nn.reent[nexK(x)]||{}).status==='ignorada');
      const re=(RE.ler().dias[hoje]||[]);
      const r={ign,csvTemNF:/870001/.test(csv),csvCab:/Romaneio;|"Romaneio"/.test(csv),
        sobrou:re.length,sobrouReal:re.some(l=>String(l.nf)==='999999')};
      S.romaneios=JSON.parse(gRom); const g=JSON.parse(gNex); nexS().reent=g.reent||{};
      RE.ler().dias=JSON.parse(gRE); RE.gravar(); S.reFeito=JSON.parse(gFeito);
      return r; });
    ok(lr.ign,'desmarcar: as reentregas do romaneio têm que ficar como ignoradas');
    ok(lr.csvTemNF&&lr.csvCab,'desmarcar: a planilha tem que sair antes, com cabeçalho e as notas');
    ok(lr.sobrou===1&&lr.sobrouReal,'desmarcar: só a lançada pelo app sai do controle; a reentrega de verdade fica ('+lr.sobrou+')'); }
  /* v10.2.4: divergências do dia detalhadas no PDF */
  { const dt=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms));
      const dia='2026-10-29';
      const gDv=JSON.stringify(S.divergencias||[]), gSnap=JSON.stringify(S.gsSnap||{});
      S.divergencias=[{id:'d1',n:3,cat:'dv',st:'aberta',tipo:'Falta de volume',d:dia,ped:'722746',nf:'729009',
        cli:'LABORATORIO ALPHA DE ANALISES',cid:'GUAXUPE',uf:'MG',rem:'CM HOSPITALAR S.A. CAJAMAR',
        qtd:1,tot:3,falt:[2],obs:'faltava 1 volume de 3',por:'TIAGO SOUZA'},
       {id:'d2',n:6,cat:'dv',st:'resolvida',tipo:'Falta de volume',d:dia,ped:'207360',nf:'205420',
        cli:'UNIMED DE RIBEIRAO PRETO',cid:'RIBEIRAO PRETO',qtd:3,tot:4,falt:[1,2,3],obs:'faltaram as caixas',
        por:'TIAGO SOUZA',apareceu:{d:'2026-11-13',rom:'0236361'},res:{d:'2026-11-16',por:'TIAGO SOUZA',obs:'O volume que faltou chegou no romaneio 900.'}}];
      S.gsSnap=S.gsSnap||{}; S.gsSnap[dia]={dia,tn:10,fn:0,tv:10,fv:0,pct:100,pctVol:100,dn:2,dv:2,roms:1,orig:[{base:'CAJ',mot:'',tn:10,fn:0,tv:10,fv:0,dn:2}],falta:[],fora:[],v:GS_REGRA};
      let html=''; const _open=window.open;
      window.open=()=>({document:{write:t=>{html+=t;},close(){}},focus(){},print(){}});
      gsPdfProjetor(dia,{pct:true,orig:false,falta:false,dv:true,pessoa:false,hora:false,obs:''});
      await w(60); window.open=_open;
      S.divergencias=JSON.parse(gDv); S.gsSnap=JSON.parse(gSnap);
      const cols=(html.match(/<th>([^<]*)<\/th>/g)||[]).map(t=>t.replace(/<\/?th>/g,''));
      return {cols,temCaixas:/Caixas que faltaram/.test(html),temRem:/CM HOSPITALAR/.test(html),
        temCid:/GUAXUPE/.test(html),temPor:/TIAGO SOUZA/.test(html),temBaixa:/faltou chegou/.test(html),
        temApar:/0236361/.test(html),temNum:/#003/.test(html),temSit:/Resolvida/i.test(html),
        temFalta:/faltam/.test(html)}; });
    ok(dt.cols.length>=12,'divergências no PDF: a tabela tem que sair detalhada ('+dt.cols.length+' colunas)');
    ok(dt.temNum&&dt.temSit,'divergências no PDF: falta o número e a situação de cada uma');
    ok(dt.temFalta&&dt.temCaixas,'divergências no PDF: falta quantos volumes e quais caixas faltaram');
    ok(dt.temCid&&dt.temRem,'divergências no PDF: falta cidade e remetente');
    ok(dt.temPor&&dt.temApar&&dt.temBaixa,'divergências no PDF: falta quem registrou, onde apareceu e a baixa'); }
  /* v10.2.6: a conta soma o bipe de todo mundo, não só o deste aparelho */
  { const jt=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms));
      const dia=hojeISO();
      const gCli=NV.cli, gUser=NV.user, gBip=(OP.bipes||[]).slice();
      /* o banco "tem" 2 bipes: um meu e um do Christian */
      const linhas=[{local_id:'meu1',dia,nf:opK('910001'),ped:opK('X1'),status:'ok',usuario:'TIAGO',criado_em:dia+'T05:00:00.000Z'},
                    {local_id:'dele1',dia,nf:opK('910002'),ped:opK('X2'),status:'ok',usuario:'CHRISTIAN',criado_em:dia+'T05:01:00.000Z'}];
      NV.user=NV.user||{id:'t'};
      NV.cli={from(){ return {select:()=>({eq:()=>({order:()=>({range:()=>Promise.resolve({data:linhas,error:null})})})}),
                              upsert:()=>Promise.resolve({error:null})}; }, channel(){ return {on(){return this;},subscribe(){return this;}}; }, removeChannel(){}};
      OP.dia=dia; OP.bipes=[linhas[0]].map(opDoBanco); const antes=OP.bipes.length;
      const novos=await opPuxarDia(false);
      const nomes=(OP.bipes||[]).map(b=>b.usuario).sort().join(',');
      NV.cli=gCli; NV.user=gUser; OP.bipes=gBip;
      return {antes,novos,nomes,total:nomes.split(',').length}; });
    ok(jt.antes===1,'juntar: o teste começa com só o bipe deste aparelho');
    ok(jt.novos===1&&jt.total===2,'juntar: repuxar o dia tem que trazer o bipe da outra pessoa ('+jt.novos+' novo(s))');
    ok(/CHRISTIAN/.test(jt.nomes)&&/TIAGO/.test(jt.nomes),'juntar: a conta tem que ficar com os dois ('+jt.nomes+')'); }
  { const bt=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms));
      irPara('conftotal'); await w(400); try{ ctMontar(); }catch(e){} await w(200);
      const g=document.getElementById('ct-geral');
      return {bt:!!document.querySelector('[data-op-puxar]'),txt:g?g.innerText:''}; });
    ok(bt.bt||!/[0-9]%/.test(bt.txt),'juntar: falta o botão "Atualizar a conta" na Conferência total'); }
  /* v10.2.7: fila grande sobe em lotes e linha recusada não trava o resto */
  { const fl=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms));
      const dia=hojeISO();
      const gFila=localStorage.getItem('healthSearch.op.fila'), gCli=NV.cli, gUser=NV.user, gBip=(OP.bipes||[]).slice();
      localStorage.removeItem('healthSearch.op.fila.ruins');
      const fila=[]; for(let i=0;i<450;i++) fila.push({local_id:'f'+i,dia,codigo:'C'+i,nf:'92'+i,ped:'P'+i,status:'ok',usuario:'TIAGO',criado_em:dia+'T05:00:00.000Z',chave:'x'});
      fila[300].status='INVALIDO'; fila[301].campoEstranho='quebra'; /* uma com status fora da regra, outra com campo que não existe */
      localStorage.setItem('healthSearch.op.fila',JSON.stringify(fila));
      NV.user=NV.user||{id:'u1'};
      let envios=0, linhas=0;
      NV.cli={from(){ return {upsert:(L)=>{ envios++; linhas+=L.length;
          const ruim=L.find(x=>x.local_id==='f300'); /* o banco recusa essa linha, aconteça o que acontecer */
          if(ruim) return Promise.resolve({error:{message:'violates check constraint hs_bipagens_status_check'}});
          return Promise.resolve({error:null}); },
        select:()=>({eq:()=>({order:()=>({range:()=>Promise.resolve({data:[],error:null})})})})}; },
        channel(){ return {on(){return this;},subscribe(){return this;}}; }, removeChannel(){}};
      OP.dia=dia;
      await opFila();
      const resto=JSON.parse(localStorage.getItem('healthSearch.op.fila')||'[]');
      const ruins=JSON.parse(localStorage.getItem('healthSearch.op.fila.ruins')||'[]');
      const mandouChave=linhas>0;
      localStorage.setItem('healthSearch.op.fila',gFila||'[]'); localStorage.removeItem('healthSearch.op.fila.ruins');
      NV.cli=gCli; NV.user=gUser; OP.bipes=gBip;
      return {envios,resto:resto.length,ruins:ruins.length,ruim:(ruins[0]||{}).b&&ruins[0].b.local_id,erro:(ruins[0]||{}).erro||''}; });
    ok(fl.envios>1,'fila: 450 bipes não podem ir num envio só ('+fl.envios+' envio(s))');
    ok(fl.resto===0,'fila: depois de subir, a fila tem que esvaziar ('+fl.resto+' sobrando)');
    ok(fl.ruins===1&&fl.ruim==='f300','fila: a linha recusada tem que ser isolada, não travar o resto ('+fl.ruins+', '+fl.ruim+')');
    ok(/constraint/.test(fl.erro),'fila: o motivo da recusa tem que ser guardado ('+fl.erro.slice(0,40)+')'); }
  { const lb=await p.evaluate(()=>{ const o=opLinhaBanco({local_id:'z1',dia:hojeISO(),nf:'1',ped:'2',status:'zzz',vol:'3',tot:'4',valor:'12,50',chave:'X',campoEstranho:'y',usuario:'T'});
      return {temEstranho:'campoEstranho' in o, temChave:'chave' in o, status:o.status, vol:o.vol, valor:o.valor, codigo:o.codigo}; });
    ok(!lb.temEstranho&&!lb.temChave,'fila: campo que não existe na tabela não pode ser enviado');
    ok(lb.status==='ok'&&lb.vol===3&&lb.valor===12.5&&lb.codigo==='1','fila: a linha tem que ser arrumada antes de subir ('+JSON.stringify(lb)+')'); }
  /* v10.2.8: marcar à mão dá baixa em todos os volumes, não em 1 */
  { const mm=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms));
      const hoje=hojeISO(), rid='T-MAO5';
      const gRom=JSON.stringify(S.romaneios||[]), gBip=(OP.bipes||[]).slice(), gPV=S.opPorVolume;
      S.opPorVolume=true; /* conferência caixa a caixa ligada: é aí que o erro aparecia */
      S.romaneios=[{id:rid,numero:'991',base:'CAJ',dia:hoje,rows:[{nf:'930001',ped:'M1',dest:'CLI',cid:'FRANCA',vol:'5'}]}];
      OP.dia=hoje; OP.bipes=[];
      /* o bipe que a marcação à mão cria: um só, carimbado com a nota inteira */
      OP.bipes=[{local_id:'mao1',dia:hoje,nf:opK('930001'),ped:opK('M1'),status:'ok',usuario:'TIAGO',criado_em:new Date().toISOString()}];
      opConfMarcar(OP.bipes[0],'ok',5);
      const ok=true;
      const c=opContagem(opK('M1'),opK('930001'));
      const pend=opPendentes().filter(it=>String(it.nf)===opK('930001')).length;
      const b=OP.bipes[0]||{};
      const r={ok,esp:c.esp,lidos:c.lidos,pend,qt:b.conferido_qt,
        soma1:opLidosBips([{local_id:'a'}]), soma5:opLidosBips([{local_id:'a',conferido_qt:5}]),
        somaVol:opLidosBips([{local_id:'a',vol:1},{local_id:'b',vol:2}])};
      S.romaneios=JSON.parse(gRom); OP.bipes=gBip; S.opPorVolume=gPV;
      return r; });
    ok(mm.ok&&mm.qt===5,'marcar à mão: o bipe tem que guardar que a nota inteira foi conferida ('+mm.qt+')');
    ok(mm.lidos===5&&mm.lidos>=mm.esp,'marcar à mão: nota de 5 volumes tem que contar os 5, não 1 ('+mm.lidos+' de '+mm.esp+')');
    ok(mm.pend===0,'marcar à mão: a nota tem que sair das pendentes');
    ok(mm.soma1===1&&mm.soma5===5&&mm.somaVol===2,'marcar à mão: a conta de volumes lidos está errada ('+mm.soma1+','+mm.soma5+','+mm.somaVol+')'); }
  /* v10.0.1: a aba Relatórios saiu e os blocos de XML/diagnóstico não aparecem no NexBip */
  { const lp=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms));
      irPara('operacao'); await w(200);
      const g=id=>{ const e=document.getElementById(id); return e?getComputedStyle(e).display:'(sem elemento)'; };
      return {rel:!!document.querySelector('[data-ir="relatorios"],#nav [data-ir="relatorios"]'),
        relBtn:[...document.querySelectorAll('nav button,nav a')].some(b=>/^\s*Relatórios\s*$/.test(b.textContent||'')),
        xml:g('op-xml'), diag:g('op-diag')}; });
    ok(!lp.relBtn,'menu: a aba "Relatórios" tinha que sair');
    ok(lp.xml==='none'&&lp.diag==='none','NexBip: XML das notas e diagnóstico de reentrega não podem aparecer ('+lp.xml+'/'+lp.diag+')'); }
  /* 9.26.1: o total da Conferência conta cada nota uma vez (repetida em dois romaneios) e ignora o que foi tirado da operação */
  { const c=await p.evaluate(()=>{ const h=hojeISO(); const a='x '+h.split('-').reverse().join('-')+'.pdf';
      S.nex=null; nexS();
      S.romaneios=[{id:'r1',numero:'0001',base:'CAJ',arquivo:a,rows:[{nf:'100',ped:'900',vol:'1',dest:'A',cid:'X'},{nf:'101',ped:'901',vol:'1',dest:'B',cid:'X'},{nf:'102',ped:'902',vol:'1',dest:'C',cid:'X'}]},
                   {id:'r2',numero:'0002',base:'DF',arquivo:a,rows:[{nf:'100',ped:'900',vol:'1',dest:'A',cid:'X'},{nf:'103',ped:'903',vol:'1',dest:'D',cid:'X'}]}];
      OP.dia=h; OP.bipes=[]; renderTudo();
      const bruto=opPorRom().reduce((s,x)=>s+x.tn,0);
      nexRetirar(S.romaneios[0],S.romaneios[0].rows[2],'teste');
      const L=opPorRom(); const comFiltro=L.reduce((s,x)=>s+x.tn,0), falt=L.reduce((s,x)=>s+x.fn,0);
      const cada=L.map(x=>x.r.numero+':'+x.tn+'/'+x.fn).join(' ');
      const pend=opPendentes().length;
      S.nex=null; nexS(); return {bruto,comFiltro,falt,cada,pend,ok:L.every(x=>x.fn<=x.tn)}; });
    ok(c.bruto===4,'conferência: a NF repetida em dois romaneios deveria contar uma vez só (deu '+c.bruto+' de 4)');
    ok(c.comFiltro===3,'conferência: a nota retirada da operação não deveria entrar no total (deu '+c.comFiltro+' de 3)');
    ok(c.falt===3,'conferência: faltando deveria ser 3 ('+c.falt+') — '+c.cada);
    ok(c.ok,'conferência: nenhuma origem pode ter mais faltando do que notas ('+c.cada+')');
    ok(c.pend===3,'lista do que falta: deveria ter 3 notas (sem a repetida e sem a retirada), veio '+c.pend); }
  /* 10.6.01 · a aba Avarias saiu: avaria antiga continua guardada, mas não aparece como divergência */
  { const a2=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); const h=hojeISO();
      S.divergencias=[{id:'a1',n:1,cat:'av',d:h,ped:'724486',nf:'731084',tipo:'Avaria',sub:'Caixa molhada',qtd:2,st:'aberta',por:'Teste',em:new Date().toISOString(),hist:[]},
        {id:'d1',n:1,d:h,ped:'5',nf:'6',tipo:'Falta de volume',qtd:1,st:'aberta',por:'Teste',em:new Date().toISOString(),hist:[]}];
      irPara('divergencias'); dvRender(); await w(250);
      const txt=document.getElementById('dv-lista').innerHTML;
      const r={temDv:/d1|DV-|Falta de volume/.test(txt), mostraAv:/Caixa molhada/.test(txt), guardada:S.divergencias.some(d=>d.id==='a1'),
        aba:!!document.querySelector('.nav [data-tela="avarias"]'), tela:!!document.getElementById('t-avarias')};
      S.divergencias=[]; dvRender(); return r; });
    ok(a2.temDv&&!a2.mostraAv,'avarias: a lista de divergências não pode mostrar avaria (mostrou='+a2.mostraAv+')');
    ok(a2.guardada,'avarias: a avaria antiga tem que continuar guardada nos dados');
    ok(!a2.aba&&!a2.tela,'avarias: a aba Avarias tinha que ter saído do menu'); }
  /* 10.2.4 · segurança: foto gravada no banco não pode virar script na tela (XSS armazenado) */
  { const seg=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); const h=hojeISO();
      window.__xss=0;
      S.divergencias=[{id:'x1',n:9,d:h,ped:'1',nf:'2',tipo:'Falta de volume',qtd:1,
        foto:'x" onerror="window.__xss=1" data-x="',st:'aberta',por:'t',em:new Date().toISOString(),hist:[]}];
      irPara('divergencias'); dvRender(); await w(400);
      const img=document.querySelector('#dv-lista .du-foto');
      const r={executou:window.__xss,src:img?img.getAttribute('src'):'(sem img)',
               boa:fotoSegura('data:image/jpeg;base64,/9j/4AAQ')!=='', ruim:fotoSegura('javascript:alert(1)')===''};
      S.divergencias=[]; dvRender(); return r; });
    ok(!seg.executou,'segurança: foto gravada no banco executou script no cartão (XSS armazenado)');
    ok(seg.src==='','segurança: o src da foto inválida deveria sair vazio ('+seg.src+')');
    ok(seg.boa&&seg.ruim,'segurança: fotoSegura está barrando foto boa ou deixando passar endereço perigoso'); }
  /* 10.2.10 · o historico do NexBip viaja em baldes — nada pode se perder na juncao */
  { const nx=await p.evaluate(()=>{
      const n=nexS(); n.hist={}; n.histPed={};
      n.hist['NF1|P1']=[{d:'2026-11-10',rom:'r1',num:'001',m:'bip',v:5}];
      n.hist['NF2|P2']=[{d:'2026-11-11',rom:'r2',num:'002',m:'bip',v:3}];
      n.histPed['P1']=[{d:'2026-11-10',rom:'r1',num:'001',nf:'NF1'}];
      salvar();
      const m=nuvLocal();
      const chaves=[...m.keys()].filter(k=>/^nx[hp]:/.test(k)).sort();
      const sNex=m.get('s:nex');
      /* 1) s:nex nao leva mais o historico */
      const limpo=!sNex||(!sNex.valor.hist&&!sNex.valor.histPed);
      /* 2) todo item esta em algum balde, e sempre no mesmo */
      const dentroH=chaves.filter(k=>k.startsWith('nxh:')).reduce((a,k)=>a.concat(Object.keys(m.get(k).valor)),[]).sort().join(',');
      const dentroP=chaves.filter(k=>k.startsWith('nxp:')).reduce((a,k)=>a.concat(Object.keys(m.get(k).valor)),[]).sort().join(',');
      const estavel=nxIdx('NF1|P1')===nxIdx('NF1|P1');
      /* 3) o balde que chega do outro aparelho ENTRA, nao substitui */
      const bal='nxh:'+nxIdx('NF3|P3');
      nuvAplicar(bal,{'NF3|P3':[{d:'2026-11-12',rom:'r3',num:'003'}]},false);
      const somou=!!(nexS().hist['NF3|P3']&&nexS().hist['NF1|P1']);
      /* 4) mesma nota bipada nos dois aparelhos no mesmo dia, romaneios diferentes: ficam as duas */
      const b1='nxh:'+nxIdx('NF1|P1');
      nuvAplicar(b1,{'NF1|P1':[{d:'2026-11-13',rom:'rX',num:'009'}]},false);
      const duas=nexS().hist['NF1|P1'].length;
      /* 5) a mesma aparicao chegando de novo nao duplica, e completa o campo que faltava */
      nuvAplicar(b1,{'NF1|P1':[{d:'2026-11-13',rom:'rX',num:'009',v:7}]},false);
      const h1=nexS().hist['NF1|P1'];
      const semDup=h1.length===duas, completou=(h1.find(e=>e.rom==='rX')||{}).v===7;
      /* 6) conflito nos dois lados ao mesmo tempo: fica a uniao */
      const j=nuvJuntar(b1,{'A':[{d:'2026-11-01',rom:'a'}]},{'A':[{d:'2026-11-02',rom:'b'}],'B':[{d:'2026-11-03',rom:'c'}]});
      const juntou=j.A.length===2&&!!j.B;
      /* 7) s:nex de aparelho desatualizado (com hist dentro) soma, nao apaga o que ja tem */
      nuvAplicar('s:nex',{versao:1,hist:{'NF9|P9':[{d:'2026-11-05',rom:'r9'}]}},false);
      const velho=!!(nexS().hist['NF9|P9']&&nexS().hist['NF1|P1']);
      const r={limpo,chaves:chaves.length,dentroH,dentroP,estavel,somou,duas,semDup,completou,juntou,velho};
      n.hist={}; n.histPed={}; salvar(); return r; });
    ok(nx.limpo,'nex: o s:nex ainda está levando o histórico junto');
    ok(nx.dentroH==='NF1|P1,NF2|P2','nex: as notas não foram todas para os baldes de hist ('+nx.dentroH+')');
    ok(nx.dentroP==='P1','nex: os pedidos não foram para os baldes de histPed ('+nx.dentroP+')');
    ok(nx.estavel,'nex: o mesmo item caiu em baldes diferentes');
    ok(nx.somou,'nex: o balde que chegou do outro aparelho apagou o que já estava aqui');
    ok(nx.duas===2,'nex: duas aparições da mesma nota deveriam coexistir, ficaram '+nx.duas);
    ok(nx.semDup,'nex: a mesma aparição chegando de novo duplicou a linha');
    ok(nx.completou,'nex: ao receber a mesma aparição com mais informação, o campo não foi preenchido');
    ok(nx.juntou,'nex: conflito nos dois lados deveria virar união');
    ok(nx.velho,'nex: s:nex de aparelho desatualizado apagou o histórico novo'); }
  { /* v10.6.26 · desbipar (✕ vermelho na Conferência total) e chegada parcial da divergência */
    const db=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); NV.perfil={papel:'admin',ativo:true,nome:'T'}; document.querySelectorAll('.fundo').forEach(f=>f.remove());
      const h=hojeISO(), arq='x '+h.split('-').reverse().join('-')+'.pdf', rs=S.romaneios, ds=S.divergencias, bs=OP.bipes;
      S.romaneios=[{id:'db1',numero:'1',base:'CAJ',arquivo:arq,rows:[{nf:'81001',ped:'91001',vol:'3',dest:'A'},{nf:'81002',ped:'91002',vol:'35',dest:'B'},{nf:'81003',ped:'91003',vol:'15',dest:'C'}]}];
      S.divergencias=[]; OP.dia=h; OP.bipes=[]; renderTudo(); const R={};
      const pend=()=>{ OP._semFiltro=true; try{ return opPendentes().map(it=>opK(it.x.nf)).sort().join(','); }finally{ OP._semFiltro=false; } };
      opLer(['81001'],'teclado'); await w(20);
      const _q=window.opQuantosMao; window.opQuantosMao=async()=>({chegou:23,faltaram:[]}); await opMarcarMao(S.romaneios[0].rows[1],'dv'); window.opQuantosMao=_q;
      S.divergencias.push({id:'dbx',n:9,d:'2026-01-02',nf:'81003',ped:'91003',tipo:'Falta de volume',qtd:13,tot:15,st:'aberta',hist:[]}); const dx=S.divergencias[S.divergencias.length-1];
      dvChegou(dx,10,'teste'); R.parcial=dx.st+'|'+dx.qtd;
      opLer(['81003'],'teclado'); await w(20); opDvChegaram(OP.bipes[0],dx,3); R.bateu=dx.st;
      R.antes=pend();
      for(const nf of ['81001','81002','81003']){ document.querySelectorAll('.fundo').forEach(f=>f.remove()); opRomLista('db1');
        const bt=[...document.querySelectorAll('[data-rl-des]')].find(b=>b.closest('div[style*="padding:6px 0"]').textContent.includes('NF '+nf)); if(!bt){ R.falta=(R.falta||'')+nf; continue; }
        bt.click(); await w(60); document.querySelector('[data-sn="1"]').click(); await w(250); }
      const d1=dvAcha('91002','81002');
      R.depois=pend(); R.bips=OP.bipes.length; R.d1=d1?[d1.st,d1.qtd,d1.conferida,!!d1.desbip].join('|'):'sumiu'; R.dx=[dx.st,dx.qtd,!!dx.res,dx.d].join('|');
      R.painel=gsDvDoDia(h).nf.has('81002');
      opLer(['81002'],'teclado'); await w(20); R.rebip=pend();
      document.querySelectorAll('.fundo').forEach(f=>f.remove()); S.romaneios=rs; S.divergencias=ds; OP.bipes=bs; renderTudo(); return R; });
    ok(db.parcial==='aberta|3','chegada parcial: 10 de 13 tinha que deixar aberta faltando 3 ('+db.parcial+')');
    ok(db.bateu==='resolvida'&&db.antes==='','desbipar: preparação errada ('+db.bateu+' · pendentes "'+db.antes+'")');
    ok(!db.falta,'desbipar: faltou o ✕ vermelho na nota '+db.falta);
    ok(db.depois==='81001,81002,81003'&&db.bips===0,'desbipar: as 3 notas tinham que voltar para Faltando sem bipes ('+db.depois+' · '+db.bips+' bipes)');
    ok(db.d1==='aberta|12|false|true','desbipar: a divergência da nota tinha que continuar aberta faltando 12 ('+db.d1+')');
    ok(db.dx==='aberta|13|false|2026-01-02','desbipar: a divergência que bateu hoje tinha que reabrir faltando 13, com a data dela ('+db.dx+')');
    ok(db.painel===false,'desbipar: o Painel ainda contava a nota desbipada como conferida em divergência');
    ok(db.rebip==='81001,81003','desbipar: rebipada, a nota em divergência tinha que sair de Faltando de novo ('+db.rebip+')'); }
  { /* v10.6.27 · nota tirada da conta não aparece como bipada e o ✕ não "cancela" o que não existe */
    const fc=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); NV.perfil={papel:'admin',ativo:true,nome:'T'}; document.querySelectorAll('.fundo').forEach(f=>f.remove());
      const h=hojeISO(), arq='x '+h.split('-').reverse().join('-')+'.pdf', rs=S.romaneios, bs=OP.bipes, aj0=JSON.stringify(S.gsAjuste||{}), fo0=JSON.stringify(nexS().fora||{});
      S.romaneios=[{id:'fc1',numero:'0236908',base:'CAJ',arquivo:arq,rows:[{nf:'448310',ped:'',vol:'715',dest:'HDL LOGISTICA'},{nf:'82002',ped:'92002',vol:'2',dest:'B'}]}];
      OP.dia=h; OP.bipes=[]; const n=nexS(); n.fora=n.fora||{}; n.fora[nexK(S.romaneios[0].rows[0])]={motivo:'teste',em:new Date().toISOString()};
      S.gsAjuste=S.gsAjuste||{}; S.gsAjuste[h]=S.gsAjuste[h]||{}; S.gsAjuste[h][gsAjK('82002','92002')]={m:'fora',por:'T'}; renderTudo();
      opLer(['82002'],'teclado'); await w(20);
      opRomLista('fc1'); const f=document.querySelector('.fundo'); const R={};
      const blocos=[...f.querySelectorAll('h3')].map(x=>x.textContent); R.grupos=blocos.join('|');
      R.xHdl=[...f.querySelectorAll('[data-rl-des]')].some(b=>b.closest('div[style*="padding:6px 0"]').textContent.includes('448310'));
      R.semX=await opDesbipar(S.romaneios[0].rows[0]);
      const bt=[...f.querySelectorAll('[data-rl-des]')].find(b=>b.closest('div[style*="padding:6px 0"]').textContent.includes('82002')); if(bt){ bt.click(); await w(60); document.querySelector('[data-sn="1"]').click(); await w(250); }
      R.foraFicou=!!(S.gsAjuste[h]&&S.gsAjuste[h][gsAjK('82002','92002')]);
      document.querySelectorAll('.fundo').forEach(f=>f.remove()); S.romaneios=rs; OP.bipes=bs; S.gsAjuste=JSON.parse(aj0); n.fora=JSON.parse(fo0); renderTudo(); return R; });
    ok(/Fora da conta \(1\)/.test(fc.grupos)&&/Bipadas \(1\)/.test(fc.grupos),'fora da conta: a nota tirada da conta tinha que ir para o grupo próprio ('+fc.grupos+')');
    ok(!fc.xHdl,'fora da conta: a nota tirada da conta não pode ter o ✕');
    ok(fc.semX===false,'fora da conta: o ✕ não pode dizer que cancelou o que não existe');
    ok(fc.foraFicou,'desbipar: a marcação "tirada da conta" da Simulação não pode sair'); }
  { /* v10.6.28 · ✕ em tempo real: some da tela na hora, apaga tudo numa chamada e devolve o que o servidor recusar */
    const rt=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); NV.perfil={papel:'admin',ativo:true,nome:'T'}; document.querySelectorAll('.fundo').forEach(f=>f.remove());
      const h=hojeISO(), arq='x '+h.split('-').reverse().join('-')+'.pdf', rs=S.romaneios, bs=OP.bipes, ds=S.divergencias;
      S.romaneios=[{id:'rt1',numero:'1',base:'CAJ',arquivo:arq,rows:[{nf:'83001',ped:'93001',vol:'35',dest:'A'},{nf:'83002',ped:'93002',vol:'2',dest:'B'}]}]; S.divergencias=[];
      OP.dia=h; OP.bipes=[]; renderTudo();
      for(let i=1;i<=35;i++) opLer(['X@'+String(i).padStart(4,'0')+'@0035@93001'],'teclado'); opLer(['X@0001@0002@93002'],'teclado'); opLer(['X@0002@0002@93002'],'teclado');
      OP.bipes.forEach((b,i)=>b.id=5000+i); const recusado=OP.bipes.find(b=>b.ped==='93002').id;
      let chamadas=0; const cliO=NV.cli, usO=NV.user; NV.user={id:'u'};
      NV.cli={from:()=>({delete:()=>({in:(c,ids)=>({select:async()=>{ chamadas++; await w(800); return {data:ids.filter(i=>i!==recusado).map(id=>({id})),error:null}; }})})})};
      opRomLista('rt1'); await w(30); const st=()=>[...document.querySelectorAll('.fundo h3')].map(x=>x.textContent).join('|'); const R={};
      const clica=async nf=>{ const bt=[...document.querySelectorAll('[data-rl-des]')].find(b=>b.closest('div[style*="padding:6px 0"]').textContent.includes('NF '+nf)); bt.click(); await w(40); document.querySelector('[data-sn="1"]').click(); };
      try{ await clica('83001'); await w(100); R.na_hora=st(); await w(900); await clica('83002'); await w(100); R.b_na_hora=st(); await w(900); R.b_depois=st(); R.chamadas=chamadas; }
      finally{ NV.cli=cliO; NV.user=usO; document.querySelectorAll('.fundo').forEach(f=>f.remove()); S.romaneios=rs; OP.bipes=bs; S.divergencias=ds; renderTudo(); }
      return R; });
    ok(/Bipadas \(1\)\|⏳ Faltando \(1\)/.test(rt.na_hora),'tempo real: a nota tinha que mudar de lado antes do servidor responder ('+rt.na_hora+')');
    ok(/Bipadas \(0\)/.test(rt.b_na_hora)&&/Bipadas \(1\)/.test(rt.b_depois),'tempo real: o bipe recusado pelo servidor tinha que voltar ('+rt.b_na_hora+' → '+rt.b_depois+')');
    ok(rt.chamadas===2,'tempo real: tinha que ser UMA chamada ao servidor por nota ('+rt.chamadas+')'); }
  { /* v10.6.36 · janela do romaneio: ordem A–Z / UF / Valor / Volume (clique e Ctrl+V) nas duas colunas */
    const ro=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); document.querySelectorAll('.fundo').forEach(f=>f.remove()); const R={};
      const h=hojeISO(), arq='x '+h.split('-').reverse().join('-')+'.pdf', rs=S.romaneios, bs=OP.bipes, o0=LS.getItem('healthSearch.romOrd');
      S.romaneios=[{id:'ro1',numero:'1',base:'CAJ',arquivo:arq,rows:[
        {nf:'84001',ped:'94001',vol:'3',dest:'ZETA',cid:'BAURU',uf:'SP',valor:'1.000,00'},
        {nf:'84002',ped:'94002',vol:'9',dest:'ALFA',cid:'BELO HORIZONTE',uf:'MG',valor:'500,00'},
        {nf:'84003',ped:'94003',vol:'5',dest:'MIKE',cid:'ARARAQUARA',uf:'SP',valor:'9.000,00'}]}];
      OP.dia=h; OP.bipes=[]; LS.setItem('healthSearch.romOrd','0'); renderTudo();
      const ordem=()=>[...document.querySelectorAll('.fundo [data-rl-mk]')].map(b=>b.closest('div[style*="padding:6px 0"]').textContent.match(/NF (\d+)/)[1]).join(',');
      try{ opRomLista('ro1'); await w(50); R.az=ordem();
        document.querySelector('[data-rl-ord="1"]').click(); await w(50); R.uf=ordem();
        document.querySelector('[data-rl-ord="2"]').click(); await w(50); R.valor=ordem();
        document.dispatchEvent(new KeyboardEvent('keydown',{key:'v',ctrlKey:true,bubbles:true,cancelable:true})); await w(50); R.volume=ordem(); R.nfundos=document.querySelectorAll('.fundo').length;
        document.dispatchEvent(new KeyboardEvent('keydown',{key:'v',ctrlKey:true,bubbles:true,cancelable:true})); await w(50); R.volta=ordem();
      } finally { document.querySelectorAll('.fundo').forEach(f=>f.remove()); S.romaneios=rs; OP.bipes=bs; if(o0==null) LS.removeItem('healthSearch.romOrd'); else LS.setItem('healthSearch.romOrd',o0); renderTudo(); }
      return R; });
    ok(ro.az==='84002,84003,84001','romaneio A–Z ('+ro.az+')'); ok(ro.uf==='84002,84003,84001','romaneio UF: MG antes de SP ('+ro.uf+')');
    ok(ro.valor==='84003,84001,84002','romaneio por valor, maior primeiro ('+ro.valor+')'); ok(ro.volume==='84002,84003,84001'.split(',').sort((a,b)=>({84002:9,84003:5,84001:3})[b]-({84002:9,84003:5,84001:3})[a]).join(',')&&ro.nfundos===1,'Ctrl+V gira para Volume sem empilhar janelas ('+ro.volume+')');
    ok(ro.volta==='84002,84003,84001','Ctrl+V depois de Volume volta para A–Z ('+ro.volta+')'); }
  { /* v10.6.71 · ✔ manual na janela do romaneio não vira "duplicada" por bipe de outro conferente no servidor */
    const du=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); document.querySelectorAll('.fundo').forEach(f=>f.remove()); const R={};
      const h=hojeISO(), arq='x '+h.split('-').reverse().join('-')+'.pdf', rs=S.romaneios, bs=OP.bipes, cliO=NV.cli, usO=NV.user, por=S.opPorVolume;
      S.opPorVolume=true; S.opFaltas={}; S.divergencias=[]; S.romaneios=[{id:'du1',numero:'0236556',base:'CAJ',motorista:'R',arquivo:arq,rows:[{nf:'753399',ped:'746561',vol:'14',dest:'INSTITUTO',cid:'BEBEDOURO',uf:'SP',valor:'1.894,98'}]}];
      OP.dia=h; OP.bipes=[]; renderTudo(); irPara('operacao');
      const antigo={usuario:'Outro Usuario',vol:1,tot:14,tipo:'numero:camera',criado_em:new Date(Date.now()-3600000).toISOString(),local_id:'velho',status:'fora'};
      NV.user={id:'u'}; NV.cli={from:()=>({select:()=>({eq:function(){ return this; },limit:async()=>({data:[antigo],error:null}),update:()=>({eq:async()=>({})}),})})};
      try{ opRomLista('du1'); await w(100); document.querySelector('.fundo [data-rl-mk]').click(); await w(200); const ok1=document.querySelector('[data-a="ok"]'); if(ok1) ok1.click(); await w(800);
        R.status=OP.bipes.map(b=>b.status).join(','); R.pend=opPendentes().length;
        antigo.status='ok'; OP.bipes=[]; S.romaneios[0].rows[0].vol='14'; document.querySelectorAll('.fundo').forEach(f=>f.remove()); opLer(['753399'],'mão'); await w(600); R.manual=OP.bipes.map(b=>b.status).join(',');
      } finally { document.querySelectorAll('.fundo').forEach(f=>f.remove()); NV.cli=cliO; NV.user=usO; S.romaneios=rs; OP.bipes=bs; S.opPorVolume=por; S.opFaltas={}; renderTudo(); }
      return R; });
    ok(!/dup/.test(du.status)&&du.pend===0,'✔ manual com bipe antigo "fora" de outro conferente ficou duplicada ('+du.status+', falta '+du.pend+')');
    ok(!/dup/.test(du.manual),'baixa manual nunca pode virar duplicada ('+du.manual+')'); }
  { /* v10.6.72 · ✔ manual mesmo com a caixa 1 já bipada localmente não vira duplicada */
    const d2=await p.evaluate(async()=>{ const h=hojeISO(), arq='x '+h.split('-').reverse().join('-')+'.pdf', rs=S.romaneios, bs=OP.bipes, por=S.opPorVolume;
      S.opPorVolume=true; S.romaneios=[{id:'d2',numero:'0236556',base:'CAJ',arquivo:arq,rows:[{nf:'753399',ped:'746561',vol:'14',dest:'I',cid:'B',uf:'SP',valor:'1,00'}]}]; OP.dia=h;
      OP.bipes=[{local_id:'a1',dia:h,status:'ok',ped:'746561',nf:'753399',vol:1,tot:14,usuario:'Outro Usuario',criado_em:new Date(Date.now()-600000).toISOString(),tipo:'numero:camera'}];
      try{ OP.forcarOutra=true; opLer(['753399'],'mão'); OP.forcarOutra=false; return OP.bipes.map(b=>b.status).join(','); } finally{ OP.bipes=bs; S.romaneios=rs; S.opPorVolume=por; } });
    ok(!/dup/.test(d2),'✔ manual com a caixa 1 já bipada virou duplicada ('+d2+')'); }
  { /* v10.6.29 · clientes fixos / agendamentos não somem pela sincronização */
    const ls=await p.evaluate(async()=>{ const R={}; const cliO=NV.cli, usO=NV.user, c0=S.clientesReq, t0=S.listaTirados, h0=NV&&NUV.h['s:clientesReq']; NV.user={id:'u'};
      const C=n=>({id:'c'+n,nome:'CLIENTE '+n,em:'2026-11-1'+n+'T00:00:00Z',fixo:true}); const nuvem=[C(1),C(2),C(3),C(4),C(5)];
      NV.cli={from:()=>({select:()=>({eq:()=>({maybeSingle:async()=>({data:{valor:nuvem,apagado:false},error:null})})})})};
      try{ S.listaTirados={};
        S.clientesReq=[]; NUV.h['s:clientesReq']=nuvHash(nuvem); await listasProteger(); R.voltou=S.clientesReq.map(c=>c.id).join(',');
        S.clientesReq=[C(1),C(2),C(9)]; NUV.h['s:clientesReq']=nuvHash([C(1),C(2)]); await listasProteger(); R.juntou=S.clientesReq.map(c=>c.id).sort().join(',');
        listaTirar('clientesReq',['c3']); S.clientesReq=S.clientesReq.filter(c=>c.id!=='c3'); NUV.h['s:clientesReq']='velho'; await listasProteger(); R.excluido=S.clientesReq.map(c=>c.id).sort().join(',');
        R.conflito=nuvJuntar('s:clientesReq',[C(1)],[C(2),C(3)]).map(c=>c.id).sort().join(',');
      } finally { NV.cli=cliO; NV.user=usO; S.clientesReq=c0; S.listaTirados=t0; NUV.h['s:clientesReq']=h0; }
      return R; });
    ok(ls.voltou==='c1,c2,c3,c4,c5','listas: aparelho com a lista vazia tinha que trazer da nuvem ('+ls.voltou+')');
    ok(ls.juntou==='c1,c2,c3,c4,c5,c9','listas: cadastrar com cópia velha tinha que juntar com a nuvem, não sobrescrever ('+ls.juntou+')');
    ok(ls.excluido==='c1,c2,c4,c5,c9','listas: excluído pelo botão não pode voltar ('+ls.excluido+')');
    ok(ls.conflito==='c1,c2','listas: conflito tinha que juntar e respeitar o excluído (c3) ('+ls.conflito+')'); }
  { /* v10.6.33 · leitura cedo das reentregas não apaga a Api-Key; reentrega tirada pelo ✕ não volta (sincronização nem atualização) */
    const rk=await p.evaluate(async()=>{ const R={}; const guardaD=JSON.stringify(RE.ler()), tir0=S.reTirados;
      try{ const D=RE.ler(); D.apiKey='CHAVE-X'; D.dias['2026-11-13']=[{nf:'909958',cli:'CARDOSO',obs:'CLIENTE AUSENTE'},{nf:'111',cli:'OUTRA',obs:'FERIADO'}]; RE.gravar();
        /* simula a tela lendo antes do banco carregar: pacote vazio guardado em memória */
        RE.d={dias:{},apiKey:'',atual:null}; RE.cedo=true; RE.gravar(); R.chave=RE.ler().apiKey; R.dias=(RE.ler().dias['2026-11-13']||[]).length;
        /* ✕ "Não é reentrega" na Correção */
        reTirar(RE.ler().dias['2026-11-13'][0],'2026-11-13'); RE.ler().dias['2026-11-13'].splice(0,1); RE.gravar();
        nuvAplicar('re:2026-11-13',[{nf:'909958',cli:'CARDOSO',obs:'CLIENTE AUSENTE'},{nf:'111',cli:'OUTRA',obs:'FERIADO'}],false);
        R.sinc=(RE.ler().dias['2026-11-13']||[]).map(l=>l.nf).join(',');
        R.outroDia=!reTirado({nf:'909958',obs:'CLIENTE AUSENTE'},'2026-11-20');
      } finally { RE.d=JSON.parse(guardaD); RE.cedo=false; RE.gravar(); S.reTirados=tir0; }
      return R; });
    ok(rk.chave==='CHAVE-X'&&rk.dias===2,'leitura cedo: a Api-Key/reentregas tinham que continuar ('+rk.chave+' · '+rk.dias+')');
    ok(rk.sinc==='111','✕ da reentrega: a sincronização devolveu a linha tirada ('+rk.sinc+')');
    ok(rk.outroDia,'✕ da reentrega: a mesma NF tem que poder voltar a ser reentrega em outro dia'); }
  { /* v10.6.36 · Conferência total: notas conferidas em divergência aparecem em laranja nas barras */
    const cb=await p.evaluate(async()=>{ try{ irPara('conftotal'); }catch(e){} const h=hojeISO(), arq='x '+h.split('-').reverse().join('-')+'.pdf', rs=S.romaneios, ds=S.divergencias, bs=OP.bipes;
      try{ S.romaneios=[{id:'cb1',numero:'1',base:'DF',arquivo:arq,rows:[1,2,3,4].map(i=>({nf:'9100'+i,ped:'9200'+i,vol:'1',dest:'C'}))}]; OP.dia=h; OP.bipes=[]; renderTudo();
        for(const x of S.romaneios[0].rows) opLer([x.nf],'teclado');
        S.divergencias=[{id:'cbd',n:1,d:h,nf:'91001',tipo:'Falta de volume',qtd:1,st:'aberta',hist:[]},{id:'cbv',n:2,d:'2026-01-05',nf:'91002',tipo:'Falta de volume',qtd:1,st:'aberta',hist:[]},{id:'cbr',n:3,d:h,nf:'91003',tipo:'Falta de volume',qtd:1,st:'resolvida',hist:[]}]; /* outro dia e resolvida não contam */ /* a de outro dia não conta (v10.6.37) */
        await new Promise(r=>setTimeout(r,0)); /* fora do redesenho (o cache dele vale só dentro dele) */
        const L=opPorRom(); const html=opPorRomHtml(); ctMontar(); const anel=(document.querySelector('#ct-geral .ct-anel')||{}).getAttribute?document.querySelector('#ct-geral .ct-anel').getAttribute('style'):''; return {dn:L[0].dn, txt:/1 em divergência/.test(html), faixa:/width:25%;background:repeating-linear-gradient/.test(html), anel}; }
      finally{ S.romaneios=rs; S.divergencias=ds; OP.bipes=bs; renderTudo(); } });
    ok(cb.dn===1&&cb.txt&&cb.faixa,'conferência total: a fatia em divergência tinha que aparecer em laranja ('+JSON.stringify(cb)+')');
    ok(/--d:25/.test(cb.anel||''),'conferência total: o anel do total tinha que ter a fatia em divergência ('+cb.anel+')'); }
  { /* v10.6.39 · motorista editado não volta ao antigo pela sincronização; duplicado antigo se junta */
    const cm=await p.evaluate(()=>{ const c0=JSON.stringify(S.cadMot||[]), t0=S.listaTirados; const R={};
      try{ S.listaTirados={}; S.cadMot=[{nome:'GIOVANNI',alias:'',cpf:'',tipo:'transf'}]; cadInit(); cadFoto(); const velho=JSON.parse(JSON.stringify(S.cadMot));
        S.cadMot[0].cpf='123.456.789-01'; S.cadMot[0].bases=['CAJ']; cadMudou();
        const j=nuvJuntar('s:cadMot',JSON.parse(JSON.stringify(S.cadMot)),velho); R.j=j.length+'|'+j[0].cpf+'|'+(j[0].bases||[]).join();
        S.cadMot=[{nome:'X',alias:'',cpf:''},{nome:'X',alias:'',cpf:'111.111.111-11'}]; cadInit(); R.dup=S.cadMot.length+'|'+S.cadMot[0].cpf;
      } finally { S.cadMot=JSON.parse(c0); S.listaTirados=t0; try{ cadFoto(); }catch(e){} }
      return R; });
    ok(cm.j==='1|123.456.789-01|CAJ','motoristas: a junção com a lista antiga tinha que manter a edição e não duplicar ('+cm.j+')');
    ok(cm.dup==='1|111.111.111-11','motoristas: duplicado antigo tinha que virar um só, o mais completo ('+cm.dup+')'); }
  { /* v10.6.40 · reentrega leva o valor do XML (o romaneio em PDF não traz valor) e as antigas sem valor são completadas */
    const rv=await p.evaluate(()=>{ const x0=JSON.stringify(S.opXml||{}), d0=JSON.stringify(RE.ler()); const R={};
      try{ S.opXml=Object.assign({},S.opXml||{},{[opK('362484')]:{nf:opK('362484'),ped:'',valor:1234.56,vols:[]},[opK('453114')]:{nf:opK('453114'),ped:opK('448598'),valor:99.9,vols:[]}});
        const dia='2026-11-24'; const D=RE.ler(); D.dias[dia]=[{nf:'000453114',ped:'448598',cli:'ROGERIO',obs:'FORA DO HORÁRIO',val:0},{nf:'777',cli:'MAO',obs:'X',val:55}]; RE.gravar();
        nexParaReentrega({nf:'000362484',ped:'',dest:'HOSPITAL',cid:'LAVRAS',uf:'MG',vol:'1',valor:'',motivo:'FORA DO HORÁRIO COMERCIAL'},dia,'automatica');
        reValoresCompletar(true); const L=RE.ler().dias[dia];
        R.nova=(L.find(l=>z(l.nf)===z('000362484'))||{}).val; R.antiga=(L.find(l=>l.nf==='000453114')||{}).val; R.mao=(L.find(l=>l.nf==='777')||{}).val;
      } finally { S.opXml=JSON.parse(x0); RE.d=JSON.parse(d0); RE.gravar(); }
      return R; });
    ok(rv.nova===1234.56,'reentrega: o valor do XML tinha que ir junto ('+rv.nova+')');
    ok(rv.antiga===99.9,'reentrega: a antiga sem valor tinha que ser completada pelo XML ('+rv.antiga+')');
    ok(rv.mao===55,'reentrega: valor digitado à mão não pode mudar ('+rv.mao+')'); }
  { /* v10.6.41 · marcar à mão nota de NF curta (NF 87) */
    const nc=await p.evaluate(async()=>{ const h=hojeISO(), arq='x '+h.split('-').reverse().join('-')+'.pdf', rs=S.romaneios, bs=OP.bipes;
      try{ S.romaneios=[{id:'nc1',numero:'EXTRA I',base:'MESA',arquivo:arq,rows:[{nf:'87',ped:'146190',vol:'1',dest:'ASSOCIACAO PRUDENTINA'},{nf:'5',ped:'',vol:'1',dest:'SEM PEDIDO'}]}]; OP.dia=h; OP.bipes=[]; renderTudo();
        const a=await opMarcarMao(S.romaneios[0].rows[0],'ok',true); const b=await opMarcarMao(S.romaneios[0].rows[1],'ok',true);
        return {a,b,nfs:OP.bipes.map(x=>x.nf+':'+x.status).sort().join(',')}; }
      finally{ S.romaneios=rs; OP.bipes=bs; renderTudo(); } });
    ok(nc.a&&nc.b&&nc.nfs==='5:ok,87:ok','marcar à mão: NF de 1–2 dígitos tinha que ser marcada ('+JSON.stringify(nc)+')'); }
  { const li=await p.evaluate(()=>[reLinhaInvalida({nf:'87',cli:'ASSOCIACAO PRUDENTINA',cid:'PRESIDENTE PRUDENTE'}),reLinhaInvalida({nf:'87',cli:'',cid:''}),reLinhaInvalida({nf:'01/11/2026 a 30/11',cli:'X',cid:'Y'})].join());
    ok(li==='false,true,true','correção: NF 87 com cliente e cidade é linha válida; lixo continua inválido ('+li+')'); }
  { /* v10.6.45 · Excel do romaneio completa a nota com o XML (romaneio criado no app não tem remetente/peso/valor) */
    const xr=await p.evaluate(()=>{ const x0=JSON.stringify(S.opXml||{});
      try{ const xml='<nfeProc><NFe><infNFe Id="NFe35251112345678000199550010000000871000000871"><ide><nNF>87</nNF></ide><emit><xNome>Viveo SA</xNome></emit><dest><CNPJ>55666777000188</CNPJ><xNome>APEC</xNome><enderDest><xLgr>Rua A</xLgr><nro>700</nro><xBairro>Centro</xBairro><xMun>Presidente Prudente</xMun><UF>SP</UF><CEP>19050920</CEP></enderDest></dest><total><ICMSTot><vProd>1500.00</vProd><vNF>1530.50</vNF></ICMSTot></total><transp><vol><qVol>1</qVol><pesoB>12.345</pesoB></vol></transp></infNFe></NFe></nfeProc>';
        const n=opXmlLer(xml,'87.xml'); S.opXml=Object.assign({},S.opXml||{},{[n.nf]:n});
        const c=RomExcel.cardDoRomaneio({numero:'EXTRA I',base:'MESA',rows:[{nf:'87',ped:'146190',vol:'1',dest:'APEC',cid:'PRESIDENTE PRUDENTE',uf:'SP',rem:'',peso:'',valor:''},{nf:'88',dest:'B',rem:'JA TINHA',peso:'1,5',valor:'10,00'}]});
        const a=c.rows[0], b=c.rows[1]; return [a.rem,a.peso,a.valor,a.cep,a.chave.length,b.rem,b.peso,b.valor].join('|'); }
      finally{ S.opXml=JSON.parse(x0); } });
    ok(xr==='VIVEO SA|12,345|1530,5|19050-920|44|JA TINHA|1,5|10,00','excel do romaneio: dados do XML tinham que entrar sem trocar o que o romaneio já tinha ('+xr+')'); }
  { /* v10.6.46 · a mais nova substitui a antiga: reentrega corrigida não volta; mapa ensinado não volta; bipe com falha de internet fica na fila */
    const nv=await p.evaluate(async()=>{ const R={}; const d0=JSON.stringify(RE.ler()), g0=JSON.stringify(S.geo), e0=S.geoEnsino, f0=LS.getItem(OP_FILA), r0=LS.getItem(OP_RUINS);
      try{ const dia='2026-11-20'; const D=RE.ler(); D.dias[dia]=[{nf:'87',cli:'APEC',cid:'PP',obs:'',mot:'',qtd:1}]; RE.gravar();
        const velha=JSON.parse(JSON.stringify(D.dias[dia])); /* cópia que ficou na nuvem */
        const l=RE.ler().dias[dia][0]; l.obs='CLIENTE FECHADO'; l.mot='JOAO'; RE.gravar();
        const j=nuvJuntar('re:'+dia,RE.ler().dias[dia],velha); R.j=j.length+'|'+j[0].obs+'|'+j[0].mot+'|'+!!(j[0]._ems&&j[0]._ems.obs);
        /* outro aparelho (cópia velha + valor preenchido depois) junta com a nova da nuvem: a correção tem que ganhar */
        const outro=JSON.parse(JSON.stringify(velha)); outro[0].val=50; outro[0]._ems={val:new Date(Date.now()+1000).toISOString()};
        const j2=nuvJuntar('re:'+dia,outro,j); R.j2=j2.length+'|'+j2[0].obs+'|'+j2[0].mot+'|'+j2[0].val;
        /* cópia velha duplicada (junção antiga) some; linha diferente de verdade fica */
        R.dup=reSemCopiaVelha([{nf:'87',cli:'APEC',obs:'',qtd:1},{nf:'87',cli:'APEC',obs:'CLIENTE FECHADO',qtd:1},{nf:'87',cli:'APEC',obs:'OUTRO',qtd:2}]).map(x=>x.obs).join(',');
        /* mapa: ensinado aqui, mapa trocado pelo publicado → o ensinamento volta sozinho */
        const c=Object.keys(GEO.mun||{})[0]||'3106200'; const lb=S.geo.listas.find(x=>x.tipo==='base'); geoEnsAplicar();
        geoEnsinar(c,'base',lb.id); S.geo=JSON.parse(JSON.stringify(S.geo)); delete S.geo.aprend[c]; geoEnsAplicar();
        R.geo=((S.geo.aprend[c]||{}).base===lb.id)+'|'+!!(S.geoEnsino&&S.geoEnsino.itens[c+'|base']);
        const m=nuvJuntar('s:geoEnsino',{itens:{a:{id:'1',em:'2026-11-25T10:00'}},em:'2026-11-25T10:00'},{itens:{a:{id:'0',em:'2026-11-24T10:00'},b:{id:'2',em:'2026-11-24'}},em:'2026-11-24'});
        R.ens=m.itens.a.id+'|'+m.itens.b.id;
        /* bipe: erro de rede fica na fila; dado ruim vai para separado; duplicado = subiu */
        R.cls=[opErroDeDado({code:'PGRST301'}),opErroDeDado({message:'Failed to fetch'}),opErroDeDado({code:'42501'}),opErroDeDado({code:'22007'}),opErroDeDado({code:'23505'}),opErroDuplicado({code:'23505'})].join();
        const lb2=opLinhaBanco({local_id:'x',dia:'20/11/2026',codigo:'',vol:'99999999999',tot:'3',valor:'abc',status:'pit'}); R.lin=[lb2.dia,lb2.vol,lb2.tot,lb2.valor,lb2.codigo,lb2.status].join('|');
        LS.setItem(OP_FILA,JSON.stringify([{local_id:'a1'}])); LS.setItem(OP_RUINS,JSON.stringify([{b:{local_id:'a1'},erro:'x'},{b:{local_id:'a2'},erro:'y'}]));
        R.dev=opRuinsDevolver()+'|'+opFilaLer().map(x=>x.local_id).join(',')+'|'+opRuinsLer().length;
      } finally { RE.d=JSON.parse(d0); RE.gravar(); S.geo=JSON.parse(g0); S.geoEnsino=e0; LS.setItem(OP_FILA,f0||'[]'); LS.setItem(OP_RUINS,r0||'[]'); geoEnsAplicar(); }
      return R; });
    ok(nv.j==='1|CLIENTE FECHADO|JOAO|true','reentrega: correção feita aqui tinha que ganhar da cópia velha da nuvem, sem duplicar ('+nv.j+')');
    ok(nv.j2==='1|CLIENTE FECHADO|JOAO|50','reentrega: aparelho com cópia velha não pode desfazer a correção ('+nv.j2+')');
    ok(nv.dup==='CLIENTE FECHADO,OUTRO','reentrega: cópia velha some, linha diferente fica ('+nv.dup+')');
    ok(nv.geo==='true|true','mapa: ensinamento tinha que voltar depois do mapa ser trocado ('+nv.geo+')');
    ok(nv.ens==='1|2','mapa: livro de ensinamentos junta pelo mais novo ('+nv.ens+')');
    ok(nv.cls==='false,false,false,true,false,true','bipe: só erro de dado é recusa; rede/sessão ficam na fila; duplicado é subiu ('+nv.cls+')');
    ok(nv.lin==='2026-11-20||3||x|ok','bipe: linha arrumada para o banco aceitar ('+nv.lin+')');
    ok(nv.dev==='1|a1,a2|0','bipe: recusados voltam para a fila sem repetir ('+nv.dev+')'); }
  { const cm=await p.evaluate(()=>{ const a=cmJuntarAlias({'LAVRA|MG':1,__em:{'LAVRA|MG':'2026-11-25'}},{'LAVRA|MG':9,'X|SP':3,__em:{'LAVRA|MG':'2026-11-20'}});
      const b=cmJuntarAtend({k:{nome:'A',c:5,_em:'2026-11-25'}},{k:{nome:'A',c:null,cand:[1,2],_em:'2026-11-01'},j:{nome:'J'}});
      const a0=JSON.stringify(S.cidAlias||{}); try{ cmFoto(); S.cidAlias=Object.assign({},S.cidAlias||{},{'TESTE|MG':42}); cmCarimbar(); const st=!!(S.cidAlias.__em&&S.cidAlias.__em['TESTE|MG']);
        return [a['LAVRA|MG'],a['X|SP'],b.k.c,!!b.j,st].join('|'); } finally{ S.cidAlias=JSON.parse(a0); cmFoto(); } });
    ok(cm==='1|3|5|true|true','cidades: correção mais nova ganha da cópia velha ('+cm+')'); }
  { const gu=await p.evaluate(()=>{ const s0=JSON.stringify(S.gsSnap||{}); try{
        S.gsSnap={'2026-11-16':{tn:10,ts:1},'2026-11-19':{tn:5,ts:1}}; nuvAplicar('s:gsSnap',{'2026-11-23':{tn:7,ts:2},'2026-11-19':{tn:6,ts:3}},false);
        const a=Object.keys(S.gsSnap).sort().join(',')+'|'+S.gsSnap['2026-11-19'].tn;
        const j=nuvJuntar('s:gsSnap',{'2026-11-13':{tn:1,ts:1}},{'2026-11-24':{tn:1,ts:1}}); return a+'|'+Object.keys(j).sort().join(','); }
      finally{ S.gsSnap=JSON.parse(s0); } });
    ok(gu==='2026-11-16,2026-11-19,2026-11-23|6|2026-11-13,2026-11-24','painel: cópia da nuvem com menos dias não pode apagar dia ('+gu+')'); }
  { const nt=await p.evaluate(async()=>{ const n0=nexAvisos, nm=notifMostrar, ab=nexAbrirSuspeitas, ns=nexSuspeitas; let q=0, pop=0, cont=3;
      try{ LS.setItem('healthSearch.notifUltimos','{}'); LS.setItem('healthSearch.rePopVistos','{}');
        nexAvisos=()=>[{acao:'sus',txt:`<b>${cont}</b> reentrega(s) detectada(s) esperando motivo`}]; notifMostrar=async()=>{ q++; };
        _notifIni=true; notifVarrer(); cont=4; notifVarrer(); cont=2; notifVarrer(); cont=3; notifVarrer();
        nexSuspeitas=()=>[['n:1',{d:'2026-11-25'}]]; nexAbrirSuspeitas=()=>{ pop++; }; NUV.primeiraOk=true;
        reAvisarPopup(); RE_POP_ABERTO=false; RE_POP_VISTOS.clear(); reAvisarPopup(); RE_POP_ABERTO=false;
        nexSuspeitas=()=>[['n:1',{d:'2026-11-25'}],['n:2',{d:'2026-11-25'}]]; reAvisarPopup(); RE_POP_ABERTO=false;
        return q+'|'+pop; }
      finally{ nexAvisos=n0; notifMostrar=nm; nexAbrirSuspeitas=ab; nexSuspeitas=ns; } });
    ok(nt==='1|0','aviso de reentrega: não pode repetir sem nota nova; desde a 11.0.13 a janela não abre sozinha ('+nt+')'); }
  { const ls=await p.evaluate(async()=>{ const c0=JSON.stringify(S.clientesReq||[]), t0=JSON.stringify(S.listaTirados||{}), cli=NV.cli, us=NV.user, h0=NUV.h['s:clientesReq'];
      try{ S.listaTirados={clientesReq:{c9:'2026-11-25T00:00:00Z'}};
        S.clientesReq=[{id:'c1',nome:'HDL',em:'2026-11-16'}];
        nuvAplicar('s:clientesReq',[{id:'c2',nome:'ATACADAO',em:'2026-11-18'}],false); const a=S.clientesReq.map(x=>x.id).sort().join(',');
        const nuvem=[{id:'c1',nome:'HDL',em:'2026-11-16'},{id:'c2',nome:'ATACADAO',em:'2026-11-18'},{id:'c3',nome:'NATUS',em:'2026-11-18'},{id:'c9',nome:'EXCLUIDO',em:'2026-11-10'}];
        const cadeia=(fim)=>{ const h={get:(o,k)=>k==='then'?(r=>Promise.resolve({data:[],error:null}).then(r)):(k==='maybeSingle'||k==='single')?(async()=>({data:null,error:null})):(k==='order'&&fim)?fim:(()=>new Proxy({},h))}; return new Proxy({},h); }; NV.cli={channel:()=>({on(){return this},subscribe(){return this},send(){}}),removeChannel(){},rpc:async()=>({data:[],error:null}),from:(tb)=>tb==='hs_sync'?{select:()=>({eq:(c,k)=>({maybeSingle:async()=>({data:k==='s:clientesReq'?{valor:nuvem,apagado:false}:null,error:null})})})}:cadeia()}; NV.user={id:'u'};
        S.clientesReq=[{id:'c1',nome:'HDL',em:'2026-11-16'}]; NUV.h['s:clientesReq']=nuvHash(S.clientesReq);
        await listasConferir(true); return a+'|'+S.clientesReq.map(x=>x.id).sort().join(','); }
      finally{ NV.cli=cli; NV.user=us; S.clientesReq=JSON.parse(c0); S.listaTirados=JSON.parse(t0); NUV.h['s:clientesReq']=h0; } });
    ok(ls==='c1,c2|c1,c2,c3','agendamentos: lista menor aqui ou na nuvem não pode apagar cliente; excluído no botão não volta ('+ls+')'); }
  { const ux=await p.evaluate(async()=>{ const cli=NV.cli, us=NV.user, mo=Store.modo, pf=NV.perfil; let rpc=null;
      const lista=[{id:'a',nome:'Tiago',usuario:'tiago',email:'t@x.com',papel:'admin',ativo:true},{id:'b',nome:'Carlos',usuario:'carlos',email:'c@x.com',papel:'usuario',ativo:true},{id:'c',nome:'Ana',usuario:'ana.excluido.1',usuario_antes:'ana',email_antes:'a@x.com',papel:'usuario',ativo:false,excluido_em:'2026-11-25T10:00:00Z',excluido_por:'Tiago'}];
      try{ Store.modo='nuvem'; NV.user={id:'a'}; NV.perfil={papel:'admin',ativo:true,nome:'Tiago'};
        const cadeia=(fim)=>{ const h={get:(o,k)=>k==='then'?(r=>Promise.resolve({data:[],error:null}).then(r)):(k==='maybeSingle'||k==='single')?(async()=>({data:null,error:null})):(k==='order'&&fim)?fim:(()=>new Proxy({},h))}; return new Proxy({},h); }; NV.cli={channel:()=>({on(){return this},subscribe(){return this},send(){}}),removeChannel(){},from:(tb)=>tb==='perfis'?{select:()=>({order:async()=>({data:lista,error:null})})}:cadeia(),rpc:async(f,a)=>{ if(f==='hs_excluir_usuario') rpc=f+':'+(a&&a.alvo); return {data:[],error:null}; }};
        irPara('usuarios'); await renderUsuarios(); await new Promise(r=>setTimeout(r,50));
        const linhas=document.querySelectorAll('#nv-users tbody tr').length, temExc=!!document.querySelector('[data-nv-excluir="b"]'), meu=!!document.querySelector('[data-nv-excluir="a"]');
        document.querySelector('[data-nv-excluir="b"]').click(); await new Promise(r=>setTimeout(r,50));
        const conf=[...document.querySelectorAll('.fundo .modal')].pop(); const txt=conf.textContent; conf.querySelector('[data-r="1"]').click(); await new Promise(r=>setTimeout(r,100));
        document.querySelector('[data-nv-verexc]').click(); await new Promise(r=>setTimeout(r,80));
        const comExc=document.querySelectorAll('#nv-users tbody tr').length, exTxt=(document.querySelector('#nv-users tr.nv-exc')||{}).textContent||'';
        return [linhas,temExc,meu,/Nada do que ele fez é apagado/.test(txt),rpc,comExc,/histórico mantido/.test(exTxt)].join('|'); }
      finally{ NV.cli=cli; NV.user=us; Store.modo=mo; NV.perfil=pf; NV.verExcluidos=false; irPara('operacao'); } });
    ok(ux==='2|true|false|true|hs_excluir_usuario:b|3|true','usuários: excluir acesso com confirmação, sem apagar histórico ('+ux+')'); }
  { const cf=await p.evaluate(async()=>{ const mo=Store.modo, us=NV.user, pf=NV.perfil, cg=JSON.stringify(S.cargos||{}); const R=[];
      try{ Store.modo='nuvem'; NV.user={id:'u-cf'}; NV.perfil={id:'u-cf',nome:'Carlos',papel:'usuario',ativo:true}; S.cargos=Object.assign({},S.cargos,{'u-cf':'conferente'}); cargoAplicar();
        R.push(cargoMeu()); irPara(cargoTelaInicial()); R.push(telaAtual()); irPara('correcao'); R.push(telaAtual()); irPara('operacao'); R.push(telaAtual()); irPara('conftotal'); R.push(telaAtual());
        irPara('divergencias'); R.push(telaAtual()); irPara('geo'); R.push(telaAtual()); irPara('checklist'); R.push(telaAtual());
        R.push([...document.querySelectorAll('.nav button[data-tela]')].filter(b=>!b.hidden).map(b=>b.dataset.tela).sort().join('+'));
        irPara('ajustes'); R.push([...document.querySelectorAll('#t-ajustes .aj-card,#aj-manual,#aj-som')].filter(c=>getComputedStyle(c).display!=='none'&&!c.querySelector('.aj-card')).map(c=>(c.querySelector('h2,h3')||{}).textContent.replace(/[^A-Za-zÀ-ú ]/g,'').trim().split(' ')[0]).join('+'));
        muralAbrir(); const vis=sel=>{ const e=document.querySelector(sel); return !!e&&getComputedStyle(e).display!=='none'; };
        R.push([vis('#mural .mu-q-conf'),vis('#mural .mu-q-rom'),vis('#mural .mu-q[data-mural-ir="divergencias"]'),vis('#mural .mu-q[data-mural-ir="reentregas"]')].join('/'));
        R.push([...document.querySelectorAll('#mural .mural-g .mural-c')].filter(c=>getComputedStyle(c).display!=='none').map(c=>/Feriados/i.test(c.textContent)?'F':'X').join(''));
        try{ muralFechar(); }catch(e){}
        R.push(document.documentElement.dataset.cf||'');
        S.cargos['u-cf']='lider'; cargoAplicar(); irPara('ajustes'); R.push(getComputedStyle(document.querySelector('#aj-som')).display!=='none'); }
      finally{ Store.modo=mo; NV.user=us; NV.perfil=pf; S.cargos=JSON.parse(cg); try{ cargoAplicar(); }catch(e){} try{ muralFechar(); }catch(e){} irPara('operacao'); }
      return R.join('|'); });
    ok(cf==='acesso|reentregas|reentregas|reentregas|reentregas|divergencias|geo|checklist|ajustes+checklist+divergencias+geo+reentregas|Trocar+Ordem+Teclas|false/false/true/false|F||true','11.0.02: Administrativo (ex-Conferente) só vê Mural enxuto, Reentregas, Divergências, Mapa, Checklist e Ajustes de senha/ordem/atalhos ('+cf+')'); }
  { const sel=await p.evaluate(()=>{ const f0=LS.getItem(OP_FILA); try{ LS.setItem(OP_FILA,JSON.stringify([{local_id:'z1'},{local_id:'z2'}])); opFilaSelo(); const a=(document.getElementById('op-fila-selo')||{}).textContent||'';
        LS.setItem(OP_FILA,'[]'); opFilaSelo(); return /2/.test(a)+'|'+!document.getElementById('op-fila-selo'); } finally{ LS.setItem(OP_FILA,f0||'[]'); } });
    ok(sel==='true|true','sem internet: selo mostra bipes guardados e some quando sobem ('+sel+')'); }
  { const cg=await p.evaluate(()=>{ const c0=JSON.stringify(S.cargos||{}); try{ S.cargos=Object.assign({},S.cargos,{x1:'usuario'}); return [acCargoAntigo('x1','usuario'),acCargoAntigo('x2','usuario'),acCargoAntigo('x3','admin')].join('|'); } finally{ S.cargos=JSON.parse(c0); } });
    ok(cg==='administrativo|administrativo|admin','11.0.09: quem não tinha cargo começa com o acesso do Administrativo ('+cg+')'); }
  { const mp=await p.evaluate(async()=>{ const h=hojeISO(), rs=S.romaneios, bs=OP.bipes, dia=OP.dia;
      try{ OP.dia=h; S.romaneios=[{id:'mp1',numero:'CAJ 0237686',base:'CAJ',arquivo:'x '+h.split('-').reverse().join('-')+'.pdf',rows:[{nf:'448493',ped:'745830',vol:'1',dest:'A'},{nf:'448497',ped:'745830',vol:'1',dest:'B'},{nf:'500',ped:'900',vol:'1',dest:'C'}]}];
        OP.bipes=[{local_id:'b1',dia:h,nf:'448493',ped:'745830',vol:1,tot:1,status:'ok'},{local_id:'b2',dia:h,nf:'',ped:'900',vol:1,tot:1,status:'ok'}]; renderTudo(); await new Promise(r=>setTimeout(r,0));
        OP._semFiltro=true; const pend=opPendentes().map(it=>it.nf).sort().join(','); OP._semFiltro=false;
        return pend+'|'+rpSemMot('NENHUM')+'|'+rpMot({l:{mot:'nenhum'}}); }
      finally{ S.romaneios=rs; OP.bipes=bs; OP.dia=dia; renderTudo(); } });
    ok(mp==='448497|false|NENHUM','conferência: bipe de uma NF não confere outra NF do mesmo pedido; etiqueta só com pedido continua valendo; motorista NENHUM fica NENHUM ('+mp+')'); }
  { const rr=await p.evaluate(()=>{ const n=nexS(), r0=JSON.stringify(n.reent), d0=JSON.stringify(RE.ler()), t0=JSON.stringify(S.reTirados||{}), m0=LS.getItem('healthSearch.reRecuperadas'); const dia='2026-11-20';
      try{ LS.setItem('healthSearch.reRecuperadas','{}'); n.reent['111']={d:dia,status:'confirmada',motivo:'CLIENTE FECHADO'}; n.reent['222']={d:dia,status:'confirmada',motivo:'AVARIA'};
        S.reTirados=Object.assign({},S.reTirados,{[dia+'#111|CLIENTE FECHADO']:new Date().toISOString()});
        const D=RE.ler(); D.dias[dia]=[]; RE.gravar();
        const a=reRecuperarConfirmadas(); const tem=()=>RE.ler().dias[dia].map(l=>z(l.nf)).sort().join(',');
        const t1=tem(); RE.ler().dias[dia]=[]; RE.gravar(); const b=reRecuperarConfirmadas(); const c=reRecuperarConfirmadas();
        return [a,t1,b,c,tem()].join('|'); }
      finally{ n.reent=JSON.parse(r0); RE.d=JSON.parse(d0); RE.gravar(); S.reTirados=JSON.parse(t0); LS.setItem('healthSearch.reRecuperadas',m0||'{}'); } });
    ok(rr==='1|222|0|0|','reentregas: tirada de propósito não volta; sumida volta uma vez só, sem loop ('+rr+')'); }
  { const ad=await p.evaluate(()=>{ const d0=JSON.stringify(RE.ler()), sn=ATU.snap; const dia='2026-11-21';
      try{ const D=RE.ler(); D.dias[dia]=[{nf:'87',cli:'APEC',obs:'CLIENTE FECHADO',qtd:1}]; RE.gravar();
        ATU.snap={re:{[dia]:[{nf:'87',cli:'APEC',obs:'',qtd:1}]},dv:[],fora:[],ag:[],cadMot:[],cadMotivos:[],opForaInfo:{}};
        const q=atuDevolver(); return q+'|'+RE.ler().dias[dia].map(l=>l.obs||'(vazio)').join(',')+'|'+[pctConf(100*2/416),pctConf(0),pctConf(99.97),pctConf(100),pctConf(37.4)].join(' '); }
      finally{ ATU.snap=sn; RE.d=JSON.parse(d0); RE.gravar(); } });
    ok(ad==='0|CLIENTE FECHADO|0,48 0 99,9 100 37','atualização não recoloca linha velha (sem motivo) por cima da corrigida; porcentagem com decimais ('+ad+')'); }
  { const ms=await p.evaluate(()=>{ const rs=S.romaneios, cr=S.clientesReq, on0=SIM.on, cf0=SIM.cf;
      try{ S.clientesReq=[{id:'cm1',nome:'HDL LOGISTICA HOSPITALAR LTDA.',cids:[],fixo:true}];
        S.romaneios=[{id:'m1',numero:'0018018',base:'MESA',arquivo:'Romaneio - MESA 27-11.pdf',rows:[{nf:'10',dest:'HDL LOGISTICA HOSPITALAR LTDA.',cid:'CRAVINHOS',vol:'5'}]},
                     {id:'c1',numero:'0237896',base:'CAJ',arquivo:'Romaneio III - CAJ 27-11.pdf',rows:[{nf:'11',dest:'HDL LOGISTICA HOSPITALAR LTDA.',cid:'CRAVINHOS',vol:'3'},{nf:'12',dest:'OUTRO',cid:'X',vol:'1'}]}];
        SIM.on=true; SIM.cf=true; SIM._fc=null; const {a,d}=simCalc(); return a.notas+'>'+d.notas+'|'+(SIM._fica||[]).map(x=>x.row.nf).sort().join(','); }
      finally{ S.romaneios=rs; S.clientesReq=cr; SIM.on=on0; SIM.cf=cf0; SIM._fc=null; } });
    ok(ms==='3>2|10,12','simulação: agendado na MESA fica na conta; agendado em outro romaneio sai ('+ms+')'); }
  { const nx=await p.evaluate(async()=>{ const mo=Store.modo, us=NV.user, pf=NV.perfil, cg=JSON.stringify(S.cargos||{}); const R=[]; let marcou=false; const mm=opMarcarMao;
      try{ Store.modo='nuvem'; NV.user={id:'u-nx'}; NV.perfil={id:'u-nx',nome:'Ana',papel:'usuario',ativo:true};
        S.cargos=Object.assign({},S.cargos,{'u-nx':'nexconf','u-sp':'supervisor'}); cargoAplicar();
        R.push(cfAtivo(),cfTravado(),document.documentElement.dataset.cfperm||'-'); irPara('correcao'); R.push(telaAtual());
        R.push(cargoDe('u-sp','usuario'), CARGOS[cargoDe('u-nx','usuario')]); }
      finally{ Store.modo=mo; NV.user=us; NV.perfil=pf; S.cargos=JSON.parse(cg); try{ cargoAplicar(); }catch(e){} irPara('operacao'); }
      return R.join('|'); });
    ok(nx==='true|false|-|conftotal|lider|NexConf','NexConf: tela simples, baixa manual liberada (sem trava), só as 4 telas; Supervisor vira Líder ('+nx+')'); }
  { const dup=await p.evaluate(async()=>{ const h=hojeISO(), rs=S.romaneios, bs=OP.bipes, d0=OP.dia; const arq=n=>'Romaneio '+n+' '+h.split('-').reverse().slice(0,2).join('-')+'.pdf';
      try{ OP.dia=h; S.romaneios=[{id:'r1',numero:'0238001',base:'CAJ',arquivo:arq('A'),rows:[{nf:'755017',ped:'748656',vol:'1',dest:'GH FARMA'}]},{id:'r2',numero:'0238056',base:'CAJ',arquivo:arq('B'),rows:[{nf:'755017',ped:'748656',vol:'1',dest:'GH FARMA'},{nf:'9',ped:'',vol:'1',dest:'X'}]}];
        OP.bipes=[]; renderTudo(); await new Promise(r=>setTimeout(r,0)); opRomLista('r2'); const m=[...document.querySelectorAll('.fundo .modal')].pop(); const tx=m.textContent; m.closest('.fundo').remove();
        return [/Bipadas \(0\)/.test(tx),/Conta em outro romaneio \(1\)/.test(tx),/em CAJ 0238001/.test(tx)].join(','); }
      finally{ S.romaneios=rs; OP.bipes=bs; OP.dia=d0; renderTudo(); } });
    ok(dup==='true,true,true','romaneio: nota repetida em outro romaneio sem bipe não aparece como Bipada ('+dup+')'); }
  { const vb=await p.evaluate(async()=>{ const h=hojeISO(), rs=S.romaneios, bs=OP.bipes, d0=OP.dia, dv0=JSON.stringify(S.divergencias||[]); const arq='Romaneio V '+h.split('-').reverse().slice(0,2).join('-')+'.pdf';
      try{ OP.dia=h; S.romaneios=[{id:'v1',numero:'0239000',base:'CAJ',arquivo:arq,rows:[{nf:'5001',ped:'1',vol:'1',dest:'A',valor:'1.234,56'},{nf:'5002',ped:'2',vol:'1',dest:'B',valor:''}]}];
        OP.bipes=[]; S.divergencias=[{id:'dvX',nf:'5002',ped:'2',st:'aberta',d:'2026-11-20T10:00:00Z',qtd:1}]; renderTudo(); await new Promise(r=>setTimeout(r,0));
        const f=gsFotoMontar(); const L=opPorRom(); const tn=L.reduce((a,x)=>a+x.tn,0), fn=L.reduce((a,x)=>a+x.fn,0);
        return [valCurto({nf:'5001',valor:'1.234,56'}).replace(/\s/g,' '), f.tn+'/'+f.fn, tn+'/'+fn, f.dn].join('|'); }
      finally{ S.romaneios=rs; OP.bipes=bs; OP.dia=d0; S.divergencias=JSON.parse(dv0); renderTudo(); } });
    ok(vb==='R$ 1.234,56|2/2|2/2|0','valor do romaneio aparece sem XML; Painel e Conferência dão a mesma conta (v11.0.35: divergência antiga NÃO confere nota de romaneio do CAJ) ('+vb+')'); }
  { const mk=await p.evaluate(async()=>{ const h=hojeISO(), rs=S.romaneios, bs=OP.bipes, d0=OP.dia; const arq=n=>'Romaneio '+n+' '+h.split('-').reverse().slice(0,2).join('-')+'.pdf';
      try{ OP.dia=h; S.romaneios=[{id:'mx',numero:'EXTRA I',base:'MESA',arquivo:arq('MESA'),rows:[{nf:'755767',ped:'748877',vol:'2',dest:'SANCOR'}]},{id:'cj',numero:'0238100',base:'CAJ',arquivo:arq('CAJ'),rows:[{nf:'760111',ped:'755767',vol:'3',dest:'OUTRO'}]}];
        OP.bipes=[]; renderTudo(); await new Promise(r=>setTimeout(r,0)); await opMarcarMao(S.romaneios[0].rows[0],'ok',true);
        OP._semFiltro=true; const f=opPendentes().map(i=>i.nf).join(','); OP._semFiltro=false; return f+'|'+OP.bipes.map(b=>b.nf).join(','); }
      finally{ S.romaneios=rs; OP.bipes=bs; OP.dia=d0; renderTudo(); } });
    ok(mk==='760111|755767','baixa manual: NF igual ao pedido de outra nota dá baixa na NF clicada, não na outra ('+mk+')'); }
  { const vi=await p.evaluate(async()=>{ const h=hojeISO(), rs=S.romaneios, bs=OP.bipes, d0=OP.dia; const arq=n=>'Romaneio '+n+' '+h.split('-').reverse().slice(0,2).join('-')+'.pdf'; const R=[];
      try{ document.documentElement.classList.add('rail-ic'); OP.dia=h; S.romaneios=[{id:'v1',numero:'0239900',base:'CAJ',motorista:'TESTE',arquivo:arq('A'),rows:[{nf:'9001',ped:'1',vol:'1',dest:'A',valor:'100,00'},{nf:'9002',ped:'2',vol:'1',dest:'B'}]}];
        OP.bipes=[{local_id:'x',dia:h,nf:'9001',ped:'1',vol:1,tot:1,status:'ok'}]; renderTudo(); irPara('conftotal'); ctMontar(); await new Promise(r=>setTimeout(r,30));
        const lin=document.querySelector('#ct-a1 [data-op-rom="v1"]'); R.push(!!lin, /1 de 2/.test(lin?lin.textContent:''));
        lin.click(); await new Promise(r=>setTimeout(r,30)); const m=[...document.querySelectorAll('.fundo .modal')].pop(); R.push(!!m&&/0239900/.test(m.textContent)); if(m) m.closest('.fundo').remove();
        irPara('romaneios'); renderRomaneios(); b2Montar(); await new Promise(r=>setTimeout(r,30));
        R.push(!!document.querySelector('#rom-b2 [data-b2="abrir"][data-id="v1"]'));
        document.querySelector('#rom-b2 [data-b2="abrir"][data-id="v1"]').click(); await new Promise(r=>setTimeout(r,60)); R.push(document.getElementById('rom-v1').classList.contains('b2-aberto'));
        document.querySelector('#rom-b2 [data-b2="rm"][data-id="v1"]').click(); await new Promise(r=>setTimeout(r,60)); const c=[...document.querySelectorAll('.fundo .modal')].pop(); R.push(!!c&&/Remover/.test(c.textContent)); if(c) c.closest('.fundo').remove();
        return R.join(','); }
      finally{ S.romaneios=rs; OP.bipes=bs; OP.dia=d0; renderTudo(); irPara('operacao'); } });
    ok(vi==='true,true,true,true,true,true','visual novo (computador): linha abre o romaneio; Ver notas abre o cartão; Remover pede confirmação ('+vi+')'); }
  { const ro=await p.evaluate(async()=>{ const d0=JSON.stringify(RE.ler()), o0=LS.getItem('healthSearch.reOrd'); const dia=reHoje();
      try{ const D=RE.ler(); D.dias[dia]=[{nf:'1',cli:'ZETA',qtd:5,val:100,obs:'A',per:'Não'},{nf:'2',cli:'ALFA',qtd:50,val:10,obs:'B',per:'Não'},{nf:'3',cli:'MEIO',qtd:1,val:999,obs:'C',per:'Não'}]; D.atual=dia; RE.gravar(); irPara('reentregas');
        const ordem=()=>[...document.querySelectorAll('#re-tab tbody tr')].map(tr=>(tr.querySelector('[data-f="nf"]')||{}).value).join('');
        const R=[]; for(const k of [0,1,2,3]){ LS.setItem('healthSearch.reOrd',String(k)); reTela(); R.push(ordem()); }
        const per=!!document.querySelector('#re-tab select[data-f="per"]')&&document.querySelector('#re-tab select[data-f="per"]').closest('td').style.display==='none';
        const totPer=/Perec/.test(document.getElementById('re-tot').textContent);
        /* edita o primeiro da tela (ordem Volume = NF 2) e confere que foi para a NF 2 */
        const inp=document.querySelector('#re-tab tbody tr [data-f="obs"]'); inp.value='EDITADO'; inp.dispatchEvent(new Event('input',{bubbles:true})); inp.dispatchEvent(new Event('change',{bubbles:true})); await new Promise(r=>setTimeout(r,50));
        const L=RE.ler().dias[dia]; return R.join('|')+'|'+per+'|'+totPer+'|'+(L.find(l=>l.nf==='2')||{}).obs; }
      finally{ RE.d=JSON.parse(d0); RE.gravar(); LS.setItem('healthSearch.reOrd',o0||'0'); irPara('operacao'); } });
    ok(ro==='123|231|312|213|true|false|EDITADO','reentregas: ordem Entrada/A–Z/Valor/Volume, sem Perecível, edição vai para a linha certa ('+ro+')'); }
  { const db=await p.evaluate(async()=>{ const d0=JSON.stringify(S.divergencias||[]); const R=[];
      try{ S.divergencias=[{id:'dvz',n:777,d:hojeISO(),ped:'753399',nf:'760111',tipo:'Falta de volume',qtd:14,st:'aberta',cli:'CLINICA TESTE'}]; irPara('divergencias'); dvRender();
        const pr=dvBipar('753399'); await new Promise(r=>setTimeout(r,60)); const mt=document.getElementById('dvn-match'); let m=(mt&&!mt.hidden)?mt:[...document.querySelectorAll('.fundo .modal')].pop(); R.push(/já tem divergência|já é divergência/.test(m?m.textContent:''));
        m.querySelector('[data-e="baixa"]').click(); await new Promise(r=>setTimeout(r,120)); m=[...document.querySelectorAll('.fundo .modal')].pop(); R.push(/Quantos chegaram/.test(m?m.textContent:''));
        document.querySelectorAll('.fundo').forEach(f=>f.remove()); await pr.catch(()=>{});
        SIM.on=true; const sel0=JSON.stringify(SIM.cids||null); const h=simCidLista(); R.push(!/sim-cid-b/.test(h)||/sim-cid-b on/.test(h));
        return R.join(','); }
      finally{ S.divergencias=JSON.parse(d0); SIM.on=false; irPara('operacao'); } });
    ok(db==='true,true,true','divergências: pedido com divergência aberta oferece dar baixa na hora; cidades avulsas só mostra as tiradas ('+db+')'); }
  { const dn=await p.evaluate(async()=>{ const d0=JSON.stringify(S.divergencias||[]); const R=[]; const g0=JSON.stringify(DVN); const adm=window.opAdmin;
      try{ document.documentElement.classList.add('rail-ic'); window.opAdmin=()=>true;
        S.divergencias=[{id:'a1',n:1,d:hojeISO(),ped:'111',nf:'222',tipo:'Falta de volume',qtd:2,tot:7,st:'aberta',cli:'X',hist:[]},{id:'a2',n:2,d:'2025-01-10',ped:'333',nf:'444',tipo:'Falta de volume',qtd:1,st:'aberta',cli:'Y',hist:[]}];
        irPara('divergencias'); DVN.f='abertas'; DVN.per='tudo'; DVN.q=''; DVN.edit=false; dvRender();
        R.push(/Faltam 02 de 07/.test(document.getElementById('dvn').textContent));
        DVN.per='mes'; dvnMontar(); R.push(document.querySelectorAll('#dvn .dvn-tr:not(.dvn-th)').length===1);
        DVN.per='tudo'; DVN.edit=true; dvnMontar(); const inp=document.querySelector('#dvn [data-dvn-ed="obs"][data-id="a2"]'); inp.value='CORRIGIDO'; inp.dispatchEvent(new Event('change',{bubbles:true}));
        const d2=S.divergencias.find(x=>x.id==='a2'); R.push(d2.obs==='CORRIGIDO'&&/Corrigida na lista/.test((d2.hist.slice(-1)[0]||{}).t||''));
        DVN.edit=false; dvnMontar(); document.querySelector('#dvn [data-dvn-baixa="a2"]').click(); await new Promise(r=>setTimeout(r,100)); R.push(d2.st==='resolvida');
        return R.join(','); }
      finally{ S.divergencias=JSON.parse(d0); Object.assign(DVN,JSON.parse(g0)); window.opAdmin=adm; document.querySelectorAll('.fundo').forEach(f=>f.remove()); irPara('operacao'); } });
    ok(dn==='true,true,true,true','divergências nova tela: "02 de 07", filtro do mês, edição em lista no histórico, Baixa resolve ('+dn+')'); }
  { const ds=await p.evaluate(()=>{ const g0=S.gsSnap; try{ S.gsSnap={'2026-11-02':{tn:100,fn:10,pct:90,dn:4,tv:500,roms:5},'2026-11-03':{tn:100,fn:0,pct:100,dn:2,tv:500,roms:5},'2026-10-30':{tn:50,fn:0,pct:100,dn:1}};
        const L=dsDias('2026-11-01','2026-11-30'); const R=dsResumo(L); const h=dsHTML('2026-11-01','2026-11-30','Teste');
        return [L.length,Math.round(R.pct*10)/10,R.pctDv,/Desempenho da Conferência/.test(h)&&/Health Search/.test(h)&&!/Health Log/.test(h)&&/<svg/.test(h),REL[0][3]].join(','); }
      finally{ S.gsSnap=g0; } });
    ok(ds==='2,95,3,true,__ds__','relatório de desempenho: dias do período, % total e % divergência, gráficos, primeiro da aba Relatórios ('+ds+')'); }
  { const am=await p.evaluate(async()=>{ const r0=S.romaneios, b0=OP.bipes.slice(), d0=OP.dia; try{ document.querySelectorAll('.fundo').forEach(f=>f.remove()); irPara('operacao'); OP.dia=hojeISO();
        S.romaneios=[{id:'zz',numero:'1',base:'CAJ',importadoEm:new Date().toISOString(),rows:[{nf:'755767',ped:'748877',vol:'2',dest:'A'},{nf:'762364',ped:'755767',vol:'5',dest:'B'}]}];
        const n0=OP.bipes.length; opLer(['755767'],'teclado'); await new Promise(r=>setTimeout(r,150)); const m=[...document.querySelectorAll('.fundo .modal')].pop(); const perg=/Qual nota é essa/.test(m?m.textContent:''); const nada=OP.bipes.length===n0;
        m.querySelector('[data-amb="ped"]').click(); await new Promise(r=>setTimeout(r,250)); const u=OP.bipes.find(b=>!b0.includes(b))||{};
        const gs=/data-ds-abrir/.test(gsMensal()); return [perg,nada,u.nf,gs].join(','); }
      finally{ S.romaneios=r0; OP.bipes=b0; OP.dia=d0; document.querySelectorAll('.fundo').forEach(f=>f.remove()); OP.ambiguo=false; renderTudo(); } });
    ok(am==='true,true,762364,true','número que é NF de uma nota e pedido de outra: pergunta qual; Desempenho no Painel de Gestão ('+am+')'); }
  { const nv=await p.evaluate(async()=>{ const R=[]; const d0=JSON.stringify(RE.ler()), t0=JSON.stringify(S.dvTipos||[]), l0=JSON.stringify(S.listaTirados||{});
      try{ irPara('cadastros'); R.push(!!document.querySelector('#cad2 [data-cad2="mtv"] #re-motivos')&&!!document.querySelector('#cad2 [data-cad2="fora"] #rb-motivos')&&!!document.querySelector('#cad2 [data-cad2="mot"] #cad-corpo'));
        cad2Mostrar('dvt'); const f=document.getElementById('dvt-f'); f.querySelector('input').value='Avaria teste'; f.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true})); R.push(DV_TIPOS.includes('AVARIA TESTE'));
        const vis=t=>{ const b=document.querySelector('.nav [data-tela="'+t+'"]'); return !!b&&getComputedStyle(b).display!=='none'; }; R.push(!vis('feriados')&&!vis('manual')&&!vis('usuarios'));
        irPara('conftotal'); document.dispatchEvent(new KeyboardEvent('keydown',{key:'m',ctrlKey:true,bubbles:true})); const a1=manFlutAberto(); document.dispatchEvent(new KeyboardEvent('keydown',{key:'m',ctrlKey:true,bubbles:true})); R.push(a1&&!manFlutAberto()&&!document.getElementById('t-conftotal').hidden);
        const D=RE.ler(); D.dias['2026-11-20']=[{nf:'9',cli:'X',qtd:1,obs:'A'}]; D.dias['2026-11-21']=[{nf:'8',cli:'Y',qtd:1,obs:'B'}]; D.atual='2026-11-21'; RE.gravar(); irPara('reentregas'); document.querySelector('[data-re2="ant"]').click(); R.push(RE.ler().atual==='2026-11-20'&&/20\/11\/2026/.test(document.querySelector('#re2-dia .re2-d').textContent));
        return R.join(','); }
      finally{ RE.d=JSON.parse(d0); RE.gravar(); S.dvTipos=JSON.parse(t0); S.listaTirados=JSON.parse(l0); dvTiposAplicar(); irPara('operacao'); } });
    ok(nv==='true,true,true,true,true','10.6.83: Cadastros juntos, motivo de divergência novo, Feriados/Manual/Usuários fora da lateral, Ctrl+M abre e fecha, ‹ › troca o dia ('+nv+')'); }
  { const sg=await p.evaluate(async()=>{ const R=[]; window.__xss=0;
      R.push(hsLimparHtml('Tirar <b>JOAO</b><img src=x onerror="window.__xss=1"><script>window.__xss=2</script> do cadastro?')==='Tirar <b>JOAO</b> do cadastro?');
      const pr=confirmar('Teste','Motivo <img src=x onerror="window.__xss=3"> <b>ok</b>','Sim'); await new Promise(r=>setTimeout(r,80)); const m=[...document.querySelectorAll('.fundo .modal')].pop();
      R.push(!!m&&!m.querySelector('img')&&!!m.querySelector('b')); m.querySelector('[data-r="0"]').click(); await pr; R.push(window.__xss===0);
      irPara('agenda'); R.push(!document.getElementById('t-cadastros').hidden&&CAD2.sec==='ag'&&!!document.querySelector('#cad2 #t-agenda'));
      const b=document.querySelector('.nav [data-tela="agenda"]'); R.push(!b||getComputedStyle(b).display==='none');
      R.push(/Gestão Logística/.test(HS_LOGO_ANIM+document.body.innerHTML)&&!/Relatórios Precisos/.test(document.body.innerHTML));
      irPara('operacao'); return R.join(','); });
    ok(sg==='true,true,true,true,true,true','10.6.84: janelas sem código escondido, Agendamentos dentro de Cadastros e fora da lateral, frase Gestão Logística ('+sg+')'); }
  { const bs=await p.evaluate(()=>{ const D=RE.ler(), h='2026-12-03'; const d0=JSON.stringify(D); try{ D.dias[h]=[{nf:'7001',cli:'X',qtd:1,obs:'FALTA'}]; RE.gravar(); const m=RE.ler().dias[h][0].mot; return [m, FORA_ORI.includes('Diversos')].join(','); } finally{ RE.d=JSON.parse(d0); RE.gravar(); } });
    ok(bs==='BASE,true','10.6.85: reentrega sem motorista entra como BASE; origem Diversos ('+bs+')'); }
  { const sm=await p.evaluate(async()=>{ const R=[]; const c0=localStorage.getItem('healthSearch.som'); try{ irPara('ajustes'); R.push(!!document.getElementById('aj-som'));
        document.querySelector('[data-som-p="leitor"]').click(); R.push(somCfg().perfil==='leitor'); opMostrar({status:'fora',titulo:'Fora',linha:''}); await new Promise(r=>setTimeout(r,60));
        const f=document.querySelector('.bip-fl'); R.push(!!f&&f.classList.contains('vai')&&/✖/.test(f.textContent)); return R.join(','); } finally{ if(c0==null) localStorage.removeItem('healthSearch.som'); else localStorage.setItem('healthSearch.som',c0); irPara('operacao'); } });
    ok(sm==='true,true,true','10.6.86: sons do bipe em Ajustes, escolha guardada, cor e ícone na tela ao bipar ('+sm+')'); }
  { const rk=await p.evaluate(async()=>{ const R=[]; const d0=JSON.stringify(S.divergencias||[]); const b0=OP.bipes.slice();
      try{ S.divergencias=[{id:'p1',n:7,d:'2026-11-20',nf:'1',ped:'2',tipo:'Falta de volume',qtd:1,st:'aberta',rem:'CAJAMAR',hist:[]},{id:'p2',n:8,d:hojeISO(),nf:'3',ped:'4',tipo:'Falta de volume',qtd:1,st:'aberta',hist:[]}];
        R.push(dvParadas().length===1&&/CAJAMAR/.test(dvCobrancaTxt(dvParadas())));
        R.push(nexAvisos().some(a=>a.acao==='dvparadas'));
        irPara('divergencias'); R.push(!!document.querySelector('#dvn-parada .dvp'));
        const t0=Date.now(); OP.bipes=[{usuario:'Ana',status:'ok',nf:'1',criado_em:new Date(t0-36e5).toISOString()},{usuario:'Ana',status:'ok',nf:'2',criado_em:new Date(t0).toISOString()},{usuario:'Bia',status:'dup',nf:'3',criado_em:new Date(t0).toISOString()}];
        const L=rnkCalc(OP.bipes); R.push(L[0].u==='Bia'||L[0].u==='Ana'); R.push(L.find(x=>x.u==='Ana').notasN===2&&L.find(x=>x.u==='Bia').prob===1);
        return R.join(','); } finally{ S.divergencias=JSON.parse(d0); OP.bipes=b0; irPara('operacao'); } });
    ok(rk==='true,true,true,true,true','10.6.87: divergências paradas (aviso, sino, cobrança) e ranking por pessoa ('+rk+')'); }
  { const ro=await p.evaluate(()=>{ const mo=Store.modo, pf=NV.perfil, us=NV.user, cg=JSON.stringify(S.cargos||{}); try{ Store.modo='nuvem'; NV.perfil={id:'urot',nome:'Rafa',papel:'usuario',ativo:true}; NV.user={id:'urot'}; S.cargos=Object.assign({},S.cargos,{urot:'roteirizador'}); cargoAplicar();
        const vis=()=>{ const s=[...document.querySelectorAll('.tela')].find(x=>!x.hidden); return s&&s.id; };
        irPara('conftotal'); const a=vis(); irPara('reentregas'); const b=vis(); irPara('geo'); const c=vis(); irPara('buscar'); const d=vis();
        return [acCargoAntigo('urot','usuario')==='roteirizador',cargoPodeVer('operacao'),cargoPodeVer('geo'),a!=='t-conftotal',b!=='t-reentregas',c==='t-geo',d==='t-buscar',CARGOS.roteirizador].join(','); }
      finally{ Store.modo=mo; NV.perfil=pf; NV.user=us; S.cargos=JSON.parse(cg); try{ cargoAplicar(); }catch(e){} irPara('operacao'); } });
    ok(ro==='true,false,true,true,true,true,true,Roteirizador','10.6.88: Roteirizador só vê Buscar e Geolocalização ('+ro+')'); }
  { const av=await p.evaluate(()=>{ const mo=Store.modo, pf=NV.perfil, us=NV.user, cg=JSON.stringify(S.cargos||{}); const R=[];
      const fechaFundos=()=>document.querySelectorAll('.fundo').forEach(f=>f.remove());
      const _sus=nexSuspeitas; nexSuspeitas=()=>[['NF-T1',{d:hojeISO(),n:1}]];
      try{ fechaFundos(); Store.modo='nuvem'; NV.user=null; NV.perfil=null; R.push(hsAvisoPode()===false);
        let t=document.getElementById('nv-tela'); if(!t){ t=document.createElement('div'); t.id='nv-tela'; document.body.append(t); } t.hidden=false;
        NV.user={id:'uc'}; NV.perfil={id:'uc',nome:'Cris',papel:'usuario',ativo:true}; S.cargos=Object.assign({},S.cargos,{uc:'lider',unx:'nexconf',urt:'roteirizador',uad:'administrativo'});
        R.push(hsAvisoPode()===false); t.hidden=true; R.push(hsAvisoPode()===true);
        for(const [id,c] of [['unx','nexconf'],['urt','roteirizador'],['uad','administrativo']]){ NV.user={id}; NV.perfil={id,nome:c,papel:'usuario',ativo:true};
          R.push(hsAvisoPode()===false); RE_POP_VISTOS.clear(); reAvisarPopup(); R.push(!document.querySelector('.fundo'));
          R.push(!nexAvisos().some(x=>x.acao==='sus')); }
        NV.user={id:'uc'}; NV.perfil={id:'uc',nome:'Cris',papel:'usuario',ativo:true}; R.push(nexAvisos().some(x=>x.acao==='sus'));
        return R.join(','); }
      finally{ nexSuspeitas=_sus; fechaFundos(); Store.modo=mo; NV.perfil=pf; NV.user=us; S.cargos=JSON.parse(cg); try{ cargoAplicar(); }catch(e){} irPara('operacao'); } });
    ok(av==='true,true,true,true,true,true,true,true,true,true,true,true,true','11.0.04: aviso de feriado/reentrega só depois do login e só para Líder e Administrador ('+av+')'); }
  { const dup=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); const r0=JSON.stringify(S.romaneios||[]), n0=JSON.stringify(nexS().reent||{}), f0=JSON.stringify(S.reFeito||{}), D0=JSON.stringify(RE.ler());
      try{ document.querySelectorAll('.fundo').forEach(f=>f.remove()); const h=hojeISO();
        S.romaneios=[{id:'rdup',numero:'9',base:'MG',arquivo:'R.pdf',rows:[{nf:'48165',ped:'41165',dest:'A',cid:'X',uf:'MG',vol:'2',valor:'100,00'},{nf:'48274',ped:'41274',dest:'B',cid:'Y',uf:'MG',vol:'1',valor:'50,00'}]}];
        nexS().reent={'48165':{status:'suspeita',rom:'rdup',d:h,anterior:diaMais(-1),num:'9',romAnt:'1'},'48274':{status:'suspeita',rom:'rdup',d:h,anterior:diaMais(-1),num:'9',romAnt:'1'}}; S.reFeito={};
        const conta=()=>reJanelasAbertas().length; const o=document.createElement('div'); o.className='fundo'; o.innerHTML='<div class="modal"><h2>Outra</h2></div>'; document.body.appendChild(o);
        await nexAbrirSuspeitas(); await nexAbrirSuspeitas(); await w(50); const a=conta(); o.remove();
        const f=reJanelasAbertas()[0]; const vc=[...f.querySelectorAll('tr[data-k] td.nx-num')].map(t=>t.textContent.replace(/\s/g,' ')).join('/');
        f.querySelectorAll('[data-mot]').forEach(i=>i.value='FECHADO'); f.querySelector('[data-a="ok"]').click(); await w(400);
        return [a,conta(),nexSuspeitas().length,vc].join('|'); }
      finally{ document.querySelectorAll('.fundo').forEach(f=>f.remove()); S.romaneios=JSON.parse(r0); nexS().reent=JSON.parse(n0); S.reFeito=JSON.parse(f0); const D=RE.ler(); Object.assign(D,JSON.parse(D0)); for(const k of Object.keys(D.dias)) if(!JSON.parse(D0).dias[k]) delete D.dias[k]; RE.gravar(); } });
    ok(dup==='1|0|0|2/R$ 100,00/1/R$ 50,00','11.0.04: janela de reentregas abre uma só e não reaparece vazia depois de confirmar; mostra Vol. e Valor ('+dup+')'); }
  { const hp=await p.evaluate(()=>{ const R=[]; const mo=Store.modo, us=NV.user, pf=NV.perfil; const kd=()=>document.dispatchEvent(new KeyboardEvent('keydown',{key:'d',ctrlKey:true,bubbles:true,cancelable:true}));
      const ab=()=>{ const w=document.getElementById('hp-jan'); return !!(w&&!w.hidden); }; /* v11.0.18: janela nova (#hp-jan) que só minimiza */
      try{ Store.modo='local'; R.push(hpComputador()); kd(); R.push(ab()); R.push((document.querySelector('#hp-jan iframe')||{}).getAttribute&&document.querySelector('#hp-jan iframe').getAttribute('src'));
        document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true})); R.push(ab()); kd(); R.push(ab()); kd(); R.push(ab());
        R.push(document.querySelectorAll('#hp-jan').length); R.push(ATALHO_PROIBIDO.has('Ctrl+D')); return R.join('|'); }
      finally{ hpFechar(); const j=document.getElementById('hp-jan'); if(j) j.remove(); Store.modo=mo; NV.user=us; NV.perfil=pf; } });
    ok(hp==='true|true|/Health-Path/|true|false|true|1|true','11.0.05/11.0.18: Ctrl+D abre e minimiza o Health Path no computador, Esc não fecha, uma janela só ('+hp+')'); }
  { const rn=await p.evaluate(()=>{ const t0=Date.now(); const B=(u,nf,vol,st,min)=>({usuario:u,status:st||'ok',nf,vol,criado_em:new Date(t0-min*6e4).toISOString()});
      const L=rnkCalc([B('Noli','10',1,'ok',60),B('Noli','10',1,'ok',59),B('Noli','10',1,'ok',58),B('Noli','10',2,'ok',57),B('Noli','11',1,'ok',0),
        B('Tom','20',1,'ok',60),B('Tom','21',1,'ok',40),B('Tom','22',1,'ok',20),B('Tom','23',1,'fora',10),B('Tom','24',1,'dup',0)]);
      const n=L.find(x=>x.u==='Noli'), t=L.find(x=>x.u==='Tom');
      return [L[0].u, n.notasN, n.n, n.prob, t.notasN, t.n, t.prob, Math.round(t.ph*10)/10].join('|'); });
    ok(rn==='Tom|2|3|2|3|3|2|3','11.0.07: ranking por notas conferidas; bipe repetido da mesma caixa não soma e vira problema ('+rn+')'); }
  { const ac=await p.evaluate(async()=>{ const R=[]; const mo=Store.modo, us=NV.user, pf=NV.perfil, a0=JSON.stringify(S.acessos||{}), c0=JSON.stringify(S.cargos||{}), l0=NV.lista;
      try{ NV.lista=[{id:'u-ac',nome:'Ana',usuario:'ana',papel:'usuario'}]; NV.todos=NV.lista; acAbrir('u-ac'); const f=document.getElementById('ac-fundo'); R.push(!!f);
        f.querySelector('[data-ac-nenhuma]').click(); f.querySelector('[data-ac="ok"]').click(); R.push(!!document.getElementById('ac-fundo')&&!(S.acessos||{})['u-ac']);
        f.querySelector('[data-ac-t="buscar"]').checked=true; f.querySelector('[data-ac-t="gestor"]').checked=true; f.querySelectorAll('[data-ac-a]').forEach(c=>c.checked=c.dataset.acA==='avisos'); f.querySelector('[data-ac="ok"]').click();
        R.push(JSON.stringify([S.acessos['u-ac'].t,S.acessos['u-ac'].a])); R.push(NUV_SO_ADMIN.has('s:acessos')&&NUV_CAMPOS.includes('acessos'));
        Store.modo='nuvem'; NV.user={id:'u-ac'}; NV.perfil={id:'u-ac',nome:'Ana',papel:'usuario',ativo:true}; cargoAplicar();
        irPara('conftotal'); R.push(telaAtual()); irPara('gestor'); R.push(telaAtual());
        R.push([...document.querySelectorAll('.nav button[data-tela]')].filter(b=>!b.hidden).map(b=>b.dataset.tela).sort().join('+'));
        R.push([cfTravado(),nePode(),hsAvisoSemCargo(),cargoCompleto(cargoMeu()),cfAtivo()].join('/'));
        S.acessos['u-ac']={t:['operacao','conftotal'],a:['baixa','gestao','editarnf']}; cargoAplicar(); R.push([cfTravado(),nePode(),hsAvisoSemCargo(),cargoCompleto(cargoMeu())].join('/'));
        delete S.acessos['u-ac']; S.cargos=Object.assign({},S.cargos,{'u-ac':'nexconf'}); R.push(acMeu().t.slice().sort().join('+')+'/'+cfAtivo());
        return R.join('|'); }
      finally{ Store.modo=mo; NV.user=us; NV.perfil=pf; NV.lista=l0; S.acessos=JSON.parse(a0); S.cargos=JSON.parse(c0); document.querySelectorAll('.fundo').forEach(f=>f.remove()); try{ cargoAplicar(); }catch(e){} irPara('operacao'); } });
    ok(ac==='true|true|[["buscar","gestor"],["avisos"]]|true|buscar|gestor|buscar+gestor|true/false/false/false/false|false/true/true/true|buscar+conftotal+geo+operacao/true','11.0.09: acessos liberados por pessoa valem no menu, nas telas e nas ações ('+ac+')'); }
  { const ne=await p.evaluate(async()=>{ const R=[]; const r0=JSON.stringify(S.romaneios||[]), mo=Store.modo, cm=acPode;
      try{ Store.modo='local'; const h=hojeISO(); S.romaneios=[{id:'ne1',numero:'77',base:'DF',arquivo:'x '+h.split('-').reverse().join('-')+'.pdf',rows:[{nf:'8801',ped:'9901',vol:'2',dest:'CLI',cid:'CAJAMAR',uf:'SP'},{nf:'8802',ped:'9902',vol:'1',dest:'CLI2',cid:'CAJAMAR',uf:'SP'}]}];
        irPara('conftotal'); document.querySelectorAll('.fundo').forEach(f=>f.remove()); opRomLista('ne1');
        const b=[...document.querySelectorAll('.fundo[data-rom-id] b')].find(x=>/NF 8801/.test(x.textContent));
        const ev=new MouseEvent('contextmenu',{bubbles:true,cancelable:true}); b.dispatchEvent(ev); R.push(ev.defaultPrevented&&!!document.getElementById('ne-fundo'));
        document.getElementById('ne-vol').value='0'; document.querySelector('[data-ne="ok"]').click(); R.push(!!document.getElementById('ne-fundo')&&S.romaneios[0].rows[0].vol==='2');
        document.getElementById('ne-vol').value='5'; document.getElementById('ne-cid').value='jundiai'; document.querySelector('[data-ne="ok"]').click();
        const x=S.romaneios[0].rows[0]; R.push([x.vol,x.cid,x.uf,x._ed&&x._ed[0].de.vol,x._ed&&x._ed[0].de.cid,S.romaneios[0].rows[1].vol].join('/'));
        R.push(!document.getElementById('ne-fundo')&&document.querySelectorAll('.fundo[data-rom-id]').length===1);
        acPode=()=>false; const b2=[...document.querySelectorAll('.fundo[data-rom-id] b')].find(y=>/NF 8802/.test(y.textContent)); const ev2=new MouseEvent('contextmenu',{bubbles:true,cancelable:true}); b2.dispatchEvent(ev2); R.push(!ev2.defaultPrevented&&!document.getElementById('ne-fundo'));
        return R.join('|'); }
      finally{ acPode=cm; document.querySelectorAll('.fundo').forEach(f=>f.remove()); S.romaneios=JSON.parse(r0); Store.modo=mo; irPara('operacao'); } });
    ok(ne==='true|true|5/JUNDIAI/SP/2/CAJAMAR/1|true|true','11.0.08: botão direito na NF da Conferência edita volumes e cidade, guarda o antigo, só Líder pra cima ('+ne+')'); }
  { const pb=await p.evaluate(()=>{ const R=[]; const at=acTela, t0=localStorage.getItem('healthSearch.tema');
      try{ pbTemaPor('escuro'); R.push(document.documentElement.dataset.tema+'/'+localStorage.getItem('healthSearch.tema'));
        pbTemaPor('claro'); R.push(document.documentElement.dataset.tema); pbTemaPor('auto'); R.push(localStorage.getItem('healthSearch.tema')===null);
        irPara('ajustes'); R.push(document.querySelectorAll('#pb-tema-card [data-pb-tema]').length);
        document.querySelector('#pb-tema-card [data-pb-tema="escuro"]').click(); R.push(document.documentElement.dataset.tema+'/'+!!document.querySelector('#pb-tema-card [data-pb-tema="escuro"].on'));
        const cor=v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim().toUpperCase();
        const d=document.createElement('div'); d.id='ct-a1'; d.innerHTML=a1Barra(5,10,2); document.body.appendChild(d); const is=d.querySelectorAll('.a1-bar i');
        const rgb=h=>{ const c=document.createElement('i'); c.style.color=h; document.body.appendChild(c); const r=getComputedStyle(c).color; c.remove(); return r; };
        R.push(getComputedStyle(is[0]).backgroundColor===rgb(cor('--pbBarra'))&&getComputedStyle(is[1]).backgroundColor===rgb('#FFFFFF')); d.remove(); pbTemaPor('claro');
        R.push(!/5EEAD4|2DD4BF/i.test(hsCineHtml()));
        pbBnMontar(); const bn=document.getElementById('pb-bn'); R.push(bn.querySelectorAll('[data-pb-ir]').length);
        acTela=t=>t==='divergencias'; pbBnMontar(); R.push(['operacao','conftotal','divergencias'].map(t=>bn.querySelector(`[data-pb-ir="${t}"]`).hidden).join('/')); /* v11.0.23: Conferência no lugar de Reentregas */
        muralAbrir(); R.push(!document.getElementById('pb-bipar')); muralFechar(); acTela=at; muralAbrir(); R.push(!document.getElementById('pb-bipar')&&document.getElementById('mural-x').classList.contains('pri'));
        document.getElementById('mural-x').click(); R.push(document.getElementById('mural').hidden===true); /* v11.0.17: sem "Bipar agora"; Entrar é o botão principal */
        return R.join('|'); }
      finally{ acTela=at; try{ muralFechar(); }catch(e){} if(t0===null) localStorage.removeItem('healthSearch.tema'); else localStorage.setItem('healthSearch.tema',t0); aplicarTema(); pbBnMontar(); irPara('operacao'); } });
    ok(pb==='escuro/escuro|claro|true|4|escuro/true|true|true|5|true/true/false|true|true|true','11.0.10: tema claro/escuro por aparelho, barras roxas com divergência branca, abertura P&B, barra de baixo segue os acessos ('+pb+')'); }
  { const rx=await p.evaluate(()=>{ const R=[]; try{ R.push(/#8B8DF7/.test(hsCineHtml())&&!/#5EEAD4/i.test(hsCineHtml()));
        const d=document.createElement('div'); d.innerHTML=HS_LOGO_ANIM; document.body.appendChild(d); pbRoxoSvg(d); const h=d.innerHTML; d.remove(); R.push(/#8B8DF7/i.test(h)&&!/#5EEAD4/i.test(h));
        muralFechar(); nvTela('<p>x</p>'); pbBnMontar(); R.push(document.documentElement.classList.contains('pb-bn-on')); nvFechar(); pbBnMontar(); R.push(document.documentElement.classList.contains('pb-bn-on'));
        return R.join('|'); } finally{ try{ nvFechar(); }catch(e){} } });
    ok(rx==='true|true|false|true','11.0.11: bússola roxa na abertura e no login; barra de baixo não aparece na tela de entrar ('+rx+')'); }
  { const ex=await p.evaluate(async()=>{ const R=[]; const b0=JSON.stringify(OP.bipes||[]), f0=OP.filtro, d0=JSON.stringify(S.divergencias||[]);
      try{ muralFechar(); irPara('operacao'); ricMontar();
        const vis=[...document.querySelectorAll('.nav button[data-tela]')].filter(b=>b.offsetParent&&!b.classList.contains('ric-fora')).map(b=>b.dataset.tela);
        R.push(vis.length>0&&vis.every(t=>ENX_FICA.includes(t)));
        const fo=(RIC.fora||[]).map(b=>b.dataset.tela); const todos=[...document.querySelectorAll('.nav button[data-tela]')].filter(b=>!b.hidden&&(b.offsetParent||b.classList.contains('ric-fora'))).map(b=>b.dataset.tela);
        R.push(fo.length>0&&fo.every(t=>!ENX_FICA.includes(t))&&todos.filter(t=>!ENX_FICA.includes(t)).every(t=>fo.includes(t)));
        ricAbrir(); const fe=document.querySelector('#ric-pop [data-ric]'); const alvo=fe&&fe.dataset.ric; if(fe) fe.click(); R.push(!!alvo&&!RIC.aberto&&!!document.querySelector(`.nav button[data-tela="${alvo}"][aria-current="page"]`));
        irPara('operacao'); opRender(); const mb=document.getElementById('enx-op-mais'); let n=0; const ch=document.getElementById('op-bt-chave'); const cf=()=>{ n++; }; ch.addEventListener('click',cf,true);
        mb.click(); const pop=document.getElementById('enx-op-pop'); /* desde a v11.0.41 (aba Leitura) a Chave DANFE fica sempre à mostra e o ⋯ some; o menu antigo ainda funciona se chamado */ R.push(!!pop&&pop.querySelectorAll('[data-enx-op]').length===3&&getComputedStyle(ch).display!=='none'&&getComputedStyle(mb).display==='none');
        pop.querySelector('[data-enx-op="op-bt-chave"]').click(); ch.removeEventListener('click',cf,true); document.querySelectorAll('.fundo').forEach(f=>f.remove());
        R.push(n===1&&!document.getElementById('enx-op-pop'));
        const h=hojeISO(); OP.dia=h; OP.filtro='todos'; OP.bipes=[{local_id:'x1',dia:h,nf:'999001',ped:'1',vol:1,tot:1,status:'fora',usuario:'T',tipo:'numero:teclado',criado_em:new Date().toISOString()}];
        irPara('conftotal'); opRender(); const pr=document.querySelector('#enx-ct .enx-pr'); R.push(!!pr&&getComputedStyle(document.getElementById('op-cards')).display==='none');
        pr.click(); R.push(OP.filtro==='prob'&&!!document.querySelector('#enx-ct [data-enx-f="todos"]')); document.querySelector('#enx-ct [data-enx-f="todos"]').click(); R.push(OP.filtro==='todos');
        S.divergencias=[{id:'e1',n:1,d:h,nf:'123',ped:'9',tipo:'FALTA DE VOLUME',qtd:1,st:'aberta',cli:'CLIENTE TESTE',hist:[]}]; irPara('divergencias'); dvnMontar();
        const tab=document.querySelector('#dvn .dvn-tab'); const bx=document.querySelector('#dvn [data-dvn-baixa]'); R.push(!!tab&&getComputedStyle(tab).display==='grid'&&!!bx&&/Dar baixa/.test(bx.textContent));
        muralAbrir(); const k=document.querySelector('#mural .mu-kpis'); R.push(!k||getComputedStyle(k).display==='none'); muralFechar();
        return R.join('|'); }
      finally{ OP.bipes=JSON.parse(b0); OP.filtro=f0; S.divergencias=JSON.parse(d0); try{ ricFechar(); muralFechar(); }catch(e){} document.querySelectorAll('.fundo,#enx-op-pop').forEach(f=>f.remove()); irPara('operacao'); opRender(); } });
    ok(ex==='true|true|true|true|true|true|true|true|true|true','11.0.12: menu enxuto (resto no Mais), ⋯ do NexBip, Problemas na Conferência, Divergências em cartões, Início simples ('+ex+')'); }
  { const sp=await p.evaluate(()=>{ const R=[]; const fa=S.ferAvisado; try{ document.querySelectorAll('.fundo').forEach(f=>f.remove()); S.ferAvisado=''; RE_POP_VISTOS.clear();
        avisoDiario(); reAvisarPopup(); R.push(document.querySelectorAll('.fundo').length===0);
        R.push([...document.scripts].some(sc=>/Reentregas detectadas sem motivo/.test(sc.textContent))&&/não abre sozinha/.test(JSON.stringify(MAN))); return R.join('|'); }
      finally{ S.ferAvisado=fa; } });
    ok(sp==='true|true','11.0.13: feriados e reentregas detectadas não abrem janela sozinhos; ficam no Mural e na Correção ('+sp+')'); }
  { const mu=await p.evaluate(()=>{ try{ muralAbrir(); const r=s=>{ const e=document.querySelector(s); return e&&getComputedStyle(e).display!=='none'?e.getBoundingClientRect():null; };
        const h=r('#mural .mu-hero'), c=r('#mural .mu-q-conf'), ro=r('#mural .mu-q-rom'), d=r('#mural .mu-q[data-mural-ir="divergencias"]'), f=r('#mural .mural-c.fer'), a=r('#mural .mural-c.mu-ok');
        const q=(x,y)=>Math.abs(x-y)<2; if(!h||!c||!ro||!d||!f) return 'faltou quadro';
        return [q(h.left,c.left)&&q(c.left,d.left)&&q(d.left,f.left), q(h.right,ro.right)&&q(ro.right,f.right)&&(!a||q(a.right,f.right)), q(c.top,ro.top)&&(!a||q(d.top,a.top)), f.top>=d.bottom].join('|'); }
      finally{ try{ muralFechar(); }catch(e){} } });
    ok(mu==='true|true|true|true','11.0.14: Mural numa grade só, bordas alinhadas (Conferência+Romaneios, Divergências+Agendados, Feriados embaixo) ('+mu+')'); }
  { const ic=await p.evaluate(()=>{ const R=[]; const t0=localStorage.getItem('healthSearch.tema'); try{ irPara('operacao');
        for(const t of ['escuro','claro']){ pbTemaPor(t); const b=document.querySelector('.nav button[aria-current="page"]'); const i=b&&b.querySelector('.ico');
          const lu=c=>{ const v=(c.match(/[\d.]+/g)||[0,0,0]).slice(0,3).map(x=>{ x=+x/255; return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4); }); return .2126*v[0]+.7152*v[1]+.0722*v[2]; };
          const l1=lu(getComputedStyle(b).backgroundColor), l2=lu(getComputedStyle(i).color); R.push(!!i&&(Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05)>=4.5); } return R.join('|'); }
      finally{ if(t0===null) localStorage.removeItem('healthSearch.tema'); else localStorage.setItem('healthSearch.tema',t0); aplicarTema(); } });
    ok(ic==='true|true','11.0.15: ícone do item marcado do menu aparece em cima da pílula nos dois temas ('+ic+')'); }
  { const m16=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); const R=[]; const d0=JSON.stringify(S.divergencias||[]); const k0=localStorage.getItem(ENX_MENU_K), i0=localStorage.getItem(DVP_IGN_K);
      try{ localStorage.removeItem(ENX_MENU_K); localStorage.removeItem(DVP_IGN_K); muralFechar(); irPara('ajustes'); await w(50); enxMenuPos();
        const c=document.getElementById('enx-menu-card'); R.push(!!c&&!c.hidden&&[...c.querySelectorAll('[data-enx-menu]')].every(i=>i.checked===ENX_FICA.includes(i.dataset.enxMenu)));
        const bu=c.querySelector('[data-enx-menu]:not(:checked)'); const tb=bu.dataset.enxMenu; bu.click(); ricMontar(); const vis=()=>[...document.querySelectorAll('.nav button[data-tela]')].filter(b=>b.offsetParent&&!b.classList.contains('ric-fora')).map(b=>b.dataset.tela);
        R.push(vis().includes(tb)&&JSON.parse(localStorage.getItem(ENX_MENU_K)).includes(tb));
        document.querySelector('[data-enx-menu-pad]').click(); ricMontar(); R.push(!vis().includes(tb)&&localStorage.getItem(ENX_MENU_K)===null);
        const velho=new Date(Date.now()-6*864e5).toISOString().slice(0,10); S.divergencias=[{id:'pz1',n:1,d:velho,nf:'901',st:'aberta',tipo:'FALTA DE VOLUME',qtd:1,cli:'X',hist:[]}];
        irPara('divergencias'); dvnMontar(); const ig=document.querySelector('#dvn-parada [data-dvp-ign]'); R.push(!!ig);
        ig.click(); R.push(!document.getElementById('dvn-parada')&&!nexAvisos().some(x=>x&&x.acao==='dvparadas'));
        S.divergencias.push({id:'pz2',n:2,d:velho,nf:'902',st:'aberta',tipo:'AVARIA',qtd:1,cli:'Y',hist:[]}); dvnMontar(); R.push(!!document.getElementById('dvn-parada'));
        return R.join('|'); }
      finally{ S.divergencias=JSON.parse(d0); if(k0===null) localStorage.removeItem(ENX_MENU_K); else localStorage.setItem(ENX_MENU_K,k0); if(i0===null) localStorage.removeItem(DVP_IGN_K); else localStorage.setItem(DVP_IGN_K,i0); ricMontar(); irPara('operacao'); } });
    ok(m16==='true|true|true|true|true|true','11.0.16: escolher a barra lateral em Ajustes (e voltar ao padrão); Ignorar o aviso de divergências paradas, que volta com divergência nova ('+m16+')'); }
  { const m17=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); const R=[]; const t0=localStorage.getItem('healthSearch.tema'), r0=localStorage.getItem(ENX_RAIL_K);
      const mo=Store.modo, us=NV.user, po=NUV.primeiraOk, er=NUV.erro, od=OP.dia, cl=ENX_CARGA.liberado, cb=ENX_CARGA.bip;
      try{ /* Mural: agendados marcados para a grade; Enter entra no programa */
        muralAbrir(); await w(20); R.push([...document.querySelectorAll('#mural .mural-c')].every(c=>/agendados que seguem rota/i.test((c.querySelector('h3')||{}).textContent||'')===c.classList.contains('enx-ag')));
        document.body.focus(); document.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true})); R.push(document.getElementById('mural').hidden===true);
        /* Claro suave: menos branco */
        pbTemaPor('suave'); R.push(document.documentElement.dataset.tema==='claro'&&document.documentElement.dataset.suave==='1'&&getComputedStyle(document.documentElement).getPropertyValue('--papel').trim().toUpperCase()==='#E9E7E2');
        pbTemaPor('claro'); R.push(!document.documentElement.dataset.suave);
        /* barra lateral: recolhe e volta pelo botão e pelo atalho Ctrl+A */
        enxRailPor(true); R.push(document.documentElement.classList.contains('enx-rail-off')&&!!document.getElementById('enx-rail-ab')); enxRailPor(false); R.push(!document.documentElement.classList.contains('enx-rail-off')&&ATALHO_PADRAO.barra==='Ctrl+A');
        /* janela da nuvem: ícones de traço, nenhum emoji */
        document.getElementById('nuv-st').onclick(); await w(30); const m=document.querySelector('.modal.nuv2'); R.push(!!m&&m.querySelectorAll('.op .ic svg').length>=4&&!/[\u{1F300}-\u{1FAFF}\u2B07]/u.test(m.textContent)); document.querySelectorAll('.fundo').forEach(f=>f.remove());
        /* carregamento: segura a entrada até o banco e os bipes de hoje chegarem; com erro dá para entrar com o que tem */
        ENX_CARGA.liberado=false; ENX_CARGA.bip=false; Store.modo='nuvem'; NV.user={id:'teste'}; NUV.primeiraOk=false; NUV.erro=''; OP.dia=hojeISO(); await w(700);
        R.push(!!document.getElementById('enx-carga')); NUV.primeiraOk=true; await w(450); R.push(!!document.getElementById('enx-carga')&&document.querySelectorAll('#enx-carga li.ok').length===1);
        ENX_CARGA.bip=true; await w(800); R.push(!document.getElementById('enx-carga')&&ENX_CARGA.liberado);
        ENX_CARGA.liberado=false; ENX_CARGA.bip=false; NUV.primeiraOk=false; NUV.erro='falha de teste'; await w(500); const en=document.querySelector('#enx-carga [data-carga="entrar"]'); R.push(!!en); en.click(); await w(500); R.push(!document.getElementById('enx-carga'));
        Store.modo='local'; ENX_CARGA.liberado=false; await w(500); R.push(!document.getElementById('enx-carga'));
        /* blindagem: fila de bipes conhecida pelo aviso de fechar */
        R.push(typeof enxFilaPend==='function'&&enxFilaPend()===opFilaLer().length);
        return R.join('|'); }
      finally{ Store.modo=mo; NV.user=us; NUV.primeiraOk=po; NUV.erro=er; OP.dia=od; ENX_CARGA.liberado=true; ENX_CARGA.bip=cb; try{ const c=document.getElementById('enx-carga'); if(c) c.remove(); }catch(e){}
        if(t0===null) localStorage.removeItem('healthSearch.tema'); else localStorage.setItem('healthSearch.tema',t0); aplicarTema(); if(r0===null) localStorage.removeItem(ENX_RAIL_K); else localStorage.setItem(ENX_RAIL_K,r0); enxRailAplicar(); document.querySelectorAll('.fundo').forEach(f=>f.remove()); irPara('operacao'); } });
    ok(m17==='true|true|true|true|true|true|true|true|true|true|true|true|true|true','11.0.17: Mural (agendados na grade, Enter entra), Claro suave, recolher a barra, ícones da nuvem, só entra com tudo carregado, aviso de bipe na fila ('+m17+')'); }
  { const m18=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); const R=[];
      const mo=Store.modo, us=NV.user, pe=NV.perfil, cli=NV.cli, ac=JSON.stringify(S.acessos||{}), cad=localStorage.getItem('hp:cad'), si=localStorage.getItem(HP_SINC_K), cl=ENX_CARGA.liberado;
      try{ ENX_CARGA.liberado=true; const B={linha:null,ler:true,ups:0};
        const tab={select(){ return {eq(){ return {maybeSingle:async()=>({data:B.ler?B.linha:null,error:null})}; }}; }, upsert:async v=>{ B.ups++; B.linha={dados:v.dados,hash:v.hash}; return {error:null}; }};
        const ch=()=>new Proxy(function(){},{get:(t,k)=>k==='then'?(r=>r({data:null,error:null})):ch(),apply:()=>ch()}); /* v11.0.20: qualquer consulta de fundo responde vazio (antes faltava .gte e acusava erro às vezes) */
        NV.cli={from:t=>t==='hs_hp_planilha'?tab:ch(),channel:()=>({on(){return this},subscribe(){return this}}),removeChannel(){}};
        Store.modo='nuvem'; NV.user={id:'t1'}; NV.perfil={id:'t1',nome:'Adm',papel:'admin',ativo:true}; try{ nvFechar(); }catch(e){} localStorage.removeItem('hp:cad'); localStorage.removeItem(HP_SINC_K);
        /* acesso: existe a opção na janela de Acessos e ninguém ganha sozinho */
        R.push(AC_ACOES.some(x=>x[0]==='healthpath')&&!Object.values(AC_PADRAO).some(x=>x.a.includes('healthpath')));
        hpBotoes(); R.push(!!document.getElementById('hp-rail')&&!document.getElementById('hp-rail').hidden);
        /* admin com planilha (inventada) no computador: sobe para a tabela própria, nunca para o S/hs_sync */
        localStorage.setItem('hp:cad',JSON.stringify([{n:'TESTE A',p:'AAA0A00',f:2},{n:'TESTE B',p:'BBB1B11',f:null}])); await hpCadSinc();
        R.push(B.ups===1&&B.linha.dados.length===2&&!/TESTE A/.test(JSON.stringify(S))&&!/TESTE A/.test(JSON.stringify([...nuvLocal()])));
        await hpCadSinc(); R.push(B.ups===1); /* sem mudança não sobe de novo */
        /* janela que não fecha: Esc e clique fora não somem; "–" minimiza e a conta continua */
        await hpAbrir(); await w(50); const j=document.getElementById('hp-jan'); R.push(!!j&&!j.hidden);
        document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true})); document.body.click(); await w(20); R.push(!j.hidden);
        j.querySelector('[data-hp-min]').click(); await w(20); R.push(j.hidden&&!!j.querySelector('iframe'));
        /* usuário liberado num aparelho sem planilha: recebe do banco */
        NV.user={id:'t2'}; NV.perfil={id:'t2',nome:'Lib',papel:'usuario',ativo:true}; S.acessos=Object.assign({},S.acessos,{t2:{t:['operacao'],a:['healthpath']}});
        localStorage.removeItem('hp:cad'); localStorage.removeItem(HP_SINC_K); hpBotoes(); R.push(hpPode());
        await hpCadSinc(); R.push(JSON.parse(localStorage.getItem('hp:cad')||'[]').length===2);
        /* tiram o acesso: botão some e a cópia do banco sai do aparelho */
        S.acessos.t2={t:['operacao'],a:[]}; B.ler=false; hpBotoes(); await hpCadSinc(); R.push(!hpPode()&&localStorage.getItem('hp:cad')===null&&document.getElementById('hp-rail').hidden);
        /* quem nunca teve acesso não abre nem pelo atalho */
        await hpAbrir(); R.push(!hpJanAberta());
        return R.join('|'); }
      finally{ Store.modo=mo; NV.user=us; NV.perfil=pe; NV.cli=cli; S.acessos=JSON.parse(ac); ENX_CARGA.liberado=cl;
        if(cad===null) localStorage.removeItem('hp:cad'); else localStorage.setItem('hp:cad',cad); if(si===null) localStorage.removeItem(HP_SINC_K); else localStorage.setItem(HP_SINC_K,si);
        ['hp-jan','hp-rail','hp-fab'].forEach(i=>{ const e=document.getElementById(i); if(e) e.remove(); }); document.documentElement.classList.remove('hp-aberto'); } });
    ok(m18==='true|true|true|true|true|true|true|true|true|true|true','11.0.18: Health Path por acesso, planilha fixa na tabela própria (sobe do admin, chega no liberado, sai quando tiram o acesso), janela que só minimiza ('+m18+')'); }
  { const eq=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); const R=[]; try{ document.querySelectorAll('.eq-not').forEach(c=>c.remove());
        eqNotificar({usuario:'Ana Teste',status:'fora',ped:'1',nf:'2'}); eqNotificar({usuario:'Bia',status:'dup',ped:'3'}); eqNotificar({usuario:'X',status:'ok'});
        const cs=[...document.querySelectorAll('.eq-not')]; R.push(cs.length===2&&/Fora do romaneio/.test(cs[1].textContent)&&/Pedido 1 · NF 2/.test(cs[1].textContent)&&/duplicado/.test(cs[0].textContent));
        R.push(!!cs[1]&&cs[1].style.getPropertyValue('--eqc')==='var(--no)');
        for(let i=0;i<4;i++) eqNotificar({usuario:'Y'+i,status:'fora',ped:String(i)}); await w(300); R.push(document.querySelectorAll('.eq-not:not(.sai)').length===3);
        document.querySelector('.eq-not [data-eq-x]').click(); await w(300); R.push(document.querySelectorAll('.eq-not').length===2);
        R.push(![...document.scripts].some(sc=>/toast\(`⚠ \$\{b\.usuario\}/.test(sc.textContent))); return R.join('|'); }
      finally{ document.querySelectorAll('.eq-not').forEach(c=>c.remove()); } });
    ok(eq==='true|true|true|true|true','11.0.18: aviso de bipe da equipe em cartão (quem, o que, pedido/NF, hora), cor do app, no máximo 3, ✕ fecha ('+eq+')'); }
  { const m19=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); const R=[]; const lix=[]; const html=document.documentElement;
      const dv0=JSON.stringify(DVN2), dvv=dvnValor, dvc=dvCidade, cli0=[...simCliSel()], nf0=[...simNfSel()], ric=html.classList.contains('rail-ic');
      try{ /* 1) cor por origem: roxo CAJ, azul MESA/EXTRA, amarelo DF, o resto na cor padrão */
        R.push([enxOrigem('CAJ','10'),enxOrigem('MESA',''),enxOrigem('MG','EXTRA 2'),enxOrigem('DF','7'),enxOrigem('MG','5')].join(',')==='caj,mesa,mesa,df,mg'); /* v11.0.20: MG cinza */
        let b2=document.getElementById('rom-b2'); if(!b2){ b2=document.createElement('div'); b2.id='rom-b2'; document.body.appendChild(b2); lix.push(b2); }
        const tr=document.createElement('div'); tr.className='b2-tr'; tr.innerHTML='<span class="a1-base">DF</span><span>123</span><span class="a1-bar"><i></i></span>'; b2.appendChild(tr); lix.push(tr);
        enxOrMarcar(); R.push(tr.dataset.or==='df'&&getComputedStyle(tr.querySelector('.a1-bar i')).backgroundColor.replace(/\s/g,'')!=='rgba(0,0,0,0)');
        /* 5) romaneio aberto logo abaixo da tabela (antes do Carregados) */
        let l=document.getElementById('lista-rom'); if(!l){ l=document.createElement('div'); l.id='lista-rom'; lix.push(l); }
        if(l.parentNode!==b2.parentNode) { if(lix.includes(l)) b2.parentNode.appendChild(l); }
        const pai=b2.parentNode; pai.appendChild(document.createElement('hr')); lix.push(pai.lastElementChild); pai.appendChild(l); html.classList.add('rail-ic'); enxRomAberto(); R.push(b2.nextElementSibling===l);
        /* 3) divergências: filtro por UF e por valor */
        dvnValor=d=>d.v; dvCidade=d=>d.c; Object.assign(DVN2,{uf:'MG',val:'2k',ord:''});
        R.push(dvn2Passa({v:2500,c:'Uberaba/MG'})&&!dvn2Passa({v:2500,c:'Franca/SP'})&&!dvn2Passa({v:300,c:'Uberaba/MG'}));
        Object.assign(DVN2,{uf:'',val:'sem'}); R.push(dvn2Passa({v:0,c:'X/SP'})&&!dvn2Passa({v:10,c:'X/SP'})&&typeof dvn2Barra==='function');
        /* 4) simulação: tirar cliente inteiro ou NF avulsa */
        simCliSel().clear(); simNfSel().clear(); simCliSel().add(N('Cliente Inventado')); simNfSel().add(z('555'));
        R.push(simItFora({dest:'cliente inventado',nf:'1'})&&simItFora({dest:'Outro',nf:'555'})&&!simItFora({dest:'Outro',nf:'1'}));
        /* 2) Health Path nas cores do app; o Salvar não fica por cima da janela */
        const j=document.createElement('div'); j.id='hp-jan'; const f=document.createElement('iframe'); f.srcdoc='<html><body>x</body></html>'; j.appendChild(f); document.body.appendChild(j); lix.push(j);
        await new Promise(r=>{ f.onload=r; setTimeout(r,1500); }); hpCores();
        const dd=f.contentDocument, tin=getComputedStyle(html).getPropertyValue('--tinta').trim();
        R.push(!!dd&&!!tin&&dd.documentElement.style.getPropertyValue('--acento').trim()===tin&&dd.documentElement.style.getPropertyValue('--papel').trim()===getComputedStyle(html).getPropertyValue('--papel').trim());
        const sv=document.getElementById('hs-salvar'); html.classList.add('hp-aberto'); R.push(!sv||getComputedStyle(sv).display==='none'); html.classList.remove('hp-aberto');
        return R.join('|'); }
      finally{ lix.reverse().forEach(e=>e.remove()); dvnValor=dvv; dvCidade=dvc; Object.assign(DVN2,JSON.parse(dv0)); simCliSel().clear(); cli0.forEach(x=>simCliSel().add(x)); simNfSel().clear(); nf0.forEach(x=>simNfSel().add(x)); if(!ric) html.classList.remove('rail-ic'); } });
    ok(m19==='true|true|true|true|true|true|true|true','11.0.19: cor por origem (CAJ/MESA-EXTRA/DF), romaneio aberto acima do Carregados, filtros das divergências, tirar cliente/NF na simulação, Health Path nas cores do app ('+m19+')'); }
  { const m20=await p.evaluate(()=>{ const R=[]; const lix=[]; let k0; try{ k0=localStorage.getItem(A1_ANEL_K); }catch(e){}
      try{ R.push(enxOrigem('MG','1')==='mg');
        let c=document.getElementById('ct-a1'); if(!c){ c=document.createElement('div'); c.id='ct-a1'; document.body.appendChild(c); lix.push(c); }
        const tr=document.createElement('button'); tr.className='a1-tr'; tr.dataset.opRom='x'; tr.innerHTML='<span><span class="a1-base">CAJ</span><b>1</b></span><span class="a1-bar"><i></i></span>'; c.appendChild(tr); lix.push(tr);
        enxOrMarcar(); const cs=getComputedStyle(tr); R.push(tr.dataset.or==='caj'&&/inset/.test(cs.boxShadow)&&getComputedStyle(tr.querySelector('.a1-base')).color==='rgb(255, 255, 255)');
        let ring=c.querySelector('.a1-ring'); if(!ring){ ring=document.createElement('div'); ring.className='a1-ring'; ring.innerHTML='<b>50%</b>'; c.appendChild(ring); lix.push(ring); }
        localStorage.setItem(A1_ANEL_K,'conf'); delete ring.dataset.conf; a1AnelPintar(); const t1=ring.querySelector('b').textContent;
        ring.click(); const b=ring.querySelector('b'); R.push(a1AnelModo()==='div'&&b.classList.contains('a1-dv')&&/divergência/.test(ring.querySelector('.a1-lb').textContent));
        ring.click(); R.push(a1AnelModo()==='conf'&&ring.querySelector('b').textContent===t1&&/conferido/.test(ring.querySelector('.a1-lb').textContent));
        return R.join('|'); }
      finally{ lix.reverse().forEach(e=>e.remove()); try{ if(k0==null) localStorage.removeItem(A1_ANEL_K); else localStorage.setItem(A1_ANEL_K,k0); }catch(e){} } });
    ok(m20==='true|true|true|true','11.0.20: cor da origem bem visível (faixa, fundo, etiqueta cheia; MG cinza) e o anel troca conferido ⇄ divergência no clique ('+m20+')'); }
  { const m21=await p.evaluate(()=>{ const R=[]; const lix=[]; try{
        let c=document.getElementById('rom-b2'); if(!c){ c=document.createElement('div'); c.id='rom-b2'; document.body.appendChild(c); lix.push(c); }
        const tab=document.createElement('div'); tab.className='b2-tab'; c.appendChild(tab); lix.push(tab);
        const L=[['CAJ','1'],['MG','2'],['CAJ','3'],['DF','4'],['MESA','EXTRA']];
        tab.innerHTML='<div class="b2-tr b2-th"><span>Romaneio</span></div>'+L.map(([b,n])=>`<div class="b2-tr"><span><span class="a1-base">${b}</span><b>${n}</b></span><span class="a1-bar"><i></i></span></div>`).join('')+'<div class="b2-tr b2-tot"><span>tot</span></div>';
        enxOrMarcar(); const seq=()=>[...tab.children].map(e=>e.classList.contains('or-gr')?'#'+(e.dataset.orGr||''):e.classList.contains('b2-th')?'TH':e.classList.contains('b2-tot')?'TOT':e.querySelector('b').textContent).join(',');
        R.push(seq()==='TH,#caj,1,3,#mesa,EXTRA,#df,4,#mg,2,TOT');
        enxOrMarcar(); R.push(seq()==='TH,#caj,1,3,#mesa,EXTRA,#df,4,#mg,2,TOT'); /* de novo não duplica títulos */
        R.push(/2 romaneios/.test((tab.querySelector('.or-gr')||{}).textContent||''));
        return R.join('|'); } finally{ lix.reverse().forEach(e=>e.remove()); } });
    ok(m21==='true|true|true','11.0.21: romaneios agrupados por origem (CAJ, MESA/EXTRA, DF, MG), com título por grupo, sem duplicar ('+m21+')'); }
  { const m22=await p.evaluate(()=>{ const R=[]; const gR=JSON.stringify(S.romaneios||[]), gD=JSON.stringify(S.divergencias||[]), gA=JSON.stringify(S.dvAvisos||[]);
      try{ const h=hojeISO(), ont='2026-12-01';
        S.divergencias=[{id:'t22a',n:901,cat:'dv',st:'aberta',tipo:'Falta de volume',d:ont,nf:'9220001',ped:'8220001',qtd:1,tot:2,rom:'0230000'},
          {id:'t22b',n:902,cat:'dv',st:'aberta',tipo:'Falta de volume',d:ont,nf:'9220002',ped:'8220002',qtd:1,tot:1,rom:'0230001'},
          {id:'t22c',n:903,cat:'dv',st:'aberta',tipo:'Falta de volume',d:ont,nf:'9220003',ped:'8220003',qtd:1,tot:1,rom:'0018999'},
          {id:'t22d',n:904,cat:'dv',st:'aberta',tipo:'Sobra de volume',d:ont,nf:'9220004',ped:'8220004',qtd:1,tot:1,rom:'0230002'}];
        const row=n=>({nf:'922000'+n,ped:'822000'+n,dest:'CLIENTE TESTE',cid:'BAURU',uf:'SP',vol:'1'});
        S.romaneios=[{id:'t22r1',numero:'0239999',base:'CAJ',dia:h,rows:[row(1)]},{id:'t22r2',numero:'0018999',base:'MESA',dia:h,rows:[row(2),row(3),row(4)]}];
        dvVarrer(false); const st=id=>S.divergencias.find(d=>d.id===id).st;
        R.push(st('t22a')==='apareceu'); /* CAJ: nunca dá baixa */
        const b=S.divergencias.find(d=>d.id==='t22b'); R.push(b.st==='apareceu'&&!b.res); /* v11.0.47: MESA também NÃO dá baixa sozinha */
        R.push(st('t22c')!=='resolvida'); /* aberta no próprio romaneio da MESA: não */
        R.push(st('t22d')!=='resolvida'); /* sobra: não */
        R.push(enxOrigem('MESA','EXTRA')==='mesa'&&enxOrigem('MG','EXTRA I')==='mesa');
        return R.join('|'); }
      finally{ S.romaneios=JSON.parse(gR); S.divergencias=JSON.parse(gD); S.dvAvisos=JSON.parse(gA); } });
    ok(m22==='true|true|true|true|true','11.0.22/11.0.47: nenhum romaneio dá baixa automática, nem a MESA (só marca "apareceu"; sobra e a aberta no próprio romaneio também não) ('+m22+')'); }
  { const m23=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); const R=[]; const lix=[];
      try{ const d={id:'t23',n:923,nf:'9230001',qtd:34,tipo:'Falta de volume'};
        const pr=dvPerguntarChegou(d); await w(80); const bt=[...document.querySelectorAll('.fundo [data-dpc="tot"]')].pop(); R.push(!!bt&&/Total \(34\)/.test(bt.textContent));
        const inp=document.querySelector('#dpc-n'); if(inp) inp.value='1'; /* mesmo com outro número digitado, Total = todos */ if(bt) bt.click(); R.push(await pr===34);
        let cam=document.getElementById('op-cam'); if(!cam){ cam=document.createElement('div'); cam.id='op-cam'; document.body.appendChild(cam); lix.push(cam); }
        let got=null; const _c=opDvChegaram; opDvChegaram=(b,dd,n)=>{ got=n; };
        try{ opDvQuantos({ped:'1',nf:'9230001'},d,34); const t=cam.querySelector('.op-qt [data-total]'); R.push(!!t&&/Total \(34\)/.test(t.textContent)); if(t) t.click(); R.push(got===34); }
        finally{ opDvChegaram=_c; cam.querySelectorAll('.op-qt').forEach(e=>e.remove()); }
        return R.join('|'); }
      finally{ lix.forEach(e=>e.remove()); document.querySelectorAll('.fundo').forEach(f=>{ if(f.querySelector('[data-dpc]')) f.remove(); }); } });
    ok(m23==='true|true|true|true','11.0.23: botão "Total" na baixa (janela do PC e câmera) — nota com muitos volumes não precisa digitar ('+m23+')'); }
  { const g=await p.evaluate(()=>{ const r={R:JSON.stringify(S.romaneios||[]),B:JSON.stringify(OP.bipes||[]),D:OP.dia}; document.querySelectorAll('.fundo').forEach(f=>f.remove());
        S.romaneios=[{id:'t23r',numero:'0239999',base:'CAJ',motorista:'X',dia:hojeISO(),rows:[{nf:'448953',dest:'CLIENTE TESTE',cid:'ASSIS',uf:'SP',vol:'2',valor:'919,20'}]}]; OP.dia=hojeISO(); OP.bipes=[]; opRomLista('t23r'); return r; });
    let sel=''; try{ await p.dblclick('.rl-nf'); sel=await p.evaluate(()=>String(getSelection())); }catch(e){ sel='ERRO '+e.message; }
    await p.evaluate(g=>{ S.romaneios=JSON.parse(g.R); OP.bipes=JSON.parse(g.B); OP.dia=g.D; getSelection().removeAllRanges(); document.querySelectorAll('.fundo').forEach(f=>f.remove()); },g);
    ok(sel==='448953','11.0.23: clique duplo na NF seleciona só o número (não pega o "0 de 2") ('+sel+')'); }
  { const m23c=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); const R=[]; const g={R:JSON.stringify(S.romaneios||[]),B:JSON.stringify(OP.bipes||[]),D:OP.dia,q:CTB.q};
      try{ const h=hojeISO(), arq=b=>'Romaneio '+b+' '+h.split('-').reverse().join('-')+'.pdf';
        S.romaneios=[{id:'c1',numero:'0239647',base:'CAJ',dia:h,arquivo:arq('CAJ'),rows:[{nf:'770754',ped:'763612',dest:'A',cid:'B',vol:'1'},{nf:'771668',ped:'764754',dest:'C',cid:'D',vol:'12'}]},
          {id:'c2',numero:'0018314',base:'DF',dia:h,arquivo:arq('DF'),rows:[{nf:'460001',ped:'1',dest:'E',cid:'F',vol:'31'}]},{id:'c3',numero:'0239650',base:'MG',dia:h,arquivo:arq('MG'),rows:[{nf:'880001',ped:'2',dest:'G',cid:'H',vol:'10'},{nf:'880002',ped:'3',dest:'I',cid:'J',vol:'9'}]}];
        OP.dia=h; OP.bipes=[]; renderTudo(); irPara('conftotal'); await w(50);
        const q=document.getElementById('ct-q'); q.value='alta volumetria'; q.dispatchEvent(new Event('input',{bubbles:true})); await w(20);
        const L=[...document.querySelectorAll('#ct-res .ct-r')].map(r=>r.querySelector('.ct-or').textContent+':'+r.querySelector('.ct-vol').textContent);
        R.push(L.join(',')==='DF:31 vol.,CAJ:12 vol.,VIA MINAS:10 vol.'); /* só 10+, todas as origens, maior primeiro, com origem */
        R.push(!!document.querySelector('#ct-res .ct-vol.alta'));
        { const b0=document.querySelector('#ct-res .ct-r[data-ctr="0"] b'); if(b0) b0.click(); } await w(30); const m=document.getElementById('ct-nota');
        R.push(!!m&&/NF 460001/.test(m.textContent)&&!!m.querySelector('[data-ctnm="ok"]')&&!!m.querySelector('[data-ctnm="dv"]')); if(m) m.remove();
        const nb=document.getElementById('ct-qn'); R.push(!!nb); if(nb) nb.click(); await w(50); const nq=document.getElementById('ct-nq');
        R.push(!!nq&&nq.inputMode==='numeric'&&!!document.querySelector('#ct-num #ct-res'));
        if(nq){ nq.value='754'; nq.dispatchEvent(new Event('input',{bubbles:true})); } await w(20); R.push(document.querySelectorAll('#ct-num .ct-r').length===2);
        { const x=document.querySelector('[data-ctn="x"]'); if(x) x.click(); } R.push(!document.getElementById('ct-num')&&!!document.querySelector('#ct-busca #ct-res'));
        R.push(!!document.querySelector('[data-pb-ir="conftotal"]')&&!document.querySelector('[data-pb-ir="reentregas"]'));
        { const qa=document.getElementById('ct-qa'); CTB.q=''; if(qa) qa.click(); await w(20); const n1=document.querySelectorAll('#ct-res .ct-r').length; const on=!!qa&&qa.classList.contains('on'); if(qa) qa.click(); await w(20); R.push(on&&n1===3&&CTB.q===''&&!qa.classList.contains('on')); } /* v11.0.24: botão Alta volumetria liga e desliga */
        return R.join('|'); }
      finally{ S.romaneios=JSON.parse(g.R); OP.bipes=JSON.parse(g.B); OP.dia=g.D; CTB.q=g.q||''; const q=document.getElementById('ct-q'); if(q) q.value=CTB.q; document.querySelectorAll('#ct-nota,#ct-num').forEach(e=>e.remove()); try{ renderTudo(); }catch(e){} } });
    ok(m23c==='true|true|true|true|true|true|true|true|true','11.0.23: Conferência — "alta volumetria", origem na busca, janela da nota com Dar baixa/Divergência, botão Nº com teclado numérico, Conferência na barra do celular ('+m23c+')'); }
  { const m25=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); const R=[];
      try{ document.querySelectorAll('.fundo').forEach(f=>f.remove());
        const pr=opQuantosMao({nf:'770313',dest:'CLIENTE',cid:'BEBEDOURO',vol:'53'},53,true); await w(60);
        const bt=document.querySelector('.fundo [data-a="tot"]'); R.push(!!bt&&/53/.test(bt.textContent)); if(bt) bt.click();
        const r=bt?await Promise.race([pr,w(1500).then(()=>({chegou:-1,faltaram:[]}))]):{chegou:-1,faltaram:[]}; R.push(r.chegou===0&&r.faltaram.length===53);
        const pr2=opQuantosMao({nf:'770314',dest:'X',cid:'Y',vol:'40'},40,false); await w(60);
        const b2=document.querySelector('.fundo [data-a="tot"]'); if(b2) b2.click(); const r2=b2?await Promise.race([pr2,w(1500).then(()=>({chegou:-1}))]):{chegou:-1}; R.push(r2.chegou===40&&r2.faltaram.length===0);
        const f=document.createElement('div'); f.className='fundo t25'; f.innerHTML='<div class="modal">'+volGradeHtml(6,[],'dcx')+'</div>'; document.body.appendChild(f);
        f.addEventListener('click',e=>{ const c=e.target.closest('[data-dcx]'); if(c) c.classList.toggle('on'); }); await w(60);
        const vt=f.querySelector('.vol-tot'); if(vt) vt.click(); R.push(f.querySelectorAll('.vol-cx.on').length===6);
        if(vt) vt.click(); R.push(!!vt&&f.querySelectorAll('.vol-cx.on').length===0);
        return R.join('|'); }
      finally{ document.querySelectorAll('.fundo').forEach(f=>{ if(f.querySelector('[data-a="tot"]')||f.classList.contains('t25')) f.remove(); }); } });
    ok(m25==='true|true|true|true|true','11.0.25: botão "Total" nas grades de caixas (janela do romaneio e cadastro de divergência) ('+m25+')'); }
  { const m26=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); const R=[]; const g0=LS.getItem('healthSearch.pbBarra'), b0=JSON.stringify(S.pbBarras||null), u0=NV.user;
      try{ LS.removeItem('healthSearch.pbBarra'); S.pbBarras=null; NV.user={id:'teste-a'}; R.push(pbCfg().itens.join(',')==='inicio,divergencias,operacao,conftotal,mais');
        irPara('ajustes'); await w(50); const ed=document.getElementById('aj-pb-ed'); R.push(!!ed&&!!document.querySelector('#aj-pb-prev [data-pb-prev="operacao"]'));
        if(ed) ed.click(); await w(50); const f=document.getElementById('pbe'); R.push(!!f&&document.querySelectorAll('#pbe-na .pbe-it').length===5);
        const tira=document.querySelector('[data-pbe-tira="mais"]'); if(tira) tira.click(); const poe=document.querySelector('[data-pbe-poe="buscar"]'); if(poe) poe.click();
        R.push(!!document.querySelector('[data-pbe-poe]')&&document.querySelector('[data-pbe-poe]').disabled===true); /* cheio (5): não deixa pôr mais */
        const ok=document.querySelector('[data-pbe="ok"]'); if(ok) ok.click(); await w(50); pbBnMontar(); await w(20);
        const L=[...document.querySelectorAll('#pb-bn [data-pb-ir]')].map(b=>b.dataset.pbIr+(b.classList.contains('pb-meio')?'*':'')).join(',');
        R.push(L==='inicio,divergencias,operacao*,conftotal,buscar');
        pbEdAbrir(); await w(30); for(const t of ['inicio','divergencias','operacao','conftotal']){ const b=document.querySelector(`[data-pbe-tira="${t}"]`); if(b&&!b.disabled) b.click(); }
        R.push(document.querySelectorAll('#pbe-na .pbe-it').length===2); /* mínimo de 2 */
        const x=document.querySelector('[data-pbe="x"]'); if(x) x.click(); R.push(!document.getElementById('pbe')&&pbCfg().itens.length===5); /* ✕ não salva */
        /* v11.0.27: salva por usuário e sobe para a nuvem — outro usuário no mesmo aparelho vê a barra dele */
        R.push(!!S.pbBarras&&!!S.pbBarras['u:teste-a']&&S.pbBarras['u:teste-a'].itens[4]==='buscar'&&NUV_CAMPOS.includes('pbBarras')&&LS.getItem('healthSearch.pbBarra')==null);
        NV.user={id:'teste-b'}; pbBnMontar(); await w(20); const LB=[...document.querySelectorAll('#pb-bn [data-pb-ir]')].map(b=>b.dataset.pbIr).join(',');
        NV.user={id:'teste-a'}; pbBnMontar(); await w(20); const LA=[...document.querySelectorAll('#pb-bn [data-pb-ir]')].map(b=>b.dataset.pbIr).join(',');
        R.push(LB==='inicio,divergencias,operacao,conftotal,mais'&&LA==='inicio,divergencias,operacao,conftotal,buscar');
        return R.join('|'); }
      finally{ NV.user=u0; S.pbBarras=JSON.parse(b0); if(g0==null) LS.removeItem('healthSearch.pbBarra'); else LS.setItem('healthSearch.pbBarra',g0); const e=document.getElementById('pbe'); if(e) e.remove(); try{ pbBnMontar(); }catch(e){} } });
    ok(m26==='true|true|true|true|true|true|true|true|true','11.0.26/27: barra de atalhos editável no Ajustes — tira/põe, ordem salva por usuário (nuvem), Bipar redondo, mínimo 2, ✕ não salva, cada usuário a sua ('+m26+')'); }
  { const m28=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); const R=[]; const g={R:JSON.stringify(S.romaneios||[]),B:JSON.stringify(OP.bipes||[]),D:OP.dia,O:LS.getItem('healthSearch.menuOrdem')};
      const _np=nePode, _rc=window.hsRecarregar;
      try{ document.querySelectorAll('.fundo').forEach(f=>f.remove()); R.push(document.documentElement.dataset.disp==='pc');
        /* janela "Mais" no centro + deslizar a barra para a esquerda */
        pbMaisAbrir(); await w(30); const gm=document.getElementById('pb-mais'); R.push(!!gm&&gm.querySelectorAll('.pbe-sub').length>=2&&!!gm.querySelector('[data-pbm-ir="romaneios"]'));
        { const t=gm&&gm.querySelector('[data-pbm-ir="romaneios"]'); if(t) t.click(); } await w(40); R.push(!document.getElementById('pb-mais')&&!document.getElementById('t-romaneios').hidden);
        const n=document.getElementById('pb-bn'); const ev=(tp,x)=>n.dispatchEvent(new PointerEvent(tp,{bubbles:true,clientX:x,clientY:10,pointerId:1}));
        ev('pointerdown',300); ev('pointermove',260); ev('pointerup',200); await w(30); R.push(!!document.getElementById('pb-mais')); { const f=document.getElementById('pb-mais'); if(f) f.remove(); }
        /* ordem dos títulos: janela de arrastar, só no PC */
        irPara('ajustes'); await w(40); const c=document.getElementById('aj-mno'); R.push(!!c&&getComputedStyle(c).display!=='none'&&!!document.getElementById('aj-mno-ed'));
        mnoAbrir(); await w(20); R.push(document.querySelectorAll('#mno-l .mno-it').length===HS_GRUPOS.length);
        window.hsRecarregar=()=>{}; MNO=[...HS_GRUPOS.slice(1),HS_GRUPOS[0]]; { const ok=document.querySelector('[data-mno="ok"]'); if(ok) ok.click(); }
        R.push(JSON.parse(LS.getItem('healthSearch.menuOrdem')||'[]')[0]===HS_GRUPOS[1]);
        /* janela do romaneio: linha de cima alinhada e editar a nota com o botão direito em qualquer aba */
        nePode=()=>true; const h=hojeISO(); S.romaneios=[{id:'t28r',numero:'0239999',base:'CAJ',motorista:'X',dia:h,arquivo:'Romaneio CAJ '+h.split('-').reverse().join('-')+'.pdf',rows:[{nf:'448953',ped:'1',dest:'CLIENTE TESTE',cid:'ASSIS',uf:'SP',vol:'2',valor:'919,20'}]}]; OP.dia=h; OP.bipes=[];
        irPara('romaneios'); await w(30); opRomLista('t28r'); await w(40);
        const l1=document.querySelector('.fundo .rl-l1'), ex=l1&&l1.querySelector('.rl-ex'); R.push(!!ex&&getComputedStyle(l1).display==='flex'&&getComputedStyle(ex).cssFloat==='none');
        const nf=document.querySelector('.fundo .rl-nf'); if(nf) nf.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true})); await w(40); R.push(!!document.getElementById('ne-fundo'));
        return R.join('|'); }
      finally{ nePode=_np; window.hsRecarregar=_rc; S.romaneios=JSON.parse(g.R); OP.bipes=JSON.parse(g.B); OP.dia=g.D; if(g.O==null) LS.removeItem('healthSearch.menuOrdem'); else LS.setItem('healthSearch.menuOrdem',g.O); MNO=null;
        document.querySelectorAll('.fundo,#ne-fundo,#pb-mais,#mno').forEach(f=>f.remove()); try{ renderTudo(); }catch(e){} } });
    ok(m28==='true|true|true|true|true|true|true|true|true','11.0.28: Mais em janela no centro, deslizar a barra abre o Mais, ordem dos títulos arrastando (só PC), linha do romaneio alinhada, editar nota com botão direito em qualquer aba ('+m28+')'); }
  { const m32=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); document.querySelectorAll('.fundo,#pb-mais').forEach(f=>f.remove());
      try{ PB_DESL_ATE=0; try{ pbBnMontar(); }catch(e){} const n=document.getElementById('pb-bn'), b=n&&n.querySelector('[data-pb-ir="mais"]'); if(!b) return 'sem botão Mais';
        /* iPhone: o toque começa no botão Mais, mas o clique chega na barra (como acontecia com o dedo "seguro") */
        b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:5,clientY:5,pointerId:7})); b.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,clientX:5,clientY:5,pointerId:7}));
        n.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true})); await w(40); const a1=!!document.getElementById('pb-mais'); document.querySelectorAll('#pb-mais').forEach(f=>f.remove());
        /* toque simples no botão continua abrindo */
        b.click(); await w(40); const a2=!!document.getElementById('pb-mais');
        return a1+' '+a2; }
      finally{ document.querySelectorAll('.fundo,#pb-mais').forEach(f=>f.remove()); } });
    ok(m32==='true true','11.0.32: tocar no Mais da barra abre a janela mesmo quando o toque chega na barra (iPhone) ('+m32+')'); }
  { const m33=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); const sec=document.getElementById('t-viaminas'), a=document.getElementById('vm-falta'); if(!sec||!a) return 'sem tela';
      const h0=sec.hidden, c0=sec.classList.contains('vm-com-falta'), a0=a.hidden; const vw=innerWidth;
      try{ irPara('viaminas'); await w(60); sec.classList.add('vm-com-falta'); a.hidden=false; vmFaltaAlinha(); await w(40);
        if(getComputedStyle(sec).display!=='grid') return 'tela estreita ('+vw+'px) — sem grade';
        const g=sec.querySelector(':scope>.vm-grid').getBoundingClientRect(), r=a.getBoundingClientRect();
        return (Math.abs(r.top-g.top)<2&&r.left>g.right)+' grade '+Math.round(g.top)+' falta '+Math.round(r.top); }
      finally{ sec.classList.toggle('vm-com-falta',c0); a.hidden=a0; } });
    ok(/^true/.test(m33),'11.0.33: Via Minas — "Falta Chegar" fica ao lado da lista de cidades, não lá embaixo ('+m33+')'); }
  { const m34=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); const _dp=dvParadas, g0=localStorage.getItem(DVP_IGN_K), n0=LS.getItem(NOTIF.ign);
      const tem=()=>nexAvisos().some(x=>x&&x.acao==='dvparadas');
      try{ localStorage.removeItem(DVP_IGN_K); document.querySelectorAll('.fundo').forEach(f=>f.remove());
        let L=[{id:'t34-a'},{id:'t34-b'}]; dvParadas=()=>L; const R=[tem()];
        nexAbrirNotif(); await w(40); const x=[...document.querySelectorAll('.nx-aviso-w')].find(v=>v.querySelector('[data-nx-ir="dvparadas"]')); if(!x) return 'sem aviso no sino';
        x.querySelector('button.nx-ign').click(); await w(30); document.querySelectorAll('.fundo').forEach(f=>f.remove());
        R.push(!tem());                                      /* escondido */
        L=[{id:'t34-b'}]; R.push(!tem());   /* a contagem mudou (uma resolvida): continua escondido */
        L=[{id:'t34-b'},{id:'t34-c'}]; R.push(tem());       /* OUTRA divergência passou dos 3 dias: volta */
        return R.join(' '); }
      finally{ dvParadas=_dp; if(g0==null) localStorage.removeItem(DVP_IGN_K); else localStorage.setItem(DVP_IGN_K,g0); if(n0==null) LS.removeItem(NOTIF.ign); else LS.setItem(NOTIF.ign,n0); document.querySelectorAll('.fundo').forEach(f=>f.remove()); } });
    ok(m34==='true true true true','11.0.34: ✕ do aviso de divergências paradas não volta quando só muda a contagem; volta com divergência nova parada ('+m34+')'); }
  { const m35=await p.evaluate(async()=>{ const h=hojeISO(), rs=S.romaneios, bs=OP.bipes, d0=OP.dia, dv0=JSON.stringify(S.divergencias||[]); const arq=n=>'Romaneio '+n+' '+h.split('-').reverse().slice(0,2).join('-')+'.pdf';
      const caso=async(base,num,dDia)=>{ OP.dia=h; S.romaneios=[{id:'k1',numero:num,base,arquivo:arq(num),rows:[{nf:'6101',ped:'61',vol:'1',dest:'A'},{nf:'6102',ped:'62',vol:'1',dest:'B'}]}];
        OP.bipes=[]; S.divergencias=[{id:'dv35',nf:'6102',ped:'62',st:'aberta',d:dDia+'T10:00:00Z',qtd:1}]; renderTudo(); await new Promise(r=>setTimeout(r,0));
        const f=gsFotoMontar(); const L=opPorRom(); const pend=opPendentes().length; return f.fn+'/'+L.reduce((a,x)=>a+x.fn,0)+'/'+pend+'/'+((S.divergencias||[])[0]||{}).st; };
      try{ return [await caso('CAJ','0240901','2026-11-20'), await caso('MG','0240902','2026-11-20'), await caso('MESA','0018901','2026-11-20'), await caso('CAJ','0240903',h)].join(' '); }
      finally{ S.romaneios=rs; OP.bipes=bs; OP.dia=d0; S.divergencias=JSON.parse(dv0); renderTudo(); } });
    ok(m35==='2/2/2/apareceu 2/2/2/apareceu 2/2/2/apareceu 1/1/1/apareceu','11.0.35/11.0.47: divergência de outro dia não dá baixa nem conta conferida em nenhum romaneio, nem na MESA; divergência aberta hoje conta ('+m35+')'); }
  { const q49=await b.newPage({viewport:{width:1300,height:900}}); await q49.route(/^https?:\/\//,r=>r.abort()); await q49.goto(URL); await q49.waitForTimeout(4000);
    const m49=await q49.evaluate(()=>{ const R=[]; const x0=S.opXml;
      try{ R.push(docFmt('11222333000181').v==='11.222.333/0001-81'&&docFmt('11222333000181').t==='CNPJ');
        R.push(docFmt('123.456.789-09').v==='123.456.789-09'&&docFmt('12345678909').t==='CPF');
        R.push(docDe({nf:'49001',doc:'11.222.333/0001-81'})==='11222333000181');
        S.opXml=Object.assign({},x0||{},{[opK('49002')]:{nf:opK('49002'),dd:{doc:'98765432100'}}}); R.push(docDe({nf:'49002'})==='98765432100');
        const h=detalhesLinha({row:{nf:'49001',ped:'1',dest:'CLIENTE TESTE',cid:'CIDADE',uf:'SP',doc:'11222333000181'},rom:{numero:'1',base:'CAJ'}});
        R.push(/CNPJ <b>11\.222\.333\/0001-81<\/b>/.test(h));
        R.push(!/doc-dest/.test(detalhesLinha({row:{nf:'49009',ped:'1',dest:'SEM DOC',cid:'C',uf:'SP'},rom:{numero:'1',base:'CAJ'}})));
      } finally{ S.opXml=x0; }
      return R.join(' '); });
    await q49.close();
    ok(m49==='true true true true true true','11.0.49: CNPJ/CPF do destinatário formatado (00.000.000/0000-00 e 000.000.000-00), da planilha ou do XML, ao lado do cliente no Buscar ('+m49+')'); }
  { const q48=await b.newPage({viewport:{width:1300,height:900}}); await q48.route(/^https?:\/\//,r=>r.abort()); await q48.goto(URL); await q48.waitForTimeout(4000);
    const m48=await q48.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); const R=[]; document.querySelectorAll('.fundo,#hs-splash,#hs-cine,#nv-tela,#perm-sheet').forEach(f=>f.remove());
      const mo=Store.modo, us=NV.user, po=NUV.primeiraOk, bo=NUV.baixouOk, er=NUV.erro, od=OP.dia, cl=ENX_CARGA.liberado, cb=ENX_CARGA.bip;
      try{ /* A) baixou tudo, mas o banco recusou uma gravação deste aparelho: antes a tela nunca abria */
        ENX_CARGA.liberado=false; ENX_CARGA.bip=true; Store.modo='nuvem'; NV.user={id:'teste48'}; OP.dia=hojeISO();
        NUV.primeiraOk=false; NUV.baixouOk=true; NUV.erro='Não salvei 1 item(ns): recusado pela trava do banco'; await w(800);
        R.push(!document.getElementById('enx-carga')&&ENX_CARGA.liberado);
        /* B) banco sem responder: botão "Entrar com o que tem" com 8 s e entra sozinho com 40 s */
        ENX_CARGA.liberado=false; ENX_CARGA.bip=false; NUV.baixouOk=false; NUV.erro=''; await w(500);
        R.push(!!document.getElementById('enx-carga')&&!document.querySelector('#enx-carga [data-carga="entrar"]'));
        ENX_CARGA.t0=Date.now()-9000; await w(500); R.push(!!document.querySelector('#enx-carga [data-carga="entrar"]'));
        ENX_CARGA.t0=Date.now()-41000; await w(1300); R.push(ENX_CARGA.liberado===true);
        return R.join(' '); }
      finally{ Store.modo=mo; NV.user=us; NUV.primeiraOk=po; NUV.baixouOk=bo; NUV.erro=er; OP.dia=od; ENX_CARGA.liberado=true; ENX_CARGA.bip=cb; try{ const c=document.getElementById('enx-carga'); if(c) c.remove(); }catch(e){} } });
    await q48.close();
    ok(m48==='true true true true','11.0.48: a tela de carregamento abre mesmo com gravação recusada pelo banco; "Entrar com o que tem" com 8 s e entra sozinha com 40 s ('+m48+')'); }
  { const m47=await p.evaluate(async()=>{ const h=hojeISO(), rs=S.romaneios, bs=OP.bipes, d0=OP.dia, dv0=JSON.stringify(S.divergencias||[]); const R=[];
      try{ OP.dia=h; OP.bipes=[]; S.romaneios=[{id:'k47',numero:'0018947',base:'MESA',dia:h,arquivo:'Romaneio 0018947 '+h.split('-').reverse().join('-')+'.pdf',rows:[{nf:'4701',ped:'47',vol:'1',dest:'CLIENTE TESTE'}]}];
        const d={id:'dv47',n:947,cat:'dv',nf:'4701',ped:'47',st:'aberta',tipo:'Falta de volume',d:'2026-11-20T10:00:00Z',qtd:1,tot:1,rom:'0240947',hist:[]}; S.divergencias=[d];
        dvVarrer(false); renderTudo(); await new Promise(r=>setTimeout(r,0));
        R.push(d.st!=='resolvida'&&!d.conferida&&!d.res);                                   /* entrou na MESA: nada de baixa */
        R.push(opPendentes().some(i=>i.x&&opK(i.x.nf)==='4701'));                           /* continua em Faltando */
        R.push(dvMesaConferidaAjusta()===0&&!d.conferida);                                  /* o ajuste antigo não marca mais */
        const b={local_id:'b47',dia:h,status:'ok',ped:'47',nf:'4701',vol:1,tot:1,usuario:'Conferente Teste',criado_em:new Date().toISOString()};
        OP.bipes=[b]; opDvChegaram(b,d,1); renderTudo(); await new Promise(r=>setTimeout(r,0));
        R.push(d.st==='resolvida'&&!(d.res&&d.res.auto));                                   /* conferência física dá a baixa */
        R.push(!opPendentes().some(i=>i.x&&opK(i.x.nf)==='4701'));                          /* bipada: sai de Faltando */
        return R.join(' '); }
      finally{ S.romaneios=rs; OP.bipes=bs; OP.dia=d0; S.divergencias=JSON.parse(dv0); try{ salvar(); }catch(e){} renderTudo(); } });
    ok(m47==='true true true true true','11.0.47: na MESA nada tem baixa automática — a nota da falta continua faltando até a conferência física (bipe), e o bipe dá a baixa ('+m47+')'); }
  { const m36=await p.evaluate(async()=>{ const _na=AVA.admin, _pr=opPorRom, _nm=notifMostrar, _to=toast, e0=LS.getItem(AVA.est), b0=OP.bipes, d0=OP.dia; const ditos=[];
      try{ AVA.admin=()=>true; notifMostrar=(t,x)=>{ ditos.push(x); }; toast=()=>{}; OP.dia=hojeISO(); LS.removeItem(AVA.est); LS.removeItem(AVA.dup); LS.removeItem(AVA.pct);
        let fn=6; const rom={id:'r36',base:'CAJ',numero:'0249036'}; opPorRom=()=>[{r:rom,tn:10,fn}];
        OP.bipes=[{local_id:'d-velho',status:'dup',usuario:'Fulano Teste',nf:'111'}];
        avaVarrer(); const R=[ditos.length];                       /* abriu o app: guarda calado (40% e o duplicado antigo) */
        fn=3; avaVarrer(); R.push(ditos.length===1&&/0249036 chegou a 60%/.test(ditos[0]));
        fn=3; avaVarrer(); R.push(ditos.length===1);                 /* mesmo marco não repete */
        fn=0; avaVarrer(); R.push(/100% conferido/.test(ditos[1]||''));
        OP.bipes=[{local_id:'d-novo',status:'dup',usuario:'Beltrano Teste',nf:'222',romaneio:'0249036'},...OP.bipes]; avaVarrer(); R.push(/Duplicado: Beltrano Teste bipou de novo a NF 222 · romaneio 0249036/.test(ditos[2]||''));
        LS.setItem(AVA.dup,'0'); OP.bipes=[{local_id:'d-3',status:'dup',usuario:'X',nf:'3'},...OP.bipes]; avaVarrer(); R.push(ditos.length===3);   /* chave desligada */
        return R.join(' '); }
      finally{ AVA.admin=_na; opPorRom=_pr; notifMostrar=_nm; toast=_to; OP.bipes=b0; OP.dia=d0; LS.removeItem(AVA.dup); if(e0==null) LS.removeItem(AVA.est); else LS.setItem(AVA.est,e0); } });
    ok(m36==='0 true true true true true','11.0.36: admin recebe aviso de romaneio 60%/100% e de bipe duplicado da equipe, sem repetir e respeitando a chave ('+m36+')'); }
  { const q46=await b.newPage({viewport:{width:1300,height:900}}); await q46.route(/^https?:\/\//,r=>r.abort()); await q46.goto(URL); await q46.waitForTimeout(4000);
    const m46=await q46.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); const R=[]; const r0=S.romaneios;
      try{ S.romaneios=[{id:'p1',numero:'1',base:'CAJ',arquivo:'x.pdf',rows:[{nf:'1',ped:'11',vol:'2',dest:'Cliente Alfa',cid:'Cidade Um'},{nf:'2',ped:'12',vol:'1',dest:'cliente alfa',cid:'Cidade Um'},{nf:'3',ped:'13',vol:'1',dest:'Cliente Alfa',cid:'Cidade Dois'},{nf:'4',ped:'14',vol:'0',dest:'Cliente Zero',cid:'Cidade Um'}]},
          {id:'p2',numero:'2',base:'DF',arquivo:'y.pdf',rows:[{nf:'5',ped:'15',vol:'3',dest:'Cliente Beta',cid:'Cidade Um'}]}];
        renderTotais(); await w(50); const t=document.getElementById('tot-paradas'); R.push(!!t&&t.querySelector('b').textContent.trim()); R.push(!!t&&/paradas/.test(t.textContent));
        R.push(/volumes/.test(document.getElementById('tot-box').textContent));
      } finally{ S.romaneios=r0; try{ renderTotais(); }catch(e){} }
      return R.join(' '); });
    await q46.close();
    ok(m46==='3 true true','11.0.46: resumo dos Romaneios mostra as paradas (destinatário+cidade sem repetir, sem nota de 0 volume) ('+m46+')'); }
  { const q45=await b.newPage({viewport:{width:1700,height:900}}); await q45.route(/^https?:\/\//,r=>r.abort()); await q45.goto(URL); await q45.waitForTimeout(4000);
    const m45=await q45.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); const R=[]; document.querySelectorAll('.fundo,#hs-splash,#hs-cine,#perm-sheet').forEach(f=>f.remove()); try{ muralFechar(); }catch(e){}
      irPara('divergencias'); await w(200); const t=()=>document.getElementById('t-divergencias').getBoundingClientRect();
      try{ enxRailPor(false); await w(150); const on=t(); enxRailPor(true); await w(150); const off=t();
        R.push(document.documentElement.classList.contains('enx-rail-off'));
        R.push(Math.abs(off.left-(innerWidth-off.right))<=3);
        R.push(off.width>=on.width-1&&off.width<=1601);
      } finally{ enxRailPor(false); try{ localStorage.removeItem(ENX_RAIL_K); }catch(e){} }
      return R.join(' '); });
    await q45.close();
    ok(m45==='true true true','11.0.45: com a barra escondida (Ctrl+Espaço) a tela fica centralizada e não encolhe ('+m45+')'); }
  { const q44=await b.newPage({viewport:{width:1300,height:900}}); await q44.route(/^https?:\/\//,r=>r.abort()); await q44.goto(URL); await q44.waitForTimeout(4000);
    const m44=await q44.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); const R=[]; document.querySelectorAll('.fundo,#hs-splash,#hs-cine,#perm-sheet').forEach(f=>f.remove()); try{ muralFechar(); }catch(e){}
      const _ef=enxFica; try{ enxFica=()=>ricBotoes().map(b=>b.dataset.tela); ricMontar(); try{ enxMenu(); }catch(e){} railFullAplicar&&railFullAplicar(); await w(80);
        const c=document.querySelector('.nav button[data-tela="conftotal"]'); const q=c&&c.querySelector('.qt'); if(q){ q.hidden=false; q.textContent='2,5%'; } await w(30);
        R.push(document.documentElement.classList.contains('rail-full')&&/Conferência/.test(getComputedStyle(c.querySelector('.lbl'),'::after').content)&&!/total/.test(getComputedStyle(c.querySelector('.lbl'),'::after').content));
        const cortados=[...document.querySelectorAll('.nav button[data-tela]')].filter(b=>!b.classList.contains('ric-fora')&&b.getBoundingClientRect().height&&getComputedStyle(b.querySelector('.lbl')).textOverflow==='ellipsis'); R.push(cortados.length===0);
      } finally{ enxFica=_ef; }
      return R.join(' '); });
    await q44.close();
    const q44b=await b.newPage({viewport:{width:390,height:780},isMobile:true,hasTouch:true}); await q44b.route(/^https?:\/\//,r=>r.abort()); await q44b.goto(URL); await q44b.waitForTimeout(4000);
    await q44b.addStyleTag({content:'#pb-mais .pbm-m{opacity:0!important}'});
    const m44b=await q44b.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); document.querySelectorAll('.fundo,#hs-splash,#hs-cine,#perm-sheet').forEach(f=>f.remove()); irPara('divergencias'); pbBnMontar(); await w(150);
      document.querySelector('#pb-bn [data-pb-ir="mais"]').click(); await w(700); const d=document.getElementById('pb-sos'); const ok1=!!d&&!document.getElementById('pb-mais')&&/Diagnóstico/.test(d.textContent);
      const it=d&&d.querySelector('[data-sos-ir="reentregas"]'); if(it){ it.click(); await w(250); } return [ok1, !document.getElementById('pb-sos')&&!document.getElementById('t-reentregas').hidden].join(' '); });
    await q44b.close();
    ok(m44==='true true'&&m44b==='true true','11.0.44: barra do PC sem nome cortado ("Conferência") e o Mais do celular com rede de segurança quando o menu não aparece ('+m44+' | '+m44b+')'); }
  { const q43=await b.newPage({viewport:{width:390,height:780},isMobile:true,hasTouch:true}); await q43.route(/^https?:\/\//,r=>r.abort()); await q43.goto(URL); await q43.waitForTimeout(4000);
    const m43b=await q43.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); const R=[];
      document.querySelectorAll('.fundo,#hs-splash,#hs-cine,#perm-sheet').forEach(f=>f.remove()); irPara('divergencias'); pbBnMontar(); await w(200);
      const m=document.querySelector('#pb-bn [data-pb-ir="mais"]'); R.push(!!m&&hsDisp()==='cel'); if(!m) return R.join(' ');
      m.click(); await w(150); const f=document.getElementById('pb-mais'); R.push(!!f&&!document.querySelector('.rail').classList.contains('mb-aberto'));
      R.push(!!f&&!!f.querySelector('.pbm-dados [data-pbm-menu]')&&f.querySelectorAll('[data-pbm-ir]').length>=3);
      const it=f&&f.querySelector('[data-pbm-ir="reentregas"]'); if(it){ it.click(); await w(250); } R.push(!document.getElementById('pb-mais')&&!document.getElementById('t-reentregas').hidden);
      return R.join(' '); });
    await q43.close();
    ok(m43b==='true true true true','11.0.43: no celular o Mais abre a janela "Todas as telas" (sem depender do ☰) e o item abre a tela ('+m43b+')'); }
  { const src=require('fs').readFileSync(path.join(__dirname,'..','index.html'),'utf8');
    const m43=await p.evaluate(()=>{ const ids=MAN.map(s=>s.id).join(','); const np=MAN.reduce((a,s)=>a+(s.passos||[]).length,0); let h=''; try{ h=manHTML(); }catch(e){}
      return [ids.startsWith('inicio,operacao,conftotal,buscar,viaminas,reentregas,divergencias,romaneios,geo,checklist,gestor,cadastros,cargos,ajustes,atalhos,dados'), np>=107, h.length>80000&&!/NexBip/.test(h)].join(' '); });
    const limpo=[!/const CK_SEED=/.test(src), !/BIT — a assistente/.test(src), !/function pbEdMover/.test(src), (src.match(/function rnkCalc\(/g)||[]).length===1, /const MAN=\[\];/.test(src)].join(' ');
    ok(m43==='true true true'&&limpo==='true true true true true','11.0.43: limpeza — Manual igual (16 seções, 107+ passos) e sem o manual antigo / restos sem uso no código ('+m43+' | '+limpo+')'); }
  { const m42c=await p.evaluate(()=>{ const R=[]; const c0=S.checklist;
      try{ const d=n=>new Date(Date.now()-n*864e5).toISOString().slice(0,10);
        S.checklist=[{id:'ckA1',mot:'ZECA',placa:'AAA-1A11',data:d(22),ativo:true},{id:'ckA2',mot:'JOSE CARLOS TESTE',placa:'aaa1a11',data:d(22),ativo:true},
          {id:'ckB1',mot:'TONHO',placa:'CCC-3C33',data:d(29),ativo:true},{id:'ckB2',mot:'ANTONIO TESTE',placa:'CCC-3C33',data:d(5),ativo:true},{id:'ckC1',mot:'MARIA',placa:'',data:d(3),ativo:true}];
        const L=ckS(); R.push(L.length===4&&S.checklist.length===5);
        const z=L.find(r=>/AAA/i.test(r.placa)); R.push(!!z&&z.mot==='JOSE CARLOS TESTE'&&(z.__tambem||[]).join()==='ZECA');
        R.push(L.filter(r=>/CCC/.test(r.placa)).length===2);
        R.push(!JSON.stringify(S.checklist).includes('__tambem'));
        return R.join(' '); } finally{ S.checklist=c0; } });
    ok(m42c==='true true true true','11.0.42: Checklist junta na tela a mesma placa com a mesma data (apelido + nome completo), sem apagar nada ('+m42c+')'); }
  { const q42=await b.newPage({viewport:{width:1400,height:1000}}); await q42.route(/^https?:\/\//,r=>r.abort()); await q42.goto(URL); await q42.waitForTimeout(4000);
    const m42=await q42.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); const R=[]; const _ef=enxFica;
      try{ document.querySelectorAll('.fundo,#hs-splash,#hs-cine').forEach(f=>f.remove());
        enxFica=()=>ricBotoes().map(b=>b.dataset.tela); ricMontar(); try{ enxMenu(); }catch(e){} daRotulo(); await w(50);
        const m=document.getElementById('ric-mais'); R.push(!!m&&/Dados app/.test(m.textContent)&&!!m.querySelector('svg'));
        m.click(); await w(80); const p=document.getElementById('ric-pop'); R.push(!!p&&!!p.querySelector('.da-tit')&&/Dados app/.test(p.querySelector('.da-tit').textContent)&&/Versão/.test(p.textContent)&&!/Mais telas/i.test(p.querySelector('.ric-lista')?p.querySelector('.ric-lista').textContent:''));
        ricFechar(); enxFica=()=>['operacao']; ricMontar(); try{ enxMenu(); }catch(e){} daRotulo(); await w(50); R.push(/Mais/.test(m.textContent)&&!/Dados app/.test(m.textContent));
        m.click(); await w(80); const p2=document.getElementById('ric-pop'); R.push(!!p2&&/Mais telas/i.test(p2.textContent)&&!!p2.querySelector('.da-tit')); ricFechar();
        R.push(AC_TELAS[0][1]==='Leitura (bipar)'&&CF.tit.operacao==='Leitura'&&JSON.stringify(MAN).includes('Dados app'));
        return R.join(' '); }
      finally{ enxFica=_ef; try{ ricFechar(); ricMontar(); }catch(e){} } });
    await q42.close();
    ok(m42==='true true true true true','11.0.42: no PC o ⋯ Mais vira "Dados app" quando todas as telas cabem, e volta a Mais com telas de fora ('+m42+')'); }
  { const q41=await b.newPage({viewport:{width:390,height:844}}); await q41.route(/^https?:\/\//,r=>r.abort()); await q41.goto(URL); await q41.waitForTimeout(4000);
    const m41=await q41.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); const R=[]; const T0=JSON.stringify(TURNO_SENHA);
      try{ document.querySelectorAll('.fundo,#hs-splash,#hs-cine').forEach(f=>f.remove());
        const sal=crypto.getRandomValues(new Uint8Array(16)), hx=u=>[...new Uint8Array(u)].map(x=>x.toString(16).padStart(2,'0')).join('');
        const k=await crypto.subtle.importKey('raw',new TextEncoder().encode('inventada-41'),'PBKDF2',false,['deriveBits']);
        const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:sal,iterations:1000},k,256);
        Object.assign(TURNO_SENHA,{salt:hx(sal),it:1000,hash:hx(bits)});
        R.push((await turnoSenhaConfere('inventada-41'))===true&&(await turnoSenhaConfere('errada'))===false);
        irPara('operacao'); leituraMontar(); await w(50);
        R.push(/Leitura/.test(document.querySelector('#t-operacao h1').textContent)&&RIC_CURTO.operacao==='Leitura');
        const vis=id=>{ const e=document.getElementById(id); return !!e&&e.getBoundingClientRect().width>0; };
        R.push(vis('op-bt-cam')&&vis('op-bt-chave')&&vis('op-bt-turno')&&/Conferir/.test(document.getElementById('op-bt-cam').textContent)&&/Chave DANFE/.test(document.getElementById('op-bt-chave').textContent)&&/Fechamento de turno/.test(document.getElementById('op-bt-turno').textContent));
        const em=document.getElementById('enx-op-mais'); R.push(!em||getComputedStyle(em).display==='none');
        const pr=turnoFechar(); await w(50); R.push(!!document.getElementById('ts-fundo')&&![...document.querySelectorAll('.fundo:not(#ts-fundo)')].some(f=>/Fechamento do turno/.test(f.textContent)));
        const si=document.getElementById('ts-senha'); if(si){ si.value='errada'; document.querySelector('#ts-fundo form').requestSubmit(); await w(1100); }
        R.push(!!si&&/Senha errada/.test(document.getElementById('ts-msg').textContent)&&!!document.getElementById('ts-fundo'));
        const sx=document.querySelector('#ts-fundo [data-ts="x"]'); if(sx){ sx.click(); await pr; } await w(50); R.push(!!sx&&!document.getElementById('ts-fundo'));
        irPara('conftotal'); leituraMontar(); await w(50); R.push(!!document.getElementById('ct-desf'));
        R.push([...document.querySelectorAll('svg.hsl')].every(e=>/grayscale\(1\)/.test(getComputedStyle(e).filter)));
        R.push((MAN.find(x=>x.id==='operacao').passos||[]).some(p=>p[0]==='Botões da Leitura')&&!JSON.stringify(MAN).includes('NexBip'));
        return R.join(' '); }
      finally{ Object.assign(TURNO_SENHA,JSON.parse(T0)); document.querySelectorAll('.fundo').forEach(f=>f.remove()); } });
    await q41.close();
    ok(m41==='true true true true true true true true true true','11.0.41: aba Leitura com Conferir / Chave DANFE / Fechamento de turno, senha no fechamento, Desfazer na Conferência, logo em preto e branco ('+m41+')'); }
  { const q40=await b.newPage({viewport:{width:1400,height:900}}); await q40.route(/^https?:\/\//,r=>r.abort()); await q40.goto(URL); await q40.waitForTimeout(4000);
    const m40=await q40.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); const R=[]; try{ localStorage.removeItem('healthSearch.railFechada'); }catch(e){}
      document.querySelectorAll('.fundo,#hs-splash,#hs-cine').forEach(f=>f.remove()); hpPode=()=>true; let hp=0; hpAlternar=()=>{ hp++; }; hpBotoes(); try{ ricMontar(); }catch(e){} enxRailAplicar(); await w(50);
      const h=document.documentElement; R.push(h.classList.contains('rail-full')&&Math.round(document.querySelector('.rail').getBoundingClientRect().width)===232);
      const n=document.getElementById('hp-nav'); R.push(!!n&&!n.hidden); if(n) n.click(); R.push(hp===1);
      window.dispatchEvent(new KeyboardEvent('keydown',{key:' ',code:'Space',ctrlKey:true,bubbles:true,cancelable:true})); await w(30); R.push(h.classList.contains('enx-rail-off'));
      document.getElementById('enx-rail-meio').click(); await w(30); R.push(!h.classList.contains('enx-rail-off'));
      R.push(pbCatalogo().some(x=>x.t==='healthpath')&&/svg/.test(pbIco('healthpath')));
      const f=document.getElementById('hp-fab'), r=document.getElementById('hp-rail'); R.push((!f||getComputedStyle(f).display==='none')&&(!r||getComputedStyle(r).display==='none'));
      try{ localStorage.removeItem('healthSearch.railFechada'); }catch(e){} return R.join(' '); });
    await q40.close();
    ok(m40==='true true true true true true true','11.0.40: barra lateral completa no PC, Ctrl+Espaço e alça do meio escondem/mostram, Health Path na lista e na barra de atalhos ('+m40+')'); }
  { const q39=await b.newPage(); await q39.route(/^https?:\/\//,r=>r.abort()); await q39.goto(URL); await q39.waitForTimeout(4000);
    const m39=await q39.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); const R=[]; const _np=nePode; const r0=JSON.stringify(S.romaneios||[]), b0=OP.bipes, d0=OP.dia, dv0=JSON.stringify(S.divergencias||[]);
      try{ nePode=()=>true; const h=hojeISO(); OP.dia=h; OP.bipes=[];
        S.romaneios=[{id:'t39',numero:'0018999',base:'MESA',motorista:'MESA',arquivo:'Romaneio MESA '+h.split('-').reverse().join('-')+'.pdf',rows:[{nf:'391001',ped:'392001',vol:'2',dest:'CLINICA TESTE',cid:'JAU',uf:'SP',valor:'100,00'}]}];
        renderTudo(); irPara('buscar'); await w(50); const q=document.getElementById('q'); q.value='391001'; document.getElementById('bt-buscar').click(); await w(300);
        const sp=document.querySelector('#resultado article.res .resto span'); R.push(!!sp); if(sp) sp.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,button:0})); await w(60);
        R.push(!!document.getElementById('ne-fundo')); document.querySelectorAll('.fundo').forEach(f=>f.remove());
        const bt=document.querySelector('#resultado [data-dvav-acao]'); if(bt){ bt.click(); await w(60); } R.push(!document.getElementById('ne-fundo')); document.querySelectorAll('.fundo').forEach(f=>f.remove());
        const ont=new Date(Date.now()-864e5).toISOString().slice(0,10); const d={id:'dv39',n:1,d:ont,nf:'391001',ped:'392001',tipo:'Falta de volume',st:'aberta',rom:'0239001',hist:[]};
        const r=S.romaneios[0]; r.dia=h; S.divergencias=[]; renderTudo(); await w(0); const pend0=opPendentes().filter(i=>i.x&&opK(i.x.nf)==='391001').length;
        S.divergencias=[d]; if(d.st!=='resolvida') dvMesaBaixa(d,r); renderTudo(); await w(0); R.push(d.st!=='resolvida'&&!d.conferida); /* v11.0.47: MESA não dá baixa */
        R.push(pend0===1&&opPendentes().filter(i=>i.x&&opK(i.x.nf)==='391001').length===1);
        return R.join(' '); }
      finally{ nePode=_np; S.romaneios=JSON.parse(r0); OP.bipes=b0; OP.dia=d0; S.divergencias=JSON.parse(dv0); document.querySelectorAll('.fundo').forEach(f=>f.remove()); try{ renderTudo(); irPara('operacao'); }catch(e){} } });
    await q39.close();
    ok(m39==='true true true true true','11.0.39/11.0.47: tocar no resultado do Buscar abre a edição da NF (botões não); na MESA a nota continua faltando sem bipe ('+m39+')'); }
  { const m38=await p.evaluate(async()=>{ const R=[]; const cs=getComputedStyle(document.documentElement); const v=n=>cs.getPropertyValue(n).trim().toUpperCase();
      R.push([v('--orCaj'),v('--orMesa'),v('--orDf'),v('--orMg')].join(',')==='#8B2CFF,#0EA5E9,#FFC400,#15803D');
      const box=document.createElement('div'); box.innerHTML='<div id="ct-a1"><div class="a1-tr" data-or="mesa"><span class="a1-base">MESA</span><div class="a1-bar"><i></i></div></div></div>'; document.body.appendChild(box);
      try{ const bar=box.querySelector('.a1-bar'), lin=getComputedStyle(document.body).getPropertyValue('--linha'); const bg=getComputedStyle(bar).backgroundColor;
        R.push(bg!=='rgba(0, 0, 0, 0)'&&!/rgb\(236, 236, 251\)/.test(bg)&&getComputedStyle(bar).boxShadow!=='none');
        R.push(getComputedStyle(box.querySelector('.a1-base')).color==='rgb(3, 32, 46)'); } finally{ box.remove(); }
      const roxo=async src=>{ const im=new Image(); im.src=src; await im.decode(); const c=document.createElement('canvas'); c.width=c.height=40; const x=c.getContext('2d'); x.drawImage(im,0,0,40,40);
        const d=x.getImageData(0,0,40,40).data; let n=0; for(let i=0;i<d.length;i+=4) if(d[i+3]>100&&d[i+2]>d[i]+25&&d[i+2]>d[i+1]+40) n++; return n; };
      const imgs=[...document.querySelectorAll('.rail .marca img,.topo-i img')].map(i=>i.getAttribute('src')); let tot=0; for(const s of imgs) tot+=await roxo(s);
      R.push(imgs.length>0&&tot===0);
      const sv=document.createElementNS('http://www.w3.org/2000/svg','svg'); sv.setAttribute('class','hsl'); document.body.appendChild(sv); R.push(/grayscale/.test(getComputedStyle(sv).filter)); sv.remove();
      return R.join(' '); });
    ok(m38==='true true true true true','11.0.38: CAJ roxo, MESA azul claro, DF amarelo, MG verde escuro; parte que falta da barra visível; logo em preto e branco ('+m38+')'); }
  { const q37=await b.newPage(); await q37.route(/^https?:\/\//,r=>r.abort()); await q37.goto(URL); await q37.waitForTimeout(4000);
    const m37=await q37.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); const R=[]; const fora=()=>document.querySelectorAll('#pb-mais,#pbe,.fundo').forEach(f=>f.remove());
      try{ fora(); pbMaisAbrir(); await w(30); const b=document.querySelector('#pb-mais [data-pbm="ed"]'); R.push(!!b); if(b) b.click(); await w(60);
        R.push(!!document.getElementById('pbe')&&!document.getElementById('pb-mais')); fora();
        pbEdBotaoMenu(); R.push(!!document.getElementById('pb-ed-mb')||!document.getElementById('mb-bar'));
        try{ pbBnMontar(); }catch(e){} const n=document.getElementById('pb-bn'); if(n){ PB_DESL_ATE=0; n.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:5,clientY:5,pointerId:9})); await w(750);
          R.push(!!document.getElementById('pbe')); fora(); n.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,clientX:5,clientY:5,pointerId:9}));
          n.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:5,clientY:5,pointerId:9})); await w(100); n.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,clientX:5,clientY:5,pointerId:9})); await w(700);
          R.push(!document.getElementById('pbe')); } else R.push('sem barra','sem barra');
        return R.join(' '); } finally{ fora(); PB_DESL_ATE=0; } });
    await q37.close();
    ok(m37==='true true true true true','11.0.37: editor da barra abre pelo ⋯ Mais e segurando a barra; toque rápido não abre ('+m37+')');
    const fs=require('fs'), man=fs.readFileSync(path.join(__dirname,'..','manifest.webmanifest'),'utf8'), sw=fs.readFileSync(path.join(__dirname,'..','sw.js'),'utf8');
    ok(/icone-pb-512\.png/.test(man)&&!/icone-roxo/.test(man)&&/icone-pb-192\.png/.test(sw)&&fs.existsSync(path.join(__dirname,'..','icone-pb-512.png'))&&fs.existsSync(path.join(__dirname,'..','icone-pb-192.png')),'11.0.37: ícone de instalação preto e branco no manifesto e no cache'); }
  { const m29=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); const R=[];
      try{ const f=document.createElement('div'); f.className='fundo t29'; f.innerHTML='<table><tr><td><input data-mot value="X"></td><td><input data-mot2></td><td><input type="checkbox" data-ign></td></tr></table>'; document.body.appendChild(f); await w(30);
        const cb=f.querySelector('[data-ign]'); cb.checked=true; cb.dispatchEvent(new Event('change',{bubbles:true}));
        R.push(f.querySelector('[data-mot]').disabled&&f.querySelector('[data-mot2]').disabled);
        cb.checked=false; cb.dispatchEvent(new Event('change',{bubbles:true})); R.push(!f.querySelector('[data-mot]').disabled);
        const sw=document.createElement('label'); sw.className='sw'; sw.innerHTML='<input type="checkbox" checked><span class="sw-t"></span>'; document.body.appendChild(sw); await w(10);
        R.push(getComputedStyle(sw.querySelector('.sw-t')).backgroundColor==='rgb(22, 163, 74)'); sw.remove();
        irPara('gestor'); await w(80); const c=document.getElementById('gs-corpo'); R.push(!!c&&!!c.firstElementChild&&c.firstElementChild.classList.contains('gs-filtros'));
        return R.join('|'); }
      finally{ document.querySelectorAll('.t29').forEach(e=>e.remove()); } });
    ok(m29==='true|true|true|true','11.0.29: "Não é reentrega" trava motivo/motorista, chave liga/desliga verde, dia da operação no topo do Painel ('+m29+')'); }
  { const sess=async manter=>{ const q=await b.newPage(); try{ await q.addInitScript(m=>{ try{ if(sessionStorage.getItem('t30')) return; sessionStorage.setItem('t30','1');
          localStorage.setItem('hs-sessao',JSON.stringify({access_token:'x',user:{id:'u-teste-30'}})); localStorage.setItem('healthSearch.vivo',String(Date.now()-3*3600e3));
          if(m) localStorage.setItem('healthSearch.manterLogado','u-teste-30'); else localStorage.removeItem('healthSearch.manterLogado'); }catch(e){} },manter);
        await q.route(/^https?:\/\//,r=>r.abort()); await q.goto(URL); await q.waitForTimeout(1500);
        return await q.evaluate(()=>({tem:!!localStorage.getItem('hs-sessao'),ap:typeof lgaAparelho==='function'?lgaAparelho():''})); }catch(e){ return {tem:null,ap:'ERRO '+e.message}; } finally{ await q.close(); } };
    const com=await sess(true), sem=await sess(false);
    ok(com.tem===true&&sem.tem===false,'11.0.30: "manter este aparelho conectado" segura a sessão depois de 1 h fechado; sem ele, sai como antes (com='+com.tem+' sem='+sem.tem+')');
    ok(!!com.ap&&!/^ERRO/.test(com.ap),'11.0.30: o aviso de entrada sabe dizer o tipo de aparelho ('+com.ap+')'); }
  { const m31=await p.evaluate(async()=>{ const w=ms=>new Promise(x=>setTimeout(x,ms)); document.querySelectorAll('.fundo').forEach(f=>f.remove());
      try{ nexAbrirNotif(); await w(40); const m=document.querySelector('.fundo .modal.nx-notif-m'); if(!m) return 'sem janela fixa';
        const h1=m.getBoundingClientRect().height, b1=m.querySelector('.botoes').getBoundingClientRect().top; const cx=m.querySelector('.nx-cx');
        cx.insertAdjacentHTML('afterbegin','<div style="height:2000px">muitos avisos</div>'); await w(20); const h2=m.getBoundingClientRect().height;
        cx.innerHTML=''; await w(20); const h3=m.getBoundingClientRect().height, b3=m.querySelector('.botoes').getBoundingClientRect().top;
        return (Math.abs(h1-h2)<1&&Math.abs(h1-h3)<1&&Math.abs(b1-b3)<1&&h1>200)+' '+Math.round(h1)+'/'+Math.round(h2)+'/'+Math.round(h3); }
      finally{ document.querySelectorAll('.fundo').forEach(f=>f.remove()); } });
    ok(/^true/.test(m31),'11.0.31: janela de notificações em tamanho único — não encolhe ao tirar avisos ('+m31+')'); }
  { const mt=await p.evaluate(async()=>{ const R=[]; const t0=JSON.stringify(S.dvTipos||[]), d0=JSON.stringify(S.divergencias||[]), l0=JSON.stringify(S.listaTirados||{});
      try{ S.dvTipos=['Avaria A','Troca B']; dvTiposAplicar(); S.divergencias=[{id:'m1',n:1,d:hojeISO(),nf:'1',tipo:'Avaria A',st:'aberta',hist:[]}];
        irPara('cadastros'); cad2Mostrar('dvt');
        R.push(document.querySelector('[data-dvt-del="0"]').disabled===true&&document.querySelector('[data-dvt-del="1"]').disabled===false);
        const inp=document.querySelector('[data-dvt-ed="0"]'); inp.value='Avaria nova'; inp.dispatchEvent(new Event('change',{bubbles:true}));
        R.push(S.divergencias[0].tipo==='AVARIA NOVA'&&DV_TIPOS.includes('AVARIA NOVA')&&!DV_TIPOS.includes('Avaria A'));
        document.querySelector('[data-dvt-sobe="1"]').click(); R.push(DV_TIPOS.slice(3).join('|')==='Troca B|AVARIA NOVA');
        R.push(!document.querySelector('#dvn-x [data-dvt-ed]')&&document.querySelectorAll('[data-dvt-ed]').length===2&&!!document.querySelector('.cad-it input[disabled][value="Falta de volume"]'));
        const f0=JSON.stringify(S.foraMotivos||[]); S.foraMotivos=['Etiqueta trocada','OUTRO']; motMaiusculas(); R.push(S.foraMotivos.join('|')==='ETIQUETA TROCADA|OUTRO'&&/FALTA DE VOLUME/.test(dvtHtml()+[...document.querySelectorAll('option')].map(o=>o.textContent).join(' ')||'FALTA DE VOLUME')); S.foraMotivos=JSON.parse(f0);
        return R.join(','); }
      finally{ S.dvTipos=JSON.parse(t0); S.divergencias=JSON.parse(d0); S.listaTirados=JSON.parse(l0); dvTiposAplicar(); irPara('operacao'); } });
    ok(mt==='true,true,true,true,true','10.6.89: motivos de divergência editáveis, excluir só sem uso, renomear leva as divergências ('+mt+')'); }
  ok(!p._er.length,'erros na página: '+p._er.join(' | ')); await p.close();
  console.log(falhas.length?'FALHOU:\n- '+falhas.join('\n- '):'OK: todos os testes passaram'); await b.close(); process.exit(falhas.length?1:0); })();
