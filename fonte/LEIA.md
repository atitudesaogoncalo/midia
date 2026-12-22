# Fonte da parte de contas

- `conta.js`: login, cadastro e aprovação (Firebase). O arquivo `conta.js` da raiz é gerado a partir dele:
  `npm i firebase esbuild && npx esbuild fonte/conta.js --bundle --minify --format=esm --target=es2020 --outfile=conta.js`
- `firestore.rules`: regras de acesso publicadas no console do Firebase (projeto midia-atitude-sg). Mudou aqui? Publicar lá também.

## Felicitômetro (pronto, desligado)
O código está no app, mas só liga quando existir no Firestore o documento `config/app` com o campo `felicitometro: true`.
Para ligar (só quando o Caio mandar):
1. Publicar no console as regras de `fonte/firestore.rules` (o bloco `humor` ainda não está publicado).
2. Criar `config/app` com `felicitometro` (boolean) = true.
Respostas ficam em `humor/{semana}_{uid}` (nota 1 a 5, ou 0 para "Prefiro não dizer", e texto opcional). Só a coordenação lê.
