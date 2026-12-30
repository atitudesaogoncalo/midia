# Como o app é feito

## Construir e publicar
1. `npm i` dentro de `fonte/` (instala `firebase` e `esbuild`).
2. Suba o número em `fonte/versao.txt` a cada publicação (é ele que faz os celulares perceberem a versão nova).
3. `node fonte/build.mjs` gera na raiz `index.html`, `app.js`, `app.css` e `sw.js`.
4. Commit e push na branch `main`. O GitHub Pages publica em cerca de 1 minuto.

Para testar sem tocar no banco de verdade:
- `node fonte/build.mjs --teste` gera em `/tmp/midia-teste` uma cópia com banco de mentira (`app/nuvem.falsa.js`).
- `python3 fonte/testes/testes.py` roda a suíte de ponta a ponta (precisa de `playwright` e `pillow`).
- No navegador, `?quem=u1` (coordenação), `u2` (voluntário), `u3` (líder), `novo`, `pendente`, `bloqueado`, `fora`.

## Arquivos
- `index.html`: o molde da página. `estilo.css`: todo o visual. `sw.modelo.js`: guarda o app no celular.
- `app/main.js`: rotas e barra de baixo. `app/dados.js`: estado e consultas. `app/nuvem.js`: Firebase (login e banco).
- `app/fluxos.js`: o que acontece quando alguém confirma, recusa, publica (e quem é avisado).
- `app/ui.js`: peças de tela. `app/telas/`: uma tela por arquivo. `app/guias.padrao.js`: guias que vêm com o app.
- `firestore.rules`: regras de acesso do banco. Mudou aqui? Publicar também no console do Firebase (projeto midia-atitude-sg), aba Regras. Antes de publicar, testar no "Laboratório de testes de regras" da mesma tela.

## Banco (Firestore)
- `pessoas/{uid}`: nome, times, funcoes, papel (voluntario, lider, admin), status (pendente, ativo, bloqueado), foto.
- `contatos/{uid}`: e-mail. Só a própria pessoa e a coordenação leem.
- `eventos/{id}`: nome, data, chegada, culto, times, pessoas, todos, brief, lightroom, drive, `r.<uid>` (resposta de cada um), `quem` (lista de quem servia, gravada depois que o culto passa).
- `avisos/{id}`: um aviso para uma pessoa. `recados/{id}`: mural. `guias/{id}`: guias editados pela coordenação.
- `conversas/{uid}`: conversa de um voluntário com a liderança. `reservadas/{uid}`: conversa de um líder com a coordenação.
- `config/times`: nome, cor e "quando" de cada time (quem está se cadastrando lê). `config/app`: o resto (funções, checklist, atalhos, capa, líder e pessoas sem conta de cada time, felicitômetro).
- `log/{id}`: atividade recente da liderança. `humor/{semana}_{uid}`: felicitômetro.

Cuidado com as regras: cada operação lê o cadastro de quem pede uma vez (`papel()`), e há um teto de 20 leituras por lote. Por isso o app manda lotes em pedaços de 8 (`lote()` em `nuvem.js`).

## Felicitômetro (pronto, desligado)
Só liga quando existir `config/app` com `felicitometro: true` (pelo console do Firebase). As regras já estão publicadas.
Nunca tranca ninguém do lado de fora: sem internet, a pessoa entra e a pergunta volta depois.

## Notificações
O service worker já mostra notificação e abre a tela certa, mas o envio precisa de um servidor (ainda não existe). Hoje os avisos aparecem dentro do app, em Recados.

## Notificações no celular (desde a versão 13)

- O app pede a permissão só quando a pessoa toca em "Ligar avisos" (Início) ou em Perfil > Notificações. No iPhone só funciona com o app na Tela de Início.
- Quem envia é um servidor pequeno na Cloudflare (Worker `avisos`, plano gratuito, conta Google da mídia): `fonte/servidor/worker.js`. Ele guarda, por pessoa, o endereço de notificação de cada aparelho (KV `avisos`) e só aceita pedido de quem está logado no app e com cadastro ativo.
- A chave do servidor é criada por ele mesmo na primeira chamada e nunca sai de lá. Não existe chave nem senha neste repositório.
- No app, tudo passa por `fonte/app/push.js`. Os avisos nascem em `fonte/app/fluxos.js` (função `avisar`): cada um vai para a lista de Avisos do app e para o celular.
- Para mudar o servidor: editar `worker.js`, rodar `node fonte/servidor/teste.mjs` (precisa de `npm i http_ece`) e colar o código no painel da Cloudflare (Workers & Pages > avisos > Edit code > Deploy).

## Conversa do evento e "Cheguei" (desde a versão 14)

- Conversa: `fonte/app/telas/chat.js`, endereço `#chat/<id do evento>`. As mensagens ficam em `eventos/<id>/chat`; o evento guarda só o contador e o resumo da última (`chat: {n, em, de, nome, ult}`). Participa quem serve naquele culto e a liderança; fecha 3 dias depois do culto.
- "Cheguei": fica na resposta da pessoa no evento (`r.<uid>.chegou`, em milissegundos; 0 = desfeito). O botão aparece no dia, a partir de 1h30 antes da chegada. A hora só aparece para a liderança.
- `r.<uid>.silencio` = a pessoa silenciou as notificações da conversa daquele evento.

## Fotos pelo nome do álbum e pastas do Drive (versões 15 e 16)

- Fotos: todos usam a mesma conta do Lightroom, então o app mostra o NOME do álbum (padrão `AAAA-MM-DD Nome do evento`, ou o campo "Nome do álbum" do evento), um botão que abre o app do Lightroom (`https://lightroom.adobe.com/launchlr`) e "Copiar nome". Link de álbum para o navegador é opcional. Não existe forma de abrir um álbum específico no app nem de criar álbum por API.
- Vídeos: a pasta de cada evento é criada por um Google Apps Script na conta da mídia (`fonte/servidor/pastas.gs`, publicado como App da Web, "executar como eu", acesso "qualquer pessoa"). O app chama com o login da pessoa (`fonte/app/pastas.js`) e o script confere no banco se é líder ou coordenação. As pastas ficam em "Mídia SG - Vídeos brutos" / ano / "data nome". Para mudar o script: editar em script.google.com, Implantar > Gerenciar implantações > editar > Nova versão (o endereço continua o mesmo).

## Jogo: pontos, placar e loja (fase 1)

- Liga quando a coordenação toca em Admin > Ajustes > "Começar o jogo". Isso cria `config/jogo` (`ativo`, `juizes`, `temporada`), e quem começou vira o único juiz. Sem `config/jogo` (ou com `ativo: false`), nada do jogo aparece para ninguém.
- Só o juiz lança pontos (as regras do banco garantem). Ele não joga: não tem carteira, não entra no ranking e usa qualquer enfeite.
- Contas e catálogo: `fonte/app/jogo.js` (função `prever`, pontos, ranking, faixa, itens da loja). Gravações: `fonte/app/fluxos.js` (`comecarJogo`, `fecharCulto`, `comprar`, `usar`, `novaTemporada`). Telas: `telas/jogo.js` (placar, `#jogo`), `telas/loja.js` (`#loja`), `telas/fechar.js` (`#admin/fechar`, só o juiz).
- Banco: `lancamentos/{id}` (livro de pontos; id `<evento>_<uid>` ou `fundador_<uid>`; ninguém altera), `carteiras/{uid}` (ganho, gasto, itens, e a parte da temporada em `temp`), `placar/{temporada}` (times e os 5 primeiros), `fechamentos/{evento}` (culto fechado). Em `pessoas/{uid}`: `equip` (enfeites em uso) e `foto` (a do Google ou uma miniatura JPEG de 128x128 em `data:`). Em `eventos/{id}.r.<uid>`: `em`, `fotosEm`, `videosEm` (horários que valem para os prazos).
- Preços: a tabela `ITENS` de `jogo.js` tem que ser igual à função `precos()` de `firestore.rules` (a suíte compara as duas). Mudou uma, mude a outra e publique as regras.
- Fechar culto: aparece para o juiz dois dias depois do culto. Cada pessoa entra com 2 gravações no mesmo lote (a linha no livro e a carteira), 4 pessoas por lote; o fechamento e o placar só entram no fim. Se parar no meio, é só fechar de novo: quem já recebeu não recebe outra vez.
- Temporada: quando passa da data `temporada.ate`, o juiz vê em "Fechar cultos" o botão para começar a próxima (um trimestre). O placar recomeça; os pontos para gastar e os enfeites continuam.
- Ordem de publicação: as regras do banco (com os campos novos) precisam estar publicadas ANTES da versão do app que grava `em`, `fotosEm`, `equip` e a foto em `data:`. Com as regras antigas, o banco recusa a confirmação de presença de quem é voluntário.

## Demonstração (demo.html)
- https://atitudesaogoncalo.github.io/midia/demo.html : o app inteiro num arquivo, sem login, com pessoas inventadas (`fonte/app/demo.js`). A barra de cima troca o papel; `?ver=voluntario|dia|lider|coordenacao` abre direto num deles.
- Não fala com o banco, com o servidor de notificações nem com o Drive, e não grava nada no aparelho. Recarregar a página recomeça do zero.
- Gerar: `node fonte/build.mjs --demo`. Conferir: `python3 fonte/testes/demo.py`. Rodar de novo a cada versão do app.
- No código, `DEMO` (definido no build) separa o que muda na demonstração.

## Função de cada um por culto (versão 18)
- O líder define em cada culto: aba Equipe > "Definir quem faz o quê". Fica em `eventos/<id>.func = {uid:['fotografia','stories']}` (só a liderança grava, pela regra que já existia). Quem cobre alguém herda a função até o líder mudar.
- A função decide a lista "O que fazer" (`listaDe`), o que aparece na aba Envio (`entregaDe`) e o ponto "Enviou o material" do jogo. Sem função definida, vale a lista do time inteiro, com um aviso.
- Item da lista: a palavra "foto" manda para Fotografia e "stories" para Stories; `[Fotografia]`, `[Stories]` ou `[Todos]` no começo da linha decide na mão.
- Admin > cartão do próximo dia de culto (`proximoDia`, `oQueFalta`): verde ou a lista do que falta.

## Versão 19
- O dia do app vira às 3h da manhã (`hoje()` em `util.js`), para cultos que passam da meia-noite. A data escrita no topo do Início é a do relógio.
- Convocação geral dos próximos 7 dias, antes da próxima escala da pessoa, sobe para logo abaixo do cartão do Início.
- Jogo: Admin > Ajustes do app > "Pausar o jogo" / "Ligar o jogo" (só o juiz). Pausar grava `config/jogo.ativo=false`; ligar "do zero" cria uma temporada nova a partir de hoje.

## Pasta única dos vídeos (versão 20)
- `config/app.pastaVideos` (Admin > Ajustes do app > Pasta dos vídeos brutos). Com ela, todo evento desde 25/12/2026 usa o mesmo link e cada pessoa cria a própria pasta ("Nome dd-mm"). O link do evento fica guardado (`driveEv`) e volta a valer se a pasta única for removida.
- O link NÃO vai no código: o repositório é público.

## Metas do dia (versão 21)
- A aba "O que fazer" mostra metas curtas em blocos (`metas(e)` em `dados.js`). Só ações do dia; combinados ficam no guia.
- Escrita: "Texto | prazo"; número na frente vira número grande na parte "Entregas".
- A última entrega de fotos e a de vídeos são o mesmo dado do "Já enviei" da aba Envio (`r.fotos`, `r.videos`).

## Ficha e celular da mídia (versão 22)
- ORDEM DE PUBLICAÇÃO: primeiro as regras (`firestore.rules`, no console), depois o app. Sem as regras novas, a ficha não grava e o voluntário não consegue marcar check-in.
- Ficha: `fichas/{uid} = {nasc, celula, insta}`, lida só pela própria pessoa e pela liderança. Pedida no cadastro (`telas/ficha.js`) e em Perfil > Editar; quem já tinha conta recebe o lembrete "Completar o seu perfil". O app calcula a idade.
- Celular da mídia: `eventos/<id>.cel = {resp, in, out, obs}` (`telas/celular.js`). A liderança escolhe quem cuida; essa pessoa faz check-in e check-out, que também entram nas metas dela. Admin mostra com quem o celular está.

## Versão 23: uma coisa por vez

- **O próximo passo** (`passo(e)` em `dados.js`): para cada pessoa, a única coisa a fazer agora num culto (responder, ler o briefing, Cheguei, Peguei o celular, enviar, devolver o celular) ou `null` (nada: o app fica quieto). O cartão do Início e a tela do culto mostram esse passo num botão só (`telas/dia.js`, `botao`).
- `telas/dia.js` também guarda as metas (`lista`, `muda`), usadas no Início (só a parte da hora) e em "O que fazer" (tudo).
- **Fim do culto** (`fimDe`): 2 h depois do começo; se começa às 21h ou mais tarde (Virada, vigília), 3h30 (na Virada, 0h30). Antes disso ninguém é cobrado de envio.
- **Envio em um toque**: o botão copia o nome do álbum ou da pasta e segue o link (`data-vai` no elemento faz a ação sem cancelar o link). Na volta, depois do culto, pergunta uma vez "Subiu todas as fotos?" (`voltou`).
- **Se só der para uma coisa**: campo `foco` do evento, escrito em Editar evento. Aparece no topo do briefing e no cartão do dia.
- **Quem faz o quê** reúne função e celular da mídia; "Repartir por mim" reveza pelo último culto. Quem recebe as duas coisas recebe um aviso só.
- **Função fixa por pessoa saiu das telas** (`pessoas.funcoes` continua no banco, só o jogo ainda lê como reserva).
- **Time extra** (`extra: true` em config/times): time de um evento só. Não aparece no cadastro. Quem é aprovado e tem o primeiro nome na lista "Pessoas ainda sem conta" de um time já vem com esse time marcado.
- **Tela no culto**: com Aparência em Automático, escurece de 10 min antes do culto até 1 h depois do fim, para quem serve (`noCulto` em `sistema.js`).
- **Repintura** (`pede` em `main.js`): no máximo 4 por segundo, nunca com o dedo na tela nem durante a rolagem, nunca com o app escondido; e só troca o HTML quando ele mudou. Depois de um toque, `html=''` obriga a próxima pintura.
- **Segundo toque nervoso** no mesmo lugar em 450 ms é ignorado depois de ações que trocam o botão (`MUDAM`).
- **Abertura sem internet**: quem já entrou no aparelho abre com o login guardado em segundos (`nuvem.js`, `jaEntrou`).
- Não publicar no dia do culto: com rede ruim, a página nova pode chegar sem o script novo.

## Versão 25: avisos obrigatórios
- No celular, o app só abre com as notificações ligadas (`telas/trava.js`, tela `#trava` por cima de tudo). No iPhone fora da Tela de Início, pede para instalar antes do login.
- Não tranca: computador, celular que não recebe avisos, sem internet, ou quando a pessoa permitiu e o registro falhou (`push.falta`; o app tenta de novo a cada 3 minutos). O registro espera no máximo 20 s.
- Chave de emergência: Admin > Ajustes > Avisos obrigatórios (`config/app.avisosLivres = true` solta todo mundo).
- App Store: a regra 4.5.4 da Apple não aceita notificação obrigatória. Se um dia o app for para a loja, desligar esta regra antes.
- Nos testes o banco falso começa com `avisosLivres:true`; os testes da tranca apagam esse campo.
