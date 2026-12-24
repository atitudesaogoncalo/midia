// Guias: trilha de quem está chegando (com progresso), guia de bolso no dia do culto e os guias por assunto.
import {$,esc,store,faltam,plural,link,ir} from '../util.js';
import {E,lider,admin,minhas,resposta,checklist} from '../dados.js';
import {CATS,PADRAO} from '../guias.padrao.js';
import {acoes} from '../nuvem.js';
import {ic,vazio,sec,cheia,toast,confirmar,euBt} from '../ui.js';

let busca='';
// Guias valendo: os do app, trocados pelos do banco quando têm o mesmo id; mais os criados no banco. "oculto" esconde.
export function todos(){const m=new Map(PADRAO.map(g=>[g.id,g]));for(const g of E.guias)m.set(g.id,{...(m.get(g.id)||{}),...g});
 return[...m.values()].filter(g=>!g.oculto&&g.titulo&&(g.cat!='lider'||lider())).sort((a,b)=>(a.ordem||99)-(b.ordem||99)||String(a.titulo).localeCompare(b.titulo,'pt'))}
export const guiaDe=id=>todos().find(g=>g.id==id);
export const lido=id=>!!store.get('guia.'+id,0);
const tempo=g=>{const n=String(g.corpo||'').split(/\s+/).length;return n<60?'1 min':Math.round(n/90)+' min'};
const cartao=g=>`<a class="lin" href="#guia/${esc(g.id)}"><span class="icone ${lido(g.id)?'ok':''}">${ic(lido(g.id)?'certo':'papel')}</span><span class="tx"><b>${esc(g.titulo)}</b><small>${esc(g.resumo||'')}</small></span><small class="mut min" style="white-space:nowrap">${tempo(g)}</small></a>`;
export function tela(){const l=todos(),x=minhas()[0],hj=x&&faltam(x.dt)<=1&&resposta(x).vai!==false;
 let h=`<header class="topo"><h1>Guias</h1>${admin()?`<button class="bt m" data-a="novo">${ic('mais','p')}Novo</button>`:''}${euBt()}</header>
<label class="busca"><span class="mut">${ic('busca','p')}</span><input id="gb" type="search" placeholder="Buscar nos guias" value="${esc(busca)}" data-m="busca" autocomplete="off" aria-label="Buscar nos guias"></label><div id="gl">${corpo(l,x,hj)}</div>`;
 return h}
function corpo(l,x,hj){
 if(busca.trim()){const q=busca.trim().toLowerCase(),r=l.filter(g=>(g.titulo+' '+g.resumo+' '+g.corpo).toLowerCase().includes(q));
  return r.length?`<div class="lista" style="margin-top:14px">${r.map(cartao).join('')}</div>`:vazio('busca','Nada encontrado','Tente outra palavra.')}
 let h='';
 if(hj){const f=store.get('chk.'+x.id,[]),tot=checklist().flatMap(g=>g.itens),fe=tot.filter(i=>f.includes(i)).length;
  h+=`<a class="heroi" href="#ev/${esc(x.id)}/checklist" style="text-decoration:none;margin-top:14px;--c:var(--ok)"><span class="rot"><b>${faltam(x.dt)==0?'Você serve hoje':'Você serve amanhã'}</b></span><div class="quando"><div><b>Guia do dia</b><span>O roteiro do antes, durante e depois. ${fe} de ${tot.length} feitos.</span></div></div><div class="barra ok" style="background:#ffffff26"><i style="width:${tot.length?fe/tot.length*100:0}%"></i></div></a>`}
 const tr=l.filter(g=>g.cat=='comeco'),fe=tr.filter(g=>lido(g.id)).length,prox=tr.find(g=>!lido(g.id));
 if(tr.length&&prox)h+=`<div class="cartao" style="margin-top:14px"><div class="fila"><span class="icone acc">${ic('foguete')}</span><div class="cresce"><b>Começando no time</b><p class="mut peq">${fe} de ${tr.length} ${plural(tr.length,'passo','passos')} ${plural(fe,'feito','feitos')}</p></div></div><div class="barra" style="margin:12px 0"><i style="width:${fe/tr.length*100}%"></i></div><a class="bt p larga" href="#guia/${esc(prox.id)}">${fe?'Continuar':'Começar'}: ${esc(prox.titulo)}</a></div>`;
 for(const[k,nome,icone]of CATS){const g=l.filter(z=>z.cat==k);if(!g.length)continue;
  h+=sec(nome,k=='comeco'&&!prox?`<span class="chip ok">${ic('certo')}Trilha completa</span>`:'')+`<div class="lista">${g.map(cartao).join('')}</div>`}
 const o=l.filter(z=>!CATS.some(c=>c[0]==z.cat));if(o.length)h+=sec('Outros')+`<div class="lista">${o.map(cartao).join('')}</div>`;
 return h}
export const muda={};
export function ligar(t){const i=$('gb');if(i)i.oninput=()=>{busca=i.value;const l=todos(),x=minhas()[0];$('gl').innerHTML=corpo(l,x,x&&faltam(x.dt)<=1&&resposta(x).vai!==false)}}
export function atualizar(){const l=todos(),x=minhas()[0];if($('gl'))$('gl').innerHTML=corpo(l,x,x&&faltam(x.dt)<=1&&resposta(x).vai!==false)}
export const ao={novo:()=>editarGuia(null)};

// ---- editor da coordenação
export function editarGuia(g){const novo=!g;let cat=g?g.cat:'foto';
 cheia(novo?'Novo guia':'Editar guia',`<label class="campo">Título<input id="gt" required maxlength="60" value="${esc(g?g.titulo:'')}"></label>
<label class="campo">Resumo (uma linha)<input id="gr" maxlength="80" value="${esc(g?g.resumo||'':'')}"></label>
<label class="campo">Assunto<select id="gc">${CATS.map(([k,n])=>`<option value="${k}" ${k==cat?'selected':''}>${n}</option>`).join('')}</select></label>
<label class="campo">Ordem na lista<input id="go" type="number" inputmode="numeric" min="1" max="99" value="${esc(g?g.ordem||1:1)}"></label>
<label class="campo">Conteúdo<textarea id="gx" rows="12" maxlength="4000">${esc(g?g.corpo||'':'')}</textarea></label>
<div class="caixa dica" style="font-size:14px"><b>Como escrever</b><span>Uma coisa por linha. Comece a linha com:</span><span><b style="display:inline"># </b>para um título no meio</span><span><b style="display:inline">1. </b>para um passo numerado</span><span><b style="display:inline">+ </b>para "faça" e <b style="display:inline">- </b>para "evite"</span><span><b style="display:inline">! </b>para uma dica</span><span><b style="display:inline">&gt; </b>Nome | https://link para um botão de link</span><span><b style="display:inline">@ </b>https://link-da-foto.jpg | legenda para mostrar uma foto. Duas linhas seguidas ficam lado a lado (bom para "certo" e "evite").</span></div>
${novo?'':`<button class="bt perigo larga" type="button" id="gx2" style="margin-top:24px">${PADRAO.some(p=>p.id==g.id)?'Esconder este guia':'Excluir guia'}</button>`}`,
  async()=>{const d={titulo:$('gt').value.trim(),resumo:$('gr').value.trim(),cat:$('gc').value,ordem:+$('go').value||1,corpo:$('gx').value.trim(),oculto:false};
   if(!d.titulo||!d.corpo)throw{mensagem:'Escreva o título e o conteúdo.'};
   const id=g?g.id:'g'+Date.now().toString(36);await acoes.salvarGuia(id,d);toast('Guia salvo');if(novo)ir('guia/'+id)});
 if($('gx2'))$('gx2').onclick=async()=>{$('cheia').close();const pad=PADRAO.some(p=>p.id==g.id);
  if(await confirmar(pad?'Esconder este guia?':'Excluir este guia?',pad?'Ele some para todo mundo. Dá para trazer de volta na Área de admin.':'Não dá para desfazer.',pad?'Esconder':'Excluir')){
   try{await(pad?acoes.salvarGuia(g.id,{oculto:true}):acoes.excluirGuia(g.id));toast(pad?'Guia escondido':'Guia excluído');ir('guias')}catch(x){toast('Não salvou. Confira a internet.')}}}}
