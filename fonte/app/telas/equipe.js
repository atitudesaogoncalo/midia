// Equipe: quem está em cada time. Líder toca na pessoa para abrir o cadastro dela.
import {esc,plural,lista} from '../util.js';
import {T,ordem,doTime,semTime,semConta,lideresDoTime,nomeFuncao,lider} from '../dados.js';
import {ic,av,nome,topo} from '../ui.js';
import {fichaPessoa} from './admin.js';

const linhaP=(p,L,ld)=>{const d=[ld.includes(p.id)?'Líder do time':p.papel=='admin'?'Coordenação':'',...(p.funcoes||[]).map(nomeFuncao).filter(Boolean)].filter(Boolean).join(', ');
 return`<${L?'button':'div'} class="lin" ${L?`data-a="pessoa" data-p="${esc(p.id)}"`:''}>${av(p)}<span class="tx"><b>${nome(p)}</b>${d?`<small>${esc(d)}</small>`:''}</span>${L?ic('seta'):''}</${L?'button':'div'}>`};
export function tela(){const L=lider();let h=topo('Equipe',{volta:'perfil'});
 for(const k of ordem()){const g=doTime(k),sc=semConta(k),ld=lideresDoTime(k),t=T(k);
  h+=`<div class="sec"><h2 class="fila"><i class="ponto" style="--c:${esc(t.cor)};width:12px;height:12px"></i>${esc(t.nome)}</h2><span class="mut peq">${g.length+sc.length} ${plural(g.length+sc.length,'pessoa','pessoas')}</span></div>${t.quando?`<p class="mut peq" style="margin:-6px 0 8px">${esc(t.quando)}</p>`:''}`+
   (g.length||sc.length?`<div class="lista">${g.map(p=>linhaP(p,L,ld)).join('')}${sc.map(n=>`<div class="lin">${av(n)}<span class="tx"><b>${esc(n)}</b><small>Ainda sem conta no app</small></span></div>`).join('')}</div>`:'<p class="mut peq">Ninguém ainda.</p>')}
 const o=semTime();if(o.length)h+=`<div class="sec"><h2>Sem time</h2></div><div class="lista">${o.map(p=>linhaP(p,L,[])).join('')}</div>`;
 return h}
export const ao={pessoa:b=>fichaPessoa(b.dataset.p)};
