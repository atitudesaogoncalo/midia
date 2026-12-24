// Um guia aberto: texto em blocos visuais (passos, faça, evite, dica) e o próximo da trilha.
import {esc,store,link} from '../util.js';
import {admin} from '../dados.js';
import {CATS} from '../guias.padrao.js';
import {ic,vazio} from '../ui.js';
import {todos,guiaDe,editarGuia} from './guias.js';

// Transforma o texto do guia em HTML. Linhas seguidas do mesmo tipo viram um bloco só.
export function render(corpo){const out=[];let tipo='',buf=[];
 const fecha=()=>{if(!buf.length)return;
  if(tipo=='n')out.push(`<ol class="passos">${buf.map(x=>`<li><span>${esc(x)}</span></li>`).join('')}</ol>`);
  else if(tipo=='+')out.push(`<div class="caixa faca"><b>${ic('certo','p')}Faça</b><ul>${buf.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`);
  else if(tipo=='-')out.push(`<div class="caixa evite"><b>${ic('x','p')}Evite</b><ul>${buf.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`);
  else if(tipo=='@')out.push(`<div class="fotos ${buf.length>1?'duas':''}">${buf.map(([u,l])=>`<figure><img src="${esc(u)}" alt="${esc(l)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.closest('figure').remove()">${l?`<figcaption>${esc(l)}</figcaption>`:''}</figure>`).join('')}</div>`);
  buf=[];tipo=''};
 for(const bruta of String(corpo||'').split('\n')){const s=bruta.trim();if(!s){fecha();continue}
  let m;
  if(m=/^(\d+)[.)]\s+(.*)/.exec(s)){if(tipo!='n')fecha();tipo='n';buf.push(m[2])}
  else if(m=/^\+\s+(.*)/.exec(s)){if(tipo!='+')fecha();tipo='+';buf.push(m[1])}
  else if(m=/^-\s+(.*)/.exec(s)){if(tipo!='-')fecha();tipo='-';buf.push(m[1])}
  else if((m=/^@\s*(\S+)\s*(?:\|\s*(.*))?$/.exec(s))&&link(m[1])){if(tipo!='@')fecha();tipo='@';buf.push([link(m[1]),m[2]||''])}
  else{fecha();
   if(m=/^#\s+(.*)/.exec(s))out.push(`<h3>${esc(m[1])}</h3>`);
   else if(m=/^!\s+(.*)/.exec(s))out.push(`<div class="caixa dica"><b>${ic('estrela','p')}Dica</b><span>${esc(m[1])}</span></div>`);
   else if((m=/^>\s*(.*?)\s*\|\s*(\S+)/.exec(s))&&link(m[2]))out.push(`<a class="bt larga" style="margin-top:12px" target="_blank" rel="noopener" href="${esc(link(m[2]))}">${ic('link','p')}${esc(m[1]||'Abrir')}</a>`);
   else out.push(`<p>${esc(s)}</p>`)}}
 fecha();return out.join('')}
export function tela([id]){const g=guiaDe(id);
 if(!g)return`<header class="topo"><a class="volta" href="#guias">${ic('volta')}Guias</a></header>`+vazio('livro','Esse guia não existe mais');
 const cat=CATS.find(c=>c[0]==g.cat),irmaos=todos().filter(x=>x.cat==g.cat),i=irmaos.findIndex(x=>x.id==g.id),prox=irmaos[i+1];
 return`<header class="topo"><a class="volta" href="#guias">${ic('volta')}Guias</a><span class="cresce"></span>${admin()?`<button class="bt m" data-a="editar">${ic('lapis','p')}Editar</button>`:''}</header>
<article class="guia"><p class="peq forte" style="color:var(--acc)">${esc(cat?cat[1]:'Guia')}${irmaos.length>1?` · ${i+1} de ${irmaos.length}`:''}</p><h1 style="margin-top:2px">${esc(g.titulo)}</h1>${g.resumo?`<p class="mut" style="margin-top:4px">${esc(g.resumo)}</p>`:''}${render(g.corpo)}</article>
<div style="margin-top:28px">${prox?`<a class="bt p larga" href="#guia/${esc(prox.id)}">Próximo: ${esc(prox.titulo)}${ic('seta','p')}</a>`:`<a class="bt larga" href="#guias">${ic('certo','p')}Concluído. Voltar aos guias</a>`}</div>`}
export function ligar(t,[id]){if(guiaDe(id))store.set('guia.'+id,1)}
export const ao={editar:(b,[id])=>editarGuia(guiaDe(id))};
