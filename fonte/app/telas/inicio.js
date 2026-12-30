// Início: um cartão com a próxima coisa a fazer. No dia do culto, as metas da hora ficam logo embaixo, sem trocar de tela.
import {esc,store,hr,curto,longo,semana,mes3,faltam,relativo,primeiro,saudacao,fmt,plural,lista,ha,ir} from '../util.js';
import {E,T,EV,minhas,futuros,convite,resposta,respondi,quemServe,situacao,cobre,nomeDe,rotuloTimes,pendencias,recadosVisiveis,naoLi,briefNovo,capa,lider,metas,passo,acabou,funcaoNo,nomesFuncao,entregaDe,atalhos,celResp,temMaterial,noChat,chatNovas,chegou} from '../dados.js';
import {ic,avs,CHIP,sec,toast,euBt} from '../ui.js';
import {ganhoNovo,ultimoLanc} from '../jogo.js';
import {recusa} from './evento.js';
import {versao,atualizar} from '../sistema.js';
import * as push from '../push.js';
import * as dia from './dia.js';

const corEv=e=>e.times.length?T(e.times[0]).cor:'var(--acc)';
// Frase de baixo do cartão, quando não há nada para tocar.
function calma(e,n){if(n==0&&acabou(e)&&!chegou(e,E.eu.uid))return'O culto terminou. Obrigado por servir!';
 const M=n==0?metas(e):null;
 if(n==0&&chegou(e,E.eu.uid)){if(M.total&&M.feitas==M.total)return'Tudo entregue. Obrigado por servir!';
  return acabou(e)?'O seu material já foi. Obrigado!':'Tudo certo. Bom culto!'}
 return n==0?(([h,m])=>`O botão "Cheguei" abre às ${hr(`${Math.floor((h*60+m-90)/60)}:${String((h*60+m-90)%60).padStart(2,'0')}`)}.`)(e.ch.split(':').map(Number)):'Tudo certo com você.'}
function heroi(e){const cp=capa(),fundo=cp?` comfoto" style="--foto:url('${esc(cp)}');`:'" style="';
 if(!e)return`<div class="heroi" style="--c:var(--heroi-mut)"><div class="quando"><div><b>Nenhuma data sua por enquanto</b><span>Quando você entrar numa escala, ela aparece aqui.</span></div></div></div>`;
 const n=faltam(e.dt),resp=respondi(e),no=cobre(e,E.eu.uid),q=quemServe(e).filter(p=>p.id!=E.eu.uid&&situacao(e,p)!='nao'),nomes=q.slice(0,3).map(p=>primeiro(p.nome)),fn=nomesFuncao(funcaoNo(e,E.eu.uid)),cel=celResp(e)==E.eu.uid,p=passo(e),la=n==0&&chegou(e,E.eu.uid);
 // Perto do culto o que importa é a hora; longe dele, o dia.
 const [grande,a,b]=la?[hr(e.cu),e.nome,acabou(e)?'Já terminou':'Começo do culto']:n<=1?[hr(e.ch),'Chegada',`${e.nome}, ${hr(e.cu)}`]:[fmt(e.dt,{day:'2-digit'}),`${semana(e.dt)}, ${mes3(e.dt)}`,`${e.nome}, chegada ${hr(e.ch)}`];
 return`<div class="heroi${fundo}--c:${esc(corEv(e))}">
<a class="quando" href="#ev/${esc(e.id)}" aria-label="${esc(`${e.nome}, ${semana(e.dt)}, chegada ${hr(e.ch)}, culto ${hr(e.cu)}. Abrir`)}"><span class="rot"><b>${n==0||new Date().toDateString()==e.dt.toDateString()?'Hoje':n==1?'Amanhã':relativo(n)}</b>${resp&&!la?`<span class="simh">${ic('certo')}Confirmado</span>`:la?`<span class="simh">${ic('certo')}Você chegou</span>`:''}</span><span class="dia">${esc(grande)}</span><span class="oq"><b>${esc(a)}</b><span>${esc(b)}</span></span>${ic('seta')}</a>
${fn||cel?`<div class="papeis" id="hfunc">${fn?`<span>${ic('lista','p')}${esc(fn)}</span>`:''}${cel?`<span id="hcel">${ic('celular','p')}Celular da mídia</span>`:''}</div>`:''}
${n==0&&e.foco&&resp?`<p class="foco" id="hfoco"><small>Se só der para uma coisa</small>${esc(e.foco)}</p>`:q.length?`<div class="fila com">${avs(q,4)}<span class="peq">com ${esc(lista(nomes))}${q.length>3?` e mais ${q.length-3}`:''}</span></div>`:''}
${no&&!resp?`<span class="peq">${ic('troca','p')} Você entrou no lugar de ${esc(nomeDe(no)||'alguém que saiu do time')}.</span>`:''}
${p?dia.botao(e,p):`<p class="calma">${calma(e,n)}</p>`}
</div>`}
// Três portas do culto, só na véspera e no dia: conversa, briefing e envio.
function portas(e){const nv=noChat(e)?chatNovas(e):0,l=[];
 if(noChat(e))l.push(['chat/'+e.id,'recado','Conversa',nv?`<span class="selo">${nv>9?'9+':nv}</span>`:'']);
 if((e.brief.length||e.foco)&&(passo(e)||{}).k!='brief')l.push(['ev/'+e.id+'/brief','papel','Briefing',briefNovo(e)?'<i class="novo"></i>':'']);
 if(temMaterial(e)&&faltam(e.dt)<=0)l.push(['ev/'+e.id+'/material','enviar','Envio','']);
 return l.length?`<div class="portas">${l.map(([h,i,t,s])=>`<a href="#${esc(h)}">${ic(i)}<span>${t}</span>${s}</a>`).join('')}</div>`:''}
// Metas da hora: só a parte em que a pessoa está. A lista toda fica a um toque.
function metasHoje(e){const M=metas(e);if(!M.total||M.feitas==M.total)return'';
 const[hh,mm]=e.cu.split(':').map(Number),ini=new Date(e.dt);ini.setHours(hh,mm);
 // a parte certa é a da hora: quem não marcou "Antes" não fica preso nela durante o culto. O celular da mídia já tem o botão do cartão.
 const gs=M.grupos.map(g=>({...g,itens:g.itens.filter(i=>i.chave!='in'&&i.chave!='out')})),aberto=g=>g.itens.some(i=>!i.ok),de=acabou(e)?2:Date.now()>=ini?1:0,g=gs.slice(de).find(aberto)||gs.find(aberto);if(!g)return'';

 return`<div class="sec"><h2>O que fazer</h2><a href="#ev/${esc(e.id)}/checklist">Ver tudo</a></div>`+dia.lista(e,{...M,grupos:[g]})}
const TAREFA={
 brief:p=>({icone:'papel',cor:'acc',t:'Ler o briefing',s:`${semana(p.ev.dt)}, ${curto(p.ev.dt)}. ${p.ev.nome}`}),
 material:p=>({icone:'camera',cor:'acc',t:(t=>t.fotos&&t.videos?'Enviar fotos e vídeos':t.videos?'Enviar os vídeos':'Enviar as fotos')(entregaDe(p.ev,E.eu.uid)),s:`${p.ev.nome}, ${curto(p.ev.dt)}`}),
 ficha:()=>({icone:'pessoa',cor:'amb',t:'Completar o seu perfil',s:'Idade, célula e Instagram'}),
 celular:p=>({icone:'celular',cor:'acc',t:'Devolver o celular da mídia',s:`${p.ev.nome}, ${curto(p.ev.dt)}`}),
 aprovar:p=>({icone:'escudo',cor:'acc',t:`${p.n} ${plural(p.n,'cadastro','cadastros')} para aprovar`,s:'Toque para liberar o acesso'}),
 fechar:p=>({icone:'lista',cor:'amb',t:`${p.ev.nome}, ${curto(p.ev.dt)}`,s:p.texto})};
const vagas=l=>!l.length?'':sec('Quem pode?')+l.map(e=>`<div class="cartao" style="margin-bottom:8px"><a class="fila" href="#ev/${esc(e.id)}" style="text-decoration:none"><span class="data"><b>${fmt(e.dt,{day:'2-digit'})}</b><small>${mes3(e.dt)}</small></span><span class="cresce"><b>${esc(e.nome)}</b><br><small class="mut peq">${semana(e.dt)}, chegada ${hr(e.ch)}</small></span>${ic('seta')}</a><div style="margin-top:12px">${dia.botao(e,{k:'responder'})}</div></div>`).join('');
export function tela(){
 const eu=E.eu,l=minhas(),x=l.find(e=>!(faltam(e.dt)==0&&acabou(e)&&!passo(e)))||l[0],n=x?faltam(x.dt):9,vai=x&&resposta(x).vai===true,perto_=n<=1&&vai,cv=futuros().filter(convite),rec=recadosVisiveis()[0];
 // O que já está no cartão ou na lista de datas não se repete em "Precisa de você".
 const pp=x?passo(x):null,noCartao=p=>p.tipo=='confirmar'||(x&&p.ev&&p.ev.id==x.id&&(p.tipo=='brief'||(p.tipo=='material'&&pp&&pp.k=='enviar')||(p.tipo=='celular'&&pp&&pp.k=='celout'))),pend=pendencias().filter(p=>!noCartao(p)&&!(n==0&&vai&&(p.tipo=='ficha'||(p.tipo=='fechar'&&p.ev.id!=x.id))));
 let h=`<header class="topo"><div class="cresce">${n==0?'':`<p class="mut peq">${semana(new Date())}, ${longo(new Date())}</p>`}<h1>${saudacao()}, ${esc(primeiro(eu.nome))}</h1></div>${euBt()}</header>`;
 if(versao.nova)h+=`<button class="faixa neutra" data-a="atualizar">${ic('atualiza')}Tem versão nova. Toque para atualizar</button>`;
 h+=heroi(x);
 if(perto_||(x&&noChat(x)&&chatNovas(x)))h+=portas(x);
 const perto=cv.filter(e=>faltam(e.dt)<=7&&(!x||e.dt<x.dt)).slice(0,2);h+=vagas(perto);
 if(n==0&&vai)h+=metasHoje(x);
 if(pend.length)h+=sec('Precisa de você')+`<div class="lista">${pend.map(p=>{const t=TAREFA[p.tipo](p);return`<a class="lin" href="#${esc(p.rota)}"><span class="icone ${t.cor}">${ic(t.icone)}</span><span class="tx"><b>${esc(t.t)}</b><small>${esc(t.s)}</small></span>${ic('seta')}</a>`}).join('')}</div>`;
 // Avisos no celular: só para quem já disse que vai (ou lidera) e ainda não ligou.
 if(push.convidar()&&!(n==0&&vai&&chegou(x,eu.uid))&&(lider()||EV().some(e=>resposta(e).vai)))h+=push.estado()=='instalar'
  ?`<button class="cartao toque fila conv" data-a="instalar"><span class="icone acc">${ic('sino')}</span><span class="cresce"><b>Receber os avisos no iPhone</b><br><small class="mut peq">Ponha o app na Tela de Início</small></span>${ic('seta')}</button>`
  :`<div class="cartao fila conv"><span class="icone acc">${ic('sino')}</span><b class="cresce">Receber os avisos no celular?</b><button class="bt m p" data-a="avisos">Ligar</button><button class="ic" data-a="depois" aria-label="Agora não">${ic('x','p')}</button></div>`;
 if(rec&&(naoLi(rec)||n>0))h+=`<a class="cartao toque conv" href="#recados/mural" id="hmural"><span class="fila"><span class="icone ${naoLi(rec)?'acc':''}">${ic('megafone')}</span><span class="cresce"><b class="uma">${esc(rec.titulo)}</b><small class="mut peq uma">${esc(primeiro(rec.nome))}, ${ha(rec.criado)}</small></span>${ic('seta')}</span></a>`;
 // No dia do culto o Início para por aqui: as outras datas ficam na Escala.
 if(n>0&&l.some(e=>e.id!=x.id&&!acabou(e)))h+=sec('Suas próximas datas')+`<div class="lista">${l.filter(e=>e.id!=x.id&&!acabou(e)).slice(0,3).map(e=>`<div class="lin prox"><a href="#ev/${esc(e.id)}"><span class="data"><b>${fmt(e.dt,{day:'2-digit'})}</b><small>${mes3(e.dt)}</small></span><span class="tx"><b>${semana(e.dt)}, ${hr(e.ch)}</b><small>${esc(rotuloTimes(e))}</small></span></a>${respondi(e)?CHIP.sim():`<button class="bt m" data-a="vou" data-e="${esc(e.id)}">Eu vou</button>`}</div>`).join('')}</div>`;
 if(n>0)h+=vagas(cv.filter(e=>!perto.includes(e)).slice(0,2));
 // Jogo: por 48 horas depois de um lançamento novo, uma faixa discreta. Some ao tocar (e ao abrir o placar).
 const gn=ganhoNovo(store.get('jogo.visto',0));if(gn)h+=`<button class="faixa neutra" style="margin-top:10px" data-a="placar">${ic('trofeu')}<span class="cresce">Você ganhou ${gn} ${plural(gn,'ponto','pontos')}</span>${ic('seta','p')}</button>`;
 const at=atalhos();if(at.length)h+=`<div class="grade" style="margin-top:22px">${at.map(a=>`<a class="bt m" style="justify-content:flex-start" target="_blank" rel="noopener" href="${esc(a.url)}">${ic('link','p')}${esc(a.nome)}</a>`).join('')}</div>`;
 return h}
export const muda=dia.muda;
export const ao={...dia.ao,
 placar:()=>{store.set('jogo.visto',ultimoLanc());ir('jogo')},
 naovou:b=>recusa(EV().find(x=>x.id==b.dataset.e)),
 instalar:()=>ir('perfil/instalar'),
 avisos:async b=>{b.disabled=true;b.textContent='Ligando...';let r;try{r=await push.ligar()}catch(e){console.warn(e);r='erro'}
  if(r!='ligado')push.depois();toast(r=='ligado'?'Avisos ligados neste celular':r=='negado'?'O celular bloqueou. Veja como liberar no seu Perfil.':r=='erro'?'Não deu para ligar agora. Tente pelo seu Perfil.':'Tudo bem. Dá para ligar depois no seu Perfil.');ir('inicio')},
 depois:()=>{push.depois();ir('inicio')},
 atualizar:async()=>{if(await atualizar()===false)toast('A rede está lenta. Tente de novo daqui a pouco.')}};
