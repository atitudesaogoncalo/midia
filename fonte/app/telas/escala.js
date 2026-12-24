// Escala: calendário do mês em cima (onde tem culto e onde é comigo) e a lista embaixo, com filtro "Minhas / Todas".
import {esc,store,hr,fmt,sem3,semana,mesAno,iso,hoje,plural} from '../util.js';
import {T,EV,meuEv,resposta,respondi,rotuloTimes,situ,lider,convite,meusTimes} from '../dados.js';
import {ic,chip,CHIP,ponto,vazio,euBt} from '../ui.js';
import {editarEvento} from './evento.js';

let modo=store.get('escala.modo','minhas'),mes='',dia='',passados=false;
const chaveMes=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');
const meu=e=>meuEv(e)&&resposta(e).vai!==false;
function calendario(todos){const[y,m]=mes.split('-').map(Number),pri=new Date(y,m-1,1),ult=new Date(y,m,0).getDate(),h=iso(hoje());
 let c='<div class="cal" role="group" aria-label="Calendário do mês">'+['D','S','T','Q','Q','S','S'].map(x=>`<span class="cs" aria-hidden="true">${x}</span>`).join('')+'<span></span>'.repeat(pri.getDay());
 for(let d=1;d<=ult;d++){const k=`${mes}-${String(d).padStart(2,'0')}`,evs=todos.filter(e=>e.data==k),tem=evs.length>0,m2=evs.some(meu);
  const cores=[...new Set(evs.flatMap(e=>e.times.length?e.times.map(t=>T(t).cor):['var(--mut)']))].slice(0,4);
  c+=`<button class="cd ${m2?'meu':''} ${k==h?'hoje':''} ${k==dia?'sel':''}" ${tem?`data-a="dia" data-d="${k}"`:'disabled'} aria-label="${d}${tem?`, ${evs.length} ${plural(evs.length,'evento','eventos')}${m2?', você serve':''}`:''}"><b>${d}</b><span class="pts">${cores.map(x=>`<i style="background:${esc(x)}"></i>`).join('')}</span></button>`}
 return c+'</div>'}
export function tela(){const todos=EV(),h0=hoje(),L=lider();
 if(!meusTimes().length&&modo=='minhas'&&!todos.some(meu))modo='todas';
 if(!mes){const p=todos.find(e=>e.dt>=h0)||todos[todos.length-1];mes=chaveMes(p?p.dt:h0)}
 const meses=[...new Set([chaveMes(h0),...todos.map(e=>chaveMes(e.dt))])].sort(),i=meses.indexOf(mes),[y,m]=mes.split('-').map(Number);
 const minhas=modo=='minhas';
 // Em "Minhas datas" a lista mostra tudo o que vem pela frente, de qualquer mês; em "Todas", só o mês do calendário.
 let l=minhas?todos.filter(e=>meuEv(e)||convite(e)):todos.filter(e=>chaveMes(e.dt)==mes);
 if(dia&&chaveMes(new Date(dia+'T12:00'))!=mes)dia='';
 const antes=l.filter(e=>e.dt<h0),vis=dia?todos.filter(e=>e.data==dia):passados?l:l.filter(e=>e.dt>=h0);
 let h=`<header class="topo"><h1>Escala</h1>${L?`<button class="bt m p" data-a="novo">${ic('mais','p')}Novo</button>`:''}${euBt()}</header>
<div class="seg" role="group" aria-label="Filtro"><button data-a="modo" data-m="minhas" aria-pressed="${modo=='minhas'}">Minhas datas</button><button data-a="modo" data-m="todas" aria-pressed="${modo=='todas'}">Todas</button></div>
<div class="fila entre" style="margin:18px 0 8px"><button class="ic" data-a="mes" data-i="${i-1}" ${i<=0?'disabled style="opacity:.3"':''} aria-label="Mês anterior">${ic('volta')}</button><h2>${mesAno(new Date(y,m-1,1))}</h2><button class="ic" data-a="mes" data-i="${i+1}" ${i>=meses.length-1?'disabled style="opacity:.3"':''} aria-label="Próximo mês">${ic('seta')}</button></div>
${calendario(todos)}
<p class="leg" style="justify-content:center"><span><i style="background:var(--ink);border-radius:50%"></i>Você serve</span><span><i style="background:var(--mut);border-radius:50%;width:6px;height:6px"></i>Tem culto</span></p>`;
 if(dia)h+=`<div class="fila entre" style="margin-top:14px"><b>${semana(new Date(dia+'T12:00'))}, ${fmt(new Date(dia+'T12:00'),{day:'numeric',month:'long'})}</b><button class="lk peq" data-a="dia" data-d="">Ver o mês todo</button></div>`;
 else if(antes.length&&!passados)h+=`<button class="lk peq" data-a="passados" style="margin-top:8px">Mostrar ${antes.length} ${plural(antes.length,'anterior','anteriores')}</button>`;
 if(!vis.length)h+=vazio('agenda',minhas?'Você não tem datas marcadas':'Nenhum evento neste mês',minhas?'Quando seu time for escalado, as datas aparecem aqui. Em "Todas" você vê os cultos dos outros times.':'',L?`<button class="bt m" data-a="novo" style="margin-top:8px">${ic('mais','p')}Criar evento</button>`:'');
 let mh='';
 for(const d of[...new Set(vis.map(e=>e.data))]){const ev=vis.filter(e=>e.data==d),dt=ev[0].dt,algumMeu=ev.some(meu);
  if(minhas&&!dia&&chaveMes(dt)!=mh){mh=chaveMes(dt);const n=vis.filter(e=>chaveMes(e.dt)==mh&&meu(e)).length;h+=`<h3 class="mesh">${mesAno(dt)}${n?`<small>você serve ${n} ${plural(n,'vez','vezes')}</small>`:''}</h3>`}
  h+=`<div class="diae ${dt<h0?'passou':''}" id="d${esc(d)}"><span class="data ${algumMeu?'eu':''}"><b>${fmt(dt,{day:'2-digit'})}</b><small>${sem3(dt)}</small></span><div class="cultos">${ev.map(e=>{const m2=meuEv(e),r=resposta(e),s=situ(e);
   const st=m2?(r.vai===false?CHIP.nao():respondi(e)?CHIP.sim():e.dt>=h0?CHIP.espera():''):convite(e)?chip('Aberto','amb'):'';
   return`<a class="culto ${m2&&r.vai!==false?'meu':''}" href="#ev/${esc(e.id)}"><span class="tx"><b>${e.times.map(ponto).join('')}${esc(e.times.length?rotuloTimes(e):e.nome)}</b><small>${e.times.length?esc(e.nome)+', ':''}chegada ${hr(e.ch)}${L&&e.dt>=h0&&s.q.length?`. ${s.s} de ${s.q.length-s.sc||s.q.length} ${plural(s.s,'confirmou','confirmaram')}`:''}</small>${st?`<span class="st">${st}</span>`:''}</span>${ic('seta','p')}</a>`}).join('')}</div></div>`}
 return h}
export const ao={
 modo:b=>{modo=b.dataset.m;store.set('escala.modo',modo);dia='';repinta()},
 mes:(b)=>{const todos=EV(),meses=[...new Set([chaveMes(hoje()),...todos.map(e=>chaveMes(e.dt))])].sort();const k=meses[+b.dataset.i];if(k){mes=k;dia='';passados=false;repinta()}},
 dia:b=>{dia=b.dataset.d==dia?'':b.dataset.d;repinta()},
 passados:()=>{passados=true;repinta()},
 novo:()=>editarEvento(null,dia||undefined)};
const repinta=()=>dispatchEvent(new HashChangeEvent('hashchange'));
