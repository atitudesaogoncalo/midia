// Coisas do aparelho: tema claro/escuro, versão nova, instalação.
import {store} from './util.js';
import {mudou,minhasHoje,fimDe} from './dados.js';
export const V=+VERSAO;
export const TEMAS={auto:'Automático',light:'Claro',dark:'Escuro'};
let escuro=false;
export function tema(t){if(t)store.set('tema',t);t=store.get('tema','auto');if(!TEMAS[t])t='auto';const quis=t;if(t=='auto'&&escuro)t='dark';
 if(t=='auto')delete document.documentElement.dataset.tema;else document.documentElement.dataset.tema=t;
 const m=document.querySelectorAll('meta[name=theme-color]');if(m[1]){m[0].content=t=='dark'?'#131110':'#f5f1ea';m[1].content=t=='light'?'#f5f1ea':'#131110'}
 return quis}
tema();
// Durante o culto em que a pessoa serve, a tela escurece sozinha (só no Automático): não ilumina a igreja e gasta menos bateria.
export function noCulto(){const a=Date.now(),x=minhasHoje().some(e=>{const[h,m]=e.cu.split(':').map(Number),i=new Date(e.dt);i.setHours(h,m-10);return a>=i&&a<=fimDe(e)+36e5});if(x!=escuro){escuro=x;tema()}}

// ---- versão nova e instalação
export const versao={nova:false};
// "Atualizar o app": busca o service worker novo, manda ele assumir e só então recarrega (página e app.js chegam juntos, da mesma versão).
export async function atualizar(){if(DEMO){location.reload();return true}try{const g=await navigator.serviceWorker?.getRegistration();if(g){await g.update();const w=g.installing||g.waiting;
  if(w)await new Promise((r,j)=>{const manda=()=>w.postMessage({ativar:'agora'});navigator.serviceWorker.addEventListener('controllerchange',r,{once:true});
   if(w.state=='installed')manda();else w.addEventListener('statechange',()=>{if(w.state=='installed')manda();if(w.state=='redundant')r()});setTimeout(()=>j(new Error('lento')),20000)})}}catch(e){if(e&&e.message=='lento')return false}location.reload();return true}
async function checar(){if(DEMO)return;try{const g=await fetch('./',{cache:'no-store'});if(!g.ok||g.headers.get('x-salvo'))return;const m=/name="versao" content="(\d+)"/.exec(await g.text());if(m&&+m[1]>V&&!versao.nova){versao.nova=true;mudou()}}catch{}}
export const instalar={pedir:null};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();instalar.pedir=e;mudou()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){checar();mudou()}});
setTimeout(checar,15000);
// Um service worker novo fica esperando. Esta página avisa a própria versão: ele só assume se for da mesma (senão espera o app fechar ou o botão "Atualizar").
if(!DEMO&&'serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').then(g=>{const pede=w=>{if(!w)return;const m=()=>w.state=='installed'&&w.postMessage({ativar:String(V)});m();w.addEventListener('statechange',m)};
 pede(g.waiting);pede(g.installing);g.addEventListener('updatefound',()=>pede(g.installing))}).catch(()=>{});
if(!DEMO&&(matchMedia('(display-mode: standalone)').matches||navigator.standalone))navigator.storage?.persist?.();
