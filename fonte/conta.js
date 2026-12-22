// Conta, cadastro e aprovação. Gera o conta.js da raiz (ver fonte/LEIA.md).
import {initializeApp} from 'firebase/app';
import {initializeAuth,indexedDBLocalPersistence,browserLocalPersistence,browserPopupRedirectResolver,onAuthStateChanged,signInWithEmailAndPassword,createUserWithEmailAndPassword,sendPasswordResetEmail,GoogleAuthProvider,signInWithPopup,signOut} from 'firebase/auth';
import {initializeFirestore,persistentLocalCache,doc,setDoc,addDoc,updateDoc,deleteDoc,writeBatch,onSnapshot,collection,query,where,serverTimestamp} from 'firebase/firestore';

const app=initializeApp({apiKey:'AIzaSyD8_k4WdZdyaY9VYo7ylY9HiKOgbt9wuck',authDomain:'midia-atitude-sg.firebaseapp.com',projectId:'midia-atitude-sg',storageBucket:'midia-atitude-sg.firebasestorage.app',messagingSenderId:'849204226968',appId:'1:849204226968:web:90d7f3167522f6cc2419ed'});
const auth=initializeAuth(app,{persistence:[indexedDBLocalPersistence,browserLocalPersistence],popupRedirectResolver:browserPopupRedirectResolver});
const db=initializeFirestore(app,{localCache:persistentLocalCache()});
const M=window.MIDIA,$=i=>document.getElementById(i),esc=M.esc;
const PAPEL={voluntario:'Voluntário',lider:'Líder',admin:'Coordenação'};
const ERROS={'auth/invalid-credential':'E-mail ou senha não conferem.','auth/wrong-password':'E-mail ou senha não conferem.','auth/user-not-found':'E-mail ou senha não conferem.','auth/email-already-in-use':'Esse e-mail já tem conta. Toque em Entrar.','auth/weak-password':'A senha precisa de pelo menos 6 caracteres.','auth/invalid-email':'Confira o e-mail.','auth/missing-password':'Digite a senha.','auth/network-request-failed':'Sem internet. Tente de novo.','auth/too-many-requests':'Muitas tentativas. Espere um pouco.','auth/popup-closed-by-user':'','auth/cancelled-popup-request':'','auth/popup-blocked':'A janela do Google foi bloqueada. Use e-mail e senha.','auth/operation-not-supported-in-this-environment':'O Google não abre por aqui. Use e-mail e senha.'};
const erro=e=>{console.warn(e);return ERROS[e.code]??(e.code=='permission-denied'?'Você não tem permissão para isso.':'Não deu certo. Tente de novo.')};
let user=null,eu=null,gente=[],evs=null,pEu=null,pGente=null,pEv=null,pronto=false;
const lider=()=>eu?.status=='ativo'&&['lider','admin'].includes(eu.papel),admin=()=>eu?.status=='ativo'&&eu.papel=='admin';
const nomesTimes=t=>(t||[]).filter(k=>M.T[k]).map(k=>M.T[k].n).join(' e ');

function pintar(){
 const c=$('conta');if(!pronto){c.innerHTML='';return}
 if(!user){c.innerHTML=`<h3>Sua conta</h3><div class="acts"><button class="act p" id="cg">Entrar com Google</button><button class="act" id="ce">E-mail e senha</button></div><p class="aviso" id="cerr"></p>`;
  $('cg').onclick=async()=>{try{await signInWithPopup(auth,new GoogleAuthProvider())}catch(e){$('cerr').textContent=erro(e)}};
  $('ce').onclick=()=>entrar();return}
 const sair=`<button class="fim" id="cs">Sair da conta</button>`;
 if(!eu){const t=M.meus;
  c.innerHTML=`<h3>Falta só o seu nome</h3><form id="cf"><label class="campo">Como o time te chama<input id="cn" required maxlength="40" autocomplete="given-name" value="${esc((user.displayName||'').split(' ')[0])}"></label><p class="sub">${t.length?'Time: '+esc(nomesTimes(t))+'.':'Marque o seu time na lista abaixo.'}</p><div class="acts"><button class="act p">Enviar cadastro</button></div><p class="aviso" id="cerr"></p></form>${sair}`;
  $('cf').onsubmit=async e=>{e.preventDefault();const nome=$('cn').value.trim();if(!nome)return;
   try{await setDoc(doc(db,'pessoas',user.uid),{nome,email:user.email,times:M.meus.slice(0,4),papel:'voluntario',status:'pendente',criado:serverTimestamp()})}catch(x){$('cerr').textContent=erro(x)}}}
 else if(eu.status!='ativo')c.innerHTML=`<h3>Cadastro enviado</h3><p class="sub">${esc(eu.nome)}, falta a liderança aprovar.</p>${sair}`;
 else{const p=gente.filter(x=>x.status!='ativo'),a=gente.filter(x=>x.status=='ativo');
  const lin=x=>`<button class="lin" data-p="${esc(x.id)}"><span><span class="t">${x.status!='ativo'?'<i class="tally"></i>':''}${esc(x.nome)}</span><small>${x.status!='ativo'?'Aguardando aprovação':esc(nomesTimes(x.times)||'Sem time')+(x.papel!='voluntario'?', '+PAPEL[x.papel].toLowerCase():'')}</small></span>${M.seta}</button>`;
  c.innerHTML=`<div class="lin"><span><span class="t">${esc(eu.nome)}</span><small>${esc(user.email)}${eu.papel!='voluntario'?', '+PAPEL[eu.papel].toLowerCase():''}</small></span><button class="tirar" id="cs">Sair</button></div>`+
   (lider()?(p.length?`<h3>Para aprovar</h3>${p.map(lin).join('')}`:'')+`<h3>Pessoas</h3>${a.map(lin).join('')||'<p class="sub">Ninguém aprovado ainda.</p>'}`:'');
  c.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>pessoa(gente.find(x=>x.id==b.dataset.p)))}
 $('cs').onclick=()=>signOut(auth);
}

function entrar(){
 M.folha('Entrar','',`<form id="ef"><label class="campo">E-mail<input id="em" type="email" required autocomplete="email" inputmode="email"></label><label class="campo">Senha<input id="es" type="password" required minlength="6" autocomplete="current-password"></label><p class="aviso" id="eerr"></p><button class="act p" id="eb">Entrar</button><button class="act" type="button" id="ec">Criar conta com esses dados</button><button class="act" type="button" id="er" style="border-color:transparent;color:var(--mut)">Esqueci a senha</button></form>`);
 const v=()=>[$('em').value.trim(),$('es').value],ok=r=>r.then(()=>M.fechar()).catch(e=>$('eerr').textContent=erro(e));
 $('ef').onsubmit=e=>{e.preventDefault();ok(signInWithEmailAndPassword(auth,...v()))};
 $('ec').onclick=()=>{if($('ef').reportValidity())ok(createUserWithEmailAndPassword(auth,...v()))};
 $('er').onclick=()=>{const[m]=v();if(!m){$('eerr').textContent='Digite o e-mail primeiro.';return}
  sendPasswordResetEmail(auth,m).then(()=>$('eerr').textContent='Enviamos um e-mail para você criar outra senha.').catch(e=>$('eerr').textContent=erro(e))};
}

function pessoa(x){if(!x)return;let t=[...(x.times||[])];
 const bt=()=>M.ORD.map(k=>`<button class="lin" type="button" data-k="${k}" aria-pressed="${t.includes(k)}"><span class="t">${M.sq(M.T[k])}${M.T[k].n}</span>${t.includes(k)?M.certo:''}</button>`).join('');
 M.folha(x.nome,x.email,`<div id="pt">${bt()}</div>${admin()&&x.id!=user.uid?`<label class="campo">Papel<select id="pp">${Object.entries(PAPEL).map(([k,n])=>`<option value="${k}" ${x.papel==k?'selected':''}>${n}</option>`).join('')}</select></label>`:''}<p class="aviso" id="perr"></p><button class="act p" id="ps">${x.status!='ativo'?'Aprovar':'Salvar'}</button>${admin()&&x.id!=user.uid?'<button class="act" id="px">Remover do app</button>':''}`);
 $('pt').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;const k=b.dataset.k;t=t.includes(k)?t.filter(y=>y!=k):[...t,k];$('pt').innerHTML=bt()};
 const ok=r=>r.then(()=>M.fechar()).catch(e=>$('perr').textContent=erro(e));
 $('ps').onclick=()=>ok(updateDoc(doc(db,'pessoas',x.id),{times:t,status:'ativo',...($('pp')?{papel:$('pp').value}:{})}));
 if($('px'))$('px').onclick=()=>{if($('px').dataset.c)ok(deleteDoc(doc(db,'pessoas',x.id)));else{$('px').dataset.c=1;$('px').textContent='Toque de novo para remover'}};
}

// Avisa o app: conta aprovada, pessoas ativas e eventos do banco (null enquanto não carregou)
const avisar=()=>M.nuvem(eu?.status=='ativo'?{eu:{uid:user.uid,nome:eu.nome,papel:eu.papel,times:eu.times||[]},gente:gente.filter(p=>p.status=='ativo'),eventos:evs}:null);
function ouvir(){const on=eu?.status=='ativo';
 if(on&&!pGente)pGente=onSnapshot(collection(db,'pessoas'),s=>{gente=s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>String(a.nome).localeCompare(String(b.nome),'pt'));avisar();pintar()},e=>console.warn(e));
 if(on&&!pEv){const c=new Date(Date.now()-45*864e5).toISOString().slice(0,10);
  pEv=onSnapshot(query(collection(db,'eventos'),where('data','>=',c)),s=>{evs=s.docs.map(d=>({id:d.id,...d.data()}));avisar()},e=>console.warn(e))}
 if(!on){pGente?.();pEv?.();pGente=pEv=null;gente=[];evs=null}}
M.acoes={
 responder:(id,p)=>updateDoc(doc(db,'eventos',id),Object.fromEntries(Object.entries(p).map(([k,v])=>[`r.${user.uid}.${k}`,v]))),
 salvar:(id,d)=>id?updateDoc(doc(db,'eventos',id),d):addDoc(collection(db,'eventos'),{...d,r:{},criado:serverTimestamp()}),
 excluir:id=>deleteDoc(doc(db,'eventos',id)),
 importar:l=>{const b=writeBatch(db);l.forEach(d=>b.set(doc(collection(db,'eventos')),{...d,r:{},criado:serverTimestamp()}));return b.commit()}};
onAuthStateChanged(auth,u=>{user=u;pEu?.();pEu=null;eu=null;pronto=true;
 if(!u){ouvir();avisar();pintar();return}
 pEu=onSnapshot(doc(db,'pessoas',u.uid),s=>{eu=s.exists()?s.data():null;ouvir();avisar();pintar()},e=>{console.warn(e);pintar()})});
