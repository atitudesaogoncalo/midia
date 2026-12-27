# Confere a demonstração (demo.html): abre nos quatro papéis, percorre as telas e garante que ela não fala com nenhum servidor
# nem grava nada no aparelho. Uso: node fonte/build.mjs --demo && python3 fonte/testes/demo.py
import os,sys,datetime
from playwright.sync_api import sync_playwright
raiz=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..');url='https://atitudesaogoncalo.github.io/midia/demo.html';html=open(os.path.join(raiz,'demo.html'),encoding='utf8').read()
fotos=sys.argv[1] if len(sys.argv)>1 else '';ok=True;n=0
def chk(nome,c,x=''):
    global ok,n;n+=1
    if not c:ok=False;print('ERRO',nome,str(x)[:400])
with sync_playwright() as p:
  b=p.chromium.launch()
  for quando in ['2026-12-27T15:40:00Z','2026-12-30T22:00:00Z','2027-02-16T12:00:00Z']:
    c=b.new_context(viewport={'width':390,'height':844},timezone_id='America/Sao_Paulo',locale='pt-BR',device_scale_factor=2);g=c.new_page();er=[];fora=[]
    g.on('pageerror',lambda e:er.append(str(e)));g.on('console',lambda m:m.type=='error' and er.append(m.text))
    c.route('**/*',lambda r:r.fulfill(status=200,content_type='text/html',body=html) if r.request.url.split('?')[0]==url else (fora.append(r.request.url),r.abort()))
    g.clock.install(time=quando);g.goto(url);g.clock.run_for(1000);g.wait_for_timeout(300)
    esp=lambda:(g.clock.run_for(400),g.wait_for_timeout(120))
    chk('abre como voluntário','Otávio' in g.inner_text('#tela h1'),g.inner_text('body')[:300])
    for papel,telas in [('voluntario',['inicio','escala','ev/c2','ev/c2/brief','ev/c2/equipe','chat/c2','recados','recados/conversas','recados/mural','conversa/u2','guias','guia/entrega','perfil','equipe','jogo','loja']),('dia',['inicio','ev/hoje','ev/hoje/checklist','ev/hoje/material','chat/hoje']),('lider',['inicio','ev/c2','admin','admin/pessoas','admin/numeros','recados/conversas','conversa/u2']),('coordenacao',['inicio','admin','admin/pessoas','admin/numeros','admin/times','admin/guias','admin/ajustes','admin/fechar','admin/fechar/b1','jogo','loja'])]:
      g.select_option('#demoq',papel);esp()
      for t in telas:
        g.evaluate(f"location.hash='{t}'");esp();tx=g.inner_text('#tela')
        chk(f'{quando[:10]} {papel} {t}',len(tx)>40 and 'undefined' not in tx and 'NaN' not in tx and 'Invalid' not in tx and g.evaluate("location.hash")=='#'+t,(g.evaluate("location.hash"),tx[:300]))
        if fotos and quando.startswith('2026-12-27'):g.screenshot(path=f"{fotos}/{papel}-{t.replace('/','_')}.png")
    # fluxos que atravessam papéis
    g.select_option('#demoq','voluntario');esp();g.locator('[data-a=vou]').first.click();esp();chk('confirmar presença',g.locator('.heroi [data-a=vou]').count()==0)
    g.select_option('#demoq','lider');esp();chk('líder vê a confirmação',g.evaluate("__demo.B.eventos.c2.r.u2.vai")==True)
    g.select_option('#demoq','dia');esp();bt=g.locator('[data-a=cheguei]');chk('botão Cheguei aparece',bt.count()>0,g.inner_text('#tela')[:300])
    if bt.count():bt.first.click();esp();chk('Cheguei grava',g.evaluate("__demo.B.eventos.hoje.r.u2.chegou")>0)
    g.goto(url+'?ver=coordenacao');g.clock.run_for(1000);g.wait_for_timeout(200);chk('?ver=coordenacao','Marina' in g.inner_text('#tela h1'))
    chk('nada gravado no aparelho',g.evaluate("localStorage.length+sessionStorage.length")==0,g.evaluate("JSON.stringify(localStorage)"))
    chk('nenhum pedido para fora',not fora,fora[:5]);chk('sem erros',not er,er[:4])
    c.close()
print(n,'verificações.','TUDO OK' if ok else 'COM ERRO');sys.exit(0 if ok else 1)
