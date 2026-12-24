// Placar do jogo: a temporada, a meta da mídia inteira, os times, os 5 primeiros e os meus pontos.
// Ninguém vê a própria posição fora dos 5 primeiros: só os pontos e a faixa (nada de "último lugar").
import {esc,store,curto,longo,dataDe,plural,lista} from '../util.js';
import {E,T,num,nomeDe} from '../dados.js';
import {ic,av,nome,chip,ponto,sec,topo,folha} from '../ui.js';
import {ativo,jogo,ehJuiz,temporada,placarTimes,top5,ranking,faixa,tempDe,saldo,ultimoLanc,PTS,META} from '../jogo.js';

export const guarda=()=>ativo();
export const chipFaixa=f=>`<span class="chip faixa-${['ouro','prata','bronze'].includes(f.id)?f.id:'ini'}">${f.id?ic('trofeu'):''}${esc(f.nome)}</span>`;
export function tela(){const t=temporada(),pl=placarTimes(),top=top5(),eu=E.eu,g=pl.geral==null?null:Math.round(pl.geral);
 let h=topo('Placar',{volta:'perfil',acoes:`<button class="bt m" data-a="regras">Como funciona</button>`})+`<p class="mut peq" style="margin:-8px 0 14px">Temporada ${esc(t.nome)}${t.ate?`, até ${longo(dataDe(t.ate))}`:''}</p>`;
 // meta da mídia inteira: todo mundo ganha junto
 h+=`<div class="cartao"><div class="fila entre"><b>Mídia inteira</b><b class="cond" style="font-size:22px">${g==null?'':g+'%'}</b></div>
<div class="metab" style="--m:${META}%"><div class="barra ${g!=null&&g>=META?'ok':''}"><i style="width:${g||0}%"></i></div></div>
<p class="nota">${g==null?`Meta: ${META}% dos pontos possíveis. Começa a contar no primeiro culto fechado.`:g>=META?`Meta de ${META}% batida. Bora manter.`:`Meta: ${META}% dos pontos possíveis.`}</p></div>`;
 if(pl.times.length)h+=sec('Times')+`<div class="cartao">${pl.times.map((x,i)=>`<div class="fila entre peq" style="${i?'margin-top:12px':''}"><span class="fila">${ponto(x.k)}<b>${esc(T(x.k).nome)}</b>${x.empate?chip('Empate'):''}</span><b>${Math.round(x.pct)}%</b></div><div class="barra" style="margin-top:6px"><i style="width:${x.pct}%;background:var(--ink)"></i></div>`).join('')}</div>`;
 h+=sec('Os 5 primeiros')+(top.length?`<div class="lista">${top.map((x,i)=>`<div class="lin"><b class="pos">${i+1}</b>${av(x.uid)}<span class="tx"><b>${nome(x.uid)}</b></span><b class="cond pts">${x.pts}</b></div>`).join('')}</div>`:'<p class="mut peq">Aparece depois do primeiro culto fechado.</p>');
 if(ehJuiz(eu.uid))h+=`<p class="nota" style="margin-top:22px">Você é o juiz: não joga e tem tudo liberado.</p>`;
 else{const c=E.carteira,r=ranking(c),n=tempDe(c).evs.length,ls=E.lancamentos.slice(0,4);
  h+=sec('Você')+`<div class="cartao"><div class="fila entre"><div><b class="cond" style="font-size:32px;line-height:1">${r}</b><p class="mut peq">${plural(r,'ponto','pontos')} na temporada</p></div>${chipFaixa(faixa(c))}</div>
<p class="mut peq" style="margin-top:10px">${n} ${plural(n,'culto','cultos')} na temporada. ${saldo(c)} ${plural(saldo(c),'ponto','pontos')} para gastar.</p></div>`+
  (ls.length?`<div class="lista" style="margin-top:8px">${ls.map(l=>`<div class="lin" style="min-height:52px"><span class="tx"><b style="font-weight:550">${esc(l.nome||'Pontos')}</b>${/^\d{4}-\d\d-\d\d$/.test(l.data||'')?`<small class="min">${curto(dataDe(l.data))}</small>`:''}</span><b class="cond pts">+${num(l.pts)}</b></div>`).join('')}</div>`:'')}
 h+=`<a class="bt p larga" href="#loja" style="margin-top:16px">${ic('sacola','p')}Loja</a>`;
 return h}
// Abrir o placar conta como "já vi" os pontos novos (a faixa do Início some).
export function ligar(){const u=ultimoLanc();if(u>num(store.get('jogo.visto',0)))store.set('jogo.visto',u)}
const li=(a,b)=>`<div class="fila entre peq" style="padding:7px 0;border-bottom:1px solid var(--line)"><span>${a}</span><b>${b}</b></div>`;
export const ao={
 regras:()=>{const jz=lista(((jogo()||{}).juizes||[]).map(nomeDe).filter(Boolean).map(n=>n.split(' ')[0]));
  folha('Como funciona','Cada culto vale até 20 pontos.',
   li('Servir no culto',PTS.serviu)+li('Responder a escala até 3 dias antes',PTS.prazo)+li('Chegar no horário (marcar "Cheguei")',PTS.horario)+li('Enviar tudo até o dia seguinte',PTS.envio)+li('Extra: cobrir um colega','+'+PTS.cobriu)+li('Extra: evento de convocação geral','+'+PTS.especial)+
   `<ul class="regras"><li>Quem lança os pontos é ${jz?esc(jz):'o juiz'}, dois dias depois do culto.</li><li>A temporada dura 3 meses e o placar recomeça. Valem os seus 6 melhores cultos e até 30 pontos de extras.</li><li>Faixas, com 2 cultos ou mais: Ouro a partir de 90% dos pontos, Prata a partir de 75%, depois Bronze.</li><li>Os pontos para gastar não vencem. A loja só tem enfeites para o seu perfil.</li></ul>`)}};
