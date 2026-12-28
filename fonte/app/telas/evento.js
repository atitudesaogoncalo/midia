// Tela de um culto ou evento: minha resposta, quem serve, brief, envio de material e checklist.
// Também exporta recusa() (janela "não vou conseguir") e editarEvento() (formulário da liderança).
import {$,esc,store,hr,hora,curto,semana,fmt,mes3,faltam,relativo,primeiro,plural,lista,zap,base,ios,link,iso,hoje,ir} from '../util.js';
import {E,T,ordem,ev,minhas,meuEv,resposta,respondi,situacao,situ,quemServe,cobre,minhaTroca,nomeDe,rotuloTimes,livres,lider,faltaResponder,checklist,lerBrief,briefNovo,metas,pastaUnica,nomeDaPasta,materialPendente,funcoes,nomeFuncao,funcaoNo,nomesFuncao,entregaDe,semFuncao,EV,lideresDe,noChat,chatNovas,chatAberto,horaDeChegar,chegou,temFotos,temMaterial,albumDe} from '../dados.js';

import {ic,av,chip,chipTime,CHIP,linha,opcao,folha,fechar,cheia,toast,feito,erroTela,confirmar,festejar} from '../ui.js';
import * as fluxo from '../fluxos.js';
import * as pastas from '../pastas.js';
import {ativo,ehJuiz,naTemporada,fechado,escalados,prever,pontos,temEnvio} from '../jogo.js';
import {num} from '../dados.js';

import * as celular from './celular.js';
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
export function recusa(e){const escalado=meuEv(e),l=escalado?livres(e):[],lid=lideresDe(e).filter(u=>u!=E.eu.uid).map(nomeDe).map(primeiro);let s='';
 const c=folha('Não pode ir?',escalado?`${lid.length?lista(lid)+' vai receber':'A liderança recebe'} o aviso aqui no app.`:'',
  (l.length?'<p style="margin:10px 0 0;outline:0" tabindex="-1" autofocus>Se ninguém pode cobrir você, tudo bem. Avise a liderança mesmo assim.</p>':'')+
  (escalado?`<label class="campo">Recado para a liderança (opcional, só ela lê)<textarea id="rmot" rows="2" maxlength="200" placeholder="Ex.: vou viajar nesse fim de semana"></textarea></label>`:'')+
  (l.length?`<details class="rec" id="rcob" style="border:0"><summary style="min-height:48px">Já combinei com alguém para me cobrir${ic('seta','p seta')}</summary><div class="dentro"><div id="rsl" class="rolavel"></div></div></details>`:'')+
  `<button class="bt p larga" id="rgo" style="margin-top:14px">${escalado?'Avisar a liderança':'Não posso ir'}</button>`);
 const pinta=()=>{if(!l.length)return;$('rsl').innerHTML=l.map(p=>opcao({attrs:`data-s="${esc(p.id)}"`,titulo:esc(p.nome),sub:esc((p.times||[]).filter(k=>T(k)).map(k=>T(k).nome).join(' e ')),on:s==p.id,radio:true,antes:av(p,'p')})).join('');
  $('rgo').textContent=s?`Confirmar: ${primeiro(nomeDe(s))} me cobre`:'Avisar a liderança'};
 pinta();
 if(l.length){$('rsl').onclick=x=>{const b=x.target.closest('[data-s]');if(b){s=s==b.dataset.s?'':b.dataset.s;pinta()}};$('rcob').ontoggle=()=>{if(!$('rcob').open&&s){s='';pinta()}}}
 $('rgo').onclick=()=>{const mot=$('rmot')?$('rmot').value:'';fechar();feito(fluxo.recusar(e,s,mot),escalado?'A liderança foi avisada. Obrigado por avisar cedo.':'Resposta registrada')}}

// Lista toda marcada: enquanto o material não foi enviado, o agradecimento lembra que ainda falta isso.
const fimLista=e=>meuEv(e)&&resposta(e).vai&&materialPendente(e)?`Metas batidas! Agora falta enviar o seu material. <a href="#ev/${esc(e.id)}/material">Ir para o envio</a>`:'Tudo entregue. Obrigado por servir hoje!';
const faltaMeta=n=>n?`${plural(n,'Falta','Faltam')} ${n}`:'Completo';
// ---- tela
const linhaPessoa=(e,p)=>{const z=situacao(e,p),fn=p.id&&z!='nao'?nomesFuncao(funcaoNo(e,p.id)):'';return`<div class="lin">${av(p.id?p.id:p.nome)}<span class="tx"><b>${z=='nao'?`<s>${esc(p.nome)}</s>`:esc(p.nome)}</b>${fn?`<small class="forte" style="color:var(--ink)">${esc(fn)}</small>`:''}${p.por?`<small>No lugar de ${esc(p.por)}</small>`:z=='semconta'?'<small>Ainda sem conta no app</small>':e.r[p.id]&&e.r[p.id].vai===false&&e.r[p.id].sub?`<small>${esc(nomeDe(e.r[p.id].sub)||'Alguém')} ${e.r[e.r[p.id].sub]&&e.r[e.r[p.id].sub].vai===false?'ia cobrir e não pode':'cobre'}</small>`:''}</span>${z=='semconta'?'':p.id&&chegou(e,p.id)?chip(lider()?`Chegou ${hora(chegou(e,p.id))}`:'Chegou','ok','certo'):CHIP[z]()}</div>`};
function meuBloco(e,n){const r=resposta(e),resp=respondi(e),m=meuEv(e),no=cobre(e,E.eu.uid);
 if(n<0||!(m||e.todos||resp))return'';
 if(!resp)return`<div class="cartao">${no?`<p class="peq fila" style="margin-bottom:10px">${ic('troca','p')}Você entrou no lugar de ${esc(nomeDe(no)||'alguém que saiu do time')}.</p>`:e.todos&&!m?'<p class="peq mut" style="margin-bottom:10px">Convocação geral: vale para todos os times.</p>':''}<div class="bts"><button class="bt p" data-a="vou">${m?'Confirmar presença':'Eu posso'}</button><button class="bt" data-a="naovou">Não posso ir</button></div></div>`;
 if(r.vai&&chegou(e,E.eu.uid))return`<div class="cartao"><div class="fila entre"><span class="fila"><span class="icone ok">${ic('certo')}</span><span><b>Você chegou</b><br><small class="mut">Marcado às ${hora(chegou(e,E.eu.uid))}. Bom culto!</small></span></span><button class="lk peq" data-a="naocheguei">Desfazer</button></div></div>`;
 if(r.vai&&horaDeChegar(e))return`<div class="cartao"><div class="fila"><span class="icone ok">${ic('certo')}</span><div class="cresce"><b>Você confirmou presença</b><p class="mut peq">Já está na igreja? Avise o time.</p></div></div><div class="bts" style="margin-top:12px"><button class="bt p" data-a="cheguei">Cheguei</button><button class="bt" data-a="naovou">Não vou mais</button></div></div>`;
 if(r.vai)return`<div class="cartao"><div class="fila entre"><span class="fila"><span class="icone ok">${ic('certo')}</span><b>Você confirmou presença</b></span><button class="lk peq" data-a="naovou">Não vou mais</button></div>${store.get('ag.'+e.id,0)?'':`<button class="bt m larga" data-a="agenda" style="margin-top:12px">${ic('calendario','p')}Pôr na agenda com lembrete</button>`}</div>`;
 return`<div class="cartao"><div class="fila entre"><span class="fila"><span class="icone acc">${ic('x')}</span><span><b>Você avisou que não vai</b>${r.sub?`<br><small class="mut">${{sim:`${esc(nomeDe(r.sub)||'Seu substituto')} confirmou que cobre você.`,espera:`${esc(nomeDe(r.sub)||'Seu substituto')} ainda não confirmou que cobre você.`,nao:`${esc(nomeDe(r.sub)||'Seu substituto')} não pode mais cobrir. Combine com outra pessoa ou avise a liderança.`}[minhaTroca(e)]}</small>`:''}</span></span><button class="lk peq" data-a="vou">Agora eu vou</button></div></div>`}

// Jogo: depois que o culto passa, quem estava na escala vê quanto deve ganhar; depois de fechado, quanto ganhou.
function jogoLinha(e,n){if(n>=0||!ativo()||!naTemporada(e)||ehJuiz(E.eu.uid))return'';const u=E.eu.uid;
 if(fechado(e)){const l=E.lancamentos.find(x=>x.ev==e.id);return l&&num(l.pts)?`<p class="nota jogol">${ic('trofeu','p')}Você ganhou ${num(l.pts)} ${plural(num(l.pts),'ponto','pontos')} neste culto.</p>`:''}
 if(!escalados(e).some(p=>p.id==u))return'';const x=pontos(prever(e,u),temEnvio(e)).pts;
 return x?`<p class="nota jogol">${ic('trofeu','p')}Previsto: +${x} ${plural(x,'ponto','pontos')}. Vale quando o culto for fechado.</p>`:''}
export function tela([id,secao]){const e=ev(id);if(!e)return`<header class="topo"><a class="volta" href="#escala">${ic('volta')}Escala</a></header><div class="vazio"><span class="icone">${ic('agenda')}</span><b>Esse evento não existe mais</b></div>`;
 const n=faltam(e.dt),m=meuEv(e),r=resposta(e),s=situ(e),q=s.q,L=lider();
 const temMat=temMaterial(e),ABAS=['equipe','brief',...(temMat?['material']:[]),'checklist'];
 if(secao=='quem')secao='equipe';
 if(ABAS.includes(secao))aba=secao;else if(deQuem!=e.id||!ABAS.includes(aba))aba=n==0&&m?'checklist':n<0&&m&&temMat?'material':briefNovo(e)&&m?'brief':'equipe';
 deQuem=e.id;
 let h=`<header class="topo"><a class="volta" href="#escala">${ic('volta')}Escala</a><span class="cresce"></span>${L?`<button class="bt m" data-a="editar">${ic('lapis','p')}Editar</button>`:''}</header>
<div class="fila" style="align-items:flex-start;gap:14px;margin-bottom:16px"><span class="data ${m&&r.vai!==false?'eu':''}" style="width:64px;height:68px"><b style="font-size:28px">${fmt(e.dt,{day:'2-digit'})}</b><small>${mes3(e.dt)}</small></span><div class="cresce"><p class="peq forte" style="color:var(--acc)">${n>=0?relativo(n):'Já passou'}</p><h1 style="font-size:23px">${esc(e.nome)}</h1><p class="mut" style="margin-top:2px">${semana(e.dt)}. Chegada ${hr(e.ch)}, culto ${hr(e.cu)}.</p><p class="fila" style="margin-top:8px;flex-wrap:wrap">${e.times.map(chipTime).join('')||chip(rotuloTimes(e))}</p></div></div>`;
 h+=meuBloco(e,n)+jogoLinha(e,n);
 if(noChat(e)&&(chatAberto(e)||e.chatN)){const nv=chatNovas(e),u=e.chatUlt;
  h+=`<a class="cartao toque fila" href="#chat/${esc(e.id)}" style="text-decoration:none;margin-top:10px"><span class="icone ${nv?'acc':''}">${ic('recado')}</span><div class="cresce" style="min-width:0"><b>Conversa deste culto</b><p class="mut peq" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${u&&u.texto?`${esc(u.de==E.eu.uid?'Você':primeiro(nomeDe(u.de)||u.nome))}: ${esc(u.texto)}`:'Combine com quem serve com você'}</p></div>${nv?`<span class="selo" aria-label="${nv} ${plural(nv,'mensagem nova','mensagens novas')}">${nv>9?'9+':nv}</span>`:ic('seta')}</a>`}
 h+=celular.cartao(e);
 // quem serve
 const falta=faltaResponder(e).filter(p=>p.id!=E.eu.uid);
 let quem=q.length?q.map(p=>linhaPessoa(e,p)).join(''):`<p class="mut peq" style="padding:6px 0">${e.todos?'Ninguém confirmou ainda.':'Ninguém escalado ainda.'}</p>`;
 if(L&&n>=0){if(e.todos&&!e.times.length)quem+=`<div class="bts" style="margin-top:12px"><button class="bt m" data-a="chamar">${ic('megafone','p')}Chamar todos pelo app</button></div>`;
  else if(falta.length)quem+=`<p class="nota" style="margin-top:10px">Falta responder: ${esc(lista(falta.map(p=>primeiro(p.nome))))}.</p><div class="bts" style="margin-top:8px"><button class="bt m" data-a="lembrar">${ic('sino','p')}Lembrar pelo app</button><a class="bt m f" target="_blank" rel="noopener" href="${esc(zap(`Pessoal, falta confirmar presença para ${semana(e.dt).toLowerCase()}, ${curto(e.dt)} (${com(e)}, chegada ${hr(e.ch)}): ${falta.map(p=>p.nome).join(', ')}.\nÉ rapidinho pelo app:\n${base}#ev/${e.id}`))}">WhatsApp</a></div>`}
 if(L&&n>=0&&q.some(p=>p.id&&situacao(e,p)!='nao')){const sf=semFuncao(e);quem+=`<div style="padding:12px 0 6px"><button class="bt larga ${sf.length?'p':''}" data-a="funcoes">${ic('lista','p')}${q.some(p=>p.id&&funcaoNo(e,p.id).length)?'Mudar quem faz o quê':'Definir quem faz o quê'}</button>${sf.length?`<p class="nota" style="margin-top:8px">Sem função ainda: ${esc(lista(sf.map(p=>primeiro(p.nome))))}.</p>`:''}</div>`}
 const ja=q.filter(p=>p.id&&chegou(e,p.id)).length;
 const P={equipe:(q.length?`<p class="mut peq" style="padding:10px 0 2px">Quem serve${m?' com você':''}. ${s.s+s.f?`${s.s} de ${s.s+s.f} ${plural(s.s,'confirmou','confirmaram')}`:'Ninguém confirmou ainda'}${s.n?`. ${s.n} não ${plural(s.n,'vai','vão')}`:''}${n==0&&ja?`. ${ja} já ${plural(ja,'chegou','chegaram')}`:''}</p>`:'')+quem};
 // brief
 P.brief=e.brief.length?`<p class="mut peq" style="padding-top:12px">Orientações para o time todo. A sua parte está em <a href="#ev/${esc(e.id)}/checklist">O que fazer</a>.</p><ol class="passos" style="padding:14px 0 10px">${e.brief.map(x=>`<li><span>${esc(x)}</span></li>`).join('')}</ol>`:`<div class="vazio"><span class="icone">${ic('papel')}</span><b>O briefing ainda não saiu</b><span>Quando a liderança publicar, você recebe um aviso e ele aparece aqui.</span>${L?`<button class="bt m" data-a="editar" style="margin-top:8px">${ic('lapis','p')}Escrever o briefing</button>`:''}</div>`;
 // material
 if(temMat){const pode=m||respondi(e),ent=k=>q.filter(p=>p.id&&e.r[p.id]&&e.r[p.id][k]).map(p=>primeiro(p.nome)),al=albumDe(e),fs=funcaoNo(e,E.eu.uid),t=m?entregaDe(e,E.eu.uid):{fotos:temFotos(e),videos:!!e.drive};
  const fotos=temFotos(e)?`<p class="mut peq">Fotos: álbum no Lightroom da igreja</p><div class="fila entre" style="gap:10px;margin:4px 0 10px"><b style="overflow-wrap:anywhere" id="albnome">${esc(al)}</b><button class="bt m" data-a="copiar" data-t="${esc(al)}" style="flex:none">${ic('copia','p')}Copiar nome</button></div><a class="bt p larga" target="_blank" rel="noopener" href="https://lightroom.adobe.com/launchlr">${ic('imagem','p')}Abrir o Lightroom</a><p class="nota" style="margin-top:8px">${L?'Liderança: crie no Lightroom um álbum com este nome. O time acha por ele.':'No Lightroom, toque na lupa, cole o nome e abra o álbum.'}${e.lr?` <a href="${esc(e.lr)}" target="_blank" rel="noopener">Abrir pelo navegador</a>`:''}</p>${pode?`<label class="tarefa"><input type="checkbox" data-m="ent" data-k="fotos" ${r.fotos?'checked':''}><span>Já enviei as fotos</span></label>`:''}`:'';
  const unica=e.drive&&e.drive==pastaUnica(),np=nomeDaPasta(e,E.eu.nome);
  const videos=unica?`<p class="mut peq">Vídeos: pasta do time no Drive</p>${pode?`<ol class="passos" style="padding:8px 0 10px"><li><span>Copie o nome da sua pasta:<span class="fila entre" style="gap:10px;margin-top:4px"><b style="overflow-wrap:anywhere" id="vidnome">${esc(np)}</b><button class="bt m" data-a="copiar" data-t="${esc(np)}" style="flex:none">${ic('copia','p')}Copiar nome</button></span></span></li><li><span>Abra a pasta do time e crie dentro dela uma pasta com esse nome.</span></li><li><span>Suba os seus vídeos nessa pasta.</span></li></ol>`:'<p class="nota" style="margin:4px 0 10px">Cada pessoa cria dentro dela uma pasta com o nome e o dia.</p>'}<a class="bt p larga" target="_blank" rel="noopener" href="${esc(e.drive)}">${ic('video','p')}Abrir a pasta do time</a>${pode?`<label class="tarefa"><input type="checkbox" data-m="ent" data-k="videos" ${r.videos?'checked':''}><span>Já enviei os vídeos</span></label>`:''}`:e.drive?`<a class="bt larga" target="_blank" rel="noopener" href="${esc(e.drive)}">${ic('video','p')}Vídeos: abrir a pasta</a>${pode?`<label class="tarefa"><input type="checkbox" data-m="ent" data-k="videos" ${r.videos?'checked':''}><span>Já enviei os vídeos</span></label>`:''}`:L&&pastas.ligado()?`<button class="bt larga" data-a="pasta">${ic('video','p')}Criar a pasta de vídeos no Drive</button>`:'';
  // com função definida, primeiro o que é da pessoa; o resto fica recolhido, para quem ajudou nas duas coisas
  const meu=[t.fotos&&fotos,(t.videos||(L&&!e.drive))&&videos].filter(Boolean),outro=[!t.fotos&&fotos,!(t.videos||(L&&!e.drive))&&videos].filter(Boolean),junta=l=>l.join('<div style="height:14px"></div>');
  P.material='<div style="padding:12px 0 6px">'+(fs.length&&m?`<p class="peq" style="margin-bottom:12px">Sua função neste culto: <b>${esc(nomesFuncao(fs))}</b></p>`:'')+(meu.length?junta(meu):fs.length&&m?'<p class="mut peq">A pasta de vídeos deste culto ainda não foi criada.</p>':'')+
   (outro.length?`<details class="rec" id="outroenv" style="border:0;margin-top:8px"><summary style="min-height:48px">${t.fotos?'Também gravei vídeos':'Também tirei fotos'}${ic('seta','p seta')}</summary><div class="dentro">${junta(outro)}</div></details>`:'')+
   (L?`<p class="nota" style="margin-top:8px">Fotos enviadas: ${esc(lista(ent('fotos'))||'ninguém')}. Vídeos: ${esc(lista(ent('videos'))||'ninguém')}.</p>`:'')+'</div>'}
 // o que fazer: com função definida pelo líder, só o que é da pessoa; sem função, a lista do time com um aviso
 const M=metas(e),mf=m?funcaoNo(e,E.eu.uid):[],fim=M.total>0&&M.feitas==M.total;
 const outros=funcoes().map(k=>[k.nome,q.filter(p=>p.id&&p.id!=E.eu.uid&&situacao(e,p)!='nao'&&funcaoNo(e,p.id).includes(k.id)).map(p=>primeiro(p.nome))]).filter(x=>x[1].length);
 P.checklist=`<div class="caixa ${mf.length?'':'dica'}" id="minhaf" style="margin:12px 0 0${mf.length?';padding:0':''}">${mf.length?`<b>Sua função: ${esc(nomesFuncao(mf))}</b>`:m?`<b>Lista do time</b><span>${L?'Defina quem faz o quê na aba Equipe. Aí cada um vê só a parte dele.':'O líder ainda vai dizer o que cada um faz. Ninguém precisa fazer tudo sozinho.'}</span>`:'<b>Lista do time</b>'}${outros.length?`<span class="peq">${outros.map(([k,l])=>`${esc(k)}: ${esc(lista(l))}`).join('. ')}.</span>`:''}</div>
<div class="placarm ${fim?'fim':''}" id="placarm"><div class="fila entre"><p><b id="chkn">${M.feitas}</b> de ${M.total} metas</p><span class="peq forte" id="chkfalta">${faltaMeta(M.total-M.feitas)}</span></div><div class="segs" aria-hidden="true">${'<i></i>'.repeat(M.feitas).replace(/<i>/g,'<i class="s">')}${'<i></i>'.repeat(M.total-M.feitas)}</div><p class="peq forte" id="chkfim" ${fim?'':'hidden'}>${fimLista(e)}</p></div>`+
  M.grupos.map(g=>`<h3 class="gmeta">${esc(g.grupo)}</h3><div class="metas ${g.entrega?'ent':''}">${g.itens.map(i=>`<label class="meta"><input type="checkbox" ${i.chave=='in'||i.chave=='out'?`data-m="cel" data-k="${i.chave}"`:i.chave?`data-m="ent" data-k="${i.chave}"`:`data-m="chk" value="${esc(i.x)}"`} ${i.ok?'checked':''}><i class="cx">${ic('certo')}</i>${i.num&&g.entrega?`<b class="n">${i.num}</b>`:''}<span><b>${esc(g.entrega&&i.num?i.resto:i.txt)}</b>${i.prazo?`<small>${esc(i.prazo)}</small>`:''}</span></label>`).join('')}</div>${g.entrega&&temMat&&m?`<a class="lk peq" href="#ev/${esc(e.id)}/material">${ic('enviar','p')}Onde enviar</a>`:''}`).join('');
 const ROT={equipe:'Equipe',brief:'Briefing',material:'Envio',checklist:'O que fazer'},novoB=briefNovo(e)&&aba!='brief';
 h+=`<div class="seg" style="margin-top:14px" role="tablist">${ABAS.map(k=>`<button role="tab" data-a="aba" data-k="${esc(k)}" aria-pressed="${k==aba}" aria-selected="${k==aba}">${ROT[k]}${k=='brief'&&novoB?' <i class="ponto" style="--c:var(--acc);border-radius:50%;width:7px;height:7px;vertical-align:2px"></i>':''}</button>`).join('')}</div><div class="lista" style="margin-top:10px" role="tabpanel">${P[aba]}</div>`;
 h+=`<div class="fila" style="margin-top:14px;gap:18px">${m&&n>=0&&r.vai!==false&&(!r.vai||store.get('ag.'+e.id,0)||horaDeChegar(e))?`<button class="lk peq" data-a="agenda">${ic('calendario','p')}Pôr na agenda</button>`:''}<button class="lk peq" data-a="compartilhar">${ic('enviar','p')}Compartilhar</button></div>`;
 return h}
export function ligar(t,[id]){const e=ev(id);if(e&&aba=='brief'&&e.brief.length)lerBrief(e)}
export const ao={
 aba:(b,[id])=>{aba=b.dataset.k;ir('ev/'+id+'/'+aba)},
 vou:(b,[id])=>{const e=ev(id);feito(fluxo.confirmar(e),`Presença confirmada: ${semana(e.dt).toLowerCase()}, ${curto(e.dt)}, chegada ${hr(e.ch)}`);festejar()},
 naovou:(b,[id])=>recusa(ev(id)),
 cheguei:(b,[id])=>feito(fluxo.cheguei(ev(id)),'Chegada marcada. Bom culto!'),
 naocheguei:(b,[id])=>feito(fluxo.cheguei(ev(id),false),'Chegada desmarcada'),
 agenda:()=>agenda(),
 copiar:async b=>{try{await navigator.clipboard.writeText(b.dataset.t);toast('Nome copiado')}catch{toast('Não deu para copiar. Segure o dedo no nome para selecionar.')}},
 pasta:async(b,[id])=>{b.disabled=true;b.textContent='Criando a pasta...';try{const n=await pastas.criar([ev(id)]);toast(n?'Pasta criada no Drive':'A pasta não foi criada')}catch(x){console.warn(x);toast(pastas.erro(x));b.disabled=false}},
 editar:(b,[id])=>editarEvento(ev(id)),
 funcoes:(b,[id])=>definir(ev(id)),
 celdef:(b,[id])=>celular.escolher(ev(id)),
 celin:(b,[id])=>celular.entrada(ev(id)),
 celout:(b,[id])=>celular.saida(ev(id)),
 celvolta:(b,[id])=>feito(fluxo.celDesfaz(ev(id)),'Desfeito'),
 // um lembrete por culto a cada 12 horas, para ninguém receber uma fila de avisos iguais
 lembrar:async(b,[id])=>{const k='lembrei.'+id;if(Date.now()-store.get(k,0)<12*36e5){toast('Você já lembrou esse pessoal hoje.');return}
  b.disabled=true;store.set(k,Date.now());const n=await fluxo.lembrar(ev(id));toast(`Lembrete enviado para ${n} ${plural(n,'pessoa','pessoas')}`)},
 chamar:async(b,[id])=>{b.disabled=true;const n=await fluxo.chamar(ev(id));toast(`Chamado enviado para ${n} ${plural(n,'pessoa','pessoas')}`)},
 compartilhar:async(b,[id])=>{const e=ev(id),t=`Mídia, ${semana(e.dt).toLowerCase()} ${curto(e.dt)}: ${e.nome}, chegada ${hr(e.ch)}.`,u=base+'#ev/'+e.id;
  try{if(navigator.share)await navigator.share({text:t,url:u});else{await navigator.clipboard.writeText(t+' '+u);toast('Link copiado')}}catch{}}};
export const muda={
 cel:(b,[id])=>{const e=ev(id),k=b.dataset.k;if(faltam(e.dt)>0||(k=='out'&&b.checked&&!e.cel.in)){toast(faltam(e.dt)>0?'O check-in abre no dia do culto.':'Faça o check-in primeiro.');b.checked=false;return}
  (b.checked?(k=='in'?fluxo.celIn(e):fluxo.celOut(e)):fluxo.celDesfaz(k=='in'?{...e,cel:{...e.cel,out:0}}:e)).catch(()=>toast('Não salvou. Confira a internet.'))},
 ent:(b,[id])=>fluxo.material(ev(id),b.dataset.k,b.checked).catch(()=>toast('Não salvou. Confira a internet.')),
 chk:(b,[id])=>{const f=new Set(store.get('chk.'+id,[]));b.checked?f.add(b.value):f.delete(b.value);store.set('chk.'+id,[...f]);
  b.closest('.meta').classList.toggle('bateu',b.checked);const c=[...b.closest('.lista').querySelectorAll('.meta input')],fe=c.filter(x=>x.checked).length;$('chkn').textContent=fe;$('chkfalta').textContent=faltaMeta(c.length-fe);
  document.querySelectorAll('#placarm .segs i').forEach((x,i)=>x.classList.toggle('s',i<fe));$('placarm').classList.toggle('fim',fe==c.length);$('chkfim').hidden=fe!=c.length}};

// ---- liderança: quem faz o quê neste culto
// Mostra o que cada um fez no último culto dele, para o líder ir revezando.
function definir(e){const g=quemServe(e).filter(p=>p.id&&situacao(e,p)!='nao'),F={};for(const p of g)F[p.id]=[...funcaoNo(e,p.id)];
 const antes=u=>{const a=EV().filter(x=>x.dt<e.dt&&x.id!=e.id&&funcaoNo(x,u).length&&x.r[u]&&x.r[u].vai).pop();return a?`No último culto (${curto(a.dt)}): ${nomesFuncao(funcaoNo(a,u)).toLowerCase()}`:''};
 const c=cheia('Quem faz o quê',`<p class="mut peq" style="margin:4px 0 14px">${esc(e.nome)}, ${semana(e.dt).toLowerCase()} ${curto(e.dt)}. Cada um recebe um aviso com a função e a lista do que fazer.</p><div id="fxq"></div>`,
  async()=>{await fluxo.definirFuncoes(e,{...e.func,...F});toast('Funções definidas')});
 const pinta=()=>$('fxq').innerHTML=g.map(p=>{const z=situacao(e,p),a=antes(p.id);return`<div class="cartao mesa" data-u="${esc(p.id)}"><div class="fila">${av(p.id,'p')}<span class="cresce"><b>${esc(p.nome)}</b>${z=='espera'||a?`<br><small class="mut">${[z=='espera'?'Ainda não confirmou':'',esc(a)].filter(Boolean).join('. ')}</small>`:''}</span></div><div class="crits">${funcoes().map(f=>`<button type="button" class="crit" data-u="${esc(p.id)}" data-f="${esc(f.id)}" aria-pressed="${F[p.id].includes(f.id)}">${esc(f.nome)}</button>`).join('')}</div></div>`}).join('');
 pinta();c.onclick=x=>{const b=x.target.closest('[data-f]');if(!b)return;const l=F[b.dataset.u],k=b.dataset.f;F[b.dataset.u]=l.includes(k)?l.filter(y=>y!=k):[...l,k];pinta()}}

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
<h3>Briefing</h3><label class="campo" style="margin-top:4px">O que a liderança espera deste culto. Um ponto por linha<textarea id="fb" rows="5" maxlength="3000">${esc(e?e.brief.join('\n'):'')}</textarea></label>
<h3>Envio de material</h3><label class="campo" style="margin-top:4px">Nome do álbum no Lightroom<input id="fa" maxlength="80" placeholder="Em branco: data e nome do evento" value="${esc(e?e.album:'')}"></label>
${pastaUnica()?'<p class="nota" style="margin-top:12px">Vídeos: todo evento usa a pasta única do time (Admin > Ajustes do app).</p>':''}<label class="campo" ${pastaUnica()?'hidden':''}>Link da pasta de vídeos (Drive)<input id="fg" type="url" inputmode="url" placeholder="${pastas.ligado()?'Em branco: o app cria a pasta sozinho':'https://'}" value="${esc(e?e.driveEv:'')}"></label>
<details class="rec" style="border:0"><summary style="min-height:44px">Link do álbum para abrir no navegador (opcional)${ic('seta','p seta')}</summary><div class="dentro"><label class="campo" style="margin-top:0">Link compartilhado do Lightroom<input id="fl" type="url" inputmode="url" placeholder="https://" value="${esc(e?e.lr:'')}"></label></div></details>
${novo?'':'<button class="bt perigo larga" type="button" id="fx" style="margin-top:28px">Excluir evento</button>'}`,
  async()=>{const d={nome:$('fn').value.trim(),data:$('fd').value,chegada:$('fc').value,culto:$('fu').value,times:ts.filter(k=>k!='*'),todos:ts.includes('*'),pessoas:ps,
    brief:$('fb').value.split('\n').map(x=>x.trim()).filter(Boolean).slice(0,40),lightroom:$('fl').value.trim(),drive:$('fg').value.trim(),album:$('fa').value.replace(/\s+/g,' ').trim()};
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
