// Banco de mentira para os testes: mesmas funções do nuvem.js, tudo na memória.
// Escolhe quem está usando pelo endereço: ?quem=u2 (voluntário), u3 (líder), novo, pendente, bloqueado, fora.
import {E,mudou} from './dados.js';
import * as D from './dados.js';
import * as J from './jogo.js';
import {banco} from './demo.js';
const ITENS=J.ITENS;
const q=new URLSearchParams(location.search),quem=DEMO?'u2':q.get('quem')||'u1';
const dia=(d,nome,ch,cu,extra={})=>({nome,data:d,chegada:ch,culto:cu,times:[],pessoas:[],todos:false,brief:[],lightroom:'',drive:'',r:{},...extra});
const B=DEMO?banco():{
 pessoas:{
  u1:{nome:'Caio Lima',email:'caio@exemplo.com',times:['inc','ecos'],funcoes:['fotografia'],papel:'admin',status:'ativo'},
  u2:{nome:'Daniel',email:'daniel@exemplo.com',times:['inc'],funcoes:['stories'],papel:'voluntario',status:'ativo'},
  u3:{nome:'Raphael',email:'raphael@exemplo.com',times:['ecos'],funcoes:['fotografia','stories'],papel:'lider',status:'ativo'},
  u4:{nome:'Isa',email:'isa@exemplo.com',times:['sent'],funcoes:['fotografia'],papel:'admin',status:'ativo'},
  u5:{nome:'Bruna',email:'bruna@exemplo.com',times:['manha'],funcoes:['stories'],papel:'lider',status:'ativo'},
  u6:{nome:'Sandy',email:'sandy@exemplo.com',times:['ecos'],funcoes:[],papel:'voluntario',status:'ativo'},
  u7:{nome:'Fabio',email:'fabio@exemplo.com',times:['sent'],funcoes:['fotografia'],papel:'voluntario',status:'ativo'},
  u9:{nome:'Thays',email:'thays@exemplo.com',times:['sent'],funcoes:[],papel:'voluntario',status:'pendente'},
  pendente:{nome:'Novata',email:'novata@exemplo.com',times:['manha'],funcoes:[],papel:'voluntario',status:'pendente'},
  bloqueado:{nome:'Fulano',email:'fulano@exemplo.com',times:['manha'],funcoes:[],papel:'voluntario',status:'bloqueado'}},
 fichas:Object.fromEntries(['u1','u2','u3','u4','u5','u6','u7'].map((u,i)=>[u,{nasc:`${1990+i}-05-10`,celula:'Zoe Teste',insta:''}])),
 eventos:{
  e1:dia('2026-12-20','Manhã','09:00','10:00',{times:['manha'],lightroom:'https://lightroom.adobe.com/shares/a',drive:'https://drive.google.com/drive/folders/a',r:{u5:{vai:true,fotos:true}}}),
  e2:dia('2026-12-20','Noite','17:00','18:00',{times:['inc'],lightroom:'https://lightroom.adobe.com/shares/b',drive:'https://drive.google.com/drive/folders/b',r:{u1:{vai:true},u2:{vai:true,videos:true}}}),
  e3:dia('2026-12-27','Manhã','09:00','10:00',{times:['sent']}),
  e4:dia('2026-12-27','Noite','17:00','18:00',{times:['ecos'],brief:['Culto de fim de ano.','Fotos da família reunida na saída.']}),
  e5:dia('2026-12-31','Culto da Virada','20:00','21:00',{todos:true,brief:['Chegada 20h para orar com a intercessão.','Nada do tema novo antes da revelação.'],lightroom:'https://lightroom.adobe.com/shares/v',drive:'https://drive.google.com/drive/folders/v',r:{u4:{vai:true}}}),
  e6:dia('2027-01-03','Manhã','09:00','10:00',{times:['manha']}),
  e7:dia('2027-01-03','Noite','17:00','18:00',{times:['inc']}),
  e8:dia('2027-01-10','Manhã','09:00','10:00',{times:['sent']}),
  e9:dia('2027-01-10','Noite','17:00','18:00',{times:['ecos']}),
  e10:dia('2027-01-17','Manhã','09:00','10:00',{times:['manha']}),
  e11:dia('2027-01-17','Noite','17:00','18:00',{times:['inc']})},
 avisos:{},conversas:{},msgs:{},chat:{},recados:{},guias:{},config:{avisosLivres:true},humor:{},log:[],
 // jogo: config/jogo (null = ainda não começou), livro de pontos, carteiras, placar por temporada e cultos fechados
 jogo:null,lancamentos:{},carteiras:{},placar:{},fechamentos:{}};
let n=0,eu=null,aberta='',chatAb='';const novoId=p=>p+(++n);
const copia=x=>JSON.parse(JSON.stringify(x)),lista=o=>Object.entries(o).map(([id,v])=>({id,...copia(v)}));
const ok=v=>new Promise(r=>setTimeout(()=>r(v),20));
function sinc(){
 if(!eu){E.user=null;E.eu=null;E.fase='fora'}
 else{E.user={uid:eu,email:(B.pessoas[eu]||{}).email||eu+'@exemplo.com',nome:'Pessoa Nova',foto:''};const d=B.pessoas[eu];
  E.eu=d?{uid:eu,email:E.user.email,...copia(d)}:null;E.fase=!d?'cadastro':d.status=='ativo'?'dentro':d.status=='bloqueado'?'bloqueado':'pendente'}
 if(E.fase!='dentro'){Object.assign(E,{ficha:undefined,fichas:{},gente:[],pend:[],bloq:[],eventos:null,avisos:[],conversas:[],msgs:{},chat:{},guias:[],recados:[],config:E.fase=='cadastro'?copia({times:B.config.times,ordem:B.config.ordem}):{},humor:null,humores:[],jogo:undefined,carteira:null,lancamentos:[],placar:null,fechamentos:{},carteiras:null});mudou();return}
 const l=lista(B.pessoas).sort((a,b)=>a.nome.localeCompare(b.nome,'pt')),lid=E.eu.papel!='voluntario';
 E.gente=l.filter(p=>p.status=='ativo');E.pend=l.filter(p=>p.status=='pendente');E.bloq=l.filter(p=>p.status=='bloqueado');
 E.eventos=lista(B.eventos);E.config=copia(B.config);E.genteOk=true;E.cfgOk=true;
 E.avisos=lista(B.avisos).filter(a=>a.para==eu).sort((a,b)=>b.criado-a.criado);
 E.conversas=lista(B.conversas).filter(c=>c.uid==eu||(E.eu.papel=='admin'&&(B.pessoas[c.uid]||{}).papel!='admin')||(E.eu.papel=='lider'&&(B.pessoas[c.uid]||{}).papel=='voluntario')).sort((a,b)=>b.atualizado-a.atualizado);
 E.msgs=aberta?{[aberta]:copia(B.msgs[aberta]||[])}:{};
 E.chat=chatAb?{[chatAb]:copia(B.chat[chatAb]||[])}:{};
 E.ficha=B.fichas[eu]?copia(B.fichas[eu]):null;E.fichas=lid?copia(B.fichas):{};
 E.recados=lista(B.recados);E.guias=lista(B.guias);E.log=lid?copia(B.log).reverse():[];
 // jogo: como no banco de verdade, cada um recebe só a própria carteira e os próprios lançamentos; o juiz recebe todas as carteiras
 const j=B.jogo&&B.jogo.ativo===true&&B.jogo.temporada?B.jogo:null;E.jogo=B.jogo?copia(B.jogo):null;
 E.carteira=j&&B.carteiras[eu]?copia(B.carteiras[eu]):null;E.lancamentos=j?lista(B.lancamentos).filter(l=>l.uid==eu).sort((a,b)=>b.criado-a.criado):[];
 E.placar=j&&B.placar[j.temporada.id]?copia(B.placar[j.temporada.id]):null;E.fechamentos=j?copia(B.fechamentos):{};E.carteiras=j&&souJuiz()?copia(B.carteiras):null;
 const sem='2026-W52';E.humor=B.config.felicitometro?(B.humor[sem+'_'+eu]||false):null;E.humores=B.config.felicitometro&&E.eu.papel=='admin'?Object.values(copia(B.humor)):[];
 mudou()}
export const erro=e=>{console.warn(e);return e&&e.message||'Não deu certo. Tente de novo.'};
export function iniciar(){eu=quem=='fora'?null:quem;setTimeout(sinc,30)}
const nega=m=>Promise.reject(Object.assign(new Error(m||'Só a liderança faz isso. Se precisar, fale com a coordenação.'),{code:'permission-denied'}));
const grava=f=>ok().then(()=>{f();sinc()});
// ---- imitação das regras do banco (firestore.rules) para o jogo, a foto e os enfeites
const souJuiz=()=>!!B.jogo&&Array.isArray(B.jogo.juizes)&&B.jogo.juizes.includes(eu);
// mesma tabela da função precos() das regras (de propósito escrita de novo aqui, e não tirada do catálogo do app: os testes comparam as duas)
const PRECOS={'anel-duplo':25,'selo-camera':30,'nome-cor':40,'selo-raio':60,'festa-confete':70,'anel-visor':80,'fundo-grade':90,'nome-ouro':120,'tema-noite':150,'anel-brilho':200,'anel-aurora':320,'anel-extra':450};
const fotoOk=f=>typeof f=='string'&&(f==''||(f.length<=500&&/^https:\/\/[a-z0-9-]+\.googleusercontent\.com\/.*$/.test(f))||(f.length<=24000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(f)));
const LUG=['anel','nome','selo','fundo','tema','festa'];
function equipOk(e){if(!e||typeof e!='object'||Array.isArray(e)||Object.keys(e).some(k=>!LUG.includes(k)))return false;
 if(!B.jogo)return false; // sem config/jogo a regra não consegue conferir quem é juiz e nega
 const jz=souJuiz(),c=B.carteiras[eu];if(!jz&&!c)return false;const it=jz?{}:(c.itens||{});
 return LUG.every(k=>{const x=e[k]??'';return typeof x=='string'&&(jz||(x.length<=30&&(x==''||x in it)))})}
const intOk=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;
export const acoes={
 entrarGoogle:()=>grava(()=>{eu='novo'}),
 entrarEmail:(e,s)=>s=='errada'?Promise.reject(Object.assign(new Error('E-mail ou senha não conferem.'),{code:'auth/invalid-credential'})):grava(()=>{eu='u2'}),
 criarConta:()=>grava(()=>{eu='novo'}),recuperar:()=>ok(),
 token:async()=>eu?'teste.'+eu:null,
 sair:()=>grava(()=>{eu=null}),
 cadastrar:({nome,times})=>grava(()=>{B.pessoas[eu]={nome,email:E.user.email,times,funcoes:[],papel:'voluntario',status:'pendente'}}),
 salvarFicha:f=>{const m=typeof f.nasc=='string'&&/^(\d{4}-\d{2}-\d{2})?$/.test(f.nasc)&&typeof f.celula=='string'&&f.celula.length<=60&&/^[a-z0-9._]{0,30}$/.test(f.insta)&&Object.keys(f).every(k=>['nasc','celula','insta'].includes(k)),u=eu;return!m||window.__semFicha?nega():grava(()=>{B.fichas[u]=copia(f)})},
 meuPerfil:p=>{const d=B.pessoas[eu];if(Object.keys(p).some(k=>!['nome','funcoes','foto','equip'].includes(k))||('foto'in p&&!fotoOk(p.foto))||('equip'in p&&JSON.stringify(p.equip)!=JSON.stringify(d.equip||{})&&!equipOk(p.equip)))return nega('As regras do banco não aceitam essa alteração.');
  return grava(()=>Object.assign(d,copia(p)))},
 // líder só mexe em time, funções, status e nome de voluntário (a foto de outra pessoa, só a coordenação tira)
 pessoa:(id,p)=>E.eu.papel=='voluntario'||(E.eu.papel=='lider'&&'foto'in p)?nega():grava(()=>Object.assign(B.pessoas[id],p)),
 removerPessoa:id=>E.eu.papel!='admin'?nega():grava(()=>{delete B.pessoas[id];delete B.fichas[id]}),
 responder:(id,p)=>grava(()=>{const e=B.eventos[id];e.r[eu]={...(e.r[eu]||{}),...p}}),
 funcoesEvento:(id,func)=>E.eu.papel=='voluntario'?nega():grava(()=>{B.eventos[id].func=copia(func)}),
 celularEvento:(id,cel)=>E.eu.papel=='voluntario'?nega():grava(()=>{B.eventos[id].cel=copia(cel)}),
 marcarCelular:(id,p)=>{const c=B.eventos[id].cel||{};if(E.eu.papel=='voluntario'&&(c.resp!=eu||Object.keys(p).some(k=>!['in','out','obs'].includes(k))))return nega();return grava(()=>{B.eventos[id].cel={...c,...p}})},
 pastaEvento:(id,url)=>E.eu.papel=='voluntario'?nega():grava(()=>{B.eventos[id].drive=url}),
 salvarEvento:(id,d)=>E.eu.papel=='voluntario'?nega():ok().then(()=>{if(!id){id=novoId('n');B.eventos[id]={...d,r:{}}}else Object.assign(B.eventos[id],d);sinc();return id}),
 excluirEvento:id=>grava(()=>{delete B.eventos[id]}),
 avisar:l=>grava(()=>l.forEach(a=>{B.avisos[novoId('a')]={para:a.para,de:eu,deNome:E.eu.nome,tipo:a.tipo||'aviso',titulo:a.titulo,texto:a.texto||'',rota:a.rota||'',criado:Date.now()+n,lido:false}})),
 lerAvisos:ids=>grava(()=>ids.forEach(i=>{if(B.avisos[i])B.avisos[i].lido=true})),
 apagarAvisos:ids=>grava(()=>ids.forEach(i=>delete B.avisos[i])),
 abrirConversa:u=>{if(aberta==u)return;aberta=u;sinc()},fecharConversa:()=>{aberta=''},
 abrirChat:id=>{if(chatAb==id)return;chatAb=id;sinc()},fecharChat:()=>{chatAb=''},
 enviarChat:(id,texto)=>grava(()=>poeChat(id,eu,texto)),
 apagarChat:(id,m)=>{const x=(B.chat[id]||[]).find(y=>y.id==m);if(!x||(x.de!=eu&&E.eu.papel=='voluntario'))return nega();return grava(()=>{B.chat[id]=B.chat[id].filter(y=>y.id!=m)})},
 enviarMsg:(u,texto,nome)=>grava(()=>{const meu=u==eu,t=Date.now()+(++n);(B.msgs[u]=B.msgs[u]||[]).push({id:'m'+n,de:eu,nome:E.eu.nome,texto,criado:t});
  const c=B.conversas[u]=B.conversas[u]||{uid:u,nome:nome||'',nlVol:0,nlLid:0};Object.assign(c,{nome:nome||c.nome,atualizado:t,ultimo:texto.slice(0,80),deUltimo:eu});
  if(meu){c.nlLid++;c.nlVol=0}else{c.nlVol++;c.nlLid=0}}),
 lerConversa:u=>grava(()=>{const c=B.conversas[u];if(c)c[u==eu?'nlVol':'nlLid']=0}),
 salvarRecado:(id,d)=>grava(()=>{if(id)Object.assign(B.recados[id],d);else B.recados[novoId('r')]={...d,de:eu,nome:E.eu.nome,criado:Date.now()+(++n)}}),
 excluirRecado:id=>grava(()=>{delete B.recados[id]}),
 lerRecados:ids=>grava(()=>ids.forEach(i=>{const r=B.recados[i];if(r)(r.lidos=r.lidos||{})[eu]=true})),
 salvarGuia:(id,d)=>grava(()=>{B.guias[id]={...(B.guias[id]||{}),...d,atualizado:Date.now()}}),
 excluirGuia:id=>grava(()=>{delete B.guias[id]}),
 config:p=>E.eu.papel!='admin'?nega():grava(()=>Object.assign(B.config,copia(p))),
 registrar:texto=>grava(()=>{B.log.push({de:eu,nome:E.eu.nome,texto,criado:Date.now()+(++n)})}),
 humor:(nota,texto)=>grava(()=>{B.humor['2026-W52_'+eu]={uid:eu,semana:'2026-W52',nota,texto}}),
 // ---- jogo
 criarJogo:d=>E.eu.papel!='admin'||B.jogo||JSON.stringify(d.juizes)!=JSON.stringify([eu])?nega():grava(()=>{B.jogo=copia(d)}),
 jogoCfg:p=>!souJuiz()||('juizes'in p&&!(Array.isArray(p.juizes)&&p.juizes.length))?nega():grava(()=>Object.assign(B.jogo,copia(p))),
 carteirasAgora:()=>souJuiz()?ok(copia(B.carteiras)):nega(),
 lancados:ev=>souJuiz()?ok(Object.values(B.lancamentos).filter(l=>l.ev==ev).map(l=>l.uid)):nega(),
 // só o juiz lança; a linha do livro não pode ser regravada; pontos inteiros de 0 a 100, em nome de quem lança
 lancar:l=>{if(!souJuiz()||l.some(x=>B.lancamentos[x.id]||typeof x.lanc.uid!='string'||x.lanc.por!=eu||!intOk(x.lanc.pts,0,100)))return nega();
  return grava(()=>l.forEach(x=>{B.lancamentos[x.id]=copia(x.lanc);const c=B.carteiras[x.uid]=B.carteiras[x.uid]||{};Object.assign(c,copia(x.carteira),{ganho:(c.ganho||0)+x.lanc.pts})}))},
 fecharCulto:(ev,f,temp,placar)=>!souJuiz()||B.fechamentos[ev]?nega():grava(()=>{B.fechamentos[ev]=copia(f);B.placar[temp]=copia(placar)}),
 // compra: um item novo, pelo preço da tabela, sem passar do que a pessoa ganhou
 comprar:(id,preco)=>{const c=B.carteiras[eu];if(!c||!Object.hasOwn(PRECOS,id)||PRECOS[id]!==preco||Object.hasOwn(c.itens||{},id)||(c.gasto||0)+preco>(c.ganho||0))return nega('As regras do banco não aceitam essa compra.');
  return grava(()=>{c.gasto=(c.gasto||0)+preco;c.itens={...(c.itens||{}),[id]:preco};c.ultima=id})}};
// Ganchos para os testes mexerem no banco por fora (como se fosse outra pessoa).
const poeChat=(id,de,texto)=>{const t=Date.now()+(++n);(B.chat[id]=B.chat[id]||[]).push({id:'c'+n,de,nome:B.pessoas[de].nome,texto,criado:t});const e=B.eventos[id];e.chat={n:((e.chat&&e.chat.n)||0)+1,em:t,de,nome:B.pessoas[de].nome,ult:texto.slice(0,90)}};
if(DEMO)window.__demo={B,sinc,como:u=>{eu=u;aberta='';chatAb='';E.previa=false;sinc()}};
else window.__t={B,sinc,acoes,ITENS,PRECOS,D,J,como:u=>{eu=u;aberta='';chatAb='';sinc()},
 chatDe:(id,de,texto)=>{poeChat(id,de,texto);sinc()},
 outro:(id,u,p)=>{B.eventos[id].r[u]={...(B.eventos[id].r[u]||{}),...p};sinc()},
 msgDe:(u,de,texto)=>{const t=Date.now()+(++n);(B.msgs[u]=B.msgs[u]||[]).push({id:'m'+n,de,nome:B.pessoas[de].nome,texto,criado:t});const c=B.conversas[u]=B.conversas[u]||{uid:u,nome:B.pessoas[u].nome,nlVol:0,nlLid:0};Object.assign(c,{atualizado:t,ultimo:texto,deUltimo:de});if(de==u)c.nlLid++;else c.nlVol++;sinc()}};
