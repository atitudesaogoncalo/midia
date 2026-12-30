// Estado do app e tudo que se calcula a partir dele. Quem grava no banco é o nuvem.js.
import {store,hhmm,dataDe,hoje,faltam,link,primeiro,lista,semana,curto} from './util.js';

export const E={
 fase:'carregando', // carregando | fora | cadastro | pendente | bloqueado | dentro | semrede
 user:null,eu:null,
 gente:[],pend:[],bloq:[],
 eventos:null,avisos:[],conversas:[],msgs:{},guias:[],recados:[],config:{},
 cfgOk:false,chat:{},humor:null,humores:[],log:[],contatos:{},genteOk:false,previa:false,
 // jogo: config/jogo (undefined = ainda não sei; null = não existe), minha carteira, meus lançamentos, placar da temporada, cultos fechados e, só para o juiz, todas as carteiras
 jogo:undefined,carteira:null,lancamentos:[],placar:null,fechamentos:{},carteiras:null,
 // fichas: a minha (undefined = ainda não sei; null = não preenchi) e, para a liderança, as de todos {uid:{nasc,celula,insta}}
 ficha:undefined,fichas:{}};
export const pronto=()=>E.fase=='dentro'&&E.eventos!==null&&E.genteOk;

const ouvintes=new Set();let marcado=false;
export const assinar=f=>{ouvintes.add(f);return()=>ouvintes.delete(f)};
// Junta várias mudanças seguidas numa pintura só.
export function mudou(){if(marcado)return;marcado=true;queueMicrotask(()=>{marcado=false;cache=null;ouvintes.forEach(f=>{try{f()}catch(e){console.error(e)}})})}

export const PAPEL={voluntario:'Voluntário',lider:'Líder',admin:'Coordenação'};
export const NOTAS=[[5,'Muito bem'],[4,'Bem'],[3,'Mais ou menos'],[2,'Mal'],[1,'Muito mal']];
const TIMES_PADRAO={
 manha:{nome:'Faíscas',cor:'#e0a100',quando:'1º e 3º domingo, de manhã',semConta:DEMO?[]:['Dio','Rufino','Rafael']},
 sent:{nome:'Sentinelas',cor:'#2a8f9a',quando:'2º e 4º domingo, de manhã',semConta:DEMO?[]:['Thays','Fabio','André','Luani']},
 inc:{nome:'Incendiários',cor:'#d9381e',quando:'1º e 3º domingo, à noite',semConta:DEMO?[]:['Daniel']},
 ecos:{nome:'Ecos',cor:'#8a5fd0',quando:'2º e 4º domingo, à noite',semConta:DEMO?[]:['Sandy']},
 // time extra: só para um evento. Não aparece para quem está se cadastrando.
 ...(DEMO?{}:{virada:{nome:'Virada',cor:'#c2417f',quando:'Só no culto de 31/12',extra:true,semConta:['Raphael','Daniel']}})};
export const timesPadrao=()=>JSON.parse(JSON.stringify(TIMES_PADRAO));
const FUNCOES_PADRAO=[{id:'fotografia',nome:'Fotografia'},{id:'stories',nome:'Stories'}];
// Só o que se faz no dia, em poucas palavras. Combinados (colete, roupa, chegar antes) moram no guia "Os combinados do time".
// "Texto | prazo" põe o prazo embaixo; número na frente vira número grande; a parte "Entregas" ganha destaque.
export const CHECK_PADRAO=[
 {grupo:'Antes do culto',itens:['Orar com a intercessão','Fotos do templo','Stories da chegada']},
 {grupo:'Durante',itens:['Fotos do altar','Fotos da adoração','Stories do louvor','Stories da palavra']},
 {grupo:'Depois',itens:['Fotos do pós-culto','[Stories] Convite para o próximo culto']},
 {grupo:'Entregas',itens:['15 fotos destaque | até 20 min depois do culto','45 fotos | até o dia seguinte','[Stories] Vídeos brutos | na pasta do Drive']}];
export const CORES=['#e0a100','#2a8f9a','#d9381e','#8a5fd0','#3f8f4f','#d9620f','#3d6fd9','#c2417f'];

// ---- configuração (times, funções, checklist): o banco manda; sem nada lá, vale o padrão
// Nome, cor e "quando" vêm de config/times (quem está se cadastrando lê); líder e pessoas sem conta, de config/app (timesInfo).
let tCfg=null,tJunto=null;
export const times=()=>{const c=E.config.times;if(!(c&&Object.keys(c).length))return TIMES_PADRAO;
 if(E.config!==tCfg){tCfg=E.config;const i=E.config.timesInfo||{};tJunto={};for(const k in c)tJunto[k]={...c[k],...(i[k]||{})}}return tJunto};
export const T=k=>times()[k];
export const ordem=(arq=false)=>{const t=times(),o=(E.config.ordem||[]).filter(k=>t[k]);return[...o,...Object.keys(t).filter(k=>!o.includes(k))].filter(k=>arq||!t[k].arquivado)};
export const funcoes=()=>Array.isArray(E.config.funcoes)&&E.config.funcoes.length?E.config.funcoes:FUNCOES_PADRAO;
export const nomeFuncao=id=>(funcoes().find(f=>f.id==id)||{}).nome||'';
export const checklist=()=>Array.isArray(E.config.checklist)&&E.config.checklist.length?E.config.checklist:CHECK_PADRAO;
export const capa=()=>link(E.config.capa);
export const atalhos=()=>Array.isArray(E.config.atalhos)?E.config.atalhos.filter(a=>a&&a.nome&&link(a.url)):[];

// ---- função de cada pessoa num culto: quem define é o líder, a cada escala (no time todo mundo faz um pouco de tudo).
// evento.func = {uid:['fotografia',...]}. Quem cobre alguém herda a função dela, até o líder definir outra.
export function funcaoNo(e,u){const ok=l=>(Array.isArray(l)?l:[]).filter(nomeFuncao),l=ok(e.func[u]);if(l.length)return l;const o=cobre(e,u);return o?ok(e.func[o]):[]}
export const nomesFuncao=l=>l.map(nomeFuncao).filter(Boolean).join(' e ');
// Item da lista do que fazer: vale para uma função quando começa com [Fotografia] ou [Stories]; sem isso, as palavras "foto" e "stories" decidem. O resto é de todo mundo.
export function itemDe(x){const m=/^\[([^\]]+)\]\s*(.+)$/.exec(x);
 if(m){const f=funcoes().find(f=>f.nome.toLowerCase()==m[1].trim().toLowerCase());return{txt:m[2],func:f?f.id:''}}
 const tem=id=>!!nomeFuncao(id);return{txt:x,func:/\bfotos?\b/i.test(x)&&tem('fotografia')?'fotografia':/\bstor(y|ies)\b/i.test(x)&&tem('stories')?'stories':''}}
// A lista de um culto para mim: com função definida, só o que é meu; sem função, a lista do time inteiro.
export function listaDe(e){const f=E.eu?funcaoNo(e,E.eu.uid):[];if(!f.length)return checklist();
 return checklist().map(g=>({grupo:g.grupo,itens:g.itens.filter(x=>{const i=itemDe(x);return!i.func||f.includes(i.func)})})).filter(g=>g.itens.length)}
// O que esta pessoa entrega neste culto: fotografia entrega fotos; as outras funções entregam vídeos. Sem função definida, vale o que o culto tiver.
export function entregaDe(e,u){const f=funcaoNo(e,u),tf=temFotos(e),tv=!!e.drive;if(!f.length)return{fotos:tf,videos:tv};
 return{fotos:tf&&f.includes('fotografia'),videos:tv&&f.some(x=>x!='fotografia')}}

// Metas do dia: a lista pronta para a tela. A última entrega de fotos e a de vídeos são o próprio "Já enviei" da aba Envio
// (chave 'fotos' ou 'videos'): marcar num lugar marca no outro. O resto fica guardado só no aparelho.
export function metas(e){const am=new Date(e.dt);am.setDate(am.getDate()+1);const amanha=`${semana(am).toLowerCase()}, ${curto(am)}`,r=resposta(e),m=meuEv(e),f=store.get('chk.'+e.id,[]),liga=m&&r.vai===true,ult={};
 const gs=(m?listaDe(e):checklist()).map(g=>({grupo:g.grupo,entrega:/^entrega/i.test(g.grupo),itens:g.itens.map(x=>{const i=itemDe(x),[t,...p]=i.txt.split('|').map(y=>y.trim()),n=/^(\d{1,3})\s+(\S.*)$/.exec(t);
  return{x,func:i.func,txt:t,prazo:p.join(' ').replace(/até o dia seguinte/i,`até ${amanha}`),num:n?n[1]:'',resto:n?n[2]:t,chave:'',ok:f.includes(x)}})}));
 // quem cuida do celular da mídia ganha o check-in como primeira meta e o check-out como última
 if(E.eu&&celResp(e)==E.eu.uid&&gs.length){const mt=(x,k)=>({x:'cel.'+k,func:'',txt:x,prazo:'',num:'',resto:x,chave:k,ok:!!e.cel[k]});gs[0].itens.unshift(mt('Peguei o celular da mídia','in'));gs[gs.length-1].itens.push(mt('Devolvi o celular da mídia','out'))}
 for(const g of gs)if(g.entrega)for(const i of g.itens){if(i.func=='fotografia'&&temFotos(e))ult.fotos=i;else if(i.func&&i.func!='fotografia'&&e.drive)ult.videos=i}
 if(liga)for(const k in ult){ult[k].chave=k;ult[k].ok=!!r[k]}
 const l=gs.flatMap(g=>g.itens);return{grupos:gs,total:l.length,feitas:l.filter(i=>i.ok).length}}

// Quando o culto costuma terminar: 2 h depois de começar; vigília e Virada (começa às 21h ou mais tarde), 3h30: na Virada, 0h30, depois dos abraços.
export const fimDe=e=>{const[h,m]=e.cu.split(':').map(Number),t=new Date(e.dt);t.setHours(h+(h>=21?3:2),m+(h>=21?30:0));return t.getTime()};
export const acabou=e=>Date.now()>=fimDe(e);
// A próxima coisa que EU tenho para fazer num culto meu, uma por vez. null = nada agora (o app fica quieto).
export function passo(e){const n=faltam(e.dt),r=resposta(e),u=E.eu.uid;
 if(!respondi(e))return n<0?null:{k:'responder'};
 if(!r.vai)return null;
 if(n>0)return briefNovo(e)?{k:'brief'}:null;
 if(n==0&&!chegou(e,u)&&!acabou(e))return horaDeChegar(e)?{k:'cheguei'}:briefNovo(e)?{k:'brief'}:null;
 const cel=celResp(e)==u;if(n==0&&cel&&!e.cel.in&&!acabou(e))return{k:'celin'};
 if(n<-3)return null;
 const M=metas(e),antes=M.grupos.filter(g=>!g.entrega).flatMap(g=>g.itens),pronto=n<0||acabou(e)||(antes.length>0&&antes.every(i=>i.ok)),t=entregaDe(e,u),f=t.fotos&&!r.fotos,v=t.videos&&!r.videos;
 if(pronto&&(f||v))return{k:'enviar',fotos:f,videos:v};
 if(pronto&&cel&&e.cel.in&&!e.cel.out)return{k:'celout'};
 return null}

// ---- ficha da pessoa
export const SEM_CELULA='Ainda não participa';export const IDADE_MIN=15;
export function idade(n){const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(n||'');if(!m)return null;const d=dataDe(n);if(isNaN(d))return null;const h=new Date();return h.getFullYear()-m[1]-((h.getMonth()+1)*100+h.getDate()<+m[2]*100+ +m[3]?1:0)}
export const fichaDe=u=>(E.eu&&u==E.eu.uid?E.ficha:E.fichas[u])||null;
const fichaFalta=()=>E.ficha===null||(!!E.ficha&&(!E.ficha.nasc||!E.ficha.celula));
// ---- celular da mídia
// Quem cuida neste culto ('' se ninguém, ou se a pessoa avisou depois que não vai e ainda não pegou o celular).
export const celResp=e=>e.cel.resp&&(e.cel.in||!(e.r[e.cel.resp]&&e.r[e.cel.resp].vai===false))?e.cel.resp:'';
export const ultimoCel=()=>EV().filter(e=>e.cel.in).sort((a,b)=>b.cel.in-a.cel.in)[0]||null;

// ---- pessoas
export const lider=()=>!E.previa&&!!E.eu&&['lider','admin'].includes(E.eu.papel);
export const admin=()=>!E.previa&&!!E.eu&&E.eu.papel=='admin';
export const pessoa=id=>E.gente.find(p=>p.id==id)||E.pend.find(p=>p.id==id)||E.bloq.find(p=>p.id==id);
// E-mail só chega para a liderança (coleção contatos); cadastro antigo ainda pode ter no próprio documento.
export const emailDe=p=>(p&&(E.contatos[p.id]||p.email))||'';
export const nomeDe=id=>(pessoa(id)||{}).nome||'';
export const meusTimes=()=>((E.eu&&E.eu.times)||[]).filter(k=>T(k)&&!T(k).arquivado);
export const doTime=k=>E.gente.filter(p=>(p.times||[]).includes(k));
export const semConta=k=>((T(k)||{}).semConta||[]).filter(n=>!doTime(k).some(p=>primeiro(p.nome).toLowerCase()==String(n).trim().toLowerCase()));
export const semTime=()=>E.gente.filter(p=>!(p.times||[]).some(k=>T(k)&&!T(k).arquivado));
// Quem lidera um time: o líder marcado no time; se não houver, quem tem papel de líder e está nele.
export function lideresDoTime(k){const t=T(k);if(!t)return[];
 if(t.lider&&E.gente.some(p=>p.id==t.lider))return[t.lider];
 const l=doTime(k).filter(p=>p.papel=='lider').map(p=>p.id);
 // time extra (um evento só) não tem dono: a coordenação responde junto com os líderes que estiverem nele
 return t.extra?[...new Set([...coordenacao(),...l])]:l}
export const coordenacao=()=>E.gente.filter(p=>p.papel=='admin').map(p=>p.id);
// Quem deve ser avisado sobre um evento: líderes dos times dele; sem time, a coordenação.
export function lideresDe(e){const l=[...new Set(e.times.flatMap(lideresDoTime))];return l.length?l:coordenacao()}
// Quem recebe o aviso de algo que EU fiz num culto: os líderes dele, menos eu. Se só sobrei eu, a coordenação (um líder que desiste não pode sumir sem ninguém saber).
export function avisadosDe(e){const l=lideresDe(e).filter(u=>u!=E.eu.uid);return l.length?l:coordenacao().filter(u=>u!=E.eu.uid)}

// ---- eventos
// Pasta única dos vídeos brutos (config/app.pastaVideos): quando existe, vale para todo evento e cada pessoa cria a própria pasta dentro dela.
// O link fica só no banco (quem entra no app vê), nunca no código, que é público.
export const pastaUnica=()=>link(E.config.pastaVideos);
export const nomeDaPasta=(e,nome)=>{const n=String(nome||'').replace(/[\\/:*?"<>|]/g,' ').replace(/\s+/g,' ').trim(),dois=EV().filter(x=>x.data==e.data&&meuEv(x)).length>1;return`${n} ${e.data.slice(8)}-${e.data.slice(5,7)}${dois?' '+e.nome:''}`};
const dataOk=d=>/^\d{4}-\d{2}-\d{2}$/.test(String(d||''))?String(d):'';
const norm=x=>({id:String(x.id),data:dataOk(x.data),dt:dataDe(dataOk(x.data)),nome:x.nome||'Culto',ch:hhmm(x.chegada),cu:hhmm(x.culto),
 times:[].concat(x.times||[]).filter(k=>T(k)),pessoas:[].concat(x.pessoas||[]).map(String),todos:!!x.todos,
 // "quem": a lista de quem servia, congelada depois que o culto passa (para a mistura dos times não mudar o passado)
 quem:Array.isArray(x.quem)?x.quem.filter(p=>p&&typeof p=='object'&&p.nome).map(p=>({...(p.id?{id:String(p.id)}:{}),nome:String(p.nome),...(p.por?{por:String(p.por)}:{})})):null,
 brief:[].concat(x.brief||[]).map(String).filter(b=>b.trim()),foco:String(x.foco||'').trim().slice(0,120),drive:pastaUnica()&&dataOk(x.data)>=ALBUM_DESDE?pastaUnica():link(x.drive),driveEv:link(x.drive),lr:link(x.lightroom),album:String(x.album||'').replace(/\s+/g,' ').trim().slice(0,80),
 // resposta fora do formato (qualquer coisa que não seja um objeto) é ignorada, para um dado estragado não derrubar a tela de todo mundo
 func:x.func&&typeof x.func=='object'&&!Array.isArray(x.func)?x.func:{},
 r:Object.fromEntries(Object.entries(x.r&&typeof x.r=='object'?x.r:{}).filter(([,v])=>v&&typeof v=='object'&&!Array.isArray(v))),
 // celular da mídia: quem cuida, check-in, check-out e recado
 cel:(c=>({resp:String(c.resp||''),in:num(c.in),out:num(c.out),obs:String(c.obs||'').slice(0,200)}))(x.cel&&typeof x.cel=='object'&&!Array.isArray(x.cel)?x.cel:{}),
 // conversa do evento: quantas mensagens já teve e um resumo da última (o texto das mensagens fica em eventos/<id>/chat)
 chatN:num(x.chat&&x.chat.n),chatUlt:x.chat&&typeof x.chat=='object'?{nome:String(x.chat.nome||'').slice(0,40),texto:String(x.chat.ult||'').slice(0,90),de:String(x.chat.de||'')}:null});
let cache=null;
export function EV(){if(cache)return cache;
 return cache=(E.eventos||[]).map(norm).filter(e=>!isNaN(e.dt)).sort((a,b)=>(a.data+a.ch).localeCompare(b.data+b.ch))}
export const ev=id=>EV().find(e=>e.id==id);
export const futuros=()=>EV().filter(e=>e.dt>=hoje());
// Quem eu estou cobrindo neste evento (uid), se eu não recusei.
const escaladoSem=(e,u)=>{const p=pessoa(u);return e.todos||e.pessoas.includes(u)||!!p&&(p.times||[]).some(k=>e.times.includes(k))};
export const cobre=(e,id)=>Object.keys(e.r).find(u=>u!=id&&e.r[u].vai===false&&e.r[u].sub==id&&!(e.r[id]&&e.r[id].vai===false)&&escaladoSem(e,u));
// Como está a troca que EU pedi: '' (sem substituto) | 'sim' | 'espera' | 'nao'
export const minhaTroca=e=>{const s=resposta(e).sub;if(!s)return'';const x=e.r[s];return x&&x.vai===false?'nao':x&&x.vai?'sim':'espera'};
export const resposta=e=>(E.eu&&e.r[E.eu.uid])||{};
export const respondi=e=>'vai'in resposta(e);
export function meuEv(e){if(!E.eu)return false;const u=E.eu.uid;
 return e.times.some(t=>meusTimes().includes(t))||e.pessoas.includes(u)||!!(e.todos&&e.r[u]&&e.r[u].vai)||!!cobre(e,u)}
// Evento aberto a todos em que eu ainda não respondi.
export const convite=e=>e.todos&&e.dt>=hoje()&&!meuEv(e)&&!respondi(e);
export const minhas=()=>futuros().filter(e=>meuEv(e)&&resposta(e).vai!==false);
// Cultos de hoje em que eu confirmei.
export const minhasHoje=()=>!E.eu||!E.eventos?[]:EV().filter(e=>faltam(e.dt)==0&&meuEv(e)&&resposta(e).vai===true);
export const avulsos=e=>e.pessoas.filter(u=>E.gente.some(p=>p.id==u));
export const rotuloTimes=e=>{const n=avulsos(e).length;return e.times.length?e.times.map(k=>T(k).nome).join(' e '):e.todos?'Todos os times':n?`${n} ${n>1?'pessoas':'pessoa'}`:'A combinar'};
// Lista de quem serve: {id?,nome,por?}. "por" = está no lugar de alguém. Sem id = ainda sem conta no app.
export function quemServe(e){if(e.quem&&e.dt<hoje())return e.quem;const l=[];const poe=p=>{if(!l.some(x=>x.id==p.id))l.push(p)};
 for(const k of e.times){doTime(k).forEach(p=>poe({id:p.id,nome:p.nome}));
  for(const n of semConta(k))if(!l.some(x=>!x.id&&x.nome==n))l.push({nome:n})}
 for(const p of E.gente)if(e.pessoas.includes(p.id)||(e.todos&&e.r[p.id]&&e.r[p.id].vai))poe({id:p.id,nome:p.nome});
 for(const p of E.gente){const o=cobre(e,p.id);if(o&&!l.some(x=>x.id==p.id))l.push({id:p.id,nome:p.nome,por:nomeDe(o)||'alguém que saiu do time'})}
 return l}
// Situação de uma pessoa da lista num evento: sim | nao | espera | semconta
export function situacao(e,p){if(!p.id)return'semconta';const x=e.r[p.id];
 if(x&&x.vai===false)return'nao';if(x&&x.vai)return'sim';return'espera'}
export function situ(e){const q=quemServe(e);let s=0,f=0,sc=0;
 for(const p of q){const z=situacao(e,p);if(z=='sim')s++;else if(z=='espera')f++;else if(z=='semconta')sc++}
 return{s,f,sc,n:q.filter(p=>situacao(e,p)=='nao').length,q}}
export const faltaResponder=e=>quemServe(e).filter(p=>situacao(e,p)=='espera');
// Quem pode cobrir: tem conta, não está na escala do dia e não avisou que não vai.
export const livres=e=>{const q=quemServe(e);return E.gente.filter(p=>p.id!=E.eu.uid&&!(e.r[p.id]&&e.r[p.id].vai===false)&&!q.some(x=>x.id==p.id))};
// Conversa do evento: participa quem serve naquele culto e a liderança. Fica aberta até 3 dias depois do culto (o prazo de entrega das fotos cabe dentro).
export const noChat=e=>!!E.eu&&(lider()||quemServe(e).some(p=>p.id==E.eu.uid));
export const chatAberto=e=>(hoje()-e.dt)/864e5<=3;
export const chatNovas=e=>noChat(e)?Math.max(0,e.chatN-num(store.get('chatv.'+e.id,0))):0;
// Conversas de evento que são "minhas" (eu sirvo ou lidero aquele culto) e ainda estão abertas: entram na aba Recados e no selo.
export const meusChats=()=>!E.eu?[]:EV().filter(e=>chatAberto(e)&&noChat(e)&&((meuEv(e)&&resposta(e).vai!==false)||lideresDe(e).includes(E.eu.uid)));
export const chatsNovos=()=>meusChats().reduce((n,e)=>n+chatNovas(e),0);
export const chatVisto=e=>{if(num(store.get('chatv.'+e.id,0))!=e.chatN)store.set('chatv.'+e.id,e.chatN)};
// "Cheguei": só no dia, a partir de 1h30 antes do horário de chegada, para quem confirmou.
export function horaDeChegar(e){if(e.dt.getTime()!=hoje().getTime()||!resposta(e).vai)return false;const[h,m]=e.ch.split(':'),t=new Date(e.dt);t.setHours(+h,+m);return Date.now()>=t-90*6e4}
export const chegou=(e,u)=>{const x=e.r[u];return x&&x.vai&&num(x.chegou)>0?num(x.chegou):0};
export const briefNovo=e=>e.brief.length>0&&store.get('lido.'+e.id,'')!=JSON.stringify(e.brief);
export const historico=()=>{const u=E.eu&&E.eu.uid,h=hoje();return EV().filter(e=>e.dt<h&&e.r[u]&&e.r[u].vai).length};
export const lerBrief=e=>{if(e.brief.length)store.set('lido.'+e.id,JSON.stringify(e.brief))};
// Fotos: todo mundo usa a mesma conta do Lightroom, então o álbum é achado pelo NOME (padrão: data + nome do evento).
// Vale para os eventos a partir de 25/12/2026; os antigos só contam se tiverem link de álbum.
const ALBUM_DESDE='2026-12-25';
export const temFotos=e=>!!e.lr||e.data>=ALBUM_DESDE;
export const temMaterial=e=>temFotos(e)||!!e.drive;
export const albumDe=e=>e.album||`${e.data} ${e.nome}`;
export function materialPendente(e){const r=resposta(e),t=entregaDe(e,E.eu?E.eu.uid:'');return(t.fotos&&!r.fotos)||(t.videos&&!r.videos)}

// ---- recados e avisos
// Contador que vem do banco entra na tela sempre como número inteiro (nunca como texto).
export const num=x=>Number.isFinite(+x)?Math.max(0,Math.floor(+x)):0;
// Conversa é sempre de uma pessoa (dona) com quem está acima dela:
//  voluntário -> liderança (líderes de time e coordenação leem); líder -> coordenação (só a coordenação lê: "reservada").
// A coordenação não tem conversa própria: ela fala abrindo a conversa da outra pessoa.
export const reservada=u=>{const p=u==(E.eu&&E.eu.uid)?E.eu:pessoa(u);return!!p&&p.papel=='lider'};
export function podeConversar(u){const eu=E.eu;if(!eu||!u)return false;
 if(u==eu.uid)return eu.papel!='admin';
 const p=pessoa(u);if(!p||p.status!='ativo'||E.previa)return false;
 return eu.papel=='admin'?p.papel!='admin':eu.papel=='lider'&&p.papel=='voluntario'}
export const avisosNaoLidos=()=>E.avisos.filter(a=>!a.lido).length;
export function conversasNaoLidas(){if(!E.eu)return 0;
 return E.conversas.reduce((n,c)=>n+(c.uid==E.eu.uid?num(c.nlVol):lider()?num(c.nlLid):0),0)}
// Quem deveria ler um recado do mural (todo mundo ou o time), tirando quem escreveu; e quantos desses já leram.
export const alvoRecado=r=>(r.para&&r.para!='todos'?doTime(r.para):E.gente).filter(p=>p.id!=r.de);
export const leramRecado=r=>alvoRecado(r).filter(p=>r.lidos&&r.lidos[p.id]).length;
export const naoLi=r=>!!E.eu&&r.de!=E.eu.uid&&!(r.lidos&&r.lidos[E.eu.uid]);
export const muralNovo=()=>E.recados.filter(r=>paraMim(r)&&naoLi(r)).length;
export const paraMim=r=>!r.para||r.para=='todos'||meusTimes().includes(r.para)||lider();
export const recadosVisiveis=()=>E.recados.filter(paraMim).sort((a,b)=>(b.fixo?1:0)-(a.fixo?1:0)||(b.criado||0)-(a.criado||0));
export const selo=()=>avisosNaoLidos()+conversasNaoLidas()+chatsNovos()+muralNovo();

// ---- o que eu preciso fazer (tela inicial). Cada item: {tipo,ev?,n?,texto,sub,rota}
export function pendencias(){const l=[],eu=E.eu;if(!eu)return l;
 for(const e of futuros()){if(!meuEv(e))continue;
  if(!respondi(e)){if(faltam(e.dt)<=14)l.push({tipo:'confirmar',ev:e,rota:'ev/'+e.id})}
  else if(resposta(e).vai&&briefNovo(e)&&!acabou(e))l.push({tipo:'brief',ev:e,rota:'ev/'+e.id})}
 // material: do fim do culto de hoje até 3 dias depois
 for(const e of EV()){const n=faltam(e.dt);if(n<=0&&n>=-3&&meuEv(e)&&resposta(e).vai!==false&&materialPendente(e)&&(n<0||acabou(e)))l.push({tipo:'material',ev:e,rota:'ev/'+e.id+'/material'})}
 // celular da mídia ainda comigo: do fim do culto em diante, até o check-out
 for(const e of EV()){const n=faltam(e.dt);if(n<=0&&n>=-7&&e.cel.resp==eu.uid&&e.cel.in&&!e.cel.out&&(n<0||acabou(e)))l.push({tipo:'celular',ev:e,rota:'ev/'+e.id})}
 if(fichaFalta())l.push({tipo:'ficha',rota:'perfil/editar'});
 if(lider()){if(E.pend.length)l.push({tipo:'aprovar',n:E.pend.length,rota:'admin/pessoas'});
  // Tudo o que falta num culto vira UMA linha (sem resposta, sem função, celular), e ela abre onde se resolve.
  const p=futuros().filter(e=>faltam(e.dt)<=7&&(eu.papel=='admin'||lideresDe(e).includes(eu.uid))).map(e=>[e,oQueFalta(e).filter(x=>x.aba=='equipe')]).find(([,f])=>f.length);
  if(p)l.push({tipo:'fechar',ev:p[0],n:p[1].length,texto:p[1].map(x=>x.t).join('. '),rota:'ev/'+p[0].id+'/equipe'})}
 return l}

// Confirmados que ainda não sabem o que vão fazer.
export const semFuncao=e=>quemServe(e).filter(p=>p.id&&situacao(e,p)=='sim'&&!funcaoNo(e,p.id).length);
// "O próximo culto está resolvido?": o que falta em cada culto do próximo dia de escala. A coordenação vê todos; o líder, os dele.
export function proximoDia(){const eu=E.eu,f=futuros(),meus=eu&&eu.papel=='admin'?f:f.filter(e=>lideresDe(e).includes(eu.uid)),l=meus.length?meus:f;return l.length?l.filter(e=>e.data==l[0].data):[]}
export function oQueFalta(e){const q=quemServe(e),n=l=>lista(l.map(p=>primeiro(p.nome))),l=[],sit=k=>q.filter(p=>situacao(e,p)==k),esp=sit('espera'),sc=sit('semconta');
 const vaga=sit('nao').filter(p=>{const s=e.r[p.id].sub;return!s||!pessoa(s)||(e.r[s]&&e.r[s].vai===false)}),sf=semFuncao(e);
 if(!q.length)l.push({t:e.todos?'Ninguém confirmou ainda':'Ninguém escalado',aba:'equipe'});
 if(esp.length)l.push({t:`Sem resposta: ${n(esp)}`,aba:'equipe'});
 if(vaga.length)l.push({t:`Sem substituto: ${n(vaga)}`,aba:'equipe'});
 if(sc.length)l.push({t:`Sem conta no app: ${n(sc)}`,aba:'equipe'});
 if(sf.length)l.push({t:`Sem função: ${n(sf)}`,aba:'equipe'});
 if(!celResp(e))l.push({t:'Celular da mídia sem responsável',aba:'equipe'});
 if(!e.brief.length&&!e.foco)l.push({t:'Sem briefing',aba:'brief'});
 if(!e.drive)l.push({t:'Sem pasta de vídeos no Drive',aba:'material'});
 return l}

// ---- números do painel
export function numeros(){const nv=EV(),h=hoje(),pas=nv.filter(e=>e.dt<h),fut=nv.filter(e=>e.dt>=h);
 let esc=0,sim=0,nao=0;for(const e of pas.slice(-8)){const s=situ(e);esc+=s.s+s.f+s.n;sim+=s.s;nao+=s.n}
 const comMat=pas.filter(temMaterial).slice(-8),entregou=comMat.filter(e=>quemServe(e).some(p=>p.id&&e.r[p.id]&&(e.r[p.id].fotos||e.r[p.id].videos))).length;
 return{pas,fut,confirmacao:esc?Math.round(sim/esc*100):null,ausencia:esc?Math.round(nao/esc*100):null,material:comMat.length?Math.round(entregou/comMat.length*100):null,baseConf:esc,baseMat:comMat.length}}
export function presencas(){const h=hoje(),nv=EV().filter(e=>e.dt<h);return E.gente.map(p=>{let e=0,s=0,n=0;
 for(const v of nv){const q=quemServe(v).find(x=>x.id==p.id);if(!q)continue;e++;const z=situacao(v,q);if(z=='sim')s++;else if(z=='nao')n++}
 return{id:p.id,nome:p.nome,e,s,n,f:e-s-n}})}
