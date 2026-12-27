// Fechar cultos (só o juiz): confere os critérios de cada pessoa e lança os pontos. Endereços: #admin/fechar e #admin/fechar/<evento>.
// Faz parte da área de admin (o admin.js chama tela() daqui e junta as ações).
import {esc,fmt,mes3,curto,longo,semana,plural,ir} from '../util.js';
import {E,ev,num} from '../dados.js';
import {ic,av,topo,vazio,toast,confirmar} from '../ui.js';
import * as fluxo from '../fluxos.js';
import {juiz,temporada,temporadaAcabou,proximaTemporada,paraFechar,fechado,naTemporada,escalados,prever,pontos,temEnvio,ROT,PTS} from '../jogo.js';

// O que o juiz já marcou na tela aberta: {uid:{serviu,prazo,...}}. Começa pelo que o app previu e vale só para aquele culto.
let de='',L={},indo=false;
const CRIT=['serviu','prazo','horario','envio','cobriu'];
function lista(){const l=paraFechar(),t=temporada();
 let h=topo('Fechar cultos',{volta:'admin'});
 if(temporadaAcabou()){const p=proximaTemporada();h+=`<div class="cartao" style="margin-bottom:12px"><b>A temporada ${esc(t.nome)} terminou</b><p class="mut peq" style="margin-top:2px">Feche os cultos dela que faltam e comece a próxima. O placar recomeça; os pontos para gastar continuam com cada um.</p><button class="bt m larga" data-a="jtemporada" style="margin-top:12px">Começar a temporada ${esc(p.nome)}</button></div>`}
 return h+(l.length?`<div class="lista">${l.map(e=>{const n=escalados(e).length;return`<a class="lin" href="#admin/fechar/${esc(e.id)}"><span class="data"><b>${fmt(e.dt,{day:'2-digit'})}</b><small>${mes3(e.dt)}</small></span><span class="tx"><b>${esc(e.nome)}</b><small>${semana(e.dt)}. ${n} ${plural(n,'pessoa','pessoas')} na escala</small></span>${ic('seta')}</a>`}).join('')}</div><p class="nota" style="margin-top:12px">Um culto entra aqui dois dias depois de acontecer, quando o prazo do envio já passou.</p>`
  :vazio('trofeu','Nenhum culto para fechar','Um culto entra aqui dois dias depois de acontecer.'))}
function mesa(e){const env=temEnvio(e),g=escalados(e),f=E.fechamentos[e.id];
 let h=topo(e.nome,{volta:'admin/fechar'})+`<p class="mut peq" style="margin:-8px 0 14px">${semana(e.dt)}, ${longo(e.dt)}</p>`;
 if(f)return h+`<div class="cartao fila"><span class="icone ok">${ic('certo')}</span><div><b>Culto fechado</b><p class="mut peq">${num(f.total)} ${plural(num(f.total),'ponto','pontos')} para ${num(f.n)} ${plural(num(f.n),'pessoa','pessoas')}.</p></div></div>`;
 if(!naTemporada(e))return h+vazio('trofeu','Fora da temporada','Este culto não conta para a temporada de agora.');
 if(de!=e.id){de=e.id;L={};indo=false}
 for(const p of g)if(!L[p.id])L[p.id]=prever(e,p.id);
 if(!g.length)return h+vazio('gente','Ninguém com conta nessa escala','Não há pontos para lançar neste culto.');
 let total=0;const crit=CRIT.filter(k=>k!='envio'||env);
 h+=g.map(p=>{const l=L[p.id],x=pontos(l,env);total+=x.pts;
  return`<div class="cartao mesa" data-u="${esc(p.id)}"><div class="fila">${av(p.id,'p')}<b class="cresce">${esc(p.nome)}</b><b class="cond pts">${x.pts}</b></div><div class="crits">${crit.map(k=>`<button class="crit" data-a="jcrit" data-u="${esc(p.id)}" data-k="${k}" aria-pressed="${!!l[k]}" ${!l.serviu&&k!='serviu'&&k!='prazo'?'disabled':''}>${ROT[k]}<small>${PTS[k]}</small></button>`).join('')}${l.especial?`<span class="crit fixo">${ROT.especial}<small>${PTS.especial}</small></span>`:''}</div>${!l.serviu&&l.prazo?`<p class="mut min" style="margin-top:10px">Não serviu, mas respondeu a tempo: ganha ${PTS.prazo} pontos.</p>`:''}</div>`}).join('');
 h+=`<p class="nota" style="margin:12px 0">O app já marcou o que sabe. Toque para corrigir. Depois de fechar, não dá para mudar.</p><button class="bt p larga" data-a="jfechar" ${E.carteiras&&!indo?'':'disabled'}>${indo?'Lançando...':`Fechar e lançar os pontos (${total})`}</button>`;
 return h}
export const tela=([id])=>{const e=id&&ev(id);return e?mesa(e):lista()};
const aqui=()=>ir(location.hash.slice(1));
export const ao={
 jcrit:b=>{const l=L[b.dataset.u],k=b.dataset.k,e=ev(de);if(!l||!e)return;l[k]=!l[k];
  // convocação geral acompanha o "serviu": não é um botão à parte
  if(k=='serviu')l.especial=l.serviu&&e.todos;aqui()},
 jfechar:async(b,[,id])=>{const e=ev(id);if(!e||indo||!juiz())return;const g=escalados(e),env=temEnvio(e),tot=g.reduce((n,p)=>n+pontos(L[p.id],env).pts,0),qt=g.filter(p=>pontos(L[p.id],env).pts>0).length;
  if(!await confirmar(`Fechar ${e.nome} de ${curto(e.dt)}?`,`${tot} ${plural(tot,'ponto','pontos')} para ${qt} ${plural(qt,'pessoa','pessoas')}. Cada um recebe um aviso. Não dá para desfazer.`,'Confirmar pontuação',false))return;
  indo=true;aqui();
  try{const r=await fluxo.fecharCulto(e,L);toast(`Culto fechado: ${r.total} ${plural(r.total,'ponto','pontos')} para ${r.n} ${plural(r.n,'pessoa','pessoas')}`);ir('admin/fechar')}
  catch(x){console.warn(x);toast(x&&x.code=='permission-denied'?'Só o juiz fecha o culto.':x&&x.code=='unavailable'?'Sem internet. Conecte para lançar os pontos.':'Não deu para fechar. Confira a internet e tente de novo.')}
  finally{indo=false;if(location.hash.startsWith('#admin/fechar/'))aqui()}},
 jtemporada:async()=>{const p=proximaTemporada();if(!await confirmar(`Começar a temporada ${p.nome}?`,'O placar dos times e os 5 primeiros recomeçam do zero. Os pontos para gastar e os enfeites continuam com cada pessoa.','Começar a temporada',false))return;
  try{await fluxo.novaTemporada();toast(`Temporada ${p.nome} começou`)}catch(x){console.warn(x);toast('Não deu para começar. Confira a internet.')}}};
