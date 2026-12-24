// Perfil: quem eu sou no time, meu histórico (só meu) e os ajustes do app no aparelho.
import {$,esc,plural,instalado,ios,ir} from '../util.js';
import {E,PAPEL,meusTimes,funcoes,nomeFuncao,minhas,historico,lider,pessoa} from '../dados.js';
import {acoes} from '../nuvem.js';
import {ic,av,chip,chipTime,linha,opcao,folha,fechar,toast} from '../ui.js';
import {V,TEMAS,tema,atualizar,instalar,versao} from '../sistema.js';
import * as push from '../push.js';
import {sair} from '../fluxos.js';

// Notificações neste aparelho: a linha muda conforme a situação, e o toque abre o que dá para fazer.
const PUSH={ligado:'Ligadas neste celular',desligado:'Receba os avisos da mídia no celular',instalar:'No iPhone, funciona com o app na Tela de Início',negado:'Bloqueadas neste celular',sem:'Este navegador não recebe avisos'};
const passos=l=>`<ol class="passos">${l.map(x=>`<li><span>${x}</span></li>`).join('')}</ol>`;
function notificacoes(){const s=push.estado();
 if(s=='ligado'){folha('Notificações','Você recebe neste celular: escala nova, mudança de data ou horário, recado da liderança e mensagem para você.',`<button class="bt p larga" id="nt" style="margin-top:14px">Mandar um teste para mim</button><button class="bt larga" id="nd" style="margin-top:8px">Desligar neste celular</button>`);
  $('nt').onclick=async()=>{$('nt').disabled=true;$('nt').textContent='Pedindo ao servidor...';try{const r=await push.teste();
    if(r.agendado||r.enviados)folha('Feche o app agora',`A notificação de teste chega em ${push.ESPERA} segundos. Pode fechar o app de verdade (arrastar para cima) ou bloquear a tela.`,'<p class="nota">Não chegou? Veja se o celular está em modo Foco ou Não Perturbe, e se as notificações do app estão permitidas nos ajustes do aparelho.</p>');
    else{toast('O servidor não achou este celular. Desligue e ligue de novo.');$('nt').disabled=false;$('nt').textContent='Mandar um teste para mim'}}catch{toast('Não deu para enviar. Confira a internet.');if($('nt')){$('nt').disabled=false;$('nt').textContent='Mandar um teste para mim'}}};
  $('nd').onclick=async()=>{await push.desligar();fechar();toast('Notificações desligadas neste celular');ir('perfil')}}
 else if(s=='desligado'){folha('Notificações','Escala nova, mudança de data ou horário, recado da liderança e mensagem para você chegam no celular, mesmo com o app fechado.',`<button class="bt p larga" id="nl" style="margin-top:14px">Ligar notificações</button><p class="nota" style="margin-top:10px">O celular vai perguntar se você permite. Toque em Permitir.</p>`);
  $('nl').onclick=async()=>{$('nl').disabled=true;$('nl').textContent='Ligando...';let r;try{r=await push.ligar()}catch(e){console.warn(e);r='erro'}fechar();
   toast(r=='ligado'?'Notificações ligadas':r=='negado'?'O celular bloqueou as notificações':r=='erro'?'Não deu para ligar agora. Confira a internet.':'Notificações não foram ligadas');ir('perfil')}}
 else if(s=='instalar')folha('Notificações','No iPhone, o aviso só chega com o app instalado na Tela de Início.',passos(['Abra este endereço no Safari.','Toque em Compartilhar (o quadrado com a seta).','Escolha "Adicionar à Tela de Início".','Abra o app pelo ícone novo e volte aqui para ligar.']));
 else if(s=='negado')folha('Notificações','As notificações deste app estão bloqueadas no celular. Só dá para liberar nos ajustes do aparelho.',ios?passos(['Abra os Ajustes do iPhone.','Toque em Notificações.','Procure "Mídia SG" na lista e ative "Permitir Notificações".','Volte ao app e toque aqui de novo.']):passos(['Segure o dedo no ícone do app e toque em "Informações do app".','Toque em Notificações e ative.','Volte ao app e toque aqui de novo.']));
 else folha('Notificações','Este navegador não recebe notificações.',passos(ios?['Atualize o iPhone (precisa do iOS 16.4 ou mais novo).','Abra o app pelo ícone da Tela de Início.']:['Abra este endereço no Chrome.','Instale o app pelo menu dos três pontinhos.']))}


export function tela(){const eu=E.eu,ts=meusTimes(),fs=(eu.funcoes||[]).map(nomeFuncao).filter(Boolean),n=historico(),prox=minhas().length;
 return`<header class="topo"><a class="volta" href="#inicio" aria-label="Voltar">${ic('volta')}</a><h1>Perfil</h1></header>
<div class="cartao"><div class="fila" style="gap:14px">${av(pessoa(eu.uid)||eu,'g')}<div class="cresce"><h2>${esc(eu.nome)}</h2><p class="mut peq">${PAPEL[eu.papel]||''}</p></div><button class="bt m" data-a="editar">${ic('lapis','p')}Editar</button></div>
<div class="fila" style="flex-wrap:wrap;margin-top:14px">${ts.map(chipTime).join('')||chip('Sem time ainda')}${fs.map(f=>chip(f)).join('')}${fs.length?'':`<button class="chip amb" data-a="editar">${ic('mais')}Dizer o que você faz</button>`}</div></div>
<div class="tiles" style="grid-template-columns:1fr 1fr;margin-top:10px"><div class="tile"><b>${n}</b><span>${plural(n,'culto servido','cultos servidos')}</span></div><a class="tile" href="#escala" style="text-decoration:none"><b>${prox}</b><span>${plural(prox,'data marcada','datas marcadas')}</span></a></div>
<p class="nota" style="margin-top:6px">Seu histórico dos últimos 2 meses. A liderança acompanha a presença do time.</p>
<div class="lista" style="margin-top:16px">
${linha({href:'equipe',icone:'gente',titulo:'Equipe',sub:'Quem está em cada time'})}
${lider()?linha({href:'admin',icone:'escudo',titulo:'Área de admin',sub:E.pend.length?`${E.pend.length} ${plural(E.pend.length,'cadastro','cadastros')} para aprovar`:'Pessoas, times, conteúdo e números'}):''}
${eu.papel=='admin'?'':linha({href:'conversa/'+E.eu.uid,icone:'recado',titulo:eu.papel=='lider'?'Falar com a coordenação':'Falar com a liderança',sub:'Dúvida, aviso ou ideia'})}
</div>
<div class="lista" style="margin-top:12px">
${linha({attrs:'data-a="notif"',icone:'sino',titulo:'Notificações',sub:PUSH[push.estado()]})}
${linha({attrs:'data-a="tema"',icone:'lua',titulo:'Aparência',fim:`<span class="mut peq">${TEMAS[tema()]}</span>${ic('seta')}`})}
${linha({attrs:'data-a="atualizar"',icone:'atualiza',titulo:'Atualizar o app',sub:versao.nova?'Tem versão nova':'',fim:versao.nova?'<span class="selo">1</span>':ic('seta')})}
${instalado()?'':linha({attrs:'data-a="instalar"',icone:'baixar',titulo:'Instalar no celular',sub:'Abre mais rápido e fica na tela inicial'})}
${linha({attrs:'data-a="sair"',icone:'sair',titulo:'Sair da conta',fim:''})}
</div><p class="nota" style="margin-top:14px;text-align:center">Mídia Atitude SG · versão ${V}</p>`}
export const ao={
 editar:()=>{const eu=E.eu;let fs=[...(eu.funcoes||[])];
  folha('Meu cadastro','',`<form id="mf"><label class="campo">Como o time te chama<input id="mn" required maxlength="40" value="${esc(eu.nome)}"></label><h3 style="font-size:14px;color:var(--mut);font-weight:550;margin:18px 0 2px">O que você faz</h3><div id="mt"></div><button class="bt p larga" style="margin-top:16px">Salvar</button></form>`);
  const pt=()=>$('mt').innerHTML=funcoes().map(f=>opcao({attrs:`data-k="${esc(f.id)}"`,titulo:esc(f.nome),on:fs.includes(f.id)})).join('');pt();
  $('mt').onclick=x=>{const b=x.target.closest('[data-k]');if(!b)return;const k=b.dataset.k;fs=fs.includes(k)?fs.filter(y=>y!=k):[...fs,k];pt()};
  $('mf').onsubmit=x=>{x.preventDefault();const nome=$('mn').value.trim();if(!nome)return;fechar();acoes.meuPerfil({nome,funcoes:fs}).then(()=>toast('Cadastro salvo')).catch(()=>toast('Não salvou. Confira a internet.'))}},
 tema:()=>{const at=tema(),c=folha('Aparência','',Object.entries(TEMAS).map(([k,n])=>opcao({attrs:`data-tema="${k}"`,titulo:n,sub:k=='auto'?'Segue o celular':'',on:k==at,radio:true})).join(''));
  c.onclick=e=>{const b=e.target.closest('[data-tema]');if(b){tema(b.dataset.tema);fechar();ir('perfil')}}},
 atualizar:async b=>{const t=b.querySelector('b'),era=t.textContent;t.textContent='Atualizando...';if(await atualizar()===false){t.textContent=era;toast('A rede está lenta. Tente de novo daqui a pouco.')}},
 instalar:()=>{folha('Instalar no celular','',ios?'<ol class="passos"><li><span>Abra este endereço no Safari.</span></li><li><span>Toque em Compartilhar (o quadrado com a seta).</span></li><li><span>Escolha "Adicionar à Tela de Início".</span></li></ol>':
   (instalar.pedir?'<button class="bt p larga" id="insta">Instalar agora</button>':'<ol class="passos"><li><span>Abra este endereço no Chrome.</span></li><li><span>Toque nos três pontinhos.</span></li><li><span>Escolha "Instalar app" ou "Adicionar à tela inicial".</span></li></ol>'));
  if($('insta'))$('insta').onclick=()=>{instalar.pedir.prompt();fechar()}},
 notif:notificacoes,
 sair:()=>sair()};
