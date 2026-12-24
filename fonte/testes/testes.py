# Testes de ponta a ponta com o banco de mentira (fonte/app/nuvem.falsa.js).
# Uso: node fonte/build.mjs --teste && python3 fonte/testes/testes.py
import subprocess,time,sys,json
from playwright.sync_api import sync_playwright
from PIL import Image
srv=subprocess.Popen(['python3','-m','http.server','8131','-d','/tmp/midia-teste'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
UA='Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 Version/26.0 Mobile Safari/604.1'
ok=True;er=[];n=[0]
import os;VER=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','versao.txt')).read().strip()
pastasPed=[];pedidos=[];modo={}   # pedidos ao servidor de notificações (de mentira) e como ele deve responder: modo['/enviar']=500, ou 0 para simular rede caída
CHAVE='BNcRdreALRFXTkOOUHK1EtK2wtaz5Ry4YfYCA_0QTpQtUbVlUls0VJXg7A8u-Ts1XbjhazAkj7I99e8QcYP7DkM'
def chk(nome,cond,extra=''):
    global ok;n[0]+=1
    if not cond:ok=False
    print(('OK  ' if cond else 'ERRO'),nome,('' if cond else str(extra)[:600]))
try:
 with sync_playwright() as p:
  b=p.chromium.launch()
  def abre(quem='u1',w=390,tema='dark',rota='inicio',push='denied',resp='granted'):
    c=b.new_context(viewport={'width':w,'height':844},timezone_id='America/Sao_Paulo',locale='pt-BR',user_agent=UA,color_scheme=tema,device_scale_factor=2,service_workers='block')
    # servidor de notificações de mentira: guarda cada pedido em "pedidos" e responde como o de verdade
    def servidor(r):
      q=r.request;cam='/'+q.url.split('/',3)[3].split('?')[0];corpo=None
      try:corpo=json.loads(q.post_data) if q.post_data else None
      except Exception:pass
      pedidos.append({'m':q.method,'c':cam,'auth':q.headers.get('authorization',''),'b':corpo})
      st=modo.get(cam,200)
      if st==0:return r.abort()
      cors={'access-control-allow-origin':'*','access-control-allow-headers':'authorization, content-type'}
      if q.method=='OPTIONS':return r.fulfill(status=204,headers=cors)
      if st!=200:return r.fulfill(status=st,headers=cors,content_type='application/json',body='{"erro":"x"}')
      resp={'chave':CHAVE} if cam=='/chave' else {'ok':True,'agendado':corpo['espera'],'enviados':0,'semAparelho':0} if cam=='/enviar' and (corpo or {}).get('espera') else {'ok':True,'enviados':len((corpo or {}).get('para',[])),'semAparelho':0} if cam=='/enviar' else {'ok':True}
      r.fulfill(status=200,headers=cors,content_type='application/json',body=json.dumps(resp))
    c.route('https://avisos.midia-saogoncalo.workers.dev/**',servidor)
    # script das pastas do Drive, de mentira: cria um link por evento pedido, a não ser que modo['pastas'] mande falhar
    def drive(r):
      corpo=json.loads(r.request.post_data or '{}');pastasPed.append(corpo);m=modo.get('pastas')
      if m==0:return r.abort()
      r.fulfill(status=200,headers={'access-control-allow-origin':'*'},content_type='application/json',body=json.dumps({'erro':m} if m else {'ok':True,'pastas':{e['id']:'https://drive.google.com/drive/folders/p_'+e['id'] for e in corpo.get('eventos',[])}}))
    c.route('https://pastas.teste/**',drive)
    # celular de mentira: push é como o aparelho está ('denied' = bloqueado, 'default' = ainda não perguntou) e resp é o que a pessoa responde ao pedido
    c.add_init_script("(()=>{let perm=%s;const resp=%s;const N=function(){};N.requestPermission=async()=>{window.__pediu=(window.__pediu||0)+1;perm=resp;return perm};Object.defineProperty(N,'permission',{get:()=>perm});window.Notification=N;"
      "const sub={endpoint:'https://fcm.googleapis.com/fcm/send/aparelho1',options:{},toJSON(){return{endpoint:this.endpoint,keys:{p256dh:'BPchave',auth:'segredo'}}},unsubscribe:async()=>{window.__sub=null;return true}};window.__sub=null;"
      "const pm={getSubscription:async()=>window.__sub,subscribe:async o=>{window.__opc=o;window.__sub=sub;return sub}};"
      "try{Object.defineProperty(ServiceWorkerContainer.prototype,'ready',{get:()=>Promise.resolve({pushManager:pm})})}catch(e){}})()"%(json.dumps(push),json.dumps(resp)))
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
  chk('abre o culto na aba Envio, com o nome do álbum e o botão do Lightroom',g.evaluate('location.hash')=='#ev/e2/material' and 'Abrir o Lightroom' in T(g) and g.inner_text('#albnome')=='2026-12-20 Noite' and g.get_attribute('a:has-text("Abrir o Lightroom")','href')=='https://lightroom.adobe.com/launchlr' and 'Abrir pelo navegador' in T(g),T(g))
  g.check('[data-k=fotos]');g.wait_for_timeout(300);ir(g,'inicio');chk('marcou enviado: pendência some','Enviar fotos e vídeos' not in T(g) and 'Tudo em dia' in T(g),T(g))
  # ---------- 2. não vou conseguir, com substituto e recado para o líder
  ir(g,'ev/e7');chk('tela do culto com abas (Envio existe em todo culto novo, pelo álbum do Lightroom)',[x.strip() for x in g.locator('.seg button').all_inner_texts()]==['Equipe','Briefing','Envio','Guia do dia'],g.locator('.seg button').all_inner_texts())
  ir(g,'ev/e7/material');chk('culto sem link nenhum: fotos pelo nome do álbum, sem botão de vídeo para voluntário',g.inner_text('#albnome')=='2027-01-03 Noite' and 'Abrir pelo navegador' not in T(g) and 'Vídeos' not in T(g) and 'cole o nome' in T(g),T(g));ir(g,'ev/e7/equipe')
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
  g.click('[data-a=editar]');g.wait_for_timeout(300);g.fill('#fb','Levar toalha extra\nFotos da família de cada batizando');g.click('#cheia summary:has-text("Link do álbum")');g.fill('#fl','lightroom.com/x');g.click('#cheia [data-salvar]');g.wait_for_timeout(300)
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
  ir(g,'perfil');chk('perfil: identidade, histórico privado e ajustes',all(x in T(g) for x in('Caio Lima','Coordenação','culto servido','Seu histórico dos últimos 2 meses','Equipe','Área de admin','Aparência','Atualizar o app','Sair da conta','versão '+VER)),T(g))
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
  # ---------- 13. notificações no celular
  er0=len(er)   # as falhas de rede simuladas nesta parte aparecem no console do navegador: são esperadas e saem da conta no fim
  env=lambda:[p for p in pedidos if p['c']=='/enviar' and p['m']=='POST']
  def limpa():pedidos.clear();modo.clear()
  limpa();g=abre('u7',push='default');t=T(g)
  chk('convite de notificação não aparece antes da primeira confirmação','Quer ser avisado no celular?' not in t,t)
  g.click('.heroi [data-a=vou]');g.wait_for_timeout(300);chk('convite aparece depois de confirmar','Quer ser avisado no celular?' in T(g),T(g))
  chk('confirmar não pede permissão sozinho e não dispara aviso',g.evaluate('window.__pediu||0')==0 and len(env())==0,env())
  limpa();g=abre('u2',push='default');chk('quem já serviu antes vê o convite ao abrir','Quer ser avisado no celular?' in T(g),T(g))
  g.click('[data-a=depois]');g.wait_for_timeout(300);chk('"Agora não" some com o convite','Quer ser avisado no celular?' not in T(g))
  g.reload();g.wait_for_timeout(500);chk('convite dispensado não volta ao reabrir','Quer ser avisado no celular?' not in T(g))
  ir(g,'perfil');chk('perfil mostra a linha de notificações desligadas','Notificações' in T(g) and 'Receba os avisos da mídia no celular' in T(g),T(g))
  g.click('[data-a=notif]');g.wait_for_timeout(300);chk('folha explica antes de pedir','Ligar notificações' in T(g,'#folha') and g.evaluate('window.__pediu||0')==0,T(g,'#folha'))
  g.click('#nl');g.wait_for_timeout(600)
  ch=[p for p in pedidos if p['c']=='/chave'];ass=[p for p in pedidos if p['c']=='/assinar' and p['m']=='POST']
  chk('ligar: pede permissão, busca a chave e registra o aparelho com o login da pessoa',g.evaluate('window.__pediu')==1 and len(ch)==1 and len(ass)==1 and ass[0]['auth']=='Bearer teste.u2' and ass[0]['b']['sub']['endpoint'].endswith('aparelho1') and ass[0]['b']['sub']['keys']['auth']=='segredo',pedidos)
  chk('assinatura usa a chave do servidor',g.evaluate("(()=>{const k=window.__opc.applicationServerKey;return window.__opc.userVisibleOnly===true&&k.length==65&&k[0]==4})()"))
  chk('ligado: aviso na tela e linha do perfil','Notificações ligadas' in toast(g) and 'Ligadas neste celular' in T(g),T(g))
  g.click('[data-a=notif]');g.wait_for_timeout(300);g.click('#nt');g.wait_for_timeout(500)
  chk('teste vai só para mim, com espera, e manda fechar o app',len(env())==1 and env()[0]['b']['para']==['u2'] and env()[0]['b']['titulo']=='Funcionou!' and env()[0]['b']['espera']==10 and 'Feche o app agora' in T(g,'#folha') and '10 segundos' in T(g,'#folha'),(env(),T(g,'#folha')))
  g.click('#folha [data-fechar]');g.wait_for_timeout(200)
  ir(g,'inicio');chk('com notificação ligada o convite não aparece','Quer ser avisado no celular?' not in T(g))
  # avisos que saem para o celular dos outros
  limpa();ir(g,'ev/e7');g.click('[data-a=naovou]');g.wait_for_timeout(300);g.click('#rgo');g.wait_for_timeout(500)
  e=env();chk('"não vou" avisa a liderança no celular',len(e)>=1 and all('u2' not in x['b']['para'] for x in e) and any('Daniel não vai' in x['b']['titulo'] for x in e) and e[0]['b']['rota']=='ev/e7' and e[0]['auth']=='Bearer teste.u2',e)
  chk('destinatários do celular = destinatários do aviso no app',sorted(u for x in e for u in x['b']['para'])==sorted(g.evaluate("Object.values(__t.B.avisos).filter(a=>a.titulo.includes('Daniel não vai')).map(a=>a.para)")),e)
  limpa();ir(g,'conversa/u2');g.fill('#msgtx','Oi, posso levar minha câmera?');g.click('#escreve button');g.wait_for_timeout(500)
  e=env();dest=sorted(u for x in e for u in x['b']['para'])
  chk('mensagem do voluntário avisa coordenação e líder do time dele',dest==['u1','u4'] and e[0]['b']['titulo']=='Mensagem de Daniel' and e[0]['b']['rota']=='conversa/u2' and 'minha câmera' in e[0]['b']['texto'],e)
  limpa();como(g,'u1');ir(g,'conversa/u2');g.fill('#msgtx','Pode sim');g.click('#escreve button');g.wait_for_timeout(500)
  e=env();chk('resposta da liderança avisa só a pessoa',len(e)==1 and e[0]['b']['para']==['u2'] and e[0]['b']['titulo']=='Mensagem de Caio Lima' and e[0]['auth']=='Bearer teste.u1',e)
  limpa();como(g,'u3');ir(g,'conversa/u3');g.fill('#msgtx','Assunto reservado');g.click('#escreve button');g.wait_for_timeout(500)
  e=env();chk('líder falando com a coordenação não avisa outro líder',sorted(u for x in e for u in x['b']['para'])==['u1','u4'],e)
  limpa();como(g,'u1');ir(g,'recados/mural');g.click('[data-a=novorecado]');g.wait_for_timeout(300);g.fill('#rt','Ensaio geral');g.fill('#rx','Sábado, 16h.');g.click('#cheia [data-salvar]');g.wait_for_timeout(700)
  e=env();dest=sorted(u for x in e for u in x['b']['para'])
  chk('recado avisa o time todo, em grupos pequenos, sem repetir e sem quem publicou',dest==sorted(set(dest)) and 'u1' not in dest and len(dest)>=5 and all(len(x['b']['para'])<=4 for x in e) and all(x['b']['titulo']=='Ensaio geral' and x['b']['rota']=='recados/mural' for x in e),e)
  chk('recado: celular e app avisam as mesmas pessoas',dest==sorted(g.evaluate("Object.values(__t.B.avisos).filter(a=>a.titulo=='Ensaio geral').map(a=>a.para)")),dest)
  limpa();ir(g,'ev/e4/equipe');g.click('[data-a=lembrar]');g.wait_for_timeout(500)
  e=env();chk('lembrete de confirmação chega no celular',len(e)>=1 and all('Falta confirmar' in x['b']['titulo'] for x in e) and 'u1' not in [u for x in e for u in x['b']['para']],e)
  # rede ruim: guarda e manda depois; erro do servidor que não adianta repetir: descarta
  limpa();modo['/enviar']=0;ir(g,'recados/mural');g.click('[data-a=novorecado]');g.wait_for_timeout(300);g.fill('#rt','Fila um');g.fill('#rx','Texto.');g.click('#cheia [data-salvar]');g.wait_for_timeout(700)
  fila=lambda:g.evaluate("JSON.parse(localStorage.getItem('midia.push.fila')||'[]').length")
  chk('sem rede o aviso fica guardado no aparelho',fila()>=1 and 'Fila um' in T(g),fila())
  n0=len(env());ir(g,'inicio');ir(g,'escala');g.wait_for_timeout(300);chk('não fica martelando o servidor enquanto a rede não volta',len(env())==n0,(n0,len(env())))
  modo.clear();g.clock.fast_forward(61000);ir(g,'inicio');g.wait_for_timeout(700)
  chk('quando a rede volta a fila é enviada e esvazia',fila()==0 and any(x['b']['titulo']=='Fila um' for x in env()[n0:]),(fila(),env()[n0:]))
  limpa();modo['/enviar']=400;ir(g,'recados/mural');g.click('[data-a=novorecado]');g.wait_for_timeout(300);g.fill('#rt','Fila dois');g.fill('#rx','Texto.');g.click('#cheia [data-salvar]');g.wait_for_timeout(700)
  chk('pedido recusado pelo servidor não fica preso na fila',fila()==0 and len(env())>=1,(fila(),len(env())))
  limpa();modo['/enviar']=500;g.evaluate("localStorage.setItem('midia.push.fila',JSON.stringify([{para:['u2'],titulo:'Velho',texto:'',rota:'',em:Date.now()-7*36e5,id:'v1'}]))");g.clock.fast_forward(61000);ir(g,'perfil');g.wait_for_timeout(400)
  chk('aviso com mais de 6 horas na fila é descartado sem enviar',fila()==0 and len(env())==0,(fila(),env()))
  # desligar e sair
  limpa();como(g,'u2');ir(g,'perfil');g.click('[data-a=notif]');g.wait_for_timeout(300);g.click('#nd');g.wait_for_timeout(500)
  sa=[p for p in pedidos if p['c']=='/sair'];chk('desligar tira este aparelho do servidor',len(sa)==1 and sa[0]['b']['endpoint'].endswith('aparelho1') and 'Receba os avisos' in T(g) and g.evaluate('window.__sub')==None,pedidos)
  # celular que bloqueia, e navegador sem suporte
  limpa();g=abre('u2',push='default',resp='denied');g.click('.heroi [data-a=vou]');g.wait_for_timeout(300);g.click('[data-a=avisos]');g.wait_for_timeout(500)
  chk('permissão negada: explica e não registra nada','bloqueou as notificações' in toast(g) and not [p for p in pedidos if p['c']=='/assinar'] and 'Quer ser avisado' not in T(g),(toast(g),pedidos))
  ir(g,'perfil');chk('perfil mostra bloqueado','Bloqueadas neste celular' in T(g));g.click('[data-a=notif]');g.wait_for_timeout(300)
  chk('bloqueado: ensina a liberar nos Ajustes do iPhone','Ajustes do iPhone' in T(g,'#folha') and 'Mídia SG' in T(g,'#folha') and g.locator('#folha #nl').count()==0,T(g,'#folha'))
  limpa();g=abre('u2',push='default');g.click('.heroi [data-a=vou]');g.wait_for_timeout(300);g.click('[data-a=avisos]');g.wait_for_timeout(600)
  chk('ligar pelo convite do Início funciona','Notificações ligadas' in toast(g) and len([p for p in pedidos if p['c']=='/assinar'])==1 and 'Quer ser avisado' not in T(g),(toast(g),pedidos))
  limpa();ir(g,'perfil');g.click('[data-a=sair]');g.wait_for_timeout(900)
  chk('sair da conta desliga os avisos deste aparelho antes',len([p for p in pedidos if p['c']=='/sair'])==1 and g.is_visible('#porta'),pedidos)
  limpa();modo['/chave']=500;g=abre('u2',push='default');g.click('.heroi [data-a=vou]');g.wait_for_timeout(300);g.click('[data-a=avisos]');g.wait_for_timeout(600)
  chk('servidor fora do ar ao ligar: avisa e não finge que ligou','Não deu para ligar agora' in toast(g) and g.evaluate("localStorage.getItem('midia.push.on')")!='1',toast(g))
  ir(g,'perfil');chk('e o perfil continua mostrando desligado','Receba os avisos' in T(g),T(g))
  limpa();g=abre('u3',push='default');chk('líder vê o convite mesmo sem ter confirmado nada','Quer ser avisado no celular?' in T(g),T(g))
  er[er0:]=[x for x in er[er0:] if not x.startswith('Failed to load resource')]
  # ---------- 14. conversa do evento e "cheguei"
  er0=len(er);limpa();g=abre('u2',rota='ev/e7');t=T(g)
  chk('tela do culto tem a entrada da conversa','Conversa deste culto' in t and 'Combine com quem serve com você' in t,t)
  g.click('a[href="#chat/e7"]');g.wait_for_timeout(400)
  chk('conversa abre em tela cheia, com campo e aviso de quem lê',g.evaluate('location.hash')=='#chat/e7' and g.is_hidden('#nav') and g.is_visible('#msgtx') and 'a liderança leem esta conversa' in T(g) and 'Noite, 03/01' in T(g),T(g))
  chk('fora do dia do culto não tem resposta pronta',g.locator('#prontas').count()==0)
  g.fill('#msgtx','Alguém leva o tripé?');g.click('#escreve button');g.wait_for_timeout(500)
  e=env();dest=sorted(u for x in e for u in x['b']['para'])
  chk('mensagem aparece e o evento guarda o contador e o resumo',g.locator('.bolha.eu').count()==1 and g.evaluate("__t.B.eventos.e7.chat.n")==1 and g.evaluate("__t.B.eventos.e7.chat.ult")=='Alguém leva o tripé?',T(g))
  chk('quem serve e a liderança do culto são avisados no celular, menos quem escreveu','u1' in dest and 'u2' not in dest and 'u6' not in dest and e[0]['b']['titulo']=='Daniel em Noite, 03/01' and e[0]['b']['rota']=='chat/e7',e)
  chk('conversa não vira aviso na lista de Avisos',not g.evaluate("Object.values(__t.B.avisos).some(a=>(a.rota||'').startsWith('chat/'))"))
  n0=len(env());g.fill('#msgtx','Eu levo o meu');g.click('#escreve button');g.wait_for_timeout(400)
  chk('duas mensagens seguidas tocam o celular dos outros uma vez só',len(env())==n0 and g.locator('.bolha.eu').count()==2,len(env()))
  ir(g,'inicio');g.evaluate("__t.chatDe('e7','u1','Levo o tripé e a <b>luz</b>')");g.wait_for_timeout(400);t=T(g)
  chk('mensagem nova aparece no cartão do Início e no selo','1 mensagem nova' in T(g,'.heroi') and g.locator('#nav .selo').count()==1,T(g,'.heroi'))
  ir(g,'recados/conversas');t=T(g);chk('conversa do evento aparece em Recados, com o resumo','Noite, 03/01' in t and 'Caio: Levo o tripé e a <b>luz</b>' in t and 'Falar com a liderança' in t,t)
  ir(g,'ev/e7');chk('entrada da conversa mostra a última mensagem e o selo','Caio: Levo o tripé' in T(g) and g.locator('a[href="#chat/e7"] .selo').count()==1,T(g))
  chk('texto de mensagem nunca vira HTML',g.locator('#tela b:has-text("luz")').count()==0)
  g.click('a[href="#chat/e7"]');g.wait_for_timeout(400);ir(g,'inicio')
  chk('abrir a conversa zera as novas','mensagem nova' not in T(g,'.heroi') and g.locator('#nav .selo').count()==0,T(g,'.heroi'))
  # apagar a própria; pedir para a coordenação olhar a de outro
  ir(g,'chat/e7');g.click('.bolha.eu >> nth=0');g.wait_for_timeout(300)
  chk('minha mensagem: posso apagar, não tem "pedir para olhar"',g.locator('#capaga').count()==1 and g.locator('#colha').count()==0,T(g,'#folha'))
  g.click('#capaga');g.wait_for_timeout(300);g.click('#simconf');g.wait_for_timeout(400)
  chk('mensagem apagada some para todos',g.locator('.bolha.eu').count()==1 and len(g.evaluate("__t.B.chat.e7"))==2,T(g))
  limpa();g.click('.bolha:not(.eu)');g.wait_for_timeout(300)
  chk('mensagem de outro: voluntário não apaga, mas pode chamar a coordenação',g.locator('#capaga').count()==0 and g.locator('#colha').count()==1 and 'Só a coordenação fica sabendo' in T(g,'#folha'),T(g,'#folha'))
  g.click('#colha');g.wait_for_timeout(400);mod=g.evaluate("Object.values(__t.B.avisos).filter(a=>a.tipo=='moderacao').map(a=>a.para).sort()")
  chk('pedido de olhar vai só para a coordenação (líder de time não recebe)',mod==['u1','u4'] and 'A coordenação foi avisada' in toast(g),mod)
  # liderança: apaga qualquer uma, silencia
  como(g,'u1');ir(g,'chat/e7');g.click('.bolha:not(.eu) >> nth=0');g.wait_for_timeout(300)
  chk('liderança pode apagar mensagem de outra pessoa',g.locator('#capaga').count()==1 and g.locator('#colha').count()==0)
  g.click('#folha [data-fechar]');g.wait_for_timeout(200);g.click('[data-a=silencio]');g.wait_for_timeout(400)
  chk('silenciar fica guardado na resposta da pessoa',g.evaluate("__t.B.eventos.e7.r.u1.silencio")==True and 'silenciada' in toast(g),toast(g))
  limpa();como(g,'u2');ir(g,'chat/e7');g.clock.fast_forward(31000);g.fill('#msgtx','Combinado');g.click('#escreve button');g.wait_for_timeout(500)
  dest=sorted(u for x in env() for u in x['b']['para']);chk('quem silenciou não recebe no celular','u1' not in dest and len(dest)>=1,dest)
  # horário de silêncio: mensagem de noite, em culto que não é hoje, não toca o celular de ninguém
  limpa();g.clock.fast_forward(7*3600*1000+60000);g.fill('#msgtx','Boa noite, pessoal');g.click('#escreve button');g.wait_for_timeout(500)
  chk('das 21h às 8h a mensagem fica só no app',len(env())==0 and 'Boa noite, pessoal' in T(g),env())
  # quem não serve naquele culto não entra; conversa de culto antigo fica só para leitura
  g=abre('u6',rota='chat/e7');chk('quem não serve naquele culto não abre a conversa',g.evaluate('location.hash')=='#inicio')
  ir(g,'ev/e7');chk('nem vê a entrada na tela do culto','Conversa deste culto' not in T(g),T(g))
  g=abre('u2');g.evaluate("(()=>{const B=__t.B;B.eventos.v1={nome:'Culto antigo',data:'2026-12-13',chegada:'17:00',culto:'18:00',times:['inc'],pessoas:[],todos:false,brief:[],lightroom:'',drive:'',r:{u2:{vai:true}},chat:{n:1,em:1,de:'u1',nome:'Caio Lima',ult:'<img src=x onerror=\"window.__xss3=1\">'}};B.chat.v1=[{id:'c0',de:'u1',nome:'Caio Lima',texto:'<img src=x onerror=\"window.__xss3=1\">',criado:Date.parse('2026-12-13T20:00:00Z')}];__t.sinc()})()")
  ir(g,'ev/v1');ir(g,'chat/v1');g.wait_for_timeout(300)
  chk('conversa de culto que passou há mais de 3 dias fica só para leitura','Conversa encerrada' in T(g) and g.locator('#msgtx').count()==0 and g.locator('.bolha').count()==1,T(g))
  chk('resumo e mensagem com código não executam nada',g.evaluate('window.__xss3')==None)
  # ---- cheguei
  g=abre('u2');g.evaluate("(()=>{const B=__t.B,m=(h,c)=>({nome:'Culto de quarta',data:'2026-12-23',chegada:h,culto:c,times:['inc'],pessoas:[],todos:false,brief:[],lightroom:'',drive:'',r:{u2:{vai:true},u1:{vai:true}}});B.eventos.h1=m('16:00','17:00');__t.sinc()})()");g.wait_for_timeout(400)
  chk('no dia, perto do horário, o Início oferece "Cheguei"','Você serve hoje' in T(g,'.heroi') and g.locator('.heroi [data-a=cheguei]').count()==1,T(g,'.heroi'))
  g.click('.heroi [data-a=cheguei]');g.wait_for_timeout(400)
  chk('marcar chegada: aviso, cartão muda e fica gravado','Chegada marcada. Bom culto!' in toast(g) and 'Você chegou' in T(g,'.heroi') and g.locator('.heroi [data-a=cheguei]').count()==0 and g.evaluate("__t.B.eventos.h1.r.u2.chegou")>0 and g.evaluate("__t.B.eventos.h1.r.u2.vai")==True,T(g,'.heroi'))
  ir(g,'ev/h1/equipe');t=T(g)
  chk('tela do culto: você chegou, contador, e colega vê "Chegou" sem a hora','Você chegou' in t and 'Marcado às 15:00' in t and '1 já chegou' in t and g.locator('.lin:has-text("Daniel") .chip:text-is("Chegou")').count()==1,t)
  como(g,'u1');ir(g,'ev/h1/equipe');t=T(g)
  chk('liderança vê a hora da chegada; quem não marcou segue como Confirmado, sem alerta','Chegou 15:00' in g.locator('.lin',has_text='Daniel').inner_text() and g.locator('#tela [data-a=cheguei]').count()==1 and 'atras' not in t.lower(),t)
  como(g,'u2');ir(g,'ev/h1');g.click('[data-a=naocheguei]');g.wait_for_timeout(400)
  chk('desfazer a chegada volta o botão',g.evaluate("__t.B.eventos.h1.r.u2.chegou")==0 and g.locator('#tela [data-a=cheguei]').count()==1 and 'Chegada desmarcada' in toast(g),T(g))
  ir(g,'chat/h1');chk('no dia do culto a conversa tem respostas prontas',g.locator('#prontas [data-t]').count()==3 and 'Estou a caminho' in g.inner_text('#prontas'))
  limpa();g.click('#prontas [data-t] >> nth=0');g.wait_for_timeout(500)
  chk('resposta pronta vira mensagem com um toque','Estou a caminho' in g.inner_text('.bolha.eu') and g.evaluate("__t.B.eventos.h1.chat.n")==1 and len(env())>=1,T(g))
  g.evaluate("(()=>{const e=__t.B.eventos.h1;e.chegada='20:00';e.culto='21:00';__t.sinc()})()");ir(g,'inicio');g.wait_for_timeout(300)
  chk('cedo demais (mais de 1h30 antes) o botão não aparece','Você serve hoje' in T(g,'.heroi') and g.locator('.heroi [data-a=cheguei]').count()==0,T(g,'.heroi'))
  g=abre('u1',rota='ev/e1');chk('culto antigo (antes de 25/12) com link continua com Envio','Envio' in g.inner_text('.seg'))
  g.evaluate("(()=>{const B=__t.B;B.eventos.e1.lightroom='';B.eventos.e1.drive='';__t.sinc()})()");g.wait_for_timeout(300);chk('culto antigo sem link nenhum não ganha Envio nem pendência','Envio' not in g.inner_text('.seg'),g.inner_text('.seg'))
  ir(g,'ev/e7');g.click('[data-a=editar]');g.wait_for_timeout(300);g.fill('#fa','  Batismo   janeiro ');g.click('#cheia [data-salvar]');g.wait_for_timeout(500);ir(g,'ev/e7/material')
  chk('liderança pode dar outro nome ao álbum',g.inner_text('#albnome')=='Batismo janeiro' and g.evaluate("__t.B.eventos.e7.album")=='Batismo janeiro' and 'crie no Lightroom um álbum com este nome' in T(g),T(g))
  g.evaluate("navigator.clipboard.writeText=async t=>{window.__copiado=t}");g.click('[data-a=copiar]');g.wait_for_timeout(300)
  chk('copiar o nome do álbum',g.evaluate('window.__copiado')=='Batismo janeiro' and 'Nome do álbum copiado' in toast(g),toast(g))
  # pastas do Drive
  chk('salvar um evento que estava sem pasta já cria a pasta',g.evaluate("__t.B.eventos.e7.drive")=='https://drive.google.com/drive/folders/p_e7' and 'Vídeos: abrir a pasta' in T(g),T(g))
  g.evaluate("(()=>{__t.B.eventos.e7.drive='';__t.sinc()})()");g.wait_for_timeout(300)
  pastasPed.clear();modo.clear();g.click('[data-a=pasta]');g.wait_for_timeout(600)
  chk('liderança cria a pasta de vídeos pelo app: pede com o login, guarda o link e mostra o botão',len(pastasPed)==1 and pastasPed[0]['token']=='teste.u1' and pastasPed[0]['eventos']==[{'id':'e7','data':'2027-01-03','nome':'Noite'}] and g.evaluate("__t.B.eventos.e7.drive")=='https://drive.google.com/drive/folders/p_e7' and 'Vídeos: abrir a pasta' in T(g) and 'Pasta criada no Drive' in toast(g),(pastasPed,toast(g)))
  pastasPed.clear();ir(g,'admin');g.wait_for_timeout(300);chk('admin mostra quantos eventos estão sem pasta','Pastas do Drive' in T(g) and 'Criar a pasta de vídeos de' in T(g),T(g))
  falta=g.evaluate("Object.entries(__t.B.eventos).filter(([k,e])=>e.data>='2026-12-23'&&!e.drive).length")
  g.click('[data-a=pastas]');g.wait_for_timeout(300);g.click('#simconf');g.wait_for_timeout(900)
  chk('criar todas de uma vez: um pedido, link em cada evento, e o atalho some',len(pastasPed)==1 and len(pastasPed[0]['eventos'])==falta and g.evaluate("Object.values(__t.B.eventos).filter(e=>e.data>='2026-12-23'&&!e.drive).length")==0 and 'pastas criadas no Drive' in toast(g) and 'Pastas do Drive' not in T(g),(falta,len(pastasPed),toast(g)))
  pastasPed.clear();ir(g,'escala');g.evaluate("location.hash='admin'");g.wait_for_timeout(200);g.click('[data-a=novoev]');g.wait_for_timeout(300);g.fill('#fn','Conferência');g.fill('#fd','2027-02-06');g.click('#cheia [data-salvar]');g.wait_for_timeout(900)
  novo=g.evaluate("Object.entries(__t.B.eventos).find(([k,e])=>e.nome=='Conferência')")
  chk('evento novo ganha a pasta sozinho',len(pastasPed)==1 and pastasPed[0]['eventos'][0]['nome']=='Conferência' and pastasPed[0]['eventos'][0]['data']=='2027-02-06' and novo[1].get('drive','').endswith('p_'+novo[0]),(pastasPed,novo))
  pastasPed.clear();modo['pastas']='permissao';g.evaluate("(()=>{__t.B.eventos.e7.drive='';__t.sinc()})()");ir(g,'ev/e7/material');g.click('[data-a=pasta]');g.wait_for_timeout(600)
  chk('script recusou: avisa e não inventa link','Só a liderança cria a pasta' in toast(g) and g.evaluate("__t.B.eventos.e7.drive")=='' and g.locator('[data-a=pasta]').count()==1,toast(g))
  modo.clear();g=abre('u2',rota='admin');chk('voluntário não tem o atalho de pastas',g.locator('[data-a=pastas]').count()==0)
  er[er0:]=[x for x in er[er0:] if not x.startswith('Failed to load resource')]
  # ---------- 15. layout em telas estreitas, nos dois temas
  for w,tema in((320,'light'),(360,'dark'),(430,'light')):
    g=abre('u1',w,tema);ruim=[]
    for r in('inicio','escala','ev/e4','ev/e5/material','ev/e4/checklist','recados','recados/conversas','chat/e7','recados/mural','guias','guia/combinados','perfil','equipe','admin','admin/pessoas','admin/times','admin/numeros','admin/guias','admin/ajustes'):
      ir(g,r);sw=g.evaluate("(()=>{const t=document.getElementById('tela');return Math.max(t.scrollWidth-t.clientWidth,document.documentElement.scrollWidth-innerWidth)})()")
      if sw>0:ruim.append((r,sw))
    chk(f'sem rolagem lateral em {w}px ({tema})',not ruim,ruim)
  chk('sem erros de script',not er,er[:5])
finally:srv.terminate()
print(f'{n[0]} verificações.','TUDO OK' if ok else 'HÁ ERROS');sys.exit(0 if ok else 1)
