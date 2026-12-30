// Conversa de um evento: quem serve naquele culto e a liderança, todos no mesmo lugar. Endereço: #chat/<id do evento>.
import {$,esc,hora,curto,faltam,primeiro,lista as juntar} from '../util.js';
import {E,ev,lider,admin,nomeDe,quemServe,situacao,noChat,chatAberto,chatVisto,resposta} from '../dados.js';
import {acoes} from '../nuvem.js';
import {ic,nome,folha,fechar,toast,confirmar} from '../ui.js';
import * as fluxo from '../fluxos.js';

export const semNav=true,rolagem=true;
export const guarda=([id])=>{const e=ev(id);return!!E.eu&&!!e&&noChat(e)};
const gente=e=>quemServe(e).filter(p=>p.id&&situacao(e,p)!='nao');
function msgs(e){const l=E.chat[e.id]||[];let d='',h='';
 for(const m of l){const dia=new Date(m.criado).toDateString();if(dia!=d){d=dia;h+=`<span class="dia-msg">${dia==new Date().toDateString()?'Hoje':curto(new Date(m.criado))}</span>`}
  const meu=m.de==E.eu.uid;
  h+=`<button type="button" data-a="msg" data-m="${esc(m.id)}" class="bolha ${meu?'eu':''}">${meu?'':`<b>${nome(m.de,primeiro(nomeDe(m.de)||m.nome||'Alguém'))}</b>`}${esc(m.texto)}<small>${hora(m.criado)}</small></button>`}
 return h||`<div class="vazio" style="align-self:center"><span class="icone">${ic('recado')}</span><b>Combinem por aqui</b><span>Quem serve neste culto e a liderança leem.</span></div>`}
export function tela([id]){const e=ev(id),g=gente(e),mudo=!!resposta(e).silencio,nomes=g.filter(p=>p.id!=E.eu.uid).slice(0,3).map(p=>primeiro(p.nome));
 return`<header class="topo" style="position:sticky;top:0;background:var(--bg);z-index:2;margin:-4px 0 8px;padding:4px 0"><a class="volta" href="#ev/${esc(e.id)}" aria-label="Voltar para o evento">${ic('volta')}</a><div class="cresce" style="min-width:0"><b>${esc(e.nome)}, ${curto(e.dt)}</b><p class="mut min" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${nomes.length?`Com ${esc(juntar(nomes))}${g.length-1>3?` e mais ${g.length-1-3}`:''} e a liderança`:'Quem serve neste culto e a liderança'}</p></div><button class="bt m" data-a="silencio" aria-pressed="${mudo}" aria-label="${mudo?'Voltar a receber notificações desta conversa':'Silenciar as notificações desta conversa'}">${ic(mudo?'sinooff':'sino','p')}</button></header><div class="msgs" id="msgs">${msgs(e)}</div>${chatAberto(e)?'':'<p class="nota" style="text-align:center;margin-top:12px">Conversa encerrada: o culto já passou.</p>'}`}
const PRONTAS=['Estou a caminho','Vou atrasar uns 10 min','Já estou na igreja'];
export const rodape=([id])=>{const e=ev(id);return e&&chatAberto(e)?`${faltam(e.dt)==0?`<div class="prontas" id="prontas">${PRONTAS.map(t=>`<button type="button" class="chip" data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div>`:''}<form class="escreve" id="escreve"><textarea id="msgtx" rows="1" maxlength="1000" placeholder="Mensagem" aria-label="Mensagem"></textarea><button aria-label="Enviar">${ic('enviar')}</button></form>`:''};
const fim=()=>{const t=$('tela');t.scrollTop=t.scrollHeight};
// Quem está lendo mensagens antigas não é puxado para o fim quando chega uma nova.
const noFim=()=>{const t=$('tela');return t.scrollHeight-t.scrollTop-t.clientHeight<120};
const minha=id=>{const l=E.chat[id]||[];return!!l.length&&l[l.length-1].de==E.eu.uid};
let n=-1,colado=true;
const desce=(id,nova)=>{const l=(E.chat[id]||[]).length;if(!nova&&l==n)return;const veio=l>n&&n>=0;n=l;if(nova||colado||minha(id))fim();else if(veio)toast('Mensagem nova no fim da conversa')};
// Teclado abriu ou fechou: a última mensagem continua à vista (vale para as duas conversas).
addEventListener('resize',()=>{if($('escreve')&&$('msgs')&&colado)fim()});
$('tela').addEventListener('scroll',()=>{if($('msgs'))colado=noFim()},{passive:true});
export function ligar(t,[id],nova){const e=ev(id);acoes.abrirChat(id);chatVisto(e);
 desce(id,nova);
 const f=$('escreve');if(f&&!f.dataset.on){f.dataset.on=1;const tx=$('msgtx');
  const envia=async()=>{const v=tx.value.trim();if(!v)return;tx.value='';tx.style.height='';try{await fluxo.chat(ev(id),v)}catch(x){console.warn(x);tx.value=v;toast('Não enviou. Confira a internet.')}};
  f.onsubmit=x=>{x.preventDefault();envia()};
  if($('prontas'))$('prontas').onclick=x=>{const b=x.target.closest('[data-t]');if(!b)return;const l=[...$('prontas').children];l.forEach(z=>z.disabled=true);fluxo.chat(ev(id),b.dataset.t).catch(()=>{b.dataset.falhou=1;toast('Não enviou. Confira a internet.')}).finally(()=>setTimeout(()=>l.forEach(z=>{if(z!=b||b.dataset.falhou){z.disabled=false;delete z.dataset.falhou}}),1500))};
  tx.oninput=()=>{tx.style.height='auto';tx.style.height=Math.min(tx.scrollHeight,120)+'px'}}}
export function atualizar(t,[id]){const e=ev(id);if(!e)return;$('msgs').innerHTML=msgs(e);chatVisto(e);desce(id,false)}
export function sair(){acoes.fecharChat();n=-1;colado=true;const f=$('rodape');f.innerHTML='';f.hidden=true}
export const ao={
 silencio:(b,[id])=>{const e=ev(id),s=!resposta(e).silencio;fluxo.silenciar(e,s).then(()=>toast(s?'Conversa silenciada. Você continua vendo as mensagens aqui.':'Notificações desta conversa ligadas')).catch(()=>toast('Não salvou. Confira a internet.'))},
 // Tocar numa mensagem minha (ou em qualquer uma, se eu lidero) abre a opção de apagar.
 msg:(b,[id])=>{const m=(E.chat[id]||[]).find(x=>x.id==b.dataset.m);if(!m)return;const meu=m.de==E.eu.uid,apaga=meu||lider(),pede=!meu&&!admin();
  folha(meu?'Sua mensagem':`Mensagem de ${primeiro(nomeDe(m.de)||m.nome||'alguém')}`,'',`<p style="white-space:pre-wrap;overflow-wrap:anywhere;margin:4px 0 14px">${esc(m.texto)}</p>${apaga?'<button class="bt perigo larga" id="capaga">Apagar para todos</button>':''}${pede?'<button class="bt larga" id="colha" style="margin-top:8px">Pedir para a coordenação olhar</button><p class="nota" style="margin-top:8px">Só a coordenação fica sabendo que você pediu.</p>':''}`);
  if($('colha'))$('colha').onclick=()=>{fechar();fluxo.olhar(ev(id),m).then(()=>toast('A coordenação foi avisada')).catch(()=>toast('Não enviou. Confira a internet.'))};
  if($('capaga'))$('capaga').onclick=async()=>{if(await confirmar('Apagar esta mensagem?','Ela some para todo mundo da conversa. Não dá para desfazer.','Apagar')){acoes.apagarChat(id,m.id).then(()=>toast('Mensagem apagada')).catch(()=>toast('Não apagou. Confira a internet.'))}}}};
