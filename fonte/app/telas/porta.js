// Porta de entrada: entrar, cadastro, espera de aprovação, acesso pausado e o felicitômetro.
import {$,esc,primeiro} from '../util.js';
import {E,T,ordem,NOTAS,pronto,SEM_CELULA} from '../dados.js';
import {acoes,erro} from '../nuvem.js';
import {folha,fechar,opcao} from '../ui.js';
import {sair as sairDaConta,cadastrar} from '../fluxos.js';
import * as ficha from './ficha.js';
import * as trava from './trava.js';
import {estado} from '../push.js';

let pintado='',escolha=[],nota=0,semInstalar=false;
const sair='<button class="bt f larga" id="psair" style="margin-top:8px">Sair da conta</button>';
export function pintar(){
 const p=$('porta'),c=$('portac'),f=E.fase,chave=f+(E.eu?E.eu.nome:'')+(E.lento?'lento':'')+(f=='cadastro'?ordem().map(k=>k+T(k).nome).join():'');
 p.hidden=pronto();$('app').inert=!pronto();$('portast').textContent=f=='carregando'||f=='dentro'?'Abrindo...':'Escala, briefing e material do time.';
 if(chave!=pintado){pintado=chave;
  if(f=='carregando'||f=='dentro')c.innerHTML=f=='dentro'&&E.lento?'<p class="mut">Está demorando para carregar. Confira a internet.</p><button class="bt larga" id="pde" style="margin-top:14px">Tentar de novo</button>':'';
  else if(f=='semrede')c.innerHTML='<p class="mut">Sem internet. Abra de novo com conexão para entrar.</p><button class="bt larga" id="pde" style="margin-top:14px">Tentar de novo</button>';
  // iPhone no Safari: instala primeiro, senão a pessoa faz o login duas vezes (o app instalado não aproveita o do Safari)
  else if(f=='fora'&&!DEMO&&!semInstalar&&estado()=='instalar')c.innerHTML=`<h2>Instale antes de entrar</h2>${trava.PASSOS(trava.INSTALAR)}<p class="nota" style="margin-top:14px">Já instalou? Feche esta página e abra pelo ícone.</p><button class="bt f larga" id="pni" style="margin-top:10px">Não consigo instalar</button>`;
  else if(f=='fora')c.innerHTML=`<div class="bts"><button class="bt p" id="pg">Entrar com Google</button><button class="bt" id="pe">Entrar com e-mail e senha</button></div><p class="aviso" id="perr"></p><p class="nota" style="margin-top:18px">Só para o time de mídia da igreja.</p>`;
  else if(f=='cadastro'){const jaNome=$('pn')?$('pn').value:null,antes=$('fxn')?{nasc:$('fxn').value,celula:$('fxs').checked?SEM_CELULA:$('fxc').value,insta:$('fxi').value.replace(/^@/,'')}:null;escolha=escolha.filter(k=>ordem().includes(k));
   c.innerHTML=`<h2>Quem é você?</h2><form id="pf"><label class="campo">Como o time te chama<input id="pn" required maxlength="40" autocomplete="given-name" value="${esc(primeiro(E.user.nome))}"></label>${ficha.campos(antes)}<h3 style="margin:20px 0 4px;font-size:14px;color:var(--mut);font-weight:550">Seu time (se já souber)</h3><div id="pt"></div><button class="bt p larga" style="margin-top:14px">Enviar cadastro</button><p class="aviso" id="perr"></p></form>${sair}`;
   ficha.ligarCampos();if(jaNome!==null)$('pn').value=jaNome;
   const bt=()=>$('pt').innerHTML=ordem().filter(k=>!T(k).extra).map(k=>opcao({attrs:`data-k="${esc(k)}"`,titulo:esc(T(k).nome),sub:esc(T(k).quando||''),on:escolha.includes(k),antes:`<i class="ponto" style="--c:${esc(T(k).cor)}"></i>`})).join('');bt();
   $('pt').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;const k=b.dataset.k;escolha=escolha.includes(k)?escolha.filter(y=>y!=k):[...escolha,k];bt()};
   $('pf').onsubmit=e=>{e.preventDefault();const nome=$('pn').value.trim(),f=ficha.ler();if(f.erro){$('perr').textContent=f.erro;return}if(nome)cadastrar({nome,times:escolha,ficha:f.ficha}).catch(x=>$('perr').textContent=erro(x))}}
  else if(f=='pendente')c.innerHTML=`<h2>Cadastro enviado</h2><p class="mut" style="margin-top:6px">${esc(E.eu.nome)}, a liderança vai liberar o seu acesso. O app abre sozinho.</p>${sair}`;
  else if(f=='bloqueado')c.innerHTML=`<h2>Acesso pausado</h2><p class="mut" style="margin-top:6px">${esc(E.eu.nome)}, o seu acesso ao app está pausado. Fale com a liderança da mídia.</p>${sair}`;
  if($('pg'))$('pg').onclick=()=>acoes.entrarGoogle().catch(x=>$('perr').textContent=erro(x));
  if($('pe'))$('pe').onclick=entrar;
  if($('pni'))$('pni').onclick=()=>{semInstalar=true;pintado='';pintar()};
  if($('psair'))$('psair').onclick=()=>sairDaConta();
  if($('pde'))$('pde').onclick=()=>location.reload()}
 if(f=='dentro')escolha=[];
 feliz();if(trava.pintar())$('app').inert=true}
function entrar(){
 folha('Entrar','',`<form id="ef"><label class="campo">E-mail<input id="em" type="email" required autocomplete="email" inputmode="email"></label><label class="campo">Senha<input id="es" type="password" required minlength="6" autocomplete="current-password"></label><p class="aviso" id="eerr"></p><button class="bt p larga" style="margin-top:14px">Entrar</button><button class="bt larga" type="button" id="ec" style="margin-top:8px">Criar conta com esses dados</button><button class="bt f larga" type="button" id="er">Esqueci a senha</button></form>`);
 const v=()=>[$('em').value.trim(),$('es').value],ok=r=>r.then(fechar).catch(e=>$('eerr').textContent=erro(e));
 $('ef').onsubmit=e=>{e.preventDefault();ok(acoes.entrarEmail(...v()))};
 $('ec').onclick=()=>{if($('ef').reportValidity())ok(acoes.criarConta(...v()))};
 $('er').onclick=()=>{const[m]=v();if(!m){$('eerr').textContent='Digite o e-mail primeiro.';return}
  acoes.recuperar(m).then(()=>$('eerr').textContent='Enviamos um e-mail para você criar outra senha.').catch(e=>$('eerr').textContent=erro(e))}}
// Felicitômetro: só aparece se estiver ligado no banco e a pessoa ainda não respondeu nesta semana.
// Nunca tranca ninguém do lado de fora: se não der para salvar (sem internet na igreja, por exemplo), a pessoa entra e a pergunta volta depois.
let pulouHumor=false;
function feliz(){const f=$('feliz'),on=E.fase=='dentro'&&E.humor===false&&!pulouHumor;
 if(on&&f.hidden){nota=0;
  f.innerHTML=`<div class="pin"><h1>Como você está esta semana?</h1><p class="mut" style="margin-top:4px">Só a coordenação vê a sua resposta.</p><div id="fzl" style="margin-top:14px"></div><div id="fz2" hidden><label class="campo">Quer contar algo? (opcional)<textarea id="fzt" rows="3" maxlength="300"></textarea></label><button class="bt p larga" id="fzok" style="margin-top:14px">Enviar e entrar</button></div><p class="aviso" id="fzerr"></p><button class="bt f larga" id="fz0" style="margin-top:8px">Prefiro não dizer</button></div>`;
  const pt=()=>$('fzl').innerHTML=NOTAS.map(([n,t])=>opcao({attrs:`data-n="${n}"`,titulo:t,on:nota==n,radio:true})).join('');pt();
  const env=(n,t)=>{if(navigator.onLine===false){pulouHumor=true;feliz();return}acoes.humor(n,t).catch(e=>{console.warn(e);pulouHumor=true;feliz()})};
  $('fzl').onclick=e=>{const b=e.target.closest('[data-n]');if(!b)return;nota=+b.dataset.n;pt();$('fz2').hidden=false};
  $('fzok').onclick=()=>nota&&env(nota,$('fzt').value.trim());$('fz0').onclick=()=>env(0,'')}
 f.hidden=!on;if(pronto())$('app').inert=on}
