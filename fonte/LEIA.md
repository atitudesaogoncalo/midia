# Fonte da parte de contas

- `conta.js`: login, cadastro e aprovação (Firebase). O arquivo `conta.js` da raiz é gerado a partir dele:
  `npm i firebase esbuild && npx esbuild fonte/conta.js --bundle --minify --format=esm --target=es2020 --outfile=conta.js`
- `firestore.rules`: regras de acesso publicadas no console do Firebase (projeto midia-atitude-sg). Mudou aqui? Publicar lá também.
