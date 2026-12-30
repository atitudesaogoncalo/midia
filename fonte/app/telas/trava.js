// Avisos obrigatórios: no celular, o app só abre com as notificações ligadas (decisão do Caio, 30/12/2026).
// Não tranca quando o problema não é da pessoa: sem internet, servidor fora, aparelho antigo que não recebe avisos, ou computador.
// A coordenação solta para todo mundo em Admin > Ajustes > Avisos obrigatórios (config/app.avisosLivres = true).
import {$,ios,instalado} from '../util.js';
import {E,pronto,mudou} from '../dados.js';
import {ic,toast} from '../ui.js';
import * as push from '../push.js';
import {sair} from '../fluxos.js';

export const PASSOS=l=>`<ol class="passos">${l.map(x=>`<li><span>${x}</span></li>`).join('')}</ol>`;
export const INSTALAR=['Abra este endereço no Safari.','Toque em Compartilhar (o quadrado com a seta). Se não aparecer, toque antes nos três pontinhos.','Escolha "Adicionar à Tela de Início".','Abra o app pelo ícone novo.'];
export const LIBERAR=ios?['Abra os Ajustes do iPhone.','Toque em Notificações.','Procure "Mídia SG" na lista e ative "Permitir Notificações".','Volte aqui e toque em "Já liberei".']:!instalado()?['Toque no símbolo à esquerda do endereço, no alto da tela.','Toque em Permissões e ative Notificações.','Volte aqui e toque em "Já liberei".']:['Segure o dedo no ícone do app e toque em "Informações do app".','Toque em Notificações e ative.','Volte aqui e toque em "Já liberei".'];
const TELA={
 desligado:()=>['Ligue os avisos para usar o app','Escala, mudança de horário e recado chegam por eles, mesmo com o app fechado.','<button class="bt p larga" id="tvl">Ligar avisos</button><p class="nota" style="margin-top:10px">O celular vai perguntar. Toque em Permitir.</p>'],
 negado:()=>['Os avisos estão bloqueados','O app só abre com eles ligados. Para liberar neste celular:',PASSOS(LIBERAR)+'<button class="bt p larga" id="tvr" style="margin-top:18px">Já liberei</button>'],
 instalar:()=>['Falta instalar o app','No iPhone, os avisos só chegam com o app na Tela de Início.',PASSOS(INSTALAR)+'<p class="nota" style="margin-top:14px">Já instalou? Feche esta página e abra pelo ícone.</p>']};
export const obrigatorio=()=>!DEMO&&E.config.avisosLivres!==true;
let pintado='';
// Devolve true quando está trancado.
export function pintar(){const d=$('trava'),s=pronto()&&E.cfgOk&&obrigatorio()&&push.celular&&navigator.onLine!==false&&!push.pendente()?push.estado():'',on=s in TELA;
 if(on&&pintado!=s){const[t,x,h]=TELA[s]();
  d.innerHTML=`<div class="pin"><span class="icone acc" style="width:56px;height:56px;border-radius:18px;margin-bottom:16px">${ic('sino','g')}</span><h1>${t}</h1><p class="mut" style="margin:6px 0 18px">${x}</p>${h}<button class="bt f larga" id="tvs" style="margin-top:10px">Sair da conta</button></div>`;
  $('tvs').onclick=()=>sair();
  if($('tvr'))$('tvr').onclick=()=>location.reload();
  if($('tvl'))$('tvl').onclick=async()=>{const b=$('tvl');b.disabled=true;b.textContent='Ligando...';let r;try{r=await push.ligar()}catch(e){console.warn(e);r='erro'}
   if(r=='ligado')toast('Avisos ligados neste celular');else if(r=='erro')toast(push.pendente()?'Permitido. A internet falhou, o app termina de ligar sozinho.':'Não deu para ligar. Confira a internet e tente de novo.');
   pintado='';mudou()}}
 pintado=on?s:'';d.hidden=!on;return on}
