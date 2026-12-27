// Jogo: pontos por culto, placar da temporada e loja de enfeites.
// Aqui ficam só as contas e as consultas (nada grava no banco): quem grava é o fluxos.js, e só o juiz lança ponto.
import {E,EV,T,num,pessoa,cobre,temFotos,quemServe,funcaoNo,entregaDe} from './dados.js';
import {faltam,iso,hoje,dataDe} from './util.js';

// Quanto vale cada critério de um culto. Base (até 20): serviu, prazo, horário e envio. Extras: cobriu e convocação geral.
export const PTS={serviu:10,prazo:2,horario:3,envio:5,cobriu:6,especial:5},FUNDADOR=30,META=85;
export const ROT={serviu:'Serviu',prazo:'Respondeu no prazo',horario:'Chegou no horário',envio:'Enviou o material',cobriu:'Cobriu um colega',especial:'Convocação geral'};
// Catálogo da loja. Ids e preços são os mesmos da tabela precos() em firestore.rules: mudou aqui, tem que mudar lá.
export const ITENS=[
 {id:'anel-duplo',lugar:'anel',nome:'Anel duplo',preco:25,desc:'Borda dupla na sua foto.'},
 {id:'selo-camera',lugar:'selo',nome:'Selo câmera',preco:30,desc:'Uma câmera ao lado do seu nome.'},
 {id:'nome-cor',lugar:'nome',nome:'Nome em destaque',preco:40,desc:'Seu nome na cor de destaque do app.'},
 {id:'selo-raio',lugar:'selo',nome:'Selo raio',preco:60,desc:'Um raio ao lado do seu nome.'},
 {id:'festa-confete',lugar:'festa',nome:'Confete',preco:70,desc:'Confete na tela quando você confirma presença. Só você vê.'},
 {id:'anel-visor',lugar:'anel',nome:'Anel visor',preco:80,desc:'Cantos de visor de câmera na sua foto.'},
 {id:'fundo-grade',lugar:'fundo',nome:'Cartão quadriculado',preco:90,desc:'Grade fina no cartão do seu perfil.'},
 {id:'nome-ouro',lugar:'nome',nome:'Nome dourado',preco:120,desc:'Seu nome em dourado.'},
 {id:'tema-noite',lugar:'tema',nome:'Tema azul noite',preco:150,desc:'O app em azul. Só no seu aparelho.'},
 {id:'anel-brilho',lugar:'anel',nome:'Anel brilho',preco:200,desc:'Borda com um brilho girando.'},
 {id:'anel-aurora',lugar:'anel',nome:'Anel aurora',preco:320,desc:'Borda em degradê que muda de cor.'},
 {id:'anel-extra',lugar:'anel',nome:'Anel Extraordinário',preco:450,desc:'Borda laranja e amarela que pulsa.'}];
export const LUGARES=['anel','nome','selo','fundo','tema','festa'];
export const item=id=>ITENS.find(i=>i.id===id);

// ---- quem joga
// O jogo só existe para o app quando config/jogo existe, está ativo e tem temporada.
export const jogo=()=>E.jogo&&E.jogo.ativo===true&&E.jogo.temporada&&typeof E.jogo.temporada.id=='string'?E.jogo:null;
export const ativo=()=>!!jogo();
// O juiz lança os pontos e não joga: fica fora do ranking, não tem saldo e usa qualquer enfeite.
export const ehJuiz=u=>{const j=jogo();return!!j&&Array.isArray(j.juizes)&&j.juizes.includes(u)};
export const juiz=()=>!E.previa&&!!E.eu&&ehJuiz(E.eu.uid);
// Pausado: o jogo existe, mas está desligado para todo mundo. Quem era juiz continua podendo ligar de novo.
export const possoLigar=()=>!E.previa&&!!E.eu&&!!E.jogo&&Array.isArray(E.jogo.juizes)&&E.jogo.juizes.includes(E.eu.uid);
export const temporada=()=>{const t=(jogo()||{}).temporada||{};return{id:String(t.id||''),nome:String(t.nome||''),de:String(t.de||''),ate:String(t.ate||'')}};
const TRI=['Jan a mar','Abr a jun','Jul a set','Out a dez'];
const trimestre=d=>{const a=d.getFullYear(),q=Math.floor(d.getMonth()/3);return{id:`${a}-${q+1}`,nome:TRI[q],de:iso(new Date(a,q*3,1)),ate:iso(new Date(a,q*3+3,0))}};
// A primeira temporada começa em 25/12/2026 (o Culto da Virada já vale) e vai até o fim de março. Depois, um trimestre por vez.
export const temporadaInicial=()=>iso(hoje())<='2027-03-31'?{id:'2027-1',nome:'Jan a mar',de:'2026-12-25',ate:'2027-03-31'}:trimestre(hoje());
export const temporadaAcabou=()=>ativo()&&iso(hoje())>temporada().ate;
export const proximaTemporada=()=>{const d=dataDe(temporada().ate);d.setDate(d.getDate()+1);return trimestre(d)};

// ---- pontos de um culto
export const temEnvio=e=>temFotos(e)||!!e.drive;
// Envio: quem fotografa sobe as fotos, quem faz stories sobe os vídeos. Basta ter marcado, no prazo, o que é da função da pessoa
// (uma das duas, se ela faz as duas). Sem função no cadastro, vale qualquer um dos dois. O juiz corrige na hora de fechar.
// Quando o líder definiu a função naquele culto, vale ela, e a pessoa precisa ter enviado tudo o que é dela.
function enviou(e,uid,r,ate,cedo){const fz=((pessoa(uid)||{}).funcoes)||[],f=temFotos(e)&&r.fotos===true&&cedo(r.fotosEm,ate),v=!!e.drive&&r.videos===true&&cedo(r.videosEm,ate);
 if(funcaoNo(e,uid).length){const t=entregaDe(e,uid);if(t.fotos||t.videos)return(!t.fotos||f)&&(!t.videos||v)}
 const qf=temFotos(e)&&fz.includes('fotografia'),qv=!!e.drive&&fz.includes('stories');
 return qf||qv?(qf&&f)||(qv&&v):f||v}
// O que o app já sabe sobre uma pessoa num culto. O juiz confere e pode trocar cada critério antes de fechar.
export function prever(e,uid){const r=e.r[uid]||{},sv=r.vai===true;
 const lim=new Date(e.dt);lim.setDate(lim.getDate()-3);                         // prazo da resposta: até a meia-noite de 3 dias antes
 const[h,m]=e.ch.split(':'),cheg=new Date(e.dt);cheg.setHours(+h,+m+5,0,0);     // chegada com 5 minutos de tolerância
 const fim=new Date(e.dt);fim.setDate(fim.getDate()+1);fim.setHours(23,59,59,999); // envio: até o fim do dia seguinte
 // marcação antiga, de antes do jogo, não tem horário guardado: conta como feita no prazo
 const cedo=(t,ate)=>!num(t)||num(t)<=ate;
 return{serviu:sv,prazo:typeof r.vai=='boolean'&&cedo(r.em,lim.getTime()),
  horario:num(r.chegou)>0&&num(r.chegou)<=cheg.getTime(),
  envio:temEnvio(e)&&enviou(e,uid,r,fim.getTime(),cedo),
  cobriu:sv&&!!cobre(e,uid),especial:sv&&!!e.todos}}
// Pontos de uma linha. Quem não serviu só leva os 2 de ter avisado no prazo.
export function pontos(l,comEnvio=true){const it={};
 if(l.serviu){it.serviu=PTS.serviu;if(l.prazo)it.prazo=PTS.prazo;if(l.horario)it.horario=PTS.horario;if(l.envio&&comEnvio)it.envio=PTS.envio;if(l.cobriu)it.cobriu=PTS.cobriu;if(l.especial)it.especial=PTS.especial}
 else if(l.prazo)it.prazo=PTS.prazo;
 const pts=Object.values(it).reduce((a,b)=>a+b,0),extra=(it.cobriu||0)+(it.especial||0);
 return{itens:it,pts,extra,base:pts-extra}}

// ---- carteira, ranking e faixa
export const saldo=c=>Math.max(0,num(c&&c.ganho)-num(c&&c.gasto));
// A parte da carteira que vale para a temporada de agora (a de outra temporada conta como vazia).
export const tempDe=c=>{const t=c&&c.temp;return t&&typeof t=='object'&&t.id===temporada().id?{evs:(Array.isArray(t.evs)?t.evs:[]).map(x=>Math.min(20,num(x))),extra:num(t.extra)}:{evs:[],extra:0}};
// Ranking da temporada: os 6 melhores cultos e até 30 pontos de extras. Quem serve mais vezes não dispara só por isso.
export const ranking=c=>{const t=tempDe(c);return[...t.evs].sort((a,b)=>b-a).slice(0,6).reduce((a,b)=>a+b,0)+Math.min(30,t.extra)};
export function faixa(c){const{evs}=tempDe(c);if(evs.length<2)return{id:'',nome:'Começando'};
 const tx=evs.reduce((a,b)=>a+b,0)/(20*evs.length);return tx>=.9?{id:'ouro',nome:'Ouro'}:tx>=.75?{id:'prata',nome:'Prata'}:{id:'bronze',nome:'Bronze'}}
export const tenho=id=>!!E.eu&&(ehJuiz(E.eu.uid)||Object.hasOwn((E.carteira&&E.carteira.itens)||{},id));
// Enfeites em uso de uma pessoa, já conferidos com o catálogo (dado estranho no banco não vira classe na tela). Jogo desligado: nenhum.
export function equipDe(p){const q=p&&p.equip&&typeof p.equip=='object'?p.equip:{},r={};if(!ativo())return r;
 for(const l of LUGARES){const i=item(q[l]);if(i&&i.lugar==l)r[l]=i.id}return r}

// ---- fechar culto (só o juiz)
export const fechado=e=>Object.hasOwn(E.fechamentos||{},e.id);
export const naTemporada=e=>{const t=temporada();return ativo()&&e.data>=t.de&&e.data<=t.ate};
// Fecha dois dias depois do culto (o prazo do envio já passou) e até 45 dias depois.
export const paraFechar=()=>ativo()?EV().filter(e=>{const n=faltam(e.dt);return n<=-2&&n>=-45&&naTemporada(e)&&!fechado(e)}):[];
// Quem entra na conta de um culto: quem estava na escala e tem conta ativa, menos o juiz.
export const escalados=e=>quemServe(e).filter(p=>p.id&&!ehJuiz(p.id)&&E.gente.some(g=>g.id==p.id));
// O time que recebe os pontos da pessoa: o time do evento em que ela está; senão, o primeiro time dela.
export const timeDe=(e,u)=>{const ts=((pessoa(u)||{}).times||[]).filter(k=>T(k));return e.times.find(k=>ts.includes(k))||ts[0]||''};
// Os 5 primeiros da temporada a partir das carteiras (sem juiz; empate decide pelo nome).
export const calcTop=C=>E.gente.filter(p=>!ehJuiz(p.id)&&C[p.id]).map(p=>({uid:p.id,pts:ranking(C[p.id]),nome:String(p.nome||'')})).filter(x=>x.pts>0)
 .sort((a,b)=>b.pts-a.pts||a.nome.localeCompare(b.nome,'pt')).slice(0,5).map(({uid,pts})=>({uid,pts}));

// ---- placar
// Times por aproveitamento (pontos ganhos sobre os possíveis). Diferença menor que 2 pontos percentuais é empate.
export function placarTimes(){const t=(E.placar&&typeof E.placar.times=='object'&&E.placar.times)||{},l=[];let G=0,P=0;
 for(const k in t){const g=num(t[k]&&t[k].g),p=num(t[k]&&t[k].p);if(!p)continue;G+=g;P+=p;if(T(k))l.push({k,pct:Math.min(100,g/p*100)})}
 l.sort((a,b)=>b.pct-a.pct||T(a.k).nome.localeCompare(T(b.k).nome,'pt'));
 l.forEach((x,i)=>x.empate=(i>0&&l[i-1].pct-x.pct<2)||(i<l.length-1&&x.pct-l[i+1].pct<2));
 return{geral:P?Math.min(100,G/P*100):null,times:l}}
export const top5=()=>(E.placar&&Array.isArray(E.placar.top)?E.placar.top:[]).filter(x=>x&&pessoa(x.uid)&&!ehJuiz(x.uid)).slice(0,5).map(x=>({uid:String(x.uid),pts:num(x.pts)}));
// Lançamentos novos para mim nas últimas 48 horas que eu ainda não vi (faixa do Início).
export const ganhoNovo=visto=>ativo()?E.lancamentos.filter(l=>num(l.criado)>num(visto)&&Date.now()-num(l.criado)<48*36e5).reduce((n,l)=>n+num(l.pts),0):0;
export const ultimoLanc=()=>E.lancamentos.reduce((m,l)=>Math.max(m,num(l.criado)),0);
