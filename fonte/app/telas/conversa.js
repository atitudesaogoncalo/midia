// Conversa de um voluntário com a liderança. O endereço leva o uid do dono da conversa.
import {$,esc,hora,curto,primeiro} from '../util.js';
import {E,lider,nomeDe,pessoa,podeConversar,reservada} from '../dados.js';
import {acoes} from '../nuvem.js';
import {ic,av,toast} from '../ui.js';
import * as fluxo from '../fluxos.js';

export const semNav=true,rolagem=true;
export const guarda=([u])=>!!E.eu&&podeConversar(u);
const lista=u=>{const l=E.msgs[u]||[];let d='',h='';
 for(const m of l){const dia=new Date(m.criado).toDateString();if(dia!=d){d=dia;h+=`<span class="dia-msg">${dia==new Date().toDateString()?'Hoje':curto(new Date(m.criado))}</span>`}
  const meu=m.de==E.eu.uid;h+=`<div class="bolha ${meu?'eu':''}">${!meu&&(lider()||m.de!=u)?`<b>${esc(primeiro(nomeDe(m.de)||m.nome))}</b>`:''}${esc(m.texto)}<small>${hora(m.criado)}</small></div>`}
 return h||`<div class="vazio" style="align-self:center"><span class="icone">${ic('recado')}</span><b>${u==E.eu.uid?'Fale com a liderança':'Comece a conversa'}</b><span>${u==E.eu.uid?(reservada(u)?'Assunto de liderança. Só a coordenação lê.':'Dúvida, aviso ou ideia. Os líderes de time e a coordenação leem.'):'A pessoa recebe a mensagem aqui no app.'}</span></div>`};
export function tela([u]){const meu=u==E.eu.uid,p=pessoa(u);
 return`<header class="topo" style="position:sticky;top:0;background:var(--bg);z-index:2;margin:-4px 0 8px;padding:4px 0"><a class="volta" href="#recados/conversas" aria-label="Voltar">${ic('volta')}</a>${meu?`<span class="icone acc">${ic('gente')}</span>`:av(u)}<div class="cresce"><b>${meu?(reservada(u)?'Coordenação da mídia':'Liderança da mídia'):esc(p?p.nome:'Pessoa')}</b><p class="mut min">${reservada(u)?'Só a coordenação lê':meu?'Líderes de time e coordenação leem':'Conversa com a liderança'}</p></div></header><div class="msgs" id="msgs">${lista(u)}</div>`}
export const rodape=()=>`<form class="escreve" id="escreve"><textarea id="msgtx" rows="1" maxlength="1000" placeholder="Escreva uma mensagem" aria-label="Mensagem"></textarea><button aria-label="Enviar">${ic('enviar')}</button></form>`;
const fim=()=>{const t=$('tela');t.scrollTop=t.scrollHeight};
let n=-1;
export function ligar(t,[u],nova){acoes.abrirConversa(u);
 const c=E.conversas.find(x=>x.uid==u);if(c&&(u==E.eu.uid?c.nlVol:c.nlLid))acoes.lerConversa(u).catch(()=>{});
 const l=(E.msgs[u]||[]).length;if(nova||l!=n){n=l;fim()}
 const f=$('escreve');if(f&&!f.dataset.on){f.dataset.on=1;const tx=$('msgtx');
  const envia=async()=>{const v=tx.value.trim();if(!v)return;tx.value='';tx.style.height='';try{await fluxo.mensagem(u,v)}catch(e){console.warn(e);tx.value=v;toast('Não enviou. Confira a internet.')}};
  f.onsubmit=e=>{e.preventDefault();envia()};
  tx.oninput=()=>{tx.style.height='auto';tx.style.height=Math.min(tx.scrollHeight,120)+'px'}}}
export function atualizar(t,[u]){const l=(E.msgs[u]||[]).length;$('msgs').innerHTML=lista(u);if(l!=n){n=l;fim()}
 const c=E.conversas.find(x=>x.uid==u);if(c&&(u==E.eu.uid?c.nlVol:c.nlLid))acoes.lerConversa(u).catch(()=>{})}
export function sair(){acoes.fecharConversa();n=-1;const f=$('rodape');f.innerHTML='';f.hidden=true}
