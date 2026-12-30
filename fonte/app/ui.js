// Peças de tela reutilizadas: ícones, avatar, chips, folha (janela de baixo), tela cheia, aviso rápido.
import {$,esc,iniciais} from './util.js';
import {E,T,pessoa} from './dados.js';
import {equipDe} from './jogo.js';

const I={
 casa:'<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
 agenda:'<path d="M4 6h16v14H4zM4 11h16M8 3v5M16 3v5"/>',
 recado:'<path d="M4 5h16v11H9l-5 4z"/>',
 livro:'<path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3zM5 17a3 3 0 013-3h11"/>',
 pessoa:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.400 3.600-7 8-7s8 2.600 8 7"/>',
 gente:'<circle cx="9" cy="8" r="3.500"/><path d="M2 20c0-3.600 3-6 7-6s7 2.400 7 6"/><circle cx="17.500" cy="9" r="2.500"/><path d="M17 14c3 0 5 2 5 5"/>',
 sino:'<path d="M6 16V11a6 6 0 0112 0v5l2 2H4zM10 21h4"/>',
 copia:'<path d="M9 9h11v11H9zM5 15H4V4h11v1"/>',
 sinooff:'<path d="M6 16V11a6 6 0 0112 0v5l2 2H4zM10 21h4M4 3l16 18"/>',
 certo:'<path d="M5 13l5 5 9-11"/>',
 x:'<path d="M6 6l12 12M18 6L6 18"/>',
 seta:'<path d="M9 5l7 7-7 7"/>',
 volta:'<path d="M15 5l-7 7 7 7"/>',
 mais:'<path d="M12 5v14M5 12h14"/>',
 celular:'<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',
 camera:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.500"/>',
 video:'<path d="M4 6h11v12H4zM15 10l5-3v10l-5-3"/>',
 relogio:'<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3 2"/>',
 escudo:'<path d="M12 3l8 3v6c0 4.500-3.200 8-8 9-4.800-1-8-4.500-8-9V6z"/>',
 megafone:'<path d="M4 10v4h3l8 5V5L7 10zM18 9a4 4 0 010 6"/>',
 enviar:'<path d="M4 12l16-8-6 16-3-7z"/>',
 busca:'<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>',
 lapis:'<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/>',
 lixo:'<path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"/>',
 cadeado:'<path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 017 0v3"/>',
 fixo:'<path d="M9 4h6l-1 6 3 3H7l3-3zM12 13v7"/>',
 link:'<path d="M10 14a4 4 0 005.700 0l3-3a4 4 0 00-5.700-5.700l-1 1M14 10a4 4 0 00-5.700 0l-3 3a4 4 0 005.700 5.700l1-1"/>',
 lista:'<path d="M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>',
 alerta:'<path d="M12 4l9 16H3zM12 10v5M12 17.500v.500"/>',
 ajuste:'<path d="M5 7h9M18 7h1M5 17h1M10 17h9"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
 sair:'<path d="M10 4H5v16h5M14 8l4 4-4 4M9 12h9"/>',
 atualiza:'<path d="M5 12a7 7 0 0112-5l2 2M19 5v4h-4M19 12a7 7 0 01-12 5l-2-2M5 19v-4h4"/>',
 lua:'<path d="M20 14A8 8 0 0110 4a8 8 0 1010 10z"/>',
 baixar:'<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
 troca:'<path d="M4 8h14l-3-3M20 16H6l3 3"/>',
 papel:'<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>',
 imagem:'<path d="M4 5h16v14H4z"/><circle cx="9" cy="10" r="1.500"/><path d="M4 16l5-4 4 3 3-2 4 3"/>',
 estrela:'<path d="M12 4l2.400 5 5.600.700-4.100 3.800 1.100 5.500L12 16.300 7 19l1.100-5.500L4 9.700 9.600 9z"/>',
 coracao:'<path d="M12 20s-7-4.400-7-10a4 4 0 017-2.500A4 4 0 0119 10c0 5.600-7 10-7 10z"/>',
 calendario:'<path d="M4 6h16v14H4zM4 11h16M8 3v5M16 3v5M8 15h2M14 15h2"/>',
 mao:'<path d="M8 12V6a1.500 1.500 0 013 0v5V4.500a1.500 1.500 0 013 0V11V6a1.500 1.500 0 013 0v8c0 4-2.500 7-6.500 7C7 21 5 18 4 14.500L3 12a1.500 1.500 0 012.800-1L8 14"/>',
 foguete:'<path d="M5 19c0-3 1-5 3-6l3 3c-1 2-3 3-6 3zM9 12c1-5 5-8 10-8 0 5-3 9-8 10zM14.500 9.500v0"/>',
 qr:'<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2v2h-2zM14 18h2v2h-2zM18 18h2v2h-2z"/>',
 raio:'<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',
 trofeu:'<path d="M8 4h8v5a4 4 0 01-8 0zM8 6H5a3 3 0 003 4M16 6h3a3 3 0 01-3 4M12 13v4M9 20h6M10 17h4"/>',
 sacola:'<path d="M6 8h12l1 12H5zM9 8V7a3 3 0 016 0v1"/>'};
export const ic=(n,c='')=>`<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${I[n]||''}</svg>`;

// Cor de uma pessoa = cor do primeiro time dela.
const corDe=p=>{const k=((p&&p.times)||[]).find(t=>T(t));return k?T(k).cor:''};
// O anel é o enfeite de borda que a pessoa está usando (loja do jogo): aparece em todo lugar em que o avatar dela aparece.
export function av(p,tam=''){if(typeof p=='string')p=pessoa(p)||{nome:p};p=p||{};const c=corDe(p),a=equipDe(p).anel;
 return`<span class="av ${tam}${a?' anel '+a:''}" ${c?`style="--c:${esc(c)}"`:''} title="${esc(p.nome||'')}">${esc(iniciais(p.nome))}${p.foto?`<img src="${esc(p.foto)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`:''}</span>`}
// Nome com os enfeites da pessoa (cor e selo). "t" é o texto a mostrar; sem ele, o nome inteiro. Devolve HTML já escapado.
export function nome(p,t){if(typeof p=='string')p=pessoa(p);const q=equipDe(p),x=esc(t??(p&&p.nome)??'');
 return(q.nome?`<span class="${q.nome}">${x}</span>`:x)+(q.selo?ic(q.selo=='selo-raio'?'raio':'camera','selo-i'):'')}
// Confete curto ao confirmar presença, só para quem usa esse enfeite (e só no aparelho da pessoa). Quem pediu menos movimento no celular não vê.
export function festejar(){if(equipDe(E.eu).festa!='festa-confete'||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 const K=['#ff7500','#ffc400','#48a1b1','#c3260f','#fff7d9'];let d=$('confete');if(d)d.remove();d=document.createElement('div');d.id='confete';d.setAttribute('aria-hidden','true');
 d.innerHTML=Array.from({length:30},(_,i)=>`<i style="left:${Math.round(Math.random()*100)}%;--k:${K[i%K.length]};--x:${Math.round(Math.random()*120-60)}px;--r:${Math.round(Math.random()*720-360)}deg;--d:${(1+Math.random()*.9).toFixed(2)}s;--a:${(Math.random()*.25).toFixed(2)}s"></i>`).join('');
 document.body.append(d);setTimeout(()=>d.remove(),2400)}
export function avs(l,max=5){const v=l.slice(0,max),r=l.length-v.length;return`<span class="avs">${v.map(p=>av(p,'p')).join('')}${r>0?`<span class="av p mais">+${r}</span>`:''}</span>`}
export const chipTime=k=>T(k)?`<span class="chip time" style="--c:${esc(T(k).cor)}">${esc(T(k).nome)}</span>`:'';
export const ponto=k=>T(k)?`<i class="ponto" style="--c:${esc(T(k).cor)}"></i>`:'';
export const chip=(t,tipo='',icone='')=>`<span class="chip ${tipo}">${icone?ic(icone):''}${esc(t)}</span>`;
export const CHIP={sim:()=>chip('Confirmado','ok','certo'),nao:()=>chip('Não vai','nao','x'),espera:()=>chip('Sem resposta','amb','relogio')};
export const vazio=(icone,titulo,texto='',acao='')=>`<div class="vazio"><span class="icone">${ic(icone)}</span><b>${esc(titulo)}</b>${texto?`<span>${esc(texto)}</span>`:''}${acao}</div>`;
export const topo=(titulo,{volta='',acoes=''}={})=>`<header class="topo">${volta?`<a class="volta" href="#${esc(volta)}" aria-label="Voltar">${ic('volta')}</a>`:''}<h1>${esc(titulo)}</h1>${acoes}</header>`;
// Avatar no canto das telas principais: é a porta do Perfil (que saiu da barra de baixo).
export const euBt=()=>`<a class="eu" href="#perfil" aria-label="Seu perfil">${av(E.eu)}</a>`;
export const sec=(titulo,acao='')=>`<div class="sec"><h2>${esc(titulo)}</h2>${acao}</div>`;
export const linha=({href='',attrs='',icone='',avatar='',titulo,sub='',fim=ic('seta')})=>{const tag=href?'a':'button';
 return`<${tag} class="lin" ${href?`href="#${esc(href)}"`:''} ${attrs}>${avatar||(icone?`<span class="icone">${ic(icone)}</span>`:'')}<span class="tx"><b>${titulo}</b>${sub?`<small>${sub}</small>`:''}</span>${fim}</${tag}>`};
export const opcao=({attrs='',titulo,sub='',on=false,radio=false,antes=''})=>`<button type="button" class="op ${radio?'rd':''}" aria-pressed="${on}" ${attrs}>${antes}<span class="tx"><b>${titulo}</b>${sub?`<small>${sub}</small>`:''}</span><span class="cx">${ic('certo')}</span></button>`;

// ---- folha: janela que sobe de baixo. Devolve o elemento do corpo para ligar eventos.
export function folha(titulo,sub,html,sair='Fechar'){const d=$('folha');
 d.innerHTML=`<h2 tabindex="-1" autofocus style="outline:0">${esc(titulo)}</h2>${sub?`<p class="sub">${esc(sub)}</p>`:''}<div id="folhac">${html}</div><button class="bt f larga" data-fechar style="margin-top:8px">${esc(sair)}</button>`;
 d.querySelector('[data-fechar]').onclick=()=>d.close();d.setAttribute('aria-label',titulo);d.dataset.rota=location.hash;d.dataset.sujo='';d.dataset.em=Date.now();d.oninput=()=>d.dataset.sujo=1;if(!d.open)d.showModal();d.scrollTop=0;return $('folhac')}
export const fechar=()=>{if($('folha').open)$('folha').close()};
// Rede que existe mas não responde: depois de 8 s segue em frente. O banco guarda no aparelho e envia sozinho.
export const ateLenta=p=>Promise.race([p,new Promise(r=>setTimeout(()=>r('lenta'),8000))]);
export const LENTA='Internet lenta. Ficou guardado e é enviado sozinho.';
// Campo com problema dentro de uma parte fechada: abre a parte, senão o Salvar parece não funcionar.
document.addEventListener('invalid',e=>{const d=e.target.closest&&e.target.closest('details');if(d)d.open=true},true);
// ---- tela cheia com "Cancelar | título | Salvar". aoSalvar devolve promessa; erro aparece no rodapé do formulário.
export function cheia(titulo,html,aoSalvar,rotulo='Salvar'){const d=$('cheia');
 d.innerHTML=`<form><div class="cab"><button type="button" data-fechar>Cancelar</button><b>${esc(titulo)}</b><span></span></div><div class="corpo" id="cheiac">${html}</div><div class="pe"><p class="aviso" id="cheiaerr" role="alert"></p><button class="bt p larga" data-salvar>${esc(rotulo)}</button></div></form>`;
 const cx=d.querySelector('[data-fechar]');cx.onclick=()=>{if(!d.dataset.sujo||cx.dataset.sim){d.close();return}cx.dataset.sim=1;cx.textContent='Descartar?';cx.style.color='var(--acc)';setTimeout(()=>{delete cx.dataset.sim;cx.textContent='Cancelar';cx.style.color=''},4000)};
 d.querySelector('form').onsubmit=async e=>{e.preventDefault();const b=d.querySelector('[data-salvar]');if(b.disabled)return;
  if(navigator.onLine===false){$('cheiaerr').textContent='Sem internet. Conecte para salvar.';return}b.disabled=true;
  try{const p=(async()=>aoSalvar())(),r=await ateLenta(p);if(r==='lenta'){toast(LENTA);p.catch(erroTela)}if(r!==false)d.close()}catch(x){$('cheiaerr').textContent=x.mensagem||'Não salvou. Confira a internet e tente de novo.';console.warn(x)}finally{b.disabled=false}};
 d.setAttribute('aria-label',titulo);d.dataset.rota=location.hash;d.dataset.sujo='';
 d.querySelector('form').addEventListener('input',()=>d.dataset.sujo=1);
 d.showModal();$('cheiac').scrollTop=0;return $('cheiac')}
export const fecharCheia=()=>{if($('cheia').open)$('cheia').close()};
// Voltar do celular com uma janela aberta: a janela fecha junto, para não ficar por cima de outra tela
// (e um botão dela agir sobre o que ficou para trás).
addEventListener('hashchange',()=>{for(const d of[$('folha'),$('cheia')])if(d&&d.open&&d.dataset.rota!=location.hash)d.close()});
// Esc ou o "voltar" do Android num formulário já preenchido: não joga fora sem avisar.
document.addEventListener('cancel',e=>{const d=e.target;if(d.id=='cheia'&&d.dataset.sujo&&d.dataset.sujo!='2'){e.preventDefault();d.dataset.sujo='2';const p=$('cheiaerr');if(p){p.textContent='Você tem alterações não salvas. Toque em Salvar, ou em Cancelar para descartar.';p.scrollIntoView({block:'nearest'})}}},true);
// Tocar fora da folha fecha (menos quando já tem texto escrito, e nunca no mesmo toque que abriu).
document.addEventListener('click',e=>{const d=e.target;if(d.id=='folha'&&d.open&&!d.dataset.sujo&&Date.now()-d.dataset.em>400&&e.clientY<d.getBoundingClientRect().top)d.close()});
let tt;export function toast(t){let e=$('toast');if(!e){e=document.createElement('div');e.id='toast';e.setAttribute('role','status');if(e.showPopover)e.popover='manual';document.body.append(e)}
 e.textContent=t;e.hidden=false;if(e.showPopover){if(e.matches(':popover-open'))e.hidePopover();e.showPopover()}clearTimeout(tt);tt=setTimeout(()=>e.hidden=true,Math.max(2600,t.length*65))}
// Pergunta antes de ação que não tem volta.
export function confirmar(titulo,texto,rotulo,perigo=true){return new Promise(r=>{const c=folha(titulo,texto,`<button class="bt ${perigo?'perigo':'p'} larga" id="simconf">${esc(rotulo)}</button>`,'Cancelar');
 let ok=false;$('simconf').onclick=()=>{ok=true;fechar()};$('folha').addEventListener('close',()=>r(ok),{once:true})})}
// Sem mensagem = a própria tela já mostra que deu certo. Mostra o retorno na hora (o banco guarda e envia depois se estiver sem internet) e só reclama se der erro de verdade.
export function feito(p,msg){if(navigator.onLine===false)toast('Sem internet. Guardei e envio quando ela voltar.');else if(msg)toast(msg);Promise.resolve(p).catch(erroTela)}
export const erroTela=e=>toast(e&&e.code=='permission-denied'?'Só a liderança faz isso. Se precisar, fale com a coordenação.':'Não salvou. Confira a internet.');
