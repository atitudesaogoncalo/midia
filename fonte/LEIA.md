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
