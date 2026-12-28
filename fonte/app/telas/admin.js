// Área de admin: números, pessoas (aprovar, papéis, pausar, remover), times, conteúdo e ajustes.
import {$,esc,fmt,curto,semana,mes3,plural,primeiro,lista,zap,base,link,id6,ha,ir} from '../util.js';
import {E,T,emailDe,podeConversar,times,ordem,doTime,semTime,funcoes,nomeFuncao,checklist,atalhos,PAPEL,CORES,NOTAS,lider,admin,pessoa,nomeDe,futuros,situ,numeros,presencas,rotuloTimes,lideresDoTime,mudou,proximoDia,oQueFalta,pastaUnica,fichaDe,idade,IDADE_MIN} from '../dados.js';
import {CATS,PADRAO} from '../guias.padrao.js';
import {acoes} from '../nuvem.js';
import {ic,av,chip,ponto,topo,sec,linha,opcao,vazio,folha,fechar,cheia,toast,erroTela,confirmar,euBt} from '../ui.js';
import * as fluxo from '../fluxos.js';
import {QR} from '../qr.js';
import {editarEvento} from './evento.js';
import {editarGuia} from './guias.js';
import * as pastas from '../pastas.js';
import * as celular from './celular.js';
import {linhasFicha} from './perfil.js';
import * as fechar_ from './fechar.js';
import {juiz,ativo,possoLigar,paraFechar,temporadaAcabou} from '../jogo.js';
// eventos que ainda vão acontecer e estão sem pasta de vídeos
const semPasta=()=>futuros().filter(e=>!e.drive);

export const guarda=()=>lider();
let filtro='todos',busca='';
const bloco=(href,icone,titulo,sub,attrs='',cor='')=>`<${href?'a':'button'} class="bloco" ${href?`href="#${href}"`:''} ${attrs} style="text-decoration:none"><span class="icone ${cor}">${ic(icone)}</span><b>${titulo}</b><small>${sub}</small></${href?'a':'button'}>`;
const medidor=(rot,v,base,dica,bom=true)=>`<div class="cartao" style="margin-bottom:8px"><div class="fila entre"><b>${rot}</b><b class="cond" style="font-size:22px">${v==null?'sem dados':v+'%'}</b></div>${v==null?'':`<div class="barra ${bom?'ok':''}" style="margin:8px 0 6px"><i style="width:${v}%"></i></div>`}<p class="nota">${v==null?dica:base}</p></div>`;

// ---- jogo: a coordenação começa (uma vez); depois só o juiz vê "Fechar cultos". Líder e coordenação que não é juiz não veem nada disso.
function jogoBloco(){if(E.jogo===null)return admin()?bloco('','trofeu','Jogo: começar','Pontos, placar e loja de enfeites','data-a="jcomecar"'):'';
 if(!juiz())return'';
 // começo que parou no meio (sem internet, por exemplo): dá para terminar sem dar o bônus duas vezes
 if(!E.jogo.fundador)return bloco('','trofeu','Jogo: terminar o começo','Falta dar o bônus a todo mundo','data-a="jcomecar"','acc');
 const n=paraFechar().length;return n||temporadaAcabou()?bloco('admin/fechar','trofeu',`Fechar cultos (${n})`,n?'Lançar os pontos do jogo':'A temporada terminou','','acc'):''}
// ---- "o próximo culto está resolvido?": verde, ou a lista do que falta; cada linha abre onde se resolve
function resolvido(){const l=proximoDia();if(!l.length)return'';const x=l.map(e=>[e,oQueFalta(e)]),n=x.reduce((s,[,f])=>s+f.length,0),dt=l[0].dt,dia=`${semana(dt)}, ${curto(dt)}`;
 return`<div class="cartao" id="resolvido" style="margin-top:12px"><div class="fila"><span class="icone ${n?'amb':'ok'}">${ic(n?'relogio':'certo')}</span><div class="cresce"><b>${n?`${dia}: ${plural(n,'falta','faltam')} ${n} ${plural(n,'coisa','coisas')}`:`${dia} está resolvido`}</b>${n?'':'<p class="mut peq">Time confirmado, funções definidas, briefing e pasta prontos.</p>'}</div></div>${x.filter(([,f])=>f.length).map(([e,f])=>`<h3 style="font-size:14px;color:var(--mut);font-weight:550;margin:12px 0 0">${esc(e.nome)}, ${esc(rotuloTimes(e))}</h3>${f.map(i=>`<a class="lin" style="min-height:44px" href="#ev/${esc(e.id)}/${i.aba}"><span class="tx"><b style="font-weight:500">${esc(i.t)}</b></span>${ic('seta')}</a>`).join('')}`).join('')}</div>`}
// ---- início da área
function hub(){const A=admin(),n=numeros(),fut=n.fut.slice(0,3);
 let h=topo('Área de admin',{acoes:euBt()});
 h+=`<div class="tiles"><a class="tile" href="#admin/pessoas" style="text-decoration:none"><b>${E.gente.length}</b><span>Cadastrados</span></a><a class="tile" href="#admin/pessoas" data-a="filtro" data-f="pend" style="text-decoration:none"><b>${E.pend.length}</b><span>Para aprovar</span></a><a class="tile" href="#admin/pessoas" data-a="filtro" data-f="semtime" style="text-decoration:none"><b>${semTime().length}</b><span>Sem time</span></a></div>`;
 h+=resolvido()+sec('Próximos cultos',`<a href="#escala">Ver a escala</a>`)+(fut.length?`<div class="lista">${fut.map(e=>{const s=situ(e),t=s.s+s.n+s.f,x=[s.s?`${s.s} ${plural(s.s,'confirmou','confirmaram')}`:'',s.n?`${s.n} não ${plural(s.n,'vai','vão')}`:'',s.f?`${s.f} sem resposta`:''].filter(Boolean).join(', ');
   return`<a class="lin" href="#ev/${esc(e.id)}/equipe" style="align-items:flex-start"><span class="data"><b>${fmt(e.dt,{day:'2-digit'})}</b><small>${mes3(e.dt)}</small></span><span class="tx"><b>${esc(e.nome)}<span class="mut" style="font-weight:400"> · ${esc(rotuloTimes(e))}</span></b>${t?`<span class="segb">${s.s?`<i class="s" style="flex:${s.s}"></i>`:''}${s.n?`<i class="n" style="flex:${s.n}"></i>`:''}${s.f?`<i class="f" style="flex:${s.f}"></i>`:''}</span>`:''}<small>${x||(e.todos?'Aberto. Ninguém respondeu ainda.':'Ninguém com conta nessa escala.')}</small></span></a>`}).join('')}</div><p class="leg"><span><i class="s"></i>Confirmou</span><span><i class="n"></i>Não vai</span><span><i class="f"></i>Sem resposta</span></p>`:vazio('agenda','Nenhum culto marcado','',`<button class="bt m" data-a="novoev" style="margin-top:8px">${ic('mais','p')}Criar evento</button>`));
 h+=sec('Ferramentas')+`<div class="grade">
${jogoBloco()}
${(([c,t])=>bloco('','celular','Celular da mídia',t,'data-a="celhist"',c))(celular.resumo())}
${bloco('admin/pessoas','gente','Pessoas',E.pend.length?`${E.pend.length} para aprovar`:'Aprovar, papéis e acesso','',E.pend.length?'acc':'')}
${bloco('','agenda','Novo evento','Culto, batismo, conferência','data-a="novoev"')}
${bloco('recados/mural','megafone','Recado no mural','Avisa o time todo ou um time')}
${bloco('admin/numeros','lista','Números','Presença e entrega de material')}
${A?bloco('admin/times','ajuste','Times','Nomes, cores, líderes'):''}
${A?bloco('admin/guias','livro','Guias','Criar, editar e esconder'):''}
${A?bloco('admin/ajustes','lapis','Ajustes do app','O que fazer, funções, atalhos'):''}
${pastas.ligado()&&semPasta().length?bloco('','video','Pastas do Drive',`Criar a pasta de vídeos de ${semPasta().length} ${plural(semPasta().length,'evento','eventos')}`,'data-a="pastas"'):''}
${bloco('','qr','Convidar','QR code e link do app','data-a="convidar"')}
${bloco('','pessoa','Ver como voluntário','O app sem as ferramentas de líder','data-a="previa"')}
</div>`;
 if(E.log.length)h+=sec('Atividade recente')+`<div class="lista">${E.log.slice(0,8).map(l=>`<div class="lin" style="min-height:48px"><span class="tx"><b style="font-weight:500">${esc(primeiro(l.nome))}: ${esc(l.texto)}</b><small class="min">${ha(l.criado)}</small></span></div>`).join('')}</div>`;
 if(A&&E.config.felicitometro&&E.humor!==null){const l=E.humores,c=k=>l.filter(x=>x.nota==k).length,val=l.filter(x=>x.nota>0),mx=Math.max(1,...NOTAS.map(([k])=>c(k))),bx=val.filter(x=>x.nota<=2),tx=l.filter(x=>x.texto);
  h+=sec('Felicitômetro da semana')+`<div class="cartao"><p class="mut peq">${l.length} de ${E.gente.length} responderam${val.length?`. Média ${(val.reduce((a,x)=>a+x.nota,0)/val.length).toFixed(1).replace('.',',')} de 5`:''}.</p>${NOTAS.map(([k,t])=>`<div class="fila entre peq" style="margin-top:10px"><span>${t}</span><b>${c(k)}</b></div><div class="barra" style="margin-top:4px"><i style="width:${c(k)/mx*100}%"></i></div>`).join('')}${bx.length?`<p class="nota" style="margin-top:12px">Vale uma conversa: ${esc(lista(bx.map(x=>nomeDe(x.uid)||'Alguém')))}.</p>`:''}${tx.map(x=>`<p class="peq" style="margin-top:8px"><b>${esc(nomeDe(x.uid)||'Alguém')}:</b> ${esc(x.texto)}</p>`).join('')}</div>`}
 return h}

// ---- pessoas
const FILTROS=[['todos','Todos'],['pend','Para aprovar'],['lideres','Liderança'],['semtime','Sem time'],['bloq','Pausados']];
function listaPessoas(){const q=busca.trim().toLowerCase();
 let l=filtro=='pend'?E.pend:filtro=='bloq'?E.bloq:filtro=='lideres'?E.gente.filter(p=>p.papel!='voluntario'):filtro=='semtime'?semTime():[...E.pend,...E.gente,...E.bloq];
 if(q)l=l.filter(p=>(p.nome+' '+(admin()?emailDe(p):'')).toLowerCase().includes(q));
 return l.length?`<div class="lista">${l.map(p=>{const ts=(p.times||[]).filter(k=>T(k)).map(k=>T(k).nome).join(' e ')||'Sem time',st=p.status=='pendente'?chip('Aprovar','amb'):p.status=='bloqueado'?chip('Pausado','nao'):p.papel!='voluntario'?chip(PAPEL[p.papel]):'';
  return`<button class="lin" data-a="pessoa" data-p="${esc(p.id)}">${av(p)}<span class="tx"><b>${esc(p.nome)}</b><small>${esc([ts,...(p.funcoes||[]).map(nomeFuncao).filter(Boolean)].join(', '))}</small>${admin()&&emailDe(p)?`<small class="min">${esc(emailDe(p))}</small>`:''}</span>${st}${ic('seta')}</button>`}).join('')}</div>`
  :vazio('gente',q?'Ninguém com esse nome':filtro=='pend'?'Ninguém esperando aprovação':'Ninguém aqui','')}
function pessoas(){const n={pend:E.pend.length,bloq:E.bloq.length};
 return topo('Pessoas',{volta:'admin',acoes:`<button class="bt m" data-a="convidar">${ic('qr','p')}Convidar</button>`})+
 `<label class="busca"><span>${ic('busca','p')}</span><input id="pb" type="search" placeholder="Buscar pelo nome" value="${esc(busca)}" autocomplete="off" aria-label="Buscar pessoa"></label>
<div class="fila" style="overflow-x:auto;margin:12px -16px;padding:0 16px;scrollbar-width:none">${FILTROS.map(([k,t])=>`<button class="chip ${filtro==k?'':'vz'}" data-a="filtro" data-f="${k}" aria-pressed="${filtro==k}" style="min-height:44px;${filtro==k?'background:var(--ink);color:var(--bg)':''}">${t}${n[k]?` (${n[k]})`:''}</button>`).join('')}</div><div id="pl">${listaPessoas()}</div>`}
// Ficha de uma pessoa (usada aqui e na tela Equipe).
export function fichaPessoa(id){const p=pessoa(id);if(!p||!lider())return;const A=admin(),eu=p.id==E.eu.uid,pend=p.status=='pendente',bloq=p.status=='bloqueado';
 let ts=[...(p.times||[])].filter(k=>T(k)&&!T(k).arquivado),fs=[...(p.funcoes||[])],papel=p.papel||'voluntario';
 const podeMexer=A||p.papel=='voluntario';
 const c=folha(p.nome,A?emailDe(p):'',`<div class="fila" style="margin:6px 0 4px">${av(p)}${pend?chip('Esperando aprovação','amb'):bloq?chip('Acesso pausado','nao'):chip(PAPEL[p.papel]||'')}</div>
${(f=>`<dl class="dados" id="fdados" style="margin-top:12px">${f?linhasFicha(f):'<p class="mut peq">Ainda não preencheu idade, célula e Instagram.</p>'}</dl>${f&&idade(f.nasc)!==null&&idade(f.nasc)<IDADE_MIN?`<p class="aviso">Tem menos de ${IDADE_MIN} anos, a idade mínima para servir.</p>`:''}`)(fichaDe(p.id))}
<h3 class="fh">Time</h3><div id="ft"></div><h3 class="fh">O que faz</h3><div id="ff"></div>
${A&&!eu?`<h3 class="fh">Papel</h3><div id="fpp"></div>`:''}
<p class="aviso" id="ferr"></p>
${pend?'<p class="nota" style="margin-top:10px">Só aprove quem você conhece e sabe que é do time.</p>':''}
${podeMexer?`<button class="bt p larga" id="fs" style="margin-top:14px">${pend?'Aprovar e liberar o acesso':bloq?'Salvar':'Salvar'}</button>`:'<p class="nota" style="margin-top:12px">Só a coordenação altera o cadastro de líderes.</p>'}
${podeConversar(p.id)?`<button class="bt larga" id="fm" style="margin-top:8px">${ic('recado','p')}Mandar mensagem</button>`:''}
${podeMexer&&!eu&&!pend?`<button class="bt larga" id="fb" style="margin-top:8px">${ic(bloq?'certo':'cadeado','p')}${bloq?'Reativar o acesso':'Pausar o acesso'}</button>`:''}
${A&&p.foto?`<button class="bt larga" id="ffoto" style="margin-top:8px">${ic('imagem','p')}Remover foto</button>`:''}
${A&&!eu?`<button class="bt perigo larga" id="fx" style="margin-top:8px">${pend?'Recusar cadastro':'Remover do app'}</button>`:''}`);
 const DESC={voluntario:'Vê a escala, responde e conversa com a liderança',lider:'Cria eventos e briefing, aprova pessoas, lê as conversas',admin:'Tudo: papéis, times, guias e ajustes'};
 const pt=()=>{$('ft').innerHTML=ordem().map(k=>opcao({attrs:`data-k="${esc(k)}"`,titulo:esc(T(k).nome),on:ts.includes(k),antes:ponto(k)})).join('');
  $('ff').innerHTML=funcoes().map(f=>opcao({attrs:`data-f="${esc(f.id)}"`,titulo:esc(f.nome),on:fs.includes(f.id)})).join('');
  if($('fpp'))$('fpp').innerHTML=Object.entries(PAPEL).map(([k,n])=>opcao({attrs:`data-r="${k}"`,titulo:n,sub:DESC[k],on:papel==k,radio:true})).join('')};pt();
 c.querySelectorAll('.fh').forEach(x=>x.style.cssText='font-size:14px;color:var(--mut);font-weight:550;margin:16px 0 2px');
 const troca=(l,k)=>l.includes(k)?l.filter(y=>y!=k):[...l,k],falha=e=>{console.warn(e);$('ferr').textContent=e&&e.code=='permission-denied'?'Só a liderança faz isso. Se precisar, fale com a coordenação.':'Não salvou. Confira a internet.'};
 c.onclick=e=>{const b=e.target.closest('[data-k],[data-f],[data-r]');if(!b||!podeMexer)return;if(b.dataset.k)ts=troca(ts,b.dataset.k);else if(b.dataset.f)fs=troca(fs,b.dataset.f);else papel=b.dataset.r;pt()};
 if($('fs'))$('fs').onclick=()=>{const d={times:ts,funcoes:fs,...(A&&!eu?{papel}:{})};
  (pend?fluxo.aprovar(p,d):acoes.pessoa(p.id,d)).then(()=>{const mp=!pend&&d.papel&&d.papel!=p.papel;if(mp)fluxo.registrar(`${p.nome} agora é ${PAPEL[d.papel].toLowerCase()}`);fechar();toast(pend?`${primeiro(p.nome)} já pode usar o app`:mp?`${primeiro(p.nome)} agora é ${PAPEL[d.papel].toLowerCase()}`:'Cadastro salvo')}).catch(falha)};
 if($('fm'))$('fm').onclick=()=>{fechar();ir('conversa/'+p.id)};
 if($('ffoto'))$('ffoto').onclick=()=>{fechar();fluxo.tirarFotoDe(p).then(()=>toast('Foto removida')).catch(erroTela)};
 if($('fb'))$('fb').onclick=async()=>{try{if(bloq){fechar();await acoes.pessoa(p.id,{status:'ativo'});fluxo.registrar(`Reativou o acesso de ${p.nome}`);toast('Acesso reativado')}
  else if(await confirmar(`Pausar o acesso de ${primeiro(p.nome)}?`,'A pessoa não consegue mais abrir o app até você reativar. O cadastro e o histórico ficam guardados.','Pausar o acesso')){await acoes.pessoa(p.id,{status:'bloqueado'});fluxo.registrar(`Pausou o acesso de ${p.nome}`);toast('Acesso pausado')}}catch(x){erroTela(x)}};
 if($('fx'))$('fx').onclick=async()=>{try{if(await confirmar(pend?`Recusar o cadastro de ${primeiro(p.nome)}?`:`Remover ${primeiro(p.nome)} do app?`,'O cadastro é apagado. Se a pessoa entrar de novo, começa do zero.',pend?'Recusar':'Remover')){await acoes.removerPessoa(p.id);fluxo.registrar(`${pend?'Recusou o cadastro de':'Removeu'} ${p.nome}`);toast(pend?'Cadastro recusado':'Pessoa removida')}}catch(x){erroTela(x)}}}

// ---- times
function telaTimes(){const t=times();
 return topo('Times',{volta:'admin',acoes:`<button class="bt m p" data-a="novotime">${ic('mais','p')}Novo</button>`})+`<div class="lista">${ordem(true).map(k=>{const g=doTime(k),ld=lideresDoTime(k).map(nomeDe).map(primeiro);
  return`<button class="lin" data-a="time" data-k="${esc(k)}"><span class="icone" style="background:${esc(t[k].cor)}"></span><span class="tx"><b>${esc(t[k].nome)}${t[k].arquivado?' <span class="mut" style="font-weight:400">(arquivado)</span>':''}</b><small>${g.length} ${plural(g.length,'pessoa','pessoas')}${ld.length?'. Líder: '+esc(lista(ld)):''}</small>${t[k].quando?`<small class="min">${esc(t[k].quando)}</small>`:''}</span>${ic('seta')}</button>`}).join('')}</div><p class="nota" style="margin-top:12px">Para pôr alguém num time, abra a pessoa em Pessoas.</p>`}
// Nome, cor e "quando" vão para config/times (quem se cadastra lê). Líder e nomes sem conta vão para config/app.
function salvarTimes(t,extra={}){const pub={},info={};for(const k in t){const{lider,semConta,...resto}=t[k];pub[k]=resto;info[k]={lider:lider||'',semConta:semConta||[]}}
 return acoes.config({times:pub,timesInfo:info,...extra})}
function editarTime(k){const novo=!k,atual=JSON.parse(JSON.stringify(times())),t=novo?{nome:'',cor:CORES.find(c=>!Object.values(atual).some(x=>x.cor==c))||CORES[0],quando:'',lider:'',semConta:[]}:atual[k];let cor=t.cor;
 const cand=novo?E.gente:E.gente.filter(p=>(p.times||[]).includes(k)||p.papel!='voluntario');
 cheia(novo?'Novo time':'Editar time',`<label class="campo">Nome<input id="tn" required maxlength="30" value="${esc(t.nome)}"></label>
<h3>Cor</h3><div class="cores" id="tc"></div>
<label class="campo">Quando serve<input id="tq" maxlength="60" value="${esc(t.quando||'')}" placeholder="Ex.: 1º e 3º domingo, de manhã"></label>
<label class="campo">Líder do time<select id="tl"><option value="">Quem tem papel de líder no time</option>${cand.map(p=>`<option value="${esc(p.id)}" ${t.lider==p.id?'selected':''}>${esc(p.nome)}</option>`).join('')}</select></label>
<label class="campo">Pessoas ainda sem conta no app (uma por linha)<textarea id="ts" rows="4" maxlength="400">${esc((t.semConta||[]).join('\n'))}</textarea></label>
<p class="nota" style="margin-top:6px">Elas aparecem na escala com o aviso "sem conta". Quando a pessoa se cadastrar, o nome some daqui sozinho.</p>
${novo?'':`<button class="bt larga" type="button" id="ta" style="margin-top:24px">${t.arquivado?'Reativar este time':'Arquivar este time'}</button>`}`,
  async()=>{const nome=$('tn').value.trim();if(!nome)throw{mensagem:'Dê um nome ao time.'};const id=k||'t'+id6();
   atual[id]={...t,nome,cor,quando:$('tq').value.trim(),lider:$('tl').value,semConta:$('ts').value.split('\n').map(x=>x.trim()).filter(Boolean).slice(0,20)};
   await salvarTimes(atual,{ordem:[...new Set([...ordem(true),id])]});fluxo.registrar(`${novo?'Criou':'Editou'} o time ${nome}`);toast('Time salvo')});
 const pc=()=>$('tc').innerHTML=CORES.map(c=>`<button type="button" style="--c:${c}" data-c="${c}" aria-pressed="${c==cor}" aria-label="Cor ${c}"></button>`).join('');pc();
 $('tc').onclick=e=>{const b=e.target.closest('[data-c]');if(b){cor=b.dataset.c;pc()}};
 if($('ta'))$('ta').onclick=async()=>{const n=futuros().filter(e=>e.times.includes(k)).length;
  if(!t.arquivado&&n){$('cheiaerr').textContent=`Este time ainda tem ${n} ${plural(n,'culto marcado','cultos marcados')}. Troque o time desses cultos (ou exclua) antes de arquivar.`;return}
  $('cheia').close();atual[k]={...t,arquivado:!t.arquivado};try{await salvarTimes(atual);toast(t.arquivado?'Time reativado':'Time arquivado')}catch(x){erroTela(x)}}}

// ---- números
function telaNumeros(){const n=numeros(),pr=presencas(),com=pr.filter(x=>x.e),sem=pr.filter(x=>!x.e);
 return topo('Números',{volta:'admin'})+`<p class="mut peq" style="margin-bottom:12px">Os três números da conversa mensal com os líderes.</p>`+
 medidor('Presenças confirmadas',n.confirmacao,`De ${n.baseConf} escalas nos últimos cultos. Meta: acima de 60%.`,'Aparece depois do primeiro culto com respostas no app.')+
 medidor('Avisaram que não iam',n.ausencia,'Quanto menor, melhor. Conta quem avisou pelo app.','Aparece depois do primeiro culto com respostas no app.',false)+
 medidor('Cultos com material enviado',n.material,`De ${n.baseMat} ${plural(n.baseMat,'culto','cultos')} com álbum ou pasta. Conta quando alguém marca "Já enviei".`,'Aparece quando um culto com álbum ou pasta já tiver passado.')+
 sec('Presença por pessoa')+(com.length?`<div class="cartao tbrol"><table class="tb"><tr><th>Pessoa</th><th>Escalas</th><th>Sim</th><th>Não</th><th>Sem resp.</th></tr>${com.map(x=>`<tr><td>${esc(x.nome)}</td><td>${x.e}</td><td>${x.s}</td><td>${x.n}</td><td>${x.f}</td></tr>`).join('')}</table></div>`:'<p class="mut peq">Sem dados ainda.</p>')+
 (sem.length?`<p class="nota" style="margin-top:10px">Sem escala nos últimos 2 meses: ${esc(lista(sem.map(x=>x.nome)))}.</p>`:'')+
 sec('Pessoas por time')+`<div class="cartao">${ordem().map(k=>{const c=doTime(k).length,mx=Math.max(1,...ordem().map(z=>doTime(z).length));return`<div class="fila entre peq" style="margin-top:8px"><span class="fila">${ponto(k)}${esc(T(k).nome)}</span><b>${c}</b></div><div class="barra" style="margin-top:4px"><i style="width:${c/mx*100}%;background:var(--ink)"></i></div>`}).join('')}</div>`}

// ---- guias (lista com os escondidos) e ajustes
function telaGuias(){const m=new Map(PADRAO.map(g=>[g.id,g]));for(const g of E.guias)m.set(g.id,{...(m.get(g.id)||{}),...g});const l=[...m.values()].filter(g=>g.titulo);
 return topo('Guias',{volta:'admin',acoes:`<button class="bt m p" data-a="novoguia">${ic('mais','p')}Novo</button>`})+`<div class="lista">${l.map(g=>`<button class="lin" data-a="guia" data-g="${esc(g.id)}"><span class="icone">${ic(g.oculto?'cadeado':'papel')}</span><span class="tx"><b>${esc(g.titulo)}</b><small>${esc((CATS.find(c=>c[0]==g.cat)||[,'Outros'])[1])}${g.oculto?'. Escondido':''}</small></span>${g.oculto?'<span class="lk peq">Mostrar</span>':ic('seta')}</button>`).join('')}</div>`}
function telaAjustes(){return topo('Ajustes do app',{volta:'admin'})+`<div class="lista">
${linha({attrs:'data-a="echeck"',icone:'lista',titulo:'Lista do que fazer',sub:`${checklist().flatMap(g=>g.itens).length} metas em ${checklist().length} partes`})}
${linha({attrs:'data-a="efun"',icone:'camera',titulo:'Funções',sub:esc(lista(funcoes().map(f=>f.nome)))})}
${linha({attrs:'data-a="evideos"',icone:'video',titulo:'Pasta dos vídeos brutos',sub:pastaUnica()?'Uma pasta só para todos os eventos':'Uma pasta por evento'})}
${linha({attrs:'data-a="ecapa"',icone:'imagem',titulo:'Foto da tela inicial',sub:E.config.capa?'Foto definida. Toque para trocar':'Uma foto do time no cartão do próximo culto'})}
${possoLigar()?linha({attrs:'data-a="jpausa"',icone:'trofeu',titulo:ativo()?'Pausar o jogo':'Ligar o jogo',sub:ativo()?'Pontos, placar e loja somem para o time':'Está pausado. Os pontos estão guardados'}):''}
${linha({attrs:'data-a="eatalhos"',icone:'link',titulo:'Atalhos da tela inicial',sub:atalhos().length?esc(lista(atalhos().map(a=>a.nome))):'Nenhum. Ex.: Lightroom, Drive, Instagram'})}
</div>`}

export function tela([sub,id]){return sub=='fechar'&&juiz()?fechar_.tela([id]):sub=='pessoas'?pessoas():sub=='times'&&admin()?telaTimes():sub=='numeros'?telaNumeros():sub=='guias'&&admin()?telaGuias():sub=='ajustes'&&admin()?telaAjustes():hub()}
export function ligar(t,[sub]){const i=$('pb');if(i)i.oninput=()=>{busca=i.value;$('pl').innerHTML=listaPessoas()}}
export function atualizar(){if($('pl'))$('pl').innerHTML=listaPessoas()}
export function convidar(){const t=`O app da mídia está no ar. Abre o link, entra com Google ou e-mail e escolhe o seu time:\n${base}\n\niPhone: abrir no Safari > Compartilhar > Adicionar à Tela de Início\nAndroid: abrir no Chrome > três pontinhos > Instalar app`;
 folha('Convidar para o app','Mostre o código ou mande o link.',`<div id="qr">${QR}</div><a class="bt p larga" target="_blank" rel="noopener" href="${esc(zap(t))}">Mandar no WhatsApp</a><button class="bt larga" id="cpl" style="margin-top:8px">Copiar link</button>`);
 $('cpl').onclick=async()=>{try{await navigator.clipboard.writeText(base);$('cpl').textContent='Link copiado'}catch{$('cpl').textContent=base}}}
const texto=(titulo,rotulo,valor,dica,salvar)=>cheia(titulo,`<label class="campo">${rotulo}<textarea id="ax" rows="12" maxlength="3000">${esc(valor)}</textarea></label><p class="nota" style="margin-top:8px">${dica}</p>`,()=>salvar($('ax').value));
export const ao={...fechar_.ao,
 jpausa:async()=>{
  if(ativo()){if(!await confirmar('Pausar o jogo?','Pontos, placar, loja e enfeites somem para todo mundo. Nada é apagado e você liga de novo quando quiser.','Pausar o jogo',false))return;
   try{await fluxo.pausarJogo();toast('Jogo pausado')}catch(x){console.warn(x);toast('Não pausou. Confira a internet.')}return}
  folha('Ligar o jogo','O time volta a ver pontos, placar e loja.',`<button class="bt p larga" id="jz0">Começar do zero hoje</button><p class="nota" style="margin:6px 0 14px">Os cultos de antes não contam. O que cada um já tem para gastar continua.</p><button class="bt larga" id="jz1">Continuar de onde parou</button><p class="nota" style="margin-top:6px">Os cultos dos últimos 45 dias ainda podem ser fechados.</p>`,'Cancelar');
  const liga=z=>{fechar();fluxo.ligarJogo(z).then(()=>toast('Jogo ligado')).catch(x=>{console.warn(x);toast('Não ligou. Confira a internet.')})};$('jz0').onclick=()=>liga(true);$('jz1').onclick=()=>liga(false)},
 jcomecar:async()=>{const n=E.gente.filter(p=>p.id!=E.eu.uid).length;
  if(!await confirmar('Começar o jogo?',`Cada culto passa a valer pontos, com placar e loja de enfeites. ${n} ${plural(n,'pessoa ganha','pessoas ganham')} 30 pontos de bônus agora. Você vira o juiz: lança os pontos e não joga.`,'Começar o jogo',false))return;
  toast('Começando o jogo...');try{const q=await fluxo.comecarJogo();toast(`Jogo começou. ${q} ${plural(q,'pessoa recebeu','pessoas receberam')} o bônus`)}catch(x){console.warn(x);toast(x&&x.code=='permission-denied'?'Só a coordenação começa o jogo.':'Não deu para terminar. Confira a internet e toque de novo.')}},
 pastas:async b=>{const l=semPasta();if(!await confirmar(`Criar ${l.length} ${plural(l.length,'pasta','pastas')} no Drive da mídia?`,'Uma pasta por evento, dentro de "Mídia SG - Vídeos brutos", com a data e o nome. O link fica guardado em cada evento.','Criar as pastas',false))return;
  toast('Criando as pastas...');try{const n=await pastas.criar(l);toast(`${n} ${plural(n,'pasta criada','pastas criadas')} no Drive`)}catch(x){console.warn(x);toast(pastas.erro(x))}},
 filtro:b=>{filtro=b.dataset.f;busca='';if(location.hash!='#admin/pessoas')ir('admin/pessoas');else ir('admin/pessoas')},
 pessoa:b=>fichaPessoa(b.dataset.p),
 celhist:()=>celular.historico(),
 novoev:()=>editarEvento(null),
 convidar,
 previa:()=>{E.previa=true;mudou();ir('inicio')},
 novotime:()=>editarTime(null),time:b=>editarTime(b.dataset.k),
 novoguia:()=>editarGuia(null),
 guia:b=>{const id=b.dataset.g,g=E.guias.find(x=>x.id==id);if(g&&g.oculto)return acoes.salvarGuia(id,{oculto:false}).then(()=>toast('Guia de volta'));
  const m={...(PADRAO.find(x=>x.id==id)||{}),...(g||{})};editarGuia(m)},
 echeck:()=>texto('Lista do que fazer','Uma linha por item. Comece com # para abrir uma parte',checklist().map(g=>'# '+g.grupo+'\n'+g.itens.join('\n')).join('\n'),'Exemplo: "# Antes do culto" e, embaixo, um item por linha. Item com a palavra "foto" aparece para quem fotografa, e com "stories" para quem faz stories. Para escolher você mesmo, comece a linha com [Fotografia], [Stories] ou [Todos]. Prazo vai depois de uma barra: "15 fotos destaque | até 20 min depois do culto". A parte "# Entregas" aparece em destaque.',
  async v=>{const l=[];for(const s of v.split('\n').map(x=>x.trim()).filter(Boolean)){if(s[0]=='#')l.push({grupo:s.replace(/^#\s*/,''),itens:[]});else{if(!l.length)l.push({grupo:'Checklist',itens:[]});l[l.length-1].itens.push(s)}}
   const ok=l.filter(g=>g.itens.length);if(!ok.length)throw{mensagem:'Escreva pelo menos um item.'};await acoes.config({checklist:ok});toast('Checklist salvo')}),
 efun:()=>texto('Funções','Uma função por linha',funcoes().map(f=>f.nome).join('\n'),'É o que a pessoa marca em "O que você faz".',
  async v=>{const at=funcoes(),ns=v.split('\n').map(x=>x.trim().slice(0,30)).filter(Boolean).slice(0,8),tem=n=>ns.some(x=>x.toLowerCase()==n.toLowerCase()),usados=new Set();
   // mesmo nome = mesma função; nome trocado na mesma linha = a função foi só renomeada (quem tinha marcado continua com ela)
   const l=ns.map((n,i)=>{let j=at.find(f=>f.nome.toLowerCase()==n.toLowerCase())||(at[i]&&!tem(at[i].nome)?at[i]:null);if(j&&usados.has(j.id))j=null;const id=j?j.id:'f'+id6();usados.add(id);return{id,nome:n}});if(!l.length)throw{mensagem:'Escreva pelo menos uma função.'};await acoes.config({funcoes:l});toast('Funções salvas')}),
 evideos:()=>cheia('Pasta dos vídeos brutos',`<label class="campo">Link da pasta no Drive<input id="vx" type="url" inputmode="url" placeholder="https://drive.google.com/..." value="${esc(E.config.pastaVideos||'')}"></label><p class="nota" style="margin-top:8px">Vale para todos os eventos. Cada pessoa cria dentro dela uma pasta com o nome e o dia. No Drive, a pasta precisa estar compartilhada como Editor, senão ninguém consegue subir. Deixe vazio para voltar a ter uma pasta por evento.</p>`,
  async()=>{const v=$('vx').value.trim();if(v&&!link(v))throw{mensagem:'O link precisa começar com https://'};await acoes.config({pastaVideos:v});toast(v?'Pasta salva':'Pasta removida')}),
 ecapa:()=>cheia('Foto da tela inicial',`<label class="campo">Link da imagem<input id="cx" type="url" inputmode="url" placeholder="https://" value="${esc(E.config.capa||'')}"></label><p class="nota" style="margin-top:8px">Cole o link direto de uma foto (termina em .jpg ou .png), por exemplo uma foto do Flickr da igreja. Ela aparece escurecida atrás do cartão do próximo culto de todo mundo. Deixe vazio para tirar.</p>`,
  async()=>{const v=$('cx').value.trim();if(v&&!link(v))throw{mensagem:'O link precisa começar com https://'};await acoes.config({capa:v});toast(v?'Foto salva':'Foto removida')}),
 eatalhos:()=>texto('Atalhos da tela inicial','Um por linha: Nome | https://link',(E.config.atalhos||[]).map(a=>a.nome+' | '+a.url).join('\n'),'Aparecem como botões no fim da tela inicial de todo mundo.',
  async v=>{const l=[];for(const s of v.split('\n').map(x=>x.trim()).filter(Boolean)){const[n,u]=s.split('|').map(x=>(x||'').trim());if(!n||!link(u))throw{mensagem:`Confira esta linha: "${s}". Precisa ser Nome | https://link`};l.push({nome:n.slice(0,24),url:link(u)})}
   await acoes.config({atalhos:l.slice(0,6)});toast('Atalhos salvos')})};
