// Notificações no celular (Web Push). O envio passa pelo servidor da mídia na Cloudflare (fonte/servidor/worker.js).
// Aqui: ligar e desligar neste aparelho, e pedir ao servidor que avise as pessoas quando algo acontece.
import {E} from './dados.js';
import {acoes} from './nuvem.js';
import {store,ios,instalado} from './util.js';
// Celular de verdade (no computador os avisos são opcionais).
export const celular=ios||/Android/i.test(navigator.userAgent);
export const SERVIDOR=DEMO?'':'https://avisos.midia-saogoncalo.workers.dev';
const b64u=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const deb64u=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');return Uint8Array.from(atob(s+'='.repeat((4-s.length%4)%4)),c=>c.charCodeAt(0))};
const suporta=()=>'serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window;
// Como estão as notificações NESTE aparelho:
// 'ligado' | 'desligado' | 'instalar' (iPhone: só funciona com o app na tela de início) | 'negado' (bloqueado no celular) | 'sem' (navegador não recebe)
export function estado(){if(DEMO)return store.get('push.on',0)?'ligado':'desligado';if(!suporta())return ios&&!instalado()?'instalar':'sem';
 if(Notification.permission=='denied')return'negado';
 return Notification.permission=='granted'&&store.get('push.on',0)?'ligado':'desligado'}
const prazo=()=>AbortSignal.timeout?AbortSignal.timeout(15000):undefined;
async function chama(rota,corpo){if(DEMO)return{ok:true};const t=await acoes.token();if(!t)throw new Error('login');
 // keepalive: o pedido termina de sair mesmo se a pessoa fechar o app logo depois de tocar
 const r=await fetch(SERVIDOR+rota,{method:'POST',keepalive:true,signal:prazo(),headers:{authorization:'Bearer '+t,'content-type':'application/json'},body:JSON.stringify(corpo)});
 if(!r.ok)throw Object.assign(new Error('push '+r.status),{status:r.status});return r.json()}
async function registrar(){if(DEMO)return;const reg=await navigator.serviceWorker.ready,{chave}=await(await fetch(SERVIDOR+'/chave',{signal:prazo()})).json();
 let sub=await reg.pushManager.getSubscription();
 // assinatura feita com outra chave de servidor não serve mais: refaz
 if(sub&&sub.options&&sub.options.applicationServerKey&&b64u(sub.options.applicationServerKey)!=chave){await sub.unsubscribe();sub=null}
 if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:deb64u(chave)});
 await chama('/assinar',{sub:sub.toJSON()});store.set('push.on',1);store.del('push.falta');store.set('push.sinc',Date.now())}
// A pessoa permitiu, mas o registro falhou (rede ou servidor): não é culpa dela. O app tenta de novo sozinho, a cada 3 minutos.
export const pendente=()=>!DEMO&&suporta()&&Notification.permission=='granted'&&store.get('push.falta',0)>0;
let refaz=0;
// Ligar: precisa nascer de um toque da pessoa (o celular só mostra o pedido de permissão assim).
export async function ligar(){if(DEMO){store.set('push.on',1);return'ligado'}if(!suporta())return estado();
 const p=await Notification.requestPermission();if(p!='granted')return estado();
 // no máximo 20 s: se o aparelho travar no registro, a pessoa entra e o app termina depois (pendente)
 try{await Promise.race([registrar(),new Promise((_,n)=>setTimeout(()=>n(new Error('demorou')),20000))])}catch(e){store.set('push.falta',Date.now());throw e}return'ligado'}
export async function desligar(){store.set('push.on',0);if(DEMO)return;
 try{const reg=await navigator.serviceWorker.ready,sub=await reg.pushManager.getSubscription();if(sub){await chama('/sair',{endpoint:sub.endpoint}).catch(()=>{});await sub.unsubscribe()}}catch(e){console.warn('push',e)}}
// Uma vez por dia, com as notificações ligadas, confere se o registro deste aparelho continua valendo (o celular troca de tempos em tempos).
export function conferir(){if(pendente()&&navigator.onLine!==false&&Date.now()-refaz>18e4){refaz=Date.now();registrar().catch(e=>console.warn('push',e));return}
 if(estado()!='ligado'||Date.now()-store.get('push.sinc',0)<20*36e5||navigator.onLine===false)return;
 store.set('push.sinc',Date.now());registrar().catch(e=>console.warn('push',e))}
// Convite do Início: aparece para quem ainda não ligou, e some por 3 semanas quando a pessoa toca em "Agora não".
export const convidar=()=>['desligado','instalar'].includes(estado())&&Date.now()-store.get('push.depois',0)>21*864e5;
export const depois=()=>store.set('push.depois',Date.now());
// Teste: o servidor espera 10 segundos antes de enviar, para dar tempo de fechar o app e ver a notificação chegar com ele fechado.
export const ESPERA=10;
export const teste=()=>chama('/enviar',{para:[E.eu.uid],titulo:'Funcionou!',texto:'É assim que os avisos da mídia chegam neste celular.',rota:'perfil',espera:ESPERA});

// ---- pedir ao servidor que avise as pessoas
// Os pedidos entram numa fila guardada no aparelho: sem internet, saem quando a rede voltar (até 6 horas depois; mais velho que isso não avisa mais).
const fila=()=>store.get('push.fila',[]);
let n=0,rodando=false,espera=0;
export function enviar(avisos){if(DEMO||!E.eu)return;const g={};
 for(const a of avisos){if(!a||!a.para||a.para==E.eu.uid||!a.titulo)continue;const k=a.titulo+'\n'+(a.texto||'')+'\n'+(a.rota||'');
  (g[k]=g[k]||{titulo:a.titulo,texto:a.texto||'',rota:a.rota||'',para:[]}).para.push(a.para)}
 const l=fila();
 for(const x of Object.values(g)){const para=[...new Set(x.para)];for(let i=0;i<para.length;i+=4)l.push({...x,para:para.slice(i,i+4),em:Date.now(),id:Date.now()+'.'+(++n)})}
 store.set('push.fila',l.slice(-80));esvaziar()}
// Envia na hora, pessoa por pessoa, e conta quem não tem nenhum celular com os avisos ligados. Rede ruim: vai para a fila.
export async function agora(avisos){if(DEMO||!E.eu)return[];const sem=[];
 await Promise.all(avisos.slice(0,12).map(async a=>{try{const r=await chama('/enviar',{para:[a.para],titulo:a.titulo,texto:a.texto||'',rota:a.rota||''});if(r&&r.semAparelho)sem.push(a.para)}catch(e){console.warn('push',e);enviar([a])}}));
 enviar(avisos.slice(12));return sem}
export async function esvaziar(){if(rodando||navigator.onLine===false||!E.eu||Date.now()<espera||!fila().length)return;rodando=true;
 try{for(;;){const l=fila();if(!l.length)break;
   const x=l.find(i=>Date.now()-i.em<6*36e5);if(!x){store.set('push.fila',[]);break}
   try{await chama('/enviar',{para:x.para,titulo:x.titulo,texto:x.texto,rota:x.rota})}
   catch(e){if(!e.status||e.status>=500||e.status==429){espera=Date.now()+60000;break}}   // rede, servidor ou limite: espera 1 minuto e tenta de novo. Outro erro: descarta.
   store.set('push.fila',fila().filter(i=>i.id!=x.id))}}
 finally{rodando=false}}
addEventListener('online',()=>esvaziar());
