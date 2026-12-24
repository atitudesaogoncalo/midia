// Recados: avisos do app (o que mudou para mim), conversa com a liderança e o mural.
import {$,esc,ha,curto,primeiro,plural,ir} from '../util.js';
import {E,T,ordem,lider,avisosNaoLidos,conversasNaoLidas,muralNovo,recadosVisiveis,naoLi,nomeDe,alvoRecado,leramRecado,podeConversar,num,meusChats,chatNovas,chatsNovos} from '../dados.js';
import {acoes} from '../nuvem.js';
import {ic,av,chip,chipTime,vazio,opcao,folha,fechar,cheia,toast,confirmar,euBt} from '../ui.js';
import * as fluxo from '../fluxos.js';

const ICONE={ausencia:['x','acc'],cobertura:['troca','amb'],lembrete:['relogio','amb'],convite:['megafone','amb'],escala:['agenda','ok'],brief:['papel','acc'],boasvindas:['coracao','ok'],recado:['megafone',''],jogo:['trofeu','amb']};
let lendo=false;
const selo=n=>{n=num(n);return n?`<span class="selo">${n>9?'9+':n}</span>`:''};
function avisos(){const l=E.avisos;if(!l.length)return vazio('sino','Nenhum aviso','Quando algo mudar na sua escala, aparece aqui.');
 return(avisosNaoLidos()?`<div class="fila entre" style="margin-bottom:4px"><span class="mut peq">${avisosNaoLidos()} não ${plural(avisosNaoLidos(),'lido','lidos')}</span><button class="lk peq" data-a="lertudo">Marcar tudo como lido</button></div>`:'')+
 `<div class="lista">${l.map(a=>{const[i,c]=Object.hasOwn(ICONE,a.tipo)?ICONE[a.tipo]:['sino',''];return`<button class="lin" data-a="aviso" data-id="${esc(a.id)}" style="align-items:flex-start"><span class="icone ${c}">${ic(i)}</span><span class="tx"><b style="${a.lido?'font-weight:500':''}">${esc(a.titulo)}</b>${a.texto?`<small>${esc(a.texto)}</small>`:''}<small class="min">${ha(a.criado)}${nomeDe(a.de)||a.deNome?' · '+esc(primeiro(nomeDe(a.de)||a.deNome)):''}</small></span>${a.lido?'':'<i class="ponto" style="--c:var(--acc);margin-top:6px;border-radius:50%"></i>'}</button>`}).join('')}</div>`}
// Conversas de evento em que eu sirvo ou lidero: só as que já têm mensagem ou são do culto mais próximo.
function eventos(){const l=meusChats().filter((e,i)=>e.chatN||i==0).slice(0,6);if(!l.length)return'';
 return`<div class="lista" style="margin-bottom:14px">${l.map(e=>{const u=e.chatUlt,nv=chatNovas(e);return`<a class="lin" href="#chat/${esc(e.id)}"><span class="icone ${nv?'acc':''}">${ic('agenda')}</span><span class="tx"><b>${esc(e.nome)}, ${curto(e.dt)}</b><small style="display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden">${u&&u.texto?esc((u.de==E.eu.uid?'Você':primeiro(nomeDe(u.de)||u.nome))+': '+u.texto):'Conversa de quem serve neste culto'}</small></span>${selo(nv)||ic('seta')}</a>`}).join('')}</div>`}
function conversas(){return eventos()+pessoais()}
function pessoais(){const eu=E.eu,L=lider();
 if(!L){const c=E.conversas[0];return`<a class="cartao toque fila" href="#conversa/${esc(eu.uid)}" style="text-decoration:none"><span class="icone acc">${ic('recado')}</span><div class="cresce"><b>Falar com a liderança</b><p class="mut peq">${c&&c.ultimo?esc((c.deUltimo==eu.uid?'Você: ':'')+c.ultimo):'Dúvida, aviso ou ideia: escreva aqui.'}</p></div>${selo(c&&c.nlVol)}${ic('seta')}</a><p class="nota" style="margin-top:10px">Quem lê: os líderes de time e a coordenação.</p>`}
 const l=E.conversas.filter(c=>c.uid!=eu.uid),minha=E.conversas.find(c=>c.uid==eu.uid);
 return`<div class="bts" style="margin-bottom:12px"><button class="bt m" data-a="nova">${ic('mais','p')}Nova conversa</button>${eu.papel=='lider'?`<a class="bt m" href="#conversa/${esc(eu.uid)}">Falar com a coordenação${selo(minha&&minha.nlVol)}</a>`:''}</div>`+
 (l.length?`<div class="lista">${l.map(c=>`<a class="lin" href="#conversa/${esc(c.uid)}">${av(c.uid)}<span class="tx"><b>${esc(nomeDe(c.uid)||c.nome||'Pessoa')}</b><small style="display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden">${esc((c.deUltimo==eu.uid?'Você: ':c.deUltimo&&c.deUltimo!=c.uid?primeiro(nomeDe(c.deUltimo))+': ':'')+(c.ultimo||''))}</small></span><span style="display:grid;justify-items:end;gap:4px"><small class="mut min">${ha(c.atualizado)}</small>${selo(c.nlLid)}</span></a>`).join('')}</div>`:vazio('recado','Nenhuma conversa ainda','Quando um voluntário escrever para a liderança, aparece aqui.'))}
function mural(){const l=recadosVisiveis(),L=lider();
 return(L?`<button class="bt m" data-a="novorecado" style="margin-bottom:12px">${ic('mais','p')}Novo recado</button>`:'')+
 (l.length?l.map(r=>`<article class="cartao" style="margin-bottom:10px${naoLi(r)?';border-color:var(--acc)':''}"><div class="fila">${r.fixo?`<span class="chip">${ic('fixo')}Fixado</span>`:''}${r.para&&r.para!='todos'?chipTime(r.para):''}<span class="cresce"></span><span class="mut min">${ha(r.criado)}</span></div><h3 style="margin-top:8px">${esc(r.titulo)}</h3><p style="margin-top:4px;white-space:pre-wrap;overflow-wrap:anywhere">${esc(r.texto)}</p><div class="fila entre" style="margin-top:10px"><span class="fila mut peq">${av(r.de,'p')}${esc(primeiro(nomeDe(r.de)||r.nome))}${L?` · visto por ${leramRecado(r)} de ${alvoRecado(r).length}`:''}</span>${L?`<span class="fila"><button class="lk peq" data-a="fixar" data-id="${esc(r.id)}">${r.fixo?'Desafixar':'Fixar'}</button><button class="lk peq" data-a="apagar" data-id="${esc(r.id)}">Apagar</button></span>`:''}</div></article>`).join(''):vazio('megafone','Mural vazio','Os recados da liderança para o time aparecem aqui.'))}
export function tela([aba]){const L=lider();aba=['conversas','mural'].includes(aba)?aba:'avisos';
 const n={avisos:avisosNaoLidos(),conversas:conversasNaoLidas()+chatsNovos(),mural:muralNovo()};
 return`<header class="topo"><h1>Recados</h1>${euBt()}</header><div class="seg" style="margin-bottom:16px">${[['avisos','Avisos'],['conversas','Conversas'],['mural','Mural']].map(([k,t])=>`<button data-a="aba" data-k="${esc(k)}" aria-pressed="${k==aba}">${t}${n[k]&&k!=aba?` <span class="selo" style="vertical-align:1px">${n[k]}</span>`:''}</button>`).join('')}</div>`+
 (aba=='avisos'?avisos():aba=='conversas'?conversas():mural())}
export function ligar(t,[aba]){if(aba=='mural'){const l=recadosVisiveis().filter(naoLi).map(r=>r.id);if(l.length&&!lendo){lendo=true;setTimeout(()=>{lendo=false;acoes.lerRecados(l).catch(()=>{})},1200)}}
 // limpa avisos lidos com mais de 30 dias
 const velhos=E.avisos.filter(a=>a.lido&&Date.now()-a.criado>30*864e5).map(a=>a.id);if(velhos.length)acoes.apagarAvisos(velhos).catch(()=>{})}
export const ao={
 aba:b=>ir(b.dataset.k=='avisos'?'recados':'recados/'+b.dataset.k),
 aviso:async b=>{const a=E.avisos.find(x=>x.id==b.dataset.id);if(!a)return;if(!a.lido)acoes.lerAvisos([a.id]).catch(()=>{});if(a.rota)ir(a.rota)},
 lertudo:()=>acoes.lerAvisos(E.avisos.filter(a=>!a.lido).map(a=>a.id)),
 nova:()=>{const c=folha('Nova conversa','Escolha com quem falar.',`<div>${E.gente.filter(p=>p.id!=E.eu.uid&&podeConversar(p.id)).map(p=>`<button class="lin" data-p="${esc(p.id)}">${av(p)}<span class="tx"><b>${esc(p.nome)}</b></span>${ic('seta')}</button>`).join('')}</div>`);
  c.onclick=e=>{const b=e.target.closest('[data-p]');if(b){fechar();ir('conversa/'+b.dataset.p)}}},
 novorecado:()=>{let para='todos',fixo=false;
  const c=cheia('Novo recado',`<label class="campo">Título<input id="rt" required maxlength="80" placeholder="Ex.: Oficina de edição na quinta"></label><label class="campo">Recado<textarea id="rx" required rows="5" maxlength="1500"></textarea></label><h3>Para quem</h3><div id="rp"></div><div id="rf" style="margin-top:8px"></div><p class="nota" style="margin-top:12px">Todo mundo que receber ganha um aviso no app.</p>`,
   async()=>{const d={titulo:$('rt').value.trim(),texto:$('rx').value.trim(),para,fixo};if(!d.titulo||!d.texto)throw{mensagem:'Escreva o título e o recado.'};await fluxo.publicarRecado(d);toast('Recado publicado')},'Publicar');
  const pt=()=>{$('rp').innerHTML=opcao({attrs:'data-k="todos"',titulo:'Todo o time de mídia',on:para=='todos',radio:true})+ordem().map(k=>opcao({attrs:`data-k="${esc(k)}"`,titulo:esc(T(k).nome),on:para==k,radio:true,antes:`<i class="ponto" style="--c:${esc(T(k).cor)}"></i>`})).join('');
   $('rf').innerHTML=opcao({attrs:'data-fx',titulo:'Fixar no topo do mural',on:fixo})};pt();
  $('rp').onclick=e=>{const b=e.target.closest('[data-k]');if(b){para=b.dataset.k;pt()}};$('rf').onclick=()=>{fixo=!fixo;pt()}},
 fixar:b=>{const r=E.recados.find(x=>x.id==b.dataset.id);return acoes.salvarRecado(r.id,{fixo:!r.fixo})},
 apagar:async b=>{if(await confirmar('Apagar este recado?','Ele some do mural de todo mundo.','Apagar recado'))await acoes.excluirRecado(b.dataset.id)}};
