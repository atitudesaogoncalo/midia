// Celular da mídia: o líder escolhe quem cuida em cada culto; a pessoa faz check-in quando pega e check-out quando devolve.
import {$,esc,hora,curto,faltam,primeiro} from '../util.js';
import {EV,nomeDe,lider,celResp,ultimoCel,E} from '../dados.js';
import {ic,av,folha,fechar,feito,toast} from '../ui.js';
import * as fluxo from '../fluxos.js';

const nm=u=>esc(primeiro(nomeDe(u)||'Alguém'));
export function cartao(e){const n=faltam(e.dt),c=e.cel,r=celResp(e),L=lider(),eu=r==E.eu.uid;
 // antes do dia, quem cuida já aparece na lista da equipe
 if(!r&&!c.in||n>0)return'';
 const quem=c.resp==E.eu.uid?'você':nm(c.resp),pode=(eu||L)&&n<=0&&n>=-7;
 const [cor,txt]=c.out?['ok',`Devolvido por ${quem} às ${hora(c.out)}.`]:c.in?['amb',`Com ${quem} desde ${hora(c.in)}.`]:['',eu?'É com você hoje.':`É com ${quem}.`];
 return`<div class="cartao" id="celcard" style="margin-top:10px"><div class="fila"><span class="icone ${cor}">${ic('celular')}</span><div class="cresce"><b>Celular da mídia</b><p class="mut peq">${txt}</p>${c.out&&c.obs?`<p class="peq" style="margin-top:4px">Recado: ${esc(c.obs)}</p>`:''}</div>${pode&&c.in?`<button class="lk peq" data-a="celvolta">Desfazer</button>`:''}</div>
${pode&&!c.out?`<button class="bt larga ${eu&&!c.in?'e':''}" data-a="${c.in?'celout':'celin'}" style="margin-top:12px">${eu?(c.in?'Devolvi o celular':'Peguei o celular'):`${nm(c.resp)} ${c.in?'devolveu':'pegou'} o celular`}</button>`:''}</div>`}

export function saida(e){folha('Devolver o celular','',`<form id="cof"><label class="campo">Recado (opcional)<textarea id="coo" rows="2" maxlength="200" placeholder="Ex.: bateria fraca, ficou no armário"></textarea></label><button class="bt p larga" style="margin-top:14px">Devolvi o celular</button></form>`,'Cancelar');
 $('cof').onsubmit=x=>{x.preventDefault();const o=$('coo').value;fechar();feito(fluxo.celOut(e,o),'Celular devolvido. Obrigado!')}}
export const entrada=e=>{if(faltam(e.dt)>0){toast('Dá para marcar no dia do culto.');return}feito(fluxo.celIn(e),'')};
// Admin: onde o celular está agora e as últimas passagens.
export function historico(){const l=EV().filter(e=>e.cel.in).reverse().slice(0,12);
 folha('Celular da mídia','',l.length?`<div class="lista">${l.map(e=>`<a class="lin" href="#ev/${esc(e.id)}">${av(e.cel.resp,'p')}<span class="tx"><b>${esc(nomeDe(e.cel.resp)||'Alguém')}</b><small>${curto(e.dt)}, ${esc(e.nome)}. Pegou ${hora(e.cel.in)}, ${e.cel.out?`devolveu ${hora(e.cel.out)}`:'não devolveu'}.${e.cel.obs?' '+esc(e.cel.obs):''}</small></span></a>`).join('')}</div>`:'<p class="mut peq">Nenhum registro ainda.</p>')}
export function resumo(){const e=ultimoCel();if(!e)return['','Nenhum registro'];
 return e.cel.out?['ok',`Devolvido por ${nm(e.cel.resp)}, ${curto(e.dt)} às ${hora(e.cel.out)}`]:['amb',`Com ${nm(e.cel.resp)} desde ${curto(e.dt)}, ${hora(e.cel.in)}`]}
