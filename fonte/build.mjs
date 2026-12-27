// Monta o app: node fonte/build.mjs  (ou com --teste para gerar a versão com banco de mentira em /tmp/midia-teste)
//   --demo gera só o demo.html da raiz: o app inteiro num arquivo, sem login, com pessoas inventadas (fonte/app/demo.js).
// Saída na raiz do repositório: index.html, app.js, app.css, sw.js. A versão vem de fonte/versao.txt.
import {build} from 'esbuild';
import {readFileSync,writeFileSync,mkdirSync,copyFileSync,existsSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
const aqui=dirname(fileURLToPath(import.meta.url)),raiz=join(aqui,'..'),demo=process.argv.includes('--demo'),teste=demo||process.argv.includes('--teste');
const pasta=process.argv.find(a=>a.startsWith('--saida='));
const saida=pasta?pasta.slice(8):demo?'/tmp/midia-demo':teste?'/tmp/midia-teste':raiz,V=readFileSync(join(aqui,'versao.txt'),'utf8').trim();
mkdirSync(saida,{recursive:true});
const trocaNuvem={name:'nuvem-falsa',setup(b){b.onResolve({filter:/\/nuvem\.js$/},a=>({path:join(aqui,'app/nuvem.falsa.js')}))}};
await build({entryPoints:[join(aqui,'app/main.js')],bundle:true,minify:!teste||demo,format:'esm',target:'es2020',outfile:join(saida,'app.js'),
 define:{VERSAO:JSON.stringify(V),DEMO:String(demo),...(teste?{PASTAS_TESTE:JSON.stringify('https://pastas.teste/exec')}:{})},plugins:teste?[trocaNuvem]:[],logLevel:'warning'});
// CSS: além do light-dark(), gera as variáveis fixas de cada tema (trocar o tema na mão repinta a tela na hora em qualquer navegador).
let css=readFileSync(join(aqui,'estilo.css'),'utf8');
const raizCss=/:root\{color-scheme:light dark;([^}]*)\}/.exec(css)[1],par=(m,i)=>raizCss.replace(/light-dark\(([^,()]+),([^()]+)\)/g,(_,a,b)=>[a,b][i].trim());
// Nada de light-dark() no arquivo final: navegador antigo (iPhone até o iOS 17.4, Chrome antes do 123) não conhece a função e ficaria sem cor nenhuma.
// Sai: claro como padrão, escuro por @media quando o celular está no escuro, e os dois fixos para quem escolheu o tema na mão.
css=css.replace(raizCss,par(0,0)).replace(':root[data-tema=light]{color-scheme:light}:root[data-tema=dark]{color-scheme:dark}',
 `@media (prefers-color-scheme:dark){:root:not([data-tema]){${par(0,1)}}}\n:root[data-tema=light]{color-scheme:light;${par(0,0)}}\n:root[data-tema=dark]{color-scheme:dark;${par(0,1)}}`);
if(!/\[data-tema=dark\]\{color-scheme:dark;\s*--bg:#131110/.test(css)||/light-dark\(/.test(css))throw new Error('temas não gerados');
writeFileSync(join(saida,'app.css'),css.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\n\s*/g,'\n').trim()+'\n');
writeFileSync(join(saida,'index.html'),readFileSync(join(aqui,'index.html'),'utf8').replaceAll('%V%',V));
writeFileSync(join(saida,'sw.js'),readFileSync(join(aqui,'sw.modelo.js'),'utf8').replaceAll('%V%',V));
if(saida!=raiz)for(const f of['manifest.webmanifest','archivo.woff2','icone-192.png','icone-180.png','icone-512.png'])if(existsSync(join(raiz,f)))copyFileSync(join(raiz,f),join(saida,f));
// Demonstração: tudo num arquivo só. Fica na raiz como demo.html (o service worker do app não toca em arquivos com nome próprio).
if(demo){const le=f=>readFileSync(join(saida,f)),b64=(f,t)=>`data:${t};base64,${le(f).toString('base64')}`;
 const js=le('app.js').toString().replace(/<\/script/gi,'<\\/script'),est=le('app.css').toString().replace(/url\((['"]?)archivo\.woff2\1\)/g,()=>`url(${b64('archivo.woff2','font/woff2')})`)+readFileSync(join(aqui,'demo.css'),'utf8');
 let h=le('index.html').toString();
 const tira=(r,p)=>{if(!r.test(h))throw new Error('demo: não achei '+r);h=h.replace(r,()=>p)};
 tira(/<link rel="manifest"[^>]*>\n/,'');tira(/<link rel="apple-touch-icon"[^>]*>\n/,'');tira(/<script>try\{var t=[\s\S]*?<\/script>\n/,'');
 tira(/<link rel="icon"[^>]*>/,`<link rel="icon" href="${b64('icone-192.png','image/png')}">`);tira(/<link rel="stylesheet"[^>]*>/,`<style>${est}</style>`);
 tira(/<img src="icone-192.png"/,`<img src="${b64('icone-192.png','image/png')}"`);tira(/<title>[^<]*<\/title>/,'<title>Demonstração: Mídia Atitude SG</title>');
 tira(/<body>\n/,'<body>\n'+readFileSync(join(aqui,'demo.barra.html'),'utf8'));
 tira(/<script type="module"[^>]*><\/script>/,`<script type="module">${js}</script>`);
 writeFileSync(join(raiz,'demo.html'),h)}
console.log('ok',demo?join(raiz,'demo.html'):saida,'versão',V);
