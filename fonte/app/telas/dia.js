// O dia do culto: a próxima coisa a fazer (um botão só, que muda sozinho) e as metas.
// Usado no Início e na tela do culto, para ser a mesma coisa nos dois lugares.
import {$,esc,store,hr,curto,semana,faltam,plural,ir} from '../util.js';
import {E,ev,metas,passo,acabou,meuEv,resposta,albumDe,nomeDaPasta,pastaUnica,materialPendente,entregaDe} from '../dados.js';
import {ic,folha,fechar,toast,feito,festejar} from '../ui.js';
import * as fluxo from '../fluxos.js';
import * as celular from './celular.js';

const LR='https://lightroom.adobe.com/launchlr';
const toque=()=>{try{navigator.vibrate&&navigator.vibrate(12)}catch{}};
// ---- o próximo passo, em botão. p = {k,...} de dados.passo()
export function botao(e,p){if(!p)return'';const d=`data-e="${esc(e.id)}"`;
 if(p.k=='responder')return`<div class="bts"><button class="bt p" data-a="vou" ${d}>${meuEv(e)?'Eu vou':'Eu posso'}</button><button class="bt" data-a="naovou" ${d}>Não posso</button></div>`;
 if(p.k=='brief')return`<a class="bt p larga" href="#ev/${esc(e.id)}/brief">Ler o briefing</a>`;
 if(p.k=='cheguei')return`<button class="bt p larga" data-a="cheguei" ${d}>Cheguei</button>`;
 if(p.k=='celin')return`<button class="bt p larga" data-a="celin" ${d}>${ic('celular','p')}Peguei o celular</button>`;
 if(p.k=='celout')return`<button class="bt p larga" data-a="celout" ${d}>${ic('celular','p')}Devolvi o celular</button>`;
 if(p.k=='enviar')return`<a class="bt p larga" href="#ev/${esc(e.id)}/material">${ic('enviar','p')}${p.fotos&&p.videos?'Enviar fotos e vídeos':p.videos?'Enviar os vídeos':'Enviar as fotos'}</a>`;
 return''}

// ---- metas
const marca=(e,i)=>i.chave=='in'||i.chave=='out'?`data-m="cel" data-k="${i.chave}"`:i.chave?`data-m="ent" data-k="${i.chave}"`:`data-m="chk" value="${esc(i.x)}"`;
export function placar(e,M=metas(e)){const fim=M.total>0&&M.feitas==M.total;
 return`<div class="placarm ${fim?'fim':''}" id="placarm"><div class="fila entre"><p><b id="chkn">${M.feitas}</b> de ${M.total} metas</p></div><div class="segs" aria-hidden="true">${'<i class="s"></i>'.repeat(M.feitas)}${'<i></i>'.repeat(M.total-M.feitas)}</div></div>`}
export function lista(e,M=metas(e)){
 return`<div id="metas" data-e="${esc(e.id)}">`+placar(e,M)+M.grupos.map(g=>`<h3 class="gmeta">${esc(g.grupo)}</h3><div class="metas ${g.entrega?'ent':''}">${g.itens.map(i=>`<label class="meta"><input type="checkbox" data-e="${esc(e.id)}" ${marca(e,i)} ${i.ok?'checked':''}><i class="cx">${ic('certo')}</i>${i.num&&g.entrega?`<b class="n">${i.num}</b>`:''}<span><b>${esc(g.entrega&&i.num?i.resto:i.txt)}</b>${i.prazo?`<small>${esc(i.prazo)}</small>`:''}</span></label>`).join('')}</div>`).join('')+'</div>'}
const cultoDe=(b,a)=>ev(b.dataset.e||(a&&a[0]));
const desfaz=b=>()=>{b.checked=!b.checked;toast('Não salvou. Confira a internet.')};
export const muda={
 cel:(b,a)=>{const e=cultoDe(b,a),k=b.dataset.k;if(faltam(e.dt)>0){toast('Dá para marcar no dia do culto.');b.checked=false;return}
  toque();(b.checked?(k=='in'?fluxo.celIn(e):fluxo.celOut(e)):fluxo.celDesfaz(k=='in'?{...e,cel:{...e.cel,out:0}}:e)).catch(desfaz(b))},
 ent:(b,a)=>{toque();fluxo.material(cultoDe(b,a),b.dataset.k,b.checked).catch(desfaz(b))},
 chk:(b,a)=>{const id=cultoDe(b,a).id,f=new Set(store.get('chk.'+id,[]));b.checked?f.add(b.value):f.delete(b.value);store.set('chk.'+id,[...f]);toque();
  // A tela pode estar mostrando só a parte da hora: a conta vem da lista inteira, não do que está na tela.
  b.closest('.meta').classList.toggle('bateu',b.checked);const M=metas(ev(id)),fe=M.feitas;$('chkn').textContent=fe;
  document.querySelectorAll('#placarm .segs i').forEach((x,i)=>x.classList.toggle('s',i<fe));$('placarm').classList.toggle('fim',fe==M.total);
  if(fe==M.total)festejar();
  // acabou a parte da hora (ou a lista): dá tempo de ver o "feito" e troca para a próxima
  if(b.checked&&[...b.closest('#metas').querySelectorAll('.meta input')].every(x=>x.checked))setTimeout(()=>dispatchEvent(new HashChangeEvent('hashchange')),500)}};

// ---- ações do dia (as mesmas no Início e na tela do culto)
export const ao={
 vou:(b,a)=>{const e=cultoDe(b,a);toque();feito(fluxo.confirmar(e),`Confirmado: ${semana(e.dt).toLowerCase()}, ${curto(e.dt)}, chegada ${hr(e.ch)}`);festejar()},
 cheguei:(b,a)=>{toque();feito(fluxo.cheguei(cultoDe(b,a)),'')},
 naocheguei:(b,a)=>feito(fluxo.cheguei(cultoDe(b,a),false),''),
 celin:(b,a)=>{toque();celular.entrada(cultoDe(b,a))},
 celout:(b,a)=>celular.saida(cultoDe(b,a)),
 // Um toque só: copia o nome do álbum (ou da pasta) e abre o Lightroom (ou o Drive). O link segue o caminho normal do celular.
 abrir:(b,a)=>{const e=cultoDe(b,a),k=b.dataset.envio,n=nomeEnvio(e,k);store.set('foi',{id:e.id,k,em:Date.now()});copia(n).then(ok=>toast(ok?`Nome copiado: ${n}`:'Copie o nome pelo botão ao lado dele.'))},
 copiar:async b=>toast(await copia(b.dataset.t)?'Nome copiado':'Não deu para copiar. Segure o dedo no nome para selecionar.')};
const copia=t=>{try{return navigator.clipboard.writeText(t).then(()=>true,()=>false)}catch{return Promise.resolve(false)}};
export const nomeEnvio=(e,k)=>k=='fotos'?albumDe(e):nomeDaPasta(e,E.eu.nome);
export const linkEnvio=(e,k)=>k=='fotos'?LR:e.drive;

// Voltou do Lightroom ou do Drive: pergunta uma vez se terminou, em vez de deixar a pessoa procurar onde marcar.
export function voltou(){const f=store.get('foi',null);if(!f||!E.eu||document.hidden)return;const e=ev(f.id),t=Date.now()-f.em;
 if(!e||t>6*36e5||resposta(e)[f.k]){store.del('foi');return}
 if(faltam(e.dt)==0&&!acabou(e)){store.del('foi');return}
 if(t<15000||$('folha').open||$('cheia').open)return;
 store.del('foi');const v=f.k=='videos';
 folha(v?'Subiu todos os vídeos?':'Subiu todas as fotos?','',`<button class="bt p larga" id="foisim">Sim, já enviei</button>`,'Ainda não');
 $('foisim').onclick=()=>{fechar();toque();feito(fluxo.material(e,f.k,true),'Anotado. Obrigado!')}}
