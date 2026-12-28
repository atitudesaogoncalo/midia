// Perfil: quem eu sou no time, meu histórico (só meu) e os ajustes do app no aparelho.
import {$,esc,plural,instalado,ios,ir} from '../util.js';
import {E,PAPEL,meusTimes,funcoes,nomeFuncao,minhas,historico,lider,pessoa,idade} from '../dados.js';
import {acoes} from '../nuvem.js';
import {ic,av,nome,chip,chipTime,linha,opcao,folha,fechar,toast} from '../ui.js';
import {V,TEMAS,tema,atualizar,instalar,versao} from '../sistema.js';
import * as push from '../push.js';
import {sair,foto as gravarFoto} from '../fluxos.js';
import {ativo,ehJuiz,saldo,faixa,equipDe} from '../jogo.js';
import {chipFaixa} from './jogo.js';
import * as ficha from './ficha.js';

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


// Cartão do jogo: saldo para gastar, faixa da temporada e os dois atalhos. Só existe com o jogo ligado.
function jogoCartao(){if(!ativo())return'';const jz=ehJuiz(E.eu.uid),c=E.carteira,sd=saldo(c);
 return`<div class="cartao" id="pjogo" style="margin-top:10px"><div class="fila entre"><div class="fila" style="gap:12px"><span class="icone amb">${ic('trofeu')}</span><div>${jz?'<b>Você é o juiz</b><p class="mut peq">Não joga e tem tudo liberado.</p>':`<b>${sd} ${plural(sd,'ponto','pontos')}</b><p class="mut peq">para gastar na loja</p>`}</div></div>${jz?'':chipFaixa(faixa(c))}</div>
<div class="bts" style="margin-top:12px"><a class="bt m" href="#jogo">Placar</a><a class="bt m" href="#loja">Loja</a></div></div>`}
// Foto de perfil: corta um quadrado no centro, reduz para 128x128 e guarda como JPEG pequeno dentro do próprio cadastro
// (as regras do banco aceitam até 24000 caracteres; se passar, baixa a qualidade até caber).
export const FOTO_MAX=24000;
export function miniatura(arq){return new Promise((ok,erro)=>{const u=URL.createObjectURL(arq),im=new Image();
 im.onload=()=>{try{const l=Math.min(im.naturalWidth,im.naturalHeight),c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');
   x.fillStyle='#fff';x.fillRect(0,0,128,128);x.drawImage(im,(im.naturalWidth-l)/2,(im.naturalHeight-l)/2,l,l,0,0,128,128);
   let q=.82,d=c.toDataURL('image/jpeg',q);while(d.length>FOTO_MAX&&q>.2){q-=.12;d=c.toDataURL('image/jpeg',q)}
   URL.revokeObjectURL(u);d.length<=FOTO_MAX&&d.startsWith('data:image/jpeg;base64,')?ok(d):erro(new Error('grande'))}catch(e){erro(e)}};
 im.onerror=()=>{URL.revokeObjectURL(u);erro(new Error('imagem'))};im.src=u})}
// Idade, célula e Instagram: só a pessoa e a liderança veem.
function dados(){const f=E.ficha;if(f===undefined)return'';if(!f||!f.nasc||!f.celula)return`<button class="cartao toque fila" id="pdados" data-a="editar" style="width:100%;margin-top:10px"><span class="icone amb">${ic('pessoa')}</span><span class="cresce"><b>Completar o seu perfil</b><br><small class="mut">Idade, célula e Instagram</small></span>${ic('seta')}</button>`;
 return`<div class="cartao" id="pdados" style="margin-top:10px"><dl class="dados">${linhasFicha(f)}</dl><p class="nota" style="margin-top:8px">Só você e a liderança veem esses dados.</p></div>`}
export const linhasFicha=f=>`<div><dt>Idade</dt><dd>${idade(f.nasc)===null?'Não informada':idade(f.nasc)+' anos'}</dd></div><div><dt>Célula</dt><dd>${esc(f.celula||'Não informada')}</dd></div>${f.insta?`<div><dt>Instagram</dt><dd><a href="https://www.instagram.com/${encodeURIComponent(f.insta)}/" target="_blank" rel="noopener">@${esc(f.insta)}</a></dd></div>`:''}`;
export function ligar(t,[s]){if(s=='editar'){history.replaceState(null,'','#perfil');ao.editar()}}
export function tela(){const eu=E.eu,ts=meusTimes(),fs=(eu.funcoes||[]).map(nomeFuncao).filter(Boolean),n=historico(),prox=minhas().length;
 return`<header class="topo"><a class="volta" href="#inicio" aria-label="Voltar">${ic('volta')}</a><h1>Perfil</h1></header>
<div class="cartao ${equipDe(eu).fundo||''}" id="pcartao"><div class="fila" style="gap:14px">${av(pessoa(eu.uid)||eu,'g')}<div class="cresce"><h2>${nome(eu)}</h2><p class="mut peq">${PAPEL[eu.papel]||''}</p></div><button class="bt m" data-a="editar">${ic('lapis','p')}Editar</button></div>
<div class="fila" style="flex-wrap:wrap;margin-top:14px">${ts.map(chipTime).join('')||chip('Sem time ainda')}${fs.map(f=>chip(f)).join('')}${fs.length?'':`<button class="chip amb" data-a="editar">${ic('mais')}Dizer o que você faz</button>`}</div></div>
${dados()}${jogoCartao()}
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
  folha('Meu cadastro','',`<div class="fila" style="gap:14px;margin:6px 0 2px"><span id="mfav">${av(pessoa(eu.uid)||eu,'g')}</span><div class="bts cresce"><label class="bt m">${ic('camera','p')}Trocar foto<input type="file" id="mfoto" accept="image/*" hidden></label>${eu.foto?'<button type="button" class="bt m f" id="mfx">Tirar a foto</button>':''}</div></div><form id="mf"><label class="campo">Como o time te chama<input id="mn" required maxlength="40" value="${esc(eu.nome)}"></label>${E.ficha===undefined?'':ficha.campos(E.ficha)}<h3 style="font-size:14px;color:var(--mut);font-weight:550;margin:18px 0 2px">O que você faz</h3><div id="mt"></div><p class="aviso" id="merr"></p><button class="bt p larga" style="margin-top:16px">Salvar</button></form>`);
  const temF=E.ficha!==undefined;if(temF)ficha.ligarCampos();
  const pt=()=>$('mt').innerHTML=funcoes().map(f=>opcao({attrs:`data-k="${esc(f.id)}"`,titulo:esc(f.nome),on:fs.includes(f.id)})).join('');pt();
  $('mt').onclick=x=>{const b=x.target.closest('[data-k]');if(!b)return;const k=b.dataset.k;fs=fs.includes(k)?fs.filter(y=>y!=k):[...fs,k];pt()};
  // a foto é salva na hora (não espera o "Salvar" do formulário)
  $('mfoto').onchange=async x=>{const a=x.target.files&&x.target.files[0];if(!a)return;
   try{const d=await miniatura(a);$('mfav').innerHTML=av({...eu,foto:d},'g');await gravarFoto(d);toast('Foto trocada')}catch(z){console.warn(z);toast(z&&z.message=='imagem'?'Não deu para abrir essa imagem. Tente outra.':'A foto não salvou. Confira a internet.')}};
  if($('mfx'))$('mfx').onclick=()=>{fechar();gravarFoto('').then(()=>toast('Foto removida')).catch(()=>toast('Não salvou. Confira a internet.'))};
  $('mf').onsubmit=x=>{x.preventDefault();const nome=$('mn').value.trim();if(!nome)return;const f=temF?ficha.ler():{};if(f.erro){$('merr').textContent=f.erro;return}fechar();Promise.all([acoes.meuPerfil({nome,funcoes:fs}),f.ficha?acoes.salvarFicha(f.ficha):0]).then(()=>toast('Cadastro salvo')).catch(()=>toast('Não salvou. Confira a internet.'))}},
 tema:()=>{const at=tema(),c=folha('Aparência','',Object.entries(TEMAS).map(([k,n])=>opcao({attrs:`data-tema="${k}"`,titulo:n,sub:k=='auto'?'Segue o celular':'',on:k==at,radio:true})).join(''));
  c.onclick=e=>{const b=e.target.closest('[data-tema]');if(b){tema(b.dataset.tema);fechar();ir('perfil')}}},
 atualizar:async b=>{const t=b.querySelector('b'),era=t.textContent;t.textContent='Atualizando...';if(await atualizar()===false){t.textContent=era;toast('A rede está lenta. Tente de novo daqui a pouco.')}},
 instalar:()=>{folha('Instalar no celular','',ios?'<ol class="passos"><li><span>Abra este endereço no Safari.</span></li><li><span>Toque em Compartilhar (o quadrado com a seta).</span></li><li><span>Escolha "Adicionar à Tela de Início".</span></li></ol>':
   (instalar.pedir?'<button class="bt p larga" id="insta">Instalar agora</button>':'<ol class="passos"><li><span>Abra este endereço no Chrome.</span></li><li><span>Toque nos três pontinhos.</span></li><li><span>Escolha "Instalar app" ou "Adicionar à tela inicial".</span></li></ol>'));
  if($('insta'))$('insta').onclick=()=>{instalar.pedir.prompt();fechar()}},
 notif:notificacoes,
 sair:()=>sair()};
