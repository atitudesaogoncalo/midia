// Tela de um culto ou evento: minha resposta, quem serve, brief, envio de material e checklist.
// Também exporta recusa() (janela "não vou conseguir") e editarEvento() (formulário da liderança).
import {$,esc,store,hr,hora,curto,semana,faltam,relativo,primeiro,plural,lista,zap,base,ios,link,iso,hoje,ir} from '../util.js';
import {E,T,num,ordem,ev,minhas,meuEv,resposta,respondi,situacao,situ,quemServe,cobre,minhaTroca,nomeDe,livres,lider,faltaResponder,lerBrief,briefNovo,passo,pastaUnica,funcoes,funcaoNo,nomesFuncao,entregaDe,semFuncao,celResp,EV,avisadosDe,noChat,chatNovas,chatAberto,chegou,temFotos,temMaterial} from '../dados.js';
import {ic,av,chip,chipTime,CHIP,opcao,folha,fechar,cheia,toast,feito,erroTela,confirmar} from '../ui.js';
import * as fluxo from '../fluxos.js';
import * as pastas from '../pastas.js';
import {ativo,ehJuiz,naTemporada,fechado,escalados,prever,pontos,temEnvio} from '../jogo.js';

import * as celular from './celular.js';
import * as dia from './dia.js';
let aba='',deQuem='';
const com=e=>e.times.length?e.times.map(k=>T(k).nome).join(' e '):e.todos?'todos os times':e.nome;
// ---- agenda do celular
function google(e){const z=(t,m)=>{const[h,n]=t.split(':');const x=new Date(e.dt);x.setHours(+h+m,+n);return x.toISOString().replace(/[-:]|\.\d+/g,'')};
 return'https://calendar.google.com/calendar/render?'+new URLSearchParams({action:'TEMPLATE',text:'Mídia: '+com(e),dates:z(e.ch,0)+'/'+z(e.cu,2),details:`Chegada ${hr(e.ch)}, culto ${hr(e.cu)}. ${base}`,location:'Igreja Batista Atitude São Gonçalo'})}
export function ics(l){const z=(e,t,m=0)=>{const[h,n]=t.split(':');const x=new Date(e.dt);x.setHours(+h+m,+n);return x.toISOString().replace(/[-:]|\.\d+/g,'')},q=s=>String(s).replace(/[\\,;]/g,c=>'\\'+c),al=['BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Midia'];
 return['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Midia Atitude SG//PT-BR','METHOD:PUBLISH',...l.flatMap(e=>['BEGIN:VEVENT','UID:'+e.id+'@midia-atitudesg','DTSTAMP:'+z(e,'00:00'),'DTSTART:'+z(e,e.ch),'DTEND:'+z(e,e.cu,2),'SUMMARY:'+q('Mídia: '+com(e)),'DESCRIPTION:'+q(`Chegada ${hr(e.ch)}. Briefing e lista do que fazer no app.`),'LOCATION:'+q('Igreja Batista Atitude São Gonçalo'),...al,'TRIGGER:-P1D','END:VALARM',...al,'TRIGGER:-PT2H','END:VALARM','END:VEVENT']),'END:VCALENDAR',''].join('\r\n')}
export function agenda(){const l=minhas();l.forEach(x=>store.set('ag.'+x.id,1));
 folha('Pôr na agenda',ios?'Entram todas as suas datas, com lembrete. Na tela que abrir, toque em Calendário.':'Toque na data para salvar no Google Agenda.',
  (ios?'<button class="bt p larga" id="agi">Calendário do iPhone</button><p class="mut peq" style="margin:16px 0 4px">Usa o Google Agenda?</p>':'')+l.map(e=>`<a class="bt larga" style="margin-top:8px" target="_blank" rel="noopener" href="${esc(google(e))}">${curto(e.dt)}, ${hr(e.ch)}</a>`).join(''));
 if(ios)$('agi').onclick=async()=>{const f=new File([ics(l)],'escala-midia.ics',{type:'text/calendar'});
  try{if(!navigator.canShare?.({files:[f]}))throw 0;await navigator.share({files:[f]});fechar()}
  catch(e){if(e?.name!='AbortError')toast('Este iPhone não abriu o Calendário por aqui. Use as datas abaixo.')}}}

// ---- "não vou conseguir": escolhe quem cobre (se já combinou) e manda um recado para o líder, tudo pelo app
export function recusa(e){const escalado=meuEv(e),l=escalado?livres(e):[],lid=avisadosDe(e).map(nomeDe).map(primeiro);let s='';
 const c=folha('Não pode ir?',escalado?`${lid.length?lista(lid)+(lid.length>1?' recebem':' recebe'):'A liderança recebe'} o aviso.`:'',
  (l.length?'<p style="margin:10px 0 0;outline:0" tabindex="-1" autofocus>Sem substituto? Tudo bem, avise mesmo assim.</p>':'')+
  (escalado?`<label class="campo">Motivo (opcional, só a liderança lê)<textarea id="rmot" rows="2" maxlength="200" placeholder="Ex.: vou viajar"></textarea></label>`:'')+
  (l.length?`<details class="rec" id="rcob" style="border:0"><summary style="min-height:48px">Alguém vai no meu lugar${ic('seta','p seta')}</summary><div class="dentro"><div id="rsl" class="rolavel"></div></div></details>`:'')+
  `<button class="bt p larga" id="rgo" style="margin-top:14px">${escalado?'Avisar a liderança':'Não posso ir'}</button>`);
 const pinta=()=>{if(!l.length)return;$('rsl').innerHTML=l.map(p=>opcao({attrs:`data-s="${esc(p.id)}"`,titulo:esc(p.nome),sub:esc((p.times||[]).filter(k=>T(k)).map(k=>T(k).nome).join(' e ')),on:s==p.id,radio:true,antes:av(p,'p')})).join('');
  $('rgo').textContent=s?`Confirmar: ${primeiro(nomeDe(s))} me cobre`:'Avisar a liderança'};
 pinta();
 if(l.length){$('rsl').onclick=x=>{const b=x.target.closest('[data-s]');if(b){s=s==b.dataset.s?'':b.dataset.s;pinta()}};$('rcob').ontoggle=()=>{if(!$('rcob').open&&s){s='';pinta()}}}
 $('rgo').onclick=()=>{const mot=$('rmot')?$('rmot').value:'';fechar();feito(fluxo.recusar(e,s,mot),escalado?'A liderança foi avisada. Obrigado por avisar.':'Resposta registrada')}}

// ---- tela
const linhaPessoa=(e,p)=>{const z=situacao(e,p),fn=p.id&&z!='nao'?[nomesFuncao(funcaoNo(e,p.id)),celResp(e)==p.id?'celular da mídia':''].filter(Boolean).join(', '):'';return`<div class="lin">${av(p.id?p.id:p.nome)}<span class="tx"><b>${z=='nao'?`<s>${esc(p.nome)}</s>`:esc(p.nome)}</b>${fn?`<small class="forte" style="color:var(--ink)">${esc(fn)}</small>`:''}${p.por?`<small>No lugar de ${esc(p.por)}</small>`:z=='semconta'?'<small>Ainda sem conta no app</small>':e.r[p.id]&&e.r[p.id].vai===false&&e.r[p.id].sub?`<small>${esc(nomeDe(e.r[p.id].sub)||'Alguém')} ${e.r[e.r[p.id].sub]&&e.r[e.r[p.id].sub].vai===false?'ia cobrir e não pode':'cobre'}</small>`:''}</span>${z=='semconta'?'':p.id&&chegou(e,p.id)?chip(lider()?`Chegou ${hora(chegou(e,p.id))}`:'Chegou','ok','certo'):CHIP[z]()}</div>`};
function meuBloco(e,n){const r=resposta(e),resp=respondi(e),m=meuEv(e),no=cobre(e,E.eu.uid),veio=chegou(e,E.eu.uid);
 if(n<0||!(m||e.todos||resp))return'';
 if(resp&&!r.vai)return`<div class="estado"><span class="icone acc">${ic('x')}</span><span class="cresce"><b>Você avisou que não vai</b>${r.sub?`<br><small class="mut">${{sim:`${esc(nomeDe(r.sub)||'Seu substituto')} confirmou que cobre você.`,espera:`${esc(nomeDe(r.sub)||'Seu substituto')} ainda não confirmou que cobre você.`,nao:`${esc(nomeDe(r.sub)||'Seu substituto')} não pode mais cobrir. Avise a liderança.`}[minhaTroca(e)]}</small>`:''}</span><button class="bt m" data-a="vou" data-e="${esc(e.id)}">Agora eu vou</button></div>`;
 // o briefing novo já é marcado na aba; o do envio não aparece dentro do próprio envio
 const p=passo(e),bt=p&&p.k!='brief'&&!(p.k=='enviar'&&aba=='material')?dia.botao(e,p):'';
 return(no&&!resp?`<p class="peq fila" style="margin-bottom:10px">${ic('troca','p')}Você entrou no lugar de ${esc(nomeDe(no)||'alguém que saiu do time')}.</p>`:'')+
  (resp?`<div class="estado"><span class="icone ok">${ic('certo')}</span><b class="cresce">${veio?`Você chegou às ${hora(veio)}`:'Presença confirmada'}</b>${veio?'<button class="lk peq" data-a="naocheguei">Desfazer</button>':'<button class="lk peq mudo" data-a="naovou">Não vou mais</button>'}</div>`:'')+(bt?`<div style="margin-top:${resp?10:0}px">${bt}</div>`:'')}

// Jogo: depois que o culto passa, quem estava na escala vê quanto deve ganhar; depois de fechado, quanto ganhou.
function jogoLinha(e,n){if(n>=0||!ativo()||!naTemporada(e)||ehJuiz(E.eu.uid))return'';const u=E.eu.uid;
 if(fechado(e)){const l=E.lancamentos.find(x=>x.ev==e.id);return l&&num(l.pts)?`<p class="nota jogol">${ic('trofeu','p')}Você ganhou ${num(l.pts)} ${plural(num(l.pts),'ponto','pontos')} neste culto.</p>`:''}
 if(!escalados(e).some(p=>p.id==u))return'';const x=pontos(prever(e,u),temEnvio(e)).pts;
 return x?`<p class="nota jogol">${ic('trofeu','p')}Previsto: +${x} ${plural(x,'ponto','pontos')}. Vale quando o culto for fechado.</p>`:''}
export function tela([id,secao]){const e=ev(id);if(!e)return`<header class="topo"><a class="volta" href="#escala">${ic('volta')}Escala</a></header><div class="vazio"><span class="icone">${ic('agenda')}</span><b>Esse evento não existe mais</b></div>`;
 const n=faltam(e.dt),m=meuEv(e),r=resposta(e),s=situ(e),q=s.q,L=lider();
 const temMat=temMaterial(e),ABAS=['checklist','brief',...(temMat?['material']:[]),'equipe'];
 const p0=m?passo(e):null;if(secao=='quem')secao='equipe';
 if(ABAS.includes(secao))aba=secao;else if(deQuem!=e.id||!ABAS.includes(aba))aba=n==0&&m?(p0&&p0.k=='enviar'&&temMat?'material':'checklist'):n<0&&m&&temMat?'material':m&&!L&&e.brief.length?'brief':'equipe';
 deQuem=e.id;
 const ch=noChat(e)&&(chatAberto(e)||e.chatN),nv=ch?chatNovas(e):0;
 let h=`<header class="topo"><a class="volta" href="#${n==0?'inicio':'escala'}">${ic('volta')}${n==0?'Início':'Escala'}</a><span class="cresce"></span>${ch?`<a class="bt m" href="#chat/${esc(e.id)}" id="irchat">${ic('recado','p')}Conversa${nv?`<span class="selo" aria-label="${nv} ${plural(nv,'mensagem nova','mensagens novas')}">${nv>9?'9+':nv}</span>`:''}</a>`:''}${L?`<button class="bt m so" data-a="editar" aria-label="Editar evento">${ic('lapis','p')}</button>`:''}</header>
<div class="cabev"><p class="peq forte" style="color:var(--acc)">${n>=0?relativo(n):'Já passou'}</p><h1>${esc(e.nome)}</h1><p class="mut">${semana(e.dt)}, ${curto(e.dt)}. Chegada <b>${hr(e.ch)}</b>, culto <b>${hr(e.cu)}</b></p>${e.times.length&&!e.times.every(k=>e.nome.toLowerCase().includes(T(k).nome.toLowerCase()))?`<p class="fila" style="margin-top:8px;flex-wrap:wrap">${e.times.map(chipTime).join('')}</p>`:''}</div>`;
 h+=meuBloco(e,n)+jogoLinha(e,n);
 // quem serve
 const falta=faltaResponder(e).filter(p=>p.id!=E.eu.uid),ja=q.filter(p=>p.id&&chegou(e,p.id)).length,sf=semFuncao(e);
 const conta=[s.s+s.f&&!(n==0&&ja)?`${s.s} de ${s.s+s.f} ${plural(s.s,'confirmou','confirmaram')}`:'',n==0&&ja?`${ja} de ${s.s} já ${plural(ja,'chegou','chegaram')}`:'',s.n?`${s.n} não ${plural(s.n,'vai','vão')}`:''].filter(Boolean).join('. ');
 let quem=(conta?`<p class="mut peq" style="padding:10px 0 2px">${conta}</p>`:'')+(q.length?q.map(p=>linhaPessoa(e,p)).join(''):`<p class="mut peq" style="padding:14px 0">${e.todos?'Ninguém confirmou ainda.':'Ninguém escalado ainda.'}</p>`);
 // liderança: um botão para repartir tudo (função e celular) e um para lembrar quem falta
 if(L&&n>=0){const b=[];
  if(q.some(p=>p.id&&situacao(e,p)!='nao'))b.push(`<button class="bt larga ${sf.length||!celResp(e)?'p':''}" data-a="funcoes">${ic('lista','p')}Quem faz o quê</button>`);
  if(e.todos&&!e.times.length)b.push(`<button class="bt larga" data-a="chamar">${ic('megafone','p')}Chamar todo mundo</button>`);
  else if(falta.length)b.push(`<button class="bt larga" data-a="lembrar">${ic('sino','p')}Lembrar ${falta.length==1?esc(primeiro(falta[0].nome)):`${falta.length} que faltam`}</button>`);
  if(b.length)quem+=`<div class="pilha" style="gap:8px;padding:12px 0">${b.join('')}</div>`}
 const P={equipe:quem};
 // brief
 P.brief=e.brief.length||e.foco?`${e.foco?`<p class="foco claro"><small>Se só der para uma coisa</small>${esc(e.foco)}</p>`:''}<ul class="pontos">${e.brief.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:`<div class="vazio"><span class="icone">${ic('papel')}</span><b>O briefing ainda não saiu</b><span>Você recebe um aviso quando sair.</span>${L?`<button class="bt m" data-a="editar" style="margin-top:8px">${ic('lapis','p')}Escrever o briefing</button>`:''}</div>`;
 // envio: um toque copia o nome e abre o lugar certo; na volta, o app pergunta se terminou
 if(temMat){const pode=m||respondi(e),ent=k=>q.filter(p=>p.id&&e.r[p.id]&&e.r[p.id][k]).map(p=>primeiro(p.nome)),fs=funcaoNo(e,E.eu.uid),t=m?entregaDe(e,E.eu.uid):{fotos:temFotos(e),videos:!!e.drive},unica=e.drive&&e.drive==pastaUnica();
  const envio=(k,icone,titulo,rotulo,passos)=>{const nome=dia.nomeEnvio(e,k),comNome=k=='fotos'||unica;
   return`<section class="envio"><h3>${ic(icone,'p')}${titulo}</h3>${comNome?`<div class="nomep"><span><small>${k=='fotos'?'Álbum':'Sua pasta'}</small><b id="${k=='fotos'?'albnome':'vidnome'}">${esc(nome)}</b></span><button class="ic" data-a="copiar" data-t="${esc(nome)}" aria-label="Copiar o nome">${ic('copia','p')}</button></div>`:''}
<a class="bt larga ${r[k]?'':'p'}" data-a="abrir" data-vai data-envio="${k}" target="_blank" rel="noopener" href="${esc(dia.linkEnvio(e,k))}">${rotulo}</a>${passos?`<p class="nota" style="margin-top:8px">${passos}</p>`:''}
${pode?`<label class="meta larga"><input type="checkbox" data-m="ent" data-k="${k}" data-e="${esc(e.id)}" ${r[k]?'checked':''}><i class="cx">${ic('certo')}</i><span><b>${k=='fotos'?'Já enviei as fotos':'Já enviei os vídeos'}</b></span></label>`:''}</section>`};
  const fotos=temFotos(e)?envio('fotos','camera','Fotos','Abrir o Lightroom',(L?'Crie um álbum com este nome. O time acha por ele.':'O nome já vai copiado: toque na lupa e cole.')+(e.lr?` <a href="${esc(e.lr)}" target="_blank" rel="noopener">Abrir pelo navegador</a>`:'')):'';
  const videos=e.drive?envio('videos','video','Vídeos',unica?'Abrir a pasta do time':'Abrir a pasta',unica?'O nome já vai copiado: crie uma pasta com ele e suba os vídeos dentro.':''):L&&pastas.ligado()?`<section class="envio"><h3>${ic('video','p')}Vídeos</h3><button class="bt larga" data-a="pasta">Criar a pasta de vídeos no Drive</button></section>`:'';
  // com função definida, primeiro o que é da pessoa; o resto fica recolhido, para quem ajudou nas duas coisas
  const mv=t.videos||(L&&!e.drive),meu=[t.fotos&&fotos,mv&&videos].filter(Boolean),outro=[!t.fotos&&fotos,!mv&&videos].filter(Boolean);
  P.material=(meu.length?meu.join(''):fs.length&&m?'<p class="mut peq" style="padding:14px 0">A pasta de vídeos deste culto ainda não foi criada.</p>':'')+
   (outro.length?`<details class="rec" id="outroenv" style="border:0"><summary style="min-height:48px">${t.fotos?'Também gravei vídeos':'Também tirei fotos'}${ic('seta','p seta')}</summary><div class="dentro">${outro.join('')}</div></details>`:'')+
   (L&&(ent('fotos').length||ent('videos').length)?`<p class="nota" style="padding:4px 0 12px">${[ent('fotos').length?`Fotos: ${esc(lista(ent('fotos')))}`:'',ent('videos').length?`Vídeos: ${esc(lista(ent('videos')))}`:''].filter(Boolean).join('. ')}.</p>`:'')}
 // o que fazer: com função definida pelo líder, só o que é da pessoa; sem função, a lista do time com um aviso
 const mf=m?funcaoNo(e,E.eu.uid):[];
 P.checklist=`<p class="peq ${mf.length?'':'mut'}" id="minhaf" style="padding:12px 0 0">${mf.length?`Você: <b>${esc(nomesFuncao(mf))}${celResp(e)==E.eu.uid?' e celular da mídia':''}</b>`:m?(L?'Lista do time inteiro. Reparta em Equipe > Quem faz o quê.':'Lista do time inteiro. O líder ainda vai repartir.'):'Lista do time inteiro.'}</p>`+dia.lista(e);
 const ROT={equipe:'Equipe',brief:'Briefing',material:'Envio',checklist:'O que fazer'},novoB=briefNovo(e)&&aba!='brief';
 h+=`<div class="seg" style="margin-top:14px" role="tablist">${ABAS.map(k=>`<button role="tab" data-a="aba" data-k="${esc(k)}" aria-pressed="${k==aba}" aria-selected="${k==aba}">${ROT[k]}${k=='brief'&&novoB?' <i class="ponto" style="--c:var(--acc);border-radius:50%;width:7px;height:7px;vertical-align:2px"></i>':''}</button>`).join('')}</div><div class="lista" style="margin-top:10px" role="tabpanel">${P[aba]}</div>`;
 if(aba=='equipe')h+=celular.cartao(e);
 if(aba=='equipe'&&n>=0)h+=`<div class="fila" style="margin-top:14px;gap:18px">${m&&n>0&&r.vai!==false?`<button class="lk peq" data-a="agenda">${ic('calendario','p')}Pôr na agenda</button>`:''}<button class="lk peq" data-a="compartilhar">${ic('enviar','p')}Mandar no WhatsApp</button></div>`;
 return h}
// Trocar de aba não joga a pessoa para o topo; no dia, abrir direto numa aba já mostra a aba.
export function inicioEm(t,[id,secao],antes){const s=t.querySelector('[role=tablist]'),e=ev(id);if(!s||!e)return 0;const era=t.scrollTop;t.scrollTop=0;const y=Math.max(0,s.offsetTop-8);return antes.split('/').slice(0,2).join('/')=='ev/'+id?Math.min(era,y):secao&&secao!='equipe'&&faltam(e.dt)==0?y:0}
export function ligar(t,[id]){const e=ev(id);if(e&&aba=='brief'&&e.brief.length)lerBrief(e)}
export const ao={
 aba:(b,[id])=>{aba=b.dataset.k;ir('ev/'+id+'/'+aba)},
 ...dia.ao,
 naovou:(b,[id])=>recusa(ev(id)),
 agenda:()=>agenda(),
 pasta:async(b,[id])=>{b.disabled=true;b.textContent='Criando a pasta...';try{const n=await pastas.criar([ev(id)]);toast(n?'Pasta criada no Drive':'A pasta não foi criada')}catch(x){console.warn(x);toast(pastas.erro(x));b.disabled=false}},
 editar:(b,[id])=>editarEvento(ev(id)),
 funcoes:(b,[id])=>definir(ev(id)),
 celvolta:(b,[id])=>feito(fluxo.celDesfaz(ev(id)),'Desfeito'),
 // um lembrete por culto a cada 12 horas, para ninguém receber uma fila de avisos iguais
 lembrar:async(b,[id])=>{const k='lembrei.'+id;if(Date.now()-store.get(k,0)<12*36e5){toast('Você já lembrou esse pessoal hoje.');return}
  if(navigator.onLine===false){toast('Sem internet. Tente quando voltar.');return}b.disabled=true;store.set(k,Date.now());const e=ev(id),{n,sem}=await fluxo.lembrar(e),nm=lista(sem.map(nomeDe).map(primeiro));
  if(!sem.length){toast(`Lembrete enviado para ${n} ${plural(n,'pessoa','pessoas')}`);return}
  folha(`${nm} não ${plural(sem.length,'vai','vão')} receber no celular`,`Ainda não ${plural(sem.length,'ligou','ligaram')} os avisos. O lembrete ficou guardado dentro do app.`,`<a class="bt p larga" target="_blank" rel="noopener" href="${esc(zap(`Oi! Falta você confirmar presença: ${semana(e.dt).toLowerCase()}, ${curto(e.dt)}, ${e.nome}, chegada ${hr(e.ch)}.\n${base}#ev/${e.id}\n\nPara receber os avisos no celular: no app, toque na sua foto e depois em Notificações.`))}">Chamar no WhatsApp</a>`)},
 chamar:async(b,[id])=>{const k='chamei.'+id;if(Date.now()-store.get(k,0)<12*36e5){toast('Você já chamou o time hoje.');return}
  b.disabled=true;store.set(k,Date.now());const n=await fluxo.chamar(ev(id));toast(`Chamado enviado para ${n} ${plural(n,'pessoa','pessoas')}`)},
 compartilhar:(b,[id])=>{const e=ev(id),f=lider()&&faltam(e.dt)>=0?faltaResponder(e).map(p=>primeiro(p.nome)):[];
  open(zap(`Mídia, ${semana(e.dt).toLowerCase()} ${curto(e.dt)}: ${e.nome}, chegada ${hr(e.ch)}.${f.length?`\nFalta responder: ${lista(f)}.`:''}\n${base}#ev/${e.id}`),'_blank','noopener')}};
export const muda=dia.muda;

// ---- liderança: quem faz o quê neste culto
// Função e celular da mídia na mesma tela. Mostra o que cada um fez no último culto dele, e "Repartir por mim" já vem revezando.
function definir(e){const g=quemServe(e).filter(p=>p.id&&situacao(e,p)!='nao'),F={},fs=funcoes();for(const p of g)F[p.id]=[...funcaoNo(e,p.id)];
 let cel=celResp(e);const cel0=cel,preso=!!e.cel.in;
 const ultimo=u=>EV().filter(x=>x.dt<e.dt&&x.id!=e.id&&funcaoNo(x,u).length&&x.r[u]&&x.r[u].vai).pop();
 const c=cheia('Quem faz o quê',`<button type="button" class="bt larga" id="fxauto" style="margin:12px 0">${ic('troca','p')}Repartir por mim</button><div id="fxq"></div>`,
  async()=>{await fluxo.definirFuncoes(e,{...e.func,...F},cel!=cel0?cel:'');toast('Pronto. Cada um recebe a sua parte.')});
 const pinta=()=>$('fxq').innerHTML=g.map(p=>{const z=situacao(e,p),a=ultimo(p.id),d=[z=='espera'?'Ainda não confirmou':'',a?`Último culto: ${esc(nomesFuncao(funcaoNo(a,p.id)).toLowerCase())}`:''].filter(Boolean).join('. ');
  return`<div class="cartao mesa" data-u="${esc(p.id)}"><div class="fila">${av(p.id,'p')}<span class="cresce"><b>${esc(p.nome)}</b>${d?`<br><small class="mut">${d}</small>`:''}</span></div><div class="crits">${fs.map(f=>`<button type="button" class="crit" data-u="${esc(p.id)}" data-f="${esc(f.id)}" aria-pressed="${F[p.id].includes(f.id)}">${esc(f.nome)}</button>`).join('')}<button type="button" class="crit" data-u="${esc(p.id)}" data-cel aria-pressed="${cel==p.id}" ${preso?'disabled':''}>${ic('celular','p')}Celular</button></div></div>`}).join('')+(preso?`<p class="nota">${e.cel.out?'O celular já foi devolvido.':'O celular já está com alguém. Para trocar, toque em Desfazer na aba Equipe.'}</p>`:'');
 pinta();
 $('fxauto').onclick=()=>{const n=Object.fromEntries(fs.map(f=>[f.id,0]));
  for(const p of g){const a=ultimo(p.id),ant=a?funcaoNo(a,p.id):[],o=[...fs].sort((x,y)=>n[x.id]-n[y.id]||ant.includes(x.id)-ant.includes(y.id))[0];F[p.id]=[o.id];n[o.id]++}
  if(!cel&&!preso)cel=(g.find(p=>situacao(e,p)=='sim')||g[0]||{}).id||'';$('cheia').dataset.sujo=1;pinta()};
 $('fxq').onclick=x=>{const b=x.target.closest('.crit');if(!b||b.disabled)return;const u=b.dataset.u;$('cheia').dataset.sujo=1;
  if('cel'in b.dataset)cel=cel==u&&u!=cel0?cel0:u;else{const l=F[u],k=b.dataset.f;F[u]=l.includes(k)?l.filter(y=>y!=k):[...l,k]}pinta()}}

// ---- formulário da liderança (novo evento ou edição)
const MODELOS=[['Culto da manhã','Manhã','09:00','10:00'],['Culto da noite','Noite','17:00','18:00']];
export function editarEvento(e,dataInicial){const novo=!e,dom=hoje();dom.setDate(dom.getDate()+(7-dom.getDay())%7);
 let ts=e?[...e.times]:[],ps=e?[...e.pessoas]:[];
 const c=cheia(novo?'Novo evento':'Editar evento',
  (novo?`<h3>Começar de um modelo</h3><div class="bts">${MODELOS.map((m,i)=>`<button type="button" class="bt m" data-mod="${i}">${m[0]}</button>`).join('')}</div>`:'')+
  `<label class="campo">Nome<input id="fn" required maxlength="50" value="${esc(e?e.nome:'')}" placeholder="Ex.: Noite, Batismo, Conferência"></label>
<label class="campo">Data<input id="fd" type="date" required value="${esc(e?e.data:dataInicial||iso(dom))}"></label>
<div class="duo"><label class="campo">Chegada<input id="fc" type="time" required value="${esc(e?e.ch:'17:00')}"></label><label class="campo">Início<input id="fu" type="time" required value="${esc(e?e.cu:'18:00')}"></label></div>
<h3>Quem serve</h3><div id="ft"></div>
<details class="rec" style="border:0"><summary style="min-height:48px">Pessoas avulsas<span class="st" id="fpc"></span>${ic('seta','p seta')}</summary><div class="dentro" id="fp"></div></details>
<h3>Briefing</h3><label class="campo" style="margin-top:4px">Se só der para uma coisa (opcional)<input id="ffo" maxlength="120" placeholder="Ex.: os abraços da meia-noite" value="${esc(e?e.foco:'')}"></label><label class="campo">Um ponto por linha<textarea id="fb" rows="5" maxlength="3000">${esc(e?e.brief.join('\n'):'')}</textarea></label>
<details class="rec" id="fmat" style="border:0"><summary style="min-height:48px">Álbum e pasta${ic('seta','p seta')}</summary><div class="dentro"><label class="campo" style="margin-top:4px">Nome do álbum no Lightroom<input id="fa" maxlength="80" placeholder="Em branco: data e nome do evento" value="${esc(e?e.album:'')}"></label>
<label class="campo" ${pastaUnica()?'hidden':''}>Link da pasta de vídeos (Drive)<input id="fg" type="url" inputmode="url" placeholder="${pastas.ligado()?'Em branco: o app cria a pasta sozinho':'https://'}" value="${esc(e?e.driveEv:'')}"></label>
<label class="campo">Link do álbum no navegador (opcional)<input id="fl" type="url" inputmode="url" placeholder="https://" value="${esc(e?e.lr:'')}"></label></div></details>
${novo?'':'<button class="bt perigo larga" type="button" id="fx" style="margin-top:28px">Excluir evento</button>'}`,
  async()=>{const d={nome:$('fn').value.trim(),data:$('fd').value,chegada:$('fc').value,culto:$('fu').value,times:ts.filter(k=>k!='*'),todos:ts.includes('*'),pessoas:ps,
    foco:$('ffo').value.trim(),brief:$('fb').value.split('\n').map(x=>x.trim()).filter(Boolean).slice(0,40),lightroom:$('fl').value.trim(),drive:$('fg').value.trim(),album:$('fa').value.replace(/\s+/g,' ').trim()};
   for(const u of[d.lightroom,d.drive])if(u&&!link(u))throw{mensagem:'Os links precisam começar com https://'};
   if(!d.nome||!d.data)throw{mensagem:'Preencha o nome e a data.'};
   const id=await fluxo.salvarEvento(e,d);toast(novo?'Evento criado':'Evento salvo');if(novo)ir('ev/'+id);
   // evento sem pasta de vídeos: o app pede a criação no Drive da mídia e guarda o link (em segundo plano; se falhar, dá para criar depois na aba Envio)
   if(!d.drive&&!pastaUnica()&&pastas.ligado()&&d.data>=iso(hoje()))pastas.criar([{id,data:d.data,nome:d.nome}]).then(n=>n&&toast('Pasta de vídeos criada no Drive')).catch(x=>console.warn('pasta',x))});
 if(e&&e.todos)ts.push('*');
 const pt=()=>{$('ft').innerHTML=ordem().map(k=>opcao({attrs:`data-k="${esc(k)}"`,titulo:esc(T(k).nome),on:ts.includes(k),antes:`<i class="ponto" style="--c:${esc(T(k).cor)}"></i>`})).join('')+opcao({attrs:'data-k="*"',titulo:'Convocação geral',sub:'Todos os times podem confirmar',on:ts.includes('*')});
  $('fp').innerHTML=E.gente.map(p=>opcao({attrs:`data-p="${esc(p.id)}"`,titulo:esc(p.nome),on:ps.includes(p.id),antes:av(p,'p')})).join('');const np=ps.filter(u=>E.gente.some(p=>p.id==u)).length;$('fpc').textContent=np?`${np} ${plural(np,'marcada','marcadas')}`:''};pt();
 const troca=(l,k)=>l.includes(k)?l.filter(y=>y!=k):[...l,k];
 $('ft').onclick=x=>{const b=x.target.closest('[data-k]');if(b){ts=troca(ts,b.dataset.k);pt()}};
 $('fp').onclick=x=>{const b=x.target.closest('[data-p]');if(b){ps=troca(ps,b.dataset.p);pt()}};
 c.querySelectorAll('[data-mod]').forEach(b=>b.onclick=()=>{const m=MODELOS[b.dataset.mod];$('fn').value=m[1];$('fc').value=m[2];$('fu').value=m[3]});
 if($('fx'))$('fx').onclick=async()=>{$('cheia').close();if(await confirmar(`Excluir ${e.nome} de ${curto(e.dt)}?`,'As respostas de presença dele também somem. Não dá para desfazer.','Excluir evento')){try{await fluxo.excluirEvento(e);toast('Evento excluído');ir('escala')}catch(x){erroTela(x)}}}}
