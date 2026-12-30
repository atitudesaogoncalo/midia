// Partida do app: navegação, moldura (barra de baixo), porta de entrada e repintura quando os dados mudam.
import {$,store,ir,hoje} from './util.js';
import {E,assinar,mudou,selo,lider,pronto} from './dados.js';
import {iniciar} from './nuvem.js';
import {ic,toast} from './ui.js';
import './sistema.js';
import * as fluxo from './fluxos.js';
import * as push from './push.js';
import {noCulto} from './sistema.js';
import {voltou} from './telas/dia.js';
import * as porta from './telas/porta.js';
import * as inicio from './telas/inicio.js';
import * as escala from './telas/escala.js';
import * as evento from './telas/evento.js';
import * as recados from './telas/recados.js';
import * as conversa from './telas/conversa.js';
import * as chat from './telas/chat.js';
import * as guias from './telas/guias.js';
import * as guia from './telas/guia.js';
import * as perfil from './telas/perfil.js';
import * as equipe from './telas/equipe.js';
import * as admin from './telas/admin.js';
import * as jogo from './telas/jogo.js';
import * as loja from './telas/loja.js';
import {equipDe} from './jogo.js';

// Página guardada de uma versão com o script de outra (rede lenta no meio de uma atualização): recarrega uma vez para alinhar.
if(!DEMO)try{const vi=document.querySelector('meta[name=versao]');if(vi&&vi.content!=VERSAO&&!sessionStorage.getItem('midia.rv')){sessionStorage.setItem('midia.rv','1');location.reload()}else if(vi&&vi.content==VERSAO)sessionStorage.removeItem('midia.rv')}catch{}
const ROTAS={inicio,escala,ev:evento,chat,recados,conversa,guias,guia,perfil,equipe,admin,jogo,loja};
// Quatro destinos para todo mundo; quem lidera ganha a quinta aba (Admin). O Perfil fica no avatar do topo.
const ABAS=[['inicio','Início','casa'],['escala','Escala','agenda'],['recados','Recados','recado'],['guias','Guias','livro']],ADMIN=['admin','Admin','escudo'];
const ABA_DE={ev:'escala',chat:'escala',conversa:'recados',guia:'guias'};
let atual='',mod=null,args=[],html='',navHtml='';

const dec=x=>{try{return decodeURIComponent(x)}catch{return x}};
const rota=()=>{const[n,...a]=location.hash.slice(1).split('/').map(dec);return[ROTAS[n]?n:'inicio',a]};

function nav(n){const aba=ABA_DE[n]||n,s=Math.floor(+selo())||0;
 const x=(lider()?[...ABAS,ADMIN]:ABAS).map(([k,t,i])=>`<button data-aba="${k}" ${k==aba?'aria-current="page"':''}>${ic(i)}${t}${k=='recados'&&s?`<span class="selo" aria-label="${s} não lidos">${s>9?'9+':s}</span>`:''}</button>`).join('');if(x!=navHtml){navHtml=x;$('nav').innerHTML=x}}
$('nav').onclick=e=>{const b=e.target.closest('[data-aba]');if(!b)return;if(location.hash.slice(1)==b.dataset.aba)$('tela').scrollTo({top:0,behavior:'smooth'});else ir(b.dataset.aba)};

function pintar(){
 const dentro=pronto();store.set('dentro',E.fase=='dentro'?1:0);
 // Tema azul noite (enfeite da loja): troca a cor de destaque só no aparelho de quem está usando.
 const cor=dentro&&equipDe(E.eu).tema=='tema-noite'?'noite':'';if((document.documentElement.dataset.cor||'')!=cor){if(cor)document.documentElement.dataset.cor=cor;else delete document.documentElement.dataset.cor}
 porta.pintar();
 if(!dentro){html='';$('tela').innerHTML='';$('nav').hidden=true;$('rodape').hidden=true;atual='';return}
 const[n,a]=rota(),chave=n+'/'+a.join('/'),nova=chave!=atual,t=$('tela');
 // Se a pessoa está digitando na tela, não troca o HTML embaixo dela: só atualiza o que o módulo souber atualizar.
 const digitando=!nova&&document.activeElement&&(t.contains(document.activeElement)||$('rodape').contains(document.activeElement))&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)&&document.activeElement.type!='checkbox';   // caixa de marcar não é digitação
 if(mod&&nova&&mod.sair)mod.sair();
 mod=ROTAS[n];args=a;
 if(mod.guarda&&!mod.guarda(a)){location.replace('#inicio');return}
 if(digitando){html='';if(mod.atualizar)mod.atualizar(t,a)}
 else{const topo=nova?0:t.scrollTop,x=mod.tela(a),troca=nova||x!=html;
  // Só mexe na tela quando algo mudou de verdade: menos trabalho para o celular (e nada pisca nem perde a rolagem).
  if(troca){const abertos=nova?[]:[...t.querySelectorAll('details[open][id]')].map(d=>d.id);html=x;t.innerHTML=x;for(const i of abertos){const d=$(i);if(d)d.open=true}}
  t.classList.toggle('nova',nova);
  const r=mod.rodape?mod.rodape(a):'';$('rodape').hidden=!r;if(nova||!$('rodape').innerHTML)$('rodape').innerHTML=r;
  $('nav').hidden=!!mod.semNav;
  if(mod.ligar)mod.ligar(t,a,nova);
  if(troca&&!mod.rolagem)t.scrollTop=nova&&mod.inicioEm?mod.inicioEm(t,a,atual):topo}
 atual=chave;nav(n);noCulto();fluxo.congelar();fluxo.fichaPendente();push.conferir();push.esvaziar();
 $('previa').hidden=!E.previa;
 if(!DEMO&&'setAppBadge'in navigator){const s=selo();(s?navigator.setAppBadge(s):navigator.clearAppBadge()).catch(()=>{})}
}
// Cliques: cada tela declara suas ações em "ao" e os elementos apontam com data-a="nome".
// Depois de um toque que muda a tela, o segundo toque do dedo nervoso, no mesmo lugar, não acerta o que apareceu embaixo.
let trava=[0,0,0];const MUDAM=['vou','naovou','cheguei','naocheguei','celin','celvolta'];
$('app').addEventListener('click',e=>{if(performance.now()<trava[0]&&Math.hypot(e.clientX-trava[1],e.clientY-trava[2])<30){e.preventDefault();e.stopPropagation()}},true);
document.addEventListener('touchstart',()=>{},{passive:true});   // iPhone: sem isto, :active não acende
function clique(e){html='';const b=e.target.closest('[data-a]');if(!b||!mod||!mod.ao||!mod.ao[b.dataset.a])return;if(MUDAM.includes(b.dataset.a))trava=[performance.now()+450,e.clientX,e.clientY];
 if(b.tagName=='A'&&!('vai'in b.dataset))e.preventDefault();   // data-vai: faz a ação e segue o link
 try{const r=mod.ao[b.dataset.a](b,args,e);if(r&&r.catch)r.catch(x=>{console.warn(x);toast(x&&x.code=='permission-denied'?'Só a liderança faz isso. Se precisar, fale com a coordenação.':'Não deu certo. Confira a internet.')})}catch(x){console.error(x);toast('Algo deu errado nessa tela.')}}
$('tela').addEventListener('click',clique);$('rodape').addEventListener('click',clique);
$('tela').addEventListener('change',e=>{html='';const b=e.target.closest('[data-m]');if(b&&mod&&mod.muda&&mod.muda[b.dataset.m])mod.muda[b.dataset.m](b,args,e)});
$('previa').onclick=()=>{E.previa=false;mudou();ir('admin')};
addEventListener('hashchange',()=>{html='';pintar()});
// Repinta sem atrapalhar a mão: espera soltar o dedo, espera a rolagem parar e junta mudanças seguidas (no máximo 4 pinturas por segundo).
// Com a tela apagada ou o app atrás de outro, não pinta nada: ao voltar, pinta uma vez com tudo.
let dedo=0,rolou=-1e9,pintou=-1e9,espera=0,guardada=false;const ms=()=>performance.now();
function pede(){if(document.hidden&&atual){guardada=true;return}clearTimeout(espera);
 const t=ms(),f=Math.max(dedo&&t-dedo<4000?120:0,rolou+150-t,pintou+250-t);
 if(f>0&&atual&&pronto()){espera=setTimeout(pede,f);return}pintou=t;guardada=false;pintar()}
addEventListener('touchstart',()=>{dedo=ms()},{passive:true,capture:true});
addEventListener('touchend',e=>{if(!e.touches.length)dedo=0},{passive:true,capture:true});
addEventListener('touchcancel',()=>{dedo=0},{passive:true,capture:true});
$('tela').addEventListener('scroll',()=>{rolou=ms()},{passive:true});
$('app').addEventListener('click',()=>{pintou=rolou=-1e9},true);   // o que a pessoa acabou de tocar aparece na hora
assinar(pede);
document.addEventListener('visibilitychange',()=>{if(document.hidden)return;if(guardada)pede();setTimeout(voltou,400)});
setTimeout(voltou,2500);

addEventListener('error',e=>console.error('erro',e.message));
// Virou o dia com o app aberto: repinta para "hoje", "amanhã" e "em 2 dias" não ficarem errados.
let diaPintado=hoje().toDateString();setInterval(()=>{if(document.hidden)return;const d=hoje().toDateString();diaPintado=d;mudou()},60000);   // de minuto em minuto: o "Cheguei" e o "Enviar" aparecem na hora certa
iniciar();pintar();
// Se o banco não responder em 12 s (primeira vez sem internet), avisa em vez de ficar em "Abrindo...".
setTimeout(()=>{if(E.fase=='carregando'){E.fase='semrede';mudou()}else if(E.fase=='dentro'&&!pronto()){E.lento=true;mudou()}},12000);
