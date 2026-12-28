// Início: responde em 3 segundos "quando eu sirvo e o que falta eu fazer".
import {esc,store,hr,curto,longo,semana,mes3,faltam,relativo,primeiro,saudacao,fmt,hoje,plural,lista,ha,ir} from '../util.js';
import {E,T,EV,minhas,futuros,convite,resposta,respondi,quemServe,situacao,cobre,nomeDe,rotuloTimes,pendencias,selo,recadosVisiveis,briefNovo,capa,meusTimes,doTime,lideresDoTime,lider,metas,funcaoNo,nomesFuncao,entregaDe,atalhos,celResp,materialPendente,temMaterial,chatNovas,horaDeChegar,chegou} from '../dados.js';
import {ic,avs,chip,CHIP,sec,toast,feito,euBt,festejar} from '../ui.js';
import {ganhoNovo,ultimoLanc} from '../jogo.js';
import * as fluxo from '../fluxos.js';
import {recusa} from './evento.js';
import {versao,atualizar} from '../sistema.js';
import * as push from '../push.js';

const corEv=e=>e.times.length?T(e.times[0]).cor:'var(--acc)';
function heroi(e){const cp=capa(),fundo=cp?` comfoto" style="--foto:url('${esc(cp)}');`:'" style="';
 if(!e)return`<div class="heroi" style="--c:var(--heroi-mut)"><span class="rot">Sua próxima escala</span><div class="quando"><div><b>Sem data marcada</b><span>Quando você for escalado, aparece aqui.</span></div></div><a class="bt" href="#escala">Ver a escala</a></div>`;
 const n=faltam(e.dt),r=resposta(e),resp=respondi(e),no=cobre(e,E.eu.uid),q=quemServe(e).filter(p=>p.id!=E.eu.uid&&situacao(e,p)!='nao'),nomes=q.slice(0,3).map(p=>primeiro(p.nome)),nv=chatNovas(e),veio=chegou(e,E.eu.uid);
 return`<div class="heroi${fundo}--c:${esc(corEv(e))}">
<span class="rot"><b>${n==0?'Você serve hoje':n==1?'Você serve amanhã':'Você serve'}</b>${n>1?`<span aria-hidden="true">·</span>${relativo(n).toLowerCase()}`:''}</span>
<a class="quando" href="#ev/${esc(e.id)}" style="text-decoration:none"><span class="dia">${fmt(e.dt,{day:'2-digit'})}</span><div><b>${semana(e.dt)}</b><span>${fmt(e.dt,{month:'long'})}, ${esc(e.nome.toLowerCase())}</span></div></a>
<div class="det"><span>${ic('relogio','p')}Chegada <b>${hr(e.ch)}</b></span><span>${ic('camera','p')}Culto <b>${hr(e.cu)}</b></span><span>${esc(rotuloTimes(e))}</span></div>
${(fn=>fn?`<span class="fila" id="hfunc">${ic('lista','p')}<span>Sua função: <b>${esc(fn)}</b></span></span>`:r.vai!==false&&n<=6&&!lider()?`<span class="peq" id="hfunc" style="color:var(--heroi-mut)">O líder ainda vai dizer a sua função.</span>`:'')(nomesFuncao(funcaoNo(e,E.eu.uid)))}
${celResp(e)==E.eu.uid?`<span class="fila" id="hcel">${ic('celular','p')}<span>Você cuida do <b>celular da mídia</b></span></span>`:''}
${q.length?`<div class="fila">${avs(q,4)}<span class="peq" style="color:var(--heroi-mut)">com ${esc(lista(nomes))}${q.length>3?` e mais ${q.length-3}`:''}</span></div>`:''}
${no&&!resp?`<span class="peq">${ic('troca','p')} Você entrou no lugar de ${esc(nomeDe(no)||'alguém que saiu do time')}.</span>`:''}
${nv?`<a class="peq fila" href="#chat/${esc(e.id)}" style="color:inherit">${ic('recado','p')}<span><b>${nv} ${plural(nv,'mensagem nova','mensagens novas')}</b> na conversa deste culto</span></a>`:''}
${resp&&horaDeChegar(e)&&!veio?`<div class="bts"><button class="bt p" data-a="cheguei" data-e="${esc(e.id)}">Cheguei</button></div>`:resp?`<div class="fila entre">${veio?chip('Você chegou','ok','certo'):CHIP.sim()}${n==0?'':briefNovo(e)?`<a class="bt m p" href="#ev/${esc(e.id)}/brief">Ler o briefing</a>`:`<a class="bt m" href="#ev/${esc(e.id)}">Ver detalhes</a>`}</div>`
 :`<div class="bts"><button class="bt p" data-a="vou" data-e="${esc(e.id)}">Confirmar presença</button><button class="bt" data-a="naovou" data-e="${esc(e.id)}">Não posso ir</button></div>`}
</div>`}
const TAREFA={
 confirmar:p=>({icone:'relogio',cor:'amb',t:'Confirmar presença',s:`${semana(p.ev.dt)}, ${curto(p.ev.dt)}. ${rotuloTimes(p.ev)}`}),
 brief:p=>({icone:'papel',cor:'acc',t:'Ler o briefing',s:`${semana(p.ev.dt)}, ${curto(p.ev.dt)}. ${p.ev.nome}`}),
 material:p=>({icone:'camera',cor:'acc',t:(t=>t.fotos&&t.videos?'Enviar fotos e vídeos':t.videos?'Enviar os vídeos':'Enviar as fotos')(entregaDe(p.ev,E.eu.uid)),s:`${p.ev.nome} de ${curto(p.ev.dt)}`}),
 ficha:()=>({icone:'pessoa',cor:'amb',t:'Completar o seu perfil',s:'Idade, célula e Instagram'}),
 celular:p=>({icone:'celular',cor:'acc',t:'Fazer o check-out do celular',s:`${p.ev.nome} de ${curto(p.ev.dt)}`}),
 perfil:()=>({icone:'pessoa',cor:'',t:'Dizer o que você faz',s:'Fotografia, stories ou os dois'}),
 funcoes:p=>({icone:'lista',cor:'acc',t:'Definir quem faz o quê',s:`${semana(p.ev.dt)}, ${curto(p.ev.dt)}. ${rotuloTimes(p.ev)}`}),
 aprovar:p=>({icone:'escudo',cor:'acc',t:`${p.n} ${plural(p.n,'cadastro','cadastros')} para aprovar`,s:'Área de admin'}),
 cobrar:p=>({icone:'sino',cor:'amb',t:`${p.n} ${plural(p.n,'pessoa','pessoas')} sem responder`,s:`${semana(p.ev.dt)}, ${curto(p.ev.dt)}. ${rotuloTimes(p.ev)}`})};
function hojeBloco(e){const M=metas(e),fe=M.feitas;
 return sec('Para o culto de hoje')+`<div class="grade">
<a class="bloco" href="#ev/${esc(e.id)}/checklist" style="text-decoration:none"><span class="icone ok">${ic('lista')}</span><b>O que fazer</b><small>${fe} de ${M.total} metas</small><div class="barra ok"><i style="width:${M.total?fe/M.total*100:0}%"></i></div></a>
<a class="bloco" href="#ev/${esc(e.id)}/brief" style="text-decoration:none"><span class="icone acc">${ic('papel')}</span><b>Briefing</b><small>${e.brief.length?`${e.brief.length} ${plural(e.brief.length,'ponto','pontos')}`:'Ainda não saiu'}</small></a>
${temMaterial(e)?`<a class="bloco" href="#ev/${esc(e.id)}/material" style="text-decoration:none"><span class="icone amb">${ic('camera')}</span><b>Enviar material</b><small>${materialPendente(e)?'Falta enviar':'Tudo enviado'}</small></a>`:''}
${celResp(e)==E.eu.uid?`<a class="bloco" href="#ev/${esc(e.id)}" style="text-decoration:none"><span class="icone ${e.cel.out?'ok':'amb'}">${ic('celular')}</span><b>Celular da mídia</b><small>${e.cel.out?'Devolvido':e.cel.in?'Falta o check-out':'Falta o check-in'}</small></a>`:''}
<a class="bloco" href="#guias" style="text-decoration:none"><span class="icone">${ic('livro')}</span><b>Guias</b><small>Fotografia e stories</small></a></div>`}
const vagas=l=>!l.length?'':sec('Vagas abertas')+l.map(e=>`<div class="cartao" style="margin-bottom:8px"><div class="fila"><span class="data"><b>${fmt(e.dt,{day:'2-digit'})}</b><small>${mes3(e.dt)}</small></span><div class="cresce"><b>${esc(e.nome)}</b><p class="mut peq">${semana(e.dt)}, chegada ${hr(e.ch)}. Para todos os times.</p></div></div><div class="bts" style="margin-top:12px"><button class="bt p m" data-a="vou" data-e="${esc(e.id)}">Eu posso</button><button class="bt m" data-a="naovou" data-e="${esc(e.id)}">Não posso ir</button><a class="bt f m" href="#ev/${esc(e.id)}">Detalhes</a></div></div>`).join('');
export function tela(){
 const eu=E.eu,l=minhas(),x=l[0],pend=pendencias().filter(p=>!(x&&(p.tipo=='confirmar'||p.tipo=='brief')&&p.ev.id==x.id)),cv=futuros().filter(convite),s=selo(),rec=recadosVisiveis()[0],tk=meusTimes()[0];
 let h=`<header class="topo"><div class="cresce"><p class="mut peq">${semana(new Date())}, ${longo(new Date())}</p><h1>${saudacao()}, ${esc(primeiro(eu.nome))}</h1></div>${euBt()}</header>`;
 if(versao.nova)h+=`<button class="faixa neutra" data-a="atualizar">${ic('atualiza')}Tem versão nova do app. Toque para atualizar</button>`;
 h+=heroi(x);
 // convocação geral desta semana, antes da minha próxima escala: sobe para logo abaixo do cartão
 const perto=cv.filter(e=>faltam(e.dt)<=7&&(!x||e.dt<x.dt)).slice(0,2);h+=vagas(perto);
 if(x&&faltam(x.dt)==0&&resposta(x).vai)h+=hojeBloco(x);
 // "Tudo em dia" só quando é verdade: com o cartão de cima esperando resposta (ou briefing), ele já é a pendência.
 const depois=l.filter(e=>!respondi(e)).length,topoPede=perto.length>0||(x&&(!respondi(x)||briefNovo(x)));
 if(pend.length)h+=sec(`Precisa de você (${pend.length})`)+`<div class="lista">${pend.map(p=>{const t=TAREFA[p.tipo](p);return`<a class="lin" href="#${esc(p.rota)}"><span class="icone ${t.cor}">${ic(t.icone)}</span><span class="tx"><b>${esc(t.t)}</b><small>${esc(t.s)}</small></span>${ic('seta')}</a>`}).join('')}</div>`;
 else if(!topoPede)h+=depois?`<a class="cartao toque fila" href="#escala" style="text-decoration:none;margin-top:10px"><span class="icone">${ic('agenda')}</span><div class="cresce"><b>Nada para agora</b><p class="mut peq">${depois} ${plural(depois,'data mais para a frente espera','datas mais para a frente esperam')} a sua resposta.</p></div>${ic('seta')}</a>`
  :`<div class="cartao fila" style="margin-top:10px"><span class="icone ok">${ic('certo')}</span><div><b>Tudo em dia</b><p class="mut peq">Nada pendente com você agora.</p></div></div>`;
 if(rec)h+=sec('Mural',`<a href="#recados/mural">Ver todos</a>`)+`<a class="cartao toque" href="#recados/mural" style="text-decoration:none"><div class="fila">${rec.fixo?ic('fixo','p'):''}<b class="cresce">${esc(rec.titulo)}</b><span class="mut min">${ha(rec.criado)}</span></div><p class="mut peq" style="margin-top:4px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(rec.texto)}</p><p class="min mut" style="margin-top:8px">${esc(primeiro(rec.nome))}</p></a>`;
 if(l.length>1)h+=sec('Próximas escalas',`<a href="#escala">Ver a escala</a>`)+`<div class="lista">${l.slice(1,4).map(e=>`<a class="lin" href="#ev/${esc(e.id)}"><span class="data"><b>${fmt(e.dt,{day:'2-digit'})}</b><small>${mes3(e.dt)}</small></span><span class="tx"><b>${semana(e.dt)}, ${hr(e.ch)}</b><small>${esc(e.nome)}. ${esc(rotuloTimes(e))}</small></span>${respondi(e)?CHIP.sim():CHIP.espera()}</a>`).join('')}</div>`;
 h+=vagas(cv.filter(e=>!perto.includes(e)).slice(0,2));
 if(push.convidar()&&(lider()||EV().some(e=>resposta(e).vai)))h+=`<div class="cartao" style="margin-top:10px"><div class="fila"><span class="icone acc">${ic('sino')}</span><div class="cresce"><b>Quer ser avisado no celular?</b><p class="mut peq">Escala nova, mudança de horário e recado da liderança chegam como notificação.</p></div></div><div class="bts" style="margin-top:12px"><button class="bt p" data-a="avisos">Ligar avisos</button><button class="bt" data-a="depois">Agora não</button></div></div>`;
 // Jogo: por 48 horas depois de um lançamento novo, uma faixa discreta. Some ao tocar (e ao abrir o placar).
 const gn=ganhoNovo(store.get('jogo.visto',0));if(gn)h+=`<button class="faixa neutra" data-a="placar">${ic('trofeu')}<span class="cresce">Você ganhou ${gn} ${plural(gn,'ponto','pontos')}. Ver o placar</span>${ic('seta','p')}</button>`;
 if(tk){const g=doTime(tk),ld=lideresDoTime(tk).map(nomeDe).filter(Boolean);
  h+=sec('Seu time',`<a href="#equipe">Ver a equipe</a>`)+`<a class="cartao toque fila" href="#equipe" style="text-decoration:none">${avs(g,5)}<div class="cresce"><b>${esc(T(tk).nome)}</b><p class="mut peq">${g.length} ${plural(g.length,'pessoa','pessoas')}${ld.length?`. Líder: ${esc(lista(ld.map(primeiro)))}`:''}</p></div>${ic('seta')}</a>`}
 const at=atalhos(),atl=(href,icone,t,ext)=>`<a class="bt m" style="justify-content:flex-start" ${ext?'target="_blank" rel="noopener"':''} href="${esc(href)}">${ic(icone,'p')}${esc(t)}</a>`;
 h+=sec('Atalhos')+`<div class="grade">${eu.papel=='admin'?'':atl('#conversa/'+eu.uid,'recado',eu.papel=='lider'?'Falar com a coordenação':'Falar com a liderança')}${atl('#guias','livro','Guias do time')}${at.map(a=>atl(a.url,'link',a.nome,true)).join('')}</div>`;
 return h}
export const ao={
 vou:b=>{const e=EV().find(x=>x.id==b.dataset.e);feito(fluxo.confirmar(e),`Presença confirmada: ${semana(e.dt).toLowerCase()}, ${curto(e.dt)}, chegada ${hr(e.ch)}`);festejar()},
 placar:()=>{store.set('jogo.visto',ultimoLanc());ir('jogo')},
 naovou:b=>recusa(EV().find(x=>x.id==b.dataset.e)),
 cheguei:b=>feito(fluxo.cheguei(EV().find(x=>x.id==b.dataset.e)),'Chegada marcada. Bom culto!'),
 avisos:async b=>{b.disabled=true;b.textContent='Ligando...';let r;try{r=await push.ligar()}catch(e){console.warn(e);r='erro'}
  if(r!='ligado')push.depois();toast(r=='ligado'?'Notificações ligadas. Dá para testar no seu Perfil.':r=='negado'?'O celular bloqueou as notificações. Veja como liberar no seu Perfil.':r=='erro'?'Não deu para ligar agora. Tente pelo seu Perfil.':'Tudo bem. Dá para ligar depois no seu Perfil.');ir('inicio')},
 depois:()=>{push.depois();ir('inicio')},
 atualizar:async()=>{if(await atualizar()===false)toast('A rede está lenta. Tente de novo daqui a pouco.')}};
