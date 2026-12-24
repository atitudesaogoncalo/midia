// Regras de negócio: o que acontece quando alguém confirma, avisa que não vai, publica um recado etc.
// Cada fluxo grava no banco (nuvem.js) e dispara os avisos para quem precisa saber.
import {E,EV,lider,lideresDe,coordenacao,nomeDe,quemServe,faltaResponder,situacao,doTime,T,resposta,cobre} from './dados.js';
import {acoes} from './nuvem.js';
import * as push from './push.js';
import {store,curto,hr,hhmm,iso,semana,hoje,faltam} from './util.js';

const qd=e=>`${semana(e.dt).toLowerCase()}, ${curto(e.dt)}`;
// Cada aviso vai para dois lugares: a lista de Avisos dentro do app (banco) e a notificação no celular da pessoa (servidor de push).
const avisar=l=>{l=l.filter(a=>a.para&&a.para!=E.eu.uid);push.enviar(l);return acoes.avisar(l).catch(x=>console.warn('aviso',x))}; // aviso é complemento: se falhar, a ação principal já valeu

// Confirmar. Se a pessoa tinha avisado que não ia, a liderança e quem ia cobrir ficam sabendo que mudou.
export async function confirmar(e){const eu=E.eu,r=resposta(e),voltou=r.vai===false&&meuEvAntes(e),sub=voltou?r.sub:'';
 const p=acoes.responder(e.id,{vai:true,sub:'',motivo:''});
 if(!voltou)return p;
 const l=lideresDe(e).map(u=>({para:u,tipo:'escala',titulo:`${eu.nome} agora vai ${qd(e)}`,texto:`${e.nome}, chegada ${hr(e.ch)}. Tinha avisado que não ia.`,rota:'ev/'+e.id}));
 if(sub)l.push({para:sub,tipo:'cobertura',titulo:`Você não precisa mais cobrir ${eu.nome}`,texto:`${eu.nome} vai servir ${qd(e)}. Obrigado por se dispor.`,rota:'ev/'+e.id});
 avisar(l);await p}
// Estou na escala deste evento por time, por nome ou cobrindo alguém (convite aberto que só recusei não conta).
const meuEvAntes=e=>e.times.some(t=>(E.eu.times||[]).includes(t))||e.pessoas.includes(E.eu.uid)||!!cobre(e,E.eu.uid);
// sub = uid de quem cobre (ou ''); motivo = texto curto opcional para o líder.
export async function recusar(e,sub='',motivo=''){motivo=String(motivo).trim().slice(0,200);
 // quem só recusou um convite aberto não estava escalado: não é ausência, ninguém precisa ser avisado
 const estava=meuEvAntes(e)||!!(e.todos&&resposta(e).vai),cobria=cobre(e,E.eu.uid);
 const p=acoes.responder(e.id,{vai:false,sub,motivo:''});
 if(!estava)return p;
 const eu=E.eu,l=lideresDe(e).map(u=>({para:u,tipo:'ausencia',titulo:`${eu.nome} não vai ${qd(e)}`,
  texto:`${e.nome}, chegada ${hr(e.ch)}. ${sub?nomeDe(sub)+' cobre.':'Ainda sem substituto.'}${motivo?' Motivo: '+motivo:''}`,rota:'ev/'+e.id}));
 if(cobria)l.push({para:cobria,tipo:'cobertura',titulo:`${eu.nome} não pode cobrir você ${qd(e)}`,texto:'Combine com outra pessoa ou avise a liderança.',rota:'ev/'+e.id});
 if(sub)l.push({para:sub,tipo:'cobertura',titulo:`Você entrou no lugar de ${eu.nome}`,texto:`${semana(e.dt)}, ${curto(e.dt)}. ${e.nome}, chegada ${hr(e.ch)}. Confirme no app.`,rota:'ev/'+e.id});
 // a resposta e os avisos entram juntos na fila: sem internet, os dois saem quando a rede voltar
 avisar(l);await p}
export const material=(e,k,v)=>acoes.responder(e.id,{[k]:!!v});
// Líder lembra quem ainda não respondeu.
export async function lembrar(e){const l=faltaResponder(e).filter(p=>p.id!=E.eu.uid);
 const av=l.map(p=>({para:p.id,tipo:'lembrete',titulo:`Falta confirmar ${qd(e)}`,texto:`${e.nome}, chegada ${hr(e.ch)}. É rapidinho.`,rota:'ev/'+e.id}));push.enviar(av);await acoes.avisar(av);return l.length}
// Evento aberto: chama todo mundo que ainda não respondeu.
export async function chamar(e){const l=E.gente.filter(p=>p.id!=E.eu.uid&&!(e.r[p.id]&&'vai'in e.r[p.id]));
 const av=l.map(p=>({para:p.id,tipo:'convite',titulo:`Pode servir ${qd(e)}?`,texto:`${e.nome}, chegada ${hr(e.ch)}. Responda no app.`,rota:'ev/'+e.id}));push.enviar(av);await acoes.avisar(av);return l.length}
// Salva o evento e avisa: quem entrou como avulso, e todo mundo da escala quando o briefing muda.
export async function salvarEvento(antes,d){
 // Mudou o dia: quem tinha respondido respondeu para outra data. As respostas são zeradas e todo mundo é avisado para confirmar de novo.
 const mudouData=!!antes&&antes.data!=d.data&&Object.keys(antes.r).length>0;if(mudouData)d={...d,r:{}};
 const id=await acoes.salvarEvento(antes?antes.id:null,d);
 const e={id,nome:d.nome,ch:d.chegada,dt:new Date(d.data+'T12:00')},l=[],futuro=d.data>=iso(hoje());
 if(futuro){const eram=antes?antes.pessoas:[];
  for(const u of d.pessoas.filter(u=>!eram.includes(u)))l.push({para:u,tipo:'escala',titulo:`Você foi escalado ${qd(e)}`,texto:`${d.nome}, chegada ${hr(e.ch)}. Confirme no app.`,rota:'ev/'+id});
  if(!antes)for(const u of new Set(d.times.flatMap(k=>doTime(k).map(p=>p.id))))if(!l.some(a=>a.para==u))l.push({para:u,tipo:'escala',titulo:`Nova data na escala: ${qd(e)}`,texto:`${d.nome}, chegada ${hr(e.ch)}. Confirme no app.`,rota:'ev/'+id});
  if(mudouData)for(const u of Object.keys(antes.r))if(!l.some(a=>a.para==u))l.push({para:u,tipo:'escala',titulo:`Mudou a data: agora é ${qd(e)}`,texto:`${d.nome}, chegada ${hr(e.ch)}. Confirme de novo no app.`,rota:'ev/'+id});
  // mudou só o horário de chegada: quem já confirmou precisa saber
  if(antes&&!mudouData&&antes.ch!=hhmm(d.chegada))for(const p of quemServe(antes))if(p.id&&situacao(antes,p)=='sim'&&!l.some(a=>a.para==p.id))l.push({para:p.id,tipo:'escala',titulo:`Mudou o horário de ${qd(e)}`,texto:`${d.nome}: chegada agora às ${hr(e.ch)}.`,rota:'ev/'+id});
  const mudou=JSON.stringify(d.brief)!=JSON.stringify(antes?antes.brief:[]);
  if(antes&&mudou&&d.brief.length){const q=quemServe({...antes,times:d.times.filter(k=>T(k)),pessoas:d.pessoas,todos:d.todos});
   for(const p of q)if(p.id&&situacao(antes,p)!='nao'&&!l.some(a=>a.para==p.id))l.push({para:p.id,tipo:'brief',titulo:`Saiu o briefing de ${qd(e)}`,texto:d.brief[0].slice(0,140),rota:'ev/'+id})}}
 if(E.eu.papel!='voluntario')registrar(`${antes?'Editou':'Criou'} o evento ${d.nome} de ${curto(e.dt)}`);
 await avisar(l);return id}
export const registrar=t=>acoes.registrar(t);
// Excluir um evento que ainda vai acontecer avisa quem estava na escala.
export async function excluirEvento(e){const l=e.dt>=hoje()?quemServe(e).filter(p=>p.id&&situacao(e,p)!='nao').map(p=>({para:p.id,tipo:'escala',titulo:`Cancelado: ${e.nome} de ${qd(e)}`,texto:'Esse evento saiu da escala.',rota:'escala'})):[];
 await acoes.excluirEvento(e.id);registrar(`Excluiu o evento ${e.nome} de ${curto(e.dt)}`);await avisar(l)}
// Depois que o culto passa, a liderança guarda no evento a lista de quem servia naquele dia.
// Assim a mistura dos times (a cada 3 meses) não muda a escala nem os números do que já aconteceu.
let congelou=false;
export function congelar(){if(congelou||!lider()||!E.eventos||!E.gente.length)return;const h=hoje(),l=EV().filter(e=>e.dt<h&&!e.quem&&faltam(e.dt)>=-50).slice(0,12);
 congelou=true;for(const e of l)acoes.salvarEvento(e.id,{quem:quemServe(e)}).catch(x=>console.warn('congelar',x))}
export async function aprovar(p,patch){await acoes.pessoa(p.id,{...patch,status:'ativo'});registrar(`Aprovou ${p.nome}`);
 if(p.status!='ativo')await avisar([{para:p.id,tipo:'boasvindas',titulo:'Seu cadastro foi aprovado',texto:'Que bom ter você no time. Comece pelos guias de quem está chegando.',rota:'guias'}])}
export async function publicarRecado(d){await acoes.salvarRecado(null,d);registrar(`Publicou o recado: ${d.titulo}`);
 const alvo=d.para&&d.para!='todos'?doTime(d.para):E.gente;
 await avisar(alvo.map(p=>({para:p.id,tipo:'recado',titulo:d.titulo,texto:d.texto.slice(0,160),rota:'recados/mural'})))}
// Conversa: uid = dono da conversa (o voluntário).
// Conversa do evento. No celular chega para quem serve naquele culto, os líderes dele e quem já escreveu ali, menos quem silenciou.
// No máximo uma notificação a cada 30 segundos por pessoa e por conversa, para três mensagens seguidas não virarem três toques no celular dos outros.
// Das 21h às 8h a mensagem fica só no app (sem tocar o celular de ninguém), a não ser que o culto seja hoje.
export function chat(e,texto){texto=texto.trim();const eu=E.eu,p=acoes.enviarChat(e.id,texto),k='chatp.'+e.id,h=new Date().getHours(),quieto=(h>=21||h<8)&&faltam(e.dt)!=0;
 if(!quieto&&Date.now()-store.get(k,0)>30000){store.set(k,Date.now());
  const para=[...new Set([...quemServe(e).filter(x=>x.id&&situacao(e,x)!='nao').map(x=>x.id),...lideresDe(e),...(E.chat[e.id]||[]).map(m=>m.de)])].filter(u=>u!=eu.uid&&!(e.r[u]&&e.r[u].silencio)&&E.gente.some(g=>g.id==u));
  push.enviar(para.map(u=>({para:u,titulo:`${eu.nome} em ${e.nome}, ${curto(e.dt)}`,texto:texto.slice(0,140),rota:'chat/'+e.id})))}
 return p}
// "Pedir para a coordenação olhar" uma mensagem: vai só para a coordenação (não para os líderes de time).
export const olhar=(e,m)=>avisar(coordenacao().map(u=>({para:u,tipo:'moderacao',titulo:`${E.eu.nome} pediu para a coordenação olhar uma mensagem`,texto:`${e.nome}, ${curto(e.dt)}. ${nomeDe(m.de)||m.nome||'Alguém'}: ${String(m.texto).slice(0,100)}`,rota:'chat/'+e.id})));
export const silenciar=(e,s)=>acoes.responder(e.id,{silencio:!!s});
// "Cheguei": fica na resposta da pessoa naquele evento. Desfazer grava 0.
export const cheguei=(e,s=true)=>acoes.responder(e.id,{chegou:s?Date.now():0});
export const sair=async()=>{await Promise.race([push.desligar(),new Promise(r=>setTimeout(r,3000))]);return acoes.sair()};
export async function mensagem(uid,texto){texto=texto.trim();const eu=E.eu,meu=uid==eu.uid,p=acoes.enviarMsg(uid,texto,meu?eu.nome:nomeDe(uid));
 // quem recebe a notificação: se eu escrevi para a liderança, a coordenação e os líderes dos meus times (líder escreve só para a coordenação); senão, a pessoa
 const para=meu?E.gente.filter(x=>x.id!=eu.uid&&(x.papel=='admin'||(eu.papel=='voluntario'&&x.papel=='lider'&&(x.times||[]).some(k=>(eu.times||[]).includes(k))))).map(x=>x.id):[uid];
 push.enviar(para.map(u=>({para:u,titulo:`Mensagem de ${eu.nome}`,texto:texto.slice(0,140),rota:'conversa/'+uid})));
 return p}
