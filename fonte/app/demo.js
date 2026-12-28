// Banco da demonstração (demo.html): pessoas inventadas, datas sempre em volta de hoje. Nada aqui é do time de verdade.
import {iso,hoje,zerarDemo,ir} from './util.js';
const H=36e5,D=24*H;
const soma=n=>{const d=hoje();d.setDate(d.getDate()+n);return iso(d)};
export function banco(){
 const s=hoje().getDay(),prox=s==0?7:7-s,ult=s==0?-7:-s,agora=Date.now();   // próximo e último domingo, sem contar hoje
 const ev=(n,nome,ch,cu,times,x={})=>({nome,data:soma(n),chegada:ch,culto:cu,times,pessoas:[],todos:false,brief:[],lightroom:'',drive:'',r:{},...x});
 const drive='https://drive.google.com/drive/folders/exemplo',sim=(x={})=>({vai:true,em:agora-20*D,...x}),nao=(x={})=>({vai:false,em:agora-20*D,...x});
 const veio=(n,h)=>new Date(soma(n)+'T'+h).getTime(),foi=(n,h,x={})=>sim({chegou:veio(n,h),fotosEm:veio(n,'22:30'),videosEm:veio(n,'22:30'),...x});
 const p=(nome,times,funcoes,papel='voluntario',status='ativo',equip)=>({nome,email:nome.split(' ')[0].toLowerCase()+'@exemplo.com',times,funcoes,papel,status,...(equip?{equip}:{})});
 const T='teste',cart=(ganho,itens,evs,extra)=>({ganho,gasto:Object.values(itens).reduce((a,b)=>a+b,0),itens,temp:{id:T,evs,extra}});
 const lanc=(uid,pts,ev,nome,n,itens)=>({uid,por:'u1',pts,tipo:ev?'culto':'bonus',...(ev?{ev}:{}),nome,data:soma(n),itens,temp:T,criado:agora+(ev?-5*H:-20*D)});
 const cheio={serviu:10,prazo:2,horario:3,envio:5};
 return{
 pessoas:{
  u1:p('Marina Alves',['sent'],['fotografia'],'admin','ativo',{anel:'anel-extra'}),
  u2:p('Otávio',['inc'],['stories'],'voluntario','ativo',{anel:'anel-duplo'}),
  u3:p('Helena',['inc'],['fotografia','stories'],'lider','ativo',{anel:'anel-visor'}),
  u4:p('Igor',['inc'],['fotografia']),
  u5:p('Priscila',['manha'],['stories'],'lider','ativo',{selo:'selo-camera'}),
  u6:p('Murilo',['manha'],['fotografia']),
  u7:p('Tainá',['sent'],['stories'],'lider','ativo',{nome:'nome-cor'}),
  u8:p('Vicente',['sent'],['fotografia']),
  u9:p('Quésia',['ecos'],['fotografia'],'lider'),
  u10:p('Heitor',['ecos'],['stories']),
  u11:p('Lívia',['ecos'],[]),
  u12:p('Joana',['manha'],[],'voluntario','pendente')},
 fichas:{u1:{nasc:'1994-03-12',celula:'Life Centro',insta:'marina.exemplo'},u2:{nasc:'2010-08-02',celula:'Zoe Exemplo',insta:'otavio.exemplo'},u3:{nasc:'1999-11-20',celula:'Zoe Exemplo',insta:''},u4:{nasc:'2008-01-30',celula:'Ainda não participa',insta:''},u12:{nasc:'2011-06-15',celula:'Exemplo Teens',insta:'joana.exemplo'}},
 eventos:{
  a1:ev(ult-7,'Manhã','09:00','10:00',['manha'],{drive,r:{u5:foi(ult-7,'08:55',{videos:true}),u6:foi(ult-7,'09:20',{fotos:true})}}),
  a2:ev(ult-7,'Noite','17:00','18:00',['inc'],{drive,func:{u2:['stories'],u3:['stories'],u4:['fotografia']},r:{u2:foi(ult-7,'16:58',{videos:true}),u3:foi(ult-7,'16:50',{fotos:true,videos:true}),u4:nao({sub:'u8',motivo:''}),u8:foi(ult-7,'17:02',{fotos:true})}}),
  b1:ev(ult,'Manhã','09:00','10:00',['sent'],{drive,r:{u7:foi(ult,'08:57',{videos:true}),u8:foi(ult,'09:01',{fotos:true}),u1:sim()}}),
  b2:ev(ult,'Noite','17:00','18:00',['ecos'],{drive,cel:{resp:'u9',in:veio(ult,'16:56'),out:veio(ult,'20:20'),obs:''},r:{u9:foi(ult,'16:55',{fotos:true}),u10:sim(),u11:nao()}}),
  c1:ev(prox,'Manhã','09:00','10:00',['manha'],{r:{u5:sim(),u6:sim()}}),
  c2:ev(prox,'Noite','17:00','18:00',['inc'],{drive,func:{u2:['stories'],u3:['fotografia']},brief:['Culto de Santa Ceia.','Stories: chegada, louvor e um trecho da palavra.','Foto das famílias na saída, perto do painel.'],r:{u3:sim()}}),
  d1:ev(prox+7,'Manhã','09:00','10:00',['sent'],{r:{u8:sim()}}),
  d2:ev(prox+7,'Noite','17:00','18:00',['ecos'],{r:{u11:nao()}}),
  e1:ev(prox+13,'Batismo','14:00','15:00',[],{todos:true,brief:['Quem puder ajudar, toque em "Eu vou".'],r:{u9:sim()}}),
  f1:ev(prox+14,'Manhã','09:00','10:00',['manha']),
  f2:ev(prox+14,'Noite','17:00','18:00',['inc'])},
 avisos:{v1:{para:'u2',de:'u3',deNome:'Helena',tipo:'escala',titulo:'Você está na escala de domingo',texto:'Noite, chegada 17h. Confirme no app.',rota:'ev/c2',criado:agora-3*H,lido:false},
  v2:{para:'u3',de:'u4',deNome:'Igor',tipo:'cobertura',titulo:'Igor não pôde ir no culto passado',texto:'Vicente cobriu.',rota:'ev/a2',criado:agora-9*D,lido:true}},
 conversas:{u2:{uid:'u2',nome:'Otávio',nlVol:1,nlLid:0,atualizado:agora-2*H,ultimo:'Tem sim. Fica no armário da mídia, peça para mim quando chegar.',deUltimo:'u3'},u10:{uid:'u10',nome:'Heitor',nlVol:0,nlLid:1,atualizado:agora-H,ultimo:'Posso trocar de função no próximo mês?',deUltimo:'u10'}},
 msgs:{u2:[{id:'x1',de:'u2',nome:'Otávio',texto:'Oi! Tem carregador portátil para usar no culto?',criado:agora-3*H},{id:'x2',de:'u3',nome:'Helena',texto:'Tem sim. Fica no armário da mídia, peça para mim quando chegar.',criado:agora-2*H}],u10:[{id:'x3',de:'u10',nome:'Heitor',texto:'Posso trocar de função no próximo mês?',criado:agora-H}]},
 chat:{c2:[{id:'y1',de:'u3',nome:'Helena',texto:'Pessoal, domingo é Santa Ceia. Quem prefere ficar no altar?',criado:agora-5*H},{id:'y2',de:'u4',nome:'Igor',texto:'Posso ficar no altar com a câmera.',criado:agora-4*H}]},
 recados:{r1:{titulo:'Colete novo chegou',texto:'Retire o seu com o líder do time antes do culto.',para:'todos',fixo:true,de:'u1',nome:'Marina Alves',criado:agora-2*D}},
 guias:{},config:{pastaVideos:drive},humor:{},log:[{de:'u3',nome:'Helena',texto:'Atualizou o briefing de domingo à noite',criado:agora-6*H}],
 jogo:{ativo:true,juizes:['u1'],temporada:{id:T,nome:'de teste',de:soma(-30),ate:soma(60)},fundador:1,criado:agora-21*D},
 carteiras:{u2:cart(126,{'anel-duplo':25},[20,18,20],6),u3:cart(110,{'anel-visor':80},[20,20,20],0),u4:cart(47,{},[15],0),u5:cart(70,{'selo-camera':30},[17,12],0),u6:cart(62,{},[15,17],0),u7:cart(88,{'nome-cor':40},[20,18],0),u8:cart(71,{},[20,15],6),u9:cart(65,{},[20,15],0),u10:cart(48,{},[18],0),u11:cart(42,{},[12],0)},
 placar:{[T]:{times:{inc:{g:112,p:120},sent:{g:73,p:80},ecos:{g:65,p:80},manha:{g:61,p:80}},top:[{uid:'u2',pts:64},{uid:'u3',pts:60},{uid:'u8',pts:41},{uid:'u7',pts:38},{uid:'u9',pts:35}],atualizado:agora}},
 lancamentos:{l1:lanc('u2',20,'a2','Noite',ult-7,cheio),l2:lanc('u2',30,'','Bônus de fundador',-20,{}),l3:lanc('u3',20,'a2','Noite',ult-7,cheio)},
 fechamentos:{a1:{por:'u1',em:agora-5*D},a2:{por:'u1',em:agora-5*D}}}}

// Barra de cima: troca de papel sem perder o que já foi feito. "No dia do culto" acrescenta um culto começando agora.
if(DEMO){const QUEM={voluntario:'u2',dia:'u2',lider:'u3',coordenacao:'u1'},$=i=>document.getElementById(i);
 const hm=t=>{const d=new Date(Math.min(t,new Date(soma(0)+'T23:30').getTime()));return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
 const ver=k=>setTimeout(()=>{const d=window.__demo,B=d.B;if(!QUEM[k])k='voluntario';$('demoq').value=k;zerarDemo();
  if(k=='voluntario')delete B.eventos.hoje;
  if(k=='dia'){if(!B.eventos.hoje)B.eventos.hoje={nome:'Culto especial',data:soma(0),chegada:hm(Date.now()+30*6e4),culto:hm(Date.now()+90*6e4),times:['inc'],pessoas:[],todos:false,brief:['Chegar e orar com a intercessão.','Stories da chegada antes de o culto começar.'],lightroom:'',drive:'https://drive.google.com/drive/folders/exemplo',func:{u2:['stories'],u3:['fotografia'],u4:['fotografia']},cel:{resp:'u2',in:0,out:0,obs:''},r:{u2:{vai:true,em:Date.now()-5*D},u3:{vai:true,em:Date.now()-5*D,chegou:Date.now()-6e5}}}}
  d.como(QUEM[k]);ir('inicio')},80);   // espera a gravação em andamento terminar em nome de quem a fez
 $('demoq').onchange=e=>ver(e.target.value);$('demor').onclick=()=>location.reload();
 // ?ver=lider abre direto nesse papel
 const q=new URLSearchParams(location.search).get('ver');if(q)setTimeout(()=>ver(q),60)}
