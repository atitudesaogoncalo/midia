// Celular da mídia: o líder escolhe quem cuida em cada culto; a pessoa faz check-in quando pega e check-out quando devolve.
import {$,esc,hora,curto,semana,faltam,primeiro} from '../util.js';
import {EV,nomeDe,pessoa,lider,quemServe,situacao,lideresDe,celResp,ultimoCel,E} from '../dados.js';
import {ic,av,opcao,folha,fechar,feito,toast} from '../ui.js';
import * as fluxo from '../fluxos.js';

const nm=u=>esc(primeiro(nomeDe(u)||'Alguém'));
export function cartao(e){const n=faltam(e.dt),c=e.cel,r=celResp(e),L=lider(),eu=r==E.eu.uid;
 if(!r&&!c.in&&(!L||n<0))return'';
 if(!r&&!c.in)return`<div class="cartao fila" id="celcard" style="margin-top:10px"><span class="icone amb">${ic('celular')}</span><div class="cresce"><b>Celular da mídia</b><p class="mut peq">${c.resp?`${nm(c.resp)} não vai mais. Escolha outra pessoa.`:'Falta escolher quem cuida neste culto.'}</p></div><button class="bt m p" data-a="celdef">Escolher</button></div>`;
 const quem=c.resp==E.eu.uid?'você':nm(c.resp),pode=(eu||L)&&n<=0&&n>=-7;
 const [cor,txt]=c.out?['ok',`Check-out às ${hora(c.out)}. Devolvido por ${quem}.`]:c.in?['amb',`Com ${quem} desde ${hora(c.in)}.`]:['',eu?(n>0?'É com você neste culto. O check-in abre no dia.':'É com você hoje. Faça o check-in quando pegar o celular.'):`Quem cuida neste culto: ${quem}.`];
 return`<div class="cartao" id="celcard" style="margin-top:10px"><div class="fila"><span class="icone ${cor}">${ic('celular')}</span><div class="cresce"><b>Celular da mídia</b><p class="mut peq">${txt}</p>${c.out&&c.obs?`<p class="peq" style="margin-top:4px">Recado: ${esc(c.obs)}</p>`:''}</div>${L&&!c.in&&n>=0?'<button class="lk peq" data-a="celdef">Trocar</button>':pode&&c.in?`<button class="lk peq" data-a="celvolta">Desfazer</button>`:''}</div>
${pode&&!c.out?`<button class="bt larga ${eu?'p':''}" data-a="${c.in?'celout':'celin'}" style="margin-top:12px">${c.in?'Fazer check-out':'Fazer check-in'}${eu?'':` por ${nm(c.resp)}`}</button>`:''}</div>`}

export function escolher(e){const ids=[...new Set([...quemServe(e).filter(p=>p.id&&situacao(e,p)!='nao').map(p=>p.id),...lideresDe(e),E.eu.uid])].filter(u=>pessoa(u)&&!(e.r[u]&&e.r[u].vai===false)),at=celResp(e);
 const c=folha('Quem cuida do celular?',`${e.nome}, ${semana(e.dt).toLowerCase()} ${curto(e.dt)}. A pessoa faz o check-in quando pegar e o check-out quando devolver.`,
  `<div class="rolavel" style="margin-top:8px">${ids.map(u=>opcao({attrs:`data-u="${esc(u)}"`,titulo:u==E.eu.uid?'Eu mesmo':esc(nomeDe(u)),on:u==at,radio:true,antes:av(u,'p')})).join('')}</div>`,'Cancelar');
 c.onclick=x=>{const b=x.target.closest('[data-u]');if(!b)return;fechar();feito(fluxo.definirCelular(e,b.dataset.u),b.dataset.u==E.eu.uid?'O celular fica com você neste culto':`${primeiro(nomeDe(b.dataset.u))} vai receber o aviso`)}}
export function saida(e){folha('Check-out do celular','Já devolveu? Se tiver algo para contar, a liderança recebe.',`<form id="cof"><label class="campo">Recado (opcional)<textarea id="coo" rows="2" maxlength="200" placeholder="Ex.: bateria fraca, ficou no armário"></textarea></label><button class="bt p larga" style="margin-top:14px">Devolvi o celular</button></form>`,'Cancelar');
 $('cof').onsubmit=x=>{x.preventDefault();const o=$('coo').value;fechar();feito(fluxo.celOut(e,o),'Check-out feito. Obrigado por cuidar!')}}
export const entrada=e=>{if(faltam(e.dt)>0){toast('O check-in abre no dia do culto.');return}feito(fluxo.celIn(e),'Check-in feito. O celular está com você.')};
// Admin: onde o celular está agora e as últimas passagens.
export function historico(){const l=EV().filter(e=>e.cel.in).reverse().slice(0,12);
 folha('Celular da mídia','Últimos check-ins e check-outs.',l.length?`<div class="lista">${l.map(e=>`<a class="lin" href="#ev/${esc(e.id)}">${av(e.cel.resp,'p')}<span class="tx"><b>${esc(nomeDe(e.cel.resp)||'Alguém')}</b><small>${curto(e.dt)}, ${esc(e.nome)}. Check-in ${hora(e.cel.in)}, ${e.cel.out?`check-out ${hora(e.cel.out)}`:'sem check-out'}.${e.cel.obs?' '+esc(e.cel.obs):''}</small></span></a>`).join('')}</div>`:'<p class="mut peq">Ninguém fez check-in ainda.</p>')}
export function resumo(){const e=ultimoCel();if(!e)return['','Nenhum check-in ainda'];
 return e.cel.out?['ok',`Devolvido por ${nm(e.cel.resp)}, ${curto(e.dt)} às ${hora(e.cel.out)}`]:['amb',`Com ${nm(e.cel.resp)} desde ${curto(e.dt)}, ${hora(e.cel.in)}`]}
