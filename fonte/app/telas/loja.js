// Loja do jogo: só enfeites para o perfil (borda da foto, nome, selo, cartão, tema e confete). Nada aqui muda a escala nem dá vantagem.
import {$,esc,plural,primeiro} from '../util.js';
import {E} from '../dados.js';
import {ic,av,nome,topo,folha,fechar,toast,confirmar} from '../ui.js';
import * as fluxo from '../fluxos.js';
import {ativo,ehJuiz,ITENS,item,saldo,tenho,equipDe} from '../jogo.js';

export const guarda=()=>ativo();
const GRUPOS=[['Bordas da foto',['anel']],['Nome e selo',['nome','selo']],['Extras',['fundo','tema','festa']]];
// comprar | falta | usar | uso
const estado=i=>equipDe(E.eu)[i.lugar]==i.id?'uso':tenho(i.id)?'usar':saldo(E.carteira)>=i.preco?'comprar':'falta';
// Prévia do enfeite na própria pessoa: a foto e o nome dela como ficariam com o item.
const eu=i=>({...E.eu,id:E.eu.uid,equip:{[i.lugar]:i.id}});
function previa(i,g=''){const p=eu(i);
 return i.lugar=='anel'?av(p,g):i.lugar=='nome'||i.lugar=='selo'?`<b class="pv-nome">${nome(p,primeiro(p.nome))}</b>`:
  i.lugar=='fundo'?`<span class="pv-fundo cartao fundo-grade">${g?av(E.eu)+`<b>${esc(primeiro(p.nome))}</b>`:''}</span>`:
  i.lugar=='tema'?`<span class="pv-tema"><i></i>${g?'<b class="bt p m">Confirmar presença</b>':''}</span>`:
  `<span class="pv-festa">${['#ff7500','#ffc400','#48a1b1','#c3260f','#ffc400','#48a1b1'].map((k,j)=>`<i style="--k:${k};--j:${j}"></i>`).join('')}</span>`}
function cartao(i){const s=estado(i),jz=ehJuiz(E.eu.uid);
 return`<button class="item ${s}" data-a="item" data-i="${esc(i.id)}"><span class="pv">${previa(i)}</span><b>${esc(i.nome)}</b><small>${s=='uso'?ic('certo','p')+'Em uso':s=='usar'?'Usar':s=='comprar'?'Comprar':`Faltam ${i.preco-saldo(E.carteira)}`}</small>${(s=='falta'||s=='comprar')&&!jz?`<span class="min mut">${i.preco} pontos</span>`:''}</button>`}
export function tela(){const jz=ehJuiz(E.eu.uid),sd=saldo(E.carteira);
 return topo('Loja',{volta:'jogo'})+`<div class="cartao fila entre"><span>${jz?'<b>Tudo liberado</b><p class="mut peq">Você é o juiz: usa qualquer enfeite.</p>':`<span class="mut peq">Seu saldo</span><br><b class="cond" style="font-size:28px;line-height:1.1" id="saldo">${sd}</b> <span class="mut peq">${plural(sd,'ponto','pontos')}</span>`}</span><span class="icone amb">${ic('sacola')}</span></div>`+
 GRUPOS.map(([t,ls])=>`<p class="mes">${t}</p><div class="grade">${ITENS.filter(i=>ls.includes(i.lugar)).map(cartao).join('')}</div>`).join('')+
 `<p class="nota" style="margin-top:16px;text-align:center">Só enfeite. O que você compra fica seu para sempre.</p>`}
// Folha do item: prévia grande e o botão do que dá para fazer agora.
function abrir(i){const s=estado(i),falta=i.preco-saldo(E.carteira);
 folha(i.nome,i.desc,`<div class="pv g">${previa(i,'g')}</div>`+
  (s=='comprar'?`<button class="bt p larga" id="lj">Comprar por ${i.preco} pontos</button>`:s=='falta'?`<p class="nota" style="text-align:center;margin:4px 0 8px">Custa ${i.preco} pontos. Faltam ${falta}.</p>`:
   s=='usar'?'<button class="bt p larga" id="lj">Usar</button>':'<p class="nota fila" style="justify-content:center;margin-bottom:8px">Em uso</p><button class="bt larga" id="lj">Tirar</button>'));
 const b=$('lj');if(!b)return;
 b.onclick=async()=>{const off=navigator.onLine===false;
  if(s=='comprar'){if(off){toast('Sem internet. Conecte para comprar.');return}
   if(!await confirmar(`Comprar ${i.nome} por ${i.preco} pontos?`,'Fica seu para sempre.',`Comprar por ${i.preco} pontos`,false))return;
   try{await fluxo.comprar(i);toast(`${i.nome} agora é seu`);abrir(i)}catch(x){console.warn(x);toast(x&&x.code=='permission-denied'?'Não deu para comprar. Confira o seu saldo.':'Não deu para comprar. Confira a internet.')}}
  else{fechar();fluxo.usar(i,s=='usar').then(()=>toast(s=='usar'?`${i.nome} em uso`:`${i.nome} guardado`)).catch(x=>{console.warn(x);toast('Não salvou. Confira a internet.')})}}}
export const ao={item:b=>{const i=item(b.dataset.i);if(i)abrir(i)}};
