# Testes de ponta a ponta da versão 12 com o banco de mentira (fonte/app/nuvem.falsa.js).
# Uso: node fonte/build.mjs --teste && python3 fonte/testes/testes.py
import subprocess,time,sys,json
from playwright.sync_api import sync_playwright
from PIL import Image
srv=subprocess.Popen(['python3','-m','http.server','8131','-d','/tmp/midia-teste'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
UA='Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile Safari/604.1'
ok=True;er=[];n=[0]
def chk(nome,cond,extra=''):
    global ok;n[0]+=1
    if not cond:ok=False
    print(('OK  ' if cond else 'ERRO'),nome,('' if cond else str(extra)[:600]))
try:
 with sync_playwright() as p:
  b=p.chromium.launch()
  def abre(quem='u1',w=390,tema='dark',rota='inicio'):
    c=b.new_context(viewport={'width':w,'height':844},timezone_id='America/Sao_Paulo',locale='pt-BR',user_agent=UA,color_scheme=tema,device_scale_factor=2,service_workers='block')
    g=c.new_page();g.set_default_timeout(6000);g.clock.install(time='2026-12-23T18:00:00Z')
    g.on('pageerror',lambda e:er.append('PE '+str(e)));g.on('console',lambda m:m.type=='error' and er.append(m.text[:300]))
    g.goto(f'http://localhost:8131/?quem={quem}#{rota}');g.wait_for_timeout(500);return g
  def ir(g,r):g.evaluate(f"location.hash='{r}'");g.wait_for_timeout(300)
  def como(g,u):g.evaluate("document.activeElement&&document.activeElement.blur()");ir(g,'perfil');g.evaluate(f"__t.como('{u}')");g.wait_for_timeout(300)
  T=lambda g,s='#tela':g.inner_text(s)
  toast=lambda g:(g.inner_text('#toast') if g.locator('#toast').count() and g.is_visible('#toast') else '')
  avisos=lambda g,u:g.evaluate(f"Object.values(__t.B.avisos).filter(a=>a.para=='{u}').map(a=>a.tipo+'|'+a.titulo+'|'+a.texto)")

  # ---------- 1. voluntário: início, confirmar, vagas abertas
  g=abre('u2')
  chk('porta some para quem tem conta',g.is_hidden('#porta') and g.is_visible('#nav'))
  t=T(g);chk('início diz quando eu sirvo',all(x in t for x in('Boa tarde, Daniel','Você serve','03','Domingo','Chegada','17h','com Caio','Vagas abertas','Precisa de você')),t)
  chk('rótulos antigos sumiram',not any(x in t for x in('Sua próxima vez','Depois','Aberto para quem puder')))
  g.click('.heroi [data-a=vou]');g.wait_for_timeout(300)
  chk('confirmar devolve o compromisso por extenso','Presença confirmada: domingo, 03/01, chegada 17h' in toast(g),toast(g))
  chk('herói passa a mostrar Confirmado','Confirmado' in T(g,'.heroi') and g.locator('.heroi [data-a=vou]').count()==0)
  g.click('.cartao [data-a=vou]');g.wait_for_timeout(300);t=T(g)
  chk('vaga aberta aceita entra nas próximas escalas','Vagas abertas' not in t and 'Próximas escalas' in t,t)
  chk('herói agora é a Virada (data mais próxima)','31' in T(g,'.heroi .dia') and 'Culto da Virada'.lower() in T(g,'.heroi').lower(),T(g,'.heroi'))
  # material pendente do culto que passou
  chk('pendência de material aparece','Enviar fotos e vídeos' in t and 'Noite de 20/12' in t)
  g.click('a.lin:has-text("Enviar fotos e vídeos")');g.wait_for_timeout(300)
  chk('abre o culto na aba Envio',g.evaluate('location.hash')=='#ev/e2/material' and 'Fotos: abrir o álbum' in T(g))
  g.check('[data-k=fotos]');g.wait_for_timeout(300);ir(g,'inicio');chk('marcou enviado: pendência some','Enviar fotos e vídeos' not in T(g) and 'Tudo em dia' in T(g),T(g))
  # ---------- 2. não vou conseguir, com substituto e recado para o líder
  ir(g,'ev/e7');chk('tela do culto com abas',[x.strip() for x in g.locator('.seg button').all_inner_texts()]==['Equipe','Briefing','Guia do dia'],g.locator('.seg button').all_inner_texts())
  g.click('[data-a=naovou]');g.wait_for_timeout(300)
  nomes=[x.split('\n')[0].strip() for x in g.locator('#rsl .op .tx').all_inner_texts()]
  chk('quem pode cobrir: só quem está fora da escala',nomes==['Bruna','Fabio','Isa','Raphael','Sandy'],nomes)
  chk('avisa quem recebe','Caio e Isa' in T(g,'#folha'),T(g,'#folha'))
  g.click('#rsl [data-s=u3]');chk('exige marcar que combinou',g.is_disabled('#rgo') and g.inner_text('#rokt')=='Já combinei com Raphael')
  g.check('#rokc');g.fill('#rmot','Viagem em família');g.click('#rgo');g.wait_for_timeout(400)
  chk('troca feita: substituto ainda precisa confirmar','A liderança foi avisada' in toast(g) and 'Raphael ainda não confirmou que cobre você' in T(g) and 'Falta confirmar' in g.locator('.lin',has_text='No lugar de Daniel').inner_text(),T(g))
  chk('o motivo vai só no aviso, não fica no evento',g.evaluate("__t.B.eventos.e7.r.u2.motivo")=='' )
  chk('líderes receberam o aviso no app',any('Daniel não vai domingo, 03/01' in a and 'Raphael cobre.' in a and 'Viagem em família' in a for a in avisos(g,'u1')) and len(avisos(g,'u4'))==1,avisos(g,'u1'))
  chk('substituto foi avisado',any(a.startswith('cobertura|Você entrou no lugar de Daniel') for a in avisos(g,'u3')),avisos(g,'u3'))
  ir(g,'inicio');chk('data recusada sai do início','03' not in T(g,'.heroi .dia'))
  # checklist com fechamento
  ir(g,'ev/e5/checklist');
  for i in range(g.locator('[data-m=chk]').count()):g.locator('[data-m=chk]').nth(i).check()
  chk('checklist completo agradece',g.is_visible('#chkfim') and g.inner_text('#chkn')=='13 de 13')
  # ---------- 3. conversa com a liderança
  ir(g,'recados/conversas');chk('voluntário vê um único caminho para a liderança','Falar com a liderança' in T(g) and 'Nova conversa' not in T(g))
  g.click('a.cartao');g.wait_for_timeout(300);chk('conversa sem barra de baixo e com campo',g.is_hidden('#nav') and g.is_visible('#msgtx'))
  g.fill('#msgtx','Oi, posso trocar de time?');g.click('#escreve button');g.wait_for_timeout(400)
  chk('mensagem aparece',g.locator('.bolha.eu').count()==1 and 'posso trocar de time' in T(g,'#msgs'))
  como(g,'u3');ir(g,'inicio');chk('líder vê selo de não lido',g.locator('#nav .selo').count()==1 and '2' in g.inner_text('#nav .selo'),g.inner_text('#nav'))
  ir(g,'recados');chk('aviso da cobertura na lista do substituto','Você entrou no lugar de Daniel' in T(g))
  g.click('[data-a=aviso]');g.wait_for_timeout(300);chk('tocar no aviso leva ao culto',g.evaluate('location.hash')=='#ev/e7' and 'Você entrou no lugar de Daniel' in T(g),g.evaluate('location.hash'))
  ir(g,'recados/conversas');chk('líder vê a conversa do Daniel','Daniel' in T(g) and 'posso trocar de time' in T(g));g.click('a.lin:has-text("Daniel")');g.wait_for_timeout(350)
  g.fill('#msgtx','Pode sim, falo com você domingo.');g.click('#escreve button');g.wait_for_timeout(400)
  como(g,'u2');ir(g,'recados/conversas');chk('voluntário vê a resposta e o selo','Pode sim' in T(g) and g.locator('#tela .selo').count()>=1,T(g))
  # ---------- 4. liderança: lembrar, evento, brief
  como(g,'u1');ir(g,'ev/e4/equipe');chk('líder vê quem falta e os botões','Falta responder: Raphael e Sandy' in T(g) and 'Lembrar pelo app' in T(g) and g.is_visible('[data-a=editar]'),T(g))
  g.click('[data-a=lembrar]');g.wait_for_timeout(400);chk('lembrete enviado pelo app','Lembrete enviado para 2 pessoas' in toast(g) and any(a.startswith('lembrete|Falta confirmar domingo, 27/12') for a in avisos(g,'u6')),avisos(g,'u6'))
  ir(g,'escala');g.click('[data-a=novo]');g.wait_for_timeout(300)
  g.click('[data-mod="1"]');chk('modelo preenche',g.input_value('#fn')=='Noite' and g.input_value('#fc')=='17:00')
  g.fill('#fn','Batismo');g.fill('#fd','2027-01-09');g.fill('#fc','15:30');g.fill('#fu','16:00');g.click('#cheia details summary');g.click('#fp [data-p=u2]');g.click('#cheia [data-salvar]');g.wait_for_timeout(500)
  eid=g.evaluate('location.hash').split('/')[1] if '#ev/' in g.evaluate('location.hash') else ''
  chk('evento criado abre',eid!='' and 'Batismo' in T(g) and 'Daniel' in T(g),g.evaluate('location.hash'))
  chk('avulso avisado',any(a.startswith('escala|Você foi escalado sábado, 09/01') for a in avisos(g,'u2')),avisos(g,'u2'))
  g.click('[data-a=editar]');g.wait_for_timeout(300);g.fill('#fb','Levar toalha extra\nFotos da família de cada batizando');g.fill('#fl','lightroom.com/x');g.click('#cheia [data-salvar]');g.wait_for_timeout(300)
  chk('recusa link sem https',g.evaluate("document.getElementById('cheia').open"));g.fill('#fl','https://lightroom.adobe.com/shares/z');g.click('#cheia [data-salvar]');g.wait_for_timeout(500)
  chk('brief salvo e aba Envio aparece',[x.strip() for x in g.locator('.seg button').all_inner_texts()]==['Equipe','Briefing','Envio','Guia do dia'] and any(a.startswith('brief|Saiu o briefing de sábado, 09/01|Levar toalha extra') for a in avisos(g,'u2')),avisos(g,'u2'))
  g.click('[data-a=editar]');g.wait_for_timeout(300);g.click('#fx');g.wait_for_timeout(300);g.click('#simconf');g.wait_for_timeout(500)
  chk('excluir pede confirmação e volta para a escala',g.evaluate('location.hash')=='#escala' and 'Evento excluído' in toast(g))
  # ---------- 5. escala
  chk('escala: filtro, calendário e botão novo','Minhas datas' in T(g) and g.locator('.cal .cd').count()==31 and g.is_visible('[data-a=novo]'))
  g.click('[data-a=modo][data-m=todas]');g.wait_for_timeout(250);n_t=g.locator('.culto').count();g.click('[data-a=modo][data-m=minhas]');g.wait_for_timeout(250);n_m=g.locator('.culto').count()
  chk('"Minhas" mostra as próximas datas de todos os meses, "Todas" só o mês',n_m>=1 and n_t>=1 and g.locator('.mesh').count()>=2 and 'você serve' in T(g) and 'Janeiro 2027' in T(g),(n_m,n_t,g.locator('.mesh').all_inner_texts()))
  g.click('.cd[data-d="2026-12-27"]');g.wait_for_timeout(250);chk('tocar no dia filtra a lista','Domingo, 27 de dezembro' in T(g) and g.locator('.diae').count()==1)
  # ---------- 6. mural
  ir(g,'recados/mural');g.click('[data-a=novorecado]');g.wait_for_timeout(300);g.fill('#rt','Oficina de edição');g.fill('#rx','Quinta, 19h30, na igreja.');g.click('#cheia [data-salvar]');g.wait_for_timeout(500)
  chk('recado publicado e time avisado','Oficina de edição' in T(g) and any(a.startswith('recado|Oficina de edição') for a in avisos(g,'u2')) and 'visto por 0 de' in T(g),T(g))
  como(g,'u2');ir(g,'inicio');chk('mural aparece no início do voluntário','Mural' in T(g) and 'Oficina de edição' in T(g));ir(g,'recados/mural');g.wait_for_timeout(1600)
  como(g,'u1');ir(g,'recados/mural');chk('líder vê quantos viram','visto por 1 de' in T(g),T(g))
  # ---------- 7. admin
  ir(g,'admin');t=T(g);chk('admin: números e ferramentas',all(x in t for x in('Cadastrados','Para aprovar','Próximos cultos','Pessoas','Times','Guias','Ajustes do app','Convidar','Ver como voluntário','Números','Atividade recente','Criou o evento Batismo','Publicou o recado')),t)
  ir(g,'admin/pessoas');g.click('[data-a=filtro][data-f=pend]');g.wait_for_timeout(300);chk('filtro para aprovar',g.locator('#pl .lin').count()==2,T(g,'#pl'))
  g.click('#pl .lin:has-text("Thays")');g.wait_for_timeout(300);chk('ficha com papéis explicados',all(x in T(g,'#folha') for x in('Time','O que faz','Papel','Voluntário','Líder','Coordenação','Aprovar e liberar o acesso','Recusar cadastro')),T(g,'#folha'))
  g.click('#fpp [data-r=lider]');g.click('#fs');g.wait_for_timeout(500)
  chk('aprovou como líder e avisou','Thays já pode usar o app' in toast(g) and any('Aprovou Thays' in x['texto'] for x in g.evaluate('__t.B.log')) and g.evaluate("__t.B.pessoas.u9.status+__t.B.pessoas.u9.papel")=='ativolider' and any(a.startswith('boasvindas|') for a in avisos(g,'u9')),avisos(g,'u9'))
  g.click('[data-a=filtro][data-f=todos]');g.wait_for_timeout(250);g.fill('#pb','san');g.wait_for_timeout(250);chk('busca por nome',g.locator('#pl .lin').count()==1 and 'Sandy' in T(g,'#pl'))
  g.click('#pl .lin');g.wait_for_timeout(300);g.click('#fb');g.wait_for_timeout(350);chk('pausar pede confirmação','Pausar o acesso de Sandy?' in T(g,'#folha'),T(g,'#folha'));g.click('#simconf');g.wait_for_timeout(500)
  chk('acesso pausado',g.evaluate("__t.B.pessoas.u6.status")=='bloqueado' and 'Acesso pausado' in toast(g))
  g.fill('#pb','');g.wait_for_timeout(200);g.click('[data-a=filtro][data-f=todos]');g.wait_for_timeout(250);g.click('#pl .lin:has-text("Caio Lima")');g.wait_for_timeout(300)
  chk('não mexo no meu próprio papel nem me removo',g.locator('#fpp').count()==0 and g.locator('#fx').count()==0 and g.locator('#fb').count()==0);g.click('#folha [data-fechar]')
  # times
  ir(g,'admin/times');chk('times listados',g.locator('#tela .lin').count()==4);g.click('[data-a=novotime]');g.wait_for_timeout(300);g.fill('#tn','Reforço');g.fill('#tq','Eventos especiais');g.click('#cheia [data-salvar]');g.wait_for_timeout(500)
  chk('time novo criado sem perder os outros',g.locator('#tela .lin').count()==5 and len(g.evaluate("Object.keys(__t.B.config.times)"))==5 and 'Reforço' in T(g),T(g))
  g.click('#tela .lin:has-text("Ecos")');g.wait_for_timeout(300);g.fill('#tn','Ecos da Noite');g.select_option('#tl','u3');g.click('#cheia [data-salvar]');g.wait_for_timeout(500);ir(g,'equipe')
  chk('renomear time vale em todo o app','Ecos da Noite' in T(g) and 'Reforço' in T(g) and 'Líder do time' in T(g))
  # ajustes
  ir(g,'admin/ajustes');g.click('[data-a=echeck]');g.wait_for_timeout(300);g.fill('#ax','# Antes\nChegar cedo\nOrar\n# Depois\nSubir fotos');g.click('#cheia [data-salvar]');g.wait_for_timeout(400);ir(g,'ev/e4/checklist')
  chk('checklist editado vale no culto',g.locator('[data-m=chk]').count()==3 and 'Chegar cedo' in T(g))
  ir(g,'admin/ajustes');g.click('[data-a=eatalhos]');g.wait_for_timeout(300);g.fill('#ax','Lightroom | https://lightroom.adobe.com\nRuim | javascript:alert(1)');g.click('#cheia [data-salvar]');g.wait_for_timeout(300)
  chk('atalho com link ruim é recusado','Confira esta linha' in g.inner_text('#cheiaerr'),g.inner_text('#cheiaerr'));g.fill('#ax','Lightroom | https://lightroom.adobe.com');g.click('#cheia [data-salvar]');g.wait_for_timeout(400);ir(g,'inicio')
  chk('atalho aparece no início','Atalhos' in T(g) and g.get_attribute('a.bt:has-text("Lightroom")','href')=='https://lightroom.adobe.com')
  ir(g,'admin/numeros');chk('números: três medidores e tabela',all(x in T(g) for x in('Presenças confirmadas','Avisaram que não iam','Cultos com material enviado','Presença por pessoa','Sem resp.')),T(g))
  # ver como voluntário
  ir(g,'admin');g.click('[data-a=previa]');g.wait_for_timeout(300);ir(g,'ev/e4');chk('prévia de voluntário esconde ferramentas',g.is_visible('#previa') and g.locator('[data-a=editar]').count()==0 and 'Lembrar pelo app' not in T(g))
  ir(g,'admin');g.wait_for_timeout(200);chk('prévia bloqueia a área de admin',g.evaluate('location.hash')=='#inicio');g.click('#previa');g.wait_for_timeout(300);chk('sai da prévia',g.is_hidden('#previa') and g.evaluate('location.hash')=='#admin')
  # ---------- 8. guias
  como(g,'u2');ir(g,'guias');t=T(g);chk('guias: trilha, assuntos e nada de líder',all(x in t for x in('Começando no time','0 de 4','Fotografia','Stories')) and 'Para líderes' not in t and g.locator('[data-a=novo]').count()==0,t)
  g.click('a.bt.p');g.wait_for_timeout(300);chk('guia em blocos visuais',g.locator('.passos li').count()==3 and g.locator('.caixa.dica').count()==1 and 'Próximo: Os combinados do time' in T(g),T(g))
  g.click('a.bt.p');g.wait_for_timeout(300);chk('faça e evite',g.locator('.caixa.faca li').count()==3 and g.locator('.caixa.evite li').count()==2)
  ir(g,'guias');chk('progresso da trilha anda','2 de 4' in T(g) and 'Continuar: Não posso ir' in T(g),T(g))
  g.fill('#gb','bermuda');g.wait_for_timeout(250);chk('busca acha pelo conteúdo',g.locator('#gl .lin').count()==1 and 'Os combinados do time' in T(g,'#gl'));g.fill('#gb','');g.wait_for_timeout(200)
  como(g,'u1');ir(g,'guias');chk('líder vê os guias de líder','Para líderes' in T(g) and 'Como pedir cobertura' in T(g));g.click('[data-a=novo]');g.wait_for_timeout(300)
  g.fill('#gt','Preset do Lightroom');g.fill('#gr','Como aplicar');g.fill('#gx','# Passo a passo\n1. Abra a foto\n2. Aplique o preset\n+ Conferir a pele\n- Saturar demais\n> Abrir Lightroom | https://lightroom.adobe.com\n<img src=x onerror="window.X=1">');g.click('#cheia [data-salvar]');g.wait_for_timeout(500)
  chk('guia novo renderiza e não executa HTML',g.locator('.passos li').count()==2 and g.locator('article a.bt').count()==1 and g.evaluate('window.X')is None and '<img' in T(g),T(g))
  ir(g,'admin/guias');g.click('#tela .lin:has-text("Antes de publicar")');g.wait_for_timeout(300);g.click('#gx2');g.wait_for_timeout(300);g.click('#simconf');g.wait_for_timeout(500);ir(g,'guias');chk('esconder guia do app','Antes de publicar' not in T(g))
  ir(g,'admin/guias');g.click('#tela .lin:has-text("Antes de publicar")');g.wait_for_timeout(400);ir(g,'guias');chk('trazer guia de volta','Antes de publicar' in T(g))
  # ---------- 9. perfil e tema
  ir(g,'perfil');chk('perfil: identidade, histórico privado e ajustes',all(x in T(g) for x in('Caio Lima','Coordenação','culto servido','Seu histórico dos últimos 2 meses','Equipe','Área de admin','Aparência','Atualizar o app','Sair da conta','versão 12')),T(g))
  g.click('[data-a=tema]');g.wait_for_timeout(250);g.click('[data-tema=light]');g.wait_for_timeout(350);g.screenshot(path='/tmp/claro.png')
  chk('tema claro pinta a tela',Image.open('/tmp/claro.png').convert('RGB').getpixel((12,500))[0]>200 and 'Claro' in T(g))
  g.click('[data-a=tema]');g.wait_for_timeout(250);g.click('[data-tema=dark]');g.wait_for_timeout(350);g.screenshot(path='/tmp/escuro.png');chk('tema escuro pinta a tela',Image.open('/tmp/escuro.png').convert('RGB').getpixel((12,500))[0]<60)
  g.click('[data-a=editar]');g.wait_for_timeout(250);g.click('#mt [data-k=stories]');g.click('#mf button.p');g.wait_for_timeout(400);chk('edita o próprio cadastro','Stories' in T(g) and 'Cadastro salvo' in toast(g))
  # ---------- 10. XSS em nome e brief
  g.evaluate("(()=>{__t.B.pessoas.u2.nome='<img src=x onerror=\"window.Y=1\">';__t.B.eventos.e4.brief=['<script>window.Z=1</'+'script><b>oi</b>'];__t.sinc()})()");g.wait_for_timeout(300)
  for r in('inicio','ev/e7','ev/e4/brief','equipe','admin/pessoas','admin/numeros','recados/conversas'):ir(g,r)
  chk('nome e brief maliciosos não executam',g.evaluate('window.Y')is None and g.evaluate('window.Z')is None)
  # ---------- 11. felicitômetro (desligado por padrão)
  chk('felicitômetro não aparece sem ligar',g.is_hidden('#feliz'));g.evaluate("(()=>{__t.B.config.felicitometro=true;__t.sinc()})()");g.wait_for_timeout(300)
  chk('ligado: trava até responder',g.is_visible('#feliz') and g.is_hidden('#fz2'));g.click('#fzl [data-n="4"]');g.fill('#fzt','Tudo certo');g.click('#fzok');g.wait_for_timeout(400);chk('respondeu e entrou',g.is_hidden('#feliz'))
  ir(g,'admin');chk('coordenação vê o resultado','Felicitômetro da semana' in T(g) and '1 de' in T(g))
  # ---------- 12. portas
  g=abre('fora');chk('sem conta: só a porta',g.is_visible('#porta') and [x.strip() for x in g.locator('#portac .bt').all_inner_texts()]==['Entrar com Google','Entrar com e-mail e senha'] and g.is_hidden('#nav'),T(g,'#porta'))
  g.click('#pe');g.wait_for_timeout(250);g.fill('#em','a@b.co');g.fill('#es','errada');g.click('#ef button.p');g.wait_for_timeout(300);chk('senha errada explica',g.inner_text('#eerr')=='E-mail ou senha não conferem.',g.inner_text('#eerr'))
  g.click('#folha [data-fechar]');g.click('#pg');g.wait_for_timeout(400);chk('conta nova pede nome e time','Falta pouco' in T(g,'#porta') and g.locator('#pt .op').count()==4,T(g,'#porta'))
  g.fill('#pn','Marina');g.click('#pt [data-k=sent]');g.click('#pf button.p');g.wait_for_timeout(400);chk('cadastro enviado e esperando','Cadastro enviado' in T(g,'#porta') and 'Marina' in T(g,'#porta') and g.evaluate("__t.B.pessoas.novo.times[0]")=='sent')
  g.evaluate("(()=>{__t.B.pessoas.novo.status='ativo';__t.sinc()})()");g.wait_for_timeout(400);chk('aprovada: o app abre sozinho',g.is_hidden('#porta') and 'Marina' in T(g))
  g=abre('bloqueado');chk('acesso pausado fica na porta','Acesso pausado' in T(g,'#porta') and g.is_hidden('#nav'))
  g=abre('u2',rota='admin');chk('voluntário não entra na área de admin',g.evaluate('location.hash')=='#inicio')
  g=abre('u2',rota='conversa/u1');chk('voluntário não abre conversa de outro',g.evaluate('location.hash')=='#inicio')
  # ---------- 12b. correções da verificação independente
  g=abre('u2');av0=lambda u:len(avisos(g,u))
  # convite aberto recusado por quem não estava escalado: ninguém é avisado e não conta como ausência
  n1=av0('u1');ir(g,'ev/e5');g.click('[data-a=naovou]');g.wait_for_timeout(300);g.click('#rgo');g.wait_for_timeout(400)
  chk('recusar convite aberto não gera aviso de ausência',av0('u1')==n1,avisos(g,'u1'))
  como(g,'u1');ir(g,'admin');chk('painel: convite recusado não conta como "não vai"','não vai' not in g.locator('.lin,.cartao',has_text='Culto da Virada').first.inner_text().lower(),T(g)[:400])
  # troca: substituto recusa, quem pediu fica sabendo; depois "Agora eu vou" avisa liderança
  como(g,'u2');ir(g,'ev/e7');g.click('[data-a=naovou]');g.wait_for_timeout(300);g.click('#rsl [data-s=u3]');g.check('#rokc');g.click('#rgo');g.wait_for_timeout(400)
  como(g,'u3');ir(g,'ev/e7');chk('substituto vê o pedido e ainda não está confirmado','Você entrou no lugar de Daniel' in T(g) and g.is_visible('[data-a=vou]'))
  g.click('[data-a=naovou]');g.wait_for_timeout(300);g.click('#rgo');g.wait_for_timeout(400)
  chk('substituto recusou: quem pediu recebe aviso',any('Raphael não pode cobrir você' in a for a in avisos(g,'u2')),avisos(g,'u2'))
  como(g,'u2');ir(g,'ev/e7');chk('e vê que ficou sem cobertura','não pode mais cobrir' in T(g),T(g)[:300])
  n1=av0('u1');g.click('[data-a=vou]');g.wait_for_timeout(400);chk('"Agora eu vou" avisa a liderança',any('Daniel agora vai' in a for a in avisos(g,'u1')) and av0('u1')==n1+1,avisos(g,'u1'))
  # conversa de líder com a coordenação: outro líder não vê; coordenação vê
  como(g,'u3');ir(g,'conversa/u3');chk('líder fala só com a coordenação','Só a coordenação lê' in T(g),T(g)[:200]);g.fill('#msgtx','Assunto reservado');g.click('#escreve button');g.wait_for_timeout(400)
  como(g,'u5');ir(g,'recados/conversas');chk('outro líder não vê a conversa reservada','Assunto reservado' not in T(g) and 'Raphael' not in g.inner_text('#tela .lista') if g.locator('#tela .lista').count() else True,T(g))
  ir(g,'conversa/u3');chk('nem abre pelo link',g.evaluate('location.hash')=='#inicio')
  como(g,'u1');ir(g,'recados/conversas');chk('coordenação vê e responde','Assunto reservado' in T(g),T(g));ir(g,'conversa/u4');chk('coordenação não abre conversa com outra pessoa da coordenação',g.evaluate('location.hash')=='#inicio')
  # função renomeada continua marcada em quem tinha
  tinha=g.evaluate("__t.B.pessoas.u2.funcoes.slice()");ir(g,'admin/ajustes');g.click('[data-a=efun]');g.wait_for_timeout(300);v=g.input_value('#ax').replace('Stories','Storymaker');g.fill('#ax',v);g.click('#cheia [data-salvar]');g.wait_for_timeout(400)
  fs=g.evaluate("__t.B.config.funcoes");chk('renomear função mantém o mesmo id',any(f['nome']=='Storymaker' and f['id'] in tinha for f in fs),(tinha,fs))
  # time com culto marcado não pode ser arquivado
  ir(g,'admin/times');g.click('[data-a=time][data-k=inc]');g.wait_for_timeout(300);g.click('#ta');g.wait_for_timeout(300);chk('arquivar time com cultos marcados é barrado','ainda tem' in g.inner_text('#cheiaerr') and not g.evaluate("!!(__t.B.config.times&&__t.B.config.times.inc&&__t.B.config.times.inc.arquivado)"),g.inner_text('#cheiaerr'))
  g.click('#cheia [data-fechar]') if g.locator('#cheia [data-fechar]').count() else g.evaluate("document.getElementById('cheia').close()")
  # escala passada fica congelada
  chk('culto que passou guarda quem servia',g.evaluate("Array.isArray(__t.B.eventos.e2.quem)&&__t.B.eventos.e2.quem.length>0"),g.evaluate("__t.B.eventos.e2"))
  # dados estragados não derrubam a tela
  g.evaluate("(()=>{const B=__t.B;B.eventos.e7.r.u6=null;B.eventos.e7.r.u7='x';B.eventos.zz={nome:'X',data:'2027-01-05\"><img src=x onerror=window.__xss=1>',chegada:'17:00',culto:'18:00',times:['inc'],r:{}};B.avisos.zz={para:'u1',de:'u6',deNome:'Caio',tipo:'constructor',titulo:'Teste',texto:'',rota:'',criado:Date.now(),lido:false};__t.sinc()})()");g.wait_for_timeout(300)
  ok2=True
  for r in('inicio','escala','ev/e7','recados','admin','admin/numeros'):
    ir(g,r);ok2=ok2 and len(T(g))>20
  chk('resposta nula, data com HTML e tipo de aviso estranho não quebram nada',ok2 and not g.evaluate('window.__xss') and not er,er[:3])
  g.evaluate("(()=>{const B=__t.B;B.conversas.u2={uid:'u2',nome:'Daniel',atualizado:Date.now(),ultimo:'oi',deUltimo:'u2',nlVol:0,nlLid:'<img src=x onerror=\"window.__xss2=1\">'};__t.sinc()})()");g.wait_for_timeout(300)
  for r in('inicio','recados','recados/conversas','escala'):ir(g,r)
  chk('contador de não lidos com HTML não executa nada',not g.evaluate('window.__xss2') and '<img' not in g.inner_html('#nav'),g.inner_html('#nav')[:300])
  ir(g,'recados');chk('aviso mostra o nome de quem enviou de verdade','Sandy' in g.locator('.lin',has_text='Teste').inner_text(),T(g)[:300])
  # cadastro mostra os times do banco
  g.evaluate("(()=>{const B=__t.B;B.config.times=B.config.times||JSON.parse(JSON.stringify({manha:{nome:'Faíscas',cor:'#d98a00'},sent:{nome:'Guardiões',cor:'#2f7f8a'}}));__t.sinc()})()")
  como(g,'novo');chk('cadastro usa os times do banco','Guardiões' in T(g,'#porta') and g.locator('#pt .op').count()==2,T(g,'#porta'))
  # ---------- 13. layout em telas estreitas, nos dois temas
  for w,tema in((320,'light'),(360,'dark'),(430,'light')):
    g=abre('u1',w,tema);ruim=[]
    for r in('inicio','escala','ev/e4','ev/e5/material','ev/e4/checklist','recados','recados/conversas','recados/mural','guias','guia/combinados','perfil','equipe','admin','admin/pessoas','admin/times','admin/numeros','admin/guias','admin/ajustes'):
      ir(g,r);sw=g.evaluate("(()=>{const t=document.getElementById('tela');return Math.max(t.scrollWidth-t.clientWidth,document.documentElement.scrollWidth-innerWidth)})()")
      if sw>0:ruim.append((r,sw))
    chk(f'sem rolagem lateral em {w}px ({tema})',not ruim,ruim)
  chk('sem erros de script',not er,er[:5])
finally:srv.terminate()
print(f'{n[0]} verificações.','TUDO OK' if ok else 'HÁ ERROS');sys.exit(0 if ok else 1)
