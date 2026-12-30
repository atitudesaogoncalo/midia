// Regras de negócio: o que acontece quando alguém confirma, avisa que não vai, publica um recado etc.
// Cada fluxo grava no banco (nuvem.js) e dispara os avisos para quem precisa saber.
import {E,EV,lider,lideresDe,avisadosDe,coordenacao,nomeDe,quemServe,faltaResponder,situacao,doTime,T,resposta,cobre,num,funcaoNo,nomesFuncao} from './dados.js';
import {acoes} from './nuvem.js';
import * as push from './push.js';
import {store,curto,hr,hhmm,iso,semana,hoje,faltam} from './util.js';
import {temporada,temporadaInicial,proximaTemporada,juiz,FUNDADOR,pontos,temEnvio,escalados,timeDe,tempDe,calcTop,equipDe,tenho} from './jogo.js';

const qd=e=>`${semana(e.dt).toLowerCase()}, ${curto(e.dt)}`;
// Cada aviso vai para dois lugares: a lista de Avisos dentro do app (banco) e a notificação no celular da pessoa (servidor de push).
const avisar=l=>{l=l.filter(a=>a.para&&a.para!=E.eu.uid);push.enviar(l);return acoes.avisar(l).catch(x=>console.warn('aviso',x))}; // aviso é complemento: se falhar, a ação principal já valeu

// Confirmar. Se a pessoa tinha avisado que não ia, a liderança e quem ia cobrir ficam sabendo que mudou.
export async function confirmar(e){const eu=E.eu,r=resposta(e),voltou=r.vai===false&&meuEvAntes(e),sub=voltou?r.sub:'';
 // "em" = quando respondeu (vale para o prazo do jogo). Repetir a mesma resposta não muda o horário da primeira.
 const p=acoes.responder(e.id,{vai:true,sub:'',motivo:'',...(r.vai===true?{}:{em:Date.now()})});
 if(!voltou)return p;
 const l=avisadosDe(e).map(u=>({para:u,tipo:'escala',titulo:`${eu.nome} agora vai ${qd(e)}`,texto:`${e.nome}, chegada ${hr(e.ch)}. Tinha avisado que não ia.`,rota:'ev/'+e.id}));
 if(sub)l.push({para:sub,tipo:'cobertura',titulo:`Você não precisa mais cobrir ${eu.nome}`,texto:`${eu.nome} vai servir ${qd(e)}. Obrigado por se dispor.`,rota:'ev/'+e.id});
 avisar(l);await p}
// Estou na escala deste evento por time, por nome ou cobrindo alguém (convite aberto que só recusei não conta).
const meuEvAntes=e=>e.times.some(t=>(E.eu.times||[]).includes(t))||e.pessoas.includes(E.eu.uid)||!!cobre(e,E.eu.uid);
// sub = uid de quem cobre (ou ''); motivo = texto curto opcional para o líder.
export async function recusar(e,sub='',motivo=''){motivo=String(motivo).trim().slice(0,200);
 // quem só recusou um convite aberto não estava escalado: não é ausência, ninguém precisa ser avisado
 const estava=meuEvAntes(e)||!!(e.todos&&resposta(e).vai),cobria=cobre(e,E.eu.uid);
 const p=acoes.responder(e.id,{vai:false,sub,motivo:'',...(resposta(e).vai===false?{}:{em:Date.now()})});
 if(!estava)return p;
 const eu=E.eu,l=avisadosDe(e).map(u=>({para:u,tipo:'ausencia',titulo:`${eu.nome} não vai ${qd(e)}`,
  texto:`${e.nome}, chegada ${hr(e.ch)}. ${sub?nomeDe(sub)+' cobre.':'Ainda sem substituto.'}${motivo?' Motivo: '+motivo:''}`,rota:'ev/'+e.id+'/equipe'}));
 if(cobria)l.push({para:cobria,tipo:'cobertura',titulo:`${eu.nome} não pode cobrir você ${qd(e)}`,texto:'Combine com outra pessoa ou avise a liderança.',rota:'ev/'+e.id});
 if(sub)l.push({para:sub,tipo:'cobertura',titulo:`Você entrou no lugar de ${eu.nome}`,texto:`${semana(e.dt)}, ${curto(e.dt)}. ${e.nome}, chegada ${hr(e.ch)}. Confirme no app.`,rota:'ev/'+e.id});
 // a resposta e os avisos entram juntos na fila: sem internet, os dois saem quando a rede voltar
 avisar(l);await p}
// "Já enviei": guarda também a hora (fotosEm, videosEm) para o prazo do envio no jogo; desmarcar zera.
export const material=(e,k,v)=>acoes.responder(e.id,{[k]:!!v,[k+'Em']:v?Date.now():0});
// Líder lembra quem ainda não respondeu. Devolve também quem não vai ver no celular, por não ter ligado os avisos.
export async function lembrar(e){const l=faltaResponder(e).filter(p=>p.id!=E.eu.uid);
 const av=l.map(p=>({para:p.id,tipo:'lembrete',titulo:`Falta confirmar ${qd(e)}`,texto:`${e.nome}, chegada ${hr(e.ch)}. É rapidinho.`,rota:'ev/'+e.id}));const[sem]=await Promise.all([push.agora(av),acoes.avisar(av)]);return{n:l.length,sem}}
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
  const mudou=JSON.stringify(d.brief)!=JSON.stringify(antes?antes.brief:[])||(d.foco||'')!=(antes?antes.foco:'');
  if(antes&&mudou&&(d.brief.length||d.foco)){const q=quemServe({...antes,times:d.times.filter(k=>T(k)),pessoas:d.pessoas,todos:d.todos});
   for(const p of q)if(p.id&&situacao(antes,p)!='nao'&&!l.some(a=>a.para==p.id))l.push({para:p.id,tipo:'brief',titulo:`Saiu o briefing de ${qd(e)}`,texto:(d.foco||d.brief[0]).slice(0,140),rota:'ev/'+id})}}
 if(E.eu.papel!='voluntario')registrar(`${antes?'Editou':'Criou'} o evento ${d.nome} de ${curto(e.dt)}`);
 await avisar(l);return id}
// Líder define o que cada um faz neste culto. Só quem teve a função mudada recebe aviso.
// cel = uid de quem passa a cuidar do celular da mídia ('' = não mudou). Quem recebe as duas coisas recebe um aviso só.
export async function definirFuncoes(e,func,cel=''){const l=[],mudou=JSON.stringify(func)!=JSON.stringify(e.func);
 if(e.dt>=hoje())for(const p of quemServe(e)){if(!p.id||situacao(e,p)=='nao')continue;const n=func[p.id]||[],
   f=n.length&&JSON.stringify([...n].sort())!=JSON.stringify([...funcaoNo(e,p.id)].sort()),c=p.id==cel;
  if(f||c)l.push({para:p.id,tipo:'escala',titulo:`Sua parte ${qd(e)}: ${[n.length?nomesFuncao(n):'',c?'celular da mídia':''].filter(Boolean).join(' e ')}`,texto:`${e.nome}, chegada ${hr(e.ch)}. A sua lista está no app.`,rota:'ev/'+e.id+'/checklist'})}
 if(mudou){await acoes.funcoesEvento(e.id,func);registrar(`Definiu as funções de ${e.nome}, ${curto(e.dt)}`)}
 if(cel){await acoes.celularEvento(e.id,{resp:cel,in:0,out:0,obs:''});registrar(`Celular da mídia de ${e.nome}, ${curto(e.dt)}: ${nomeDe(cel)}`)}
 await avisar(l)}
// ---- celular da mídia
export const celIn=e=>acoes.marcarCelular(e.id,{in:Date.now(),out:0,obs:''});
// Só avisa a liderança se tiver recado; o resto ela vê em Admin.
export async function celOut(e,obs=''){obs=String(obs).trim().slice(0,200);const p=acoes.marcarCelular(e.id,{...(e.cel.in?{}:{in:Date.now()}),out:Date.now(),obs});
 if(obs)avisar(avisadosDe(e).map(u=>({para:u,tipo:'escala',titulo:'Recado sobre o celular da mídia',texto:`${E.eu.nome}: ${obs}`,rota:'ev/'+e.id})));await p}
export const celDesfaz=e=>acoes.marcarCelular(e.id,e.cel.out?{out:0,obs:''}:{in:0});
// ---- cadastro: a ficha vai logo depois do cadastro. Se não for (rede caiu no meio), fica no aparelho e é enviada quando a pessoa entrar.
export async function cadastrar({nome,times,ficha}){const u=E.user.uid;store.set('ficha.pend',{u,ficha});await acoes.cadastrar({nome,times});acoes.salvarFicha(ficha).then(()=>store.del('ficha.pend')).catch(x=>console.warn('ficha',x))}
let mandando=false;
export function fichaPendente(){const p=store.get('ficha.pend',null);if(!p||mandando||!E.eu||E.ficha===undefined)return;
 if(p.u!=E.eu.uid||E.ficha){store.del('ficha.pend');return}
 mandando=true;acoes.salvarFicha(p.ficha).then(()=>store.del('ficha.pend')).catch(x=>console.warn('ficha',x)).finally(()=>{setTimeout(()=>mandando=false,6e4)})}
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

// ---- jogo
const semRede=()=>{if(navigator.onLine===false)throw Object.assign(new Error('Sem internet. Conecte para lançar os pontos.'),{code:'unavailable'})};
// Começar o jogo (coordenação): cria config/jogo com quem começou como único juiz e dá o bônus de fundador a cada pessoa ativa.
// Pode ser chamado de novo se parar no meio: quem já tem carteira não recebe outra vez, e "fundador" só é marcado quando todos receberam.
export async function comecarJogo(){semRede();const eu=E.eu.uid,agora=Date.now();
 if(!E.jogo)await acoes.criarJogo({ativo:true,juizes:[eu],temporada:temporadaInicial(),criado:agora});
 const j=E.jogo||{juizes:[eu],temporada:temporadaInicial()},t=j.temporada,tem=await acoes.carteirasAgora();
 const l=E.gente.filter(p=>!(j.juizes||[]).includes(p.id)&&!tem[p.id]).map(p=>({id:'fundador_'+p.id,uid:p.id,
  lanc:{uid:p.id,por:eu,pts:FUNDADOR,tipo:'bonus',nome:'Bônus de fundador',data:iso(hoje()),itens:{},temp:t.id,criado:agora},
  carteira:{gasto:0,itens:{},temp:{id:t.id,evs:[],extra:0}}}));   // o bônus é para gastar: não entra no ranking da temporada
 // sem aviso no celular aqui: cada pessoa vê a faixa "Você ganhou 30 pontos" no Início, e a coordenação anuncia o jogo do jeito dela
 await acoes.lancar(l);await acoes.jogoCfg({fundador:agora});registrar('Começou o jogo');return l.length}
// Pausar e ligar o jogo (só o juiz). Pausado, pontos, placar, loja e enfeites somem para o time, e tudo fica guardado.
// Ligar "do zero" começa uma temporada nova a partir de hoje: os cultos de antes não contam.
export async function pausarJogo(){semRede();await acoes.jogoCfg({ativo:false});registrar('Pausou o jogo')}
export async function ligarJogo(zero){semRede();const t=E.jogo.temporada,h=iso(hoje());
 await acoes.jogoCfg({ativo:true,...(zero?{temporada:{...t,id:t.id.slice(0,20)+'_'+h,de:h}}:{})});registrar('Ligou o jogo')}
// Fechar um culto (só o juiz): lança os pontos de cada pessoa, marca o culto como fechado e atualiza o placar.
// linhas = {uid:{serviu,prazo,horario,envio,cobriu,especial}}, já conferidas pelo juiz na tela.
export async function fecharCulto(e,linhas){semRede();if(!juiz()||!E.carteiras)throw Object.assign(new Error('juiz'),{code:'permission-denied'});
 const t=temporada(),eu=E.eu.uid,agora=Date.now(),env=temEnvio(e),mx=env?20:15,ja=new Set(await acoes.lancados(e.id)),C={...E.carteiras},lancs=[];
 const pl=JSON.parse(JSON.stringify(E.placar||{})),times=pl.times&&typeof pl.times=='object'?pl.times:{};let total=0,n=0;
 for(const p of escalados(e)){const lin=linhas[p.id];if(!lin)continue;const x=pontos(lin,env);if(!x.pts)continue;   // não serviu e não ganhou nada: fica de fora
  n++;total+=x.pts;let temp=null;
  // Só o culto em que a pessoa serviu entra na temporada dela (melhores cultos e faixa) e no placar do time.
  // Quem não foi e avisou no prazo ganha os 2 pontos para gastar, sem que a ausência pese na faixa nem no time.
  if(lin.serviu){const a=tempDe(C[p.id]);temp={id:t.id,evs:[...a.evs,x.base].slice(-60),extra:a.extra+x.extra};
   const k=timeDe(e,p.id);if(k){const z=times[k]&&typeof times[k]=='object'?times[k]:{};times[k]={g:num(z.g)+x.base,p:num(z.p)+mx}}}
  if(ja.has(p.id))continue;   // já lançado numa tentativa anterior que parou no meio: a carteira dele já está certa
  if(temp)C[p.id]={...(C[p.id]||{}),temp};
  lancs.push({id:e.id+'_'+p.id,uid:p.id,lanc:{uid:p.id,por:eu,pts:x.pts,tipo:'culto',ev:e.id,nome:String(e.nome).slice(0,60),data:e.data,itens:x.itens,temp:t.id,criado:agora},carteira:temp?{temp}:{}})}
 await acoes.lancar(lancs);
 // o fechamento e o placar só entram depois que todos os pontos entraram: culto "fechado" quer dizer completo
 await acoes.fecharCulto(e.id,{em:agora,por:eu,n,total},t.id,{times,top:calcTop(C),atualizado:agora});
 registrar(`Fechou ${e.nome} de ${curto(e.dt)} no jogo`);
 avisar(lancs.map(x=>({para:x.uid,tipo:'jogo',titulo:`Você ganhou ${x.lanc.pts} ${x.lanc.pts==1?'ponto':'pontos'}`,texto:`${e.nome}, ${curto(e.dt)}. Veja o placar.`,rota:'jogo'})));
 return{n,total}}
// Temporada nova (só o juiz): o placar recomeça; os pontos para gastar continuam com cada um.
export async function novaTemporada(){semRede();const t=proximaTemporada();await acoes.jogoCfg({temporada:t});registrar(`Começou a temporada ${t.nome} do jogo`);return t}
// Loja: comprar (as regras do banco conferem preço, saldo e item repetido) e pôr ou tirar um enfeite.
export const comprar=i=>acoes.comprar(i.id,i.preco);
export function usar(i,por=true){const q={anel:'',nome:'',selo:'',fundo:'',tema:'',festa:'',...equipDe(E.eu)};
 if(por&&!tenho(i.id))return Promise.reject(Object.assign(new Error('item'),{code:'permission-denied'}));
 q[i.lugar]=por?i.id:'';return acoes.meuPerfil({equip:q})}
// Foto de perfil: miniatura JPEG gravada no próprio cadastro ('' tira a foto).
export const foto=f=>acoes.meuPerfil({foto:f});
export const tirarFotoDe=p=>acoes.pessoa(p.id,{foto:''}).then(()=>registrar(`Tirou a foto de ${p.nome}`));
