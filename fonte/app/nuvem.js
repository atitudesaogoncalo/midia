// Ligação com o Firebase (conta e banco). Só lê e grava: as regras de negócio ficam em fluxos.js.
// Nos testes este arquivo é trocado por nuvem.falsa.js, que tem as mesmas funções.
import {initializeApp} from 'firebase/app';
import {initializeAuth,indexedDBLocalPersistence,browserLocalPersistence,browserPopupRedirectResolver,onAuthStateChanged,signInWithEmailAndPassword,createUserWithEmailAndPassword,sendPasswordResetEmail,GoogleAuthProvider,signInWithPopup,signOut} from 'firebase/auth';
import {initializeFirestore,persistentLocalCache,persistentMultipleTabManager,terminate,clearIndexedDbPersistence,doc,setDoc,addDoc,updateDoc,deleteDoc,deleteField,writeBatch,onSnapshot,collection,query,where,orderBy,limit,serverTimestamp,increment,getDocsFromServer,FieldPath} from 'firebase/firestore';
import {E,mudou,reservada} from './dados.js';
import {store} from './util.js';

const app=initializeApp({apiKey:'AIzaSyD8_k4WdZdyaY9VYo7ylY9HiKOgbt9wuck',authDomain:'midia-atitude-sg.firebaseapp.com',projectId:'midia-atitude-sg',storageBucket:'midia-atitude-sg.firebasestorage.app',messagingSenderId:'849204226968',appId:'1:849204226968:web:90d7f3167522f6cc2419ed'});
// Abrir com o wi-fi ligado e sem internet: para quem já entrou neste celular, o login guardado vale na hora.
// Sem isto o Firebase espera a janela do Google e a conferência do login na rede (até 60 s) antes de abrir.
const jaEntrou=store.get('dentro',0)==1;let abrindo=true;
const redeDe=self.fetch.bind(self);
self.fetch=(u,o)=>abrindo&&/^https:\/\/(identitytoolkit|securetoken)\.googleapis\.com\//.test(String(u&&u.url||u))?Promise.race([redeDe(u,o),new Promise((_,j)=>setTimeout(()=>j(new TypeError('rede lenta')),3000))]):redeDe(u,o);
const auth=initializeAuth(app,{persistence:[indexedDBLocalPersistence,browserLocalPersistence],...(jaEntrou?{}:{popupRedirectResolver:browserPopupRedirectResolver})});
// Cache no aparelho (abre sem internet), dividido entre o app instalado e uma aba do navegador abertos juntos.
const db=initializeFirestore(app,{localCache:persistentLocalCache({tabManager:persistentMultipleTabManager()})});

const ERROS={'auth/invalid-credential':'E-mail ou senha não conferem.','auth/wrong-password':'E-mail ou senha não conferem.','auth/user-not-found':'E-mail ou senha não conferem.','auth/email-already-in-use':'Esse e-mail já tem conta. Toque em Entrar.','auth/weak-password':'A senha precisa de pelo menos 6 caracteres.','auth/invalid-email':'Confira o e-mail.','auth/missing-password':'Digite a senha.','auth/network-request-failed':'Sem internet. Tente de novo.','auth/too-many-requests':'Muitas tentativas. Espere um pouco.','auth/popup-closed-by-user':'','auth/cancelled-popup-request':'','auth/popup-blocked':'A janela do Google foi bloqueada. Use e-mail e senha.','auth/operation-not-supported-in-this-environment':'O Google não abre por aqui. Use e-mail e senha.'};
export const erro=e=>{console.warn(e);const c=e&&e.code;return c in ERROS?ERROS[c]:c=='permission-denied'?'Só a liderança faz isso. Se precisar, fale com a coordenação.':c=='unavailable'?'Sem internet. Tente de novo.':'Não deu certo. Tente de novo.'};

const semISO=()=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()+3-(d.getDay()+6)%7);const w=new Date(d.getFullYear(),0,4);return d.getFullYear()+'-W'+String(1+Math.round(((d-w)/864e5-3+(w.getDay()+6)%7)/7)).padStart(2,'0')};
// Conversa de voluntário fica em "conversas" (a liderança lê); a de líder com a coordenação, em "reservadas" (só a coordenação lê).
const colC=u=>reservada(u)?'reservadas':'conversas';
let cv={conversas:[],reservadas:[]};
const juntaConv=()=>{E.conversas=[...cv.conversas,...cv.reservadas].filter(c=>c.col==colC(c.uid)).sort((a,b)=>(b.atualizado||0)-(a.atualizado||0));mudou()};
const ouveConv=(k,col,ref,um)=>{P[k]=onSnapshot(ref,s=>{cv[col]=(um?(s.exists()?[s]:[]):s.docs).map(d=>({id:d.id,col,...d.data()}));juntaConv()},falhaDe(k))};
const P={};let papelOuvido='',sem='',conversaAberta='',chatAberto='',fotoOk=false,migrou=false,tempOuvida='';
const para=(...ks)=>ks.forEach(k=>{if(P[k]){P[k]();delete P[k]}});
const docs=s=>s.docs.map(d=>({id:d.id,...d.data()}));
const falha=e=>console.warn(e);
// Ouvinte que deu erro é desligado e tentado de novo (até 3 vezes), para os dados não pararem de atualizar até recarregar.
const tent={};
const falhaDe=k=>e=>{console.warn(k,e);para(k);if(k=='gente'||k=='conv'||k=='conv2')papelOuvido='';if(k=='placar')tempOuvida='';tent[k]=(tent[k]||0)+1;if(tent[k]<=3)setTimeout(()=>{if(E.fase=='dentro')ouvir()},3000*tent[k])};
const uid=()=>E.user.uid;

// Os times ficam em config/times (quem está se cadastrando precisa ver os nomes); o resto, em config/app (só quem já foi aprovado).
let cfg={app:{},times:{}};
const juntaCfg=()=>{E.config=E.fase=='dentro'?{...cfg.app,...cfg.times}:{...cfg.times};if(E.fase=='dentro')ouvirHumor();mudou()};
function ouvir(){const eu=E.eu,on=E.fase=='dentro',lid=on&&['lider','admin'].includes(eu.papel),adm=on&&eu.papel=='admin';
 if(on||E.fase=='cadastro'){if(!P.cfgT)P.cfgT=onSnapshot(doc(db,'config','times'),s=>{cfg.times=s.exists()?s.data():{};juntaCfg()},falha)}else{para('cfgT');cfg.times={}}
 if(!on){para(...Object.keys(P).filter(k=>k!='eu'&&k!='cfgT'));papelOuvido='';conversaAberta='';chatAberto='';cfg.app={};
  Object.assign(E,{gente:[],pend:[],bloq:[],genteOk:false,cfgOk:false,contatos:{},ficha:undefined,fichas:{},eventos:null,avisos:[],conversas:[],msgs:{},chat:{},guias:[],recados:[],config:{...cfg.times},humor:null,humores:[],log:[]});
  E.jogo=undefined;limpaJogo();return}

 if(!P.ev){const c=new Date(Date.now()-60*864e5).toISOString().slice(0,10);
  P.ev=onSnapshot(query(collection(db,'eventos'),where('data','>=',c)),s=>{E.eventos=docs(s);mudou()},falhaDe('ev'))}
 if(!P.cfg)P.cfg=onSnapshot(doc(db,'config','app'),{includeMetadataChanges:true},s=>{cfg.app=s.exists()?s.data():{};if(s.exists()||!s.metadata.fromCache)E.cfgOk=true;juntaCfg()},falhaDe('cfg'));
 if(!P.avisos)P.avisos=onSnapshot(query(collection(db,'avisos'),where('para','==',uid())),s=>{E.avisos=docs(s).sort((a,b)=>(b.criado||0)-(a.criado||0));mudou()},falhaDe('avisos'));
 if(!P.ficha)P.ficha=onSnapshot(doc(db,'fichas',uid()),{includeMetadataChanges:true},s=>{if(!s.exists()&&s.metadata.fromCache)return;E.ficha=s.exists()?s.data():null;mudou()},falhaDe('ficha'));
 if(lid&&!P.fichas)P.fichas=onSnapshot(collection(db,'fichas'),s=>{E.fichas=Object.fromEntries(s.docs.map(d=>[d.id,d.data()]));mudou()},falhaDe('fichas'));
 if(!lid){para('fichas');E.fichas={}}
 if(!P.recados)P.recados=onSnapshot(collection(db,'recados'),s=>{E.recados=docs(s);mudou()},falhaDe('recados'));
 if(lid&&!P.log)P.log=onSnapshot(query(collection(db,'log'),orderBy('criado','desc'),limit(30)),s=>{E.log=docs(s);mudou()},falha);
 if(!lid)para('log');
 if(!P.guias)P.guias=onSnapshot(collection(db,'guias'),s=>{E.guias=docs(s);mudou()},falhaDe('guias'));
 // Pessoas, contatos e conversas dependem do papel: a liderança vê tudo; o voluntário, só quem está ativo e a própria conversa.
 if(papelOuvido!=eu.papel){para('conv','gente','contatos');papelOuvido=eu.papel;
  P.gente=onSnapshot(lid?collection(db,'pessoas'):query(collection(db,'pessoas'),where('status','==','ativo')),s=>{const l=docs(s).sort((a,b)=>String(a.nome).localeCompare(String(b.nome),'pt'));
   E.gente=l.filter(p=>p.status=='ativo');E.pend=l.filter(p=>p.status=='pendente');E.bloq=l.filter(p=>p.status=='bloqueado');E.genteOk=true;if(adm&&!s.metadata.fromCache)migrar(l);juntaConv()},falhaDe('gente'));
  if(adm)P.contatos=onSnapshot(collection(db,'contatos'),s=>{E.contatos=Object.fromEntries(s.docs.map(d=>[d.id,d.data().email||'']));mudou()},falhaDe('contatos'));else E.contatos={};
  para('conv2');cv={conversas:[],reservadas:[]};
  if(adm){ouveConv('conv','conversas',collection(db,'conversas'));ouveConv('conv2','reservadas',collection(db,'reservadas'))}
  else if(lid){ouveConv('conv','conversas',collection(db,'conversas'));ouveConv('conv2','reservadas',doc(db,'reservadas',uid()),true)}
  else ouveConv('conv','conversas',doc(db,'conversas',uid()),true);
  para('humores');ouvirHumor()}
 // Jogo: config/jogo diz se o jogo existe, quem é juiz e qual é a temporada. "Não existe" só vale quando veio do servidor.
 if(!P.jogo)P.jogo=onSnapshot(doc(db,'config','jogo'),{includeMetadataChanges:true},s=>{if(!s.exists()&&s.metadata.fromCache)return;E.jogo=s.exists()?s.data():null;ouvirJogo();mudou()},falhaDe('jogo'));
 ouvirHumor();ouvirJogo()}
// ---- jogo: com o jogo ativo, cada um ouve a própria carteira, os próprios lançamentos, o placar da temporada e os cultos já fechados.
// O juiz ouve também todas as carteiras (precisa delas para fechar um culto e montar os 5 primeiros).
const limpaJogo=()=>{para('cart','lanc','placar','fech','carts');tempOuvida='';Object.assign(E,{carteira:null,lancamentos:[],placar:null,fechamentos:{},carteiras:null})};
function ouvirJogo(){const j=E.fase=='dentro'&&E.jogo&&E.jogo.ativo===true?E.jogo:null,t=j&&j.temporada&&typeof j.temporada.id=='string'?j.temporada.id:'';
 if(!j||!t){limpaJogo();return}
 const jz=Array.isArray(j.juizes)&&j.juizes.includes(uid());
 if(!P.cart)P.cart=onSnapshot(doc(db,'carteiras',uid()),s=>{E.carteira=s.exists()?s.data():null;mudou()},falhaDe('cart'));
 if(!P.lanc)P.lanc=onSnapshot(query(collection(db,'lancamentos'),where('uid','==',uid())),s=>{E.lancamentos=docs(s).sort((a,b)=>(b.criado||0)-(a.criado||0));mudou()},falhaDe('lanc'));
 if(!P.fech)P.fech=onSnapshot(collection(db,'fechamentos'),s=>{E.fechamentos=Object.fromEntries(s.docs.map(d=>[d.id,d.data()]));mudou()},falhaDe('fech'));
 if(tempOuvida!=t){para('placar');tempOuvida=t;E.placar=null;P.placar=onSnapshot(doc(db,'placar',t),s=>{E.placar=s.exists()?s.data():null;mudou()},falhaDe('placar'))}
 if(jz&&!P.carts)P.carts=onSnapshot(collection(db,'carteiras'),s=>{E.carteiras=Object.fromEntries(s.docs.map(d=>[d.id,d.data()]));mudou()},falhaDe('carts'));
 if(!jz){para('carts');E.carteiras=null}}
// O e-mail saiu do cadastro que o time inteiro lê e foi para contatos/{uid} (só a pessoa e a liderança leem).
// Cadastros antigos são passados para lá na primeira vez que a coordenação abre o app.
function migrar(l){const c=l.filter(p=>p.email);if(migrou||!c.length)return;migrou=true;
 lote(c,(b,p)=>{b.set(doc(db,'contatos',p.id),{email:String(p.email).slice(0,200)});b.update(doc(db,'pessoas',p.id),{email:deleteField()})},4).catch(falha)}
function ouvirHumor(){const on=E.fase=='dentro'&&!!E.config.felicitometro;
 if(!on){para('humor','humores');E.humor=null;E.humores=[];return}
 if(!P.humor){sem=semISO();P.humor=onSnapshot(doc(db,'humor',sem+'_'+uid()),s=>{E.humor=s.exists()?s.data():false;mudou()},e=>{falha(e);E.humor={erro:true};mudou()})}
 if(E.eu.papel=='admin'&&!P.humores)P.humores=onSnapshot(query(collection(db,'humor'),where('semana','==',sem)),s=>{E.humores=docs(s);mudou()},falha)}

export function iniciar(){
 onAuthStateChanged(auth,u=>{abrindo=false;
  // a sessão guardada não vale mais: recarrega uma vez, já como quem vai entrar de novo
  if(!u&&jaEntrou&&store.get('dentro',0)==1){store.set('dentro',0);if(store.get('dentro',0)===0){location.reload();return}}
  para('eu');E.user=u?{uid:u.uid,email:u.email,nome:u.displayName||'',foto:u.photoURL||''}:null;E.eu=null;
  if(!u){E.fase='fora';ouvir();mudou();return}
  P.eu=onSnapshot(doc(db,'pessoas',u.uid),{includeMetadataChanges:true},s=>{const d=s.exists()?s.data():null;
   // "Não existe" só vale quando veio do servidor: sem internet, o cache vazio não pode levar ninguém de volta ao formulário de cadastro.
   if(!d&&s.metadata.fromCache)return;
   E.eu=d?{uid:u.uid,email:u.email,...d,times:d.times||[],funcoes:d.funcoes||[]}:null;
   E.fase=!d?'cadastro':d.status=='ativo'?'dentro':d.status=='bloqueado'?'bloqueado':'pendente';ouvir();mudou();
   // guarda a foto da conta Google para o time se reconhecer (uma vez por sessão).
   // Só para quem nunca teve foto ou ainda usa a do Google: a foto que a pessoa escolheu no app (ou tirou) não é trocada de volta.
   if(E.fase=='dentro'&&/^https:\/\/[a-z0-9-]+\.googleusercontent\.com\//.test(u.photoURL||'')&&d.foto!=u.photoURL&&(d.foto===undefined||/^https:/.test(d.foto))&&!fotoOk){fotoOk=true;updateDoc(doc(db,'pessoas',u.uid),{foto:u.photoURL}).catch(falha)}},
   e=>{falha(e);if(E.fase=='carregando'){E.fase='semrede';mudou()}})})}

// Lotes em pedaços pequenos: as regras do banco leem o cadastro de quem grava a cada operação e há um teto de 20 leituras por lote.
const lote=(l,f,n=8)=>{const ps=[];for(let i=0;i<l.length;i+=n){const b=writeBatch(db);l.slice(i,i+n).forEach(x=>f(b,x));ps.push(b.commit())}return Promise.all(ps)};
export const acoes={
 entrarGoogle:()=>signInWithPopup(auth,new GoogleAuthProvider(),browserPopupRedirectResolver),
 entrarEmail:(e,s)=>signInWithEmailAndPassword(auth,e,s),
 criarConta:(e,s)=>createUserWithEmailAndPassword(auth,e,s),
 recuperar:e=>sendPasswordResetEmail(auth,e),
 // Sair apaga do aparelho o que o app guardou do banco (celular emprestado não fica com os dados do time).
 // login da pessoa em forma de "crachá" temporário, para o servidor de notificações saber quem está pedindo
 token:()=>auth.currentUser?auth.currentUser.getIdToken():Promise.resolve(null),
 sair:async()=>{await signOut(auth);try{await terminate(db);await clearIndexedDbPersistence(db)}catch(e){falha(e)}location.reload()},
 cadastrar:({nome,times})=>{const b=writeBatch(db);b.set(doc(db,'pessoas',uid()),{nome,times:times.slice(0,4),papel:'voluntario',status:'pendente',criado:serverTimestamp()});
  if(E.user.email)b.set(doc(db,'contatos',uid()),{email:E.user.email});return b.commit()},
 salvarFicha:f=>setDoc(doc(db,'fichas',uid()),f),
 meuPerfil:p=>updateDoc(doc(db,'pessoas',uid()),p),
 pessoa:(id,p)=>updateDoc(doc(db,'pessoas',id),p),
 removerPessoa:id=>{const b=writeBatch(db);b.delete(doc(db,'pessoas',id));b.delete(doc(db,'contatos',id));return b.commit().then(()=>deleteDoc(doc(db,'fichas',id)).catch(falha))},
 responder:(id,p)=>updateDoc(doc(db,'eventos',id),Object.fromEntries(Object.entries(p).map(([k,v])=>[`r.${uid()}.${k}`,v]))),
 funcoesEvento:(id,func)=>updateDoc(doc(db,'eventos',id),{func}),
 // o líder troca o campo inteiro; quem cuida do celular só mexe em in, out e obs
 celularEvento:(id,cel)=>updateDoc(doc(db,'eventos',id),{cel}),
 marcarCelular:(id,p)=>updateDoc(doc(db,'eventos',id),Object.fromEntries(Object.entries(p).map(([k,v])=>['cel.'+k,v]))),
 pastaEvento:(id,url)=>updateDoc(doc(db,'eventos',id),{drive:url}),
 salvarEvento:async(id,d)=>{if(id){await updateDoc(doc(db,'eventos',id),d);return id}return(await addDoc(collection(db,'eventos'),{...d,r:{},criado:serverTimestamp()})).id},
 excluirEvento:id=>deleteDoc(doc(db,'eventos',id)),
 // Avisos: um documento por pessoa avisada.
 avisar:l=>l.length?lote(l,(b,a)=>b.set(doc(collection(db,'avisos')),{para:a.para,de:uid(),deNome:E.eu.nome,tipo:a.tipo||'aviso',titulo:String(a.titulo).slice(0,120),texto:String(a.texto||'').slice(0,400),rota:a.rota||'',criado:Date.now(),lido:false})):Promise.resolve(),
 lerAvisos:ids=>ids.length?lote(ids,(b,i)=>b.update(doc(db,'avisos',i),{lido:true})):Promise.resolve(),
 apagarAvisos:ids=>ids.length?lote(ids,(b,i)=>b.delete(doc(db,'avisos',i))):Promise.resolve(),
 // Conversa de um voluntário (id = uid dele) com a liderança.
 abrirConversa:u=>{if(conversaAberta==u)return;para('msgs');conversaAberta=u;
  P.msgs=onSnapshot(query(collection(db,colC(u),u,'msgs'),orderBy('criado','desc'),limit(100)),s=>{E.msgs={...E.msgs,[u]:docs(s).reverse()};mudou()},falha)},
 fecharConversa:()=>{para('msgs');conversaAberta=''},
 // Conversa de um evento (eventos/<id>/chat). O evento guarda só o contador e um resumo da última mensagem.
 abrirChat:id=>{if(chatAberto==id)return;para('chat');chatAberto=id;
  P.chat=onSnapshot(query(collection(db,'eventos',id,'chat'),orderBy('criado','desc'),limit(150)),s=>{E.chat={[id]:docs(s).reverse()};mudou()},falha)},
 fecharChat:()=>{para('chat');chatAberto=''},
 enviarChat:(id,texto)=>{const b=writeBatch(db),t=Date.now();texto=String(texto).slice(0,1000);
  b.set(doc(collection(db,'eventos',id,'chat')),{de:uid(),nome:E.eu.nome,texto,criado:t});
  b.update(doc(db,'eventos',id),{'chat.n':increment(1),'chat.em':t,'chat.de':uid(),'chat.nome':E.eu.nome,'chat.ult':texto.slice(0,90)});return b.commit()},
 apagarChat:(id,m)=>deleteDoc(doc(db,'eventos',id,'chat',m)),
 enviarMsg:(u,texto,nome)=>{const meu=u==uid(),t=Date.now(),b=writeBatch(db),col=colC(u);
  b.set(doc(collection(db,col,u,'msgs')),{de:uid(),nome:E.eu.nome,texto:String(texto).slice(0,1000),criado:t});
  b.set(doc(db,col,u),{uid:u,nome:String(nome||'').slice(0,40),atualizado:t,ultimo:String(texto).slice(0,80),deUltimo:uid(),[meu?'nlLid':'nlVol']:increment(1),[meu?'nlVol':'nlLid']:0},{merge:true});
  return b.commit()},
 lerConversa:u=>updateDoc(doc(db,colC(u),u),{[u==uid()?'nlVol':'nlLid']:0}),
 salvarRecado:(id,d)=>id?updateDoc(doc(db,'recados',id),d):addDoc(collection(db,'recados'),{...d,de:uid(),nome:E.eu.nome,criado:Date.now()}),
 excluirRecado:id=>deleteDoc(doc(db,'recados',id)),
 lerRecados:ids=>ids.length?lote(ids,(b,i)=>b.update(doc(db,'recados',i),{['lidos.'+uid()]:true})):Promise.resolve(),
 salvarGuia:(id,d)=>setDoc(doc(db,'guias',id),{...d,atualizado:Date.now()},{merge:true}),
 excluirGuia:id=>deleteDoc(doc(db,'guias',id)),
 // updateDoc troca o campo inteiro (permite tirar um time); se o documento ainda não existe, cria.
 config:p=>{const grava=(id,d)=>Object.keys(d).length?updateDoc(doc(db,'config',id),d).catch(e=>e.code=='not-found'?setDoc(doc(db,'config',id),d):Promise.reject(e)):Promise.resolve();
  const t={},a={};for(const k in p)(k=='times'||k=='ordem'?t:a)[k]=p[k];return Promise.all([grava('times',t),grava('app',a)])},
 registrar:texto=>addDoc(collection(db,'log'),{de:uid(),nome:E.eu.nome,texto:String(texto).slice(0,160),criado:Date.now()}).catch(falha),
 humor:(nota,texto)=>setDoc(doc(db,'humor',sem+'_'+uid()),{uid:uid(),semana:sem,nota,texto:String(texto||'').slice(0,300),criado:serverTimestamp()}),
 // ---- jogo. As regras do banco só deixam o juiz lançar ponto; a pessoa só consegue comprar (um item, pelo preço da tabela, sem passar do que ganhou).
 criarJogo:d=>setDoc(doc(db,'config','jogo'),d),
 jogoCfg:p=>updateDoc(doc(db,'config','jogo'),p),
 // Direto do servidor (nunca do cache): é o que evita lançar duas vezes quando uma tentativa anterior parou no meio.
 carteirasAgora:async()=>Object.fromEntries((await getDocsFromServer(collection(db,'carteiras'))).docs.map(d=>[d.id,d.data()])),
 lancados:async ev=>(await getDocsFromServer(query(collection(db,'lancamentos'),where('ev','==',ev)))).docs.map(d=>d.data().uid),
 // Cada pessoa = 2 operações no mesmo lote (a linha no livro e a carteira): ou entram as duas, ou nenhuma. 4 pessoas por lote = 8 operações.
 // A linha tem id fixo (<evento>_<uid>) e as regras não deixam alterar: mandar de novo o mesmo lançamento é negado, não soma em dobro.
 lancar:l=>l.length?lote(l,(b,x)=>{b.set(doc(db,'lancamentos',x.id),x.lanc);b.set(doc(db,'carteiras',x.uid),{...x.carteira,ganho:increment(x.lanc.pts)},{merge:true})},4):Promise.resolve(),
 fecharCulto:(ev,f,temp,placar)=>{const b=writeBatch(db);b.set(doc(db,'fechamentos',ev),f);b.set(doc(db,'placar',temp),placar);return b.commit()},
 comprar:(id,preco)=>updateDoc(doc(db,'carteiras',uid()),'gasto',increment(preco),new FieldPath('itens',id),preco,'ultima',id)};
